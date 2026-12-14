// "Minha Empresa": dados reais pra animar o escritorio 3D (quem esta trabalhando agora e os
// numeros do dia). So leitura, sempre filtrada pelo tenant. De onde sai a atividade de cada agente:
//  - Liz  = respostas da IA (autor 'ia') em contatos que ja passaram do atendimento inicial
//  - Bia  = respostas da IA em leads novos/em conversa (etapas novo_lead, em_atendimento, em_negociacao, pre_agendado)
//  - Lua  = Follow Up (follow_up_contatos)
//  - Anne = funis do Follow Up Inteligente (fui_execucoes)
//  - Lorena = aniversariantes enviados (aniversariantes_envios)
//  - Lay  = indicadores do laboratorio lancados no Gestao (gestao_lancamentos, so banco)
//  - Mya  = lancamentos do financeiro + vendas/recebido do mes no Clinicorp (cache de 30 min, so quando a aba esta aberta)
//  - Kyan = alertas das campanhas (meta_saude_alertas) + gasto/resultados de hoje das contas do painel de Vendas (cache de 15 min)
//  - Pos-Agendamento / Pos-Venda / Nao Fechou (Tribo de Agentes) = mensagens dos passos da cadencia (crm_mensagens.agente) + tribo_envios; Marketing ainda sem motor
//  - Sonar = investigador digital: garimpo diario de videos/posts do nicho (sonar.js, tabelas sonar_*)
import { pool } from './db.js';
import * as agenda from './agenda.js';
import * as gestao from './gestao.js';
import * as gestaoStore from './gestaoStore.js';
import * as clinicorp from './clinicorp.js';
import * as metaAds from './metaads.js';
import * as metaSaude from './metaSaude.js';
import * as sonar from './sonar.js';
import * as kyanClientes from './kyanClientes.js';
import * as tenantConfig from './tenantConfig.js';
import * as tribo from './tribo.js';

const FUSO = 'America/Maceio';
const HOJE_INI = `(date_trunc('day', now() AT TIME ZONE $2)) AT TIME ZONE $2`;
const ETAPAS_BIA = ['novo_lead', 'em_atendimento', 'em_negociacao', 'pre_agendado'];
const AGENTES_TRIBO = ['pos_agendamento', 'pos_venda', 'nao_fechou']; // agentes do funil com motor proprio na Tribo de Agentes
const AGENTES_VALIDOS = ['liz', 'bia', 'lua', 'anne', 'lorena', 'lay', 'mya', 'kyan', 'sonar', ...AGENTES_TRIBO, 'marketing'];

// mensagem de follow-up -> agente: usa a marca gravada (crm_mensagens.agente); as antigas (sem marca)
// vao pra Anne se o contato esta num funil do Follow Up Inteligente e nao no Follow Up simples, senao pra Lua
const AG_FOLLOW = `CASE WHEN m.agente IS NOT NULL THEN m.agente
  WHEN EXISTS (SELECT 1 FROM fui_execucoes fe JOIN crm_contatos cx ON cx.id = fe.contato_id WHERE cx.tenant_id = m.tenant_id AND cx.numero = m.numero AND cx.instancia = m.instancia)
   AND NOT EXISTS (SELECT 1 FROM follow_up_contatos fu JOIN crm_contatos cy ON cy.id = fu.contato_id WHERE cy.tenant_id = m.tenant_id AND cy.numero = m.numero AND cy.instancia = m.instancia)
  THEN 'anne' ELSE 'lua' END`;
const vazio = () => ({ hoje: 0, recentes: 0, ultimaEm: null, ativa: false, extras: [], alerta: null });
const ativaPor = (ultima) => !!ultima && Date.now() - new Date(ultima).getTime() < 3 * 60 * 1000; // mexeu nos ultimos 3 min

async function ler(rotulo, fn) {
  try { return await fn(); } catch (err) { console.error(`Empresa: erro lendo ${rotulo}:`, err.message); return null; }
}


// ---------- Lay, Mya e Kyan ----------
const reais = (v) => `R$ ${Math.round(Number(v) || 0).toLocaleString('pt-BR')}`;
const rotuloCurto = { emProducao: 'Trabalhos em produção', atrasados: 'Trabalhos atrasados', refazer: 'Trabalhos para refazer', pacientesEsperando: 'Pacientes esperando prótese', inadimplencia: 'Inadimplência lançada', contasAVencer: 'Contas a vencer em 7 dias' };
const lancado = (v, fmt = String) => (v === null || v === undefined ? 'não lançado' : fmt(v));

