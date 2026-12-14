// Tribo de Agentes: o time de IA do funil do CRM. Cada agente cuida de uma parte do funil (etapas do CRM), tem a sua
// configuracao (ligar/desligar, nome, objetivo, tom e as instrucoes que o dono "ensina") e os seus numeros reais.
//
// FASE 1 (piloto, so o dono): o CRC (comercial) ja funciona - as instrucoes dele entram no prompt do Auto Atendimento
// quando o contato esta numa etapa do CRC. Os outros 3 agentes ja tem a tela de configuracao guardada, mas ainda NAO
// enviam nada (entram nas fases seguintes).
//
// O "agente responsavel" de um lead e SEMPRE derivado da etapa do CRM (ver AGENTES[].etapas) - nao existe uma coluna
// separada pra dessincronizar quando o card muda de etapa por qualquer caminho (arrastar, IA, Clinicorp...).
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import * as crm from './crm.js';

export const AGENTES = [
  {
    id: 'crc', ordem: 1, nomePadrao: 'CRC', emoji: '💼', setor: 'Comercial (CRC)',
    funcao: 'Recebe o lead, tira dúvidas, gera desejo e urgência de verdade e conduz ao agendamento.',
    etapas: ['novo_lead', 'em_atendimento', 'em_negociacao', 'pre_agendado'],
    proxima: 'Agendado', fase: 1, disponivel: true,
  },
  {
    id: 'pos_agendamento', ordem: 2, nomePadrao: 'Follow Up Pós-Agendamento', emoji: '📅', setor: 'Follow Up Pós-Agendamento',
    funcao: 'Mantém o lead agendado aquecido até o dia, com uma abordagem diferente a cada contato, e confirma no dia. Também cuida de quem faltou.',
    etapas: ['agendado', 'nao_compareceu'],
    proxima: 'Compareceu / Não compareceu', fase: 2, disponivel: false,
  },
  {
    id: 'pos_venda', ordem: 3, nomePadrao: 'Pós-Venda', emoji: '🎁', setor: 'Pós-Venda',
    funcao: 'Agradece, passa informações úteis, pede indicação no momento certo e leva o cliente para a esteira de novos produtos e serviços.',
    etapas: ['comprou'],
    proxima: 'Esteira de indicação e novos serviços', fase: 4, disponivel: false,
  },
  {
    id: 'nao_fechou', ordem: 4, nomePadrao: 'Follow Up Não Fechou', emoji: '🔄', setor: 'Follow Up Não Fechou',
    funcao: 'Descobre com educação por que não fechou, quebra objeções, faz a oferta programada e tenta recuperar por um tempo até o Lead Frio.',
    etapas: ['nao_comprou'],
    proxima: 'Comprou ou Lead Frio', fase: 3, disponivel: false,
  },
];
const POR_ID = new Map(AGENTES.map((a) => [a.id, a]));

