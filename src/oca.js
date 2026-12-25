// Porta de LEITURA do app "Oca Digital Lumia" (app separado: area exclusiva de cada clinica cliente).
// So o servidor do Oca chama aqui (chave propria OCA_API_KEY, nunca o login de um cliente). Tres consultas apenas:
//   relatorio  - metricas do mes das contas de anuncio da clinica
//   relatorio_dia - as mesmas metricas, so de HOJE, e tambem o valor gasto no dia
//   criativos  - os 10 melhores criativos ATIVOS (agrupados pela mesma midia), com a capa e as mesmas metricas
//   videos     - TODOS os videos ATIVOS (mesmo agrupamento), do melhor para o pior
//   gasto      - quanto ja foi gasto no mes e a media por dia
// Regras de seguranca (todas aplicadas AQUI, no servidor da Lumia, para nao depender do outro app):
//   - o token do Meta nunca sai da Lumia; so saem numeros ja filtrados
//   - so contas que pertencem ao tenant dono (OCA_TENANT_ID) - um id de conta alheio e recusado
//   - so as metricas liberadas pelo dono (METRICAS_PERMITIDAS); "valor gasto" so existe nas consultas "gasto" e "relatorio_dia"
//   - SO LEITURA: nada aqui cria, altera ou pausa campanha/anuncio
//   - a IA recebe so numeros (nunca nomes de anuncio, que vem do Meta e poderiam conter instrucoes) e escreve ate 3 frases
// Nenhum import pesado no topo: as dependencias reais (Meta, IA) so carregam na 1a chamada, e os testes injetam as deles.
import express from 'express';
import crypto from 'node:crypto';
import { rotasYumi } from './ocaYumi.js';

const MODELO = 'claude-sonnet-5-5';
const FUSO = 'America/Sao_Paulo';
const HOSTS_IMAGEM = /(^|\.)(fbcdn\.net|fbsbx\.com|facebook\.com|cdninstagram\.com)$/i;
const MAX_IMAGEM_BYTES = 1_500_000;
const CACHE_MS = 10 * 60 * 1000;

// as UNICAS metricas que o dono liberou para a clinica ver (relatorio e criativos)
export const METRICAS_PERMITIDAS = ['conversas', 'custoPorConversa', 'alcance', 'frequencia', 'cliques', 'video50', 'video75', 'video100', 'impressoes'];
const ADITIVAS = ['conversas', 'cliques', 'video50', 'video75', 'video100', 'impressoes'];
export const TIPOS = ['relatorio', 'relatorio_dia', 'criativos', 'videos', 'gasto'];

const so = (m) => Object.fromEntries(METRICAS_PERMITIDAS.map((k) => [k, m?.[k] ?? null]));
const arred = (v, c = 2) => (v === null || v === undefined || !Number.isFinite(v) ? null : Math.round(v * 10 ** c) / 10 ** c);

export const hojeSP = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: FUSO });
export function periodoDoMes(hoje = hojeSP()) {
  return { de: `${hoje.slice(0, 7)}-01`, ate: hoje, dias: Number(hoje.slice(8, 10)), rotulo: `Este mês (de 01/${hoje.slice(5, 7)} até hoje)` };
}

export function periodoDoDia(hoje = hojeSP()) {
  return { de: hoje, ate: hoje, dias: 1, rotulo: `Hoje (${hoje.slice(8, 10)}/${hoje.slice(5, 7)})` };
}

// ---------- calculo das consultas (puro: recebe as dependencias) ----------
async function lerContas(deps, tenantId, contas, per, nomes) {
  const lidas = []; const avisos = [];
  for (const id of contas) {
    try {
      const linhas = await deps.meta.getInsights(tenantId, { objectId: id, objectType: 'account', level: 'account', since: per.de, until: per.ate });
      lidas.push({ id, nome: nomes.get(id) || id, m: deps.normalizar(linhas[0]) });
    } catch (err) {
      console.error(`[oca] conta ${id}: ${err.message}`);
      avisos.push(`Não consegui ler a conta ${nomes.get(id) || id} agora.`);
    }
  }
  if (!lidas.length) throw new Error('Não consegui consultar o Meta agora. Tente de novo mais tarde.');
  return { lidas, avisos };
}

