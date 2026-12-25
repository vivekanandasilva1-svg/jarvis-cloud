// cliente da Meta Marketing API - tokens de anuncio SAO por tenant (cada cliente conecta as
// PROPRIAS contas de anuncio de negocio), guardados cifrados no Postgres via tenantConfig.js.
// Regra critica: NUNCA voltar a ser env var global - isso deixaria as contas de anuncio
// pessoais do dono da Lumia acessiveis por qualquer cliente logado no app compartilhado.
import * as tenantConfig from './tenantConfig.js';

// versao da API do Meta: v26.0 (atual). Para voltar atras sem mexer no codigo: variavel META_API_VERSION=v20.0
const API_VERSION = process.env.META_API_VERSION || 'v26.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

// confere um token no Meta ANTES de guardar: devolve as contas de anuncio que ele enxerga (ou lanca o erro do Meta)
export async function verificarToken(token) {
  let url = `${BASE_URL}/me/adaccounts?fields=name,account_id,account_status&limit=100&access_token=${encodeURIComponent(token)}`;
  const contas = [];
  // segue a paginacao (token de Business Manager grande enxerga mais de 100 contas); trava de seguranca em 20 paginas
  for (let pagina = 0; url && pagina < 20; pagina++) {
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(`O Meta recusou este token: ${data?.error?.message || `erro ${res.status}`}`);
    for (const c of data.data || []) contas.push({ id: `act_${c.account_id}`, nome: c.name, ativa: c.account_status === 1 });
    url = data.paging?.next || null;
  }
  return contas;
}

// mapa id da conta -> rotulo do token que ja a enxerga (ignora o token com o rotulo informado, que esta sendo substituido)
export async function contasJaConectadas(tenantId, { ignorarLabel } = {}) {
  const ign = String(ignorarLabel || '').trim().toLowerCase();
  const sets = (await tokenSets(tenantId)).filter((st) => String(st.label || '').trim().toLowerCase() !== ign);
  const resultados = await Promise.allSettled(sets.map((st) => verificarToken(st.token)));
  const mapa = new Map();
  resultados.forEach((r, i) => {
    if (r.status !== 'fulfilled') return; // token vencido/invalido nao conta
    for (const c of r.value) if (!mapa.has(c.id)) mapa.set(c.id, sets[i].label);
  });
  return mapa;
}

async function tokenSets(tenantId) {
  return tenantConfig.obterMetaAdsTokens(tenantId);
}

// caches em memoria: qual token (das varias contas do tenant) e dono de cada objeto - chave
// prefixada com tenantId pra nunca misturar cache de tenants diferentes no mesmo processo
const accountTokenCache = new Map();
const campaignTokenCache = new Map();
const adsetTokenCache = new Map();
const adTokenCache = new Map();

const CACHE_BY_TYPE = {
  account: accountTokenCache,
  campaign: campaignTokenCache,
  adset: adsetTokenCache,
  ad: adTokenCache,
};

function chaveCache(tenantId, id) {
  return `${tenantId}:${id}`;
}

// codigos de erro da Graph API que significam "limite de chamadas atingido" (app/usuario/pagina)
// - a propria Meta recomenda esperar e tentar de novo, nao e uma falha definitiva
const CODIGOS_LIMITE_TAXA = new Set([4, 17, 32, 613]);

