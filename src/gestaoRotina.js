// Rotina do gestor: checklist diario por setor, dia da semana de cada setor, CRCs, metas em faixas
// (baixo/medio/alto) e resultados do setor Comercial. Logica pura sobre um "repo" (Postgres na Lumia,
// memoria no modo demonstracao), sempre por tenant. ESTE ARQUIVO E COPIADO IGUAL NA LUMIA
// (src/gestaoRotina.js), a partir do app lumia-gestao/src/rotina.js: mudou num, copie no outro.
//
// repo: obterConfig(t, chave, padrao), salvarConfig(t, chave, valor),
//       marcasChecklist(t, setor|null, de, ate) -> [{ setor, dia, item, em }], marcarChecklist(t, setor, dia, item, feito),
//       diarioDoPeriodo(t, setor, de, ate) -> [{ dia, crc, indicador, valor }], salvarDiario(t, setor, dia, crc, indicador, valor|null)

export const SETORES_ROTINA = [
  // segunda tem dois setores; sexta fica livre (cada clinica troca o dia dentro da aba do setor)
  { id: 'recepcao', nome: 'Recepção', diaPadrao: 1 },
  { id: 'vendas', nome: 'Comercial (CRMs)', diaPadrao: 1 },
  { id: 'asbs', nome: 'ASBs', diaPadrao: 2 },
  { id: 'laboratorio', nome: 'Laboratório protético', diaPadrao: 3 },
  { id: 'financeiro', nome: 'Financeiro', diaPadrao: 4 },
];
export const DIAS_NOME = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

// checklist padrao de cada setor (a clinica pode editar no app; o salvo substitui o padrao).
// grupo = sub-checklist dentro do setor (itens do mesmo grupo ficam juntos); campos = numeros do dia lancados no proprio item.
const G_CONCIERGE = 'Rotina da Concierge';
const G_RECEPCAO = 'Demais rotinas da Recepção';
const G_PACIENTES = 'Pacientes agendados e em atendimento: conferir';
export const CHECKLIST_PADRAO = {
  vendas: [
    { id: 'v1', texto: 'Leads das CRCs: leads, agendamentos, comparecimentos, faltas e ligações do dia (lançar no app)' },
    { id: 'v2', texto: 'Faltas já reagendadas?' },
    { id: 'v3', texto: 'CRCs registrando descrição e informações importantes na ficha do lead' },
    { id: 'v4', texto: 'CRCs respeitando a ordem da rotina de atendimento' },
    { id: 'v5', texto: 'CRCs ligando e enviando os conteúdos dos funis de acompanhamento dos agendados' },
    { id: 'v6', texto: 'Vídeos de confirmação do avaliador postados até 14h e enviados a todos até 16h30' },
    { id: 'v7', texto: 'Meta Ads: investimento, leads, custo por lead e agendamentos de cada campanha' },
    { id: 'v8', texto: 'Metas de agendamento, comparecimento e vendas: realizado × meta e projeção do mês' },
    { id: 'v9', texto: 'CRC de follow-up 2: blocos de horário cumpridos e checklist do fim do dia (indicações, retornos + 10 atrasados, ~5 parciais, ~5 com +60 dias, aniversariantes)' },
    { id: 'v10', texto: 'Campanha de resgate do mês: lista contatada e mensagens do dia 0, 7 e 14 em dia' },
    { id: 'v11', texto: 'Descontos e condições dentro da política comercial (exceção só com o diretor)' },
    { id: 'v12', texto: 'IA da Lumia respondendo bem? Precisa de ajuste?' },
  ],
  recepcao: [
    { id: 'c1', grupo: G_CONCIERGE, texto: 'Tour com os pacientes: está fazendo? Como está sendo feito?' },
    { id: 'c2', grupo: G_CONCIERGE, texto: 'Lista de pacientes em atendimento' },
    { id: 'c3', grupo: G_CONCIERGE, texto: 'Indicação' },
    { id: 'c4', grupo: G_CONCIERGE, texto: 'Avaliações no Google e respostas aos comentários do Google' },
    { id: 'c5', grupo: G_CONCIERGE, texto: 'Pesquisa interna com os pacientes' },
    { id: 'c6', grupo: G_CONCIERGE, texto: 'Pesquisa de experiência do cliente' },
    { id: 'c7', grupo: G_CONCIERGE, texto: 'Acompanhamento dos pacientes pós-cirurgia' },
    { id: 'r8', grupo: G_RECEPCAO, texto: 'Ligações de pacientes: quantas atendidas e quantas perdidas', campos: [{ id: 'ligacoesAtendidas', rotulo: 'Atendidas' }, { id: 'ligacoesPerdidas', rotulo: 'Perdidas' }] },
    { id: 'r9', grupo: G_RECEPCAO, texto: 'Consultas finais: lembrar a recepção de fazer os agendamentos' },
    { id: 'r2', grupo: G_RECEPCAO, texto: 'WhatsApp: conversas sem resposta e tempo de resposta aos pacientes' },
    { id: 'r3', grupo: G_RECEPCAO, texto: 'Todos os atendidos saíram com o próximo agendamento (exceto quem finalizou)' },
    { id: 'r4', grupo: G_RECEPCAO, texto: 'Alertas de retorno: pacientes de 2026 atualizados e andamento dos antigos' },
    { id: 'r5', grupo: G_RECEPCAO, texto: 'Confirmações de amanhã feitas e faltas de hoje remarcadas' },
    { id: 'r7', grupo: G_RECEPCAO, texto: 'Cadastros completos (telefone, documento e e-mail)' },
    { id: 'r6', grupo: G_PACIENTES, texto: 'Protocolos e unitários pagos no boleto: já têm 70% do valor pago?' },
    { id: 'p1', grupo: G_PACIENTES, texto: 'Pacientes de orto do dia que ainda não atualizaram para o pacote de orto: encaminhar ao financeiro' },
    { id: 'p2', grupo: G_PACIENTES, texto: 'Paciente que finalizar: chamar na hora o avaliador para a avaliação final' },
  ],
  asbs: [
    { id: 'a1', texto: 'Trabalhos subindo para o laboratório na hora em que o dentista conclui a etapa' },
    { id: 'a2', texto: 'Grupo da prótese criado para cada paciente que começou prótese, com as etapas registradas' },
    { id: 'a3', texto: 'Esterilização em dia, sem atraso de material' },
    { id: 'a4', texto: 'Estoque: itens em falta ou abaixo do mínimo' },
    { id: 'a5', texto: 'Consultórios organizados e conferidos' },
  ],
  laboratorio: [
    { id: 'l1', texto: 'Retrabalho da semana: trabalhos refeitos e o motivo' },
    { id: 'l2', texto: 'Etapas realizadas por dentista (protocolo e implante unitário) lançadas no app' },
    { id: 'l3', texto: 'Controle protético: trabalhos atrasados ou acumulados em alguma etapa' },
    { id: 'l4', texto: 'Gasto com laboratório externo × produção do laboratório próprio' },
    { id: 'l5', texto: 'Todos os trabalhos concluídos subiram pelas ASB/TSB no mesmo dia' },
    { id: 'l6', texto: 'Trabalhos mandados ao laboratório externo sem necessidade: cobrar e registrar' },
    { id: 'l7', texto: 'Pacientes esperando prótese avisados do prazo' },
  ],
  financeiro: [
    { id: 'f1', texto: 'Recebido × vendido da semana' },
    { id: 'f2', texto: 'Inadimplência: boletos vencidos, 30 maiores devedores e régua de cobrança' },
    { id: 'f3', texto: 'Contas dos próximos 7 dias cobertas pelo caixa' },
    { id: 'f4', texto: 'Fase protética só agendada com 70% pago; atrasados com a próxima fase suspensa' },
    { id: 'f5', texto: 'Exceções comerciais da semana aprovadas pelo diretor e registradas' },
    { id: 'f6', texto: 'Fluxo de caixa da semana atualizado' },
  ],
};

