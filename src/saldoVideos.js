// Saldo dos videos/midia gerados com a API do Google (Gemini Omni/Veo para video, Lyria para trilha,
// Gemini Image para imagens). Igual ao saldo da IA (saldoIA.js): o Google NAO tem endpoint que devolva o
// saldo da conta de faturamento, entao o saldo aqui e uma ESTIMATIVA - o dono informa quanto separou
// (orcamento/recarga) e cada geracao desconta o custo calculado (segundos/imagens/musicas x tabela abaixo).
// A cada lote de geracao o dono recebe no WhatsApp quanto foi gasto e quanto sobrou; quando o saldo cai
// abaixo do limite, recebe um alerta. A chave e da plataforma (nao por cliente), entao so o super_admin
// (ou conta liberada em tenants.ver_saldo_ia) ve - mas cada gasto guarda o tenant/projeto para quem foi feito.
import crypto from 'node:crypto';
import { pool } from './db.js';
import * as whatsappInstances from './whatsappInstances.js';
import { enviarMensagemTexto } from './evolutionApi.js';

// PRECOS por UNIDADE (US$) - usado quando o Google nao devolve o uso em tokens (scripts antigos): segundo de video, musica, imagem.
// Fonte: aistudio.google.com/docs/pricing (conferido em 2026-12-21, plano pago Standard).
const PRECOS = {
  'gemini-omni-1.2-flash': { unidade: 'segundo', usd: 0.07 },
  'gemini-omni-1.1-flash': { unidade: 'segundo', usd: 0.07 },
  'gemini-omni-flash-preview': { unidade: 'segundo', usd: 0.07 },
  // Omni por resolucao (preco oficial por segundo: 360p 0,023 | 720p 0,07 | 1080p 0,104 | 4K 0,209)
  'gemini-omni-1.2-flash-360p': { unidade: 'segundo', usd: 0.023 },
  'gemini-omni-1.2-flash-1080p': { unidade: 'segundo', usd: 0.104 },
  'gemini-omni-1.2-flash-4k': { unidade: 'segundo', usd: 0.209 },
  'lyria-4': { unidade: 'musica', usd: 0.1 },
  'lyria-3.5': { unidade: 'musica', usd: 0.08 },
  'lyria-3-pro-preview': { unidade: 'musica', usd: 0.08 },
  'lyria-3-clip-preview': { unidade: 'musica', usd: 0.04 },
  'gemini-3.1-flash-image': { unidade: 'imagem', usd: 0.067 },
  'gemini-3-pro-image': { unidade: 'imagem', usd: 0.134 },
  'gemini-2.5-flash-image': { unidade: 'imagem', usd: 0.039 },
};
// PRECOS por TOKEN (US$ por 1 milhao): entrada, saida de texto/raciocinio e saida de midia (video/audio/imagem). Com isso o gasto sai
// EXATO do `usageMetadata` que o Google devolve. estimado:true = preco nao confirmado na tabela oficial (erro pequeno, a conferencia corrige).
const PRECOS_TOKEN = {
  'gemini-omni': { entrada: 1.5, saidaTexto: 9, saidaMidia: 12 },
  'gemini-2.5-flash-preview-tts': { entrada: 0.5, saidaTexto: 0, saidaMidia: 10 },
  'gemini-flash-latest': { entrada: 1, saidaTexto: 3, saidaMidia: 3, estimado: true },
  'gemini-2.5-flash-image': { entrada: 0.3, saidaTexto: 2.5, saidaMidia: 30 },
  'gemini-3-pro-image': { entrada: 2, saidaTexto: 12, saidaMidia: 120 },
  'gemini-3.1-flash-image': { entrada: 0.5, saidaTexto: 3, saidaMidia: 60 },
  'gemini-embedding-001': { entrada: 0.15, saidaTexto: 0, saidaMidia: 0 },
};
const precoToken = (modelo) => { const m = String(modelo || ''); const k = Object.keys(PRECOS_TOKEN).sort((a, b) => b.length - a.length).find((x) => m.startsWith(x)); return k ? PRECOS_TOKEN[k] : null; };

