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
    proxima: 'Compareceu / Não compareceu', fase: 2, disponivel: true,
  },
  {
    id: 'pos_venda', ordem: 3, nomePadrao: 'Pós-Venda', emoji: '🎁', setor: 'Pós-Venda',
    funcao: 'Agradece, passa informações úteis, pede indicação no momento certo e leva o cliente para a esteira de novos produtos e serviços.',
    etapas: ['comprou'],
    proxima: 'Esteira de indicação e novos serviços', fase: 4, disponivel: true,
  },
  {
    id: 'nao_fechou', ordem: 4, nomePadrao: 'Follow Up Não Fechou', emoji: '🔄', setor: 'Follow Up Não Fechou',
    funcao: 'Descobre com educação por que não fechou, quebra objeções, faz a oferta programada e tenta recuperar por um tempo até o Lead Frio.',
    etapas: ['nao_comprou'],
    proxima: 'Comprou ou Lead Frio', fase: 3, disponivel: true,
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
  // horario de funcionamento do agente (so vale com horario_ativo) e se o follow-up para quando o lead responde
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS horario_ativo BOOLEAN NOT NULL DEFAULT false`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS hora_inicio TEXT NOT NULL DEFAULT '08:00'`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS hora_fim TEXT NOT NULL DEFAULT '20:00'`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS dias_semana INT[] NOT NULL DEFAULT '{1,2,3,4,5,6}'`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS parar_se_responder BOOLEAN NOT NULL DEFAULT true`);
  // interruptor "mover o card sozinho pelo Clinicorp" (compareceu / nao compareceu) - so o Pos-Agendamento usa; ligado por padrao, o dono pode desligar e arrastar na mao
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS clinicorp_auto BOOLEAN NOT NULL DEFAULT true`);
  // Nao Fechou: a oferta programada (texto + teto de desconto que a IA nunca ultrapassa), em quantos dias sem fechar o orcamento o Clinicorp
  // considera "nao comprou" e quantos dias depois do ultimo passo sem resposta o lead vira Lead Frio
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS oferta_texto TEXT NOT NULL DEFAULT ''`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS desconto_max INT`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS dias_decisao INT NOT NULL DEFAULT 2`);
  await pool.query(`ALTER TABLE tribo_agentes ADD COLUMN IF NOT EXISTS dias_lead_frio INT NOT NULL DEFAULT 3`);
  // cadencia dos follow-ups: um PASSO por contato programado (qual dia, que hora, o que fazer/dizer)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tribo_passos (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      agente TEXT NOT NULL,
      ref TEXT NOT NULL DEFAULT 'apos_entrada',
      dia INT NOT NULL DEFAULT 0,
      hora TEXT,
      rotulo TEXT NOT NULL DEFAULT '',
      modo TEXT NOT NULL DEFAULT 'ia',
      instrucao TEXT NOT NULL DEFAULT '',
      texto_fixo TEXT NOT NULL DEFAULT '',
      ativo BOOLEAN NOT NULL DEFAULT true,
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS tribo_passos_idx ON tribo_passos (tenant_id, agente)`);
  // Pos-Venda: passo so para quem fechou determinado produto/servico (palavras-chave separadas por virgula; vazio = todos) e condicao de envio
  await pool.query(`ALTER TABLE tribo_passos ADD COLUMN IF NOT EXISTS produto TEXT NOT NULL DEFAULT ''`);
  await pool.query(`ALTER TABLE tribo_passos ADD COLUMN IF NOT EXISTS condicao TEXT NOT NULL DEFAULT ''`);
  // arquivos: da biblioteca do agente (passo_id nulo) ou de um passo da cadencia
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tribo_arquivos (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      agente TEXT NOT NULL,
      passo_id INT REFERENCES tribo_passos(id) ON DELETE CASCADE,
      nome_arquivo TEXT NOT NULL,
      descricao TEXT NOT NULL DEFAULT '',
      media_type TEXT NOT NULL,
      tamanho INT NOT NULL,
      conteudo BYTEA NOT NULL,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS tribo_arquivos_idx ON tribo_arquivos (tenant_id, agente, passo_id)`);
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
  const { rows } = await pool.query('SELECT agente, ativo, nome, objetivo, tom, instrucoes, atualizado_em, horario_ativo, hora_inicio, hora_fim, dias_semana, parar_se_responder, clinicorp_auto, oferta_texto, desconto_max, dias_decisao, dias_lead_frio FROM tribo_agentes WHERE tenant_id = $1', [tenantId]);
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
    horarioAtivo: !!r?.horario_ativo,
    horaInicio: r?.hora_inicio || '08:00',
    horaFim: r?.hora_fim || '20:00',
    diasSemana: Array.isArray(r?.dias_semana) ? r.dias_semana : [1, 2, 3, 4, 5, 6],
    // sem configuracao salva: o Pos-Agendamento NAO para quando o lead responde (ele quer manter o lead aquecido ate o grande dia); o Nao Fechou para
    pararSeResponder: r ? r.parar_se_responder !== false : !['pos_agendamento', 'pos_venda'].includes(def.id),
    clinicorpAuto: r ? r.clinicorp_auto !== false : true,
    ofertaTexto: r?.oferta_texto || '',
    descontoMax: r?.desconto_max ?? null, // null = o dono nao definiu teto (a IA nao pode prometer desconto nenhum)
    diasDecisao: r?.dias_decisao ?? 2,
    diasLeadFrio: r?.dias_lead_frio ?? 3,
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
        WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor IN ('ia', 'followup') AND m.criado_em >= ${HOJE_INI} GROUP BY 1`, [tenantId]),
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

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const ROTULOS = ['Abertura', 'Agradecimento', 'Informação útil', 'Acompanhamento', 'Pedido de indicação', 'Novo serviço', 'Boas-vindas e confirmação', 'Pergunta', 'Prova social', 'Autoridade', 'Benefício', 'Urgência real', 'Lembrete', 'Confirmação', 'Sondagem do motivo', 'Quebra de objeção', 'Oferta programada', 'Última tentativa', 'Outro'];
export const MAX_PASSOS = 60;
export const MAX_ARQUIVO_BYTES = 50 * 1024 * 1024; // 50 MB por arquivo
const MAX_ARQUIVOS_POR_AGENTE = 40;
const MAX_BYTES_POR_CLIENTE = 600 * 1024 * 1024; // teto de todos os anexos da Tribo de um cliente
const TIPOS_ARQUIVO = [
  /^image\//, /^audio\//, /^video\//, /^application\/pdf$/, /^application\/msword$/,
  /^application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document$/,
];

