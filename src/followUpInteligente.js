// Follow Up Inteligente (aba "Follow Up Inteligente"): cada "follow-up" e UM card que o dono cria
// escolhendo QUAIS etapas do funil do CRM ele atende, QUANTAS mensagens serao mandadas, em QUAIS
// DIAS (contados a partir de quando o lead entrou naquela etapa) e as instrucoes de como a IA deve
// escrever. Diferente do Follow Up antigo (followUp.js - so a coluna "follow_up", 5 tentativas
// fixas e a IA assume a conversa), aqui o lead continua na etapa dele e quem responde se ele
// escrever e o auto-atendimento normal; esse motor so manda as mensagens proativas programadas e
// PARA quando o lead responde (opcao do card, ligada por padrao).
//
// Tudo isolado por tenant. Nunca mexe com quem esta em "contatos_pessoais" (a IA nao atende),
// "follow_up" (motor proprio) nem com conversa pausada/oculta.
import { modeloFaltosos } from './faltosos.js';
import { anthropic } from './anthropicClient.js';
import { pool } from './db.js';
import * as evolutionApi from './evolutionApi.js';
import * as crm from './crm.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import { esperarVez, instanteDoReforco, horaLocalHHMM } from './ritmoEnvio.js';
import { ehErroDeCredito, registrarFalhaCredito } from './alertaCreditos.js';
import { proximoToque } from './funilSilencio.js';
import * as avisoLeads from './avisoLeads.js';

const MODEL = 'claude-sonnet-5';
const DIA_MS = 24 * 60 * 60 * 1000;
// intervalo minimo entre duas mensagens do mesmo card pro mesmo lead - evita rajada se o dono
// cadastrar dias muito colados ou se o card for criado numa etapa com lead parado ha muito tempo
const ESPACO_MINIMO_MS = 6 * 60 * 60 * 1000;
const MAX_MENSAGENS = 30;
const MAX_DURACAO_DIAS = 365;