// comGasto = "Relatorio do dia": alem das metricas liberadas, mostra o valor gasto (o do mes tem botao proprio, "Valor Gasto")
async function montarRelatorio(tipo, comGasto, deps, tenantId, contas, per, nomes) {
  const { lidas, avisos } = await lerContas(deps, tenantId, contas, per, nomes);
  const total = {};
  if (lidas.length === 1) Object.assign(total, so(lidas[0].m));
  else {
    // varias contas: soma so o que e somavel. Alcance/frequencia de contas diferentes podem repetir a mesma pessoa -> ficam por conta.
    for (const k of ADITIVAS) total[k] = lidas.reduce((s, c) => s + (c.m[k] || 0), 0);
    const gasto = lidas.reduce((s, c) => s + (c.m.gasto || 0), 0);
    total.custoPorConversa = total.conversas > 0 ? gasto / total.conversas : null;
    total.alcance = null; total.frequencia = null;
  }
  total.custoPorConversa = arred(total.custoPorConversa); total.frequencia = arred(total.frequencia);
  const totalSaida = so(total);
  if (comGasto) totalSaida.gasto = arred(lidas.reduce((s, c) => s + (c.m.gasto || 0), 0));
  return {
    tipo, periodo: per, total: totalSaida, alcanceFrequenciaPorConta: lidas.length > 1,
    porConta: lidas.length > 1 ? lidas.map((c) => ({ nome: c.nome, ...so({ ...c.m, custoPorConversa: arred(c.m.custoPorConversa), frequencia: arred(c.m.frequencia) }), ...(comGasto ? { gasto: arred(c.m.gasto || 0) } : {}) })) : [],
    avisos,
  };
}
export const relatorio = (...a) => montarRelatorio('relatorio', false, ...a);
export const relatorioDia = (...a) => montarRelatorio('relatorio_dia', true, ...a);

export async function gasto(deps, tenantId, contas, per, nomes) {
  const { lidas, avisos } = await lerContas(deps, tenantId, contas, per, nomes);
  const total = lidas.reduce((s, c) => s + (c.m.gasto || 0), 0);
  return { tipo: 'gasto', periodo: per, gasto: arred(total), dias: per.dias, mediaPorDia: arred(total / per.dias), avisos };
}

// converte a capa do criativo em data URL (a URL do Meta expira e o app da clinica nao deve depender do CDN deles)
export async function baixarCapa(url, fetchImpl = fetch) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !HOSTS_IMAGEM.test(u.hostname)) return null;
    const res = await fetchImpl(u, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const tipo = String(res.headers.get('content-type') || '').split(';')[0];
    if (!/^image\/(jpeg|png|webp|gif)$/.test(tipo)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length || buf.length > MAX_IMAGEM_BYTES) return null;
    return `data:${tipo};base64,${buf.toString('base64')}`;
  } catch { return null; }
}

export const TOP_CRIATIVOS = 10;
export const MAX_VIDEOS = 60; // teto de seguranca do ranking de videos (cada um leva a capa dentro da resposta)

// faz as tarefas em pequenos lotes: dezenas de chamadas de uma vez estouram o limite do Meta e do CDN
async function emLotes(itens, tamanho, fn) {
  const out = [];
  for (let i = 0; i < itens.length; i += tamanho) out.push(...await Promise.all(itens.slice(i, i + tamanho).map(fn)));
  return out;
}

// tenta a capa de cada anuncio do criativo (a primeira que baixar vale); se todas falharem, mais uma volta na primeira (falha de rede passageira)
export async function obterCapa(urls, baixar) {
  for (const u of urls || []) { const c = await baixar(u); if (c) return c; }
  return urls?.length ? baixar(urls[0]) : null;
}

