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
const TRAVA_RODADA_MIN = 15;      // o garimpo renova a trava a cada rodada (nao morre numa investigacao longa)
export const REDES = {
  instagram: { nome: 'Instagram', dominio: 'instagram.com' },
  facebook: { nome: 'Facebook', dominio: 'facebook.com' },
  tiktok: { nome: 'TikTok', dominio: 'tiktok.com' },
};
// quanto o Sonar investiga: cada rodada e uma LINHA DE INVESTIGACAO diferente (busca na web + coleta dos videos); no fim ele ranqueia tudo e fica so com os melhores
export const PROFUNDIDADES = {
  rapido: { nome: 'Rápido', rodadas: 1, max: 8, tempo: '~30 segundos', custo: 'US$ 0,10' },
  investigacao: { nome: 'Investigação', rodadas: 6, max: 12, tempo: '~1,5 minuto', custo: 'US$ 0,30' },
  detetive: { nome: 'Detetive', rodadas: 12, max: 20, tempo: '~3 a 4 minutos', custo: 'US$ 0,60' },
};
// quando o Sonar investiga sozinho: 1x por dia (de manha) ou em PLANTAO (de 3 em 3 horas, das 7h as 20h), acumulando os melhores achados
export const FREQUENCIAS = { diaria: { nome: 'Uma vez por dia (de manhã)', horas: 22 }, plantao: { nome: 'Plantão: de 3 em 3 horas, o dia todo', horas: 3 } };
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
    ALTER TABLE sonar_config ADD COLUMN IF NOT EXISTS redes TEXT NOT NULL DEFAULT 'instagram,facebook,tiktok';
    ALTER TABLE sonar_config ADD COLUMN IF NOT EXISTS pedido TEXT NOT NULL DEFAULT '';
    ALTER TABLE sonar_config ADD COLUMN IF NOT EXISTS profundidade TEXT NOT NULL DEFAULT 'investigacao';
    ALTER TABLE sonar_config ADD COLUMN IF NOT EXISTS progresso JSONB;
    ALTER TABLE sonar_config ADD COLUMN IF NOT EXISTS frequencia TEXT NOT NULL DEFAULT 'diaria';
    ALTER TABLE sonar_achados ADD COLUMN IF NOT EXISTS roteiro TEXT;
    ALTER TABLE sonar_achados ADD COLUMN IF NOT EXISTS roteiro_em TIMESTAMPTZ;
  `);
}
export const tabelasProntas = () => (pronto ||= garantirTabelas().catch((err) => { pronto = null; throw err; }));

const limpar = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export async function obterConfig(tenantId) {
  await tabelasProntas();
  const { rows: [r] } = await pool.query('SELECT * FROM sonar_config WHERE tenant_id = $1', [tenantId]);
  const emExec = !!r?.em_execucao_desde && Date.now() - new Date(r.em_execucao_desde).getTime() < TRAVA_MIN * 60000;
  const redes = String(r?.redes || 'instagram,facebook,tiktok').split(',').filter((x) => REDES[x]);
  return {
    nicho: r?.nicho || '', objetivo: r?.objetivo || 'reels', ativo: !!r?.ativo,
    redes: redes.length ? redes : Object.keys(REDES), pedido: r?.pedido || '',
    profundidade: PROFUNDIDADES[r?.profundidade] ? r.profundidade : 'investigacao',
    frequencia: FREQUENCIAS[r?.frequencia] ? r.frequencia : 'diaria',
    progresso: emExec ? r?.progresso || null : null,
    ultimaExecucao: r?.ultima_execucao || null, emExecucao: emExec, ultimoErro: r?.ultimo_erro || null,
  };
}

export async function salvarConfig(tenantId, { nicho, objetivo, redes, pedido, profundidade, frequencia, ativo = true }) {
  await tabelasProntas();
  const n = limpar(nicho, 200);
  if (n.length < 3) throw new Error('Escreva o nicho (ex: Odontologia, clínicas médicas, clínicas odontológicas).');
  if (!OBJETIVOS[objetivo]) throw new Error('Escolha um objetivo válido.');
  const rs = (Array.isArray(redes) ? redes : Object.keys(REDES)).filter((x) => REDES[x]);
  if (!rs.length) throw new Error('Escolha pelo menos uma rede social para o Sonar investigar.');
  const prof = PROFUNDIDADES[profundidade] ? profundidade : 'investigacao';
  const freq = FREQUENCIAS[frequencia] ? frequencia : 'diaria';
  await pool.query(
    `INSERT INTO sonar_config (tenant_id, nicho, objetivo, redes, pedido, profundidade, frequencia, ativo, atualizado_em) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
     ON CONFLICT (tenant_id) DO UPDATE SET nicho = $2, objetivo = $3, redes = $4, pedido = $5, profundidade = $6, frequencia = $7, ativo = $8, atualizado_em = now()`,
    [tenantId, n, objetivo, [...new Set(rs)].join(','), limpar(pedido, 300), prof, freq, !!ativo],
  );
}

export async function listarAchados(tenantId, { limite = 40, soFavoritos = false } = {}) {
  await tabelasProntas();
  const { rows } = await pool.query(
    `SELECT id, nicho, objetivo, plataforma, titulo, url, autor, metricas, resumo, por_que_funciona, adaptacao, cuidado, nota, favorito, criado_em, (roteiro IS NOT NULL) AS tem_roteiro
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
  const p = cfg.progresso;
  const fala = !cfg.emExecucao ? null
    : p?.fase === 'analise' ? `Analisando os ${p.candidatos || ''} vídeos que encontrei…`
    : p?.angulo ? `Investigando: ${String(p.angulo).slice(0, 70)}` : 'Começando a investigação…';
  return { ...cfg, hoje: c.hoje, total: c.total, favoritos: c.favoritos, fala };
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
// o link tem que ser de um conteudo especifico (video/reel/post), nao de perfil, hashtag, busca ou blog
export function ehLinkDeConteudo(url, plataforma, objetivo) {
  let u;
  try { u = new URL(url); } catch { return false; }
  const p = u.pathname;
  const somenteVideo = ['reels', 'stories', 'video_ads'].includes(objetivo);
  if (plataforma === 'tiktok') return /\/video\/\d+/.test(p) || /^\/t\/\w+/.test(p) || /^(vm|vt)\./.test(u.hostname);
  if (plataforma === 'instagram') return somenteVideo ? /\/(reel|reels|tv)\/[\w-]+/i.test(p) : /\/(reel|reels|tv|p)\/[\w-]+/i.test(p);
  if (plataforma === 'facebook') return u.hostname === 'fb.watch' || /\/(reel|reels|videos|watch|share\/(v|r))\b/i.test(p) || /\/ads\/library/i.test(p) || u.searchParams.has('v');
  return false;
}
const normalizar = (u) => { try { const x = new URL(u); return `${x.hostname.replace(/^www\./, '')}${x.pathname}`.replace(/\/+$/, '').toLowerCase(); } catch { return ''; } };
function urlsDaResposta(content) {
  const achadas = new Set();
  const texto = JSON.stringify(content || []);
  for (const m of texto.matchAll(/https?:\\?\/\\?\/[^"\\\s)<>]+/g)) achadas.add(normalizar(m[0].replace(/\\\//g, '/')));
  achadas.delete('');
  return achadas;
}

// objeto JSON balanceado a partir de uma chave de abertura (respeita aspas e escapes)
function objetoBalanceado(t, ini) {
  let nivel = 0; let aspas = false; let esc = false;
  for (let i = ini; i < t.length; i++) {
    const c = t[i];
    if (aspas) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') aspas = false; continue; }
    if (c === '"') aspas = true;
    else if (c === '{') nivel++;
    else if (c === '}') { nivel--; if (nivel === 0) return t.slice(ini, i + 1); }
  }
  return null;
}
export function extrairJson(texto) {
  const t = String(texto || '');
  const candidatos = [];
  for (const m of t.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) candidatos.push(m[1]);
  for (let i = t.indexOf('{"achados"'); i !== -1; i = t.indexOf('{"achados"', i + 1)) { const o = objetoBalanceado(t, i); if (o) candidatos.push(o); }
  const ini = t.indexOf('{'); const fim = t.lastIndexOf('}');
  if (ini !== -1 && fim > ini) candidatos.push(t.slice(ini, fim + 1));
  let melhor = null;
  for (const c of candidatos) {
    try { const d = JSON.parse(c); if (Array.isArray(d?.achados) && (!melhor || d.achados.length > melhor.achados.length)) melhor = d; } catch { /* tenta o proximo */ }
  }
  if (!melhor) throw new Error('resposta sem JSON de achados');
  return melhor;
}

// 1a etapa: so PESQUISAR (a IA usa a busca na web); quem junta os videos achados e o proprio app, direto dos resultados
const nomesRedes = (redes) => redes.map((r) => REDES[r].nome).join(', ');
function montarPromptBusca({ nicho, objetivo, redes, pedido }, angulo, buscas) {
  const ob = OBJETIVOS[objetivo];
  return `Você é o Sonar, um investigador digital de conteúdo. Hoje é ${new Date().toLocaleDateString('pt-BR', { timeZone: FUSO })}.

MISSÃO: encontrar, em ${nomesRedes(redes)}, VÍDEOS recentes e de alto desempenho do nicho "${nicho}", no Brasil, pensando em ${ob.foco}.${pedido ? `\nO QUE O DONO PEDIU (priorize isso acima de tudo): ${pedido}` : ''}${angulo ? `\nLINHA DE INVESTIGAÇÃO DESTA RODADA: ${angulo}` : ''}

Use TODAS as ${buscas} buscas, cada uma com um termo diferente e específico, variando a plataforma e o formato (ex.: "tiktok dentista implante", "reels clareamento dental viral"... adapte ao nicho${angulo ? ' e à linha de investigação' : ''}). Priorize o que tem sinais de engajamento alto, viralização ou alta conversão. Quando terminar de buscar, responda apenas "pronto" (não precisa escrever mais nada).`;
}

// 2a etapa: a IA so ANALISA os videos que a busca realmente retornou (o link vem da lista, nunca e inventado)
function montarPromptAnalise({ nicho, objetivo, redes, pedido }, candidatos, maximo) {
  const ob = OBJETIVOS[objetivo];
  const lista = candidatos.map((c, i) => `${i + 1}. [${c.plataforma}] ${c.titulo || '(sem título)'}`).join('\n');
  return `Você é o Sonar, um investigador digital de conteúdo. Abaixo estão os VÍDEOS que a investigação encontrou (plataforma e título/legenda) para o nicho "${nicho}", objetivo: ${ob.nome} (${ob.foco}). Redes pesquisadas: ${nomesRedes(redes)}.${pedido ? `\nO DONO PEDIU: ${pedido}` : ''}

${lista}

TAREFA: fique SÓ com os melhores${pedido ? ' e que atendem ao pedido do dono (descarte o que não combina com o pedido)' : ''}: no máximo ${maximo}, do mais ao menos promissor para o objetivo (mais virais, maior engajamento ou melhor potencial de conversão). Se houver poucos realmente bons, devolva poucos. Dê nota (0-100) rigorosa: só passe de 80 o que for excelente.

REGRAS:
- Descarte vídeos em outro idioma que não seja português do Brasil (ex.: espanhol).
- Use SOMENTE a lista acima: refira cada vídeo pelo número ("n"). Não invente links, perfis, números ou métricas. Você só conhece o título/legenda: baseie o resumo nisso e não afirme o que acontece no vídeo além do que o título permite. Métricas: só se aparecerem no título; senão escreva "não informado".
- Para saúde (odontologia, clínicas médicas), avise em "cuidado" quando o formato pode violar regras do CFO/CFM ou das políticas de saúde da Meta (antes e depois explícito, promessa de resultado, preço/oferta enganosa, imagem de paciente sem autorização). É inspiração: a adaptação deve ser original, nunca cópia.

RESPONDA SOMENTE com um JSON válido neste formato:
{"achados":[{"n":1,"autor":"perfil ou página (se aparecer no título/link)","metricas":"ou não informado","resumo":"do que o título indica, em 1-2 frases","por_que_funciona":"gancho, formato, emoção, prova, chamada para ação","adaptacao":"como adaptar para ${nicho} para ${ob.nome}: gancho de abertura, roteiro curto em passos e chamada final","cuidado":"alerta de regras/políticas ou vazio","nota":0-100}]}`;
}

// videos (link especifico + titulo) que a busca devolveu, ja filtrados pelas regras de link
function candidatosDaResposta(content, objetivo, jaTem, redes) {
  const out = new Map();
  const excluir = new Set((jaTem || []).map(normalizar));
  for (const b of content || []) {
    if (b?.type !== 'web_search_tool_result' || !Array.isArray(b.content)) continue;
    for (const x of b.content) {
      const url = x?.url;
      const plat = url ? plataformaDaUrl(url) : null;
      if (!plat || (redes && !redes.includes(plat)) || !ehLinkDeConteudo(url, plat, objetivo)) continue;
      const k = normalizar(url);
      if (!k || excluir.has(k) || out.has(k)) continue;
      out.set(k, { url, plataforma: plat, titulo: limpar(x.title, 220) });
    }
  }
  return [...out.values()];
}

const LINHAS_PADRAO = [
  'hashtags e termos virais do nicho', 'depoimentos e prova social', 'bastidores e processos do dia a dia', 'mitos e verdades e dúvidas comuns dos pacientes',
  'transformações e resultados (respeitando as regras da área)', 'anúncios ativos de concorrentes e de grandes clínicas', 'criadores e perfis com maior engajamento do nicho', 'tendências e formatos novos de vídeo',
];
const erroDeCredito = (err) => /credit balance/i.test(String(err?.message || ''));

// cada rodada da investigacao segue uma linha diferente (a IA propoe as linhas a partir do nicho, do objetivo e do pedido do dono)
async function linhasDeInvestigacao(tenantId, cfg, n) {
  if (n <= 1) return [''];
  try {
    const ob = OBJETIVOS[cfg.objetivo];
    const r = await anthropic.messages.create({
      model: MODELO, max_tokens: 1500, output_config: { effort: 'low' }, _uso: { tenantId, modulo: 'sonar' },
      messages: [{ role: 'user', content: `Você é o Sonar, investigador digital de conteúdo. Nicho: "${cfg.nicho}". Objetivo: ${ob.nome} (${ob.foco}). Redes: ${nomesRedes(cfg.redes)}.${cfg.pedido ? ` Pedido do dono: ${cfg.pedido}.` : ''}\nListe ${n} LINHAS DE INVESTIGAÇÃO bem diferentes entre si (cada uma é um ângulo de busca de vídeos que um detetive exploraria: formatos, temas, tipos de criador, anúncios de concorrentes, tendências...), curtas (até 12 palavras), todas coerentes com o pedido. Responda só com JSON: {"linhas":["...","..."]}` }],
    });
    const d = extrairJson((r.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').replace(/"linhas"/, '"achados"'));
    const linhas = (d.achados || []).map((x) => limpar(x, 140)).filter(Boolean).slice(0, n);
    if (linhas.length) return linhas.concat(LINHAS_PADRAO.filter((x) => !linhas.includes(x))).slice(0, n);
  } catch (err) { if (erroDeCredito(err)) throw err; }
  return LINHAS_PADRAO.slice(0, n);
}

// UNICO ponto que fala com a IA / fonte de dados (trocavel por um servico de coleta pago)
async function garimparComIA(tenantId, cfg, jaTem, onProgresso) {
  const prof = PROFUNDIDADES[cfg.profundidade] || PROFUNDIDADES.investigacao;
  const redes = cfg.redes?.length ? cfg.redes : Object.keys(REDES);
  const cfgR = { ...cfg, redes };
  const buscas = prof.rodadas === 1 ? 10 : 6;
  const tools = [{ type: 'web_search_20260209', name: 'web_search', max_uses: buscas, allowed_domains: redes.map((r) => REDES[r].dominio), user_location: { type: 'approximate', country: 'BR', timezone: FUSO } }];
  const linhas = await linhasDeInvestigacao(tenantId, cfgR, prof.rodadas);
  const candidatosMap = new Map();
  const urlsVistas = new Set();
  for (let i = 0; i < linhas.length; i++) {
    await onProgresso?.({ fase: 'busca', rodada: i + 1, total: linhas.length, angulo: linhas[i], candidatos: candidatosMap.size });
    try {
      const messages = [{ role: 'user', content: montarPromptBusca(cfgR, linhas[i], buscas) }];
      for (let passo = 0; passo < 4; passo++) {
        const r = await anthropic.messages.create({ model: MODELO, max_tokens: 6000, tools, messages, output_config: { effort: 'low' }, _uso: { tenantId, modulo: 'sonar' } });
        for (const u of urlsDaResposta(r.content)) urlsVistas.add(u);
        for (const c of candidatosDaResposta(r.content, cfg.objetivo, jaTem, redes)) candidatosMap.set(normalizar(c.url), c);
        if (r.stop_reason !== 'pause_turn') break; // pause_turn: a busca na web ainda nao terminou - continua de onde parou
        messages.push({ role: 'assistant', content: r.content });
      }
    } catch (err) {
      if (erroDeCredito(err)) throw err; // sem credito nao adianta seguir
      console.error(`[sonar] rodada ${i + 1} (tenant ${tenantId}):`, err.message);
    }
  }
  const candidatos = [...candidatosMap.values()].slice(0, 140);
  await onProgresso?.({ fase: 'analise', rodada: linhas.length, total: linhas.length, candidatos: candidatos.length });
  if (!candidatos.length) return { achados: [], urlsVistas, candidatos: 0 };
  const r2 = await anthropic.messages.create({
    model: MODELO, max_tokens: 12000, output_config: { effort: 'medium' }, _uso: { tenantId, modulo: 'sonar' },
    messages: [{ role: 'user', content: montarPromptAnalise(cfgR, candidatos, prof.max) }],
  });
  let dados;
  try { dados = extrairJson((r2.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n')); } catch { dados = { achados: [] }; }
  const achados = [];
  for (const a of Array.isArray(dados?.achados) ? dados.achados : []) {
    const c = candidatos[Number(a?.n) - 1];
    if (!c) continue; // numero fora da lista: ignora (nada inventado)
    achados.push({ ...a, plataforma: c.plataforma, url: c.url, titulo: c.titulo || a.titulo || `Vídeo de ${c.plataforma}` });
  }
  return { achados, urlsVistas, candidatos: candidatos.length };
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
      const prof = PROFUNDIDADES[cfg.profundidade] || PROFUNDIDADES.investigacao;
      // progresso ao vivo (a tela mostra) e "batimento": renova a trava a cada passo, pra uma investigacao longa nao ser dada como morta
      const onProgresso = (p) => pool.query('UPDATE sonar_config SET progresso = $2::jsonb, em_execucao_desde = now() WHERE tenant_id = $1', [tenantId, JSON.stringify(p)]).catch(() => {});
      const { achados, urlsVistas } = await garimparComIA(tenantId, cfg, tem.map((r) => r.url), onProgresso);
      let novos = 0; let descartados = 0;
      for (const a of achados.slice(0, prof.max)) {
        const url = limpar(a?.url, 600);
        const plat = plataformaDaUrl(url);
        if (!plat || !cfg.redes.includes(plat) || !ehLinkDeConteudo(url, plat, cfg.objetivo) || !urlsVistas.has(normalizar(url)) || !limpar(a?.titulo, 200)) { descartados++; continue; } // link inventado, fora das 3 plataformas ou que nao e um video/post especifico
        const nota = Math.max(0, Math.min(100, Math.round(Number(a?.nota) || 0)));
        const r = await pool.query(
          `INSERT INTO sonar_achados (tenant_id, nicho, objetivo, plataforma, titulo, url, autor, metricas, resumo, por_que_funciona, adaptacao, cuidado, nota)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (tenant_id, url) DO NOTHING`,
          [tenantId, cfg.nicho, cfg.objetivo, plat, limpar(a.titulo, 200), url, limpar(a.autor, 120) || null, limpar(a.metricas, 160) || 'não informado',
            limpar(a.resumo, 500) || null, limpar(a.por_que_funciona, 700) || null, limpar(a.adaptacao, 1200) || null, limpar(a.cuidado, 300) || null, nota],
        );
        novos += r.rowCount || 0;
      }
      await pool.query(`UPDATE sonar_config SET ultima_execucao = now(), em_execucao_desde = NULL, progresso = NULL, ultimo_erro = $2 WHERE tenant_id = $1`,
        [tenantId, novos === 0 ? (descartados ? 'O último garimpo não achou links confiáveis. Tente outro nicho ou termo.' : 'O último garimpo não trouxe novidades.') : null]);
      return { novos, descartados };
    } catch (err) {
      await pool.query(`UPDATE sonar_config SET em_execucao_desde = NULL, progresso = NULL, ultimo_erro = $2 WHERE tenant_id = $1`, [tenantId, limpar(err.message, 300)]).catch(() => {});
      console.error(`[sonar] erro no garimpo (tenant ${tenantId}):`, err.message);
      throw err;
    } finally {
      emAndamento.delete(tenantId);
    }
  })();
  emAndamento.set(tenantId, tarefa);
  return tarefa;
}

// ---------------- roteiro completo (sob demanda, so dos videos que o usuario escolhe) ----------------
const gerandoRoteiro = new Map();
export async function gerarRoteiro(tenantId, id) {
  await tabelasProntas();
  const { rows: [a] } = await pool.query('SELECT * FROM sonar_achados WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId]);
  if (!a) throw new Error('Achado não encontrado.');
  if (a.roteiro) return a.roteiro;
  const chave = `${tenantId}:${a.id}`;
  if (gerandoRoteiro.has(chave)) return gerandoRoteiro.get(chave);
  const tarefa = (async () => {
    const ob = OBJETIVOS[a.objetivo]?.nome || a.objetivo;
    const resposta = await anthropic.messages.create({
      model: MODELO, max_tokens: 6000, output_config: { effort: 'medium' }, _uso: { tenantId, modulo: 'sonar' },
      system: 'Você é roteirista de conteúdo para clínicas e consultórios de saúde no Brasil. Escreve roteiros prontos para gravar, originais, em português do Brasil, em texto simples (sem markdown, sem asteriscos), com seções em MAIÚSCULAS.',
      messages: [{ role: 'user', content: `Escreva o ROTEIRO COMPLETO de um vídeo original para o nicho "${a.nicho}", formato: ${ob}, INSPIRADO na estrutura do conteúdo abaixo (não copie o conteúdo, a fala nem a imagem de ninguém).

CONTEÚDO DE REFERÊNCIA
Plataforma: ${a.plataforma} | Título: ${a.titulo} | Autor: ${a.autor || '-'} | Métricas: ${a.metricas || '-'}
Link: ${a.url}
O que acontece: ${a.resumo || '-'}
Por que funciona: ${a.por_que_funciona || '-'}
Ideia de adaptação: ${a.adaptacao || '-'}
Cuidado: ${a.cuidado || '-'}

ENTREGUE, NESTA ORDEM:
TÍTULO DO VÍDEO
FORMATO E DURAÇÃO (segundos)
GANCHO (0 a 3 segundos): a fala e a imagem exatas
ROTEIRO CENA A CENA: para cada cena, o tempo, o que aparece (enquadramento/ação), a FALA/narração palavra por palavra e o TEXTO NA TELA
CHAMADA PARA AÇÃO (fala e texto final)
LEGENDA PARA POSTAR e HASHTAGS
O QUE PRECISA PARA GRAVAR (local, equipamento, pessoas, objetos, autorizações)
3 VARIAÇÕES DE GANCHO para testar
CUIDADOS (regras do CFO/CFM e políticas de saúde da Meta: sem promessa de resultado, sem antes e depois explícito, imagem de paciente só com autorização escrita)
No final, uma linha avisando que este é um roteiro ORIGINAL inspirado na estrutura do vídeo de referência, e não a transcrição dele.` }],
    });
    const texto = (resposta.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    if (!texto) throw new Error('A IA não devolveu o roteiro. Tente de novo.');
    await pool.query('UPDATE sonar_achados SET roteiro = $3, roteiro_em = now() WHERE id = $1 AND tenant_id = $2', [a.id, tenantId, texto]);
    return texto;
  })().finally(() => gerandoRoteiro.delete(chave));
  gerandoRoteiro.set(chave, tarefa);
  return tarefa;
}
export async function obterRoteiro(tenantId, id) {
  await tabelasProntas();
  const { rows: [a] } = await pool.query('SELECT titulo, roteiro FROM sonar_achados WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId]);
  if (!a?.roteiro) throw new Error('Esse vídeo ainda não tem roteiro.');
  return { titulo: a.titulo, roteiro: a.roteiro };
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
      if (hora < 7 || hora >= 21) return; // nunca de madrugada
      const { rows } = await pool.query(
        `SELECT c.tenant_id FROM sonar_config c JOIN tenants t ON t.id = c.tenant_id
          WHERE c.ativo AND c.nicho <> '' AND (t.ativo OR t.super_admin)
            AND (c.ultima_execucao IS NULL OR c.ultima_execucao < now() - ((CASE WHEN c.frequencia = 'plantao' THEN $1 ELSE $2 END) || ' hours')::interval)
            AND (c.frequencia <> 'plantao' OR $3::int < 20)
            AND (c.em_execucao_desde IS NULL OR c.em_execucao_desde < now() - ($4 || ' minutes')::interval)
          ORDER BY c.ultima_execucao NULLS FIRST LIMIT 5`,
        [String(FREQUENCIAS.plantao.horas), String(INTERVALO_DIARIO_H), hora, String(TRAVA_MIN)],
      );
      for (const { tenant_id: t } of rows) await garimpar(t).catch((err) => console.error(`[sonar] tenant ${t}:`, err.message));
    } catch (err) { console.error('[sonar] varredura:', err.message); }
  };
  setTimeout(rodar, 4 * 60 * 1000).unref();
  setInterval(rodar, 20 * 60 * 1000).unref();
}