export const OBJETIVOS = [
  { id: 'avaliacao', nome: 'Agendar avaliação (clínica)' },
  { id: 'reuniao', nome: 'Agendar reunião (venda de serviço)' },
];
export const TONS = [
  { id: 'acolhedor', nome: 'Acolhedor e próximo' },
  { id: 'consultivo', nome: 'Consultivo e especialista' },
  { id: 'direto', nome: 'Direto e objetivo' },
  { id: 'descontraido', nome: 'Descontraído' },
];

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tribo_agentes (
      tenant_id INT NOT NULL REFERENCES tenants(id),
      agente TEXT NOT NULL,
      ativo BOOLEAN NOT NULL DEFAULT false,
      nome TEXT,
      objetivo TEXT NOT NULL DEFAULT 'avaliacao',
      tom TEXT NOT NULL DEFAULT 'acolhedor',
      instrucoes TEXT NOT NULL DEFAULT '',
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (tenant_id, agente)
    );
  `);
}
export const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabela da Tribo de Agentes:', err.message));

const HOJE_INI = `(date_trunc('day', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio')`;

export function agenteDaEtapa(etapa) {
  return AGENTES.find((a) => a.etapas.includes(etapa || 'novo_lead')) || null;
}

async function configsDoTenant(tenantId) {
  const mapa = new Map();
  if (!pool) return mapa;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT agente, ativo, nome, objetivo, tom, instrucoes, atualizado_em FROM tribo_agentes WHERE tenant_id = $1', [tenantId]);
  for (const r of rows) mapa.set(r.agente, r);
  return mapa;
}

function configCompleta(def, r) {
  return {
    ativo: !!r?.ativo,
    nome: r?.nome || def.nomePadrao,
    objetivo: OBJETIVOS.some((o) => o.id === r?.objetivo) ? r.objetivo : 'avaliacao',
    tom: TONS.some((t) => t.id === r?.tom) ? r.tom : 'acolhedor',
    instrucoes: r?.instrucoes || '',
    atualizadoEm: r?.atualizado_em || null,
  };
}

// numeros REAIS do agente: leads com ele agora, o que a IA mandou hoje nas etapas dele e quem entrou hoje
async function metricas(tenantId) {
  const zeros = Object.fromEntries(AGENTES.map((a) => [a.id, { leadsAgora: 0, mensagensHoje: 0, entradasHoje: 0, agendamentosHoje: 0, ultimaEm: null }]));
  if (!pool) return zeros;
  const [leads, msgs, entradas] = await Promise.all([
    pool.query(`SELECT etapa, count(*)::int AS n FROM crm_contatos WHERE tenant_id = $1 AND oculto = false GROUP BY etapa`, [tenantId]),
    pool.query(
      `SELECT COALESCE(c.etapa, 'novo_lead') AS etapa, count(*)::int AS n, max(m.criado_em) AS ultima
         FROM crm_mensagens m LEFT JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'ia' AND m.criado_em >= ${HOJE_INI} GROUP BY 1`, [tenantId]),
    pool.query(`SELECT etapa, count(DISTINCT contato_id)::int AS n FROM crm_etapa_eventos WHERE tenant_id = $1 AND em >= ${HOJE_INI} GROUP BY etapa`, [tenantId]),
  ]);
  for (const a of AGENTES) {
    const m = zeros[a.id];
    for (const r of leads.rows) if (a.etapas.includes(r.etapa)) m.leadsAgora += r.n;
    for (const r of msgs.rows) if (a.etapas.includes(r.etapa)) { m.mensagensHoje += r.n; if (!m.ultimaEm || r.ultima > m.ultimaEm) m.ultimaEm = r.ultima; }
    for (const r of entradas.rows) {
      if (a.etapas.includes(r.etapa)) m.entradasHoje += r.n;
      if (a.id === 'crc' && (r.etapa === 'agendado' || r.etapa === 'pre_agendado')) m.agendamentosHoje += r.n; // o que o CRC entregou
    }
  }
  return zeros;
}

export async function listar(tenantId) {
  const [configs, nums] = await Promise.all([configsDoTenant(tenantId), metricas(tenantId)]);
  return AGENTES.map((a) => ({
    id: a.id, ordem: a.ordem, emoji: a.emoji, setor: a.setor, funcao: a.funcao, etapas: a.etapas, proxima: a.proxima, fase: a.fase, disponivel: a.disponivel,
    ...configCompleta(a, configs.get(a.id)),
    metricas: nums[a.id],
  }));
}

export async function salvar(tenantId, agenteId, { ativo, nome, objetivo, tom, instrucoes } = {}) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const atual = configCompleta(def, (await configsDoTenant(tenantId)).get(agenteId));
  const novo = {
    ativo: ativo === undefined ? atual.ativo : !!ativo,
    nome: nome === undefined ? atual.nome : String(nome).trim().slice(0, 60) || def.nomePadrao,
    objetivo: objetivo === undefined ? atual.objetivo : objetivo,
    tom: tom === undefined ? atual.tom : tom,
    instrucoes: instrucoes === undefined ? atual.instrucoes : String(instrucoes).slice(0, 8000),
  };
  if (!OBJETIVOS.some((o) => o.id === novo.objetivo)) throw new Error('Objetivo invalido.');
  if (!TONS.some((t) => t.id === novo.tom)) throw new Error('Tom invalido.');
  // agentes que ainda nao existem (fases seguintes) guardam a configuracao, mas nao ligam
  if (!def.disponivel && novo.ativo) throw new Error(`${def.nomePadrao} entra na fase ${def.fase} - por enquanto so da pra deixar configurado.`);
  await pool.query(
    `INSERT INTO tribo_agentes (tenant_id, agente, ativo, nome, objetivo, tom, instrucoes, atualizado_em) VALUES ($1, $2, $3, $4, $5, $6, $7, now())
     ON CONFLICT (tenant_id, agente) DO UPDATE SET ativo = $3, nome = $4, objetivo = $5, tom = $6, instrucoes = $7, atualizado_em = now()`,
    [tenantId, agenteId, novo.ativo, novo.nome, novo.objetivo, novo.tom, novo.instrucoes],
  );
}

// ultimas mensagens que a IA mandou nas etapas desse agente (a vitrine "o que ele esta fazendo agora")
export async function atividade(tenantId, agenteId, limite = 15) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!pool) return [];
  const { rows } = await pool.query(
    `SELECT c.id AS contato_id, COALESCE(NULLIF(c.nome, ''), c.numero) AS nome, c.etapa, m.texto, m.criado_em
       FROM crm_mensagens m JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia
      WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor = 'ia' AND c.etapa = ANY($2::text[]) AND c.oculto = false
      ORDER BY m.criado_em DESC LIMIT $3`,
    [tenantId, def.etapas, limite],
  );
  return rows.map((r) => ({ contatoId: r.contato_id, nome: r.nome, etapa: r.etapa, texto: String(r.texto || '').slice(0, 240), em: r.criado_em }));
}