export async function criativos(deps, tenantId, contas, per, nomes, { soVideos = false, limite = TOP_CRIATIVOS } = {}) {
  const grupos = new Map(); const avisos = [];
  let leu = 0;
  for (const id of contas) {
    try {
      const [ativos, linhas] = await Promise.all([
        deps.meta.listarAnunciosAtivosDaConta(tenantId, id),
        deps.meta.getInsights(tenantId, { objectId: id, objectType: 'account', level: 'ad', since: per.de, until: per.ate, todasPaginas: true }),
      ]);
      leu++;
      const porAd = new Map(ativos.map((a) => [a.id, a]));
      for (const l of linhas) {
        const ad = porAd.get(l.ad_id);
        if (!ad) continue; // so criativo que esta RODANDO agora
        const cr = ad.creative || {};
        // mesmo criativo = mesmo post do Instagram (source_instagram_media_id), como o Gerenciador junta ("Usado em N anuncios").
        // video_id e id do criativo MUDAM a cada anuncio duplicado (o Meta reenvia o arquivo), entao so servem de reserva
        const videoId = cr.video_id || cr.object_story_spec?.video_data?.video_id || cr.asset_feed_spec?.videos?.[0]?.video_id || null;
        const imagemHash = cr.image_hash || cr.object_story_spec?.link_data?.image_hash || cr.asset_feed_spec?.images?.[0]?.hash || null;
        const chave = `${id}|${cr.source_instagram_media_id ? `ig:${cr.source_instagram_media_id}` : videoId ? `v:${videoId}` : imagemHash ? `i:${imagemHash}` : cr.id ? `c:${cr.id}` : `ad:${ad.id}`}`;
        const m = deps.normalizar(l);
        let g = grupos.get(chave);
        if (!g) { g = { conta: id, adIds: [], conjuntos: new Set(), campanhas: new Set(), nome: String(cr.name || ad.name || 'Criativo').slice(0, 80), capaUrls: [], tipo: 'imagem', anuncios: 0, gasto: 0, conversas: 0, alcance: 0, impressoes: 0, cliques: 0, video50: 0, video75: 0, video100: 0 }; grupos.set(chave, g); }
        g.anuncios++; g.adIds.push(ad.id);
        if (l.adset_id) g.conjuntos.add(l.adset_id);
        if (l.campaign_id) g.campanhas.add(l.campaign_id);
        if (videoId) g.tipo = 'video'; // basta um dos anuncios do grupo ter o video
        // cada anuncio duplicado tem a sua propria URL de capa (e as URLs do Meta falham de vez em quando): guarda todas para tentar uma por uma
        const capa = cr.thumbnail_url || cr.image_url; if (capa && g.capaUrls.length < 4 && !g.capaUrls.includes(capa)) g.capaUrls.push(capa);
        for (const k of ['gasto', 'conversas', 'alcance', 'impressoes', 'cliques', 'video50', 'video75', 'video100']) g[k] += m[k] || 0;
      }
    } catch (err) {
      console.error(`[oca] criativos da conta ${id}: ${err.message}`);
      avisos.push(`Não consegui ler os anúncios da conta ${nomes.get(id) || id} agora.`);
    }
  }
  if (!leu) throw new Error('Não consegui consultar o Meta agora. Tente de novo mais tarde.');
  const elegiveis = [...grupos.values()].filter((g) => g.impressoes > 0 && (!soVideos || g.tipo === 'video'));
  const ranking = elegiveis.map((g) => ({
    ...g, custoPorConversa: g.conversas > 0 ? g.gasto / g.conversas : null, frequencia: g.alcance > 0 ? g.impressoes / g.alcance : null,
  })).sort((a, b) => (b.conversas - a.conversas)
    || ((a.custoPorConversa ?? Infinity) - (b.custoPorConversa ?? Infinity))
    || (b.impressoes - a.impressoes)).slice(0, limite);
  if (soVideos && elegiveis.length > limite) avisos.push(`Há ${elegiveis.length} vídeos ativos: aparecem os ${limite} melhores.`);
  // criativo usado em varios anuncios: pede ao Meta o alcance SEM repeticao do conjunto (igual ao Gerenciador).
  // Se falhar, mantem a soma e marca como "somado".
  await emLotes(ranking.filter((g) => g.anuncios > 1), 4, async (g) => {
    try {
      const l = (await deps.meta.getInsights(tenantId, { objectId: g.conta, objectType: 'account', level: 'account', since: per.de, until: per.ate, adIds: g.adIds }))?.[0];
      const m = l ? deps.normalizar(l) : null;
      if (m && m.alcance > 0) { g.alcance = m.alcance; g.frequencia = m.impressoes > 0 ? m.impressoes / m.alcance : g.frequencia; g.alcanceExato = true; }
    } catch (err) { console.error(`[oca] alcance do criativo: ${err.message}`); }
  });
  // capas em paralelo (10 criativos em fila passariam de um minuto se o CDN do Meta estiver lento)
  const capas = await emLotes(ranking, 10, (g) => obterCapa(g.capaUrls, deps.baixarCapa || baixarCapa));
  const lista = [];
  for (let i = 0; i < ranking.length; i++) {
    const g = ranking[i];
    lista.push({
      posicao: i + 1, nome: g.nome, tipo: g.tipo, anuncios: g.anuncios, conjuntos: g.conjuntos.size, campanhas: g.campanhas.size,
      capa: capas[i],
      alcanceSomado: g.anuncios > 1 && !g.alcanceExato, // criativo usado em varios anuncios: o alcance e a soma (pode repetir pessoas)
      ...so({ ...g, custoPorConversa: arred(g.custoPorConversa), frequencia: arred(g.frequencia) }),
    });
  }
  return { tipo: soVideos ? 'videos' : 'criativos', periodo: per, criativos: lista, avisos };
}

// ---------- IA: analise MUITO breve (so numeros entram no prompt) ----------
const SISTEMA = `Você é o Sonar, o analista de anúncios (Meta Ads) de uma clínica odontológica. Fale em português do Brasil, com tom carinhoso e profissional, para o dono ou gestor da clínica, que não é técnico.
Escreva NO MÁXIMO 3 frases curtas (até 60 palavras no total), apenas DESCREVENDO o que está tendo melhor desempenho: qual criativo ou vídeo lidera (pela posição na lista) e em quais números ou, no relatório do período, quais números se destacam.
NUNCA recomende, sugira, oriente ou peça qualquer ação, não termine com conselho e não aponte o que está caro, fraco ou precisando melhorar: as decisões sobre as campanhas são somente do gestor de tráfego.
Use somente os números fornecidos. Nunca calcule nem cite o total investido ou gasto (não multiplique custo por conversa por conversas). Não invente causas, não prometa resultados, não cite outras clínicas e não use jargões como CPM ou ROAS. Sem markdown, listas ou emojis.`;

