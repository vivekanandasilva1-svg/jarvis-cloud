// Dados de leitura para o app "Lumia Gestao Geral" (painel do gestor, app separado).
// SO LEITURA: nada aqui grava, envia mensagem ou altera dado. Cada funcao recebe o tenantId do login
// (a clinica so ve os proprios dados). Reaproveita o que a Lumia ja calcula (CRM, origem) e o Clinicorp.
import * as crm from './crm.js';
import * as clinicorp from './clinicorp.js';
import { pool } from './db.js';
import * as store from './gestaoStore.js';
import * as fontes from './gestaoFontes.js';
import * as metaads from './metaads.js';
import { normalizarLinha, COLUNAS as COLUNAS_META } from './metaMetricas.js';

// metas de referencia (SUGESTAO - o gestor ainda vai definir as reais). null = sem meta definida.
export const METAS_VENDAS = {
  leads: { meta: null, melhor: 'maior' },
  semResposta: { meta: 0, melhor: 'menor' },
  agendaram: { meta: 40, melhor: 'maior' },
  comparecimento: { meta: 75, melhor: 'maior' },
  fechamento: { meta: 40, melhor: 'maior' },
  parados: { meta: 0, melhor: 'menor' },
  // indicadores do Meta Ads: so aparecem se o gestor escolheu contas de anuncio; comecam sem meta
  investimento: { meta: null, melhor: 'menor' },
  resultadosAnuncio: { meta: null, melhor: 'maior' },
  cpl: { meta: null, melhor: 'menor' },
  custoPorVenda: { meta: null, melhor: 'menor' },
};
const KPIS_META = ['investimento', 'resultadosAnuncio', 'cpl', 'custoPorVenda'];

// verde bateu a meta; amarelo ate 25% de distancia; vermelho alem disso
export function semaforo(valor, meta, melhor = 'maior') {
  if (valor === null || valor === undefined) return 'sem_dados';
  if (meta === null || meta === undefined) return 'sem_meta';
  if (melhor === 'menor') {
    if (valor <= meta) return 'verde';
    if (meta === 0) return valor <= 2 ? 'amarelo' : 'vermelho';
    return valor <= meta * 1.25 ? 'amarelo' : 'vermelho';
  }
  if (valor >= meta) return 'verde';
  return valor >= meta * 0.75 ? 'amarelo' : 'vermelho';
}

const hojeMaceio = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
const somarDias = (iso, n) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
const diasEntre = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);
const pct = (parte, total) => (total > 0 ? Math.round((parte / total) * 100) : null);
const reais = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const ROTULO_FONTE = { meta_ads: 'Anúncio (Meta Ads)', regra: 'Texto da mensagem', organico: 'Orgânico / direto', sem_origem: 'Sem origem registrada' };

const variacao = (atual, anterior, sufixo = '') => {
  if (anterior === null || anterior === undefined) return '';
  if (anterior === 0) return atual === 0 ? 'igual à semana anterior' : 'semana anterior: 0';
  const v = Math.round(((atual - anterior) / anterior) * 100);
  return `${v > 0 ? '+' : ''}${v}%${sufixo} vs. período anterior`;
};

// quantos contatos chegaram a cada etapa no periodo (eventos de mudanca de etapa, so existem daqui pra frente)
async function eventosDeEtapa(tenantId, inicio, fim) {
  const { rows } = await pool.query(
    `SELECT etapa, count(DISTINCT contato_id)::int AS total FROM crm_etapa_eventos
     WHERE tenant_id = $1 AND em >= $2 AND em < $3 AND etapa IN ('agendado','compareceu','nao_compareceu','comprou','perdido')
     GROUP BY etapa`,
    [tenantId, inicio, fim],
  );
  return Object.fromEntries(rows.map((r) => [r.etapa, r.total]));
}

// orcamentos do Clinicorp dos ultimos 90 dias. Falha de conexao nunca derruba o painel: vira aviso.
async function orcamentos(tenantId, hoje) {
  const { orcamentos: lista } = await fontes.comCache(tenantId, `orc|${hoje}`, () => clinicorp.getEstimatesExecutionSummary(tenantId, { from: somarDias(hoje, -90), to: hoje }), 60);
  return lista.map((o) => ({
    paciente: String(o.paciente || 'Sem nome'),
    valor: Number(o.valor) || 0,
    data: String(o.data || '').slice(0, 10),
    status: String(o.status || ''),
    responsavel: String(o.profissional || ''),
  })).filter((o) => o.data);
}


// ---------- Meta Ads (so leitura): contas que o gestor escolheu para alimentar o painel de Vendas ----------

const CHAVE_CONTAS_META = 'vendas_contas_meta';
const MAX_CONTAS_META = 20;
const STATUS_CONTA_META = { 1: 'ativa', 2: 'desativada', 3: 'pagamento em atraso', 7: 'em análise de risco', 8: 'liquidação pendente', 9: 'carência de pagamento', 100: 'encerramento pendente', 101: 'encerrada' };