// ---------- CRC de follow-up 2 (resgate da base) ----------
export const FRENTES_FU2 = [
  { id: 'indicacao', rotulo: 'Indicações', metaPadrao: 25000 },
  { id: 'parciais', rotulo: 'Orçamentos parcialmente em aberto', metaPadrao: 40000 },
  { id: 'retornos', rotulo: 'Alertas de retorno', metaPadrao: 20000 },
  { id: 'mais60', rotulo: 'Orçamentos com mais de 60 dias', metaPadrao: 60000 },
];
export const CAMPANHAS_FU2 = {
  1: { nome: 'Ano Novo, Sorriso Novo', lista: 'Orçamentos antigos sem fechamento (prioridade: os do 2º semestre)', condicao: 'Manter o valor do orçamento antigo sem reajuste (até 10% se precisar)', validade: 'até 31/01' },
  2: { nome: 'Sorriso de Carnaval', lista: 'Fizeram clareamento há mais de 1 ano + orçaram clareamento e não fecharam', condicao: 'Até 15% no clareamento', validade: 'até a semana anterior ao carnaval' },
  3: { nome: 'Apoio: aniversário da clínica', lista: 'Orçamentos parciais e antigos dentro da campanha principal', condicao: 'A da campanha principal', validade: 'datas da campanha principal', apoio: true },
  4: { nome: 'Adeus Dentadura', lista: 'Usam prótese móvel feita na clínica → implante', condicao: 'Até 10% + parcelamento estendido', validade: 'até 30/04' },
  5: { nome: 'Espaço Vazio', lista: 'Fizeram extração e não colocaram implante', condicao: 'Até 10% no implante unitário', validade: 'até 31/05' },
  6: { nome: 'Apoio: campanha de junho', lista: 'Listas definidas com a campanha principal', condicao: 'A da campanha principal', validade: 'datas da campanha principal', apoio: true },
  7: { nome: 'Termine o que Começou', lista: 'Tratamentos iniciados e não concluídos / orçamento parcial', condicao: 'Valor original + até 10% para concluir', validade: 'até 31/07' },
  8: { nome: 'Sorriso do Pai', lista: 'Homens com prótese móvel, orçamento aberto ou tratamento não concluído', condicao: 'Até 10%', validade: 'até o Dia dos Pais' },
  9: { nome: 'Apoio: campanha de setembro', lista: 'Listas definidas com a campanha principal', condicao: 'A da campanha principal', validade: 'datas da campanha principal', apoio: true },
  10: { nome: 'Lista VIP Black', lista: 'Orçamentos abertos do ano → aquecimento para o Black', condicao: 'Sem desconto: acesso antecipado e prioridade na agenda', validade: 'inscrição até 31/10' },
  11: { nome: 'Apoio: Black Implantes', lista: 'Toda a Lista VIP montada em outubro', condicao: 'A da campanha principal', validade: 'datas do Black', apoio: true },
  12: { nome: 'Sorriso Completo', lista: 'Fizeram protocolo em um arco → oferecer o outro arco', condicao: 'Até 10% ou parcelamento estendido no 2º arco', validade: 'até 23/12' },
};
export const CAMPOS_CAMPANHA = [
  { id: 'lista', rotulo: 'Pacientes na lista' },
  { id: 'contatados', rotulo: 'Contatados' },
  { id: 'agendados', rotulo: 'Agendaram' },
  { id: 'compareceram', rotulo: 'Compareceram' },
  { id: 'fecharam', rotulo: 'Fecharam' },
  { id: 'faturamento', rotulo: 'Faturamento (R$)' },
];
const CRC_FU2 = 'fu2'; // marcador na tabela de lancamentos diarios (setor vendas)

// ---------- Laboratorio: etapas por dentista ----------
export const ETAPAS_LAB = [
  { id: 'protocolo', rotulo: 'Etapas de protocolo' },
  { id: 'unitario', rotulo: 'Etapas de implante unitário' },
];

// Checagem diaria do gestor (aba propria + lembrete das 8h no WhatsApp montado com estes itens).
// Padrao = a lista que o gestor da Vitaly passou; cada tenant edita a sua na aba.
export const CHECAGEM_PADRAO = [
  { id: 'lab', nome: 'Laboratório', emoji: '🦷', itens: [
    { id: 'lab1', texto: 'Taxa de retrabalho' },
    { id: 'lab2', texto: 'Atraso na entrega dos trabalhos' },
    { id: 'lab3', texto: 'Todos os trabalhos prontos estão agendados?' },
  ] },
  { id: 'rec', nome: 'Recepção', emoji: '📞', itens: [
    { id: 'rec1', texto: 'Fila de espera do WhatsApp: estão demorando para responder? (olhar no app)' },
    { id: 'rec2', texto: 'Algum paciente saindo sem o próximo agendamento?' },
  ] },
  { id: 'fin', nome: 'Financeiro', emoji: '💰', itens: [
    { id: 'fin1', texto: 'Cobranças do dia' },
    { id: 'fin2', texto: 'A régua de cobrança está sendo executada?' },
  ] },
  { id: 'mkt', nome: 'Marketing', emoji: '📱', itens: [
    { id: 'mkt1', texto: 'Instagram: 10 stories criados hoje?' },
    { id: 'mkt2', texto: 'Feed: postaram?' },
    { id: 'mkt3', texto: 'Os vídeos gravados já estão editados?' },
  ] },
  { id: 'vis', nome: 'Vistoria geral da clínica', emoji: '🏥', itens: [
    { id: 'vis1', texto: 'Limpeza geral de toda a estrutura' },
    { id: 'vis2', texto: 'Organização e limpeza dos consultórios' },
    { id: 'vis3', texto: 'Calçada e fachada: mato e sujeira' },
    { id: 'vis4', texto: 'Ar-condicionados: todos funcionando?' },
    { id: 'vis5', texto: 'Lâmpadas e iluminação' },
  ] },
];
// texto do WhatsApp com os itens (usado pelo lembrete especial "checagem" na Lumia)
export function textoChecagem(grupos) {
  return (grupos || []).filter((g) => g.itens?.length)
    .map((g) => `${g.emoji ? `${g.emoji} ` : ''}*${String(g.nome).toUpperCase()}*\n${g.itens.map((i) => `☐ ${i.texto}`).join('\n')}`)
    .join('\n\n');
}