const n2 = (v) => (v === null || v === undefined ? 'sem dado' : String(v).replace('.', ','));
function descrever(r) {
  if (r.tipo === 'relatorio' || r.tipo === 'relatorio_dia') {
    const t = r.total;
    const dia = r.tipo === 'relatorio_dia' ? ` Dados parciais: o dia ainda não terminou.${t.gasto === undefined ? '' : ` Valor gasto hoje: R$ ${n2(t.gasto)}.`}` : '';
    return `Período: ${r.periodo.rotulo}.${dia} Conversas iniciadas: ${n2(t.conversas)}; custo por conversa: R$ ${n2(t.custoPorConversa)}; alcance: ${n2(t.alcance)}; frequência: ${n2(t.frequencia)}; cliques: ${n2(t.cliques)}; impressões: ${n2(t.impressoes)}; reproduções do vídeo 50%/75%/100%: ${n2(t.video50)}/${n2(t.video75)}/${n2(t.video100)}.`;
  }
  // no ranking de videos a IA olha so os primeiros: a lista inteira nao cabe num comentario de 3 frases
  const videos = r.tipo === 'videos';
  const lista = r.criativos.slice(0, 10); // a analise fala so de quem esta melhor
  return `Período: ${r.periodo.rotulo}. ${videos ? `Vídeos de melhor desempenho (de ${r.criativos.length} ativos), o melhor primeiro` : 'Os melhores criativos ativos, em ordem'}:\n${lista.map((c) => `${c.posicao}º (${c.tipo === 'video' ? 'vídeo' : 'imagem'}): conversas ${n2(c.conversas)}, custo por conversa R$ ${n2(c.custoPorConversa)}, alcance ${n2(c.alcance)}, frequência ${n2(c.frequencia)}, cliques ${n2(c.cliques)}, impressões ${n2(c.impressoes)}, vídeo 50/75/100%: ${n2(c.video50)}/${n2(c.video75)}/${n2(c.video100)}`).join('\n')}`;
}
// se passar do limite, corta no fim da ultima frase inteira (nunca no meio de uma palavra)
export function aparar(texto, max) {
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max);
  const fim = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  return fim > max / 3 ? corte.slice(0, fim + 1) : `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}
// regra do dono: a clinica recebe so a descricao; quem decide o que fazer na campanha e o gestor de trafego.
// Se mesmo assim vier uma frase com orientacao, ela e retirada antes de chegar na clinica
const ORIENTACAO = /(?<!\p{L})(sugir|sugest|suger|recomend|vale\b|oriente|orienta|considere|paus[ae]|priori[zt]|concentr|refaz|refaç|grave\b|gravar|troque|trocar|teste\b|testar|invista|investi|aumente|aumentar|reduza|reduzir|reforc|reforç|deve\b|devem|precisa|evite|evitar|mantenha|manter|continue|acompanh|aproveit|explor|ampli|escalar|escale|rever|revise|ajust)/iu;
export const semOrientacao = (texto) => texto.split(/(?<=[.!?])\s+/).filter((f) => !ORIENTACAO.test(f)).join(' ');
export async function analisar(deps, tenantId, resultado) {
  if (!deps.ia) return null;
  if (['criativos', 'videos'].includes(resultado.tipo) && !resultado.criativos.length) return null;
  try {
    const resp = await deps.ia.messages.create({
      // o Sonnet 5.5 pensa antes de responder por padrao e o pensamento conta no max_tokens: com 220 sobrava pouco ou nada para o texto.
      // Para tres frases, sem pensamento (between_tools) e com folga
      model: MODELO, max_tokens: 600, thinking: { type: 'between_tools' }, output_config: { effort: 'low' }, system: SISTEMA,
      messages: [{ role: 'user', content: descrever(resultado) }],
      _uso: { tenantId, modulo: 'oca' },
    });
    const texto = semOrientacao((resp?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(' ').replace(/[*_#`>]/g, '').replace(/\s+/g, ' ').trim());
    if (!texto) console.error(`[oca] analise da IA veio vazia (${resultado.tipo}, parada: ${resp?.stop_reason})`);
    return texto ? aparar(texto, 480) : null;
  } catch (err) {
    console.error(`[oca] analise da IA falhou: ${err.message}`);
    return null; // sem analise a consulta continua valendo
  }
}