// modelos de cadencia pra o dono nao comecar do zero (ele edita tudo depois)
export const MODELOS_CADENCIA = {
  pos_agendamento: [
    { ref: 'apos_entrada', dia: 0, hora: '', rotulo: 'Boas-vindas e confirmação', modo: 'ia', instrucao: 'Agradeça por ter agendado, repita o dia e o horário combinados, diga como chegar ou o que levar (só o que a equipe informou) e pergunte se pode contar com a presença. Tom animado e acolhedor.' },
    { ref: 'antes_consulta', dia: 5, hora: '', rotulo: 'Prova social', modo: 'ia', instrucao: 'Conte de forma curta um resultado ou depoimento real (use apenas o que está nos anexos ou nestas instruções). Termine perguntando se ficou alguma dúvida antes do grande dia.' },
    { ref: 'antes_consulta', dia: 3, hora: '', rotulo: 'Autoridade', modo: 'ia', instrucao: 'Reforce a experiência e a qualidade de quem vai atender (somente fatos informados). Mostre que a pessoa está em boas mãos, sem exagero.' },
    { ref: 'antes_consulta', dia: 2, hora: '', rotulo: 'Pergunta', modo: 'ia', instrucao: 'Faça UMA pergunta para entender a expectativa da pessoa (ex.: o que mais gostaria de resolver). Mostre interesse genuíno e diga que a equipe vai cuidar disso.' },
    { ref: 'antes_consulta', dia: 1, hora: '', rotulo: 'Confirmação', modo: 'ia', instrucao: 'Lembre que é amanhã, repita dia e horário e peça um "confirmado" simples. Se a pessoa não puder, ofereça remarcar já.' },
    { ref: 'antes_consulta', dia: 0, hora: '08:00', rotulo: 'Confirmação', modo: 'ia', instrucao: 'Bom dia! É hoje. Repita o horário, o local e peça a confirmação de presença. Seja breve.' },
  ],
  pos_venda: [
    { ref: 'apos_entrada', dia: 0, hora: '', rotulo: 'Agradecimento', modo: 'ia', instrucao: 'Agradeça de coração por ter fechado e pela confiança. Diga que a equipe está à disposição e que vai acompanhar de perto. Sem vender nada agora.', produto: '', condicao: '' },
    { ref: 'apos_entrada', dia: 2, hora: '', rotulo: 'Informação útil', modo: 'ia', instrucao: 'Passe UMA orientação útil para os primeiros dias (cuidados, preparo, o que esperar) usando só o que está nestas instruções ou nos anexos. Convide a tirar dúvidas.', produto: '', condicao: '' },
    { ref: 'apos_entrada', dia: 7, hora: '', rotulo: 'Acompanhamento', modo: 'ia', instrucao: 'Pergunte como a pessoa está se sentindo/como está sendo a experiência. Escute e mostre cuidado. Se houver problema, diga que vai chamar a equipe.', produto: '', condicao: '' },
    { ref: 'apos_entrada', dia: 14, hora: '', rotulo: 'Pedido de indicação', modo: 'ia', instrucao: 'Só agora, com a pessoa satisfeita: agradeça o carinho e peça com leveza a indicação de amigos ou familiares. Inclua o link do formulário de indicação ({link_indicacao}) e deixe claro que não há compromisso.', produto: '', condicao: 'respondeu' },
    { ref: 'apos_entrada', dia: 30, hora: '', rotulo: 'Novo serviço', modo: 'ia', instrucao: 'Apresente com naturalidade UM serviço ou produto que complementa o que a pessoa fechou (descrito nas instruções gerais). Sem pressão, só abrir a porta para conversar.', produto: '', condicao: 'respondeu' },
  ],
  nao_fechou: [
    { ref: 'apos_entrada', dia: 0, hora: '', rotulo: 'Abertura', modo: 'ia', instrucao: 'Pergunte com carinho como foi a experiência da pessoa na consulta/reunião e se ficou alguma dúvida. Não fale de preço nem pressione.' },
    { ref: 'apos_entrada', dia: 1, hora: '', rotulo: 'Sondagem do motivo', modo: 'ia', instrucao: 'De forma discreta e educada, descubra o que pesou na decisão (preço, medo, distância, insegurança, tempo). Faça uma pergunta aberta e escute.' },
    { ref: 'apos_entrada', dia: 3, hora: '', rotulo: 'Quebra de objeção', modo: 'ia', instrucao: 'Com base no que a pessoa disse, responda a objeção com empatia e fatos verdadeiros. Se ainda não respondeu, trate as objeções mais comuns com leveza.' },
    { ref: 'apos_entrada', dia: 7, hora: '', rotulo: 'Oferta programada', modo: 'ia', instrucao: 'Apresente SOMENTE a oferta definida pelo dono nestas instruções (condição, prazo e desconto máximo). Nunca invente condição. Deixe claro o prazo real, se houver.' },
    { ref: 'apos_entrada', dia: 15, hora: '', rotulo: 'Prova social', modo: 'ia', instrucao: 'Compartilhe um resultado real parecido com o caso dela (use só anexos ou fatos informados) e convide a retomar a conversa.' },
    { ref: 'apos_entrada', dia: 30, hora: '', rotulo: 'Última tentativa', modo: 'ia', instrucao: 'Mensagem de despedida gentil: diga que a porta continua aberta, sem cobrança. Se não houver resposta, o lead segue para Lead Frio.' },
  ],
};

