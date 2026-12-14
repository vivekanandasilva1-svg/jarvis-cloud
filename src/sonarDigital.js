// Porta de LEITURA (e envio de aviso por WhatsApp) do app "Sonar Digital Lumia" (app separado de gestao de trafego).
// So o SERVIDOR do Sonar Digital chama aqui, com chave propria (SONAR_DIGITAL_API_KEY) - nunca o navegador de alguem.
//   GET  /api/sonar-digital/contas      - todas as contas de anuncio do dono (Meta), com status e saldo
//   POST /api/sonar-digital/resumo      - metricas por conta num periodo (hoje, ontem, 7 dias...)
//   GET  /api/sonar-digital/campanhas   - campanhas de UMA conta, com status, orcamento e metricas do periodo
//   GET  /api/sonar-digital/instancias  - numeros de WhatsApp (instancias) do dono, para escolher de qual sai o aviso
//   POST /api/sonar-digital/whatsapp    - envia UM aviso de texto (so por instancia do proprio dono, so para numero de pessoa)
//   GET  /api/sonar-digital/paginas     - paginas do Facebook que a conta pode promover (id e nome)
//   GET  /api/sonar-digital/localizacoes?q= - busca cidades/bairros do Brasil (para segmentar por localizacao)
//   POST /api/sonar-digital/ia          - conversa com a IA (planejador de campanhas); modelo fixo aqui, so texto, com limite
//   GET  /api/sonar-digital/anuncios-video?conta= - videos ja usados na conta (para reaproveitar num anuncio novo) - SO LEITURA
//   POST /api/sonar-digital/criar-campanha - cria UMA campanha PAUSADA (unica escrita no Meta), so em conta liberada (SONAR_DIGITAL_ESCRITA_CONTAS)
// Regras de seguranca (aplicadas AQUI, para nao depender do outro app):
//   - o token do Meta nunca sai da Lumia; so saem numeros ja filtrados
//   - so contas do tenant dono (SONAR_DIGITAL_TENANT_ID); um id de conta alheio e recusado
//   - SO LEITURA no Meta: nada aqui cria, altera, pausa ou ativa campanha/anuncio (isso so entra numa fase futura, com aprovacao)
//   - WhatsApp: so texto, so instancia que pertence ao tenant, numero 55+DDD, limite por minuto e por dia
// Nenhum import pesado no topo: Meta e Evolution so carregam na 1a chamada, e os testes injetam os deles.
import express from 'express';
import crypto from 'node:crypto';
import { MAX_DIARIO_PADRAO, criarCampanhaPausada, validarCriacao } from './sonarDigitalCriar.js';
import { executarAlteracao, validarAlteracao } from './sonarDigitalAlterar.js';

const FUSO = 'America/Sao_Paulo';
const CACHE_MS = 3 * 60 * 1000;
const MODELO_IA = 'claude-sonnet-5-5';
const MAX_CONTAS = 60;
const MAX_DIAS_PERIODO = 93;

export const hojeSP = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: FUSO });
export const somarDias = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diasEntre = (de, ate) => Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86400000) + 1;
const arred = (v, c = 2) => (v === null || v === undefined || !Number.isFinite(v) ? null : Math.round(v * 10 ** c) / 10 ** c);

// status da conta de anuncio no Meta -> texto e gravidade
export const STATUS_CONTA = {
  1: { texto: 'Ativa', ok: true }, 2: { texto: 'Desativada', ok: false }, 3: { texto: 'Pagamento pendente', ok: false },
  7: { texto: 'Em análise de risco', ok: false }, 8: { texto: 'Aguardando liquidação', ok: false }, 9: { texto: 'Período de carência', ok: false },
  100: { texto: 'Em encerramento', ok: false }, 101: { texto: 'Encerrada', ok: false }, 201: { texto: 'Ativa', ok: true }, 202: { texto: 'Encerrada', ok: false },
};

// periodo pedido: { de, ate } em AAAA-MM-DD (valida formato, ordem, futuro e tamanho)
export function validarPeriodo(de, ate, hoje = hojeSP()) {
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(String(de)) || !re.test(String(ate))) return null;
  const existe = (d) => { const t = Date.parse(`${d}T12:00:00Z`); return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d; }; // 31/02 nao existe
  if (!existe(de) || !existe(ate)) return null;
  if (de > ate || ate > hoje) return null;
  const dias = diasEntre(de, ate);
  if (dias > MAX_DIAS_PERIODO) return null;
  return { de, ate, dias };
}