// ---------- roteador ----------
export function criarRouter(deps, { chave = process.env.OCA_API_KEY, tenantId = Number(process.env.OCA_TENANT_ID || 1), agora = () => new Date() } = {}) {
  const r = express.Router();
  const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
  const hashChave = chave ? hash(chave) : null;
  const janela = []; // limite simples: 40 chamadas por minuto
  r.use('/api/oca', (req, res, next) => {
    if (!hashChave) return res.status(503).json({ erro: 'Integração com o Oca Digital Lumia desativada (sem OCA_API_KEY).' });
    const recebida = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!recebida || !crypto.timingSafeEqual(hash(recebida), hashChave)) return res.status(401).json({ erro: 'Chave inválida.' });
    const t = Date.now();
    while (janela.length && t - janela[0] > 60000) janela.shift();
    if (janela.length >= 40) return res.status(429).json({ erro: 'Muitas consultas. Tente em instantes.' });
    janela.push(t);
    next();
  });

  let cacheContas = { em: 0, mapa: null };
  async function contasDoTenant() {
    if (cacheContas.mapa && Date.now() - cacheContas.em < 5 * 60 * 1000) return cacheContas.mapa;
    const lista = await deps.meta.listAdAccounts(tenantId);
    cacheContas = { em: Date.now(), mapa: new Map(lista.map((c) => [c.id, c])) };
    return cacheContas.mapa;
  }

  r.get('/api/oca/contas', async (_req, res) => {
    try {
      const mapa = await contasDoTenant();
      res.json({ contas: [...mapa.values()].map((c) => ({ id: c.id, nome: c.name, empresa: c.empresa || c.business_name || '', ativa: c.account_status === 1 })) });
    } catch (err) {
      console.error(`[oca] listar contas: ${err.message}`);
      res.status(502).json({ erro: 'Não consegui listar as contas de anúncio agora.' });
    }
  });

  const cache = new Map();
  r.post('/api/oca/consulta', async (req, res) => {
    const { tipo, contas, unidade } = req.body || {};
    if (!TIPOS.includes(tipo)) return res.status(400).json({ erro: 'Consulta inválida.' });
    if (!Array.isArray(contas) || !contas.length || contas.length > 10 || contas.some((c) => !/^act_\d{3,20}$/.test(String(c)))) return res.status(400).json({ erro: 'Contas de anúncio inválidas.' });
    try {
      const permitidas = await contasDoTenant();
      const ids = [...new Set(contas.map(String))];
      const alheia = ids.find((id) => !permitidas.has(id));
      if (alheia) return res.status(403).json({ erro: 'Uma das contas não pertence a este cliente.' });
      const nomes = new Map(ids.map((id) => [id, permitidas.get(id).name || id]));
      const per = tipo === 'relatorio_dia' ? periodoDoDia(hojeSP(agora())) : periodoDoMes(hojeSP(agora()));
      // clinica sem liberacao para ver o valor gasto: o relatorio do dia sai sem ele (e a IA nem fica sabendo o numero)
      const semGasto = tipo === 'relatorio_dia' && req.body.semGasto === true;
      const chaveCache = `${tipo}|${[...ids].sort().join(',')}|${per.ate}${semGasto ? '|sem-gasto' : ''}`;
      const antigo = cache.get(chaveCache);
      if (antigo && Date.now() - antigo.em < CACHE_MS) return res.json(await antigo.promessa);
      const promessa = (async () => {
        const videos = (d, t, c, p, n) => criativos(d, t, c, p, n, { soVideos: true, limite: MAX_VIDEOS });
        const diaSemGasto = (...a) => montarRelatorio('relatorio_dia', false, ...a);
        const calc = { relatorio, relatorio_dia: semGasto ? diaSemGasto : relatorioDia, criativos, videos, gasto }[tipo];
        const resultado = await calc(deps, tenantId, ids, per, nomes);
        if (tipo !== 'gasto') resultado.analise = await analisar(deps, tenantId, resultado);
        return resultado;
      })();
      cache.set(chaveCache, { em: Date.now(), promessa });
      promessa.catch(() => cache.delete(chaveCache)); // erro nao fica em cache
      res.json(await promessa);
    } catch (err) {
      console.error(`[oca] consulta ${tipo}: ${err.message}`);
      res.status(502).json({ erro: /Não consegui/.test(err.message) ? err.message : 'Não consegui consultar o Meta agora. Tente de novo mais tarde.' });
    }
  });

  // ---- envio de WhatsApp (so TEXTO, pela instancia da Lumia). Quem decide destinatario e texto e o Oca; aqui so valida e limita. ----
  // grupos de WhatsApp em que o numero esta (lista curta em cache): so desses grupos sai mensagem
  let cacheGrupos = { em: 0, lista: null };
  async function gruposDoTenant(forcar = false) {
    if (!deps.listarGrupos) return [];
    if (!forcar && cacheGrupos.lista && Date.now() - cacheGrupos.em < 3 * 60 * 1000) return cacheGrupos.lista;
    const lista = await deps.listarGrupos(tenantId);
    cacheGrupos = { em: Date.now(), lista }; return lista;
  }
  r.get('/api/oca/grupos', async (_req, res) => {
    try {
      const lista = await gruposDoTenant(true);
      res.json({ grupos: lista.map((g) => ({ id: g.id, nome: String(g.nome || '').slice(0, 100), participantes: Number(g.participantes) || 0 })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) });
    } catch (err) {
      console.error(`[oca] listar grupos: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui listar os grupos do WhatsApp agora.' });
    }
  });

  const LIMITE_MIN = 20; const LIMITE_DIA = 200;
  const recentes = []; const dia = { d: '', n: 0 };
  r.post('/api/oca/whatsapp', async (req, res) => {
    const bruto = String(req.body?.numero || '').trim();
    const ehGrupo = /@g\.us$/.test(bruto); // grupo: id do WhatsApp (ex.: 120363...@g.us); pessoa: 55 + DDD + numero
    const numero = ehGrupo ? bruto : bruto.replace(/\D/g, '');
    const mensagem = String(req.body?.mensagem || '').trim();
    if (ehGrupo ? !/^\d{10,25}(-\d{1,20})?@g\.us$/.test(numero) : !/^55\d{10,11}$/.test(numero)) return res.status(400).json({ erro: ehGrupo ? 'Grupo inválido.' : 'Número inválido (use DDI 55 + DDD + número).' });
    if (!mensagem || mensagem.length > 1500) return res.status(400).json({ erro: 'Mensagem vazia ou longa demais.' });
    if (!deps.enviarWhatsapp) return res.status(501).json({ erro: 'Envio de WhatsApp indisponível.' });
    if (ehGrupo) { // nunca para um grupo que o numero nao conhece (id digitado errado ou de outro lugar)
      try { if (!(await gruposDoTenant()).some((g) => g.id === numero)) return res.status(403).json({ erro: 'O número da Lumia não está nesse grupo.' }); }
      catch { return res.status(502).json({ erro: 'Não consegui conferir o grupo agora.' }); }
    }
    const t = Date.now();
    while (recentes.length && t - recentes[0] > 60000) recentes.shift();
    const hoje = hojeSP(agora());
    if (dia.d !== hoje) { dia.d = hoje; dia.n = 0; }
    if (recentes.length >= LIMITE_MIN || dia.n >= LIMITE_DIA) return res.status(429).json({ erro: 'Limite de envios atingido. Tente mais tarde.' });
    recentes.push(t); dia.n++;
    try {
      await deps.enviarWhatsapp(tenantId, numero, mensagem);
      console.log(`[oca] WhatsApp enviado para ${ehGrupo ? 'um grupo' : `...${numero.slice(-4)}`} (${mensagem.length} caracteres)`);
      res.json({ ok: true });
    } catch (err) {
      console.error(`[oca] WhatsApp para ${ehGrupo ? 'um grupo' : `...${numero.slice(-4)}`} falhou: ${String(err.message).slice(0, 160)}`);
      const semZap = deps.ehSemWhatsapp?.(err);
      res.status(semZap ? 400 : 502).json({ erro: semZap ? 'Esse número não tem WhatsApp.' : 'Não consegui enviar agora.' });
    }
  });

  // ---- envio de ARQUIVO (PDF, imagem, video, audio) para numero ou grupo. O arquivo vem CRU no corpo (sem base64) e os dados nos cabecalhos. ----
  // Mesmas travas do texto (numero valido, grupo so se o numero da Lumia esta nele) + tipo/tamanho/conteudo conferidos aqui, no servidor da Lumia.
  const MB = 1024 * 1024;
  const ANEXOS = {
    image: { max: 16 * MB, mimes: ['image/jpeg', 'image/png', 'image/webp'] }, video: { max: 50 * MB, mimes: ['video/mp4'] },
    audio: { max: 16 * MB, mimes: ['audio/mpeg', 'audio/ogg', 'audio/mp4', 'audio/wav'] }, document: { max: 25 * MB, mimes: ['application/pdf'] },
  };
  const asc = (b, de, ate) => b.subarray(de, ate).toString('latin1');
  const conteudoConfere = (mime, b) => b.length >= 12 && ({
    'application/pdf': () => asc(b, 0, 4) === '%PDF', 'image/jpeg': () => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, 'image/png': () => b[0] === 0x89 && asc(b, 1, 4) === 'PNG',
    'image/webp': () => asc(b, 0, 4) === 'RIFF' && asc(b, 8, 12) === 'WEBP', 'video/mp4': () => asc(b, 4, 8) === 'ftyp', 'audio/mp4': () => asc(b, 4, 8) === 'ftyp',
    'audio/mpeg': () => asc(b, 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0), 'audio/ogg': () => asc(b, 0, 4) === 'OggS', 'audio/wav': () => asc(b, 0, 4) === 'RIFF' && asc(b, 8, 12) === 'WAVE',
  }[mime]?.() ?? false);
  const LIMITE_MIDIA_MIN = 12; const LIMITE_MIDIA_DIA = 300; const MAX_SIMULTANEOS = 2;
  const recentesMidia = []; const diaMidia = { d: '', n: 0 }; let emEnvioMidia = 0; let grandesEmEnvio = 0; // arquivo grande (acima de 16 MB) ocupa muita memoria: so um por vez
  r.post('/api/oca/whatsapp-anexo', express.raw({ type: () => true, limit: '51mb' }), async (req, res) => {
    const bruto = String(req.get('x-numero') || '').trim();
    const ehGrupo = /@g\.us$/.test(bruto);
    const numero = ehGrupo ? bruto : bruto.replace(/\D/g, '');
    if (ehGrupo ? !/^\d{10,25}(-\d{1,20})?@g\.us$/.test(numero) : !/^55\d{10,11}$/.test(numero)) return res.status(400).json({ erro: ehGrupo ? 'Grupo inválido.' : 'Número inválido (use DDI 55 + DDD + número).' });
    const tipo = String(req.get('x-tipo') || ''); const regra = ANEXOS[tipo];
    const mimetype = String(req.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!regra || !regra.mimes.includes(mimetype)) return res.status(400).json({ erro: 'Tipo de arquivo não aceito.' });
    let nome; let legenda;
    try { nome = decodeURIComponent(String(req.get('x-nome') || '')).replace(/[\u0000-\u001f\/]/g, '_').slice(0, 100) || 'arquivo'; legenda = decodeURIComponent(String(req.get('x-legenda') || '')).trim(); }
    catch { return res.status(400).json({ erro: 'Dados do arquivo inválidos.' }); }
    if (legenda.length > 1024) return res.status(400).json({ erro: 'Legenda longa demais.' });
    const arquivo = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!arquivo.length) return res.status(400).json({ erro: 'Arquivo vazio.' });
    if (arquivo.length > regra.max) return res.status(413).json({ erro: 'Arquivo grande demais.' });
    if (!conteudoConfere(mimetype, arquivo)) return res.status(400).json({ erro: 'O conteúdo não bate com o tipo do arquivo.' });
    if (!deps.enviarAnexo) return res.status(501).json({ erro: 'Envio de arquivos indisponível.' });
    if (ehGrupo) {
      try { if (!(await gruposDoTenant()).some((g) => g.id === numero)) return res.status(403).json({ erro: 'O número da Lumia não está nesse grupo.' }); }
      catch { return res.status(502).json({ erro: 'Não consegui conferir o grupo agora.' }); }
    }
    const t = Date.now();
    while (recentesMidia.length && t - recentesMidia[0] > 60000) recentesMidia.shift();
    const hoje = hojeSP(agora());
    if (diaMidia.d !== hoje) { diaMidia.d = hoje; diaMidia.n = 0; }
    if (recentesMidia.length >= LIMITE_MIDIA_MIN || diaMidia.n >= LIMITE_MIDIA_DIA || emEnvioMidia >= MAX_SIMULTANEOS || (arquivo.length > 16 * MB && grandesEmEnvio >= 1)) return res.status(429).json({ erro: 'Limite de envios de arquivo atingido. Tente mais tarde.' });
    recentesMidia.push(t); diaMidia.n++; emEnvioMidia++;
    const grande = arquivo.length > 16 * MB; if (grande) grandesEmEnvio++;
    try {
      await deps.enviarAnexo(tenantId, numero, { tipo, mimetype, nome, legenda, base64: arquivo.toString('base64') });
      console.log(`[oca] arquivo (${tipo}, ${Math.round(arquivo.length / 1024)} KB) enviado para ${ehGrupo ? 'um grupo' : `...${numero.slice(-4)}`}`);
      res.json({ ok: true });
    } catch (err) {
      console.error(`[oca] arquivo para ${ehGrupo ? 'um grupo' : `...${numero.slice(-4)}`} falhou: ${String(err.message).slice(0, 160)}`);
      const semZap = deps.ehSemWhatsapp?.(err);
      res.status(semZap ? 400 : 502).json({ erro: semZap ? 'Esse número não tem WhatsApp.' : 'Não consegui enviar agora.' });
    } finally { emEnvioMidia--; if (grande) grandesEmEnvio--; }
  });

  // ---- conversa do Sonar do DONO (escritorio do administrador no Oca) ----
  // O Oca monta a conversa e as ferramentas (so leitura, do banco dele); aqui so e a ponte com a IA: modelo FIXO, tamanho e uso limitados.
  // Uma chave vazada nunca vira uma torneira de IA aberta: sem escolher modelo, com teto de tokens, de tamanho e de chamadas por minuto/dia.
  const LIMITE_IA_MIN = 20; const LIMITE_IA_DIA = 400;
  const chamadasIa = []; const diaIa = { d: '', n: 0 };
  const blocoOk = (b) => b && typeof b === 'object' && ['text', 'tool_use', 'tool_result'].includes(b.type);
  r.post('/api/oca/ia', async (req, res) => {
    const { sistema, mensagens, tools } = req.body || {};
    if (!deps.ia) return res.status(501).json({ erro: 'IA indisponível.' });
    if (typeof sistema !== 'string' || !sistema || sistema.length > 12000) return res.status(400).json({ erro: 'Instrução inválida.' });
    if (!Array.isArray(mensagens) || !mensagens.length || mensagens.length > 40
      || mensagens.some((m) => !m || !['user', 'assistant'].includes(m.role) || !(typeof m.content === 'string' ? m.content.length <= 60000 : Array.isArray(m.content) && m.content.length <= 20 && m.content.every(blocoOk)))) {
      return res.status(400).json({ erro: 'Mensagens inválidas.' });
    }
    if (tools !== undefined && (!Array.isArray(tools) || tools.length > 8 || tools.some((t) => !t || !/^[a-z_]{1,40}$/.test(String(t.name)) || typeof t.description !== 'string' || t.description.length > 800 || typeof t.input_schema !== 'object'))) {
      return res.status(400).json({ erro: 'Ferramentas inválidas.' });
    }
    if (JSON.stringify([sistema, mensagens, tools]).length > 160000) return res.status(413).json({ erro: 'Conversa grande demais.' });
    const t = Date.now();
    while (chamadasIa.length && t - chamadasIa[0] > 60000) chamadasIa.shift();
    const hoje = hojeSP(agora());
    if (diaIa.d !== hoje) { diaIa.d = hoje; diaIa.n = 0; }
    if (chamadasIa.length >= LIMITE_IA_MIN || diaIa.n >= LIMITE_IA_DIA) return res.status(429).json({ erro: 'Limite de conversas atingido. Tente mais tarde.' });
    chamadasIa.push(t); diaIa.n++;
    try {
      const resp = await deps.ia.messages.create({
        model: MODELO, max_tokens: 1200, system: sistema, messages: mensagens, ...(tools?.length ? { tools } : {}),
        _uso: { tenantId, modulo: 'oca' },
      });
      res.json({ content: Array.isArray(resp?.content) ? resp.content : [], stop_reason: resp?.stop_reason || null });
    } catch (err) {
      console.error(`[oca] conversa do Sonar falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui falar com a IA agora.' });
    }
  });
  rotasYumi(r, { ...deps, tenantId }, { agora }); // Yumi: conversa longa com anexos, pesquisa na web e criacao de imagem
  return r;
}