const TEXTO_TOM = {
  acolhedor: 'acolhedor e próximo, como uma recepcionista simpática que faz a pessoa se sentir bem recebida',
  consultivo: 'consultivo e especialista, que entende a dor da pessoa antes de propor e passa segurança técnica sem jargão',
  direto: 'direto e objetivo, sem rodeios, respeitando o tempo de quem escreve',
  descontraido: 'descontraído e leve, conversa natural, sem perder o profissionalismo',
};

// bloco que entra no FIM do prompt do Auto Atendimento quando o CRC esta ligado e o contato esta numa etapa dele.
// Vazio = nao muda NADA no comportamento atual. A conta e quem decide: so entra se o dono ligou o agente.
export async function blocoDoCRC(tenantId, numero, instancia) {
  if (!pool) return '';
  const def = POR_ID.get('crc');
  const cfg = configCompleta(def, (await configsDoTenant(tenantId)).get('crc'));
  if (!cfg.ativo) return '';
  const card = await crm.obterContato(tenantId, numero, instancia).catch(() => null);
  if (card && !def.etapas.includes(card.etapa)) return ''; // contato ja em outra fase do funil: outro agente cuida
  const alvo = cfg.objetivo === 'reuniao' ? 'uma REUNIÃO' : 'uma AVALIAÇÃO';
  const linhas = [
    `=== SEU PAPEL NESTA CONVERSA: ${cfg.nome} (setor Comercial / CRC) ===`,
    `Você é a primeira pessoa da empresa que o lead encontra. Seu trabalho, nesta ordem: (1) receber bem e entender o que a pessoa busca; (2) tirar as dúvidas dela com clareza; (3) gerar desejo mostrando o que ela ganha, com verdades e sem exagero; (4) criar urgência SOMENTE com motivos reais (nunca invente vaga, promoção, prazo ou escassez); (5) conduzir com naturalidade ao agendamento de ${alvo}.`,
    `Tom de voz: ${TEXTO_TOM[cfg.tom] || TEXTO_TOM.acolhedor}.`,
    `Meta única da conversa: deixar ${alvo} marcada. Quando o lead mostrar interesse, não enrole: ofereça dias e horários reais e feche.`,
    'Se o lead pedir para falar com uma pessoa, ou a dúvida fugir do que você sabe, diga que vai chamar a equipe e não invente resposta.',
  ];
  if (cfg.instrucoes.trim()) linhas.push('', 'INSTRUÇÕES DO DONO PARA ESTE AGENTE (siga à risca; em conflito com o texto acima, valem estas):', cfg.instrucoes.trim());
  return linhas.join('\n');
}