// cache em memoria por clinica: devolve o ultimo valor e atualiza em segundo plano (nunca segura a tela)
const caches = new Map();
function comCache(chave, ttlMs, carregar) {
  let c = caches.get(chave);
  if (!c) { c = { em: 0, dados: null, carregando: false }; caches.set(chave, c); }
  if (!c.carregando && Date.now() - c.em > ttlMs) {
    c.carregando = true;
    carregar().then((d) => { c.dados = d; }).catch((err) => { console.error(`Empresa: ${chave}:`, err.message); }).finally(() => { c.em = Date.now(); c.carregando = false; });
  }
  return c.dados;
}

async function agenteLabEFinanceiro(tenantId, agentes) {
  const manual = (await ler('Gestao (manual)', () => gestao.resumoSemanalManual(tenantId))) || {};
  const ultimas = await ler('Gestao (ultimos lancamentos)', async () => (await pool.query(
    `SELECT setor, max(atualizado_em) AS ultima FROM gestao_lancamentos WHERE tenant_id = $1 AND setor IN ('laboratorio', 'financeiro') GROUP BY setor`,
    [tenantId],
  )).rows);
  const ultimaDe = Object.fromEntries((ultimas || []).map((r) => [r.setor, r.ultima]));

  // Lay: laboratorio
  const lab = manual.laboratorio || [];
  const v = (lista, id) => lista.find((x) => x.id === id)?.valor ?? null;
  const atrasados = v(lab, 'atrasados');
  agentes.lay = {
    ...vazio(), ultimaEm: ultimaDe.laboratorio || null, ativa: ativaPor(ultimaDe.laboratorio),
    extras: ['emProducao', 'atrasados', 'refazer', 'pacientesEsperando'].map((id) => [rotuloCurto[id], lancado(v(lab, id))]),
    alerta: atrasados > 0 ? `${atrasados} trabalho(s) atrasado(s) no laboratório` : null,
  };

  // Mya: financeiro (lancamentos do gestor + Clinicorp do mes, em cache e como consulta automatica)
  const fin = manual.financeiro || [];
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: FUSO });
  const mes = comCache(`fin:${tenantId}:${hoje.slice(0, 7)}`, 30 * 60 * 1000, () => clinicorp.comoAutomatico(() => clinicorp.getFinancialSummary(tenantId, { from: `${hoje.slice(0, 7)}-01`, to: hoje })));
  const inad = v(fin, 'inadimplencia');
  agentes.mya = {
    ...vazio(), ultimaEm: ultimaDe.financeiro || null, ativa: ativaPor(ultimaDe.financeiro),
    extras: [
      ['Vendas do mês (Clinicorp)', mes ? reais(mes.TotalSales) : 'indisponível'],
      ['Recebido no mês (Clinicorp)', mes ? reais(mes.TotalIncome) : 'indisponível'],
      ['Despesas no mês (Clinicorp)', mes ? reais(mes.TotalExpenses) : 'indisponível'],
      [rotuloCurto.inadimplencia, lancado(inad, reais)],
      [rotuloCurto.contasAVencer, lancado(v(fin, 'contasAVencer'), reais)],
    ],
    alerta: inad > 0 ? `Inadimplência de ${reais(inad)} lançada` : null,
  };
  agentes.mya.mes = mes ? { vendas: Number(mes.TotalSales) || 0, recebido: Number(mes.TotalIncome) || 0, despesas: Number(mes.TotalExpenses) || 0 } : null;
}

async function agenteTrafego(tenantId, agentes) {
  const abertos = (await ler('alertas Meta', () => metaSaude.listarAbertos(tenantId))) || [];
  const criticos = abertos.filter((a) => a.nivel === 'critico').length;
  const exec = await ler('ultima checagem Meta', () => metaSaude.ultimaExecucao(tenantId));
  const contas = (await ler('contas do painel de Vendas', () => gestaoStore.obterConfig(tenantId, 'vendas_contas_meta', []))) || [];
  const hoje = comCache(`meta:${tenantId}:${contas.join(',')}`, 15 * 60 * 1000, async () => {
    let gasto = 0; let resultados = 0;
    for (const id of contas.slice(0, 10)) {
      const linhas = await metaAds.getInsights(tenantId, { objectId: id, datePreset: 'today' });
      for (const l of linhas || []) { gasto += Number(l.spend) || 0; resultados += metaAds.extractResultsAndCPA(l).resultados || 0; }
    }
    return { gasto, resultados };
  });
  agentes.kyan = {
    ...vazio(), ultimaEm: exec?.ultima_em || null, ativa: ativaPor(exec?.ultima_em),
    extras: [
      ['Alertas abertos nas campanhas', String(abertos.length)],
      ['Alertas críticos', String(criticos)],
      ['Gasto hoje (contas do painel)', !contas.length ? 'sem contas no painel' : hoje ? `R$ ${hoje.gasto.toFixed(2).replace('.', ',')}` : 'carregando…'],
      ['Resultados hoje (contas do painel)', !contas.length ? '—' : hoje ? String(hoje.resultados) : 'carregando…'],
    ],
    alerta: criticos > 0 ? `${criticos} alerta(s) crítico(s) nas campanhas` : null,
  };
}