// roteador "de verdade" (usado pelo server.js): carrega Meta e IA so na primeira chamada
let depsReais = null;
async function carregarDeps() {
  if (!depsReais) {
    const [meta, metricas, cliente, evo, gem] = await Promise.all([import('./metaads.js'), import('./metaMetricas.js'), import('./anthropicClient.js'), import('./evolutionApi.js'), import('./gemini.js')]);
    const instancia = process.env.OCA_WHATSAPP_INSTANCIA; // opcional: instancia especifica; sem ela usa a instancia ativa do tenant dono
    depsReais = {
      meta, normalizar: metricas.normalizarLinha, ia: cliente.anthropic, gerarImagem: gem.gerarImagemAlta,
      enviarWhatsapp: (tenant, numero, texto) => (instancia ? evo.enviarMensagemTextoPor(instancia, numero, texto) : evo.enviarMensagemTexto(tenant, numero, texto)),
      enviarAnexo: (tenant, numero, anexo) => (instancia ? evo.enviarAnexoPor(instancia, numero, anexo) : evo.enviarAnexoDoTenant(tenant, numero, anexo)),
      ehSemWhatsapp: evo.ehNumeroSemWhatsapp,
      listarGrupos: (tenant) => (instancia ? evo.listarGrupos(instancia) : evo.listarGruposDoTenant(tenant)), // mesma instancia do envio
    };
  }
  return depsReais;
}
const interno = express.Router();
let roteadorReal = null;
interno.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/oca')) return next(); // sem prefixo no use(): o roteador interno precisa ver o caminho completo
  try {
    if (!roteadorReal) roteadorReal = criarRouter(await carregarDeps());
    roteadorReal(req, res, next);
  } catch (err) {
    console.error(`[oca] falha ao iniciar: ${err.message}`);
    res.status(500).json({ erro: 'Integração indisponível.' });
  }
});
export const router = interno;
