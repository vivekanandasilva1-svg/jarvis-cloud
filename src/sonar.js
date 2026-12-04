// Sonar - o "investigador digital" do escritorio (aba Minha Empresa). Pesquisa todo dia, na web publica, videos e posts de
// Instagram, Facebook e TikTok do NICHO escolhido, pensando no OBJETIVO escolhido (Reels, Stories, Feed, criativo de video ou
// de imagem para Meta Ads), e guarda os melhores achados com: link, por que funciona e como adaptar para o nicho.
//
// Fonte: busca na web da propria IA (ferramenta web_search da Anthropic). Ela acha paginas/videos publicos e tendencias, mas
// as plataformas nao entregam metricas de qualquer video - por isso as metricas so aparecem quando a pagina as mostra
// ("nao informado" nas demais). Todo link devolvido e conferido contra o que a busca realmente retornou (nada inventado)
// e so entram links de instagram.com, facebook.com/fb.watch e tiktok.com. A fonte e trocavel: garimparComIA() e o unico
// ponto que fala com a IA - um servico de coleta pago (com metricas reais) pode substituir a funcao sem mexer no resto.
// Tudo isolado por tenant. O Sonar nunca envia mensagem pra ninguem: so pesquisa e guarda.
import { pool } from './db.js';
import { anthropic } from './anthropicClient.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';

const FUSO = 'America/Maceio';
const MODELO = 'claude-sonnet-5-5';
const MAX_BUSCAS = 10;            // buscas na web por garimpo (custo previsivel)
const MAX_ACHADOS = 8;            // achados por garimpo
const INTERVALO_DIARIO_H = 22;    // garimpo automatico: 1x por dia
const INTERVALO_MANUAL_MIN = 10;  // "Garimpar agora": no minimo 10 min entre um e outro
const TRAVA_MIN = 15;             // garimpo travado ha mais que isso e considerado morto

export const OBJETIVOS = {
  reels: { nome: 'Reels', foco: 'ideias de Reels: videos verticais curtos (7 a 45 s) com gancho forte nos 3 primeiros segundos' },
  stories: { nome: 'Stories', foco: 'ideias de Stories: sequencias curtas, enquetes, caixas de pergunta, bastidores e prova social' },
  feed: { nome: 'Feed', foco: 'posts de Feed: carrosseis, imagens e videos que geram salvamentos, compartilhamentos e comentarios' },
  video_ads: { nome: 'Criativos de vídeo (Meta Ads)', foco: 'criativos de VIDEO para anuncios na Meta Ads: formatos que convertem (depoimento, UGC, explicacao rapida, bastidor, oferta clara)' },
  imagem_ads: { nome: 'Criativos de imagem (Meta Ads)', foco: 'criativos de IMAGEM para anuncios na Meta Ads: layouts, textos curtos e chamadas que convertem' },
};