export async function estado(tenantId) {
  const agora = new Date();
  const agentes = { liz: vazio(), bia: vazio(), lua: vazio(), anne: vazio(), lorena: vazio(), lay: vazio(), mya: vazio(), kyan: vazio(), sonar: vazio(), pos_agendamento: vazio(), pos_venda: vazio(), nao_fechou: vazio(), marketing: vazio() };
  let pacientesHoje = null;
  if (!pool) return { agora: agora.toISOString(), agentes, pacientesHoje };
  const q = (sql) => pool.query(sql, [tenantId, FUSO]);

  // Liz e Bia: mesma IA de atendimento, separadas pela etapa em que o contato esta
  const ia = await ler('IA de atendimento', async () => (await pool.query(
    `SELECT CASE WHEN COALESCE(c.etapa, 'novo_lead') = ANY($3::text[]) THEN 'bia' ELSE 'liz' END AS ag,
            count(*) FILTER (WHERE m.criado_em >= ${HOJE_INI})::int AS hoje,
            count(*) FILTER (WHERE m.criado_em > now() - interval '10 minutes')::int AS recentes,
            count(DISTINCT m.numero) FILTER (WHERE m.criado_em >= ${HOJE_INI})::int AS pessoas,
            max(m.criado_em) AS ultima
       FROM crm_mensagens m
       LEFT JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia
      WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'ia' AND m.criado_em > now() - interval '2 days'
      GROUP BY 1`,
    [tenantId, FUSO, ETAPAS_BIA],
  )).rows);
  for (const r of ia || []) {
    const a = agentes[r.ag];
    a.hoje = r.hoje; a.recentes = r.recentes; a.ultimaEm = r.ultima; a.ativa = ativaPor(r.ultima);
    a.extras = [[r.ag === 'bia' ? 'Leads atendidos hoje' : 'Pacientes atendidos hoje', String(r.pessoas)]];
  }

  const lua = await ler('Follow Up', async () => (await q(
    `SELECT count(*) FILTER (WHERE ultima_etapa_enviada_em >= ${HOJE_INI})::int AS hoje,
            count(*) FILTER (WHERE ultima_etapa_enviada_em > now() - interval '10 minutes')::int AS recentes,
            count(*) FILTER (WHERE NOT finalizado)::int AS ativos, max(ultima_etapa_enviada_em) AS ultima
       FROM follow_up_contatos WHERE tenant_id = $1`,
  )).rows[0]);
  if (lua) agentes.lua = { hoje: lua.hoje, recentes: lua.recentes, ultimaEm: lua.ultima, ativa: ativaPor(lua.ultima), extras: [['Leads no follow-up agora', String(lua.ativos)]] };

  const anne = await ler('Follow Up Inteligente', async () => (await q(
    `SELECT count(*) FILTER (WHERE ultima_em >= ${HOJE_INI})::int AS hoje,
            count(*) FILTER (WHERE ultima_em > now() - interval '10 minutes')::int AS recentes,
            count(*) FILTER (WHERE NOT finalizado)::int AS ativos, max(ultima_em) AS ultima
       FROM fui_execucoes WHERE tenant_id = $1`,
  )).rows[0]);
  if (anne) agentes.anne = { hoje: anne.hoje, recentes: anne.recentes, ultimaEm: anne.ultima, ativa: ativaPor(anne.ultima), extras: [['Leads nos funis agora', String(anne.ativos)]] };

  const seg = await ler('Follow Up (mensagens)', async () => (await pool.query(
    `SELECT ${AG_FOLLOW} AS ag,
            count(*) FILTER (WHERE m.criado_em >= ${HOJE_INI})::int AS hoje,
            count(*) FILTER (WHERE m.criado_em > now() - interval '10 minutes')::int AS recentes,
            max(m.criado_em) AS ultima
       FROM crm_mensagens m
      WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'followup' AND m.criado_em > now() - interval '2 days'
      GROUP BY 1`,
    [tenantId, FUSO],
  )).rows);
  for (const r of seg || []) {
    const a = agentes[r.ag];
    if (a) { a.hoje = r.hoje; a.recentes = r.recentes; a.ultimaEm = r.ultima; a.ativa = ativaPor(r.ultima); }
  }

  const lorena = await ler('Aniversariantes', async () => (await q(
    `SELECT count(*) FILTER (WHERE status = 'enviado' AND enviado_em >= ${HOJE_INI})::int AS hoje,
            count(*) FILTER (WHERE status = 'enviado' AND enviado_em > now() - interval '10 minutes')::int AS recentes,
            count(*) FILTER (WHERE status = 'pendente' AND data_envio = (now() AT TIME ZONE $2)::date)::int AS pendentes,
            max(enviado_em) AS ultima
       FROM aniversariantes_envios WHERE tenant_id = $1`,
  )).rows[0]);
  if (lorena) agentes.lorena = { hoje: lorena.hoje, recentes: lorena.recentes, ultimaEm: lorena.ultima, ativa: ativaPor(lorena.ultima), extras: [['Aniversários na fila', String(lorena.pendentes)]] };

  await ler('Lay e Mya', () => agenteLabEFinanceiro(tenantId, agentes));
  await ler('Kyan', () => agenteTrafego(tenantId, agentes));
  await ler('Sonar', async () => {
    const r = await sonar.resumo(tenantId);
    agentes.sonar = {
      ...vazio(), hoje: r.hoje, ultimaEm: r.ultimaExecucao, ativa: r.emExecucao,
      extras: [
        ['Nicho', r.nicho || 'não definido (clique no Sonar)'],
        ['Objetivo', sonar.OBJETIVOS[r.objetivo]?.nome || '—'],
        ['Redes', r.redes.map((x) => sonar.REDES[x].nome).join(', ')],
        ['Profundidade', sonar.PROFUNDIDADES[r.profundidade].nome],
        ['Achados hoje', String(r.hoje)],
        ['Guardados no total', String(r.total)],
        ['Favoritos', String(r.favoritos)],
        ['Investigação automática', r.ativo ? (sonar.FREQUENCIAS[r.frequencia]?.nome || 'ligada') : 'desligada'],
      ],
      alerta: !r.emExecucao && r.ultimoErro ? r.ultimoErro : null, fala: r.fala,
    };
  });

  // Tribo de Agentes: o time do funil (numeros reais; 'Ligado' so quando o dono ligou na aba Tribo de Agentes)
  await ler('Tribo de Agentes', async () => {
    const r = await tribo.resumoParaEscritorio(tenantId);
    for (const id of AGENTES_TRIBO) {
      const d = r[id];
      Object.assign(agentes[id], {
        nome: d.nome,
        extras: [
          ['Estado', d.ativo ? 'Ligado' : 'Desligado'],
          ['Leads com ele agora', String(d.leadsAgora)],
          ['Entraram hoje', String(d.entradasHoje)],
          ['Passos na cadência', String(d.passos)],
        ],
      });
    }
    // a Bia e o CRC da Tribo: mostra o estado do agente e o que ele entregou hoje
    agentes.bia.extras = [...(agentes.bia.extras || []), ['CRC (Tribo)', r.crc.ativo ? 'Ligado' : 'Desligado'], ['Agendamentos hoje', String(r.crc.agendamentosHoje)]];
    if (r.crc.nome) agentes.bia.nome = r.crc.nome;
    agentes.marketing = { ...vazio(), extras: [['Estado', 'Em breve'], ['Vai cuidar de', 'roteiros, criativos, vídeos e sites'], ['Parceiros', 'Sonar (garimpo) e Kyan (tráfego)']] };
  });

  try {
    const ini = new Date(agora.toLocaleDateString('en-CA', { timeZone: FUSO }) + 'T00:00:00-03:00');
    const fim = new Date(ini.getTime() + 24 * 3600 * 1000 - 1);
    pacientesHoje = (await agenda.listarEventos(tenantId, ini.toISOString(), fim.toISOString())).length;
  } catch {
    pacientesHoje = null; // agenda nao conectada: o escritorio so usa o fluxo ilustrativo
  }
  return { agora: agora.toISOString(), agentes, pacientesHoje };
}