// custo em US$ de UMA resposta do Google a partir do usageMetadata (entrada + texto/raciocinio + midia gerada). null = modelo sem preco
export function custoUsdDoUso(modelo, u) {
  const p = precoToken(modelo); if (!p || !u) return null;
  const n = (v) => Number(v) || 0;
  let saidaTexto = n(u.thoughtsTokenCount); let saidaMidia = 0;
  const det = Array.isArray(u.candidatesTokensDetails) ? u.candidatesTokensDetails : [];
  if (det.length) for (const d of det) { if (String(d.modality).toUpperCase() === 'TEXT') saidaTexto += n(d.tokenCount); else saidaMidia += n(d.tokenCount); }
  else if (/image|tts|omni/.test(String(modelo))) saidaMidia = n(u.candidatesTokenCount); else saidaTexto += n(u.candidatesTokenCount);
  return (n(u.promptTokenCount) * p.entrada + saidaTexto * p.saidaTexto + saidaMidia * p.saidaMidia) / 1e6;
}

const INTERVALO_AVISO_MS = 12 * 60 * 60 * 1000;

const tabelasProntas = pool ? (async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS video_saldo (
      id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      saldo_usd NUMERIC(12,4),
      informado_em TIMESTAMPTZ,
      limite_alerta_usd NUMERIC(12,2) NOT NULL DEFAULT 5,
      aviso_baixo_em TIMESTAMPTZ
    )`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS video_uso (
      id SERIAL PRIMARY KEY,
      em TIMESTAMPTZ NOT NULL DEFAULT now(),
      modelo TEXT NOT NULL,
      quantidade NUMERIC(10,2) NOT NULL DEFAULT 0,
      unidade TEXT NOT NULL DEFAULT '',
      custo_usd NUMERIC(12,4) NOT NULL DEFAULT 0,
      projeto TEXT NOT NULL DEFAULT '',
      descricao TEXT,
      tenant_id INTEGER NOT NULL DEFAULT 0
    )`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS video_saldo_ajustes (
      id SERIAL PRIMARY KEY,
      em TIMESTAMPTZ NOT NULL DEFAULT now(),
      tipo TEXT NOT NULL,
      valor_usd NUMERIC(12,4) NOT NULL,
      descricao TEXT,
      saldo_estimado_antes NUMERIC(12,4),
      saldo_informado NUMERIC(12,4)
    )`);
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS veo_usd_segundo NUMERIC(8,4)');
  // A conta do Google e cobrada em REAIS: o saldo real mora em R$. O custo de cada geracao nasce em US$ (tabela de precos) e e convertido
  // pela cotacao do dia x fator_brl (ajuste de impostos/IOF que o dono pode calibrar depois de conferir o saldo no Google).
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS saldo_brl NUMERIC(12,2)');
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS limite_alerta_brl NUMERIC(12,2) NOT NULL DEFAULT 5');
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS cotacao_brl NUMERIC(8,4)');
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS cotacao_em TIMESTAMPTZ');
  await pool.query('ALTER TABLE video_saldo ADD COLUMN IF NOT EXISTS fator_brl NUMERIC(6,3) NOT NULL DEFAULT 1');
  await pool.query("ALTER TABLE video_uso ADD COLUMN IF NOT EXISTS custo_brl NUMERIC(12,4) NOT NULL DEFAULT 0");
  await pool.query("ALTER TABLE video_uso ADD COLUMN IF NOT EXISTS modulo TEXT NOT NULL DEFAULT ''");
  await pool.query('ALTER TABLE video_saldo_ajustes ADD COLUMN IF NOT EXISTS valor_brl NUMERIC(12,2)');
  await pool.query('ALTER TABLE video_saldo_ajustes ADD COLUMN IF NOT EXISTS saldo_estimado_antes_brl NUMERIC(12,2)');
  await pool.query('ALTER TABLE video_saldo_ajustes ADD COLUMN IF NOT EXISTS saldo_informado_brl NUMERIC(12,2)');
  await pool.query('INSERT INTO video_saldo (id) VALUES (1) ON CONFLICT DO NOTHING');
})().catch((err) => console.error('Erro criando tabelas do saldo dos videos:', err.message)) : Promise.resolve();

// cotacao USD->BRL: guarda por 6 h; se a consulta falhar usa a ultima conhecida (nunca trava a geracao)
let cotacaoRam = { valor: null, em: 0 };
export async function cotacaoUsdBrl() {
  if (cotacaoRam.valor && Date.now() - cotacaoRam.em < 6 * 3600000) return cotacaoRam.valor;
  // varias fontes (uma bloqueou o servidor por cota): BCE via frankfurter, exchangerate-api e awesomeapi, nessa ordem
  const fontes = [
    ['https://api.frankfurter.dev/v1/latest?base=USD&symbols=BRL', (j) => j?.rates?.BRL],
    ['https://open.er-api.com/v6/latest/USD', (j) => j?.rates?.BRL],
    ['https://economia.awesomeapi.com.br/last/USD-BRL', (j) => j?.USDBRL?.bid],
  ];
  for (const [url, extrair] of fontes) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
      const v = Number(extrair(await r.json()));
      if (Number.isFinite(v) && v > 3 && v < 12) {
        cotacaoRam = { valor: v, em: Date.now() };
        if (pool) { await tabelasProntas; await pool.query('UPDATE video_saldo SET cotacao_brl = $1, cotacao_em = now() WHERE id = 1', [v]).catch(() => {}); }
        return v;
      }
    } catch { /* tenta a proxima fonte */ }
  }
  if (pool) { const { rows: [s] } = await pool.query('SELECT cotacao_brl FROM video_saldo WHERE id = 1').catch(() => ({ rows: [] })); if (s?.cotacao_brl) return Number(s.cotacao_brl); }
  return 5.7;
}
const taxaEfetiva = async () => { const { rows: [s] } = await pool.query('SELECT fator_brl FROM video_saldo WHERE id = 1'); const c = await cotacaoUsdBrl(); const f = Number(s?.fator_brl) || 1; return { cotacao: c, fator: f, taxa: c * f }; };

const brl = (v) => `R$ ${Number(v).toFixed(2).replace('.', ',')}`;
const usd = (v) => `US$ ${Number(v).toFixed(2)}`;

export function custoDaGeracao(modelo, quantidade) {
  const p = PRECOS[modelo];
  if (!p) return null;
  return { custoUsd: Number(quantidade) * p.usd, unidade: p.unidade };
}

async function donosParaAvisar() {
  const { rows } = await pool.query('SELECT id FROM tenants WHERE super_admin = true AND ativo = true');
  return rows.map((r) => r.id);
}

async function avisarWhatsApp(texto) {
  for (const id of await donosParaAvisar()) {
    try {
      const { numeroAdmin } = await whatsappInstances.obterConfig(id);
      if (numeroAdmin) await enviarMensagemTexto(id, numeroAdmin, texto);
    } catch (err) {
      console.error('Erro avisando gasto dos videos:', err.message);
    }
  }
}

// registra UMA geracao (um clipe, uma musica, uma imagem, uma voz...). Prioridade do custo: custoUsd informado > usageMetadata do Google (exato por
// tokens) > tabela por unidade (segundos x preco). Converte para REAIS (cotacao x fator) e desconta do saldo em reais.
export async function registrarGeracao({ modelo, quantidade, custoUsd, usageMetadata, projeto, descricao, tenantId, modulo }) {
  await tabelasProntas;
  const nome = String(modelo || '').trim().slice(0, 60);
  if (!nome) throw new Error('modelo obrigatorio');
  const qtd = Number(quantidade) || 0;
  let calc = custoDaGeracao(nome, qtd);
  if (!calc && /^veo/i.test(nome)) { // Veo: preco por segundo informado pelo dono no painel
    const { rows: [v] } = await pool.query('SELECT veo_usd_segundo FROM video_saldo WHERE id = 1');
    if (v?.veo_usd_segundo !== null && v?.veo_usd_segundo !== undefined) calc = { custoUsd: qtd * Number(v.veo_usd_segundo), unidade: 'segundo' };
  }
  const porTokens = usageMetadata ? custoUsdDoUso(nome, usageMetadata) : null;
  const informado = custoUsd !== undefined && custoUsd !== null && custoUsd !== '' ? Number(custoUsd) : null;
  const custo = informado !== null ? informado : porTokens !== null ? porTokens : calc?.custoUsd;
  if (!Number.isFinite(custo) || custo < 0 || custo > 1e4) throw new Error(/^veo/i.test(nome) ? 'Veo sem preco: informe o preco por segundo do Veo no painel de saldo dos videos (ou mande custoUsd).' : `modelo "${nome}" sem preco cadastrado - informe custoUsd`);
  const { taxa } = await taxaEfetiva();
  const custoBrl = custo * taxa;
  await pool.query(
    `INSERT INTO video_uso (modelo, quantidade, unidade, custo_usd, custo_brl, projeto, descricao, tenant_id, modulo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [nome, qtd, calc?.unidade || '', custo, custoBrl, String(projeto || '').slice(0, 80), String(descricao || '').slice(0, 200) || null, Number(tenantId) || 0, String(modulo || '').slice(0, 40)],
  );
  const { rows: [s] } = await pool.query(
    'UPDATE video_saldo SET saldo_brl = saldo_brl - $1 WHERE id = 1 AND saldo_brl IS NOT NULL RETURNING saldo_brl, limite_alerta_brl, aviso_baixo_em',
    [custoBrl],
  );
  if (s && Number(s.saldo_brl) <= Number(s.limite_alerta_brl)) avisarSaldoBaixo(s).catch(() => {});
  return { ok: true, custoUsd: custo, custoBrl, saldoBrl: s ? Number(s.saldo_brl) : null };
}