// etapas que NAO podem receber follow-up inteligente (ver comentario do topo)
const ETAPAS_BLOQUEADAS = new Set(['contatos_pessoais', 'follow_up']);

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fui_config (
      tenant_id INT PRIMARY KEY REFERENCES tenants(id),
      ativo BOOLEAN NOT NULL DEFAULT false,
      prompt_geral TEXT,
      hora_inicio TEXT NOT NULL DEFAULT '08:00',
      hora_fim TEXT NOT NULL DEFAULT '20:00',
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fui_cards (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      etapas TEXT[] NOT NULL DEFAULT '{}',
      dias_envio INT[] NOT NULL DEFAULT '{}',
      duracao_dias INT NOT NULL DEFAULT 1,
      instrucoes TEXT,
      parar_se_responder BOOLEAN NOT NULL DEFAULT true,
      ativo BOOLEAN NOT NULL DEFAULT true,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS fui_cards_tenant_idx ON fui_cards (tenant_id);`);
  // reforco no mesmo dia: se o lead nao responder, uma 2a mensagem no inicio da tarde (ou na manha seguinte)
  await pool.query(`ALTER TABLE fui_config ADD COLUMN IF NOT EXISTS reforco_ativo BOOLEAN NOT NULL DEFAULT true`);
  await pool.query(`ALTER TABLE fui_config ADD COLUMN IF NOT EXISTS hora_manha TEXT NOT NULL DEFAULT '09:00'`);
  await pool.query(`ALTER TABLE fui_config ADD COLUMN IF NOT EXISTS hora_tarde TEXT NOT NULL DEFAULT '14:00'`);
  // Inicio imediato: o lead que ENTRA na etapa recebe a 1a mensagem na hora (respeitando o horario de envio)
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS inicio_imediato BOOLEAN NOT NULL DEFAULT false`);
  // quando o "Inicio imediato" foi LIGADO: quem ja estava na etapa e ainda nao iniciou tambem comeca (ver processarCard)
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS iniciar_pendentes_em TIMESTAMPTZ`);
  // 1 linha por (card, contato): quando o lead entrou na etapa, quantas mensagens ja foram e se
  // o ciclo acabou (concluido / lead respondeu / saiu da etapa e voltou = recomeca)
  // anexos (audio, imagem, PDF, video curto) de UMA mensagem especifica do card: ordem = posicao da
  // mensagem na cadencia (0 = primeira)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fui_arquivos (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      card_id INT NOT NULL REFERENCES fui_cards(id) ON DELETE CASCADE,
      ordem INT NOT NULL,
      nome_arquivo TEXT NOT NULL,
      media_type TEXT NOT NULL,
      conteudo BYTEA NOT NULL,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS fui_arquivos_card_idx ON fui_arquivos (card_id, ordem);`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fui_execucoes (
      card_id INT NOT NULL REFERENCES fui_cards(id) ON DELETE CASCADE,
      contato_id INT NOT NULL REFERENCES crm_contatos(id) ON DELETE CASCADE,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      entrou_em TIMESTAMPTZ NOT NULL,
      enviados INT NOT NULL DEFAULT 0,
      ultima_em TIMESTAMPTZ,
      finalizado BOOLEAN NOT NULL DEFAULT false,
      motivo TEXT,
      PRIMARY KEY (card_id, contato_id)
    );
  `);
  await pool.query(`ALTER TABLE fui_execucoes ADD COLUMN IF NOT EXISTS reforcados INT NOT NULL DEFAULT 0`);
  // modo 'silencio': o gatilho e o lead parar de responder. intervalos_horas[i] = horas entre o toque anterior (ou a nossa
  // ultima mensagem, no 1o) e o toque i; perdido_apos_horas = sem resposta depois do ultimo, o card vai pra Perdido
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS modo TEXT NOT NULL DEFAULT 'etapa'`);
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS intervalos_horas INT[]`);
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS perdido_apos_horas INT`);
  // restringe o card a alguns numeros de WhatsApp (NULL = todos da conta)
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS instancias TEXT[]`);
  // somente_novos: so vale pra conversa/entrada na etapa DEPOIS de 'desde' (ligar o funil nao dispara pro historico)
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS somente_novos BOOLEAN NOT NULL DEFAULT false`);
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS desde TIMESTAMPTZ`);
  // quando o lead responde: pausa a IA, etiqueta e avisa (a equipe assume)
  await pool.query(`ALTER TABLE fui_cards ADD COLUMN IF NOT EXISTS pausar_ao_responder BOOLEAN NOT NULL DEFAULT false`);
}
const tabelasProntas = garantirTabelas().catch((err) => {
  console.error('Erro criando tabelas do Follow Up Inteligente:', err.message);
});

// ---------- configuracao geral ----------

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const CONFIG_VAZIA = { ativo: false, promptGeral: '', horaInicio: '08:00', horaFim: '20:00', reforcoAtivo: true, horaManha: '09:00', horaTarde: '14:00' };

export async function obterConfig(tenantId) {
  if (!pool) return { ...CONFIG_VAZIA, modeloFaltosos: modeloFaltosos() };
  await tabelasProntas;
  const { rows } = await pool.query(`SELECT ativo, prompt_geral, hora_inicio, hora_fim, reforco_ativo, hora_manha, hora_tarde FROM fui_config WHERE tenant_id = $1`, [tenantId]);
  if (!rows.length) return { ...CONFIG_VAZIA, modeloFaltosos: modeloFaltosos() };
  return { ativo: !!rows[0].ativo, promptGeral: rows[0].prompt_geral || '', horaInicio: rows[0].hora_inicio, horaFim: rows[0].hora_fim, reforcoAtivo: rows[0].reforco_ativo !== false, horaManha: rows[0].hora_manha || '09:00', horaTarde: rows[0].hora_tarde || '14:00', modeloFaltosos: modeloFaltosos() };
}

export async function salvarConfig(tenantId, { ativo, promptGeral, horaInicio, horaFim, reforcoAtivo, horaManha, horaTarde }) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  const hi = horaInicio || '08:00';
  const hf = horaFim || '20:00';
  if (!HORA_RE.test(hi) || !HORA_RE.test(hf)) throw new Error('Horario invalido (use o formato HH:MM).');
  if (hi >= hf) throw new Error('O horario de inicio precisa ser antes do horario de fim.');
  const hm = horaManha || '09:00';
  const ht = horaTarde || '14:00';
  if (!HORA_RE.test(hm) || !HORA_RE.test(ht)) throw new Error('Horario do reforco invalido (use o formato HH:MM).');
  if (hm >= ht) throw new Error('O horario da manha precisa ser antes do inicio da tarde.');
  await tabelasProntas;
  const { rows: [antes] } = await pool.query('SELECT ativo FROM fui_config WHERE tenant_id = $1', [tenantId]);
  if (ativo && !antes?.ativo) await pool.query('UPDATE fui_cards SET desde = now() WHERE tenant_id = $1 AND somente_novos', [tenantId]);
  await pool.query(
    `INSERT INTO fui_config (tenant_id, ativo, prompt_geral, hora_inicio, hora_fim, reforco_ativo, hora_manha, hora_tarde, atualizado_em) VALUES ($1, $2, $3, $4, $5, COALESCE($6, true), $7, $8, now())
     ON CONFLICT (tenant_id) DO UPDATE SET ativo = $2, prompt_geral = $3, hora_inicio = $4, hora_fim = $5, reforco_ativo = COALESCE($6, fui_config.reforco_ativo), hora_manha = $7, hora_tarde = $8, atualizado_em = now()`,
    [tenantId, !!ativo, String(promptGeral || '').slice(0, 4000), hi, hf, reforcoAtivo === undefined ? null : !!reforcoAtivo, hm, ht],
  );
}

function dentroDoHorario(config) {
  const agora = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false });
  return agora >= config.horaInicio && agora < config.horaFim;
}

// ---------- cards (cada um = um follow-up) ----------

export function etapasSelecionaveis() {
  return crm.ETAPAS.filter((e) => !ETAPAS_BLOQUEADAS.has(e.id));
}

export async function listarCards(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(
    `SELECT c.id, c.etapas, c.dias_envio, c.duracao_dias, c.instrucoes, c.parar_se_responder, c.inicio_imediato, c.ativo, c.modo, c.intervalos_horas, c.perdido_apos_horas, c.instancias,
            (SELECT count(*) FROM fui_execucoes x WHERE x.card_id = c.id AND NOT x.finalizado)::int AS em_andamento,
            (SELECT COALESCE(sum(x.enviados), 0) FROM fui_execucoes x WHERE x.card_id = c.id)::int AS enviadas
     FROM fui_cards c WHERE c.tenant_id = $1 ORDER BY c.id ASC`,
    [tenantId],
  );
  const { rows: arqs } = await pool.query(
    `SELECT id, card_id, ordem, nome_arquivo, media_type, octet_length(conteudo) AS tamanho FROM fui_arquivos WHERE tenant_id = $1 ORDER BY id ASC`,
    [tenantId],
  );
  return rows.map((r) => ({
    id: r.id, etapas: r.etapas, diasEnvio: r.dias_envio, duracaoDias: r.duracao_dias, instrucoes: r.instrucoes || '',
    pararSeResponder: r.parar_se_responder, inicioImediato: r.inicio_imediato, ativo: r.ativo, emAndamento: r.em_andamento, enviadas: r.enviadas,
    modo: r.modo, intervalosHoras: r.intervalos_horas || [], perdidoAposHoras: r.perdido_apos_horas, instancias: r.instancias || [],
    arquivos: arqs.filter((a) => a.card_id === r.id).map((a) => ({ id: a.id, ordem: a.ordem, nome: a.nome_arquivo, tipo: a.media_type, tamanho: Number(a.tamanho) })),
  }));
}

// valida e normaliza o que veio do painel; lanca Error com mensagem em portugues se algo estiver errado
function validarCard({ etapas, diasEnvio, duracaoDias, instrucoes }) {
  const idsValidos = new Set(etapasSelecionaveis().map((e) => e.id));
  const etapasLimpas = [...new Set((Array.isArray(etapas) ? etapas : []).map(String))];
  if (!etapasLimpas.length) throw new Error('Escolha pelo menos uma etapa do funil.');
  const invalida = etapasLimpas.find((e) => !idsValidos.has(e));
  if (invalida) throw new Error(`A etapa "${invalida}" nao aceita follow-up inteligente.`);

  const dias = (Array.isArray(diasEnvio) ? diasEnvio : []).map(Number);
  if (!dias.length) throw new Error('Defina pelo menos 1 mensagem.');
  if (dias.length > MAX_MENSAGENS) throw new Error(`No maximo ${MAX_MENSAGENS} mensagens por follow-up.`);
  if (dias.some((d) => !Number.isInteger(d) || d < 0 || d > MAX_DURACAO_DIAS)) throw new Error('Os dias de envio precisam ser numeros inteiros (0 a 365).');
  const diasOrdenados = [...dias].sort((a, b) => a - b);
  const duracao = Number(duracaoDias);
  if (!Number.isInteger(duracao) || duracao < 1 || duracao > MAX_DURACAO_DIAS) throw new Error('A duracao precisa ser de 1 a 365 dias.');
  if (diasOrdenados[diasOrdenados.length - 1] > duracao) throw new Error('Tem mensagem marcada pra um dia depois do fim da duracao.');

  return { etapas: etapasLimpas, diasEnvio: diasOrdenados, duracaoDias: duracao, instrucoes: String(instrucoes || '').trim().slice(0, 4000) };
}

// uma etapa so pode estar em UM follow-up ativo - dois cards na mesma etapa mandariam mensagem
// duplicada pro mesmo lead
async function checarConflito(tenantId, idAtual, etapas, ativo) {
  if (!ativo) return;
  const { rows } = await pool.query(
    `SELECT id, etapas FROM fui_cards WHERE tenant_id = $1 AND ativo = true AND id <> $2 AND etapas && $3::text[]`,
    [tenantId, idAtual || 0, etapas],
  );
  if (!rows.length) return;
  const nomes = new Map(crm.ETAPAS.map((e) => [e.id, e.nome]));
  const repetidas = etapas.filter((e) => rows.some((r) => r.etapas.includes(e))).map((e) => nomes.get(e) || e);
  throw new Error(`A etapa ${repetidas.join(', ')} ja esta em outro follow-up ativo. Tire do outro (ou desative ele) primeiro.`);
}

export async function salvarCard(tenantId, dados) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const v = validarCard(dados);
  const ativo = dados.ativo !== false;
  const pararSeResponder = dados.pararSeResponder !== false;
  const inicioImediato = dados.inicioImediato === true;
  await checarConflito(tenantId, dados.id, v.etapas, ativo);

  if (dados.id) {
    const { rows: [antes] } = await pool.query(`SELECT inicio_imediato, ativo, modo FROM fui_cards WHERE id = $1 AND tenant_id = $2`, [Number(dados.id), tenantId]);
    if (!antes) throw new Error('Follow-up nao encontrado.');
    let intervalos = null;
    if (antes.modo === 'silencio') {
      intervalos = (Array.isArray(dados.intervalosHoras) ? dados.intervalosHoras : []).map(Number);
      if (intervalos.length !== v.diasEnvio.length || intervalos.some((h) => !Number.isInteger(h) || h < 1 || h > 24 * MAX_DURACAO_DIAS)) throw new Error('Informe o intervalo em horas (1 ou mais) de cada mensagem.');
    }
    if (ativo && !antes.ativo) await pool.query('UPDATE fui_cards SET desde = now() WHERE id = $1 AND tenant_id = $2 AND somente_novos', [Number(dados.id), tenantId]);
    if (intervalos) await pool.query('UPDATE fui_cards SET intervalos_horas = $3 WHERE id = $1 AND tenant_id = $2', [Number(dados.id), tenantId, intervalos]);
    const ligouAgora = inicioImediato && !antes.inicio_imediato;
    const { rows } = await pool.query(
      `UPDATE fui_cards SET etapas = $1, dias_envio = $2, duracao_dias = $3, instrucoes = $4, parar_se_responder = $5, ativo = $6, inicio_imediato = $9, atualizado_em = now(),
         iniciar_pendentes_em = CASE WHEN $10::boolean THEN now() WHEN $9::boolean THEN iniciar_pendentes_em ELSE NULL END
       WHERE id = $7 AND tenant_id = $8 RETURNING id`,
      [v.etapas, v.diasEnvio, v.duracaoDias, v.instrucoes, pararSeResponder, ativo, Number(dados.id), tenantId, inicioImediato, ligouAgora],
    );
    if (!rows[0]) throw new Error('Follow-up nao encontrado.');
    // diminuiu a quantidade de mensagens: os anexos das que sumiram nao tem mais pra onde ir
    await pool.query(`DELETE FROM fui_arquivos WHERE card_id = $1 AND ordem >= $2`, [rows[0].id, v.diasEnvio.length]);
    return { id: rows[0].id, ...(ligouAgora && ativo ? await iniciarPendentes(tenantId, rows[0].id) : {}) };
  }
  const { rows } = await pool.query(
    `INSERT INTO fui_cards (tenant_id, etapas, dias_envio, duracao_dias, instrucoes, parar_se_responder, ativo, inicio_imediato, iniciar_pendentes_em)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CASE WHEN $8::boolean THEN now() END) RETURNING id`,
    [tenantId, v.etapas, v.diasEnvio, v.duracaoDias, v.instrucoes, pararSeResponder, ativo, inicioImediato],
  );
  return { id: rows[0].id, ...(inicioImediato && ativo ? await iniciarPendentes(tenantId, rows[0].id) : {}) };
}

// "Inicio imediato" ligado: quem JA esta nas etapas do card e ainda nao iniciou (sem execucao ou com 0 mensagens enviadas e nao
// finalizado) comeca agora, em segundo plano e espacado. Devolve quantos sao e, se nao da pra comecar ja, o motivo - nesse caso
// o agendador (10 min) comeca sozinho quando o Follow Up Inteligente estiver ativo e dentro do horario de envio.
async function iniciarPendentes(tenantId, cardId) {
  const { rows: [card] } = await pool.query(
    `SELECT id, etapas, dias_envio, instrucoes, parar_se_responder, inicio_imediato, atualizado_em, modo, intervalos_horas, perdido_apos_horas, instancias, somente_novos, desde, iniciar_pendentes_em FROM fui_cards WHERE id = $1 AND tenant_id = $2`,
    [cardId, tenantId],
  );
  if (!card) return { pendentes: 0 };
  const { rows: [{ n }] } = await pool.query(
    `SELECT count(*)::int AS n FROM crm_contatos c
     LEFT JOIN fui_execucoes x ON x.card_id = $3 AND x.contato_id = c.id
     WHERE c.tenant_id = $1 AND c.oculto = false AND c.auto_pausado = false AND c.etapa = ANY($2::text[]) AND c.instancia NOT LIKE 'ig:%'
       AND (x.contato_id IS NULL OR (x.enviados = 0 AND NOT x.finalizado))`,
    [tenantId, card.etapas, cardId],
  );
  const config = await obterConfig(tenantId);
  if (!n) return { pendentes: 0 };
  if (!config.ativo) return { pendentes: n, motivo: 'desligado' };
  if (!dentroDoHorario(config)) return { pendentes: n, motivo: 'fora_do_horario' };
  processarCard(tenantId, card, config).catch((err) => console.error('Erro iniciando pendentes do follow-up inteligente:', err.message));
  return { pendentes: n };
}

export async function apagarCard(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query(`DELETE FROM fui_cards WHERE id = $1 AND tenant_id = $2`, [Number(id), tenantId]);
}

// ---------- anexos por mensagem ----------

const MAX_ARQUIVO_BYTES = 12 * 1024 * 1024; // video curto cabe; o limite do corpo da requisicao e 20MB (base64 incha ~33%)
const MAX_ARQUIVOS_POR_MENSAGEM = 5;
const TIPOS_ARQUIVO = [/^image\//, /^audio\//, /^video\//, /^application\/pdf$/];

export async function salvarArquivo(tenantId, cardId, ordem, nomeArquivo, buffer, mediaType) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  if (!TIPOS_ARQUIVO.some((re) => re.test(String(mediaType)))) throw new Error('Tipo de arquivo nao aceito - use audio, imagem, PDF ou video curto.');
  if (!buffer?.length) throw new Error('Arquivo vazio.');
  if (buffer.length > MAX_ARQUIVO_BYTES) throw new Error('Arquivo grande demais - o maximo e 12 MB (video curto).');
  const { rows: [card] } = await pool.query(`SELECT dias_envio FROM fui_cards WHERE id = $1 AND tenant_id = $2`, [Number(cardId), tenantId]);
  if (!card) throw new Error('Follow-up nao encontrado - salve o follow-up antes de anexar.');
  const ordemNum = Number(ordem);
  if (!Number.isInteger(ordemNum) || ordemNum < 0 || ordemNum >= card.dias_envio.length) throw new Error('Essa mensagem nao existe nesse follow-up (salve a quantidade de mensagens antes).');
  const { rows: [{ n }] } = await pool.query(`SELECT count(*)::int AS n FROM fui_arquivos WHERE card_id = $1 AND ordem = $2`, [Number(cardId), ordemNum]);
  if (n >= MAX_ARQUIVOS_POR_MENSAGEM) throw new Error(`No maximo ${MAX_ARQUIVOS_POR_MENSAGEM} anexos por mensagem.`);
  const { rows } = await pool.query(
    `INSERT INTO fui_arquivos (tenant_id, card_id, ordem, nome_arquivo, media_type, conteudo) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [tenantId, Number(cardId), ordemNum, String(nomeArquivo).slice(0, 200), mediaType, buffer],
  );
  return { id: rows[0].id, ordem: ordemNum, nome: String(nomeArquivo).slice(0, 200), tipo: mediaType, tamanho: buffer.length };
}