// ---------- historico (grafico do painel de cada agente) ----------
const ultimosDias = (n) => Array.from({ length: n }, (_, i) => new Date(Date.now() - (n - 1 - i) * 86400000).toLocaleDateString('en-CA', { timeZone: FUSO }));
const rotuloDia = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const porDia = (dias, rows) => { const m = new Map(rows.map((r) => [r.d, Number(r.n)])); return dias.map((d) => ({ rotulo: rotuloDia(d), valor: m.get(d) || 0 })); };

export async function historico(tenantId, agente) {
  if (!AGENTES_VALIDOS.includes(agente)) throw new Error('Agente invalido.');
  if (!pool) return { titulo: 'Histórico indisponível', pontos: [] };
  const dias = ultimosDias(7);

  if (agente === 'sonar') return { titulo: 'Achados do Sonar nos últimos 7 dias', pontos: porDia(dias, await sonar.historico(tenantId)) };
  if (agente === 'liz' || agente === 'bia') {
    const rows = (await pool.query(
      `SELECT to_char(m.criado_em AT TIME ZONE $2, 'YYYY-MM-DD') AS d, count(*) AS n
         FROM crm_mensagens m
         LEFT JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'ia' AND m.criado_em > now() - interval '8 days'
          AND (COALESCE(c.etapa, 'novo_lead') = ANY($3::text[])) = $4
        GROUP BY 1`,
      [tenantId, FUSO, ETAPAS_BIA, agente === 'bia'],
    )).rows;
    return { titulo: `Mensagens da ${agente === 'bia' ? 'Bia' : 'Liz'} nos últimos 7 dias`, pontos: porDia(dias, rows) };
  }
  if (agente === 'lua' || agente === 'anne') {
    const rows = (await pool.query(
      `SELECT to_char(m.criado_em AT TIME ZONE $2, 'YYYY-MM-DD') AS d, count(*) AS n FROM crm_mensagens m
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'followup' AND m.criado_em > now() - interval '8 days'
          AND (${AG_FOLLOW}) = $3 GROUP BY 1`,
      [tenantId, FUSO, agente],
    )).rows;
    return { titulo: `Mensagens ${agente === 'lua' ? 'da Lua (Follow Up)' : 'da Anne (funis)'} nos últimos 7 dias`, pontos: porDia(dias, rows) };
  }
  if (AGENTES_TRIBO.includes(agente)) {
    const rows = (await pool.query(
      `SELECT to_char(enviado_em AT TIME ZONE $2, 'YYYY-MM-DD') AS d, count(*) AS n FROM tribo_envios
        WHERE tenant_id = $1 AND agente = $3 AND status = 'enviado' AND enviado_em > now() - interval '8 days' GROUP BY 1`,
      [tenantId, FUSO, agente],
    )).rows;
    return { titulo: 'Passos da cadência enviados nos últimos 7 dias', pontos: porDia(dias, rows) };
  }
  if (agente === 'marketing') return { titulo: 'O Marketing ainda não tem atividade registrada', pontos: [] };
  if (agente === 'lorena') {
    const rows = (await pool.query(
      `SELECT to_char(enviado_em AT TIME ZONE $2, 'YYYY-MM-DD') AS d, count(*) AS n FROM aniversariantes_envios
        WHERE tenant_id = $1 AND status = 'enviado' AND enviado_em > now() - interval '8 days' GROUP BY 1`,
      [tenantId, FUSO],
    )).rows;
    return { titulo: 'Aniversários enviados nos últimos 7 dias', pontos: porDia(dias, rows) };
  }
  if (agente === 'lay' || agente === 'mya') {
    const [setor, indicador, titulo] = agente === 'lay'
      ? ['laboratorio', 'emProducao', 'Trabalhos em produção (lançado por semana)']
      : ['financeiro', 'inadimplencia', 'Inadimplência lançada em R$ (por semana)'];
    const rows = (await pool.query(
      `SELECT to_char(semana, 'DD/MM') AS rotulo, valor FROM gestao_lancamentos
        WHERE tenant_id = $1 AND setor = $2 AND indicador = $3 AND semana >= current_date - 49 ORDER BY semana`,
      [tenantId, setor, indicador],
    )).rows;
    return { titulo, pontos: rows.map((r) => ({ rotulo: r.rotulo, valor: Number(r.valor) })) };
  }
  // kyan: gasto por dia nas contas do painel de Vendas (Meta, cache de 30 min)
  const contas = (await gestaoStore.obterConfig(tenantId, 'vendas_contas_meta', [])) || [];
  if (!contas.length) return { titulo: 'Escolha contas no painel de Vendas para ver o gasto por dia', pontos: [] };
  const dados = comCache(`kyanhist:${tenantId}:${contas.join(',')}`, 30 * 60 * 1000, async () => {
    const soma = new Map();
    for (const id of contas.slice(0, 10)) {
      const rel = await metaAds.getSpendReport(tenantId, { accountId: id, since: dias[0], until: dias[6], timeIncrement: '1' });
      for (const r of rel) for (const pt of r.porPeriodo || []) soma.set(pt.inicio, (soma.get(pt.inicio) || 0) + pt.gasto);
    }
    return dias.map((d) => ({ rotulo: rotuloDia(d), valor: Math.round((soma.get(d) || 0) * 100) / 100 }));
  });
  if (!dados) return { titulo: 'Gasto por dia (R$)', pontos: [], carregando: true };
  return { titulo: 'Gasto por dia nas contas do painel (R$)', pontos: dados };
}