export const INDICADORES_COMERCIAL = {
  individual: [
    { id: 'ligacoes', rotulo: 'Ligações' },
    { id: 'leadsTrabalhados', rotulo: 'Leads trabalhados' },
    { id: 'leadsFalados', rotulo: 'Leads falados' },
    { id: 'agendamentos', rotulo: 'Agendamentos' },
  ],
  geral: [
    { id: 'agendamentos', rotulo: 'Agendamentos' },
    { id: 'comparecimentos', rotulo: 'Comparecimentos' },
    { id: 'fechamentos', rotulo: 'Fechamentos / vendas' },
  ],
};
const f = (baixo, medio, alto) => ({ baixo, medio, alto });
export const METAS_PADRAO = {
  individual: { ligacoes: f(180, 220, 320), leadsTrabalhados: f(63, 100, 120), leadsFalados: f(20, 30, 40), agendamentos: f(6, 10, 13) },
  diaria: { agendamentos: f(16, 20, 25), comparecimentos: f(6, 8, 11), fechamentos: f(2, 4, 6) },
  mensal: { agendamentos: f(384, 480, 500), comparecimentos: f(154, 192, 200), fechamentos: f(46, 58, 60) },
};
const GRUPO_INDICADORES = { individual: INDICADORES_COMERCIAL.individual, diaria: INDICADORES_COMERCIAL.geral, mensal: INDICADORES_COMERCIAL.geral };