function limparPasso(p, agenteId) {
  const ref = p.ref === 'antes_consulta' && agenteId === 'pos_agendamento' ? 'antes_consulta' : 'apos_entrada';
  const dia = Math.max(0, Math.min(365, Math.round(Number(p.dia) || 0)));
  const hora = p.hora ? String(p.hora) : '';
  if (hora && !HORA_RE.test(hora)) throw new Error(`Horário inválido no passo do dia ${dia}: use HH:MM.`);
  const modo = p.modo === 'fixo' ? 'fixo' : 'ia';
  const instrucao = String(p.instrucao || '').slice(0, 3000);
  const textoFixo = String(p.textoFixo ?? p.texto_fixo ?? '').slice(0, 3000);
  if (modo === 'fixo' && !textoFixo.trim()) throw new Error(`O passo do dia ${dia} está no modo "texto fixo" mas sem texto.`);
  if (modo === 'ia' && !instrucao.trim()) throw new Error(`O passo do dia ${dia} precisa de uma instrução para a IA (ou use o modo "texto fixo").`);
  const produto = String(p.produto || '').slice(0, 160);
  const condicao = p.condicao === 'respondeu' ? 'respondeu' : ''; // 'respondeu': so sai se o lead ja respondeu algo (ex.: pedir indicacao so de quem esta satisfeito)
  return { ref, dia, hora, rotulo: String(p.rotulo || '').slice(0, 60), modo, instrucao, textoFixo, ativo: p.ativo !== false, produto, condicao };
}