// lista as contas de anuncio que o cliente tem acesso (ja conectadas na Lumia) e quais estao escolhidas
export async function contasMeta(tenantId) {
  const escolhidas = await store.obterConfig(tenantId, CHAVE_CONTAS_META, []);
  let contas;
  try {
    contas = await metaads.listAdAccounts(tenantId);
  } catch (err) {
    if (/nenhuma conta de anuncio/i.test(err.message)) return { conectado: false, contas: [], escolhidas: [] };
    throw err;
  }
  return {
    conectado: true,
    escolhidas,
    contas: contas.map((c) => ({ id: c.id, nome: c.name, empresa: c.empresa || c.business_name || '', status: STATUS_CONTA_META[c.account_status] || 'desconhecido', moeda: c.currency || 'BRL' })),
  };
}

// so aceita contas que o proprio cliente enxerga (nunca um id de conta de outro cliente)
export async function salvarContasMeta(tenantId, ids) {
  if (!Array.isArray(ids)) throw new Error('Envie a lista de contas.');
  const unicos = [...new Set(ids.map((i) => String(i)))];
  if (unicos.length > MAX_CONTAS_META) throw new Error(`Escolha no maximo ${MAX_CONTAS_META} contas.`);
  if (unicos.length) {
    const { contas, conectado } = await contasMeta(tenantId);
    if (!conectado) throw new Error('Esse cliente nao tem nenhuma conta de anuncio (Meta Ads) conectada.');
    const validas = new Set(contas.map((c) => c.id));
    const invalida = unicos.find((i) => !validas.has(i));
    if (invalida) throw new Error('Uma das contas escolhidas nao pertence a esse cliente.');
  }
  await store.salvarConfig(tenantId, CHAVE_CONTAS_META, unicos);
}

const arred2 = (v) => (v === null || v === undefined ? null : Math.round(v * 100) / 100);

// desempenho de CADA conta escolhida, separado (e do periodo anterior, pra comparar). NUNCA soma contas:
// alcance/frequencia de contas diferentes podem repetir a mesma pessoa e misturar cenarios dificulta a leitura.
async function metricasMeta(tenantId, ids, { de, ate }, nomes = {}) {
  const dias = diasEntre(de, ate) + 1;
  const anterior = { de: somarDias(de, -dias), ate: somarDias(de, -1) };
  const avisos = [];
  const lerConta = async (id, per) => {
    const linhas = await metaads.getInsights(tenantId, { objectId: id, objectType: 'account', level: 'account', since: per.de, until: per.ate });
    return normalizarLinha(linhas[0]);
  };
  const contas = [];
  for (const id of ids) {
    try {
      const [atual, ant] = await Promise.all([lerConta(id, { de, ate }), lerConta(id, anterior).catch(() => null)]);
      contas.push({ id, nome: nomes[id] || id, metricas: atual, anterior: ant });
    } catch (err) {
      avisos.push(`Meta Ads: não consegui ler a conta ${nomes[id] || id} (${err.message}).`);
    }
  }
  return { contas, avisos };
}

// gasto e conversas de cada conta escolhida no periodo (para o painel do gestor)
export async function metaDoPeriodo(tenantId, de, ate) {
  const ids = await store.obterConfig(tenantId, CHAVE_CONTAS_META, []);
  if (!ids.length) return { contas: [], avisos: [] };
  const nomes = Object.fromEntries(((await contasMeta(tenantId).catch(() => ({ contas: [] }))).contas).map((c) => [c.id, c.nome]));
  return metricasMeta(tenantId, ids, { de, ate }, nomes);
}