// ---------- atividade recente (o que cada agente fez, com dados reais do app) ----------
const NOME = `COALESCE(NULLIF(split_part(c.nome, ' ', 1), ''), 'contato')`;
const JOIN_C = 'LEFT JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia';
const ROTULO_LANC = { emProducao: 'Trabalhos em produção', atrasados: 'Trabalhos atrasados', refazer: 'Trabalhos para refazer', prazoMedio: 'Prazo médio (dias)', pacientesEsperando: 'Pacientes esperando prótese', vendas: 'Vendas', recebido: 'Recebido', despesas: 'Despesas', inadimplencia: 'Inadimplência', contasAVencer: 'Contas a vencer em 7 dias' };

export async function atividade(tenantId, agente) {
  if (!AGENTES_VALIDOS.includes(agente)) throw new Error('Agente invalido.');
  if (!pool) return { itens: [] };
  let itens = [];
  if (agente === 'sonar') {
    itens = (await sonar.listarAchados(tenantId, { limite: 6 })).map((r) => ({ quando: r.criado_em, texto: `Achou: ${r.titulo.slice(0, 70)} (${r.plataforma})` }));
    return { itens };
  }
  if (agente === 'liz' || agente === 'bia') {
    const rows = (await pool.query(
      `SELECT m.criado_em AS quando, ${NOME} AS nome FROM crm_mensagens m ${JOIN_C}
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'ia'
          AND (COALESCE(c.etapa, 'novo_lead') = ANY($2::text[])) = $3
        ORDER BY m.criado_em DESC LIMIT 6`,
      [tenantId, ETAPAS_BIA, agente === 'bia'],
    )).rows;
    itens = rows.map((r) => ({ quando: r.quando, texto: `Respondeu ${r.nome}` }));
  } else if (agente === 'lua' || agente === 'anne') {
    const rows = (await pool.query(
      `SELECT m.criado_em AS quando, ${NOME} AS nome FROM crm_mensagens m ${JOIN_C}
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'followup' AND (${AG_FOLLOW}) = $2
        ORDER BY m.criado_em DESC LIMIT 6`,
      [tenantId, agente],
    )).rows;
    itens = rows.map((r) => ({ quando: r.quando, texto: agente === 'lua' ? `Follow-up enviado para ${r.nome}` : `Mensagem do funil enviada para ${r.nome}` }));
  } else if (AGENTES_TRIBO.includes(agente)) {
    const rows = (await pool.query(
      `SELECT e.enviado_em AS quando, COALESCE(NULLIF(split_part(c.nome, ' ', 1), ''), 'contato') AS nome, p.rotulo
         FROM tribo_envios e JOIN crm_contatos c ON c.id = e.contato_id JOIN tribo_passos p ON p.id = e.passo_id
        WHERE e.tenant_id = $1 AND e.agente = $2 AND e.status = 'enviado' ORDER BY e.enviado_em DESC LIMIT 6`,
      [tenantId, agente],
    )).rows;
    itens = rows.map((r) => ({ quando: r.quando, texto: `${r.rotulo || 'Passo'} enviado para ${r.nome}` }));
  } else if (agente === 'marketing') {
    itens = [];
  } else if (agente === 'lorena') {
    const rows = (await pool.query(
      `SELECT enviado_em AS quando, COALESCE(NULLIF(split_part(nome, ' ', 1), ''), 'paciente') AS nome FROM aniversariantes_envios
        WHERE tenant_id = $1 AND status = 'enviado' AND enviado_em IS NOT NULL ORDER BY enviado_em DESC LIMIT 6`,
      [tenantId],
    )).rows;
    itens = rows.map((r) => ({ quando: r.quando, texto: `Parabéns enviado para ${r.nome}` }));
  } else if (agente === 'lay' || agente === 'mya') {
    const rows = (await pool.query(
      `SELECT atualizado_em AS quando, indicador, valor FROM gestao_lancamentos WHERE tenant_id = $1 AND setor = $2 ORDER BY atualizado_em DESC LIMIT 6`,
      [tenantId, agente === 'lay' ? 'laboratorio' : 'financeiro'],
    )).rows;
    itens = rows.map((r) => ({ quando: r.quando, texto: `${ROTULO_LANC[r.indicador] || r.indicador}: ${['inadimplencia', 'contasAVencer', 'vendas', 'recebido', 'despesas'].includes(r.indicador) ? reais(r.valor) : r.valor}` }));
  } else {
    const rows = await ler('alertas Meta (atividade)', () => metaSaude.listarAbertos(tenantId));
    itens = (rows || []).slice(0, 6).map((r) => ({ quando: r.atualizado_em, texto: `${r.titulo}${r.conta_nome ? ` · ${r.conta_nome}` : ''}`, nivel: r.nivel }));
  }
  return { itens };
}