export async function listar(tenantId) {
  const [configs, nums] = await Promise.all([configsDoTenant(tenantId), metricas(tenantId)]);
  let passos = []; let arquivos = [];
  if (pool) {
    await tabelasProntas;
    passos = (await pool.query('SELECT id, agente, ref, dia, hora, rotulo, modo, instrucao, texto_fixo, ativo, produto, condicao FROM tribo_passos WHERE tenant_id = $1 ORDER BY agente, (ref = \'antes_consulta\'), CASE WHEN ref = \'antes_consulta\' THEN -dia ELSE dia END, hora NULLS FIRST, id', [tenantId])).rows;
    arquivos = (await pool.query('SELECT id, agente, passo_id, nome_arquivo, descricao, media_type, tamanho FROM tribo_arquivos WHERE tenant_id = $1 ORDER BY id', [tenantId])).rows;
  }
  const arq = (r) => ({ id: r.id, nome: r.nome_arquivo, descricao: r.descricao, tipo: r.media_type, tamanho: r.tamanho });
  return AGENTES.map((a) => ({
    id: a.id, ordem: a.ordem, emoji: a.emoji, setor: a.setor, funcao: a.funcao, etapas: a.etapas, proxima: a.proxima, fase: a.fase, disponivel: a.disponivel,
    temCadencia: ['pos_agendamento', 'nao_fechou', 'pos_venda'].includes(a.id),
    ...configCompleta(a, configs.get(a.id)),
    metricas: nums[a.id],
    passos: passos.filter((p) => p.agente === a.id).map((p) => ({
      id: p.id, ref: p.ref, dia: p.dia, hora: p.hora || '', rotulo: p.rotulo, modo: p.modo, instrucao: p.instrucao, textoFixo: p.texto_fixo, ativo: p.ativo, produto: p.produto || '', condicao: p.condicao || '',
      arquivos: arquivos.filter((f) => f.passo_id === p.id).map(arq),
    })),
    arquivos: arquivos.filter((f) => f.agente === a.id && !f.passo_id).map(arq),
  }));
}