export async function painelVendas(tenantId, { de, ate, metaDe, metaAte } = {}) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  const hoje = hojeMaceio();
  const periodoAte = /^\d{4}-\d{2}-\d{2}$/.test(ate || '') ? ate : hoje;
  const periodoDe = /^\d{4}-\d{2}-\d{2}$/.test(de || '') ? de : somarDias(periodoAte, -6);
  const avisos = [];
  const metas = await store.metasDoSetor(tenantId, 'vendas', METAS_VENDAS);

  const resultados = await crm.resultadosAtendimento(tenantId, { de: periodoDe, ate: periodoAte });
  const { atual, anterior, periodo } = resultados;
  const doClinicorp = await fontes.somaPeriodo(tenantId, periodoDe, periodoAte).catch(() => null);
  const [eventos, aguardando, origemLinhas, orc] = await Promise.all([
    eventosDeEtapa(tenantId, periodo.inicio, periodo.fim),
    crm.conversasAguardando(tenantId, { minutos: 60, limite: 100 }),
    crm.relatorioOrigem(tenantId, { de: periodoDe, ate: periodoAte }),
    orcamentos(tenantId, hoje).catch((err) => { avisos.push(`Clinicorp indisponível (${err.message}) - fechamento e orçamentos parados ficaram sem dados.`); return null; }),
  ]);
  if (!resultados.registroDesde.etapas) avisos.push('Ainda não há histórico de mudança de etapa no CRM: agendamentos, comparecimento e compras só contam daqui pra frente.');

  // ----- orcamentos (Clinicorp)
  let fechamento = null;
  let parados = null;
  let topParados = [];
  let valorParado = 0;
  if (orc) {
    const noPeriodo = orc.filter((o) => o.data >= periodoDe && o.data <= periodoAte);
    const aprovados = noPeriodo.filter((o) => o.status === 'APPROVED').length;
    fechamento = pct(aprovados, noPeriodo.length);
    // "em aberto" = OPEN e FOLLOWUP; parado = sem andar ha mais de 7 dias
    const abertos = orc.filter((o) => (o.status === 'OPEN' || o.status === 'FOLLOWUP') && diasEntre(o.data, hoje) > 7);
    parados = abertos.length;
    valorParado = abertos.reduce((s, o) => s + o.valor, 0);
    topParados = abertos.sort((a, b) => b.valor - a.valor).slice(0, 5).map((o) => ({ paciente: o.paciente, valor: o.valor, diasParado: diasEntre(o.data, hoje), responsavel: o.responsavel }));
  }

  // ----- indicadores
  // avaliacoes: a agenda do Clinicorp e' a fonte real; sem ela, os eventos do CRM
  const compareceu = doClinicorp ? doClinicorp.avCompareceram : eventos.compareceu || 0;
  const faltou = doClinicorp ? doClinicorp.avFaltaram : eventos.nao_compareceu || 0;
  const valores = {
    leads: atual.novos,
    semResposta: aguardando.length,
    agendaram: pct(atual.agendamentos, atual.novos),
    comparecimento: pct(compareceu, compareceu + faltou),
    fechamento,
    parados,
  };
  const rotulos = {
    leads: 'Leads novos',
    semResposta: 'Sem resposta há mais de 1h',
    agendaram: 'Agendaram avaliação',
    comparecimento: 'Comparecimento',
    fechamento: 'Fechamento de orçamentos',
    parados: 'Orçamentos parados há mais de 7 dias',
  };
  const formatos = { leads: 'numero', semResposta: 'numero', agendaram: 'percentual', comparecimento: 'percentual', fechamento: 'percentual', parados: 'numero' };
  const comparacoes = {
    leads: variacao(atual.novos, anterior.novos),
    semResposta: aguardando.length ? `mais antigo há ${Math.max(1, Math.round(aguardando[0].esperando_min / 60))}h` : 'ninguém esperando',
    agendaram: `${atual.agendamentos} agendamento(s) de ${atual.novos} lead(s)`,
    comparecimento: compareceu + faltou ? `${compareceu} avaliações compareceram, ${faltou} faltaram${doClinicorp ? ' (Clinicorp)' : ''}` : 'sem avaliações no período',
    fechamento: fechamento === null ? (orc ? 'sem orçamentos no período' : 'sem dados do Clinicorp') : 'orçamentos aprovados no período',
    parados: parados === null ? 'sem dados do Clinicorp' : `${reais(valorParado)} em aberto`,
  };
  // ----- Meta Ads (opcional: so se o gestor escolheu contas). Cada conta aparece separada.
  let anuncios = { conectado: null, escolhidas: [], contas: [], colunas: COLUNAS_META };
  const escolhidas = await store.obterConfig(tenantId, CHAVE_CONTAS_META, []);
  if (escolhidas.length) {
    const nomes = Object.fromEntries(((await contasMeta(tenantId).catch(() => ({ contas: [] }))).contas).map((c) => [c.id, c.nome]));
    // periodo das metricas do Meta: o proprio (metaDe/metaAte), se o gestor escolheu, ou o do painel
    const dataOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
    const proprio = dataOk(metaDe) && dataOk(metaAte);
    const mDe = proprio ? metaDe : periodoDe;
    const mAte = proprio ? metaAte : periodoAte;
    if (diasEntre(mDe, mAte) < 0 || diasEntre(mDe, mAte) > 366) throw new Error('Periodo das metricas invalido.');
    const m = await metricasMeta(tenantId, escolhidas, { de: mDe, ate: mAte }, nomes);
    avisos.push(...m.avisos);
    // vendas de anuncio no CRM do MESMO periodo das metricas (senao o custo por venda misturaria periodos)
    const origemDoMeta = proprio && (mDe !== periodoDe || mAte !== periodoAte) ? await crm.relatorioOrigem(tenantId, { de: mDe, ate: mAte }) : origemLinhas;
    const vendasAnuncio = origemDoMeta.filter((l) => l.fonte === 'meta_ads').reduce((s, l) => s + l.compraram, 0);
    anuncios = { conectado: true, escolhidas, contas: m.contas, colunas: COLUNAS_META, vendasAnuncio, unica: m.contas.length === 1, periodo: { de: mDe, ate: mAte }, seguePainel: !proprio, consultadoEm: new Date().toISOString() };
    if (m.contas.length > 1) anuncios.nota = 'Cada conta aparece separada, sem somar. Os cartões de indicadores de anúncio só aparecem quando há uma conta escolhida, para não misturar cenários.';
    if (m.contas.length === 1) {
      const { metricas: at, anterior: ant, nome } = m.contas[0];
      valores.investimento = arred2(at.gasto);
      valores.resultadosAnuncio = at.conversas;
      valores.cpl = arred2(at.custoPorConversa);
      valores.custoPorVenda = vendasAnuncio ? arred2(at.gasto / vendasAnuncio) : null;
      Object.assign(rotulos, { investimento: 'Valor gasto (Meta)', resultadosAnuncio: 'Conversas por mensagem iniciadas', cpl: 'Custo por conversa por mensagem', custoPorVenda: 'Custo por venda (anúncio)' });
      Object.assign(formatos, { investimento: 'reais', resultadosAnuncio: 'numero', cpl: 'reais', custoPorVenda: 'reais' });
      Object.assign(comparacoes, {
        investimento: ant ? `${nome} · ${variacao(at.gasto, ant.gasto)}` : nome,
        resultadosAnuncio: ant ? variacao(at.conversas, ant.conversas) : nome,
        cpl: at.custoPorConversa === null ? 'sem conversas no período' : ant && ant.custoPorConversa ? variacao(at.custoPorConversa, ant.custoPorConversa) : nome,
        custoPorVenda: vendasAnuncio ? `${vendasAnuncio} venda(s) de anúncio no CRM` : 'nenhuma venda de anúncio marcada no CRM',
      });
    }
  }

  const kpis = Object.keys(rotulos).map((id) => ({
    id, rotulo: rotulos[id], valor: valores[id], formato: formatos[id], indicador: id, meta: metas[id].meta, melhor: metas[id].melhor, metaPadrao: metas[id].padrao,
    comparacao: comparacoes[id], status: semaforo(valores[id], metas[id].meta, metas[id].melhor),
    dica: ['leads', 'semResposta', 'agendaram'].includes(id) ? 'Conta só os WhatsApps conectados nesta conta da Lumia.' : '',
  }));

  // ----- origem dos leads (soma das campanhas de cada fonte)
  const porFonte = new Map();
  for (const l of origemLinhas) {
    const f = porFonte.get(l.fonte) || { fonte: ROTULO_FONTE[l.fonte] || l.fonte, leads: 0, compraram: 0 };
    f.leads += l.leads; f.compraram += l.compraram;
    porFonte.set(l.fonte, f);
  }
  const origens = [...porFonte.values()].sort((a, b) => b.leads - a.leads);

  // ----- funil do periodo (cumulativo, pelos eventos de etapa)
  const funil = [
    { etapa: 'Novos leads', total: atual.novos },
    { etapa: 'Agendaram', total: eventos.agendado || 0 },
    { etapa: 'Compareceram', total: eventos.compareceu || 0 },
    { etapa: 'Compraram', total: eventos.comprou || 0 },
  ];

  // ----- pontos de atencao (regras automaticas sobre os numeros; a IA de verdade entra numa proxima etapa)
  const decidirHoje = [];
  if (parados) decidirHoje.push(`${parados} orçamento(s) parado(s) há mais de 7 dias, somando ${reais(valorParado)}.${topParados.length >= 3 ? ` Os 3 maiores são ${Math.round((topParados.slice(0, 3).reduce((s, o) => s + o.valor, 0) / valorParado) * 100)}% desse valor.` : ''}`);
  if (fechamento !== null && metas.fechamento.meta !== null && fechamento < metas.fechamento.meta) decidirHoje.push(`O fechamento de orçamentos está em ${fechamento}% (meta ${metas.fechamento.meta}%).`);
  if (aguardando.length) decidirHoje.push(`${aguardando.length} lead(s) esperam resposta há mais de 1h; o mais antigo espera há ${Math.max(1, Math.round(aguardando[0].esperando_min / 60))}h.`);
  if (atual.mediana_seg != null && atual.mediana_seg > 900) decidirHoje.push(`O tempo típico até a primeira resposta é de ${Math.round(atual.mediana_seg / 60)} minutos; só ${pct(atual.em_5min, atual.respondidos) ?? 0}% dos leads são respondidos em até 5 minutos.`);
  const comVolume = origens.filter((o) => o.leads >= 5);
  if (comVolume.length) {
    const melhor = [...comVolume].sort((a, b) => b.compraram / b.leads - a.compraram / a.leads)[0];
    const pior = [...comVolume].sort((a, b) => b.leads - a.leads).find((o) => o.compraram === 0);
    if (melhor.compraram > 0) decidirHoje.push(`Melhor conversão por origem: ${melhor.fonte} (${melhor.compraram} de ${melhor.leads} leads compraram).`);
    if (pior) decidirHoje.push(`${pior.fonte} trouxe ${pior.leads} leads e nenhuma compra no período.`);
  }
  for (const c of anuncios.contas) if (c.metricas.gasto > 0 && c.metricas.conversas === 0) decidirHoje.push(`A conta ${c.nome} gastou ${reais(c.metricas.gasto)} no período e não teve nenhuma conversa por mensagem.`);
  if (valores.cpl !== null && valores.cpl !== undefined && metas.cpl?.meta != null && valores.cpl > metas.cpl.meta) decidirHoje.push(`O custo por conversa dos anúncios está em ${reais(valores.cpl)} (meta ${reais(metas.cpl.meta)}).`);
  if (valores.custoPorVenda !== null && valores.custoPorVenda !== undefined) decidirHoje.push(`Cada venda vinda de anúncio custou ${reais(valores.custoPorVenda)} em investimento.`);
  if (!decidirHoje.length) decidirHoje.push('Nada fora do normal nos números deste período.');

  return {
    setor: 'vendas',
    demonstracao: false,
    periodo: { de: periodoDe, ate: periodoAte },
    combinado: await store.combinadoDoSetor(tenantId, 'vendas'),
    kpis,
    funil,
    origens,
    anuncios,
    decidirHoje: decidirHoje.slice(0, 5),
    orcamentos: topParados,
    perguntas: [
      'Quais os 3 maiores orçamentos em aberto e o que trava cada um?',
      'Por que os perdidos disseram não?',
      'Qual origem trouxe o melhor paciente, e não só o maior volume?',
    ],
    avisos,
  };
}