// ---------- Kyan: escolher um cliente (conta de anuncio) ou BM e ver os dados basicos da campanha ----------
// cache que espera a 1a carga (varias chamadas ao Meta) e depois responde na hora, atualizando em segundo plano
const cacheA = new Map();
async function obterCache(chave, ttlMs, carregar) {
  let c = cacheA.get(chave);
  if (!c) { c = { em: 0, dados: null, erro: null, promessa: null }; cacheA.set(chave, c); }
  if (Date.now() - c.em > ttlMs && !c.promessa) {
    c.promessa = carregar()
      .then((d) => { c.dados = d; c.erro = null; c.em = Date.now(); })
      .catch((e) => { c.erro = e.message; c.em = Date.now() - ttlMs + 30000; }) // tenta de novo em 30 s
      .finally(() => { c.promessa = null; });
  }
  if (!c.dados && c.promessa) await c.promessa;
  if (!c.dados && c.erro) throw new Error(c.erro);
  return c.dados;
}

// conexoes do Meta (uma por BM/cliente) que falharam na ultima leitura: a tela mostra qual precisa ser reconectada
const falhasMeta = new Map();
async function listaContasMeta(tenantId) {
  return obterCache(`kyan:contas:${tenantId}`, 10 * 60 * 1000, async () => {
    const { contas, falhas } = await metaAds.listAdAccountsDetalhado(tenantId);
    falhasMeta.set(tenantId, falhas || []);
    return contas.map((c) => ({ id: c.id, nome: c.name, grupo: c.empresa || c.business_name || 'Contas', ativa: c.account_status === 1 }));
  });
}