export async function salvar(tenantId, agenteId, { ativo, nome, objetivo, tom, instrucoes, horarioAtivo, horaInicio, horaFim, diasSemana, pararSeResponder, clinicorpAuto, ofertaTexto, descontoMax, diasDecisao, diasLeadFrio } = {}) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const atual = configCompleta(def, (await configsDoTenant(tenantId)).get(agenteId));
  let dias = atual.diasSemana;
  if (diasSemana !== undefined) {
    dias = [...new Set((Array.isArray(diasSemana) ? diasSemana : []).map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  }
  const novo = {
    ativo: ativo === undefined ? atual.ativo : !!ativo,
    nome: nome === undefined ? atual.nome : String(nome).trim().slice(0, 60) || def.nomePadrao,
    objetivo: objetivo === undefined ? atual.objetivo : objetivo,
    tom: tom === undefined ? atual.tom : tom,
    instrucoes: instrucoes === undefined ? atual.instrucoes : String(instrucoes).slice(0, 8000),
    horarioAtivo: horarioAtivo === undefined ? atual.horarioAtivo : !!horarioAtivo,
    horaInicio: horaInicio === undefined ? atual.horaInicio : String(horaInicio),
    horaFim: horaFim === undefined ? atual.horaFim : String(horaFim),
    diasSemana: dias,
    pararSeResponder: pararSeResponder === undefined ? atual.pararSeResponder : !!pararSeResponder,
    clinicorpAuto: clinicorpAuto === undefined ? atual.clinicorpAuto : !!clinicorpAuto,
    ofertaTexto: ofertaTexto === undefined ? atual.ofertaTexto : String(ofertaTexto).slice(0, 3000),
    descontoMax: descontoMax === undefined ? atual.descontoMax : (descontoMax === null || descontoMax === '' ? null : Math.round(Number(descontoMax))),
    diasDecisao: diasDecisao === undefined ? atual.diasDecisao : Math.round(Number(diasDecisao)),
    diasLeadFrio: diasLeadFrio === undefined ? atual.diasLeadFrio : Math.round(Number(diasLeadFrio)),
  };
  if (novo.descontoMax !== null && !(novo.descontoMax >= 0 && novo.descontoMax <= 100)) throw new Error('O teto de desconto deve ficar entre 0% e 100%.');
  if (!(novo.diasDecisao >= 0 && novo.diasDecisao <= 30)) throw new Error('Os dias para decidir "não comprou" devem ficar entre 0 e 30.');
  if (!(novo.diasLeadFrio >= 1 && novo.diasLeadFrio <= 60)) throw new Error('Os dias até virar Lead Frio devem ficar entre 1 e 60.');
  if (!OBJETIVOS.some((o) => o.id === novo.objetivo)) throw new Error('Objetivo invalido.');
  if (!TONS.some((x) => x.id === novo.tom)) throw new Error('Tom invalido.');
  if (!HORA_RE.test(novo.horaInicio) || !HORA_RE.test(novo.horaFim)) throw new Error('Horário inválido (use HH:MM).');
  if (novo.horarioAtivo) {
    if (novo.horaInicio >= novo.horaFim) throw new Error('O horário de início precisa ser antes do fim.');
    if (!novo.diasSemana.length) throw new Error('Escolha pelo menos um dia da semana.');
  }
  // agentes que ainda nao existem (fases seguintes) guardam a configuracao, mas nao ligam
  if (!def.disponivel && novo.ativo) throw new Error(`${def.nomePadrao} entra na fase ${def.fase} - por enquanto so da pra deixar configurado.`);
  await pool.query(
    `INSERT INTO tribo_agentes (tenant_id, agente, ativo, nome, objetivo, tom, instrucoes, horario_ativo, hora_inicio, hora_fim, dias_semana, parar_se_responder, clinicorp_auto, oferta_texto, desconto_max, dias_decisao, dias_lead_frio, atualizado_em)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, now())
     ON CONFLICT (tenant_id, agente) DO UPDATE SET ativo = $3, nome = $4, objetivo = $5, tom = $6, instrucoes = $7, horario_ativo = $8, hora_inicio = $9, hora_fim = $10, dias_semana = $11, parar_se_responder = $12, clinicorp_auto = $13,
       oferta_texto = $14, desconto_max = $15, dias_decisao = $16, dias_lead_frio = $17, atualizado_em = now()`,
    [tenantId, agenteId, novo.ativo, novo.nome, novo.objetivo, novo.tom, novo.instrucoes, novo.horarioAtivo, novo.horaInicio, novo.horaFim, novo.diasSemana, novo.pararSeResponder, novo.clinicorpAuto, novo.ofertaTexto, novo.descontoMax, novo.diasDecisao, novo.diasLeadFrio],
  );
  // ao LIGAR um agente: avisa o que ja manda mensagem nas mesmas etapas (o lead nao pode receber em dobro)
  return { avisos: novo.ativo && !atual.ativo ? await conflitosAoLigar(tenantId, agenteId).catch(() => []) : [] };
}

// o que ja envia mensagem proativa nas etapas desse agente (Follow Up Inteligente e, no Pos-Agendamento, os Lembretes da consulta)
export async function conflitosAoLigar(tenantId, agenteId) {
  const def = POR_ID.get(agenteId);
  if (!def || !pool) return [];
  const avisos = [];
  const { rows: cards } = await pool.query('SELECT count(*)::int AS n FROM fui_cards WHERE tenant_id = $1 AND ativo = true AND etapas && $2::text[]', [tenantId, def.etapas]).catch(() => ({ rows: [{ n: 0 }] }));
  const { rows: [fui] } = await pool.query('SELECT ativo FROM fui_config WHERE tenant_id = $1', [tenantId]).catch(() => ({ rows: [] }));
  if (cards[0].n > 0 && fui?.ativo) avisos.push(`O Follow Up Inteligente tem ${cards[0].n} cartão(ões) ativo(s) nas mesmas etapas deste agente. Desligue-os para o lead não receber mensagem em dobro.`);
  if (agenteId === 'pos_agendamento') {
    const { rows: [lc] } = await pool.query('SELECT ativo FROM lc_config WHERE tenant_id = $1', [tenantId]).catch(() => ({ rows: [] }));
    if (lc?.ativo) avisos.push('Os Lembretes da consulta (aba Follow Up Inteligente) estão ligados e também mandam confirmação e lembretes. Desligue-os ou deixe só este agente cuidando do agendado.');
  }
  return avisos;
}

// substitui a cadencia inteira do agente (ids existentes sao mantidos pra nao perder os anexos de cada passo)
export async function salvarPassos(tenantId, agenteId, lista) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!['pos_agendamento', 'nao_fechou', 'pos_venda'].includes(agenteId)) throw new Error('Só os agentes de follow-up têm cadência de passos.');
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!Array.isArray(lista)) throw new Error('Lista de passos inválida.');
  if (lista.length > MAX_PASSOS) throw new Error(`No máximo ${MAX_PASSOS} passos por agente.`);
  const limpos = lista.map((p) => ({ id: Number(p.id) || null, ...limparPasso(p, agenteId) }));
  await tabelasProntas;
  const cli = await pool.connect();
  try {
    await cli.query('BEGIN');
    const { rows: atuais } = await cli.query('SELECT id FROM tribo_passos WHERE tenant_id = $1 AND agente = $2', [tenantId, agenteId]);
    const idsAtuais = new Set(atuais.map((r) => r.id));
    const manter = new Set();
    for (const p of limpos) {
      if (p.id && idsAtuais.has(p.id)) {
        await cli.query(
          `UPDATE tribo_passos SET ref = $3, dia = $4, hora = $5, rotulo = $6, modo = $7, instrucao = $8, texto_fixo = $9, ativo = $10, produto = $11, condicao = $12, atualizado_em = now() WHERE id = $1 AND tenant_id = $2`,
          [p.id, tenantId, p.ref, p.dia, p.hora || null, p.rotulo, p.modo, p.instrucao, p.textoFixo, p.ativo, p.produto, p.condicao],
        );
        manter.add(p.id);
      } else {
        const { rows } = await cli.query(
          `INSERT INTO tribo_passos (tenant_id, agente, ref, dia, hora, rotulo, modo, instrucao, texto_fixo, ativo, produto, condicao) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
          [tenantId, agenteId, p.ref, p.dia, p.hora || null, p.rotulo, p.modo, p.instrucao, p.textoFixo, p.ativo, p.produto, p.condicao],
        );
        manter.add(rows[0].id);
      }
    }
    const apagar = [...idsAtuais].filter((id) => !manter.has(id));
    if (apagar.length) await cli.query('DELETE FROM tribo_passos WHERE tenant_id = $1 AND id = ANY($2::int[])', [tenantId, apagar]);
    await cli.query('COMMIT');
  } catch (err) {
    await cli.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    cli.release();
  }
}

export async function salvarArquivo(tenantId, agenteId, { nome, tipo, descricao = '', passoId = null, buffer }) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!TIPOS_ARQUIVO.some((re) => re.test(String(tipo)))) throw new Error('Tipo de arquivo não aceito — use imagem, PDF, Word, vídeo ou áudio.');
  if (!buffer?.length) throw new Error('Arquivo vazio.');
  if (buffer.length > MAX_ARQUIVO_BYTES) throw new Error('Arquivo grande demais — o máximo é 50 MB.');
  await tabelasProntas;
  if (passoId) {
    const { rows } = await pool.query('SELECT 1 FROM tribo_passos WHERE id = $1 AND tenant_id = $2 AND agente = $3', [Number(passoId), tenantId, agenteId]);
    if (!rows.length) throw new Error('Esse passo ainda não foi salvo — salve a cadência antes de anexar.');
  }
  const { rows: [uso] } = await pool.query(
    `SELECT count(*) FILTER (WHERE agente = $2)::int AS n_agente, COALESCE(sum(tamanho), 0)::bigint AS total FROM tribo_arquivos WHERE tenant_id = $1`, [tenantId, agenteId]);
  if (uso.n_agente >= MAX_ARQUIVOS_POR_AGENTE) throw new Error(`No máximo ${MAX_ARQUIVOS_POR_AGENTE} arquivos por agente.`);
  if (Number(uso.total) + buffer.length > MAX_BYTES_POR_CLIENTE) throw new Error('Limite de espaço dos anexos da Tribo atingido — apague arquivos que não usa mais.');
  const { rows } = await pool.query(
    `INSERT INTO tribo_arquivos (tenant_id, agente, passo_id, nome_arquivo, descricao, media_type, tamanho, conteudo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [tenantId, agenteId, passoId ? Number(passoId) : null, String(nome).slice(0, 200), String(descricao || '').slice(0, 400), tipo, buffer.length, buffer],
  );
  return { id: rows[0].id, nome: String(nome).slice(0, 200), tipo, tamanho: buffer.length };
}

export async function apagarArquivo(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('DELETE FROM tribo_arquivos WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId]);
}

export async function atualizarDescricaoArquivo(tenantId, id, descricao) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('UPDATE tribo_arquivos SET descricao = $3 WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId, String(descricao || '').slice(0, 400)]);
}

// arquivo pra mandar (usado pela ferramenta da IA e, nas proximas fases, pelos passos dos follow-ups)
export async function obterArquivo(tenantId, id) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT nome_arquivo, descricao, media_type, conteudo FROM tribo_arquivos WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId]);
  return rows[0] || null;
}

// arquivos da biblioteca do CRC que a IA pode escolher mandar. O id vai NEGATIVO pra nao colidir com os do Auto Atendimento
export async function arquivosDoCRCParaIA(tenantId) {
  if (!pool) return [];
  const cfg = configCompleta(POR_ID.get('crc'), (await configsDoTenant(tenantId)).get('crc'));
  if (!cfg.ativo) return [];
  const { rows } = await pool.query(`SELECT id, nome_arquivo, descricao FROM tribo_arquivos WHERE tenant_id = $1 AND agente = 'crc' AND passo_id IS NULL ORDER BY id`, [tenantId]);
  return rows.map((r) => ({ id: -r.id, nome_arquivo: r.nome_arquivo, descricao: r.descricao || '(sem descrição — descreva no painel para a IA saber quando usar)' }));
}

// horario de funcionamento do CRC (null = o agente nao define horario proprio; vale o da aba Auto Atendimento)
export async function horarioDoCRC(tenantId) {
  if (!pool) return null;
  const cfg = configCompleta(POR_ID.get('crc'), (await configsDoTenant(tenantId)).get('crc'));
  if (!cfg.ativo || !cfg.horarioAtivo) return null;
  return { horaInicio: cfg.horaInicio, horaFim: cfg.horaFim, diasSemana: cfg.diasSemana };
}

// ultimas mensagens que a IA mandou nas etapas desse agente (a vitrine "o que ele esta fazendo agora")
export async function atividade(tenantId, agenteId, limite = 15) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  if (!pool) return [];
  const { rows } = await pool.query(
    `SELECT c.id AS contato_id, COALESCE(NULLIF(c.nome, ''), c.numero) AS nome, c.etapa, m.texto, m.criado_em
       FROM crm_mensagens m JOIN crm_contatos c ON c.tenant_id = m.tenant_id AND c.numero = m.numero AND c.instancia = m.instancia
      WHERE m.tenant_id = $1 AND m.direcao = 'saida' AND m.autor IN ('ia', 'followup') AND c.etapa = ANY($2::text[]) AND c.oculto = false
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

// ---------- apoio aos motores dos agentes (fases 2+) ----------
export async function configDoAgente(tenantId, agenteId) {
  const def = POR_ID.get(agenteId);
  if (!def) throw new Error('Agente invalido.');
  return { ...configCompleta(def, (await configsDoTenant(tenantId)).get(agenteId)), etapas: def.etapas };
}

export async function posAgendamentoLigado(tenantId) {
  if (!pool) return false;
  await tabelasProntas;
  const { rows } = await pool.query(`SELECT 1 FROM tribo_agentes WHERE tenant_id = $1 AND agente = 'pos_agendamento' AND ativo = true`, [tenantId]);
  return rows.length > 0;
}

export async function tenantsComAgenteLigado(agenteId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(
    `SELECT a.tenant_id FROM tribo_agentes a JOIN tenants t ON t.id = a.tenant_id WHERE a.agente = $1 AND a.ativo = true AND (t.ativo OR t.super_admin)`, [agenteId]);
  return rows.map((r) => r.tenant_id);
}

export async function passosAtivos(tenantId, agenteId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(
    `SELECT id, ref, dia, hora, rotulo, modo, instrucao, texto_fixo, produto, condicao FROM tribo_passos WHERE tenant_id = $1 AND agente = $2 AND ativo = true ORDER BY id`, [tenantId, agenteId]);
  return rows.map((p) => ({ id: p.id, ref: p.ref, dia: p.dia, hora: p.hora || '', rotulo: p.rotulo, modo: p.modo, instrucao: p.instrucao, textoFixo: p.texto_fixo, produto: p.produto || '', condicao: p.condicao || '' }));
}

export async function arquivosDoPasso(tenantId, passoId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query('SELECT nome_arquivo, media_type, conteudo FROM tribo_arquivos WHERE tenant_id = $1 AND passo_id = $2 ORDER BY id', [tenantId, Number(passoId)]);
  return rows;
}

// resumo leve pro escritorio 3D (sem passos/arquivos): ligado, nome escolhido pelo dono, leads com o agente e quantos passos tem a cadencia
export async function resumoParaEscritorio(tenantId) {
  const [configs, nums] = await Promise.all([configsDoTenant(tenantId), metricas(tenantId)]);
  const passos = pool ? (await pool.query('SELECT agente, count(*)::int AS n FROM tribo_passos WHERE tenant_id = $1 AND ativo = true GROUP BY agente', [tenantId])).rows : [];
  const out = {};
  for (const a of AGENTES) {
    const c = configCompleta(a, configs.get(a.id));
    out[a.id] = {
      ativo: c.ativo, nome: c.nome !== a.nomePadrao ? c.nome : null, objetivo: c.objetivo,
      passos: passos.find((x) => x.agente === a.id)?.n || 0, ...nums[a.id],
    };
  }
  return out;
}