// =====================================================================================
// Demais setores. Cada indicador e "auto" (vem do Clinicorp) ou "manual" (o gestor lanca por semana,
// porque nao existe integracao: ASBs, Laboratorio, parte de Recepcao e Financeiro).
// =====================================================================================

const DEFS = {
  recepcao: {
    nome: 'Recepção',
    indicadores: {
      agendamentos: { rotulo: 'Agendamentos no período', formato: 'numero', meta: null, melhor: 'maior', auto: true },
      faltas: { rotulo: 'Faltas', formato: 'percentual', meta: 10, melhor: 'menor', auto: true },
      cancelamentos: { rotulo: 'Cancelamentos', formato: 'percentual', meta: 10, melhor: 'menor', auto: true },
      confirmados: { rotulo: 'Confirmados nos próximos 7 dias', formato: 'percentual', meta: 80, melhor: 'maior', auto: true },
      esperaMedia: { rotulo: 'Tempo médio de espera (min)', formato: 'numero', meta: 15, melhor: 'menor', dica: 'Quanto o paciente esperou, em média, depois do horário marcado.' },
      cadastrosIncompletos: { rotulo: 'Cadastros incompletos', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Pacientes sem telefone, e-mail ou documento.' },
      saidaSemAgendamento: { rotulo: 'Saíram sem o próximo agendamento', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Pacientes atendidos na semana que foram embora sem a próxima consulta marcada (sem contar quem finalizou).' },
      respostaWhatsapp: { rotulo: 'Tempo médio de resposta no WhatsApp (min)', formato: 'numero', meta: 5, melhor: 'menor', dica: 'Quanto o paciente espera, em média, pela primeira resposta da recepção.' },
      alertasRetorno2026: { rotulo: 'Pacientes de 2026 com alerta de retorno', formato: 'percentual', meta: 100, melhor: 'maior', dica: 'Percentual dos pacientes de 2026 que já estão com o alerta de retorno no sistema.' },
    },
    perguntas: [
      'Quais horários da próxima semana ainda têm buracos na agenda e o que fazer para preenchê-los?',
      'Quem faltou e já foi contatado para remarcar?',
      'Qual o principal motivo dos cancelamentos desta semana?',
    ],
  },
  asbs: {
    nome: 'ASBs',
    indicadores: {
      materialEmFalta: { rotulo: 'Itens de material em falta', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Itens que faltaram durante a semana.' },
      esterilizacaoAtrasos: { rotulo: 'Atrasos na esterilização', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Vezes em que o material não estava pronto a tempo.' },
      atrasoEntreAtendimentos: { rotulo: 'Tempo de troca entre atendimentos (min)', formato: 'numero', meta: 10, melhor: 'menor', dica: 'Média para preparar a sala entre um paciente e outro.' },
      salasOrganizadas: { rotulo: 'Salas conferidas e organizadas', formato: 'percentual', meta: 90, melhor: 'maior', dica: 'Percentual das salas que passaram no checklist.' },
    },
    perguntas: [
      'Algum material faltou e atrasou um atendimento? Quem faz o pedido?',
      'Onde a troca entre pacientes está demorando mais?',
      'O que a equipe precisa para trabalhar melhor na próxima semana?',
    ],
  },
  laboratorio: {
    nome: 'Laboratório protético',
    indicadores: {
      emProducao: { rotulo: 'Trabalhos em produção', formato: 'numero', meta: null, melhor: 'maior', dica: 'Trabalhos que estão no laboratório agora.' },
      atrasados: { rotulo: 'Trabalhos atrasados ou acumulados', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Passaram do prazo ou estão parados em alguma etapa.' },
      refazer: { rotulo: 'Trabalhos para refazer', formato: 'numero', meta: 0, melhor: 'menor', dica: 'Devolvidos por ajuste ou erro.' },
      taxaRetrabalho: { rotulo: 'Taxa de retrabalho', formato: 'percentual', meta: 5, melhor: 'menor', dica: 'Trabalhos refeitos ÷ trabalhos entregues na semana.' },
      gastoExterno: { rotulo: 'Gasto com laboratório externo (R$)', formato: 'reais', meta: null, melhor: 'menor', dica: 'Valor da semana com o laboratório de fora.' },
      enviadosExterno: { rotulo: 'Trabalhos enviados ao laboratório externo', formato: 'numero', meta: null, melhor: 'menor', dica: 'Quantos foram para fora na semana (o ideal é fazer no laboratório próprio).' },
      envioMesmoDia: { rotulo: 'Trabalhos que subiram no mesmo dia', formato: 'percentual', meta: 100, melhor: 'maior', dica: 'Percentual dos trabalhos que as ASB/TSB enviaram ao laboratório no dia em que o dentista concluiu a etapa.' },
      prazoMedio: { rotulo: 'Prazo médio de entrega (dias)', formato: 'numero', meta: 7, melhor: 'menor' },
      pacientesEsperando: { rotulo: 'Pacientes esperando prótese', formato: 'numero', meta: 0, melhor: 'menor' },
    },
    perguntas: [
      'Qual laboratório mais atrasou ou devolveu trabalho para refazer?',
      'Algum paciente está parado esperando e já foi avisado?',
      'O prazo combinado com cada laboratório está sendo cumprido?',
    ],
  },
  financeiro: {
    nome: 'Financeiro',
    indicadores: {
      vendas: { rotulo: 'Vendas no período', formato: 'reais', meta: null, melhor: 'maior', auto: true },
      recebido: { rotulo: 'Recebido no período', formato: 'reais', meta: null, melhor: 'maior', auto: true },
      despesas: { rotulo: 'Despesas no período', formato: 'reais', meta: null, melhor: 'menor', auto: true },
      lucroBruto: { rotulo: 'Lucro bruto estimado', formato: 'reais', meta: null, melhor: 'maior', auto: true },
      recebidoSobreVendas: { rotulo: 'Recebido sobre vendas', formato: 'percentual', meta: null, melhor: 'maior', auto: true },
      inadimplencia: { rotulo: 'Inadimplência (R$)', formato: 'reais', meta: null, melhor: 'menor', dica: 'Valor vencido e ainda não pago.' },
      contasAVencer: { rotulo: 'Contas a vencer em 7 dias (R$)', formato: 'reais', meta: null, melhor: 'menor' },
    },
    perguntas: [
      'O que foi vendido e ainda não foi recebido, e o que está sendo feito para cobrar?',
      'Alguma despesa fugiu do normal nesta semana?',
      'O caixa cobre as contas dos próximos 7 dias?',
    ],
  },
};
export const SETORES_COM_PAINEL = ['vendas', ...Object.keys(DEFS)];

// indicadores editaveis (meta) e lancaveis (manual) de cada setor - usados pelas rotas pra validar
export function indicadoresDoSetor(setor) {
  if (setor === 'vendas') return Object.keys(METAS_VENDAS);
  return Object.keys(DEFS[setor]?.indicadores || {});
}
export function indicadoresManuais(setor) {
  return Object.entries(DEFS[setor]?.indicadores || {}).filter(([, d]) => !d.auto).map(([id]) => id);
}
export function catalogoDeMetas() {
  const cat = { vendas: { nome: 'Vendas', indicadores: [] } };
  const rotulosVendas = { leads: ['Leads novos', 'numero'], semResposta: ['Sem resposta há mais de 1h', 'numero'], agendaram: ['Agendaram avaliação', 'percentual'], comparecimento: ['Comparecimento', 'percentual'], fechamento: ['Fechamento de orçamentos', 'percentual'], parados: ['Orçamentos parados há mais de 7 dias', 'numero'], investimento: ['Valor gasto (Meta)', 'reais'], resultadosAnuncio: ['Conversas por mensagem iniciadas', 'numero'], cpl: ['Custo por conversa por mensagem', 'reais'], custoPorVenda: ['Custo por venda (anúncio)', 'reais'] };
  for (const [id, m] of Object.entries(METAS_VENDAS)) cat.vendas.indicadores.push({ id, rotulo: rotulosVendas[id][0], formato: rotulosVendas[id][1], melhor: m.melhor, padrao: m.meta });
  for (const [setor, def] of Object.entries(DEFS)) {
    cat[setor] = { nome: def.nome, indicadores: Object.entries(def.indicadores).map(([id, d]) => ({ id, rotulo: d.rotulo, formato: d.formato, melhor: d.melhor, padrao: d.meta })) };
  }
  return cat;
}

const intervalo = (de, ate, hoje) => {
  const fim = /^\d{4}-\d{2}-\d{2}$/.test(ate || '') ? ate : hoje;
  const ini = /^\d{4}-\d{2}-\d{2}$/.test(de || '') ? de : somarDias(fim, -6);
  return { de: ini, ate: fim };
};

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

async function autoRecepcao(tenantId, { de, ate }, hoje, avisos) {
  const v = {};
  try {
    const info = await fontes.comCache(tenantId, `info|${de}|${ate}`, () => clinicorp.getAppointmentInfo(tenantId, { from: de, to: ate }));
    const total = Number(info.ScheduledTotal) || 0;
    v.agendamentos = { valor: total, comparacao: `${Number(info.MissedAppointmentTotal) || 0} faltas, ${Number(info.CanceledAppointment) || 0} cancelamentos` };
    v.faltas = { valor: pct(Number(info.MissedAppointmentTotal) || 0, total), comparacao: `${Number(info.MissedAppointmentTotal) || 0} de ${total} agendamentos` };
    v.cancelamentos = { valor: pct(Number(info.CanceledAppointment) || 0, total), comparacao: `${Number(info.CanceledAppointment) || 0} de ${total} agendamentos` };
  } catch (err) { avisos.push(`Clinicorp indisponível para a agenda (${err.message}).`); }
  try {
    const [lista, status] = await Promise.all([
      fontes.comCache(tenantId, `prox7|${hoje}`, () => clinicorp.listAppointments(tenantId, { from: hoje, to: somarDias(hoje, 7) })),
      fontes.comCache(tenantId, 'status', () => clinicorp.getAppointmentStatusList(tenantId), 720).catch(() => []),
    ]);
    const confirmado = new Set(status.filter((s) => norm(s.Description).includes('confirm')).map((s) => String(s.id)));
    const futuros = lista.filter((a) => a.Canceled !== 'X' && String(a.date || '').slice(0, 10) >= hoje);
    const confirmados = futuros.filter((a) => confirmado.has(String(a.StatusId))).length;
    v.confirmados = { valor: confirmado.size ? pct(confirmados, futuros.length) : null, comparacao: confirmado.size ? `${confirmados} de ${futuros.length} consultas` : 'status "confirmado" não encontrado no Clinicorp' };
  } catch (err) { avisos.push(`Clinicorp indisponível para confirmações (${err.message}).`); }
  return v;
}

async function autoFinanceiro(tenantId, { de, ate }, avisos) {
  const v = {};
  // primeiro os numeros ja sincronizados (nao gastam consulta); periodo antigo vai ao vivo
  const resumoFin = async (a, b) => {
    const s = await fontes.somaPeriodo(tenantId, a, b).catch(() => null);
    if (s) return { TotalSales: s.vendas, TotalIncome: s.recebido, TotalExpenses: s.despesas };
    return fontes.comCache(tenantId, `fin|${a}|${b}`, () => clinicorp.getFinancialSummary(tenantId, { from: a, to: b }), 240);
  };
  try {
    const dias = diasEntre(de, ate) + 1;
    const [atual, anterior] = await Promise.all([
      resumoFin(de, ate),
      resumoFin(somarDias(de, -dias), somarDias(de, -1)).catch(() => null),
    ]);
    const val = (o, k) => Number(o?.[k]) || 0;
    const lucro = (o) => val(o, 'TotalSales') - val(o, 'TotalExpenses');
    const comp = (a, b) => (b === null || b === undefined ? '' : b === 0 ? 'período anterior: R$ 0' : `${Math.round(((a - b) / b) * 100) > 0 ? '+' : ''}${Math.round(((a - b) / b) * 100)}% vs. período anterior`);
    v.vendas = { valor: val(atual, 'TotalSales'), comparacao: comp(val(atual, 'TotalSales'), anterior ? val(anterior, 'TotalSales') : null) };
    v.recebido = { valor: val(atual, 'TotalIncome'), comparacao: comp(val(atual, 'TotalIncome'), anterior ? val(anterior, 'TotalIncome') : null) };
    v.despesas = { valor: val(atual, 'TotalExpenses'), comparacao: comp(val(atual, 'TotalExpenses'), anterior ? val(anterior, 'TotalExpenses') : null) };
    v.lucroBruto = { valor: lucro(atual), comparacao: comp(lucro(atual), anterior ? lucro(anterior) : null) };
    v.recebidoSobreVendas = { valor: pct(val(atual, 'TotalIncome'), val(atual, 'TotalSales')), comparacao: 'recebido ÷ vendas' };
  } catch (err) { avisos.push(`Clinicorp indisponível para o financeiro (${err.message}).`); }
  return v;
}

// indicadores que o gestor lancava a mao e que o Clinicorp ja sabe. O lancamento manual da semana sempre vale mais.
async function autoComplementar(tenantId, setor, { de, ate }) {
  const v = {};
  if (setor === 'recepcao') {
    const s = await fontes.semanaClinicorp(tenantId);
    if (s) v.saidaSemAgendamento = { valor: s.semProximo, comparacao: `Clinicorp: ${s.semProximo} de ${s.atendidos} atendidos nos últimos 7 dias (inclui quem finalizou)` };
  }
  if (setor === 'laboratorio') {
    const s = await fontes.somaPeriodo(tenantId, de, ate);
    if (s) {
      const labs = Object.entries(s.categorias).filter(([c]) => /^lab/.test(norm(c)));
      v.gastoExterno = { valor: Math.round(labs.reduce((x, [, n]) => x + n, 0)), comparacao: labs.length ? `Clinicorp, pago no período: ${labs.map(([c, n]) => `${c.toLowerCase()} ${reais(n)}`).join(', ')}` : 'Clinicorp: nenhum pagamento a laboratório no período' };
    }
  }
  return v;
}

const fmtValor = (valor, formato) => (formato === 'reais' ? reais(valor) : formato === 'percentual' ? `${valor}%` : String(valor));

// painel dos setores alem de Vendas (Recepcao, ASBs, Laboratorio, Financeiro)
export async function painelSetor(tenantId, setor, { de, ate } = {}) {
  const def = DEFS[setor];
  if (!def) throw new Error('Setor invalido.');
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  const hoje = hojeMaceio();
  const per = intervalo(de, ate, hoje);
  if (diasEntre(per.de, per.ate) < 0 || diasEntre(per.de, per.ate) > 366) throw new Error('Periodo invalido.');
  const avisos = [];
  const padroes = Object.fromEntries(Object.entries(def.indicadores).map(([id, d]) => [id, { meta: d.meta, melhor: d.melhor }]));
  const [metas, manuais, combinado] = await Promise.all([
    store.metasDoSetor(tenantId, setor, padroes),
    store.lancamentosDoSetor(tenantId, setor, per.ate),
    store.combinadoDoSetor(tenantId, setor),
  ]);
  let auto = {};
  if (setor === 'recepcao') auto = await autoRecepcao(tenantId, per, hoje, avisos);
  if (setor === 'financeiro') auto = await autoFinanceiro(tenantId, per, avisos);
  const extra = await autoComplementar(tenantId, setor, per).catch(() => ({}));

  const kpis = Object.entries(def.indicadores).map(([id, d]) => {
    let valor = null;
    let automatico = false;
    let comparacao = '';
    if (d.auto) {
      valor = auto[id]?.valor ?? null;
      comparacao = auto[id]?.comparacao || (valor === null ? 'sem dados do Clinicorp' : '');
    } else {
      const m = manuais[id];
      valor = m?.atual ?? null;
      comparacao = valor === null ? 'ainda não lançado nesta semana' : m?.anterior !== null && m?.anterior !== undefined ? `semana anterior: ${fmtValor(m.anterior, d.formato)}` : 'lançado nesta semana';
      if (valor === null && extra[id]) { ({ valor, comparacao } = extra[id]); automatico = true; }
    }
    return { id, indicador: id, rotulo: d.rotulo, valor, formato: d.formato, meta: metas[id].meta, melhor: d.melhor, metaPadrao: metas[id].padrao, comparacao, status: semaforo(valor, metas[id].meta, d.melhor), manual: !d.auto, automatico, dica: d.dica || '' };
  });

  const decidirHoje = [];
  for (const k of kpis.filter((x) => x.status === 'vermelho')) decidirHoje.push(`${k.rotulo}: ${fmtValor(k.valor, k.formato)} (meta ${fmtValor(k.meta, k.formato)}).`);
  for (const k of kpis.filter((x) => x.status === 'amarelo')) decidirHoje.push(`Atenção em ${k.rotulo.toLowerCase()}: ${fmtValor(k.valor, k.formato)} (meta ${fmtValor(k.meta, k.formato)}).`);
  const faltaLancar = kpis.filter((k) => k.manual && k.valor === null);
  if (faltaLancar.length) decidirHoje.push(`Falta lançar nesta semana: ${faltaLancar.map((k) => k.rotulo.toLowerCase()).join(', ')}.`);
  if (!decidirHoje.length) decidirHoje.push('Nada fora do normal nos números deste período.');

  return {
    setor, demonstracao: false, periodo: per, combinado, kpis,
    funil: [], origens: [], orcamentos: [],
    decidirHoje: decidirHoje.slice(0, 6), perguntas: def.perguntas, avisos,
  };
}

// resumo da semana dos indicadores MANUAIS (lancados pelo gestor) de cada setor - so banco, sem Clinicorp,
// pra o painel do gestor abrir rapido e nao gastar o limite de consultas do Clinicorp.
export async function resumoSemanalManual(tenantId) {
  const hoje = hojeMaceio();
  const saida = {};
  for (const [setor, def] of Object.entries(DEFS)) {
    const manuais = Object.entries(def.indicadores).filter(([, d]) => !d.auto);
    if (!manuais.length) continue;
    const padroes = Object.fromEntries(manuais.map(([id, d]) => [id, { meta: d.meta, melhor: d.melhor }]));
    const [metas, lanc] = await Promise.all([store.metasDoSetor(tenantId, setor, padroes), store.lancamentosDoSetor(tenantId, setor, hoje)]);
    saida[setor] = manuais.map(([id, d]) => {
      const valor = lanc[id]?.atual ?? null;
      return { id, rotulo: d.rotulo, formato: d.formato, valor, meta: metas[id].meta, status: semaforo(valor, metas[id].meta, d.melhor) };
    });
  }
  return saida;
}