export async function kyanContas(tenantId) {
  let lista;
  try { lista = await listaContasMeta(tenantId); } catch (err) { return { grupos: [], aviso: err.message, falhas: falhasMeta.get(tenantId) || [], semContas: [], totalContas: 0, totalBms: 0 }; }
  const mapa = new Map();
  for (const c of lista) { if (!mapa.has(c.grupo)) mapa.set(c.grupo, []); mapa.get(c.grupo).push({ id: c.id, nome: c.nome, ativa: c.ativa }); }
  // conexoes (BMs) que estao cadastradas mas nao devolveram nenhuma conta de anuncios
  const rotulos = (await tenantConfig.obterMetaAdsTokens(tenantId).catch(() => [])).map((t) => t.label);
  return {
    grupos: [...mapa.entries()].map(([grupo, contas]) => ({ grupo, contas })),
    falhas: falhasMeta.get(tenantId) || [],
    semContas: rotulos.filter((r) => !mapa.has(r)),
    totalContas: lista.length,
    totalBms: mapa.size,
  };
}

// deixa a lista de contas do Meta pronta ANTES de abrir o escritorio (a 1a leitura demora ~9 s: sao varias chamadas ao Meta, uma por BM)
export async function aquecerKyan() {
  if (!pool) return;
  const { rows } = await pool.query('SELECT tenant_id FROM tenant_config WHERE meta_ads_tokens_enc IS NOT NULL');
  for (const { tenant_id: id } of rows) await kyanContas(id).catch(() => {});
}