// gasto de QUALQUER chamada ao Google feita pela propria Lumia (voz, transcricao, imagem, embedding): nunca derruba quem chamou
export function registrarUsoGemini(modelo, usageMetadata, { modulo = 'lumia', tenantId = 0, quantidade = 0, descricao = '' } = {}) {
  if (!pool || !usageMetadata) return;
  registrarGeracao({ modelo, quantidade, usageMetadata, projeto: '', descricao, tenantId, modulo }).catch((err) => console.error('Erro registrando gasto do Google:', err.message));
}

async function avisarSaldoBaixo(s) {
  const ultimo = s.aviso_baixo_em ? new Date(s.aviso_baixo_em).getTime() : 0;
  if (Date.now() - ultimo < INTERVALO_AVISO_MS) return;
  await pool.query('UPDATE video_saldo SET aviso_baixo_em = now() WHERE id = 1');
  await avisarWhatsApp(`⚠️ Saldo do Google (vídeos, voz e imagens) baixo: estimo ~${brl(Math.max(0, Number(s.saldo_brl)))} restantes (alerta abaixo de ${brl(s.limite_alerta_brl)}). Recarregue em aistudio.google.com/billing para não parar de gerar.`);
}

// resumo de um lote (ex.: as 10 cenas de um video) - manda no WhatsApp quanto o projeto gastou e o saldo
export async function avisarResumoProjeto({ projeto }) {
  await tabelasProntas;
  const nome = String(projeto || '').slice(0, 80);
  const { rows: [p] } = await pool.query(
    `SELECT COUNT(*)::int AS geracoes, COALESCE(SUM(custo_brl),0) AS total,
            COALESCE(SUM(custo_brl) FILTER (WHERE em >= now() - interval '2 hours'),0) AS agora
     FROM video_uso WHERE projeto = $1`, [nome]);
  const { rows: [s] } = await pool.query('SELECT saldo_brl FROM video_saldo WHERE id = 1');
  const { rows: [m] } = await pool.query(`SELECT COALESCE(SUM(custo_brl),0) AS mes FROM video_uso WHERE em >= date_trunc('month', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'`);
  const saldoTxt = s?.saldo_brl === null || s?.saldo_brl === undefined ? 'saldo não informado no app' : `saldo estimado: ~${brl(Math.max(0, Number(s.saldo_brl)))}`;
  await avisarWhatsApp(`🎬 Gasto com vídeos (Google)\nProjeto: ${nome || 'sem nome'}\nEste lote: ${brl(p.agora)} · total do projeto: ${brl(p.total)} (${p.geracoes} geração(ões))\nGasto no mês: ${brl(m.mes)} · ${saldoTxt}`);
  return { ok: true };
}