// faixa de desempenho: abaixo (nao chegou no baixo), baixo, medio, alto
export function faixa(valor, m) {
  if (valor === null || valor === undefined || !m) return 'sem_dados';
  if (valor >= m.alto) return 'alto';
  if (valor >= m.medio) return 'medio';
  if (valor >= m.baixo) return 'baixo';
  return 'abaixo';
}
const PONTOS_FAIXA = { alto: 3, medio: 2, baixo: 1, abaixo: 0, sem_dados: 0 };
export const NIVEIS = [
  { min: 0, nome: 'Iniciante' }, { min: 60, nome: 'Bronze' }, { min: 120, nome: 'Prata' }, { min: 200, nome: 'Ouro' }, { min: 300, nome: 'Diamante' },
];

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;
export const hojeMaceio = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
export const somarDias = (iso, n) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
export const diaSemanaDe = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const ultimoDiaDoMes = (iso) => { const d = new Date(`${iso.slice(0, 8)}01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return d.toISOString().slice(0, 10); };
const novoId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ehUtil = (iso) => diaSemanaDe(iso) !== 0; // segunda a sabado contam como dia de trabalho

function checarSetor(setor) { if (!SETORES_ROTINA.some((s) => s.id === setor)) throw new Error('Setor inválido.'); }

export function criarRotina(repo, { hoje = hojeMaceio } = {}) {
  const checarDia = (iso) => {
    const h = hoje();
    if (!DATA_RE.test(iso || '')) throw new Error('Data inválida (use AAAA-MM-DD).');
    if (iso > h) throw new Error('Esse dia ainda não chegou.');
    if (iso < somarDias(h, -400)) throw new Error('Data antiga demais.');
    return iso;
  };

  // ---------- dia da semana de cada setor ----------
  async function dias(t) {
    const salvo = (await repo.obterConfig(t, 'rotina_dias', {})) || {};
    return Object.fromEntries(SETORES_ROTINA.map((s) => [s.id, Number.isInteger(salvo[s.id]) ? salvo[s.id] : s.diaPadrao]));
  }
  async function salvarDia(t, setor, dia) {
    checarSetor(setor);
    const n = Number(dia);
    if (!Number.isInteger(n) || n < 0 || n > 6) throw new Error('Dia da semana inválido.');
    const atual = await dias(t);
    atual[setor] = n;
    await repo.salvarConfig(t, 'rotina_dias', atual);
    return atual;
  }

  // ---------- checklist ----------
  async function itens(t, setor) {
    checarSetor(setor);
    const salvo = await repo.obterConfig(t, `checklist_itens_${setor}`, null);
    return Array.isArray(salvo) ? salvo : CHECKLIST_PADRAO[setor].map((x) => ({ ...x }));
  }
  async function salvarItens(t, setor, lista) {
    checarSetor(setor);
    if (!Array.isArray(lista)) throw new Error('Envie a lista de itens.');
    if (lista.length > 30) throw new Error('No máximo 30 itens por checklist.');
    const existentes = new Map((await itens(t, setor)).map((i) => [i.id, i]));
    const novos = lista.map((i) => {
      const texto = String(i?.texto || '').trim();
      if (!texto) throw new Error('Item do checklist sem texto.');
      if (texto.length > 240) throw new Error('Item do checklist com mais de 240 caracteres.');
      const grupo = String(i?.grupo || '').trim().replace(/\s+/g, ' ');
      if (grupo.length > 60) throw new Error('Nome do bloco muito longo (até 60 letras).');
      const antigo = i.id ? existentes.get(i.id) : null;
      // os campos de numero (ex: ligacoes) sao do sistema: seguem o item, nao vem da tela
      return { id: antigo ? antigo.id : novoId('i'), texto, ...(grupo ? { grupo } : {}), ...(antigo?.campos ? { campos: antigo.campos } : {}) };
    });
    if (new Set(novos.map((i) => i.id)).size !== novos.length) throw new Error('Item repetido na lista.');
    await repo.salvarConfig(t, `checklist_itens_${setor}`, novos);
    return novos;
  }
  async function checklist(t, setor, diaIso) {
    checarSetor(setor);
    const d = checarDia(diaIso || hoje());
    const [its, marcas, ds, notas] = await Promise.all([itens(t, setor), repo.marcasChecklist(t, setor, d, d), dias(t), notasDoSetor(t, setor)]);
    // so consulta os numeros do dia nos setores que tem item com campos
    const valores = its.some((i) => i.campos) ? Object.fromEntries((await repo.diarioDoPeriodo(t, setor, d, d)).filter((l) => l.crc === '').map((l) => [l.indicador, Number(l.valor)])) : {};
    const feitos = new Map(marcas.map((m) => [m.item, m.em]));
    return {
      setor, dia: d, hoje: hoje(), diaAgendado: ds[setor], ehDiaAgendado: diaSemanaDe(d) === ds[setor],
      itens: its.map((i) => ({ ...i, feito: feitos.has(i.id), feitoEm: feitos.get(i.id) || null, nota: notas[d]?.[i.id] || '', ...(i.campos ? { campos: i.campos.map((c) => ({ ...c, valor: valores[c.id] ?? null })) } : {}) })),
    };
  }
  // observacao do dia em cada item (texto curto). Guardada por setor na config, so os ultimos 4 meses.
  async function notasDoSetor(t, setor) {
    const n = await repo.obterConfig(t, `checklist_notas_${setor}`, {});
    return n && typeof n === 'object' && !Array.isArray(n) ? n : {};
  }
  async function anotar(t, setor, diaIso, item, texto) {
    checarSetor(setor);
    const d = checarDia(diaIso || hoje());
    if (!(await itens(t, setor)).some((i) => i.id === item)) throw new Error('Item do checklist não encontrado.');
    const x = String(texto || '').trim();
    if (x.length > 500) throw new Error('Observação com mais de 500 caracteres.');
    const notas = await notasDoSetor(t, setor);
    notas[d] = { ...(notas[d] || {}) };
    if (x) notas[d][item] = x; else delete notas[d][item];
    const limite = somarDias(hoje(), -120);
    for (const k of Object.keys(notas)) if ((k < limite && k !== d) || !Object.keys(notas[k]).length) delete notas[k];
    await repo.salvarConfig(t, `checklist_notas_${setor}`, notas);
    return checklist(t, setor, d);
  }
  async function lancarCampo(t, setor, diaIso, campo, valor) {
    checarSetor(setor);
    const d = checarDia(diaIso || hoje());
    if (!(await itens(t, setor)).some((i) => i.campos?.some((c) => c.id === campo))) throw new Error('Campo não encontrado.');
    let v = null;
    if (valor !== null && valor !== undefined && valor !== '') {
      v = Number(valor);
      if (!Number.isInteger(v) || v < 0 || v > 100000) throw new Error('Informe um número inteiro entre 0 e 100.000.');
    }
    await repo.salvarDiario(t, setor, d, '', campo, v);
    return checklist(t, setor, d);
  }
  async function marcar(t, setor, diaIso, item, feito) {
    checarSetor(setor);
    const d = checarDia(diaIso || hoje());
    if (!(await itens(t, setor)).some((i) => i.id === item)) throw new Error('Item do checklist não encontrado.');
    await repo.marcarChecklist(t, setor, d, item, !!feito);
    return checklist(t, setor, d);
  }

  // ---------- CRCs ----------
  async function crcs(t) {
    const l = await repo.obterConfig(t, 'comercial_crcs', []);
    return Array.isArray(l) ? l : [];
  }
  // CRC que sai da lista nao some: fica desativado (o historico dele continua contando no mes)
  async function salvarCrcs(t, lista) {
    if (!Array.isArray(lista)) throw new Error('Envie a lista de CRCs.');
    if (lista.length > 50) throw new Error('No máximo 50 CRCs.');
    const atuais = await crcs(t);
    const ids = new Set(atuais.map((c) => c.id));
    const nomes = new Set();
    const nova = lista.map((c) => {
      const nome = String(c?.nome || '').trim().replace(/\s+/g, ' ');
      if (!nome) throw new Error('Informe o nome do CRC.');
      if (nome.length > 60) throw new Error('Nome do CRC muito longo.');
      if (nomes.has(nome.toLowerCase())) throw new Error(`O nome "${nome}" está repetido.`);
      nomes.add(nome.toLowerCase());
      return { id: c.id && ids.has(c.id) ? c.id : novoId('c'), nome, ativo: c.ativo !== false };
    });
    const ficaram = new Set(nova.map((c) => c.id));
    for (const c of atuais) if (!ficaram.has(c.id)) nova.push({ ...c, ativo: false });
    await repo.salvarConfig(t, 'comercial_crcs', nova);
    return nova;
  }

  // ---------- metas em faixas ----------
  async function metas(t) {
    const salvo = (await repo.obterConfig(t, 'comercial_metas', {})) || {};
    const out = {};
    for (const [g, inds] of Object.entries(METAS_PADRAO)) {
      out[g] = {};
      for (const [i, m] of Object.entries(inds)) out[g][i] = { ...m, ...(salvo[g]?.[i] || {}) };
    }
    return out;
  }
  async function salvarMeta(t, { grupo, indicador, baixo, medio, alto }) {
    if (!GRUPO_INDICADORES[grupo]) throw new Error('Grupo de meta inválido.');
    if (!GRUPO_INDICADORES[grupo].some((i) => i.id === indicador)) throw new Error('Indicador inválido.');
    const v = [baixo, medio, alto].map(Number);
    if (v.some((n) => !Number.isFinite(n) || n < 0 || n > 1e6)) throw new Error('As metas precisam ser números entre 0 e 1.000.000.');
    if (!(v[0] <= v[1] && v[1] <= v[2])) throw new Error('A ordem precisa ser baixo ≤ médio ≤ alto.');
    const salvo = (await repo.obterConfig(t, 'comercial_metas', {})) || {};
    salvo[grupo] = { ...(salvo[grupo] || {}), [indicador]: { baixo: v[0], medio: v[1], alto: v[2] } };
    await repo.salvarConfig(t, 'comercial_metas', salvo);
    return metas(t);
  }

  // ---------- lancamentos diarios do Comercial ----------
  async function lancar(t, { dia, crc = '', indicador, valor }) {
    const d = checarDia(dia || hoje());
    const c = String(crc || '');
    if (c) {
      if (!(await crcs(t)).some((x) => x.id === c)) throw new Error('CRC não encontrado.');
      if (!INDICADORES_COMERCIAL.individual.some((i) => i.id === indicador)) throw new Error('Indicador inválido.');
    } else if (!INDICADORES_COMERCIAL.geral.some((i) => i.id === indicador)) throw new Error('Indicador inválido.');
    let v = null;
    if (valor !== null && valor !== undefined && valor !== '') {
      v = Number(valor);
      if (!Number.isInteger(v) || v < 0 || v > 100000) throw new Error('Informe um número inteiro entre 0 e 100.000.');
    }
    await repo.salvarDiario(t, 'vendas', d, c, indicador, v);
  }

  async function comercial(t, diaIso) {
    const d = checarDia(diaIso || hoje());
    const de = `${d.slice(0, 8)}01`;
    const fimMes = ultimoDiaDoMes(d);
    const [lista, ms, linhas] = await Promise.all([crcs(t), metas(t), repo.diarioDoPeriodo(t, 'vendas', de, d)]);
    const porDia = {};
    // numeros automaticos (Clinicorp), se a instalacao tiver essa fonte; o que foi lancado a mao vale mais
    const auto = repo.autoDiario ? await repo.autoDiario(t, de, d).catch(() => ({})) : {};
    const chaveNome = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    const autoCrc = (dia, nome) => {
      if (!auto[dia]) return null;
      const n = chaveNome(nome);
      return Object.entries(auto[dia].pessoas).filter(([p]) => p === n || p.startsWith(`${n} `)).reduce((s, [, v]) => s + v, 0);
    };
    for (const l of linhas) ((porDia[l.dia] ||= {})[l.crc] ||= {})[l.indicador] = Number(l.valor);

    // geral do dia: o lancado; se agendamentos nao foi lancado, usa a soma dos CRCs
    const geralDoDia = (dia) => {
      const x = porDia[dia] || {};
      const out = {};
      for (const { id } of INDICADORES_COMERCIAL.geral) {
        if (x['']?.[id] !== undefined) out[id] = { valor: x[''][id], origem: 'lancado' };
        else if (auto[dia]) out[id] = { valor: auto[dia].geral[id], origem: 'clinicorp' };
        else if (id === 'agendamentos') {
          const vals = Object.entries(x).filter(([c]) => c).map(([, v]) => v.agendamentos).filter((v) => v !== undefined);
          out[id] = vals.length ? { valor: vals.reduce((s, v) => s + v, 0), origem: 'somaCrcs' } : { valor: null, origem: null };
        } else out[id] = { valor: null, origem: null };
      }
      return out;
    };

    const geralHoje = geralDoDia(d);
    const geral = Object.fromEntries(INDICADORES_COMERCIAL.geral.map(({ id }) => [id, { ...geralHoje[id], faixa: faixa(geralHoje[id].valor, ms.diaria[id]) }]));

    const diasDoMes = [];
    for (let x = de; x <= d; x = somarDias(x, 1)) diasDoMes.push(x);
    let diasUteis = 0;
    for (let x = de; x <= fimMes; x = somarDias(x, 1)) if (ehUtil(x)) diasUteis += 1;
    const diasPassados = diasDoMes.filter(ehUtil).length;
    const restantes = Math.max(0, diasUteis - diasPassados);
    const serie = diasDoMes.map((dia) => {
      const g = geralDoDia(dia);
      return { dia, diaSemana: diaSemanaDe(dia), agendamentos: g.agendamentos.valor, comparecimentos: g.comparecimentos.valor, fechamentos: g.fechamentos.valor };
    });
    const mesGeral = {};
    for (const { id } of INDICADORES_COMERCIAL.geral) {
      const lancados = serie.filter((s) => s[id] !== null);
      const total = lancados.reduce((s, x) => s + x[id], 0);
      const projecao = diasPassados ? Math.round((total / diasPassados) * diasUteis) : null;
      const m = ms.mensal[id];
      const falta = Math.max(0, m.medio - total);
      mesGeral[id] = {
        valor: total, diasLancados: lancados.length, faixa: faixa(total, m), projecao, faixaProjecao: faixa(projecao, m),
        faltaParaMedio: falta, porDiaParaMedio: restantes ? Math.ceil(falta / restantes) : null,
      };
    }

    const somaMesCrc = (crc, ind) => diasDoMes.reduce((s, dia) => s + (porDia[dia]?.[crc.id]?.[ind] ?? (ind === 'agendamentos' ? autoCrc(dia, crc.nome) : 0) ?? 0), 0);
    const porCrc = lista
      .filter((c) => c.ativo || porDia[d]?.[c.id])
      .map((c) => {
        const valores = {};
        let pontos = 0;
        for (const { id } of INDICADORES_COMERCIAL.individual) {
          const lancado = porDia[d]?.[c.id]?.[id] ?? null;
          const v = lancado ?? (id === 'agendamentos' ? autoCrc(d, c.nome) : null);
          const fx = faixa(v, ms.individual[id]);
          pontos += PONTOS_FAIXA[fx];
          valores[id] = { valor: v, faixa: fx, origem: lancado !== null ? 'lancado' : v !== null ? 'clinicorp' : null };
        }
        const mes = Object.fromEntries(INDICADORES_COMERCIAL.individual.map(({ id }) => [id, somaMesCrc(c, id)]));
        return { id: c.id, nome: c.nome, ativo: c.ativo, valores, mes, pontos };
      });

    return {
      dia: d, hoje: hoje(), indicadores: INDICADORES_COMERCIAL, metas: ms, crcs: lista, porCrc, geral,
      mes: { de, ate: d, fimMes, diasUteis, diasPassados, restantes, geral: mesGeral },
      serie,
    };
  }

  // ---------- painel do gestor (visao geral) ----------
  async function painel(t) {
    const h = hoje();
    const dow = diaSemanaDe(h);
    const ds = await dias(t);
    const [listaItens, marcas, com] = await Promise.all([
      Promise.all(SETORES_ROTINA.map((s) => itens(t, s.id))),
      repo.marcasChecklist(t, null, somarDias(h, -100), h),
      comercial(t, h),
    ]);
    const idsValidos = Object.fromEntries(SETORES_ROTINA.map((s, i) => [s.id, new Set(listaItens[i].map((x) => x.id))]));
    const feitosPor = {}; // setor -> dia -> qtd
    for (const m of marcas) if (idsValidos[m.setor]?.has(m.item)) ((feitosPor[m.setor] ||= {})[m.dia] = (feitosPor[m.setor]?.[m.dia] || 0) + 1);
    const feitos = (setor, dia) => feitosPor[setor]?.[dia] || 0;

    const setores = SETORES_ROTINA.map((s, i) => ({
      id: s.id, nome: s.nome, dia: ds[s.id], diaNome: DIAS_NOME[ds[s.id]], ehHoje: ds[s.id] === dow,
      total: listaItens[i].length, feitosHoje: feitos(s.id, h),
      // ultimo dia agendado (hoje, se for o dia dele) e como ficou o checklist naquele dia
      ultimoDia: (() => { let x = h; while (diaSemanaDe(x) !== ds[s.id]) x = somarDias(x, -1); return { dia: x, feitos: feitos(s.id, x) }; })(),
    }));

    const segunda = somarDias(h, -((dow + 6) % 7));
    const semana = Array.from({ length: 6 }, (_, i) => {
      const dia = somarDias(segunda, i);
      const dw = diaSemanaDe(dia);
      return {
        dia, diaSemana: dw, nome: DIAS_NOME[dw], futuro: dia > h, hoje: dia === h,
        setores: setores.filter((s) => s.dia === dw).map((s) => ({ id: s.id, nome: s.nome, total: s.total, feitos: feitos(s.id, dia) })),
      };
    });

    // sequencia: dias agendados seguidos com o checklist completo (hoje so conta se ja completou)
    let sequencia = 0;
    for (let i = 0; i <= 100; i += 1) {
      const dia = somarDias(h, -i);
      const doDia = setores.filter((s) => s.dia === diaSemanaDe(dia) && s.total > 0);
      if (!doDia.length) continue;
      const completo = doDia.every((s) => feitos(s.id, dia) >= s.total);
      if (i === 0 && !completo) continue;
      if (!completo) break;
      sequencia += 1;
    }

    const itensFeitosHoje = setores.reduce((s, x) => s + x.feitosHoje, 0);
    const pontosChecklist = itensFeitosHoje * 10;
    const pontosMetas = Object.values(com.geral).reduce((s, g) => s + PONTOS_FAIXA[g.faixa] * 10, 0);
    const pontosCrcs = com.porCrc.reduce((s, c) => s + c.pontos * 2, 0);
    const pontos = pontosChecklist + pontosMetas + pontosCrcs + Math.min(sequencia, 10) * 5;
    let nivelIdx = 0;
    NIVEIS.forEach((n, i) => { if (pontos >= n.min) nivelIdx = i; });
    const prox = NIVEIS[nivelIdx + 1] || null;

    return {
      hoje: h, diaSemana: dow, diaNome: DIAS_NOME[dow],
      setores, semana, sequencia,
      pontuacao: {
        pontos, checklist: pontosChecklist, metas: pontosMetas, crcs: pontosCrcs, sequencia: Math.min(sequencia, 10) * 5,
        nivel: NIVEIS[nivelIdx].nome, proximoNivel: prox?.nome || null, faltam: prox ? prox.min - pontos : 0,
        progressoNivel: prox ? Math.round(((pontos - NIVEIS[nivelIdx].min) / (prox.min - NIVEIS[nivelIdx].min)) * 100) : 100,
      },
      comercial: { geral: com.geral, mes: com.mes, metas: com.metas, serie: com.serie, ranking: [...com.porCrc].filter((c) => c.ativo).sort((a, b) => b.pontos - a.pontos || (b.valores.agendamentos.valor || 0) - (a.valores.agendamentos.valor || 0)), indicadores: com.indicadores },
    };
  }

  // ---------- CRC de follow-up 2: faturamento por frente (lancado por semana) + campanha do mes ----------
  const segundaDe = (iso) => somarDias(iso, -((diaSemanaDe(iso) + 6) % 7));
  async function metasFu2(t) {
    const salvo = (await repo.obterConfig(t, 'fu2_metas', {})) || {};
    return Object.fromEntries(FRENTES_FU2.map((f) => [f.id, Number.isFinite(salvo[f.id]) ? salvo[f.id] : f.metaPadrao]));
  }
  async function salvarMetaFu2(t, { frente, valor }) {
    if (!FRENTES_FU2.some((f) => f.id === frente)) throw new Error('Frente inválida.');
    const v = Number(valor);
    if (!Number.isFinite(v) || v < 0 || v > 1e8) throw new Error('Meta inválida.');
    const salvo = (await repo.obterConfig(t, 'fu2_metas', {})) || {};
    salvo[frente] = v;
    await repo.salvarConfig(t, 'fu2_metas', salvo);
    return metasFu2(t);
  }
  async function lancarFu2(t, { semana, frente, valor }) {
    if (!FRENTES_FU2.some((f) => f.id === frente)) throw new Error('Frente inválida.');
    const seg = segundaDe(checarDia(semana || hoje()));
    let v = null;
    if (valor !== null && valor !== undefined && valor !== '') {
      v = Number(valor);
      if (!Number.isFinite(v) || v < 0 || v > 1e8) throw new Error('Valor inválido.');
    }
    await repo.salvarDiario(t, 'vendas', seg, CRC_FU2, `fat_${frente}`, v);
  }
  async function salvarCampanha(t, { mes, campo, valor, texto }) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes || '')) throw new Error('Mês inválido.');
    const todas = (await repo.obterConfig(t, 'fu2_campanhas', {})) || {};
    const c = { ...(todas[mes] || {}) };
    if (campo === 'objecao' || campo === 'nota') {
      const s = String(texto || '').trim();
      if (s.length > 300) throw new Error('Texto com mais de 300 caracteres.');
      c[campo] = s;
    } else {
      if (!CAMPOS_CAMPANHA.some((x) => x.id === campo)) throw new Error('Campo inválido.');
      if (valor === null || valor === undefined || valor === '') delete c[campo];
      else {
        const v = Number(valor);
        if (!Number.isFinite(v) || v < 0 || v > 1e8) throw new Error('Valor inválido.');
        c[campo] = v;
      }
    }
    todas[mes] = c;
    await repo.salvarConfig(t, 'fu2_campanhas', todas);
    return c;
  }
  async function followup2(t, diaIso) {
    const d = checarDia(diaIso || hoje());
    const seg = segundaDe(d);
    const de = `${d.slice(0, 8)}01`;
    const fimMes = ultimoDiaDoMes(d);
    const [ms, linhas, camps] = await Promise.all([metasFu2(t), repo.diarioDoPeriodo(t, 'vendas', somarDias(de, -6), fimMes), repo.obterConfig(t, 'fu2_campanhas', {})]);
    const porSemana = {};
    for (const l of linhas) if (l.crc === CRC_FU2) (porSemana[l.dia] ||= {})[l.indicador.replace(/^fat_/, '')] = Number(l.valor);
    // semanas do mes: as que tem a segunda-feira dentro do mes (a 1a semana pode comecar no mes anterior)
    const semanas = [];
    for (let s = segundaDe(de); s <= fimMes; s = somarDias(s, 7)) if (somarDias(s, 6) >= de) semanas.push(s);
    const semanasDoMes = semanas.filter((s) => s >= de); // cada semana conta no mes da sua segunda-feira
    const totalMes = (f) => semanasDoMes.reduce((x, s) => x + (porSemana[s]?.[f] ?? 0), 0);
    const nSem = semanasDoMes.length || 4;
    const frentes = FRENTES_FU2.map((f) => {
      const semanaV = porSemana[seg]?.[f.id] ?? null;
      const metaSemana = Math.round(ms[f.id] / nSem);
      const mes = totalMes(f.id);
      return { ...f, meta: ms[f.id], metaSemana, semana: semanaV, mes, pctMes: ms[f.id] ? Math.round((mes / ms[f.id]) * 100) : null, pctSemana: semanaV !== null && metaSemana ? Math.round((semanaV / metaSemana) * 100) : null };
    });
    const metaTotal = frentes.reduce((x, f) => x + f.meta, 0);
    const mesTotal = frentes.reduce((x, f) => x + f.mes, 0);
    const semanaTotal = frentes.some((f) => f.semana !== null) ? frentes.reduce((x, f) => x + (f.semana || 0), 0) : null;
    const mesNum = Number(d.slice(5, 7));
    const chaveMes = d.slice(0, 7);
    const historico = Object.entries(camps || {}).filter(([k]) => k <= chaveMes).sort(([a], [b]) => b.localeCompare(a)).slice(0, 12)
      .map(([k, v]) => ({ mes: k, campanha: CAMPANHAS_FU2[Number(k.slice(5))]?.nome || '', ...v }));
    return {
      dia: d, hoje: hoje(), semana: seg, semanas: semanasDoMes.map((s) => ({ segunda: s, total: FRENTES_FU2.reduce((x, f) => x + (porSemana[s]?.[f.id] ?? 0), 0), lancada: !!porSemana[s] })),
      frentes, total: { meta: metaTotal, metaSemana: Math.round(metaTotal / nSem), mes: mesTotal, semana: semanaTotal, pctMes: metaTotal ? Math.round((mesTotal / metaTotal) * 100) : null },
      campanha: { mes: chaveMes, ...CAMPANHAS_FU2[mesNum], resultados: (camps || {})[chaveMes] || {}, proxima: { mes: mesNum === 12 ? 1 : mesNum + 1, ...CAMPANHAS_FU2[mesNum === 12 ? 1 : mesNum + 1] } },
      camposCampanha: CAMPOS_CAMPANHA, historico, metaCampanha: { contatados: 100, agendam: 20, fecham: 40 },
    };
  }

  // ---------- Laboratorio: etapas por dentista, por semana ----------
  async function dentistas(t) {
    const l = await repo.obterConfig(t, 'lab_dentistas', []);
    return Array.isArray(l) ? l : [];
  }
  async function salvarDentistas(t, lista) {
    if (!Array.isArray(lista)) throw new Error('Envie a lista de dentistas.');
    if (lista.length > 40) throw new Error('No máximo 40 dentistas.');
    const atuais = await dentistas(t);
    const ids = new Set(atuais.map((c) => c.id));
    const nomes = new Set();
    const nova = lista.map((c) => {
      const nome = String(c?.nome || '').trim().replace(/\s+/g, ' ');
      if (!nome) throw new Error('Informe o nome do dentista.');
      if (nome.length > 60) throw new Error('Nome muito longo.');
      if (nomes.has(nome.toLowerCase())) throw new Error(`O nome "${nome}" está repetido.`);
      nomes.add(nome.toLowerCase());
      return { id: c.id && ids.has(c.id) ? c.id : novoId('d'), nome, ativo: c.ativo !== false };
    });
    const ficaram = new Set(nova.map((c) => c.id));
    for (const c of atuais) if (!ficaram.has(c.id)) nova.push({ ...c, ativo: false });
    await repo.salvarConfig(t, 'lab_dentistas', nova);
    return nova;
  }
  async function lancarEtapa(t, { semana, dentista, etapa, valor }) {
    if (!ETAPAS_LAB.some((e) => e.id === etapa)) throw new Error('Etapa inválida.');
    if (!(await dentistas(t)).some((x) => x.id === dentista)) throw new Error('Dentista não encontrado.');
    const seg = segundaDe(checarDia(semana || hoje()));
    let v = null;
    if (valor !== null && valor !== undefined && valor !== '') {
      v = Number(valor);
      if (!Number.isInteger(v) || v < 0 || v > 10000) throw new Error('Informe um número inteiro entre 0 e 10.000.');
    }
    await repo.salvarDiario(t, 'laboratorio', seg, dentista, etapa, v);
  }
  async function etapasLab(t, diaIso) {
    const d = checarDia(diaIso || hoje());
    const seg = segundaDe(d);
    const de = `${d.slice(0, 8)}01`;
    const [lista, linhas] = await Promise.all([dentistas(t), repo.diarioDoPeriodo(t, 'laboratorio', somarDias(de, -6), ultimoDiaDoMes(d))]);
    const val = {};
    for (const l of linhas) ((val[l.crc] ||= {})[l.dia] ||= {})[l.indicador] = Number(l.valor);
    const porDentista = lista.filter((x) => x.ativo || val[x.id]).map((x) => {
      const semana = {}; const mes = {};
      for (const e of ETAPAS_LAB) {
        semana[e.id] = val[x.id]?.[seg]?.[e.id] ?? null;
        mes[e.id] = Object.entries(val[x.id] || {}).filter(([dia]) => dia.slice(0, 7) === d.slice(0, 7)).reduce((s, [, v]) => s + (v[e.id] || 0), 0);
      }
      return { id: x.id, nome: x.nome, ativo: x.ativo, semana, mes };
    });
    return { dia: d, semana: seg, etapas: ETAPAS_LAB, dentistas: lista, porDentista };
  }

  // ---------- checagem diaria do gestor ----------
  async function itensChecagem(t) {
    const g = await repo.obterConfig(t, 'checagem_itens', null);
    return Array.isArray(g) && g.length ? g : structuredClone(CHECAGEM_PADRAO);
  }
  async function salvarChecagem(t, grupos) {
    if (!Array.isArray(grupos) || !grupos.length) throw new Error('Envie pelo menos um bloco.');
    if (grupos.length > 12) throw new Error('No máximo 12 blocos.');
    const usados = new Set();
    const limpo = (v, max, rot) => {
      const x = String(v || '').trim().replace(/\s+/g, ' ');
      if (!x) throw new Error(`Informe ${rot}.`);
      if (x.length > max) throw new Error(`${rot[0].toUpperCase()}${rot.slice(1)} muito longo (até ${max} letras).`);
      return x;
    };
    const idOk = (id, pref) => { const ok = /^[a-z0-9_-]{1,24}$/i.test(id || '') && !usados.has(id) ? id : novoId(pref); usados.add(ok); return ok; };
    let total = 0;
    const novos = grupos.map((g) => {
      const itens = (Array.isArray(g?.itens) ? g.itens : []).map((i) => ({ id: idOk(i?.id, 'k'), texto: limpo(i?.texto, 140, 'o item') }));
      total += itens.length;
      return { id: idOk(g?.id, 'g'), nome: limpo(g?.nome, 40, 'o nome do bloco'), emoji: String(g?.emoji || '').trim().slice(0, 8), itens };
    });
    if (total > 40) throw new Error('No máximo 40 itens na checagem.');
    if (textoChecagem(novos).length > 1500) throw new Error('A checagem ficou longa demais para uma mensagem de WhatsApp. Encurte alguns itens.');
    await repo.salvarConfig(t, 'checagem_itens', novos);
    return novos;
  }
  async function marcasChecagem(t) {
    const m = await repo.obterConfig(t, 'checagem_marcas', {});
    return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
  }
  async function checagem(t, diaIso) {
    const d = checarDia(diaIso || hoje());
    const [grupos, marcas] = await Promise.all([itensChecagem(t), marcasChecagem(t)]);
    const ids = new Set(grupos.flatMap((g) => g.itens.map((i) => i.id)));
    const feitosDia = new Set((marcas[d] || []).filter((id) => ids.has(id)));
    const total = ids.size;
    const historico = [];
    for (let i = 13; i >= 0; i--) {
      const dia = somarDias(d, -i);
      const ds = diaSemanaDe(dia);
      if (ds === 0 || ds === 6) continue;
      const n = (marcas[dia] || []).filter((id) => ids.has(id)).length;
      historico.push({ dia, diaSemana: ds, feitos: n, total, pct: total ? Math.round((n / total) * 100) : 0 });
    }
    return {
      dia: d, hoje: hoje(), total, feitos: feitosDia.size,
      grupos: grupos.map((g) => ({ ...g, itens: g.itens.map((i) => ({ ...i, feito: feitosDia.has(i.id) })) })),
      historico,
    };
  }
  async function marcarChecagem(t, diaIso, item, feito) {
    const d = checarDia(diaIso);
    if (d > hoje()) throw new Error('Não dá para marcar um dia que ainda não chegou.');
    const grupos = await itensChecagem(t);
    if (!grupos.some((g) => g.itens.some((i) => i.id === item))) throw new Error('Item não encontrado.');
    const marcas = await marcasChecagem(t);
    const set = new Set(marcas[d] || []);
    if (feito) set.add(item); else set.delete(item);
    marcas[d] = [...set];
    const limite = somarDias(hoje(), -120); // guarda so os ultimos 4 meses
    for (const k of Object.keys(marcas)) if (k < limite || !marcas[k].length) delete marcas[k];
    await repo.salvarConfig(t, 'checagem_marcas', marcas);
    return checagem(t, d);
  }

  return {
    dias, salvarDia, itens, salvarItens, checklist, marcar, anotar, lancarCampo, crcs, salvarCrcs, metas, salvarMeta, lancar, comercial, painel,
    followup2, lancarFu2, salvarMetaFu2, salvarCampanha, dentistas, salvarDentistas, lancarEtapa, etapasLab,
    itensChecagem, salvarChecagem, checagem, marcarChecagem,
  };
}

// rotas da rotina (mesmo formato no app e na Lumia). caminho sem o prefixo, ex: "checklist/vendas".
// Devolve undefined quando a rota nao e da rotina.
export async function rotearRotina(rotina, t, metodo, caminho, query = {}, corpo = {}) {
  const b = corpo || {};
  let m;
  if (caminho === 'dias') {
    if (metodo === 'GET') return { dias: await rotina.dias(t) };
    if (metodo === 'PUT') return { dias: await rotina.salvarDia(t, b.setor, b.dia) };
  }
  if ((m = caminho.match(/^checklist\/([a-z]+)$/))) {
    if (metodo === 'GET') return rotina.checklist(t, m[1], query.dia);
    if (metodo === 'PUT') return rotina.marcar(t, m[1], b.dia, b.item, b.feito);
  }
  if ((m = caminho.match(/^checklist\/([a-z]+)\/itens$/)) && metodo === 'PUT') return { itens: await rotina.salvarItens(t, m[1], b.itens) };
  if ((m = caminho.match(/^checklist\/([a-z]+)\/nota$/)) && metodo === 'PUT') return rotina.anotar(t, m[1], b.dia, b.item, b.texto);
  if ((m = caminho.match(/^checklist\/([a-z]+)\/valor$/)) && metodo === 'PUT') return rotina.lancarCampo(t, m[1], b.dia, b.campo, b.valor);
  if (caminho === 'comercial' && metodo === 'GET') return rotina.comercial(t, query.dia);
  if (caminho === 'comercial/lancamento' && metodo === 'PUT') { await rotina.lancar(t, b); return { ok: true }; }
  if (caminho === 'comercial/crcs' && metodo === 'PUT') return { crcs: await rotina.salvarCrcs(t, b.crcs) };
  if (caminho === 'comercial/metas' && metodo === 'PUT') return { metas: await rotina.salvarMeta(t, b) };
  if (caminho === 'painel' && metodo === 'GET') return rotina.painel(t);
  if (caminho === 'followup2' && metodo === 'GET') return rotina.followup2(t, query.dia);
  if (caminho === 'followup2/semana' && metodo === 'PUT') { await rotina.lancarFu2(t, b); return { ok: true }; }
  if (caminho === 'followup2/metas' && metodo === 'PUT') return { metas: await rotina.salvarMetaFu2(t, b) };
  if (caminho === 'followup2/campanha' && metodo === 'PUT') return { campanha: await rotina.salvarCampanha(t, b) };
  if (caminho === 'laboratorio/etapas') {
    if (metodo === 'GET') return rotina.etapasLab(t, query.dia);
    if (metodo === 'PUT') { await rotina.lancarEtapa(t, b); return { ok: true }; }
  }
  if (caminho === 'checagem') {
    if (metodo === 'GET') return rotina.checagem(t, query.dia);
    if (metodo === 'PUT') return rotina.marcarChecagem(t, b.dia, b.item, !!b.feito);
  }
  if (caminho === 'checagem/itens' && metodo === 'PUT') return { grupos: await rotina.salvarChecagem(t, b.grupos) };
  if (caminho === 'laboratorio/dentistas' && metodo === 'PUT') return { dentistas: await rotina.salvarDentistas(t, b.dentistas) };
  return undefined;
}
export const ROTA_ROTINA_RE = /^(dias|checklist\/[a-z]+(\/(itens|nota|valor))?|comercial(\/(lancamento|crcs|metas))?|painel|followup2(\/(semana|metas|campanha))?|laboratorio\/(etapas|dentistas)|checagem(\/itens)?)$/;
