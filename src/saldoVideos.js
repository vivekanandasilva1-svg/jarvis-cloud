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

// US$ por unidade. Fonte: aistudio.google.com/docs/pricing (conferido em 2026-12-20, plano pago Standard).
// Veo (veo-3.x etc.) NAO esta na tabela oficial atual do Google: o preco por segundo e informado no painel (video_saldo.veo_usd_segundo).
// video: por segundo gerado (720p) | musica: por faixa | imagem: por imagem 1K.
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
  await pool.query('INSERT INTO video_saldo (id) VALUES (1) ON CONFLICT DO NOTHING');
})().catch((err) => console.error('Erro criando tabelas do saldo dos videos:', err.message)) : Promise.resolve();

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

// registra UMA geracao (um clipe, uma musica ou uma imagem). custoUsd opcional: se o modelo nao esta
// na tabela, quem chama informa o custo. Desconta do saldo e dispara o alerta de saldo baixo.
export async function registrarGeracao({ modelo, quantidade, custoUsd, projeto, descricao, tenantId }) {
  await tabelasProntas;
  const nome = String(modelo || '').trim().slice(0, 60);
  if (!nome) throw new Error('modelo obrigatorio');
  const qtd = Number(quantidade) || 0;
  let calc = custoDaGeracao(nome, qtd);
  if (!calc && /^veo/i.test(nome)) { // Veo: preco por segundo informado pelo dono no painel
    const { rows: [v] } = await pool.query('SELECT veo_usd_segundo FROM video_saldo WHERE id = 1');
    if (v?.veo_usd_segundo !== null && v?.veo_usd_segundo !== undefined) calc = { custoUsd: qtd * Number(v.veo_usd_segundo), unidade: 'segundo' };
  }
  const custo = custoUsd !== undefined && custoUsd !== null && custoUsd !== '' ? Number(custoUsd) : calc?.custoUsd;
  if (!Number.isFinite(custo) || custo < 0 || custo > 1e4) throw new Error(/^veo/i.test(nome) ? 'Veo sem preco: informe o preco por segundo do Veo no painel de saldo dos videos (ou mande custoUsd).' : `modelo "${nome}" sem preco cadastrado - informe custoUsd`);
  await pool.query(
    `INSERT INTO video_uso (modelo, quantidade, unidade, custo_usd, projeto, descricao, tenant_id) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [nome, qtd, calc?.unidade || '', custo, String(projeto || '').slice(0, 80), String(descricao || '').slice(0, 200) || null, Number(tenantId) || 0],
  );
  const { rows: [s] } = await pool.query(
    'UPDATE video_saldo SET saldo_usd = saldo_usd - $1 WHERE id = 1 AND saldo_usd IS NOT NULL RETURNING saldo_usd, limite_alerta_usd, aviso_baixo_em',
    [custo],
  );
  if (s && Number(s.saldo_usd) <= Number(s.limite_alerta_usd)) avisarSaldoBaixo(s).catch(() => {});
  return { ok: true, custoUsd: custo, saldoUsd: s ? Number(s.saldo_usd) : null };
}

async function avisarSaldoBaixo(s) {
  const ultimo = s.aviso_baixo_em ? new Date(s.aviso_baixo_em).getTime() : 0;
  if (Date.now() - ultimo < INTERVALO_AVISO_MS) return;
  await pool.query('UPDATE video_saldo SET aviso_baixo_em = now() WHERE id = 1');
  await avisarWhatsApp(`⚠️ Saldo dos vídeos baixo: estimo ~${usd(Math.max(0, Number(s.saldo_usd)))} restantes do que você separou para gerar vídeos no Google (alerta abaixo de ${usd(s.limite_alerta_usd)}). Se quiser continuar gerando, registre uma recarga no app (ícone "Vídeos" no topo).`);
}

// resumo de um lote (ex.: as 10 cenas de um video) - manda no WhatsApp quanto o projeto gastou e o saldo
export async function avisarResumoProjeto({ projeto }) {
  await tabelasProntas;
  const nome = String(projeto || '').slice(0, 80);
  const { rows: [p] } = await pool.query(
    `SELECT COUNT(*)::int AS geracoes, COALESCE(SUM(custo_usd),0) AS total,
            COALESCE(SUM(custo_usd) FILTER (WHERE em >= now() - interval '2 hours'),0) AS agora
     FROM video_uso WHERE projeto = $1`, [nome]);
  const { rows: [s] } = await pool.query('SELECT saldo_usd FROM video_saldo WHERE id = 1');
  const { rows: [m] } = await pool.query(`SELECT COALESCE(SUM(custo_usd),0) AS mes FROM video_uso WHERE em >= date_trunc('month', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'`);
  const saldoTxt = s?.saldo_usd === null || s?.saldo_usd === undefined ? 'saldo não informado no app' : `saldo estimado: ~${usd(Math.max(0, Number(s.saldo_usd)))}`;
  await avisarWhatsApp(`🎬 Gasto com vídeos (Google)\nProjeto: ${nome || 'sem nome'}\nEste lote: ${usd(p.agora)} · total do projeto: ${usd(p.total)} (${p.geracoes} geração(ões))\nGasto no mês: ${usd(m.mes)}\n${saldoTxt}`);
  return { ok: true };
}

export async function obterSituacao() {
  if (!pool) return { configurado: false };
  await tabelasProntas;
  const { rows: [s] } = await pool.query('SELECT saldo_usd, informado_em, limite_alerta_usd, veo_usd_segundo FROM video_saldo WHERE id = 1');
  const { rows: [u] } = await pool.query(`
    SELECT
      COALESCE(SUM(custo_usd) FILTER (WHERE em >= date_trunc('day', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'), 0) AS hoje,
      COALESCE(SUM(custo_usd) FILTER (WHERE em >= date_trunc('month', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio'), 0) AS mes,
      COALESCE(SUM(custo_usd), 0) AS total,
      COUNT(*) FILTER (WHERE em >= date_trunc('month', now() AT TIME ZONE 'America/Maceio') AT TIME ZONE 'America/Maceio')::int AS geracoes_mes
    FROM video_uso`);
  const { rows: porProjeto } = await pool.query(`
    SELECT COALESCE(NULLIF(projeto, ''), 'Sem projeto') AS projeto, SUM(custo_usd) AS custo, COUNT(*)::int AS geracoes, MAX(em) AS ultimo
    FROM video_uso WHERE em >= now() - interval '60 days'
    GROUP BY 1 ORDER BY ultimo DESC LIMIT 8`);
  const { rows: ultimos } = await pool.query(`SELECT em, modelo, quantidade, unidade, custo_usd, projeto, descricao FROM video_uso ORDER BY id DESC LIMIT 10`);
  const { rows: ajustes } = await pool.query(`SELECT id, em, tipo, valor_usd, descricao FROM video_saldo_ajustes ORDER BY id DESC LIMIT 8`);
  const configurado = s.saldo_usd !== null;
  const saldo = configurado ? Number(s.saldo_usd) : null;
  const limite = Number(s.limite_alerta_usd);
  let nivel = 'sem-config';
  if (configurado) nivel = saldo <= 0 ? 'zerado' : saldo <= limite ? 'baixo' : 'ok';
  return {
    configurado, nivel,
    saldoUsd: saldo === null ? null : Math.max(0, saldo),
    limiteAlertaUsd: limite,
    veoUsdSegundo: s.veo_usd_segundo === null || s.veo_usd_segundo === undefined ? null : Number(s.veo_usd_segundo),
    informadoEm: s.informado_em,
    gastoHojeUsd: Number(u.hoje),
    gastoMesUsd: Number(u.mes),
    gastoTotalUsd: Number(u.total),
    geracoesMes: u.geracoes_mes,
    porProjeto: porProjeto.map((r) => ({ projeto: r.projeto, custoUsd: Number(r.custo), geracoes: r.geracoes })),
    ultimas: ultimos.map((r) => ({ em: r.em, modelo: r.modelo, quantidade: Number(r.quantidade), unidade: r.unidade, custoUsd: Number(r.custo_usd), projeto: r.projeto, descricao: r.descricao })),
    ajustes: ajustes.map((a) => ({ id: a.id, em: a.em, tipo: a.tipo, valorUsd: Number(a.valor_usd), descricao: a.descricao })),
  };
}

export async function definirSaldo({ saldoUsd, limiteAlertaUsd, veoUsdSegundo }) {
  await tabelasProntas;
  if (saldoUsd !== undefined && saldoUsd !== null) {
    const { rows: [antes] } = await pool.query('SELECT saldo_usd FROM video_saldo WHERE id = 1');
    if (antes?.saldo_usd !== null && antes?.saldo_usd !== undefined) {
      const estimado = Number(antes.saldo_usd);
      await pool.query(
        `INSERT INTO video_saldo_ajustes (tipo, valor_usd, descricao, saldo_estimado_antes, saldo_informado) VALUES ('conferencia', $1, $2, $3, $4)`,
        [estimado - saldoUsd, 'Saldo conferido no faturamento do Google', estimado, saldoUsd],
      );
    }
    await pool.query('UPDATE video_saldo SET saldo_usd = $1, informado_em = now(), aviso_baixo_em = NULL WHERE id = 1', [saldoUsd]);
  }
  if (limiteAlertaUsd !== undefined && limiteAlertaUsd !== null) {
    await pool.query('UPDATE video_saldo SET limite_alerta_usd = $1 WHERE id = 1', [limiteAlertaUsd]);
  }
  if (veoUsdSegundo !== undefined && veoUsdSegundo !== null) {
    await pool.query('UPDATE video_saldo SET veo_usd_segundo = $1 WHERE id = 1', [veoUsdSegundo]);
  }
  return obterSituacao();
}

export async function registrarRecarga({ valorUsd }) {
  await tabelasProntas;
  const valor = Number(valorUsd);
  if (!Number.isFinite(valor) || valor <= 0 || valor > 1e5) throw new Error('Informe o valor em dolar (maior que zero).');
  await pool.query('UPDATE video_saldo SET saldo_usd = COALESCE(saldo_usd, 0) + $1, aviso_baixo_em = NULL WHERE id = 1', [valor]);
  await pool.query(`INSERT INTO video_saldo_ajustes (tipo, valor_usd, descricao) VALUES ('recarga', $1, 'Recarga / orçamento separado')`, [valor]);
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