async function callWithToken(token, method, path, { query, body } = {}, tentativa = 1) {
  const url = new URL(BASE_URL + path);
  url.searchParams.set('access_token', token);
  for (const [key, value] of Object.entries(query || {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  }

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || data?.error) {
    // um relatorio automatico faz dezenas de chamadas seguidas (uma por conta de anuncio) -
    // sem retry aqui, estourar o limite no MEIO do relatorio derrubava o relatorio inteiro do
    // dia, e o scheduler so tenta de novo no dia seguinte (ver relatoriosProgramados.js), entao
    // um relatorio ficava faltando com frequencia. Espera crescente (15s/30s/45s) da tempo do
    // limite (janela curta, renovada por tempo) se recuperar antes de desistir de vez.
    if (CODIGOS_LIMITE_TAXA.has(data?.error?.code) && tentativa <= 3) {
      const esperaMs = 15000 * tentativa;
      console.warn(`Meta Ads: limite de requisicoes atingido (codigo ${data.error.code}), esperando ${esperaMs / 1000}s antes de tentar de novo (tentativa ${tentativa}/3)...`);
      await new Promise((r) => setTimeout(r, esperaMs));
      return callWithToken(token, method, path, { query, body }, tentativa + 1);
    }
    const message = data?.error?.message || `Erro ${res.status} ao chamar ${path}`;
    const err = new Error(message);
    err.isApiError = true;
    err.meta = { codigo: data?.error?.code, subcodigo: data?.error?.error_subcode, mensagemUsuario: data?.error?.error_user_msg, tituloUsuario: data?.error?.error_user_title }; // detalhe que o Meta da (so para mensagens de erro)
    throw err;
  }

  return data;
}

// tenta o token em cache primeiro; se nao tiver ou falhar, tenta todos os tokens DESSE TENANT
// ate um funcionar
async function requestForId(tenantId, cache, id, method, path, opts) {
  const chave = chaveCache(tenantId, id);
  const cached = cache.get(chave);
  if (cached) {
    try {
      return await callWithToken(cached, method, path, opts);
    } catch (err) {
      if (!err.isApiError) throw err;
      // cache pode estar desatualizado, cai para tentar todos
    }
  }

  const sets = await tokenSets(tenantId);
  if (sets.length === 0) throw new Error('Esse cliente nao tem nenhuma conta de anuncio (Meta Ads) conectada.');

  let lastError;
  for (const set of sets) {
    try {
      const data = await callWithToken(set.token, method, path, opts);
      cache.set(chave, set.token);
      return data;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

function normalizeAccountId(accountId) {
  if (!accountId) return accountId;
  return accountId.startsWith('act_') ? accountId : `act_${accountId}`;
}

// pra conta pre-paga (a maioria no Brasil - is_prepay_account true), o Meta nao devolve um
// campo unico de "saldo restante": spend_cap (quanto ja foi carregado/autorizado na conta) e
// amount_spent (quanto ja foi gasto) sao ambos em centavos, e a diferenca entre os dois E o
// saldo disponivel de verdade - confirmado batendo com o funding_source_details.display_string
// ("Saldo disponivel (R$X)") que o proprio Meta mostra pro usuario. Pra conta pos-paga (fatura),
// isso nao se aplica - o campo "balance" e que representa o que esta em aberto pra pagar.
function calcularSaldo(acc) {
  if (acc.is_prepay_account && acc.spend_cap != null) {
    const saldoCentavos = Number(acc.spend_cap) - Number(acc.amount_spent || 0);
    return { tipoConta: 'prepago', saldoDisponivel: saldoCentavos / 100 };
  }
  if (acc.balance != null) {
    return { tipoConta: 'pos-pago (fatura)', valorEmAberto: Number(acc.balance) / 100 };
  }
  return { tipoConta: 'desconhecido' };
}

// devolve { contas, falhas }: falhas = conexoes (tokens) que o Meta recusou (vencido/revogado) - o resto das contas
// continua funcionando. Antes, UM token ruim derrubava a listagem inteira e, com ela, o relatorio de todas as contas.
export async function listAdAccountsDetalhado(tenantId, { apenasAtivas = false } = {}) {
  const sets = await tokenSets(tenantId);
  if (sets.length === 0) throw new Error('Esse cliente nao tem nenhuma conta de anuncio (Meta Ads) conectada.');

  const apelidosBM = await tenantConfig.obterApelidosBM(tenantId).catch(() => ({}));
  const all = [];
  const falhas = [];
  const vistas = new Set(); // a mesma conta de anuncio pode ser vista por mais de um token: conta uma vez so (vale o primeiro token)
  for (const set of sets) {
    try {
      let path = '/me/adaccounts';
      let query = {
        fields: 'name,account_id,account_status,currency,amount_spent,business_name,spend_cap,balance,is_prepay_account,funding_source_details{display_string}',
        limit: 100,
      };

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const data = await callWithToken(set.token, 'GET', path, { query });
        for (const acc of data.data) {
          if (vistas.has(acc.id)) continue;
          vistas.add(acc.id);
          accountTokenCache.set(chaveCache(tenantId, acc.id), set.token);
          all.push({
            ...acc,
            business_name: tenantConfig.aplicarApelidoBM(apelidosBM, acc.business_name), // apelido so na Lumia
            business_name_meta: acc.business_name || null,
            empresa: set.label,
            amountSpentReais: Number(acc.amount_spent || 0) / 100,
            ...calcularSaldo(acc),
            saldoTexto: acc.funding_source_details?.display_string || null,
          });
        }
        if (!data.paging?.next) break;
        const nextUrl = new URL(data.paging.next);
        path = nextUrl.pathname.replace(`/${API_VERSION}`, '');
        query = Object.fromEntries(nextUrl.searchParams);
        delete query.access_token;
      }
    } catch (err) {
      console.error(`Meta Ads (tenant ${tenantId}): a conexao "${set.label}" falhou:`, err.message);
      falhas.push({ label: set.label, erro: err.message });
    }
  }
  // nenhuma conexao funcionou: mantem o erro (nao ha o que mostrar)
  if (!all.length && falhas.length === sets.length) throw new Error(falhas.map((f) => `"${f.label}": ${f.erro}`).join(' | '));

  if (!apenasAtivas) return { contas: all, falhas };
  const desativadas = new Set(await tenantConfig.obterContasMetaAdsDesativadas(tenantId));
  return { contas: all.filter((c) => !desativadas.has(c.id)), falhas };
}

// apenasAtivas: quando true, tira as contas que o tenant desativou na aba Integracoes (ver
// tenantConfig.obterContasMetaAdsDesativadas) - usado pelos geradores de relatorio automatico
// (relatoriosProgramados.js); o chat/ferramentas continuam vendo TODAS as contas normalmente
export async function listAdAccounts(tenantId, opts = {}) {
  return (await listAdAccountsDetalhado(tenantId, opts)).contas;
}

// paginas que a conta de anuncios pode promover (a 1a e a "pagina de anuncios" usada pra identificar a unidade na sala de Trafego)
export async function paginasDaConta(tenantId, accountId) {
  const acc = normalizeAccountId(accountId);
  const data = await requestForId(tenantId, accountTokenCache, acc, 'GET', `/${acc}/promote_pages`, { query: { fields: 'name', limit: 5 } });
  return (data.data || []).map((p) => p.name).filter(Boolean);
}

// paginas (id e nome) que a conta pode promover - o Sonar Digital usa para o plano de campanha (SO LEITURA)
export async function paginasDetalhadoDaConta(tenantId, accountId) {
  const acc = normalizeAccountId(accountId);
  const data = await requestForId(tenantId, accountTokenCache, acc, 'GET', `/${acc}/promote_pages`, { query: { fields: 'id,name', limit: 25 } });
  return (data.data || []).map((p) => ({ id: String(p.id), nome: p.name }));
}

// busca de cidades/bairros/regioes do Brasil para segmentar por localizacao (SO LEITURA; qualquer token do tenant serve)
export async function buscarLocalizacoes(tenantId, termo) {
  const sets = await tokenSets(tenantId);
  if (!sets.length) throw new Error('Esse cliente nao tem nenhuma conta de anuncio (Meta Ads) conectada.');
  let ultimo;
  for (const set of sets) {
    try {
      const d = await callWithToken(set.token, 'GET', '/search', { query: { type: 'adgeolocation', q: termo, location_types: JSON.stringify(['city', 'subcity', 'neighborhood', 'region']), country_code: 'BR', limit: 8 } });
      return (d.data || []).map((l) => ({ chave: String(l.key), nome: l.name, tipo: l.type, regiao: l.region || '', pais: l.country_code || 'BR' }));
    } catch (err) { ultimo = err; }
  }
  throw ultimo;
}

// ---- usados SO pelo app Sonar Digital Lumia (sonarDigitalCriar.js). Escrever/apagar usa UM token so (o que enxerga a conta): nunca "tenta todos". ----
async function tokenDaConta(tenantId, acc) {
  await requestForId(tenantId, accountTokenCache, acc, 'GET', `/${acc}`, { query: { fields: 'id' } }); // leitura: descobre (e guarda) o token certo
  const token = accountTokenCache.get(chaveCache(tenantId, acc));
  if (!token) throw new Error('Nenhuma conexao enxerga essa conta de anuncio.');
  return token;
}
export async function lerDaConta(tenantId, accountId, path, query) {
  const acc = normalizeAccountId(accountId);
  return callWithToken(await tokenDaConta(tenantId, acc), 'GET', path, { query });
}
export async function escreverNaConta(tenantId, accountId, path, body) {
  const acc = normalizeAccountId(accountId);
  return callWithToken(await tokenDaConta(tenantId, acc), 'POST', path, { body });
}
// formularios de cadastro (lead forms) de uma pagina: o Meta so entrega com o token DA PAGINA (vem de /me/accounts); SO LEITURA
export async function formulariosDaPagina(tenantId, accountId, pageId) {
  const acc = normalizeAccountId(accountId); const tokenUsuario = await tokenDaConta(tenantId, acc);
  const pags = await callWithToken(tokenUsuario, 'GET', '/me/accounts', { query: { fields: 'id,access_token,tasks', limit: 100 } });
  const p = (pags.data || []).find((x) => String(x.id) === String(pageId) && (x.tasks || []).includes('ADVERTISE'));
  if (!p?.access_token) return { acessivel: false, formularios: [] };
  const r = await callWithToken(p.access_token, 'GET', `/${pageId}/leadgen_forms`, { query: { fields: 'id,name,status,locale,questions,created_time', limit: 50 } });
  return { acessivel: true, formularios: r.data || [] };
}
export async function apagarDaConta(tenantId, accountId, objectId) {
  const acc = normalizeAccountId(accountId);
  return callWithToken(await tokenDaConta(tenantId, acc), 'DELETE', `/${objectId}`, {});
}

export async function listCampaigns(tenantId, { accountId, status } = {}) {
  const acc = normalizeAccountId(accountId);
  const data = await requestForId(tenantId, accountTokenCache, acc, 'GET', `/${acc}/campaigns`, {
    query: {
      fields: 'id,name,objective,status,effective_status,daily_budget,lifetime_budget,start_time,stop_time',
      effective_status: status ? JSON.stringify([status]) : undefined,
      limit: 100,
    },
  });

  const token = accountTokenCache.get(chaveCache(tenantId, acc));
  if (token) data.data.forEach((c) => campaignTokenCache.set(chaveCache(tenantId, c.id), token));

  return data.data;
}

// objectType = tipo do objeto sendo consultado (account/campaign/adset/ad), usado so para
// achar o token certo no cache. level = granularidade do resultado (pode ser mais fino que
// objectType, ex: objectType 'campaign' + level 'ad' devolve 1 linha por anuncio dentro dela).
// todasPaginas: o Meta entrega no maximo 200 linhas por vez; quem soma anuncio por anuncio precisa de todas
export async function getInsights(tenantId, { objectId, objectType = 'account', level, since, until, datePreset, adIds, todasPaginas = false } = {}) {
  const id = objectType === 'account' ? normalizeAccountId(objectId) : objectId;
  const cache = CACHE_BY_TYPE[objectType] || accountTokenCache;
  const breakdownLevel = level || objectType;

  const fields = [
    'spend', 'impressions', 'clicks', 'ctr', 'cpc', 'cpm', 'reach', 'frequency', 'actions', 'cost_per_action_type',
    'inline_link_clicks', 'cost_per_inline_link_click', 'video_play_actions',
    'video_p50_watched_actions', 'video_p75_watched_actions', 'video_p95_watched_actions', 'video_p100_watched_actions',
  ];
  if (breakdownLevel === 'ad') fields.push('ad_id', 'ad_name', 'adset_id', 'adset_name', 'campaign_id');
  else if (breakdownLevel === 'adset') fields.push('adset_id', 'adset_name');
  else if (breakdownLevel === 'campaign') fields.push('campaign_id', 'campaign_name');

  const query = { fields: fields.join(','), level: breakdownLevel, limit: 200 };
  if (since && until) {
    query.time_range = JSON.stringify({ since, until });
  } else {
    query.date_preset = datePreset || 'yesterday';
  }

  // opcional: restringe a alguns anuncios (alcance/frequencia sem repeticao do conjunto, como o Gerenciador mostra)
  if (Array.isArray(adIds) && adIds.length) query.filtering = JSON.stringify([{ field: 'ad.id', operator: 'IN', value: adIds }]);

  let data = await requestForId(tenantId, cache, id, 'GET', `/${id}/insights`, { query });
  if (!todasPaginas) return data.data;
  const linhas = [...(data.data || [])];
  for (let pagina = 1; pagina < 20 && data.paging?.next; pagina++) { // ate 4.000 anuncios por conta
    const proxima = new URL(data.paging.next);
    const q = Object.fromEntries(proxima.searchParams); delete q.access_token;
    data = await requestForId(tenantId, cache, id, 'GET', proxima.pathname.replace(`/${API_VERSION}`, ''), { query: q });
    linhas.push(...(data.data || []));
  }
  return linhas;
}

// relatorio de gasto por dia ou por mes, de UMA conta (accountId informado) ou de TODAS as
// contas que o tenant tem acesso (accountId omitido) - usa time_increment do Meta pra ja
// devolver o gasto quebrado por periodo direto da API, sem precisar somar manualmente.
export async function getSpendReport(tenantId, { accountId, since, until, timeIncrement = '1' } = {}) {
  const contasAlvo = accountId
    ? [{ id: normalizeAccountId(accountId), name: null, empresa: null }]
    : await listAdAccounts(tenantId);

  const resultado = [];
  for (const conta of contasAlvo) {
    try {
      const data = await requestForId(tenantId, accountTokenCache, conta.id, 'GET', `/${conta.id}/insights`, {
        query: {
          fields: 'spend',
          time_increment: timeIncrement,
          time_range: JSON.stringify({ since, until }),
          limit: 500,
        },
      });
      resultado.push({
        contaId: conta.id,
        nome: conta.name,
        empresa: conta.empresa,
        porPeriodo: data.data.map((d) => ({ inicio: d.date_start, fim: d.date_stop, gasto: Number(d.spend || 0) })),
      });
    } catch (err) {
      resultado.push({ contaId: conta.id, nome: conta.name, empresa: conta.empresa, erro: err.message });
    }
  }
  return resultado;
}

export async function createCampaign(tenantId, { accountId, name, objective, status = 'PAUSED' } = {}) {
  const acc = normalizeAccountId(accountId);
  const data = await requestForId(tenantId, accountTokenCache, acc, 'POST', `/${acc}/campaigns`, {
    body: { name, objective, status, special_ad_categories: [] },
  });
  const token = accountTokenCache.get(chaveCache(tenantId, acc));
  if (token && data.id) campaignTokenCache.set(chaveCache(tenantId, data.id), token);
  return data;
}

export async function updateCampaignStatus(tenantId, { campaignId, status } = {}) {
  return requestForId(tenantId, campaignTokenCache, campaignId, 'POST', `/${campaignId}`, { body: { status } });
}

export async function updateAdSetBudget(tenantId, { adSetId, dailyBudgetCents } = {}) {
  return requestForId(tenantId, adsetTokenCache, adSetId, 'POST', `/${adSetId}`, { body: { daily_budget: dailyBudgetCents } });
}

export async function listAdSets(tenantId, { campaignId } = {}) {
  const data = await requestForId(tenantId, campaignTokenCache, campaignId, 'GET', `/${campaignId}/adsets`, {
    query: { fields: 'id,name,status,effective_status,daily_budget,lifetime_budget,optimization_goal,billing_event', limit: 100 },
  });

  const token = campaignTokenCache.get(chaveCache(tenantId, campaignId));
  if (token) data.data.forEach((a) => adsetTokenCache.set(chaveCache(tenantId, a.id), token));

  return data.data;
}

export async function listAds(tenantId, { adSetId } = {}) {
  const data = await requestForId(tenantId, adsetTokenCache, adSetId, 'GET', `/${adSetId}/ads`, {
    query: {
      fields: 'id,name,status,effective_status,creative{title,body,thumbnail_url,object_story_spec}',
      limit: 100,
    },
  });

  const token = adsetTokenCache.get(chaveCache(tenantId, adSetId));
  if (token) data.data.forEach((a) => adTokenCache.set(chaveCache(tenantId, a.id), token));

  return data.data;
}

// anuncios que estao RODANDO agora (effective_status ACTIVE) de uma conta, com o criativo (id, nome, capa e se e video).
// So leitura - usado pela porta de leitura do app Oca Digital Lumia (oca.js). A capa vem em 480x480.
export async function listarAnunciosAtivosDaConta(tenantId, accountId) {
  const acc = normalizeAccountId(accountId);
  const anuncios = [];
  let path = `/${acc}/ads`;
  let query = {
    // source_instagram_media_id (mesmo post do Instagram) e o que junta os anuncios duplicados como o Gerenciador faz: video_id e id do criativo mudam a cada duplicata. video_id/image_hash ficam de reserva
    fields: 'id,name,effective_status,creative.thumbnail_width(480).thumbnail_height(480){id,name,thumbnail_url,image_url,video_id,image_hash,source_instagram_media_id,object_story_spec{video_data{video_id},link_data{image_hash}},asset_feed_spec{videos{video_id},images{hash}}}',
    effective_status: JSON.stringify(['ACTIVE']),
    limit: 100,
  };
  for (let pagina = 0; pagina < 5; pagina++) { // ate 500 anuncios ativos por conta
    const data = await requestForId(tenantId, accountTokenCache, acc, 'GET', path, { query });
    anuncios.push(...(data.data || []));
    if (!data.paging?.next) break;
    const nextUrl = new URL(data.paging.next);
    path = nextUrl.pathname.replace(`/${API_VERSION}`, '');
    query = Object.fromEntries(nextUrl.searchParams);
    delete query.access_token;
  }
  return anuncios;
}

export function extractResultsAndCPA(insightRow) {
  const actions = insightRow.actions || [];
  const costPerAction = insightRow.cost_per_action_type || [];
  // O "Resultado" tem que ser o MESMO do Gerenciador de Anuncios. Conta de WhatsApp tem "Conversas por mensagem iniciadas" e, ao lado, um
  // contador "lead" que oscila sozinho (0 a 17 por dia enquanto as conversas iam bem): pegar o primeiro que aparecer mostrava 2 em vez de 35.
  // Entre conversa e lead vale o que tem MAIS volume (empate = conversa); so depois compra e clique no link.
  const CONVERSA = 'onsite_conversion.messaging_conversation_started_7d';
  let melhor = null;
  for (const type of [CONVERSA, 'lead', 'onsite_conversion.lead']) {
    const a = actions.find((x) => x.action_type === type);
    if (a && Number(a.value) > 0 && (!melhor || Number(a.value) > Number(melhor.value))) melhor = a;
  }
  if (melhor) {
    const cost = costPerAction.find((c) => c.action_type === melhor.action_type);
    return { tipo: melhor.action_type, resultados: Number(melhor.value), custoPorResultado: cost ? Number(cost.value) : null };
  }
  const priority = ['purchase', 'link_click'];
  for (const type of priority) {
    const action = actions.find((a) => a.action_type === type);
    if (action) {
      const cost = costPerAction.find((c) => c.action_type === type);
      return { tipo: type, resultados: Number(action.value), custoPorResultado: cost ? Number(cost.value) : null };
    }
  }
  return { tipo: null, resultados: 0, custoPorResultado: null };
}

// Analise comparativa: pega o desempenho de cada anuncio dentro de uma campanha e aponta
// quais estao performando pior que a media do grupo (CTR baixo, CPC/custo por resultado alto).
export async function analyzeCampaignAds(tenantId, { campaignId, since, until, datePreset } = {}) {
  const rows = await getInsights(tenantId, { objectId: campaignId, objectType: 'campaign', level: 'ad', since, until, datePreset });

  if (rows.length === 0) {
    return { anuncios: [], resumo: 'Sem dados de performance no periodo (sem gasto/impressoes).' };
  }

  // insights e dado HISTORICO - um anuncio que gastou/teve resultado no periodo mas ja foi
  // pausado/arquivado depois ainda aparece aqui normalmente. Pedido explicito do usuario: so
  // quer anuncio que esta ATIVO DE VERDADE agora, entao confere o effective_status atual de
  // cada anuncio (chamada em lote, 1 so requisicao pra todos os ids) e filtra por isso.
  const adIds = [...new Set(rows.map((r) => r.ad_id).filter(Boolean))];
  const token = adTokenCache.get(chaveCache(tenantId, adIds[0])) || campaignTokenCache.get(chaveCache(tenantId, campaignId));
  let statusPorAd = null;
  if (token && adIds.length) {
    try {
      const data = await callWithToken(token, 'GET', '/', { query: { ids: adIds.join(','), fields: 'effective_status' } });
      statusPorAd = {};
      for (const id of adIds) {
        statusPorAd[id] = data[id]?.effective_status || null;
        adTokenCache.set(chaveCache(tenantId, id), token);
      }
    } catch { /* se a checagem de status falhar, segue sem filtrar - melhor mostrar de mais que travar o relatorio inteiro */ }
  }
  const rowsAtivos = statusPorAd ? rows.filter((r) => statusPorAd[r.ad_id] === 'ACTIVE') : rows;

  if (rowsAtivos.length === 0) {
    return { anuncios: [], resumo: 'Nenhum anuncio ativo (todos pausados/arquivados) com dados de performance no periodo.' };
  }

  // acao de video vem como lista [{action_type, value}] igual "actions" - so tem 1 item
  // relevante aqui, mas o formato da API e sempre lista
  const extrairValorVideo = (campo) => (Array.isArray(campo) && campo.length ? Number(campo[0].value || 0) : 0);

  const anuncios = rowsAtivos.map((r) => {
    const { tipo, resultados, custoPorResultado } = extractResultsAndCPA(r);
    const impressoes = Number(r.impressions || 0);
    const videoViews50 = extrairValorVideo(r.video_p50_watched_actions);
    const videoViews75 = extrairValorVideo(r.video_p75_watched_actions);
    const videoViews95 = extrairValorVideo(r.video_p95_watched_actions);
    return {
      adId: r.ad_id,
      nome: r.ad_name,
      gasto: Number(r.spend || 0),
      impressoes,
      alcance: Number(r.reach || 0),
      cliques: Number(r.clicks || 0),
      cliquesLink: Number(r.inline_link_clicks || 0),
      ctr: Number(r.ctr || 0),
      cpc: Number(r.cpc || 0),
      tipoResultado: tipo,
      resultados,
      custoPorResultado,
      // taxa de retencao de video, relativa as impressoes do anuncio (so faz sentido pra
      // anuncio em video - fica 0 pra anuncio estatico, o que e o esperado)
      taxaVideo50: impressoes ? (videoViews50 / impressoes) * 100 : 0,
      taxaVideo75: impressoes ? (videoViews75 / impressoes) * 100 : 0,
      taxaVideo95: impressoes ? (videoViews95 / impressoes) * 100 : 0,
    };
  });

  const media = (key) => anuncios.reduce((s, a) => s + (a[key] || 0), 0) / anuncios.length;
  const ctrMedio = media('ctr');
  const cpcMedio = media('cpc');
  const comCusto = anuncios.filter((a) => a.custoPorResultado);
  const custoMedio = comCusto.length ? comCusto.reduce((s, a) => s + a.custoPorResultado, 0) / comCusto.length : null;

  const analisados = anuncios.map((a) => {
    const alertas = [];
    if (ctrMedio > 0 && a.ctr < ctrMedio * 0.5) alertas.push('CTR bem abaixo da media do grupo (possivel criativo cansado)');
    if (cpcMedio > 0 && a.cpc > cpcMedio * 1.5) alertas.push('CPC bem acima da media do grupo');
    if (custoMedio && a.custoPorResultado && a.custoPorResultado > custoMedio * 1.5) {
      alertas.push('Custo por resultado bem acima da media do grupo');
    }
    if (a.impressoes > 500 && a.resultados === 0) alertas.push('Teve impressoes relevantes mas nenhum resultado');
    return { ...a, alertas };
  });

  return {
    mediaGrupo: { ctr: ctrMedio, cpc: cpcMedio, custoPorResultado: custoMedio },
    anuncios: analisados.sort((a, b) => b.gasto - a.gasto),
  };
}

// de qual campanha e esse anuncio? (usado pra identificar a origem de um lead que veio de um anuncio
// de clique-pro-WhatsApp) - devolve { anuncio, campanha, conjunto } ou lanca erro se a conta nao enxerga
export async function getAdOrigem(tenantId, adId) {
  const data = await requestForId(tenantId, adTokenCache, adId, 'GET', `/${adId}`, {
    query: { fields: 'name,campaign{id,name},adset{name}' },
  });
  return { anuncio: data.name || null, campanha: data.campaign?.name || null, conjunto: data.adset?.name || null };
}