export async function obterSituacao() {
  if (!pool) return { configurado: false };
  await tabelasProntas;
  const { rows: [s] } = await pool.query('SELECT saldo_brl, informado_em, limite_alerta_brl, veo_usd_segundo, fator_brl FROM video_saldo WHERE id = 1');
  const cotacao = await cotacaoUsdBrl();
  const tz = "date_trunc('day', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'";
  const mesIni = "date_trunc('month', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'";
  const { rows: [u] } = await pool.query(`
    SELECT COALESCE(SUM(custo_brl) FILTER (WHERE em >= ${tz}), 0) AS hoje,
           COALESCE(SUM(custo_brl) FILTER (WHERE em >= ${mesIni}), 0) AS mes,
           COALESCE(SUM(custo_brl) FILTER (WHERE em >= now() - interval '7 days'), 0) AS sete_dias,
           COALESCE(SUM(custo_brl), 0) AS total,
           COUNT(*) FILTER (WHERE em >= ${mesIni})::int AS geracoes_mes, MIN(em) AS primeiro
    FROM video_uso`);
  const { rows: porProjeto } = await pool.query(`
    SELECT COALESCE(NULLIF(projeto, ''), CASE WHEN modulo <> '' THEN 'Lumia · ' || modulo ELSE 'Sem projeto' END) AS projeto, SUM(custo_brl) AS custo, COUNT(*)::int AS geracoes, MAX(em) AS ultimo
    FROM video_uso WHERE em >= now() - interval '60 days' GROUP BY 1 ORDER BY ultimo DESC LIMIT 10`);
  const { rows: ultimos } = await pool.query(`SELECT em, modelo, quantidade, unidade, custo_usd, custo_brl, projeto, descricao, modulo FROM video_uso ORDER BY id DESC LIMIT 10`);
  const { rows: ajustes } = await pool.query(`SELECT id, em, tipo, valor_usd, valor_brl, descricao, saldo_estimado_antes_brl, saldo_informado_brl FROM video_saldo_ajustes ORDER BY id DESC LIMIT 8`);
  const configurado = s.saldo_brl !== null;
  const saldo = configurado ? Number(s.saldo_brl) : null;
  const limite = Number(s.limite_alerta_brl);
  const diasHist = u.primeiro ? Math.min(7, Math.max(1, (Date.now() - new Date(u.primeiro).getTime()) / 86400000)) : 0;
  const mediaDia = diasHist ? Number(u.sete_dias) / diasHist : 0;
  const diasRestantes = configurado && mediaDia > 0 ? Math.max(0, saldo) / mediaDia : null;
  let nivel = 'sem-config';
  if (configurado) nivel = saldo <= 0 ? 'zerado' : saldo <= limite ? 'baixo' : 'ok';
  const conf = ajustes.find((a) => a.tipo === 'conferencia' && a.saldo_informado_brl !== null);
  return {
    configurado, nivel, moeda: 'BRL',
    saldoBrl: saldo === null ? null : Math.max(0, saldo),
    limiteAlertaBrl: limite,
    cotacao, fatorBrl: Number(s.fator_brl) || 1, taxaEfetiva: cotacao * (Number(s.fator_brl) || 1),
    veoUsdSegundo: s.veo_usd_segundo === null || s.veo_usd_segundo === undefined ? null : Number(s.veo_usd_segundo),
    informadoEm: s.informado_em,
    gastoHojeBrl: Number(u.hoje), gastoMesBrl: Number(u.mes), gasto7diasBrl: Number(u.sete_dias), gastoTotalBrl: Number(u.total), geracoesMes: u.geracoes_mes,
    mediaDiariaBrl: mediaDia, diasRestantes,
    previsao: { esgotaEm: diasRestantes !== null ? new Date(Date.now() + diasRestantes * 86400000).toISOString() : null },
    ultimaConferencia: conf ? { em: conf.em, estimadoBrl: Number(conf.saldo_estimado_antes_brl), realBrl: Number(conf.saldo_informado_brl), diferencaBrl: Number(conf.valor_brl) } : null,
    porProjeto: porProjeto.map((r) => ({ projeto: r.projeto, custoBrl: Number(r.custo), geracoes: r.geracoes })),
    ultimas: ultimos.map((r) => ({ em: r.em, modelo: r.modelo, quantidade: Number(r.quantidade), unidade: r.unidade, custoUsd: Number(r.custo_usd), custoBrl: Number(r.custo_brl), projeto: r.projeto, descricao: r.descricao, modulo: r.modulo })),
    ajustes: ajustes.map((a) => ({ id: a.id, em: a.em, tipo: a.tipo, valorBrl: a.valor_brl === null ? null : Number(a.valor_brl), descricao: a.descricao })),
  };
}