// a conta do Meta (listAdAccountsDetalhado) -> so o que o app precisa
export function resumirConta(c) {
  const codigo = Number(c.account_status);
  const st = STATUS_CONTA[codigo] || { texto: `Status ${codigo}`, ok: false };
  return {
    id: String(c.id), nome: c.name || String(c.id), empresa: c.empresa || c.business_name || '',
    statusCodigo: codigo, status: st.texto, ativa: st.ok, moeda: c.currency || 'BRL',
    tipoConta: c.tipoConta || 'desconhecido',
    saldoDisponivel: c.saldoDisponivel ?? null, valorEmAberto: c.valorEmAberto ?? null,
    saldoTexto: c.saldoTexto || null, gastoTotal: arred(c.amountSpentReais),
  };
}

// uma linha de insights -> metricas do padrao + resultado principal (lead, compra, conversa...)
export function metricasDaLinha(deps, linha) {
  const m = deps.normalizar(linha);
  const r = linha ? deps.meta.extractResultsAndCPA(linha) : { tipo: null, resultados: 0, custoPorResultado: null };
  return {
    gasto: arred(m.gasto), impressoes: m.impressoes, alcance: m.alcance, frequencia: arred(m.frequencia),
    cliques: m.cliques, cliquesLink: m.cliquesLink, ctr: arred(m.ctr), cpc: arred(m.cpc), cpm: arred(m.cpm),
    conversas: m.conversas, custoPorConversa: arred(m.custoPorConversa),
    resultados: r.resultados, tipoResultado: r.tipo, custoPorResultado: arred(r.custoPorResultado),
  };
}

// roda tarefas com no maximo N ao mesmo tempo
async function emLotes(itens, n, fn) {
  const saida = new Array(itens.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, itens.length) }, async () => {
    while (i < itens.length) { const k = i++; saida[k] = await fn(itens[k], k); }
  }));
  return saida;
}