// clientes escolhidos pra ficar ATIVOS (monitorados) na sala de Trafego: cada um vira um avatar com o nome da unidade
export async function kyanMonitorados(tenantId) {
  const lista = await listaContasMeta(tenantId).catch(() => []);
  return { max: kyanClientes.MAX_MONITORADOS, contas: await kyanClientes.listar(tenantId, lista) };
}
export async function kyanDefinirMonitorados(tenantId, ids) {
  const lista = await listaContasMeta(tenantId);
  return { max: kyanClientes.MAX_MONITORADOS, contas: await kyanClientes.definir(tenantId, ids, lista) };
}

const somaLinhas = (linhas) => {
  const t = { gasto: 0, resultados: 0, impressoes: 0, cliques: 0 };
  for (const l of linhas || []) {
    t.gasto += Number(l.spend) || 0; t.impressoes += Number(l.impressions) || 0; t.cliques += Number(l.clicks) || 0;
    t.resultados += metaAds.extractResultsAndCPA(l).resultados || 0;
  }
  return t;
};
const fechar = (t) => ({
  gasto: Math.round(t.gasto * 100) / 100, resultados: t.resultados, impressoes: t.impressoes, cliques: t.cliques,
  cpl: t.resultados > 0 ? Math.round((t.gasto / t.resultados) * 100) / 100 : null,
  ctr: t.impressoes > 0 ? Math.round((t.cliques / t.impressoes) * 10000) / 100 : null,
});

export async function kyanCliente(tenantId, sel, diasPeriodo = 7) {
  const nDias = [7, 14, 30].includes(Number(diasPeriodo)) ? Number(diasPeriodo) : 7;
  const lista = await listaContasMeta(tenantId); // so as contas DESTE cliente da Lumia: nunca aceita id de fora
  const selecionadas = String(sel || '').startsWith('bm:')
    ? lista.filter((c) => c.grupo === String(sel).slice(3))
    : lista.filter((c) => c.id === sel);
  if (!selecionadas.length) throw new Error('Cliente ou BM não encontrado.');
  const alvo = selecionadas.slice(0, 12);
  const nome = String(sel).startsWith('bm:') ? `${String(sel).slice(3)} (${selecionadas.length} conta${selecionadas.length > 1 ? 's' : ''})` : selecionadas[0].nome;
  const dias = ultimosDias(nDias);

  const dados = await obterCache(`kyan:cliente:${tenantId}:${sel}:${nDias}`, 10 * 60 * 1000, async () => {
    const hoje = { gasto: 0, resultados: 0, impressoes: 0, cliques: 0 };
    const per = { gasto: 0, resultados: 0, impressoes: 0, cliques: 0 };
    const porDiaGasto = new Map();
    let campanhasAtivas = 0;
    const falhas = [];
    for (const c of alvo) {
      try {
        const [h, w, serie, camps] = await Promise.all([
          metaAds.getInsights(tenantId, { objectId: c.id, datePreset: 'today' }),
          metaAds.getInsights(tenantId, { objectId: c.id, datePreset: `last_${nDias}d` }),
          metaAds.getSpendReport(tenantId, { accountId: c.id, since: dias[0], until: dias[nDias - 1], timeIncrement: '1' }),
          metaAds.listCampaigns(tenantId, { accountId: c.id }),
        ]);
        for (const [alvoSoma, linhas] of [[hoje, h], [per, w]]) { const t = somaLinhas(linhas); for (const k of Object.keys(alvoSoma)) alvoSoma[k] += t[k]; }
        for (const r of serie) for (const pt of r.porPeriodo || []) porDiaGasto.set(pt.inicio, (porDiaGasto.get(pt.inicio) || 0) + pt.gasto);
        campanhasAtivas += (camps || []).filter((x) => x.effective_status === 'ACTIVE').length;
      } catch (err) { falhas.push(`${c.nome}: ${err.message}`); }
    }
    return {
      hoje: fechar(hoje), per: fechar(per), periodoDias: nDias, campanhasAtivas, falhas,
      dias: dias.map((d) => ({ rotulo: rotuloDia(d), valor: Math.round((porDiaGasto.get(d) || 0) * 100) / 100 })),
      atualizadoEm: new Date().toISOString(),
    };
  });

  const ids = new Set(alvo.map((c) => String(c.id).replace('act_', '')));
  const abertos = (await ler('alertas Meta (cliente)', () => metaSaude.listarAbertos(tenantId))) || [];
  const alertas = abertos.filter((a) => ids.has(String(a.conta_id).replace('act_', '')))
    .map((a) => ({ titulo: a.titulo, conta: a.conta_nome, nivel: a.nivel, quando: a.atualizado_em }));
  return { sel, nome, contas: alvo.length, ...dados, alertas };
}