export async function apagarArquivo(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query(`DELETE FROM fui_arquivos WHERE id = $1 AND tenant_id = $2`, [Number(id), tenantId]);
}

async function enviarArquivoParaContato(instancia, numero, arq) {
  const base64 = arq.conteudo.toString('base64');
  if (arq.media_type.startsWith('audio/')) {
    await evolutionApi.enviarAudio(instancia, numero, base64);
    return;
  }
  const mediatype = arq.media_type.startsWith('image/') ? 'image' : arq.media_type.startsWith('video/') ? 'video' : 'document';
  await evolutionApi.enviarMidia(instancia, numero, { mediatype, mimetype: arq.media_type, media: base64, fileName: arq.nome_arquivo });
}

// "Gerar sugestao": a IA escreve as instrucoes do follow-up conforme as etapas e a cadencia escolhidas
export async function gerarSugestao(tenantId, { etapas, diasEnvio, duracaoDias }) {
  const nomes = new Map(crm.ETAPAS.map((e) => [e.id, e.nome]));
  const etapasTxt = (Array.isArray(etapas) ? etapas : []).map((e) => nomes.get(e) || e).join(', ') || 'nao informada';
  const dias = (Array.isArray(diasEnvio) ? diasEnvio : []).map(Number).filter(Number.isFinite);
  const resp = await anthropic.messages.create({
    model: MODEL, max_tokens: 700,
    messages: [{
      role: 'user',
      content: `Escreva as INSTRUCOES que um assistente de WhatsApp vai seguir pra mandar mensagens automaticas de follow-up (acompanhamento) pra leads de uma clinica/negocio. ` +
        `Etapa(s) do funil: ${etapasTxt}. Serao ${dias.length || 'algumas'} mensagem(ns) ao longo de ${duracaoDias || 'alguns'} dia(s) (dias de envio contados da entrada do lead na etapa: ${dias.join(', ') || 'a definir'}). ` +
        `Regras: texto direto em portugues, em topicos curtos, SEM markdown pesado; diga o objetivo de cada mensagem (ex: 1a lembrar, ultima encerrar com leveza), tom cordial e nada insistente, mensagens de 1 a 3 frases, no maximo 1 emoji leve, nunca inventar preco/horario/promocao, e que o envio deve parar se o lead responder. Entregue so as instrucoes, sem introducao.`,
    }],
    _uso: { tenantId, modulo: 'follow-up-inteligente' },
  });
  return resp.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

// ---------- geracao da mensagem ----------

const TOOL_MENSAGEM = {
  name: 'entregar_mensagem',
  description: 'Entrega o texto da mensagem de follow-up a ser enviada agora pro lead.',
  input_schema: {
    type: 'object',
    properties: { mensagem: { type: 'string', description: 'Texto pronto pra mandar por WhatsApp - direto, sem markdown/asterisco' } },
    required: ['mensagem'],
  },
};

function formatarConversa(msgs) {
  if (!msgs.length) return '(sem mensagens anteriores)';
  return msgs.map((m) => `[${m.direcao === 'entrada' ? 'Lead' : 'Nos'}${m.autor === 'followup' ? ' - follow-up automatico' : ''}] ${m.texto || `(${m.tipo})`}`).join('\n');
}

async function gerarMensagem({ tenantId, config, card, contato, numeroMensagem, totalMensagens, dia, nomeEtapa, reforco }) {
  const silencio = card.modo === 'silencio';
  const conversa = await crm.ultimasMensagensRecentes(tenantId, contato.numero, contato.instancia, 14, card.modo === 'silencio' || card.somente_novos ? 24 * 45 : 24);
  const texto = `${config.promptGeral ? `${config.promptGeral}\n\n` : ''}` +
    `Voce esta mandando uma mensagem automatica de FOLLOW-UP por WhatsApp. Etapa do lead no funil: ${nomeEtapa}. ` +
    `Esta e a mensagem ${numeroMensagem} de ${totalMensagens} desse follow-up${silencio ? ' (o lead parou de responder)' : ` (enviada no dia ${dia} depois que o lead entrou na etapa)`}.` +
    (silencio ? '\n\nSe pela conversa o lead disse que nao quer mais, pediu pra nao receber mensagens, ja marcou dia e horario, ou esta aguardando um retorno da NOSSA equipe, use nao_enviar=true.' : '') +
    (reforco ? '\n\nREFORCO: esta e uma SEGUNDA mensagem pro mesmo lead (a anterior foi enviada hoje/ontem e ele nao respondeu). Escreva algo bem curto e leve, diferente da anterior, sem cobrar nem pressionar, com UMA pergunta simples e facil de responder.' : '') +
    (card.instrucoes ? `\n\nInstrucoes desse follow-up:\n${card.instrucoes}` : '') +
    `\n\nNome do lead (se souber): ${contato.nome || 'nao informado'}` +
    `\n\nUltimas mensagens da conversa:\n${formatarConversa(conversa)}` +
    `\n\nRegras fixas: 1 mensagem curta e natural (1 a 3 frases), pronta pra envio, so o texto final; nao repita o que ja foi mandado antes; sem markdown/asterisco; no maximo 1 emoji leve; nunca invente preco, horario ou promocao.`;

  const resp = await anthropic.messages.create({
    model: MODEL, max_tokens: 500,
    tools: [silencio ? { ...TOOL_MENSAGEM, input_schema: { type: 'object', properties: { ...TOOL_MENSAGEM.input_schema.properties, nao_enviar: { type: 'boolean', description: 'true quando NAO se deve insistir com esse lead' } }, required: ['mensagem'] } } : TOOL_MENSAGEM],
    tool_choice: { type: 'tool', name: 'entregar_mensagem' },
    messages: [{ role: 'user', content: texto }],
    _uso: { tenantId, modulo: 'follow-up-inteligente' },
  });
  const toolUse = resp.content.find((b) => b.type === 'tool_use');
  if (silencio && toolUse?.input?.nao_enviar === true) return null;
  const mensagem = String(toolUse?.input?.mensagem || '').trim();
  if (!mensagem) throw new Error('a IA nao conseguiu gerar a mensagem de follow-up');
  return mensagem;
}

// ---------- agendador ----------

// travas em memoria: o gatilho de inicio imediato e o agendador de 10 min podem pegar o MESMO lead ao
// mesmo tempo - sem isso a 1a mensagem sairia duplicada
const emProcessamento = new Set();

// conversa pausada no CRM (ou oculta/pessoal) depois que o lead foi escolhido: nao manda nada
async function contatoBloqueado(tenantId, contatoId) {
  const { rows: [r] } = await pool.query(`SELECT (auto_pausado OR oculto OR etapa = 'contatos_pessoais') AS bloqueado FROM crm_contatos WHERE id = $1 AND tenant_id = $2`, [contatoId, tenantId]);
  return !r || !!r.bloqueado;
}

// anexos programados pra ESSA mensagem (mesma posicao na cadencia), logo depois do texto
async function enviarAnexos(tenantId, cardId, ordem, c) {
  const { rows: anexos } = await pool.query('SELECT nome_arquivo, media_type, conteudo FROM fui_arquivos WHERE card_id = $1 AND ordem = $2 ORDER BY id ASC', [cardId, ordem]);
  for (const anexo of anexos) {
    try {
      await enviarArquivoParaContato(c.instancia, c.numero, anexo);
      await crm.registrarAnexoEnviado(tenantId, { numero: c.numero, instancia: c.instancia, nome: anexo.nome_arquivo, mediaType: anexo.media_type }).catch(() => {});
    } catch (err) {
      console.error(`Erro mandando anexo do follow-up inteligente (card ${cardId}):`, err.message);
    }
  }
}

// quem esta calado: a ultima mensagem de verdade (IA ou equipe) e nossa, o lead ja escreveu alguma vez e a IA nao esta pausada
export async function candidatosSilencio(tenantId, card) {
  const { rows } = await pool.query(
    `SELECT c.id, c.numero, c.instancia, c.nome, c.etapa, c.ultima_entrada_em, m.nossa_em,
            x.entrou_em AS x_entrou_em, x.enviados, x.ultima_em, x.finalizado
       FROM crm_contatos c
       JOIN LATERAL (SELECT max(criado_em) AS nossa_em FROM crm_mensagens WHERE tenant_id = c.tenant_id AND numero = c.numero AND instancia = c.instancia
                      AND direcao = 'saida' AND autor IS DISTINCT FROM 'followup') m ON true
       LEFT JOIN fui_execucoes x ON x.card_id = $3 AND x.contato_id = c.id
      WHERE c.tenant_id = $1 AND c.etapa = ANY($2::text[]) AND c.oculto = false AND c.auto_pausado = false AND c.instancia NOT LIKE 'ig:%'
        AND ($4::text[] IS NULL OR c.instancia = ANY($4::text[]))
        AND c.ultima_entrada_em IS NOT NULL AND m.nossa_em > c.ultima_entrada_em
        AND (c.retorno_em IS NULL OR c.retorno_em < now())
        AND ($5::timestamptz IS NULL OR m.nossa_em >= $5)
      ORDER BY m.nossa_em ASC`,
    [tenantId, card.etapas, card.id, card.instancias || null, card.somente_novos ? card.desde || new Date() : null],
  );
  return rows;
}

async function processarSilencio(tenantId, card, config) {
  const nomes = new Map(crm.ETAPAS.map((e) => [e.id, e.nome]));
  for (const c of await candidatosSilencio(tenantId, card)) {
    const trava = `${card.id}:${c.id}`;
    if (emProcessamento.has(trava)) continue;
    emProcessamento.add(trava);
    try {
      const acao = proximoToque({
        intervalosHoras: card.intervalos_horas || [], perdidoAposHoras: card.perdido_apos_horas, agora: Date.now(),
        ultimaEntrada: c.ultima_entrada_em, nossaEm: c.nossa_em,
        estado: c.x_entrou_em ? { entrou: c.x_entrou_em, enviados: c.enviados, ultima: c.ultima_em, finalizado: c.finalizado } : null,
      });
      if (acao.tipo === 'nada') continue;
      // o lead escreveu de novo desde o ciclo anterior (ou e o primeiro): zera a contagem
      if (acao.reiniciar) {
        await pool.query(
          `INSERT INTO fui_execucoes (card_id, contato_id, tenant_id, entrou_em) VALUES ($1,$2,$3,$4)
           ON CONFLICT (card_id, contato_id) DO UPDATE SET entrou_em = $4, enviados = 0, ultima_em = NULL, finalizado = false, motivo = NULL, reforcados = 0`,
          [card.id, c.id, tenantId, c.ultima_entrada_em],
        );
      }
      const finalizar = (motivo) => pool.query('UPDATE fui_execucoes SET finalizado = true, motivo = $3 WHERE card_id = $1 AND contato_id = $2', [card.id, c.id, motivo]);
      if (acao.tipo === 'perdido') {
        await crm.moverEtapa(tenantId, c.id, 'perdido');
        await finalizar('perdido');
        continue;
      }
      if (acao.tipo !== 'enviar') continue;
      if (!dentroDoHorario(config)) return;
      await esperarVez(c.instancia);
      if (!dentroDoHorario(config)) return;
      if (await contatoBloqueado(tenantId, c.id)) continue;
      // o lead pode ter respondido enquanto esperava a vez
      const { rows: [agora] } = await pool.query('SELECT ultima_entrada_em, etapa FROM crm_contatos WHERE id = $1 AND tenant_id = $2', [c.id, tenantId]);
      if (!agora || new Date(agora.ultima_entrada_em).getTime() !== new Date(c.ultima_entrada_em).getTime() || !card.etapas.includes(agora.etapa)) continue;

      const mensagem = await gerarMensagem({ tenantId, config, card, contato: c, numeroMensagem: acao.indice + 1, totalMensagens: card.intervalos_horas.length, dia: null, nomeEtapa: nomes.get(c.etapa) || c.etapa });
      if (!mensagem) { await finalizar('nao_insistir'); continue; }
      const resposta = await evolutionApi.enviarMensagemTextoPor(c.instancia, c.numero, mensagem);
      await crm.registrarMensagem(tenantId, { numero: c.numero, instancia: c.instancia, direcao: 'saida', tipo: 'text', texto: mensagem, autor: 'followup', agente: 'anne', waId: resposta?.key?.id || null, manterEtapa: true });
      await pool.query('UPDATE fui_execucoes SET enviados = enviados + 1, ultima_em = now() WHERE card_id = $1 AND contato_id = $2', [card.id, c.id]);
      await enviarAnexos(tenantId, card.id, acao.indice, c);
    } catch (err) {
      if (evolutionApi.ehNumeroSemWhatsapp(err)) {
        await pool.query(`UPDATE fui_execucoes SET finalizado = true, motivo = 'numero_sem_whatsapp' WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]).catch(() => {});
        await crm.marcarSemWhatsapp(tenantId, c.numero, c.instancia).catch(() => {});
      } else if (ehErroDeCredito(err)) {
        registrarFalhaCredito().catch(() => {});
        return;
      } else {
        console.error(`Erro no funil de silencio (card ${card.id}, contato ${c.id}, tenant ${tenantId}):`, err.message);
      }
    } finally {
      emProcessamento.delete(trava);
    }
  }
}

// chamado pelo webhook quando o lead escreve: se ele esta respondendo a um funil "so sondagem", a IA para aqui
// (antes de responder) e a equipe assume. Devolve true quando pausou.
export async function assumirPelaEquipe(tenantId, contato, texto) {
  if (!pool || !contato) return false;
  await tabelasProntas;
  const { rows: [x] } = await pool.query(
    `UPDATE fui_execucoes x SET finalizado = true, motivo = 'respondeu_equipe' FROM fui_cards f
      WHERE f.id = x.card_id AND f.pausar_ao_responder AND f.ativo AND x.tenant_id = $1 AND x.contato_id = $2 AND x.enviados > 0
        AND x.motivo IS DISTINCT FROM 'respondeu_equipe' AND x.ultima_em > now() - interval '30 days'
      RETURNING x.card_id`,
    [tenantId, contato.id],
  );
  if (!x) return false;
  await crm.alternarAutoAtendimento(tenantId, contato.id, true);
  await crm.adicionarEtiqueta(tenantId, contato.id, 'Avaliar proposta').catch(() => {});
  avisoLeads.avisar(tenantId, 'proposta', { numero: contato.numero, nome: contato.nome, resumo: `Respondeu a sondagem de quem não fechou: "${String(texto || '(áudio/mídia)').slice(0, 300)}". A IA foi pausada nessa conversa.`, instancia: contato.instancia });
  return true;
}

export async function processarCard(tenantId, card, config, { somenteContatoId = null } = {}) {
  if (card.modo === 'silencio') return processarSilencio(tenantId, card, config);
  const nomes = new Map(crm.ETAPAS.map((e) => [e.id, e.nome]));
  const { rows: contatos } = await pool.query(
    `SELECT c.id, c.numero, c.instancia, c.nome, c.etapa, c.criado_em, c.ultima_entrada_em,
            (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = c.etapa) AS etapa_em,
            x.entrou_em AS x_entrou_em, x.enviados, x.ultima_em, x.finalizado, x.reforcados AS x_reforcados
     FROM crm_contatos c
     LEFT JOIN fui_execucoes x ON x.card_id = $3 AND x.contato_id = c.id
     WHERE c.tenant_id = $1 AND c.oculto = false AND c.auto_pausado = false AND c.etapa = ANY($2::text[])
       AND NOT (c.importado_em IS NOT NULL AND COALESCE(c.ultima_entrada_em, 'epoch'::timestamptz) <= c.importado_em)
       AND (c.ultima_mensagem_em IS NOT NULL OR $4::boolean) AND c.instancia NOT LIKE 'ig:%'
       AND ($5::int IS NULL OR c.id = $5)
       AND ($6::text[] IS NULL OR c.instancia = ANY($6::text[]))
       AND ($7::timestamptz IS NULL OR (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = c.etapa) >= $7)`,
    // com Inicio imediato a IA tambem puxa a conversa de quem ainda nao tem nenhuma mensagem
    [tenantId, card.etapas, card.id, !!card.inicio_imediato, somenteContatoId, card.instancias || null, card.somente_novos ? card.desde || new Date() : null],
  );

  for (const c of contatos) {
    const trava = `${card.id}:${c.id}`;
    if (emProcessamento.has(trava)) continue;
    emProcessamento.add(trava);
    try {
      // quando o lead entrou NESSA etapa: o evento mais recente de mudanca de etapa, ou o
      // nascimento do card se nunca houve evento; nunca antes de o follow-up existir (senao um
      // follow-up recem-criado dispararia tudo de uma vez pra quem esta parado ha meses)
      const entradaReal = new Date(c.etapa_em || c.criado_em);
      const baseline = new Date(card.atualizado_em);
      const entrada = entradaReal > baseline ? entradaReal : baseline;

      let estado = c.x_entrou_em ? { entrou: new Date(c.x_entrou_em), enviados: c.enviados, ultima: c.ultima_em ? new Date(c.ultima_em) : null, finalizado: c.finalizado } : null;
      // saiu da etapa e voltou (evento de etapa mais novo que o ciclo) = recomeca
      if (estado && c.etapa_em && new Date(c.etapa_em).getTime() > estado.entrou.getTime() + 5000) estado = null;
      if (!estado) {
        await pool.query(
          `INSERT INTO fui_execucoes (card_id, contato_id, tenant_id, entrou_em, enviados, ultima_em, finalizado, motivo)
           VALUES ($1, $2, $3, $4, 0, NULL, false, NULL)
           ON CONFLICT (card_id, contato_id) DO UPDATE SET entrou_em = $4, enviados = 0, ultima_em = NULL, finalizado = false, motivo = NULL`,
          [card.id, c.id, tenantId, entrada],
        );
        estado = { entrou: entrada, enviados: 0, ultima: null, finalizado: false };
      }
      if (estado.finalizado) continue;

      const finalizar = (motivo) => pool.query(`UPDATE fui_execucoes SET finalizado = true, motivo = $3 WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id, motivo]);

      if (card.parar_se_responder && c.ultima_entrada_em && new Date(c.ultima_entrada_em) > estado.entrou) { await finalizar('respondeu'); continue; }

      // REFORCO NO MESMO DIA: a ultima mensagem nao foi respondida -> 2a mensagem no inicio da tarde (ou na manha seguinte)
      const reforcoPendente = config.reforcoAtivo && estado.enviados > 0 && (c.x_reforcados || 0) < estado.enviados && !!estado.ultima;
      if (reforcoPendente) {
        if (c.ultima_entrada_em && new Date(c.ultima_entrada_em) > estado.ultima) {
          await pool.query(`UPDATE fui_execucoes SET reforcados = enviados WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]); // respondeu: sem reforco
        } else if (Date.now() >= instanteDoReforco(estado.ultima, config).getTime()) {
          if (!dentroDoHorario(config)) return;
          await esperarVez(c.instancia);
          if (!dentroDoHorario(config)) return;
          if (await contatoBloqueado(tenantId, c.id)) continue; // pausaram enquanto esperava a vez
          const { rows: [fr] } = await pool.query(`SELECT enviados, reforcados, finalizado FROM fui_execucoes WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]);
          if (!fr || fr.finalizado || fr.reforcados >= fr.enviados || fr.enviados !== estado.enviados) continue;
          const msgReforco = await gerarMensagem({
            tenantId, config, card, contato: c, numeroMensagem: estado.enviados, totalMensagens: card.dias_envio.length, dia: card.dias_envio[estado.enviados - 1], nomeEtapa: nomes.get(c.etapa) || c.etapa, reforco: true,
          });
          const respReforco = await evolutionApi.enviarMensagemTextoPor(c.instancia, c.numero, msgReforco);
          await crm.registrarMensagem(tenantId, {
            numero: c.numero, instancia: c.instancia, direcao: 'saida', tipo: 'text', texto: msgReforco,
            autor: 'followup', agente: 'anne', waId: respReforco?.key?.id || null, manterEtapa: true,
          });
          await pool.query(`UPDATE fui_execucoes SET reforcados = enviados, ultima_em = now() WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]);
          if (estado.enviados >= card.dias_envio.length) await finalizar('concluido');
          continue;
        } else if (estado.enviados >= card.dias_envio.length) {
          continue; // ainda nao e a hora do reforco da ULTIMA mensagem: espera (nao encerra ainda)
        }
      }
      if (estado.enviados >= card.dias_envio.length) { await finalizar('concluido'); continue; }

      // Inicio imediato: so vale pra quem ENTROU na etapa depois do follow-up existir (quem ja estava parado
      // la quando a opcao foi ligada nao recebe nada) e so pra 1a mensagem; as demais seguem os dias do card
      // (e, quando o "Inicio imediato" acabou de ser ligado, tambem quem JA estava na etapa e ainda nao iniciou)
      // com o Inicio imediato LIGADO, todo lead da etapa que ainda nao iniciou comeca na hora (os que entram depois e os que ja estavam la)
      const imediato = !!card.inicio_imediato && estado.enviados === 0;
      const dia = imediato ? 0 : card.dias_envio[estado.enviados];
      if (Date.now() - estado.entrou.getTime() < dia * DIA_MS) continue; // ainda nao e o dia
      if (estado.ultima && Date.now() - estado.ultima.getTime() < ESPACO_MINIMO_MS) continue;
      if (!dentroDoHorario(config)) return; // fora do expediente: tenta de novo na proxima rodada
      // mensagens programadas pelos dias saem a partir do horario da MANHA configurado (o Inicio imediato sai na hora)
      if (!imediato && horaLocalHHMM(new Date()) < (config.horaManha || '09:00')) continue;

      // ritmo seguro: uma mensagem proativa por vez em cada numero de WhatsApp, 45 a 110 s entre elas (ver ritmoEnvio.js)
      await esperarVez(c.instancia);
      if (!dentroDoHorario(config)) return; // o horario fechou enquanto esperava a vez
      if (await contatoBloqueado(tenantId, c.id)) continue; // pausaram enquanto esperava a vez
      // outra rodada pode ter mexido nesse lead durante a espera: confere o estado de agora
      const { rows: [fresco] } = await pool.query(`SELECT enviados, finalizado FROM fui_execucoes WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]);
      if (fresco && (fresco.finalizado || fresco.enviados !== estado.enviados)) continue;

      const mensagem = await gerarMensagem({
        tenantId, config, card, contato: c, numeroMensagem: estado.enviados + 1, totalMensagens: card.dias_envio.length, dia, nomeEtapa: nomes.get(c.etapa) || c.etapa,
      });
      const resposta = await evolutionApi.enviarMensagemTextoPor(c.instancia, c.numero, mensagem);
      await crm.registrarMensagem(tenantId, {
        numero: c.numero, instancia: c.instancia, direcao: 'saida', tipo: 'text', texto: mensagem,
        autor: 'followup', agente: 'anne', waId: resposta?.key?.id || null, manterEtapa: true,
      });
      await pool.query(`UPDATE fui_execucoes SET enviados = enviados + 1, ultima_em = now() WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]);
      await enviarAnexos(tenantId, card.id, estado.enviados, c);
      if (!config.reforcoAtivo && estado.enviados + 1 >= card.dias_envio.length) await finalizar('concluido'); // com reforco, encerra depois dele
    } catch (err) {
      if (evolutionApi.ehNumeroSemWhatsapp(err)) {
        // numero sem WhatsApp: encerra esse lead no card (senao tentava de novo a cada rodada) e etiqueta pra equipe corrigir o telefone
        await pool.query(`UPDATE fui_execucoes SET finalizado = true, motivo = 'numero_sem_whatsapp' WHERE card_id = $1 AND contato_id = $2`, [card.id, c.id]).catch(() => {});
        await crm.marcarSemWhatsapp(tenantId, c.numero, c.instancia).catch(() => {});
        console.log(`[ffu] contato ${c.id} (tenant ${tenantId}): numero sem WhatsApp - encerrado nesse card e etiquetado`);
      } else if (ehErroDeCredito(err)) {
        // sem creditos da IA: avisa o dono e PARA a rodada (nao adianta tentar os outros leads)
        registrarFalhaCredito().catch(() => {});
        console.error('Follow-up inteligente: creditos da IA acabaram - rodada interrompida.');
        return;
      } else {
        console.error(`Erro no follow-up inteligente (card ${card.id}, contato ${c.id}, tenant ${tenantId}):`, err.message);
      }
    } finally {
      emProcessamento.delete(trava);
    }
    await new Promise((r) => setTimeout(r, 1000)); // o espaco seguro entre envios e feito por esperarVez (45 a 110 s por numero)
  }
}

// Gatilho do Inicio imediato: chamado pelo CRM no instante em que um lead entra numa etapa. Fora do horario
// de envio nao faz nada - o agendador de 10 min manda a 1a mensagem assim que o horario abrir.
export async function iniciarImediato(tenantId, contatoId, etapa) {
  if (!pool || ETAPAS_BLOQUEADAS.has(etapa)) return;
  await tabelasProntas;
  const config = await obterConfig(tenantId);
  if (!config.ativo || !dentroDoHorario(config)) return;
  const { rows: cards } = await pool.query(
    `SELECT id, etapas, dias_envio, instrucoes, parar_se_responder, inicio_imediato, modo, intervalos_horas, perdido_apos_horas, instancias, somente_novos, desde, atualizado_em
     FROM fui_cards WHERE tenant_id = $1 AND ativo = true AND inicio_imediato = true AND $2 = ANY(etapas)`,
    [tenantId, etapa],
  );
  for (const card of cards) await processarCard(tenantId, card, config, { somenteContatoId: contatoId });
}

// roda a cada 10min, pra cada tenant com o Follow Up Inteligente ligado. So chamado no boot do server.js.
export function iniciarSchedulerFollowUpInteligente() {
  let rodando = false;
  const checar = async () => {
    if (rodando) return; // a rodada anterior ainda esta enviando aos poucos
    rodando = true;
    try {
      if (!pool) return;
      await tabelasProntas;
      const { rows: tenantsAtivos } = await pool.query(`SELECT f.tenant_id FROM fui_config f JOIN tenants t ON t.id = f.tenant_id WHERE f.ativo = true AND (t.ativo OR t.super_admin)`);
      for (const { tenant_id: tenantId } of tenantsAtivos) {
        try {
          const config = await obterConfig(tenantId);
          if (!config.ativo || !dentroDoHorario(config)) continue;
          const { rows: cards } = await pool.query(
            `SELECT id, etapas, dias_envio, instrucoes, parar_se_responder, inicio_imediato, atualizado_em, modo, intervalos_horas, perdido_apos_horas, instancias, somente_novos, desde, iniciar_pendentes_em FROM fui_cards WHERE tenant_id = $1 AND ativo = true`,
            [tenantId],
          );
          for (const card of cards) await processarCard(tenantId, card, config);
        } catch (err) {
          console.error(`Erro no follow-up inteligente do tenant ${tenantId}:`, err.message);
        }
      }
    } catch (err) {
      console.error('Erro checando follow-up inteligente:', err.message);
    } finally {
      rodando = false;
    }
  };
  setInterval(checar, 10 * 60 * 1000).unref();
}