export function criarRouter(deps, { chave = process.env.SONAR_DIGITAL_API_KEY, tenantId = Number(process.env.SONAR_DIGITAL_TENANT_ID || 1), agora = () => new Date(), escritaContas = process.env.SONAR_DIGITAL_ESCRITA_CONTAS || '', maxDiario = Number(process.env.SONAR_DIGITAL_ESCRITA_MAX || MAX_DIARIO_PADRAO), maxCriacoesHora = 6, hostsMidia = String(process.env.SONAR_DIGITAL_MIDIA_HOSTS || 'sonardigital.lumia-marketing.com').split(',').map((x) => x.trim()).filter(Boolean) } = {}) {
  const ESCRITA = new Set(String(escritaContas).split(',').map((x) => x.trim()).filter((x) => /^act_\d{3,20}$/.test(x)));
  const r = express.Router();
  const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
  const hashChave = chave ? hash(chave) : null;
  const janela = [];
  r.use('/api/sonar-digital', (req, res, next) => {
    if (!hashChave) return res.status(503).json({ erro: 'Integração com o Sonar Digital Lumia desativada (sem SONAR_DIGITAL_API_KEY).' });
    const recebida = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!recebida || !crypto.timingSafeEqual(hash(recebida), hashChave)) return res.status(401).json({ erro: 'Chave inválida.' });
    const t = Date.now();
    while (janela.length && t - janela[0] > 60000) janela.shift();
    if (janela.length >= 90) return res.status(429).json({ erro: 'Muitas consultas. Tente em instantes.' });
    janela.push(t);
    next();
  });
  // corpo pequeno em tudo; so a criacao aceita imagem em base64 (ate 10 MB => ~14 MB de texto)
  const jsonPequeno = express.json({ limit: '20kb' }); const jsonGrande = express.json({ limit: '15mb' });
  r.use('/api/sonar-digital', (req, res, next) => (req.path === '/api/sonar-digital/criar-campanha' || req.path === '/criar-campanha' ? jsonGrande : jsonPequeno)(req, res, next));

  let cacheContas = { em: 0, dados: null };
  async function contasDoTenant(forcar = false) {
    if (!forcar && cacheContas.dados && Date.now() - cacheContas.em < 5 * 60 * 1000) return cacheContas.dados;
    const { contas, falhas } = await deps.meta.listAdAccountsDetalhado(tenantId);
    cacheContas = { em: Date.now(), dados: { mapa: new Map(contas.map((c) => [String(c.id), c])), falhas: (falhas || []).map((f) => ({ conexao: f.label, erro: String(f.erro || '').slice(0, 160) })) } };
    return cacheContas.dados;
  }

  r.get('/api/sonar-digital/contas', async (req, res) => {
    try {
      const { mapa, falhas } = await contasDoTenant(req.query.atualizar === '1');
      res.json({ contas: [...mapa.values()].map((c) => ({ ...resumirConta(c), escrita: ESCRITA.has(String(c.id)) })), falhas });
    } catch (err) {
      console.error(`[sonar-digital] listar contas: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui listar as contas de anúncio agora.' });
    }
  });

  const cache = new Map();
  const comCache = async (chaveCache, fn) => {
    const antigo = cache.get(chaveCache);
    if (antigo && Date.now() - antigo.em < CACHE_MS) return antigo.promessa;
    const promessa = fn(); cache.set(chaveCache, { em: Date.now(), promessa });
    promessa.catch(() => cache.delete(chaveCache));
    if (cache.size > 200) for (const k of [...cache.keys()].slice(0, 100)) cache.delete(k);
    return promessa;
  };

  r.post('/api/sonar-digital/resumo', async (req, res) => {
    const per = validarPeriodo(req.body?.de, req.body?.ate, hojeSP(agora()));
    if (!per) return res.status(400).json({ erro: 'Período inválido.' });
    const pedidas = req.body?.contas;
    if (pedidas !== undefined && (!Array.isArray(pedidas) || pedidas.length > MAX_CONTAS || pedidas.some((c) => !/^act_\d{3,20}$/.test(String(c))))) return res.status(400).json({ erro: 'Contas inválidas.' });
    try {
      const { mapa } = await contasDoTenant();
      let ids = pedidas ? [...new Set(pedidas.map(String))] : [...mapa.values()].filter((c) => Number(c.account_status) === 1).map((c) => String(c.id)).slice(0, MAX_CONTAS);
      if (ids.some((id) => !mapa.has(id))) return res.status(403).json({ erro: 'Uma das contas não pertence a este dono.' });
      const dados = await comCache(`resumo|${ids.slice().sort().join(',')}|${per.de}|${per.ate}`, async () => {
        const avisos = [];
        const linhas = await emLotes(ids, 4, async (id) => {
          try {
            const l = await deps.meta.getInsights(tenantId, { objectId: id, objectType: 'account', level: 'account', since: per.de, until: per.ate });
            return { id, nome: mapa.get(id).name || id, ...metricasDaLinha(deps, l[0]) };
          } catch (err) {
            console.error(`[sonar-digital] conta ${id}: ${String(err.message).slice(0, 140)}`);
            avisos.push(`Não consegui ler a conta ${mapa.get(id).name || id} agora.`);
            return null;
          }
        });
        const lidas = linhas.filter(Boolean);
        const soma = (k) => lidas.reduce((s, c) => s + (c[k] || 0), 0);
        // alcance e frequencia de contas diferentes podem repetir a mesma pessoa: ficam so por conta
        const total = { gasto: arred(soma('gasto')), impressoes: soma('impressoes'), cliques: soma('cliques'), conversas: soma('conversas'), resultados: soma('resultados') };
        total.custoPorConversa = total.conversas > 0 ? arred(total.gasto / total.conversas) : null;
        return { periodo: per, total, porConta: lidas, avisos };
      });
      res.json(dados);
    } catch (err) {
      console.error(`[sonar-digital] resumo: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui consultar o Meta agora. Tente de novo mais tarde.' });
    }
  });

  r.get('/api/sonar-digital/campanhas', async (req, res) => {
    const conta = String(req.query.conta || '');
    if (!/^act_\d{3,20}$/.test(conta)) return res.status(400).json({ erro: 'Conta inválida.' });
    const hoje = hojeSP(agora());
    const per = validarPeriodo(req.query.de || hoje, req.query.ate || hoje, hoje);
    if (!per) return res.status(400).json({ erro: 'Período inválido.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
      const dados = await comCache(`camp|${conta}|${per.de}|${per.ate}`, async () => {
        const [lista, linhas] = await Promise.all([
          deps.meta.listCampaigns(tenantId, { accountId: conta }),
          deps.meta.getInsights(tenantId, { objectId: conta, objectType: 'account', level: 'campaign', since: per.de, until: per.ate }).catch(() => []),
        ]);
        const porId = new Map(linhas.map((l) => [String(l.campaign_id), l]));
        const campanhas = lista.map((c) => ({
          id: String(c.id), nome: c.name, objetivo: c.objective || null, status: c.status, statusEfetivo: c.effective_status || c.status,
          orcamentoDiario: c.daily_budget != null ? arred(Number(c.daily_budget) / 100) : null,
          orcamentoTotal: c.lifetime_budget != null ? arred(Number(c.lifetime_budget) / 100) : null,
          ...metricasDaLinha(deps, porId.get(String(c.id))),
        })).sort((a, b) => (b.gasto || 0) - (a.gasto || 0));
        return { conta: { id: conta, nome: mapa.get(conta).name }, periodo: per, campanhas };
      });
      res.json(dados);
    } catch (err) {
      console.error(`[sonar-digital] campanhas ${conta}: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui ler as campanhas agora.' });
    }
  });

  // ---- WhatsApp: instancias do dono e envio de aviso ----
  async function instanciasDoTenant() {
    const todas = await deps.listarInstancias();
    const minhas = [];
    for (const i of todas) { if (await deps.instanciaPertence(tenantId, i.nome)) minhas.push(i); }
    return minhas;
  }
  r.get('/api/sonar-digital/instancias', async (_req, res) => {
    try {
      const [minhas, padrao] = await Promise.all([instanciasDoTenant(), deps.configPadrao ? deps.configPadrao(tenantId) : {}]);
      res.json({
        instancias: minhas.map((i) => ({ nome: i.nome, numero: i.numero || null, conectada: i.status === 'open' })),
        padrao: { instancia: padrao?.instanciaAtiva || null, numero: padrao?.numeroAdmin || null },
      });
    } catch (err) {
      console.error(`[sonar-digital] instancias: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui listar os números de WhatsApp agora.' });
    }
  });

  const LIMITE_MIN = 20; const LIMITE_DIA = 300;
  const recentes = []; const dia = { d: '', n: 0 };
  r.post('/api/sonar-digital/whatsapp', async (req, res) => {
    const instancia = String(req.body?.instancia || '').trim();
    const numero = String(req.body?.numero || '').replace(/\D/g, '');
    const mensagem = String(req.body?.mensagem || '').trim();
    if (!/^[\w.-]{1,60}$/.test(instancia)) return res.status(400).json({ erro: 'Instância inválida.' });
    if (!/^55\d{10,11}$/.test(numero)) return res.status(400).json({ erro: 'Número inválido (use 55 + DDD + número).' });
    if (!mensagem || mensagem.length > 1500) return res.status(400).json({ erro: 'Mensagem vazia ou longa demais.' });
    if (!deps.enviarWhatsapp) return res.status(501).json({ erro: 'Envio de WhatsApp indisponível.' });
    try {
      if (!(await instanciasDoTenant()).some((i) => i.nome === instancia)) return res.status(403).json({ erro: 'Essa instância não pertence a este dono.' });
    } catch { return res.status(502).json({ erro: 'Não consegui conferir a instância agora.' }); }
    const t = Date.now();
    while (recentes.length && t - recentes[0] > 60000) recentes.shift();
    const hoje = hojeSP(agora());
    if (dia.d !== hoje) { dia.d = hoje; dia.n = 0; }
    if (recentes.length >= LIMITE_MIN || dia.n >= LIMITE_DIA) return res.status(429).json({ erro: 'Limite de envios atingido. Tente mais tarde.' });
    recentes.push(t); dia.n++;
    try {
      await deps.enviarWhatsapp(instancia, numero, mensagem);
      console.log(`[sonar-digital] WhatsApp enviado para ...${numero.slice(-4)} (${mensagem.length} caracteres)`);
      res.json({ ok: true });
    } catch (err) {
      console.error(`[sonar-digital] WhatsApp para ...${numero.slice(-4)} falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui enviar agora.' });
    }
  });

  // ---- apoio ao planejador de campanhas (SO LEITURA) ----
  // paginas que o ACESSO CONECTADO realmente alcanca e pode usar em anuncios (tarefa ADVERTISE). Se a lista vem vazia, criar anuncio nao vai funcionar.
  const paginasAcessiveis = (conta) => comCache(`pagacc|${conta}`, async () => {
    const d = await deps.meta.lerDaConta(tenantId, conta, '/me/accounts', { fields: 'id,name,tasks', limit: 50 });
    return (d.data || []).filter((p) => !p.tasks || p.tasks.includes('ADVERTISE')).map((p) => ({ id: String(p.id), nome: String(p.name || p.id).slice(0, 100) })).slice(0, 25);
  });
  // formularios de cadastro da pagina (SO LEITURA) para campanhas de leads
  r.get('/api/sonar-digital/formularios', async (req, res) => {
    const conta = String(req.query.conta || ''); const pagina = String(req.query.pagina || '').replace(/\D/g, '');
    if (!/^act_\d{3,20}$/.test(conta) || !pagina) return res.status(400).json({ erro: 'Conta ou página inválida.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
      if (!(await paginasAcessiveis(conta)).some((p) => p.id === pagina)) return res.status(403).json({ erro: 'O acesso conectado não alcança essa página.' });
      const d = await comCache(`forms|${conta}|${pagina}`, () => deps.meta.formulariosDaPagina(tenantId, conta, pagina));
      res.json({ formularios: (d.formularios || []).map((f) => ({ id: String(f.id), nome: String(f.name || 'Formulário').slice(0, 80), status: f.status || '', ativo: f.status === 'ACTIVE', idioma: f.locale || '', perguntas: (Array.isArray(f.questions) ? f.questions : []).map((q) => String(q.label || q.type || '').slice(0, 40)).filter(Boolean).slice(0, 8), criadoEm: f.created_time || null })), aviso: d.acessivel ? null : 'Não consegui acessar os formulários dessa página com a conexão atual.' });
    } catch (err) {
      console.error(`[sonar-digital] formularios ${conta}/${pagina}: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui ler os formulários da página agora.' });
    }
  });
  r.get('/api/sonar-digital/paginas', async (req, res) => {
    const conta = String(req.query.conta || '');
    if (!/^act_\d{3,20}$/.test(conta)) return res.status(400).json({ erro: 'Conta inválida.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
      const paginas = await paginasAcessiveis(conta);
      res.json({ paginas, aviso: paginas.length ? null : 'O acesso conectado a esta conta não tem nenhuma página liberada para anunciar. No Gerenciador de Negócios, atribua a página ao usuário do sistema com a tarefa "Criar anúncios".' });
    } catch (err) {
      console.error(`[sonar-digital] paginas ${conta}: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui listar as páginas dessa conta agora.' });
    }
  });
  r.get('/api/sonar-digital/localizacoes', async (req, res) => {
    const q = String(req.query.q || '').trim();
    if (q.length < 2 || q.length > 60) return res.status(400).json({ erro: 'Digite pelo menos 2 letras.' });
    try { res.json({ locais: await comCache(`loc|${q.toLowerCase()}`, () => deps.meta.buscarLocalizacoes(tenantId, q)) }); }
    catch (err) {
      console.error(`[sonar-digital] localizacoes: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui buscar locais agora.' });
    }
  });

  // IA do planejador: o modelo e fixo AQUI (o outro app nao escolhe), so texto (sem ferramentas), com limite por minuto e por dia
  const LIMITE_IA_MIN = 6; const LIMITE_IA_DIA = 120;
  const chamadasIa = []; const diaIa = { d: '', n: 0 };
  r.post('/api/sonar-digital/ia', async (req, res) => {
    const sistema = String(req.body?.sistema || '').slice(0, 20000);
    const mensagens = req.body?.mensagens;
    if (!sistema || !Array.isArray(mensagens) || !mensagens.length || mensagens.length > 12 || mensagens.some((m) => !['user', 'assistant'].includes(m?.role) || typeof m?.content !== 'string' || m.content.length > 12000)) return res.status(400).json({ erro: 'Pedido inválido.' });
    if (!deps.ia) return res.status(501).json({ erro: 'IA indisponível.' });
    const t = Date.now();
    while (chamadasIa.length && t - chamadasIa[0] > 60000) chamadasIa.shift();
    const hoje = hojeSP(agora());
    if (diaIa.d !== hoje) { diaIa.d = hoje; diaIa.n = 0; }
    if (chamadasIa.length >= LIMITE_IA_MIN || diaIa.n >= LIMITE_IA_DIA) return res.status(429).json({ erro: 'Limite de planos atingido. Tente mais tarde.' });
    chamadasIa.push(t); diaIa.n++;
    try {
      const resp = await deps.ia.messages.create({ model: MODELO_IA, max_tokens: 3000, system: sistema, messages: mensagens.map((m) => ({ role: m.role, content: m.content })), _uso: { tenantId, modulo: 'sonar-digital' } });
      const texto = (resp?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      res.json({ texto, parou: resp?.stop_reason || null });
    } catch (err) {
      console.error(`[sonar-digital] IA falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui falar com a IA agora.' });
    }
  });


  // ---- videos que o Sonar PODE usar na conta (SO LEITURA): da biblioteca da conta e dos anuncios cuja pagina o acesso alcanca ----
  r.get('/api/sonar-digital/anuncios-video', async (req, res) => {
    const conta = String(req.query.conta || '');
    if (!/^act_\d{3,20}$/.test(conta)) return res.status(400).json({ erro: 'Conta inválida.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
      const dados = await comCache(`vid2|${conta}`, async () => {
        const paginas = await paginasAcessiveis(conta).catch(() => []);
        const liberadas = new Set(paginas.map((p) => p.id));
        const [anuncios, biblioteca] = await Promise.all([
          deps.meta.lerDaConta(tenantId, conta, `/${conta}/ads`, { fields: 'id,name,effective_status,creative{id,video_id,thumbnail_url,object_story_spec,call_to_action_type}', limit: 100 }).catch(() => ({ data: [] })),
          deps.meta.lerDaConta(tenantId, conta, `/${conta}/advideos`, { fields: 'id,title,picture,length', limit: 50 }).catch(() => ({ data: [] })),
        ]);
        const vistos = new Map();
        for (const v of biblioteca.data || []) vistos.set(String(v.id), { videoId: String(v.id), nome: String(v.title || 'Vídeo da biblioteca').slice(0, 80), miniatura: String(v.picture || ''), paginaId: '', origem: 'biblioteca', segundos: Math.round(v.length || 0), usavel: paginas.length > 0, cta: null, mensagem: '', status: null });
        for (const a of anuncios.data || []) {
          const c = a.creative || {}; const o = c.object_story_spec || {}; const vd = o.video_data || {};
          const videoId = String(c.video_id || vd.video_id || ''); if (!videoId || vistos.has(videoId)) continue;
          const paginaId = String(o.page_id || '');
          vistos.set(videoId, { videoId, nome: String(a.name || '').slice(0, 80), miniatura: String(c.thumbnail_url || ''), paginaId, origem: 'anuncio', usavel: liberadas.has(paginaId), cta: vd.call_to_action?.type || c.call_to_action_type || null, mensagem: String(vd.message || '').slice(0, 80), status: a.effective_status });
        }
        const lista = [...vistos.values()].sort((x, y) => Number(y.usavel) - Number(x.usavel)).slice(0, 40);
        return { videos: lista, paginas, ocultos: lista.filter((v) => !v.usavel).length };
      });
      res.json({ ...dados, escrita: ESCRITA.has(conta) });
    } catch (err) {
      console.error(`[sonar-digital] videos ${conta}: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui listar os vídeos dessa conta agora.' });
    }
  });

  // ---- posts do Instagram da pagina (SO LEITURA) para usar como criativo ----
  r.get('/api/sonar-digital/instagram', async (req, res) => {
    const conta = String(req.query.conta || ''); const pagina = String(req.query.pagina || '').replace(/\D/g, '');
    if (!/^act_\d{3,20}$/.test(conta) || !pagina) return res.status(400).json({ erro: 'Conta ou página inválida.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
      if (!(await paginasAcessiveis(conta)).some((p) => p.id === pagina)) return res.status(403).json({ erro: 'O acesso conectado não alcança essa página.' });
      res.json(await comCache(`ig|${conta}|${pagina}`, async () => {
        const p = await deps.meta.lerDaConta(tenantId, conta, `/${pagina}`, { fields: 'instagram_business_account{id,username}' });
        const ig = p.instagram_business_account; if (!ig?.id) return { instagram: null, posts: [], aviso: 'Essa página não tem uma conta do Instagram profissional ligada.' };
        const m = await deps.meta.lerDaConta(tenantId, conta, `/${ig.id}/media`, { fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: 24 });
        const posts = (m.data || []).map((x) => ({ id: String(x.id), tipo: x.media_type, legenda: String(x.caption || '').replace(/\s+/g, ' ').trim().slice(0, 140), miniatura: String(x.thumbnail_url || (x.media_type === 'VIDEO' ? '' : x.media_url) || ''), link: String(x.permalink || ''), data: x.timestamp || null }));
        return { instagram: { id: String(ig.id), usuario: String(ig.username || '') }, posts };
      }));
    } catch (err) {
      console.error(`[sonar-digital] instagram ${conta}/${pagina}: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui ler os posts do Instagram agora. A conexão pode não ter a permissão do Instagram.' });
    }
  });

  // ---- criar campanha PAUSADA (a unica escrita no Meta) ----
  const criacoes = new Map(); const criadasRecentes = [];
  r.post('/api/sonar-digital/criar-campanha', async (req, res) => {
    if (!ESCRITA.size) return res.status(403).json({ erro: 'A criação de campanhas está desligada na Lumia.' });
    let v;
    try { v = validarCriacao(req.body, { maxDiario, hostsMidia }); } catch (e) { return res.status(e.status || 400).json({ erro: e.message }); }
    if (!ESCRITA.has(v.conta)) return res.status(403).json({ erro: 'Esta conta não está liberada para criação de campanhas pelo Sonar Digital.' });
    const idem = String(req.get('x-idempotencia') || '');
    if (!/^[\w:.-]{8,80}$/.test(idem)) return res.status(400).json({ erro: 'Falta a chave de segurança do pedido.' });
    try {
      const { mapa } = await contasDoTenant();
      if (!mapa.has(v.conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' });
    } catch { return res.status(502).json({ erro: 'Não consegui conferir a conta agora.' }); }
    const antiga = criacoes.get(idem);
    if (antiga && Date.now() - antiga.em < 24 * 3600 * 1000) { try { return res.json({ ok: true, repetido: true, ...(await antiga.promessa) }); } catch { /* falhou e foi desfeito: pode tentar de novo */ } }
    const t = Date.now();
    while (criadasRecentes.length && t - criadasRecentes[0] > 3600000) criadasRecentes.shift();
    if (criadasRecentes.length >= maxCriacoesHora) return res.status(429).json({ erro: 'Limite de criações por hora atingido. Tente mais tarde.' });
    criadasRecentes.push(t);
    const ops = { ler: (c, p, q) => deps.meta.lerDaConta(tenantId, c, p, q), escrever: (c, p, b) => deps.meta.escreverNaConta(tenantId, c, p, b), apagar: (c, id) => deps.meta.apagarDaConta(tenantId, c, id), formularios: (c, p) => deps.meta.formulariosDaPagina(tenantId, c, p) };
    const promessa = criarCampanhaPausada(ops, v);
    criacoes.set(idem, { em: t, promessa }); promessa.catch(() => criacoes.delete(idem));
    try {
      const r1 = await promessa;
      console.log(`[sonar-digital] campanha criada PAUSADA na conta ${v.conta}: ${r1.campanhaId} (${r1.anuncios.length} anuncio(s))`);
      res.json({ ok: true, ...r1 });
    } catch (err) {
      console.error(`[sonar-digital] criacao falhou na conta ${v.conta}: ${String(err.message).slice(0, 200)}${err.desfeito ? ' (o que foi criado foi apagado)' : ''}`);
      res.status(err.status && err.status < 500 ? err.status : 502).json({ erro: err.message, desfeito: !!err.desfeito });
    }
  });

  // ---- ativar / pausar / mudar orcamento de campanha existente (so conta liberada, so depois da aprovacao no Sonar) ----
  const alteracoes = new Map(); const alteradasRecentes = [];
  r.post('/api/sonar-digital/alterar-campanha', async (req, res) => {
    if (!ESCRITA.size) return res.status(403).json({ erro: 'As alterações de campanha estão desligadas na Lumia.' });
    let v; try { v = validarAlteracao(req.body, { maxDiario }); } catch (e) { return res.status(e.status || 400).json({ erro: e.message }); }
    if (!ESCRITA.has(v.conta)) return res.status(403).json({ erro: 'Esta conta não está liberada para alterações pelo Sonar Digital.' });
    const idem = String(req.get('x-idempotencia') || '');
    if (!/^[\w:.-]{8,80}$/.test(idem)) return res.status(400).json({ erro: 'Falta a chave de segurança do pedido.' });
    try { const { mapa } = await contasDoTenant(); if (!mapa.has(v.conta)) return res.status(403).json({ erro: 'Essa conta não pertence a este dono.' }); }
    catch { return res.status(502).json({ erro: 'Não consegui conferir a conta agora.' }); }
    const antiga = alteracoes.get(idem);
    if (antiga && Date.now() - antiga.em < 24 * 3600 * 1000) { try { return res.json({ ok: true, repetido: true, ...(await antiga.promessa) }); } catch { /* falhou: pode tentar de novo */ } }
    const t = Date.now(); while (alteradasRecentes.length && t - alteradasRecentes[0] > 3600000) alteradasRecentes.shift();
    if (alteradasRecentes.length >= 20) return res.status(429).json({ erro: 'Limite de alterações por hora atingido. Tente mais tarde.' });
    alteradasRecentes.push(t);
    const ops = { ler: (c, p, q) => deps.meta.lerDaConta(tenantId, c, p, q), escrever: (c, p, b) => deps.meta.escreverNaConta(tenantId, c, p, b) };
    const promessa = executarAlteracao(ops, v, { maxDiario }); alteracoes.set(idem, { em: t, promessa }); promessa.catch(() => alteracoes.delete(idem));
    try {
      const r1 = await promessa;
      console.log(`[sonar-digital] ${v.acao} na campanha ${v.campanhaId} (${v.conta}): ${r1.antes.status} -> ${r1.depois.status}`);
      res.json({ ok: true, ...r1 });
    } catch (err) {
      const detalhe = err.meta ? [err.meta.tituloUsuario, err.meta.mensagemUsuario].filter(Boolean).join(' — ') : '';
      console.error(`[sonar-digital] alteracao ${v.acao} falhou (${v.conta}): ${String(err.message).slice(0, 200)}`);
      res.status(err.status && err.status < 500 ? err.status : 502).json({ erro: `${err.status && err.status < 500 ? err.message : `O Meta recusou a alteração: ${String(err.message).slice(0, 250)}${detalhe ? ` | ${detalhe.slice(0, 300)}` : ''}`}`, desfeito: !!err.desfeito });
    }
  });

  return r;
}

// roteador "de verdade" (usado pelo server.js): carrega Meta e Evolution so na primeira chamada
let depsReais = null;
async function carregarDeps() {
  if (!depsReais) {
    const [meta, metricas, evo, tenants, wa, cliente] = await Promise.all([import('./metaads.js'), import('./metaMetricas.js'), import('./evolutionApi.js'), import('./tenants.js'), import('./whatsappInstances.js'), import('./anthropicClient.js')]);
    depsReais = {
      meta, normalizar: metricas.normalizarLinha, ia: cliente.anthropic,
      listarInstancias: () => evo.listarInstancias(),
      instanciaPertence: async (tenantId, nome) => (await tenants.resolverTenantPorInstancia(nome).catch(() => null)) === tenantId,
      configPadrao: (tenantId) => wa.obterConfig(tenantId),
      enviarWhatsapp: (instancia, numero, texto) => evo.enviarMensagemTextoPor(instancia, numero, texto),
    };
  }
  return depsReais;
}
const interno = express.Router();
let roteadorReal = null;
interno.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/sonar-digital')) return next();
  try {
    if (!roteadorReal) roteadorReal = criarRouter(await carregarDeps());
    roteadorReal(req, res, next);
  } catch (err) {
    console.error(`[sonar-digital] falha ao iniciar: ${err.message}`);
    res.status(500).json({ erro: 'Integração indisponível.' });
  }
});
export const router = interno;