// saldoBrl = o que o Google mostra em Faturamento > "Saldo de credito" (em reais). Cada conferencia guarda a diferenca entre o que o app achava e o real.
export async function definirSaldo({ saldoBrl, limiteAlertaBrl, veoUsdSegundo, fatorBrl }) {
  await tabelasProntas;
  if (saldoBrl !== undefined && saldoBrl !== null) {
    const { rows: [antes] } = await pool.query('SELECT saldo_brl FROM video_saldo WHERE id = 1');
    if (antes?.saldo_brl !== null && antes?.saldo_brl !== undefined) {
      const estimado = Number(antes.saldo_brl);
      await pool.query(
        `INSERT INTO video_saldo_ajustes (tipo, valor_usd, valor_brl, descricao, saldo_estimado_antes_brl, saldo_informado_brl) VALUES ('conferencia', 0, $1, $2, $3, $4)`,
        [estimado - saldoBrl, 'Saldo conferido no faturamento do Google', estimado, saldoBrl],
      );
    }
    await pool.query('UPDATE video_saldo SET saldo_brl = $1, informado_em = now(), aviso_baixo_em = NULL WHERE id = 1', [saldoBrl]);
  }
  if (limiteAlertaBrl !== undefined && limiteAlertaBrl !== null) await pool.query('UPDATE video_saldo SET limite_alerta_brl = $1 WHERE id = 1', [limiteAlertaBrl]);
  if (veoUsdSegundo !== undefined && veoUsdSegundo !== null) await pool.query('UPDATE video_saldo SET veo_usd_segundo = $1 WHERE id = 1', [veoUsdSegundo]);
  if (fatorBrl !== undefined && fatorBrl !== null) await pool.query('UPDATE video_saldo SET fator_brl = $1 WHERE id = 1', [Math.min(2, Math.max(0.5, fatorBrl))]);
  return obterSituacao();
}

export async function registrarRecarga({ valorBrl }) {
  await tabelasProntas;
  const valor = Number(valorBrl);
  if (!Number.isFinite(valor) || valor <= 0 || valor > 1e5) throw new Error('Informe o valor da recarga em reais (maior que zero).');
  await pool.query('UPDATE video_saldo SET saldo_brl = COALESCE(saldo_brl, 0) + $1, aviso_baixo_em = NULL WHERE id = 1', [valor]);
  await pool.query(`INSERT INTO video_saldo_ajustes (tipo, valor_usd, valor_brl, descricao) VALUES ('recarga', 0, $1, 'Recarga de créditos no Google')`, [valor]);
  return obterSituacao();
}

// quem gera os videos fora do app (scripts no PC) manda cada geracao pra POST /api/saldo-videos/uso com
// o cabecalho x-uso-token (derivado do SESSION_SECRET - sem env nova)
export function tokenUso() {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET || 'dev').update('saldo-videos-uso').digest('hex');
}

export function tokenUsoValido(recebido) {
  const a = Buffer.from(String(recebido || ''));
  const b = Buffer.from(tokenUso());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