let pronto = null;
async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sonar_config (
      tenant_id INT PRIMARY KEY REFERENCES tenants(id),
      nicho TEXT NOT NULL DEFAULT '',
      objetivo TEXT NOT NULL DEFAULT 'reels',
      ativo BOOLEAN NOT NULL DEFAULT false,
      ultima_execucao TIMESTAMPTZ,
      em_execucao_desde TIMESTAMPTZ,
      ultimo_erro TEXT,
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sonar_achados (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      nicho TEXT NOT NULL,
      objetivo TEXT NOT NULL,
      plataforma TEXT NOT NULL,
      titulo TEXT NOT NULL,
      url TEXT NOT NULL,
      autor TEXT,
      metricas TEXT,
      resumo TEXT,
      por_que_funciona TEXT,
      adaptacao TEXT,
      cuidado TEXT,
      nota INT,
      favorito BOOLEAN NOT NULL DEFAULT false,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (tenant_id, url)
    );
    CREATE INDEX IF NOT EXISTS sonar_achados_tenant_idx ON sonar_achados (tenant_id, criado_em DESC);
  `);
}
export const tabelasProntas = () => (pronto ||= garantirTabelas().catch((err) => { pronto = null; throw err; }));

const limpar = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export async function obterConfig(tenantId) {
  await tabelasProntas();
  const { rows: [r] } = await pool.query('SELECT * FROM sonar_config WHERE tenant_id = $1', [tenantId]);
  const emExec = !!r?.em_execucao_desde && Date.now() - new Date(r.em_execucao_desde).getTime() < TRAVA_MIN * 60000;
  return {
    nicho: r?.nicho || '', objetivo: r?.objetivo || 'reels', ativo: !!r?.ativo,
    ultimaExecucao: r?.ultima_execucao || null, emExecucao: emExec, ultimoErro: r?.ultimo_erro || null,
  };
}

export async function salvarConfig(tenantId, { nicho, objetivo, ativo = true }) {
  await tabelasProntas();
  const n = limpar(nicho, 200);
  if (n.length < 3) throw new Error('Escreva o nicho (ex: Odontologia, clínicas médicas, clínicas odontológicas).');
  if (!OBJETIVOS[objetivo]) throw new Error('Escolha um objetivo válido.');
  await pool.query(
    `INSERT INTO sonar_config (tenant_id, nicho, objetivo, ativo, atualizado_em) VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (tenant_id) DO UPDATE SET nicho = $2, objetivo = $3, ativo = $4, atualizado_em = now()`,
    [tenantId, n, objetivo, !!ativo],
  );
}

export async function listarAchados(tenantId, { limite = 40, soFavoritos = false } = {}) {
  await tabelasProntas();
  const { rows } = await pool.query(
    `SELECT id, nicho, objetivo, plataforma, titulo, url, autor, metricas, resumo, por_que_funciona, adaptacao, cuidado, nota, favorito, criado_em
       FROM sonar_achados WHERE tenant_id = $1 ${soFavoritos ? 'AND favorito' : ''} ORDER BY criado_em DESC, nota DESC NULLS LAST LIMIT $2`,
    [tenantId, Math.min(Number(limite) || 40, 100)],
  );
  return rows;
}

export async function favoritar(tenantId, id, valor) {
  await tabelasProntas();
  const r = await pool.query('UPDATE sonar_achados SET favorito = $3 WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId, !!valor]);
  if (!r.rowCount) throw new Error('Achado não encontrado.');
}

// resumo pro escritorio 3D (estado dos agentes)
export async function resumo(tenantId) {
  await tabelasProntas();
  const cfg = await obterConfig(tenantId);
  const { rows: [c] } = await pool.query(
    `SELECT count(*) FILTER (WHERE criado_em >= (date_trunc('day', now() AT TIME ZONE $2)) AT TIME ZONE $2)::int AS hoje,
            count(*)::int AS total, count(*) FILTER (WHERE favorito)::int AS favoritos
       FROM sonar_achados WHERE tenant_id = $1`,
    [tenantId, FUSO],
  );
  return { ...cfg, hoje: c.hoje, total: c.total, favoritos: c.favoritos };
}

export async function historico(tenantId) {
  await tabelasProntas();
  const { rows } = await pool.query(
    `SELECT to_char(criado_em AT TIME ZONE $2, 'YYYY-MM-DD') AS d, count(*) AS n FROM sonar_achados
      WHERE tenant_id = $1 AND criado_em > now() - interval '8 days' GROUP BY 1`,
    [tenantId, FUSO],
  );
  return rows;
}

// ---------------- URLs: so plataformas alvo e so o que a busca realmente retornou ----------------
const HOSTS = [
  [/(^|\.)instagram\.com$/i, 'instagram'],
  [/(^|\.)facebook\.com$/i, 'facebook'],
  [/(^|\.)fb\.watch$/i, 'facebook'],
  [/(^|\.)tiktok\.com$/i, 'tiktok'],
];
function plataformaDaUrl(u) {
  try { const h = new URL(u).hostname; return HOSTS.find(([re]) => re.test(h))?.[1] || null; } catch { return null; }
}
const normalizar = (u) => { try { const x = new URL(u); return `${x.hostname.replace(/^www\./, '')}${x.pathname}`.replace(/\/+$/, '').toLowerCase(); } catch { return ''; } };
function urlsDaResposta(content) {
  const achadas = new Set();
  const texto = JSON.stringify(content || []);
  for (const m of texto.matchAll(/https?:\\?\/\\?\/[^"\\\s)<>]+/g)) achadas.add(normalizar(m[0].replace(/\\\//g, '/')));
  achadas.delete('');
  return achadas;
}

function extrairJson(texto) {
  const t = String(texto || '');
  const cerca = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const bruto = cerca ? cerca[1] : t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
  return JSON.parse(bruto);
}

function montarPrompt({ nicho, objetivo }, jaTem) {
  const ob = OBJETIVOS[objetivo];
  return `Você é o Sonar, um investigador digital de conteúdo. Hoje é ${new Date().toLocaleDateString('pt-BR', { timeZone: FUSO })}.

MISSÃO: pesquisar na web pública, em Instagram, Facebook (inclui a Biblioteca de Anúncios da Meta) e TikTok, conteúdos recentes e de alto desempenho do nicho "${nicho}", no Brasil, pensando em ${ob.foco}.

COMO PESQUISAR: faça buscas variadas (hashtags, termos do nicho, "viral", "mais vistos", "tendência", nomes de formatos, páginas e perfis do nicho, anúncios ativos de concorrentes) e priorize o que tem sinais de engajamento alto, viralização ou alta conversão (muitas visualizações/curtidas/comentários/compartilhamentos, anúncio rodando há muito tempo, formato repetido por vários perfis).

REGRAS DURAS:
- Só inclua um conteúdo se você VIU o link dele nos resultados da busca. NUNCA invente link, perfil, número ou métrica. Se a métrica não aparece na página, escreva "não informado".
- Os links devem ser de instagram.com, facebook.com, fb.watch ou tiktok.com.
- Máximo de ${MAX_ACHADOS} achados, do mais promissor para o menos. Qualidade vale mais que quantidade; se achar poucos bons, devolva poucos.
- Não repita estes links já guardados: ${jaTem.length ? jaTem.slice(0, 40).join(' | ') : '(nenhum ainda)'}.
- Para saúde (odontologia, clínicas médicas), avise em "cuidado" quando o formato pode violar regras do CFO/CFM ou das políticas de saúde da Meta (antes e depois explícito, promessa de resultado, preço/oferta enganosa, uso de imagem de paciente sem autorização). Seja inspiração: nunca sugira copiar o conteúdo de outra pessoa; a adaptação deve ser original.

RESPONDA SOMENTE com um JSON válido (sem texto antes ou depois), neste formato:
{"achados":[{"plataforma":"instagram|facebook|tiktok","titulo":"nome curto do conteúdo","url":"link exato visto na busca","autor":"perfil ou página","metricas":"ex: 1,2 mi views · 45 mil curtidas, ou não informado","resumo":"o que acontece no vídeo/post em 1-2 frases","por_que_funciona":"gancho, formato, emoção, prova, chamada para ação","adaptacao":"como adaptar para ${nicho} para ${ob.nome}: gancho de abertura, roteiro curto em passos e chamada final","cuidado":"alerta de regras/políticas ou vazio","nota":0-100}]}`;
}

// UNICO ponto que fala com a IA / fonte de dados (trocavel por um servico de coleta pago)
async function garimparComIA(tenantId, cfg, jaTem) {
  const tools = [{ type: 'web_search_20260209', name: 'web_search', max_uses: MAX_BUSCAS, user_location: { type: 'approximate', country: 'BR', timezone: FUSO } }];
  const messages = [{ role: 'user', content: montarPrompt(cfg, jaTem) }];
  const urlsVistas = new Set();
  let resposta;
  for (let rodada = 0; rodada < 5; rodada++) {
    resposta = await anthropic.messages.create({
      model: MODELO, max_tokens: 12000, tools, messages, output_config: { effort: 'medium' }, _uso: { tenantId, modulo: 'sonar' },
    });
    for (const u of urlsDaResposta(resposta.content)) urlsVistas.add(u);
    if (resposta.stop_reason !== 'pause_turn') break; // pause_turn: a busca na web ainda nao terminou - continua de onde parou
    messages.push({ role: 'assistant', content: resposta.content });
  }
  const texto = (resposta.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  let dados;
  try { dados = extrairJson(texto); } catch {
    // uma tentativa de reformatar so o JSON
    messages.push({ role: 'assistant', content: resposta.content });
    messages.push({ role: 'user', content: 'Responda agora SOMENTE com o JSON válido pedido, sem nenhum outro texto.' });
    const r2 = await anthropic.messages.create({ model: MODELO, max_tokens: 8000, messages, output_config: { effort: 'low' }, _uso: { tenantId, modulo: 'sonar' } });
    dados = extrairJson((r2.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n'));
  }
  return { achados: Array.isArray(dados?.achados) ? dados.achados : [], urlsVistas };
}

const emAndamento = new Map(); // tenant -> promessa

// regras de quando da pra garimpar (usada pela rota, pra responder o erro na hora, e pelo proprio garimpar)
export function validarGarimpo(cfg, tenantId, manual) {
  if (!cfg.nicho) throw new Error('Defina o nicho e o objetivo do Sonar primeiro.');
  if (cfg.emExecucao || emAndamento.has(tenantId)) throw new Error('O Sonar já está garimpando agora.');
  if (manual && cfg.ultimaExecucao && Date.now() - new Date(cfg.ultimaExecucao).getTime() < INTERVALO_MANUAL_MIN * 60000) {
    throw new Error(`O último garimpo foi há pouco. Aguarde ${INTERVALO_MANUAL_MIN} minutos entre um e outro.`);
  }
}

export async function garimpar(tenantId, { manual = false } = {}) {
  await tabelasProntas();
  const cfg = await obterConfig(tenantId);
  validarGarimpo(cfg, tenantId, manual);
  // trava atomica (outra instancia/rodada nao pega o mesmo tenant)
  const { rowCount } = await pool.query(
    `UPDATE sonar_config SET em_execucao_desde = now() WHERE tenant_id = $1 AND (em_execucao_desde IS NULL OR em_execucao_desde < now() - ($2 || ' minutes')::interval)`,
    [tenantId, String(TRAVA_MIN)],
  );
  if (!rowCount) throw new Error('O Sonar já está garimpando agora.');
  const tarefa = (async () => {
    try {
      const { rows: tem } = await pool.query('SELECT url FROM sonar_achados WHERE tenant_id = $1 ORDER BY criado_em DESC LIMIT 60', [tenantId]);
      const { achados, urlsVistas } = await garimparComIA(tenantId, cfg, tem.map((r) => r.url));
      let novos = 0; let descartados = 0;
      for (const a of achados.slice(0, MAX_ACHADOS)) {
        const url = limpar(a?.url, 600);
        const plat = plataformaDaUrl(url);
        if (!plat || !urlsVistas.has(normalizar(url)) || !limpar(a?.titulo, 200)) { descartados++; continue; } // link inventado ou fora das 3 plataformas
        const nota = Math.max(0, Math.min(100, Math.round(Number(a?.nota) || 0)));
        const r = await pool.query(
          `INSERT INTO sonar_achados (tenant_id, nicho, objetivo, plataforma, titulo, url, autor, metricas, resumo, por_que_funciona, adaptacao, cuidado, nota)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (tenant_id, url) DO NOTHING`,
          [tenantId, cfg.nicho, cfg.objetivo, plat, limpar(a.titulo, 200), url, limpar(a.autor, 120) || null, limpar(a.metricas, 160) || 'não informado',
            limpar(a.resumo, 500) || null, limpar(a.por_que_funciona, 700) || null, limpar(a.adaptacao, 1200) || null, limpar(a.cuidado, 300) || null, nota],
        );
        novos += r.rowCount || 0;
      }
      await pool.query(`UPDATE sonar_config SET ultima_execucao = now(), em_execucao_desde = NULL, ultimo_erro = $2 WHERE tenant_id = $1`,
        [tenantId, novos === 0 ? (descartados ? 'O último garimpo não achou links confiáveis. Tente outro nicho ou termo.' : 'O último garimpo não trouxe novidades.') : null]);
      return { novos, descartados };
    } catch (err) {
      await pool.query(`UPDATE sonar_config SET em_execucao_desde = NULL, ultimo_erro = $2 WHERE tenant_id = $1`, [tenantId, limpar(err.message, 300)]).catch(() => {});
      console.error(`[sonar] erro no garimpo (tenant ${tenantId}):`, err.message);
      throw err;
    } finally {
      emAndamento.delete(tenantId);
    }
  })();
  emAndamento.set(tenantId, tarefa);
  return tarefa;
}

// dispara em segundo plano (a rota responde na hora; a tela acompanha pelo estado)
export function garimparEmSegundoPlano(tenantId, opcoes) {
  return garimpar(tenantId, opcoes).catch(() => {});
}

// garimpo automatico: 1x por dia por cliente com Sonar ligado, de manha em diante (nunca de madrugada)
export function iniciarSonar() {
  const rodar = async () => {
    try {
      await tabelasProntas();
      const hora = Number(new Date().toLocaleString('en-GB', { timeZone: FUSO, hour: '2-digit', hour12: false }));
      if (hora < 7 || hora >= 21) return;
      const { rows } = await pool.query(
        `SELECT c.tenant_id FROM sonar_config c JOIN tenants t ON t.id = c.tenant_id
          WHERE c.ativo AND c.nicho <> '' AND (t.ativo OR t.super_admin)
            AND (c.ultima_execucao IS NULL OR c.ultima_execucao < now() - ($1 || ' hours')::interval)
            AND (c.em_execucao_desde IS NULL OR c.em_execucao_desde < now() - ($2 || ' minutes')::interval)
          ORDER BY c.ultima_execucao NULLS FIRST LIMIT 5`,
        [String(INTERVALO_DIARIO_H), String(TRAVA_MIN)],
      );
      for (const { tenant_id: t } of rows) await garimpar(t).catch((err) => console.error(`[sonar] tenant ${t}:`, err.message));
    } catch (err) { console.error('[sonar] varredura diaria:', err.message); }
  };
  setTimeout(rodar, 4 * 60 * 1000).unref();
  setInterval(rodar, 20 * 60 * 1000).unref();
}
