import 'dotenv/config';
import crypto from 'node:crypto';
import os from 'node:os';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chat, continuarAcaoLocal, limparConversa, iniciarSchedulerLembretes, iniciarSchedulerSaldoAnuncios, iniciarSchedulerRelatorioDiario, obterStatusAoVivo } from './cloudAgent.js';
import { synthesizeSpeechWithTimestamps } from './gemini.js';
import { synthesizeSpeechKokoro } from './kokoro.js';
import { synthesizeSpeechLumia, iniciarManutencaoDaVoz, estadoDaVoz } from './vozLumia.js';
import { transcrever } from './whisper.js';
import { sendTextMessage, downloadMedia } from './whatsapp.js';
import { obterArquivo } from './arquivosGerados.js';
import * as evolutionApi from './evolutionApi.js';
import { enviarMensagemTexto } from './evolutionApi.js';
import * as agenda from './agenda.js';
import * as googleCalendar from './googleCalendar.js';
import { listarContas as listarContasGoogle, removerConta as removerContaGoogle } from './googleAuth.js';
import * as instagram from './instagram.js';
import * as empresa from './empresa.js';
import * as importarConversas from './importarConversas.js';
import * as whatsappInstances from './whatsappInstances.js';
import * as autoAtendimento from './autoAtendimento.js';
import * as avisoLeads from './avisoLeads.js';
import * as autoArquivos from './autoAtendimentoArquivos.js';
import * as crm from './crm.js';
import * as chamadas from './chamadas.js';
import * as errosSistema from './errosSistema.js';
import * as sonar from './sonar.js';
import * as disparos from './disparos.js';
import * as clinicorp from './clinicorp.js';
import * as relatoriosProgramados from './relatoriosProgramados.js';
import * as tenants from './tenants.js';
import * as tenantConfig from './tenantConfig.js';
import * as metaAds from './metaads.js';
import * as resultadosClinica from './resultadosClinica.js';
import * as propostas from './propostas.js';
import * as relatorioGerador from './relatorioGerador.js';
import * as followUp from './followUp.js';
import * as clinicorpFollowUp from './clinicorpFollowUp.js';
import { iniciarSchedulerClinicorpFollowUp } from './clinicorpFollowUp.js';
import * as followUpInteligente from './followUpInteligente.js';
import * as lembretesConsulta from './lembretesConsulta.js';
import * as funilFU from './funilFollowUp.js';
import * as indicacoes from './indicacoes.js';
import * as blog from './blog.js';
import { pool } from './db.js';
import * as resgate from './resgate.js';
import * as orcAbertos from './orcAbertos.js';
import * as retorno from './retorno.js';
import * as metaSaude from './metaSaude.js';
import * as notificacoesApp from './notificacoesApp.js';
import * as tribo from './tribo.js';
import * as triboPosAgendamento from './triboPosAgendamento.js';
import * as indicacoesIA from './indicacoesIA.js';
import * as aniversariantes from './aniversariantes.js';
import * as escalaDentistas from './escalaDentistas.js';
import * as gestao from './gestao.js';
import * as gestaoStore from './gestaoStore.js';
import * as gestaoIa from './gestaoIa.js';
import * as gestaoRotina from './gestaoRotina.js';
import * as gestaoFontes from './gestaoFontes.js';
import * as gestaoLembretes from './gestaoLembretes.js';
import { iniciarSchedulerSecretaria } from './secretaria.js';
import { router as concienciaRouter } from './conciencia.js';
import { iniciarCerebroMae } from './cerebroMae.js';
import { ehErroDeCredito, creditoEsgotado, registrarFalhaCredito } from './alertaCreditos.js';
import * as saldoIA from './saldoIA.js';
import * as saldoVideos from './saldoVideos.js';
import * as cerebro from './cerebro.js';
import { router as cerebroMcpRouter } from './cerebroMcp.js';
import { router as ocaRouter } from './oca.js';
import { router as sonarDigitalRouter } from './sonarDigital.js';
import { router as recepcaoDigitalRouter } from './recepcaoDigital.js';
import { router as financeiroDigitalRouter } from './financeiroDigital.js';

const execAsync = promisify(exec);

// rede de seguranca global: desde o Node 15, uma promise rejeitada sem ".catch" em QUALQUER
// lugar do processo (um setInterval de sweep, um event listener, uma chamada "melhor esforco"
// que algum dia esquecer o .catch) derruba o processo INTEIRO por padrao - tirando o app do ar
// pra TODOS os tenants de uma vez por causa de um erro isolado que nem precisava ser fatal. Loga
// e segue rodando em vez de crashar - exceto uncaughtException, que deixa o processo num estado
// desconhecido demais pra confiar; ai sim deixa o Docker Swarm reiniciar um processo limpo.
errosSistema.instalarCapturaDeErros(); // todo console.error passa a ficar registrado (resumo diario no WhatsApp do dono)
process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection (processo continua rodando):', err);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception - reiniciando o processo:', err);
  process.exit(1);
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const app = express();
// limite maior que o padrao (100kb) pra caber fotos e audios em base64 anexados no chat;
// "verify" guarda o corpo cru da requisicao, necessario pra conferir a assinatura do
// webhook do WhatsApp (a Meta assina o payload exato, nao o objeto ja parseado)
app.use(express.json({
  limit: '20mb',
  verify: (req, res, buf) => { req.rawBody = buf; },
}));

// protege tudo (estaticos + api) com um token assinado por tenant (ver tenants.js), no lugar
// da senha unica compartilhada de antes - cada cliente faz login com usuario/senha proprios e
// recebe um token HMAC que carrega o tenantId; toda rota autenticada usa req.tenantId a partir
// daqui pra isolar os dados de cada cliente. O link fica publico na internet e essa versao
// mexe em orcamento real de anuncio e dado de paciente, entao nao pode ficar aberta pra
// qualquer um. Os webhooks do WhatsApp ficam de fora porque quem chama e a propria
// Meta/Evolution (nao da pra mandar nosso token) - eles se protegem sozinhos (assinatura HMAC /
// mapeamento de instancia pro tenant certo).
// prefixo de rota -> chave da aba (tenantConfig.TABS_VALIDAS) que a protege - usado logo
// abaixo pra bloquear no SERVIDOR um recurso que o admin restringiu pro cliente, nao so
// esconder a aba na tela (que sozinho nao impediria uma chamada direta na API)
const TAB_ROTA_PREFIXO = {
  agenda: '/api/agenda',
  whatsapp: '/api/whatsapp',
  crm: '/api/crm',
  auto: '/api/auto-atendimento',
  followUp: '/api/follow-up',
  followUpInteligente: '/api/fu-inteligente',
  funilFollowUp: '/api/funil-fu',
  indicacoes: '/api/indicacoes',
  resgateOrcamentos: '/api/resgate',
  disparos: '/api/disparos',
  aniversariantes: '/api/aniversariantes',
  gestaoGeral: '/api/gestao',
  relatorios: '/api/relatorios',
  geradorRelatorios: '/api/gerador-relatorios',
  integracoes: '/api/integracoes',
  instagram: '/api/instagram',
  empresa: '/api/empresa',
  escalaDentistas: '/api/escala-dentistas',
};

// endpoint MCP do Cerebro (Claude/ChatGPT/Cursor conectam aqui) - registrado ANTES do auth geral
// porque tem autenticacao propria (token crb_... do Cerebro, ver cerebroMcp.js), nao o token
// de login do app
app.use(cerebroMcpRouter);

// porta de LEITURA do app Oca Digital Lumia (app separado das clinicas): so le metricas do Meta ja filtradas. Tambem registrada
// ANTES do auth geral porque tem chave propria (OCA_API_KEY, ver oca.js) - sem a chave configurada responde 503.
app.use(ocaRouter);
// porta do app Sonar Digital Lumia (gestor de trafego): chave propria SONAR_DIGITAL_API_KEY, so leitura no Meta (ver sonarDigital.js)
app.use(sonarDigitalRouter);
// porta do app Recepcao Lumia (painel da recepcao): chave propria RECEPCAO_DIGITAL_API_KEY, so LEITURA da agenda do Clinicorp dos clientes liberados (ver recepcaoDigital.js)
app.use(recepcaoDigitalRouter);
// porta do app Financeiro Digital Lumia: chave propria FINANCEIRO_DIGITAL_API_KEY; Clinicorp so leitura e envio de PDF pelo WhatsApp da clinica (ver financeiroDigital.js)
app.use(financeiroDigitalRouter);

app.use(async (req, res, next) => {
  if (!process.env.SESSION_SECRET) return next(); // sem auth configurada, roda aberto (dev local sem Postgres)
  if (
    req.path === '/api/login' ||
    req.path === '/webhook/whatsapp' ||
    req.path === '/api/whatsapp-evolution/webhook' ||
    req.path === '/api/agenda/google/callback' ||
    // webhook do Instagram (quem chama e a Meta - protegido pela assinatura do app) e a volta do
    // login do Instagram (protegida pelo state assinado)
    req.path === '/api/instagram/webhook' ||
    req.path === '/api/instagram/callback' ||
    // servico externo reportando gasto de IA (protegido pelo proprio token x-uso-token, conferido no handler)
    req.path === '/api/saldo-ia/uso-externo' ||
    // scripts de geracao de video reportando gasto (protegido pelo x-uso-token, conferido no handler)
    req.path === '/api/saldo-videos/uso' ||
    // EventSource nativo do browser nao manda headers customizados - a senha vai por query
    // string aqui, e o proprio handler da rota confere ela antes de abrir o stream
    req.path === '/api/crm/eventos' ||
    // <img src>/<audio src> tambem nao mandam headers customizados - mesma solucao (senha via
    // query string, conferida dentro do proprio handler)
    req.path.startsWith('/api/crm/midia/') ||
    // pagina de proposta comercial (public/proposta.html) e publica, sem login - quem preenche
    // e o proprio Vivekananda direto no navegador, e quem le o link e o cliente em potencial
    req.path.startsWith('/api/propostas') ||
    // formulario publico de indicacao (link da clinica, protegido por token longo + honeypot + limite por IP)
    req.path.startsWith('/api/publico/indicacao/') ||
    // perguntas e respostas do blog publico (marketing da Lumia): honeypot + limite por IP no proprio modulo
    req.path.startsWith('/api/publico/blog/')
  ) return next();

  // /api/agenda/google/conectar e navegacao de pagina de verdade (o navegador redireciona pro
  // consentimento do Google), nao um fetch que consiga mandar header - o token vem por query
  // param SO nesse caso especifico, nunca como mecanismo geral de auth
  const provided = req.path === '/api/agenda/google/conectar' || req.path === '/api/instagram/conectar'
    ? req.query.token
    : req.header('x-app-password');

  const infoToken = tenants.verificarTokenInfo(provided);
  const tenantId = infoToken?.tenantId || null;
  if (tenantId) {
    req.tenantId = tenantId;
    req.operadorId = infoToken.colaboradorId; // 0 = o proprio dono da conta
    if (!(await tenants.sessaoValida(infoToken))) return res.status(401).json({ erro: 'sessao invalida - faca login de novo' });
    // conta desativada pelo admin: derruba a sessao NA HORA (o token continua "valido" por 30 dias, entao
    // so a assinatura nao basta) - o navegador do cliente entende `contaInativa` e desloga sozinho
    if (!(await tenants.estaAtivo(tenantId))) {
      return res.status(401).json({ erro: 'Sua conta foi desativada. Fale com o suporte para reativar o acesso.', contaInativa: true });
    }
    // so o acesso principal (dono) gerencia a equipe e as regras de distribuicao - colaborador nunca
    if (req.operadorId > 0) {
      const soDono = req.path.startsWith('/api/colaboradores')
        || (req.method !== 'GET' && (req.path.startsWith('/api/crm/distribuicao') || req.path.startsWith('/api/crm/clinicorp-followup')))
        || (req.method !== 'GET' && /^\/api\/whatsapp\/instancias\/[^/]+\/operador$/.test(req.path))
        || (req.method !== 'GET' && req.path === '/api/indicacoes/config')
        || (req.method !== 'GET' && req.path === '/api/resgate/config')
        || (req.method !== 'GET' && req.path === '/api/crm/resultados-metas');
      if (soDono) return res.status(403).json({ erro: 'so o acesso principal da conta pode fazer isso' });
    }
    const abaProtegida = Object.entries(TAB_ROTA_PREFIXO).find(([, prefixo]) => req.path.startsWith(prefixo));
    // Cerebro e recurso pago a parte: desligado por padrao pra todo cliente, so o admin liga
    // (tenant_config.cerebro_liberado) - por isso nao segue a regra de tabs_habilitadas, onde
    // "nada marcado" quer dizer "tudo liberado"
    if (req.path.startsWith('/api/cerebro')) {
      try {
        const tenant = await tenants.obterPorId(tenantId);
        if (!tenant?.super_admin && !(await cerebro.estaLiberado(tenantId))) {
          return res.status(403).json({ erro: 'o Cerebro de IA nao esta liberado pra sua conta' });
        }
      } catch (err) {
        return res.status(500).json({ erro: err.message });
      }
    }
    if (abaProtegida) {
      const [aba] = abaProtegida;
      try {
        const tenant = await tenants.obterPorId(tenantId);
        if (!tenant?.super_admin) {
          const habilitadas = await tenantConfig.obterTabsHabilitadas(tenantId);
          if (habilitadas && !habilitadas.includes(aba)) {
            return res.status(403).json({ erro: 'seu acesso nao inclui esse recurso' });
          }
        }
        // colaborador: so as ferramentas que o dono liberou pra ele
        if (req.operadorId > 0) {
          const tabsColab = await tenants.obterTabsColaborador(tenantId, req.operadorId);
          if (tabsColab && !tabsColab.includes(aba)) {
            return res.status(403).json({ erro: 'o acesso principal nao liberou esse recurso pra voce' });
          }
        }
      } catch (err) {
        console.error('Erro checando tabs habilitadas:', err.message);
      }
    }
    return next();
  }

  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ erro: 'sessao invalida - faca login de novo' });
  }
  next();
});

// ---------- colaborador: so mexe em lead que e dele (ou assume um da fila, sem operador) ----------
const ROTAS_GERENCIAIS = [/^\/api\/gestao/, /^\/api\/crm\/resultados/, /^\/api\/crm\/origem/, /^\/api\/crm\/ocultas/, /^\/api\/crm\/contatos-ocultos/];
app.use(async (req, res, next) => {
  if (!(req.operadorId > 0) || !req.tenantId) return next();
  const op = req.operadorId;
  const nega = (msg = 'esse lead nao e seu') => res.status(403).json({ erro: msg });
  try {
    const p = req.path;
    if (ROTAS_GERENCIAIS.some((r) => r.test(p))) return nega('esse relatorio e so do acesso principal');
    let m = p.match(/^\/api\/crm\/contatos\/(\d+)(?:\/(\w+))?$/);
    if (m) {
      const acao = m[2] || '';
      const { existe, atendenteId } = await crm.atendenteDoContatoId(req.tenantId, m[1]);
      if (!existe) return res.status(404).json({ erro: 'contato nao encontrado' });
      const meu = atendenteId === op;
      const livre = atendenteId === null || atendenteId === undefined;
      if (acao === 'atendente' && req.method === 'POST') {
        if (livre) {
          if (Number(req.body?.operadorId) !== op) return nega('so voce pode assumir um lead da fila');
          return (await crm.assumirAtomico(req.tenantId, Number(m[1]), op)) ? res.json({ ok: true }) : res.status(409).json({ erro: 'outro operador acabou de assumir esse lead' });
        }
        return meu ? next() : nega();
      }
      return meu ? next() : nega(livre ? 'assuma esse lead primeiro' : undefined);
    }
    m = p.match(/^\/api\/crm\/notas\/(\d+)$/);
    if (m && req.method === 'DELETE') {
      const { existe, atendenteId } = await crm.atendenteDaNota(req.tenantId, m[1]);
      return existe && atendenteId !== op ? nega() : next();
    }
    m = p.match(/^\/api\/crm\/base-contatos\/(\d+)$/);
    if (m && req.method === 'PUT') {
      const { existe, atendenteId } = await crm.atendenteDoContatoId(req.tenantId, m[1]);
      return existe && atendenteId !== op ? nega() : next();
    }
    if (p === '/api/crm/mensagens/midia' && req.method === 'POST') {
      return (await operadorPodeVer(req, String(req.body?.numero || ''), String(req.body?.instancia || ''), true)) ? next() : nega('essa conversa nao e sua');
    }
    m = p.match(/^\/api\/funil-fu\/leads\/(\d+)(?:\/|$)/);
    if (m) {
      const { existe, contatoId } = await funilFU.contatoDoLead(req.tenantId, m[1]);
      if (!existe) return next();
      const dono = contatoId ? await crm.atendenteDoContatoId(req.tenantId, contatoId) : { existe: false };
      return dono.existe && dono.atendenteId === op ? next() : nega();
    }
    if ((p === '/api/funil-fu/leads' || p === '/api/funil-fu/do-crm') && req.method === 'POST') {
      const contatoId = req.body?.contatoId;
      if (!contatoId) return nega('escolha um dos seus contatos');
      const dono = await crm.atendenteDoContatoId(req.tenantId, contatoId);
      return dono.existe && dono.atendenteId === op ? next() : nega();
    }
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!process.env.SESSION_SECRET) return res.json({ ok: true });
  try {
    const quem = await tenants.autenticarOperador(username, password);
    if (!quem) return res.json({ ok: false, contaInativa: await tenants.contaDesativadaComCredenciaisValidas(username, password).catch(() => false) });
    res.json({ ok: true, token: tenants.firmarToken(quem.tenantId, quem.colaboradorId) });
  } catch (err) {
    res.status(500).json({ ok: false, erro: err.message });
  }
});

// o app chama isso no carregamento da pagina pra confirmar que o token guardado ainda e
// valido (nao expirou) e pra saber o nome do tenant logado
app.get('/api/me', async (req, res) => {
  if (!req.tenantId) return res.status(401).json({ erro: 'nao autenticado' });
  try {
    const tenant = await tenants.obterPorId(req.tenantId);
    if (!tenant || !tenant.ativo) return res.status(401).json({ erro: 'tenant nao encontrado' });
    const tabsHabilitadas = await tenantConfig.obterTabsHabilitadas(tenant.id);
    const cerebroLiberado = !!tenant.super_admin || await cerebro.estaLiberado(tenant.id).catch(() => false);
    const operador = (await crm.listarOperadores(tenant.id).catch(() => [])).find((o) => o.id === (req.operadorId || 0)) || { id: 0, nome: tenant.nome };
    const [perfil, instancias, operadores] = await Promise.all([
      tenants.obterPerfil(tenant.id, req.operadorId || 0),
      tenants.listarInstanciasDoTenant(tenant.id).catch(() => []),
      crm.listarOperadores(tenant.id).catch(() => []),
    ]);
    const instanciaAtiva = (await whatsappInstances.obterConfig(tenant.id).catch(() => ({}))).instanciaAtiva || null;
    const ehDono = !(req.operadorId > 0);
    let tabsEfetivas = tabsHabilitadas;
    let operadoresVisiveis = operadores;
    if (ehDono) {
      // o dono enxerga as ferramentas de cada colaborador (pra "acompanhar" no formato dele)
      const colabs = await tenants.listarColaboradores(tenant.id).catch(() => []);
      const tabsDe = new Map(colabs.map((c) => [c.id, c.tabs || null]));
      operadoresVisiveis = operadores.map((o) => (o.id > 0 ? { ...o, tabs: tabsDe.get(o.id) || null } : o));
    } else {
      const tabsColab = await tenants.obterTabsColaborador(tenant.id, req.operadorId);
      if (tabsColab) tabsEfetivas = (tabsHabilitadas && tabsHabilitadas.length ? tabsColab.filter((t) => tabsHabilitadas.includes(t)) : tabsColab);
      operadoresVisiveis = operadores.filter((o) => o.id === req.operadorId);
    }
    res.json({ ehDono, tabsValidas: tenantConfig.TABS_VALIDAS, perfil, instancias, operadores: operadoresVisiveis, operadoresPorNumero: await tenants.operadoresPorNumero(tenant.id).catch(() => ({})), instanciaAtiva, euId: req.operadorId || 0, operador, tenantId: tenant.id, nome: tenant.nome, slug: tenant.slug, superAdmin: !!tenant.super_admin, verSaldoIa: !!tenant.super_admin || (!!tenant.ver_saldo_ia && ehDono), tabsHabilitadas: tabsEfetivas, permiteColaboradores: !!tenant.permite_colaboradores, cerebroLiberado });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// editar o proprio perfil (nome de exibicao + foto) - vale pra quem esta logado (dono ou colaborador)
app.put('/api/perfil', async (req, res) => {
  try {
    if (!req.tenantId) return res.status(401).json({ erro: 'nao autenticado' });
    await tenants.salvarPerfil(req.tenantId, req.operadorId || 0, { nome: req.body?.nome, foto: req.body?.foto });
    res.json({ ok: true, perfil: await tenants.obterPerfil(req.tenantId, req.operadorId || 0) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- Colaboradores (logins extras dentro da PROPRIA conta - qualquer tenant autenticado
// mexe so nos dele; o beneficio em si so o super_admin liga/desliga, ver /api/admin/tenants/:id/
// permite-colaboradores acima) ----------
app.get('/api/colaboradores', async (req, res) => {
  try {
    res.json({ colaboradores: await tenants.listarColaboradores(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/colaboradores', async (req, res) => {
  const { nome, username, senha } = req.body || {};
  try {
    const id = await tenants.criarColaborador(req.tenantId, { nome, username, senha });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.put('/api/colaboradores/:id/tabs', async (req, res) => {
  try {
    let tabs = req.body?.tabs;
    if (tabs !== null && tabs !== undefined) {
      if (!Array.isArray(tabs) || !tabs.length) return res.status(400).json({ erro: 'Marque pelo menos uma ferramenta.' });
      const daConta = await tenantConfig.obterTabsHabilitadas(req.tenantId);
      const permitidas = new Set(daConta && daConta.length ? daConta : tenantConfig.TABS_VALIDAS);
      tabs = [...new Set(tabs.map(String))];
      const invalida = tabs.find((t) => !permitidas.has(t));
      if (invalida) return res.status(400).json({ erro: `A ferramenta "${invalida}" nao faz parte do pacote da sua conta.` });
    } else tabs = null;
    await tenants.definirTabsColaborador(req.tenantId, Number(req.params.id), tabs);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/colaboradores/:id/ativo', async (req, res) => {
  try {
    await tenants.alternarColaboradorAtivo(req.tenantId, Number(req.params.id), !!req.body?.ativo);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/colaboradores/:id/redefinir-senha', async (req, res) => {
  const { novaSenha } = req.body || {};
  try {
    await tenants.redefinirSenhaColaborador(req.tenantId, Number(req.params.id), novaSenha);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/colaboradores/:id/senha', async (req, res) => {
  try {
    const senha = await tenants.obterSenhaVisivelColaborador(req.tenantId, Number(req.params.id));
    res.json({ senha });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/colaboradores/:id', async (req, res) => {
  try {
    await tenants.apagarColaborador(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.use(express.static(PUBLIC_DIR));

// landing page publica de venda (public/conheca.html) com endereco curto
app.get('/conheca', (req, res) => res.sendFile('conheca.html', { root: PUBLIC_DIR }));
// paginas de venda por palavra-chave (SEO), geradas por scripts/gerar-paginas-seo.mjs
app.get('/blog/:slug', (req, res, next) => (/^[a-z0-9-]+$/.test(req.params.slug) ? res.sendFile('blog/' + req.params.slug + '.html', { root: PUBLIC_DIR }, (e) => e && next()) : next()));
for (const slug of ['crm-para-clinicas', 'ia-para-whatsapp-de-clinicas', 'crm-para-empresas']) {
  app.get('/' + slug, (req, res) => res.sendFile(slug + '.html', { root: PUBLIC_DIR }));
}

// ---------- Indicacoes: formulario publico (public/indicacao.html) ----------
app.get('/indicacao/:token', (req, res) => res.sendFile('indicacao.html', { root: PUBLIC_DIR }));
app.get('/api/publico/indicacao/:token', async (req, res) => {
  try {
    const info = await indicacoes.infoPublica(req.params.token);
    if (!info) return res.status(404).json({ erro: 'Link inválido ou desativado.' });
    res.json(info);
  } catch (err) {
    res.status(500).json({ erro: 'Erro inesperado.' });
  }
});
app.post('/api/publico/indicacao/:token', async (req, res) => {
  try {
    res.json(await indicacoes.registrarPublico(req.params.token, req.body || {}, req.ip));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// apelido do BM do Meta (so dentro da Lumia): GET lista, PUT {nome, apelido} define (apelido vazio remove)
app.get('/api/meta-ads/apelidos-bm', async (req, res) => {
  try { res.json({ apelidos: await tenantConfig.obterApelidosBM(req.tenantId) }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.put('/api/meta-ads/apelidos-bm', async (req, res) => {
  try { res.json({ apelidos: await tenantConfig.definirApelidoBM(req.tenantId, req.body?.nome, req.body?.apelido) }); } catch (err) { res.status(400).json({ erro: err.message }); }
});

// ---------- Blog publico: perguntas dos visitantes (public/blog/*) e painel do dono (public/blog-admin.html) ----------
app.get('/api/publico/blog/perguntas', async (req, res) => {
  try { res.json({ perguntas: await blog.listarPublicas() }); } catch (err) { res.status(500).json({ erro: 'Erro inesperado.' }); }
});
app.post('/api/publico/blog/perguntas', async (req, res) => {
  try { res.json(await blog.registrarPergunta(req.body || {}, req.ip)); } catch (err) { res.status(400).json({ erro: err.message }); }
});
async function exigirDonoDoBlog(req, res) {
  const tenant = await tenants.obterPorId(req.tenantId).catch(() => null);
  if (!tenant?.super_admin || req.operadorId > 0) { res.status(403).json({ erro: 'Só o administrador responde o blog.' }); return false; }
  return true;
}
app.get('/api/blog-admin/perguntas', async (req, res) => {
  try { if (!(await exigirDonoDoBlog(req, res))) return; res.json({ perguntas: await blog.listarAdmin(req.query.status) }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
// WhatsApp que manda o aviso "sua pergunta foi respondida": o da conta do dono (super_admin), nunca de cliente
async function enviarAvisoDoBlog(numero, texto) {
  const dono = await pool.query('SELECT id FROM tenants WHERE super_admin = true ORDER BY id LIMIT 1');
  if (!dono.rows.length) throw new Error('conta do dono nao encontrada');
  return evolutionApi.enviarMensagemTexto(dono.rows[0].id, numero, texto);
}
const processarAvisosDoBlog = () => blog.processarAvisos(enviarAvisoDoBlog, { ehSemWhatsapp: evolutionApi.ehNumeroSemWhatsapp }).catch((err) => console.error('Aviso do blog:', err.message));
setInterval(processarAvisosDoBlog, 5 * 60 * 1000).unref?.();
async function donoDoBlog() {
  const dono = await pool.query('SELECT id FROM tenants WHERE super_admin = true ORDER BY id LIMIT 1');
  if (!dono.rows.length) throw new Error('conta do dono nao encontrada');
  return dono.rows[0].id;
}
async function registrarLeadDoBlog(perguntaId) {
  const q = await blog.dadosParaLead(perguntaId);
  if (!q) return;
  const tenantId = await donoDoBlog();
  const { instanciaAtiva } = await whatsappInstances.obterConfig(tenantId);
  const id = await crm.criarLeadDoBlog(tenantId, { numero: q.numero, nome: q.nome, instancia: instanciaAtiva, pergunta: q.pergunta, artigo: q.artigo });
  await blog.marcarLead(perguntaId, id);
}
app.post('/api/blog-admin/perguntas/:id/rascunho', async (req, res) => {
  try {
    if (!(await exigirDonoDoBlog(req, res))) return;
    res.json(await blog.gerarRascunho(req.params.id, { tenantId: await donoDoBlog() }));
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.post('/api/blog-admin/perguntas/:id/responder', async (req, res) => {
  try {
    if (!(await exigirDonoDoBlog(req, res))) return;
    const r = await blog.responder(req.params.id, req.body?.resposta, req.body?.publicar);
    res.json(r);
    registrarLeadDoBlog(req.params.id).catch((err) => console.error('Lead do blog no CRM:', err.message)); // so quem deixou telefone com autorizacao
    processarAvisosDoBlog(); // se estiver no horario (8h-20h), o aviso ao visitante sai agora; senao, no proximo ciclo
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.post('/api/blog-admin/perguntas/:id/reenviar-aviso', async (req, res) => {
  try { if (!(await exigirDonoDoBlog(req, res))) return; res.json(await blog.reenviarAviso(req.params.id)); processarAvisosDoBlog(); } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.post('/api/blog-admin/perguntas/:id/ocultar', async (req, res) => {
  try { if (!(await exigirDonoDoBlog(req, res))) return; res.json(await blog.ocultar(req.params.id, req.body?.oculta !== false)); } catch (err) { res.status(400).json({ erro: err.message }); }
});

// ---------- Proposta comercial (public/proposta.html) - link curto por id em vez de query string ----------
app.post('/api/propostas', async (req, res) => {
  try {
    const { doctorName, clinicName } = req.body || {};
    if (!doctorName || !clinicName) return res.status(400).json({ erro: 'nome do doutor e da clinica sao obrigatorios' });
    // uso direto do proprio Vivekananda em proposta.html, sem login - sempre "branded" (sem
    // tenant dono, sem marca propria)
    const id = await propostas.criar(null, req.body || {});
    res.json({ id });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/propostas/:id', async (req, res) => {
  try {
    const dados = await propostas.obter(req.params.id);
    if (!dados) return res.status(404).json({ erro: 'proposta nao encontrada' });
    res.json(dados);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// link curto que o cliente recebe (ex: lumia-marketing.com/p/A1b2C3) - serve o mesmo HTML da
// proposta, que busca os dados pelo id via /api/propostas/:id no carregamento
app.get('/p/:id', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'proposta.html'));
});

// ---------- Painel "Clientes" (provisionamento manual de tenant, so o dono/super_admin ve) ----------
// nao e self-serve de proposito (decisao explicita do usuario) - so quem ja tem super_admin=true
// consegue criar/gerenciar outros tenants; um cliente comum nem ve essa aba no app (o frontend
// esconde com base em /api/me.superAdmin), e o backend confere de novo aqui por seguranca.
// saldo da IA: o administrador OU uma conta que ele liberou (tenants.ver_saldo_ia, so o acesso principal - nunca colaborador)
async function exigirSaldoIa(req, res, next) {
  try {
    const tenant = await tenants.obterPorId(req.tenantId);
    if (!tenant?.super_admin && !(tenant?.ver_saldo_ia && !req.operadorId)) return res.status(403).json({ erro: 'so o administrador pode fazer isso' });
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}
async function exigirSuperAdmin(req, res, next) {
  try {
    const tenant = await tenants.obterPorId(req.tenantId);
    if (!tenant?.super_admin) return res.status(403).json({ erro: 'so o administrador pode fazer isso' });
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// saude da voz padrao da Lumia (qual motor esta falando, ultimo erro, versao do edge-tts)
app.get('/api/admin/voz-estado', exigirSuperAdmin, (req, res) => res.json(estadoDaVoz()));

app.get('/api/admin/tenants', exigirSuperAdmin, async (req, res) => {
  try {
    res.json({ tenants: await tenants.listarTenants() });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants', exigirSuperAdmin, async (req, res) => {
  const { nome, username, senha, slug } = req.body || {};
  if (!nome || !username || !senha) return res.status(400).json({ erro: 'nome, username e senha sao obrigatorios' });
  try {
    const id = await tenants.criarTenant({ nome, username, senha, slug });
    res.json({ ok: true, id });
  } catch (err) {
    // traduz o erro cru do Postgres (constraint de username unico) pra algo que a pessoa
    // entenda - inclusive quando o dono do username e um tenant marcado pra exclusao mas ainda
    // nao apagado de verdade (ele continua ocupando o username ate ser restaurado/purgado)
    const mensagem = err.code === '23505' && err.constraint === 'tenants_username_key'
      ? `Ja existe um cliente/assinante com o usuario "${username}" (pode estar marcado pra exclusao, ainda nao apagado de verdade - confira a lista). Escolha outro usuario.`
      : err.message;
    res.status(400).json({ erro: mensagem });
  }
});

app.post('/api/admin/tenants/:id/ativo', exigirSuperAdmin, async (req, res) => {
  const { ativo } = req.body || {};
  try {
    await tenants.definirAtivo(Number(req.params.id), !!ativo, { manual: true });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/senha', exigirSuperAdmin, async (req, res) => {
  const { novaSenha } = req.body || {};
  try {
    await tenants.redefinirSenha(Number(req.params.id), novaSenha);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// devolve a senha em texto legivel (pedido explicito do usuario) - so existe pra senha criada/
// redefinida depois dessa funcionalidade ter sido adicionada; conta antiga devolve senha: null
app.get('/api/admin/tenants/:id/senha', exigirSuperAdmin, async (req, res) => {
  try {
    const senha = await tenants.obterSenhaVisivel(Number(req.params.id));
    res.json({ senha });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// periodo de contratacao (acesso geral a Lumia) - 1 a 12 meses ou vitalicio (meses vazio/null);
// tambem reativa o tenant, e assim que se renova/desbloqueia alguem que tinha expirado
app.post('/api/admin/tenants/:id/acesso', exigirSuperAdmin, async (req, res) => {
  const { meses } = req.body || {};
  try {
    await tenants.definirAcessoCliente(Number(req.params.id), meses || null);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// quais abas/recursos esse cliente pode usar (ver tenantConfig.TABS_VALIDAS) - null/vazio
// libera tudo de novo
app.get('/api/admin/tenants/:id/tabs', exigirSuperAdmin, async (req, res) => {
  try {
    const habilitadas = await tenantConfig.obterTabsHabilitadas(Number(req.params.id));
    res.json({ tabsHabilitadas: habilitadas, tabsValidas: tenantConfig.TABS_VALIDAS });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// Cerebro de IA e liberado a parte (recurso pago) - ver cerebro.js
app.get('/api/admin/tenants/:id/cerebro', exigirSuperAdmin, async (req, res) => {
  try {
    res.json({ liberado: await cerebro.estaLiberado(Number(req.params.id)) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/cerebro', exigirSuperAdmin, async (req, res) => {
  try {
    await cerebro.definirLiberado(Number(req.params.id), !!req.body?.liberado);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/tabs', exigirSuperAdmin, async (req, res) => {
  const { tabs } = req.body || {};
  try {
    await tenantConfig.salvarTabsHabilitadas(Number(req.params.id), tabs);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// liga/desliga o beneficio de "esse cliente pode criar logins de colaborador pra propria
// equipe" - so o super_admin decide isso, por cliente (aba Clientes)
app.post('/api/admin/tenants/:id/permite-colaboradores', exigirSuperAdmin, async (req, res) => {
  try {
    await tenants.definirPermiteColaboradores(Number(req.params.id), !!req.body?.permitido);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// "apaga" o tenant - na verdade so MARCA pra exclusao (desativa na hora, apaga de verdade so
// depois de 30 dias sem ser restaurado - ver tenants.marcarParaExclusao). Usado tanto pra
// clientes da Lumia quanto assinantes do Gerador de Propostas (mesma tabela tenants).
app.delete('/api/admin/tenants/:id', exigirSuperAdmin, async (req, res) => {
  try {
    const apagarEm = await tenants.marcarParaExclusao(Number(req.params.id));
    res.json({ ok: true, apagarEm });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// desfaz uma marcacao pra exclusao (ou reativa um tenant desativado por qualquer outro motivo)
app.post('/api/admin/tenants/:id/restaurar', exigirSuperAdmin, async (req, res) => {
  try {
    await tenants.restaurarTenant(Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// apaga de vez NA HORA, sem esperar os 30 dias do "Apagar" normal - pedido explicito do usuario
// pra ter essa opcao disponivel em qualquer tenant (ex: duplicata/teste que ele ja tem certeza
// que quer sumir). Exige mandar o NOME do tenant de volta no corpo (o front pede pra digitar) -
// confere aqui de novo no servidor, nao so confia na confirmacao do navegador, exatamente pelo
// historico de perda de dados que motivou a exclusao suave em primeiro lugar.
app.delete('/api/admin/tenants/:id/definitivo', exigirSuperAdmin, async (req, res) => {
  try {
    const tenantId = Number(req.params.id);
    const tenant = await tenants.obterPorId(tenantId);
    if (!tenant) return res.status(404).json({ erro: 'tenant nao encontrado' });
    if ((req.body?.confirmarNome || '').trim() !== tenant.nome) {
      return res.status(400).json({ erro: 'nome de confirmacao nao bate - nada foi apagado' });
    }
    await tenants.apagarTenantDeVerdade(tenantId);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/admin/tenants/:id/integracoes', exigirSuperAdmin, async (req, res) => {
  try {
    res.json(await tenantConfig.obterResumo(Number(req.params.id)));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/integracoes/clinicorp', exigirSuperAdmin, async (req, res) => {
  const { apiUser, apiToken, subscriberId, defaultBusinessId } = req.body || {};
  if (!apiUser || !apiToken) return res.status(400).json({ erro: 'apiUser e apiToken sao obrigatorios' });
  try {
    await tenantConfig.salvarClinicorp(Number(req.params.id), { apiUser, apiToken, subscriberId, defaultBusinessId });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// codigo de acesso do Agendamento Online do Clinicorp (Configuracoes > Agendamento Online): habilita a IA a ver dias/horarios abertos e dias bloqueados
app.post('/api/admin/tenants/:id/integracoes/clinicorp-codigo', exigirSuperAdmin, async (req, res) => {
  try {
    await tenantConfig.salvarCodigoAcessoClinicorp(Number(req.params.id), req.body?.codigo);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/integracoes/metaads', exigirSuperAdmin, async (req, res) => {
  const { tokens } = req.body || {};
  if (!Array.isArray(tokens)) return res.status(400).json({ erro: 'tokens precisa ser uma lista de {label, token}' });
  try {
    await tenantConfig.salvarMetaAdsTokens(Number(req.params.id), tokens);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// adiciona UMA conta de anuncio sem apagar as outras; confere o token no Meta antes de guardar e devolve as contas que ele enxerga
app.post('/api/admin/tenants/:id/integracoes/metaads/adicionar', exigirSuperAdmin, async (req, res) => {
  try {
    const { label, token } = req.body || {};
    const tokenLimpo = String(token || '').trim();
    if (!String(label || '').trim() || !tokenLimpo) return res.status(400).json({ erro: 'Informe o nome da conta e o token.' });
    const contas = await metaAds.verificarToken(tokenLimpo);
    if (!contas.length) return res.status(400).json({ erro: 'O token é válido, mas não enxerga nenhuma conta de anúncios. Confira se a conta foi atribuída ao usuário do sistema no BM.' });
    // nao deixa duplicar: se todas as contas deste token ja estao conectadas por outro token, recusa
    const existentes = await metaAds.contasJaConectadas(Number(req.params.id), { ignorarLabel: label });
    const repetidas = contas.filter((c) => existentes.has(c.id));
    if (repetidas.length === contas.length) {
      const donos = [...new Set(repetidas.map((c) => existentes.get(c.id)))];
      return res.status(400).json({ erro: `Essas contas já estão conectadas (${repetidas.map((c) => c.nome).join('; ')}), pelo token "${donos.join('", "')}". Não adicionei para não duplicar.` });
    }
    const r = await tenantConfig.adicionarMetaAdsToken(Number(req.params.id), label, tokenLimpo);
    res.json({ ok: true, contas, jaExistiam: repetidas.map((c) => c.nome), ...r });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/admin/tenants/:id/integracoes/trello', exigirSuperAdmin, async (req, res) => {
  const { apiKey, token } = req.body || {};
  if (!apiKey || !token) return res.status(400).json({ erro: 'apiKey e token sao obrigatorios' });
  try {
    await tenantConfig.salvarTrello(Number(req.params.id), { apiKey, token });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Integracoes (aba "Integracoes" - qualquer tenant ve/gerencia so as PROPRIAS) ----------

app.get('/api/integracoes', async (req, res) => {
  try {
    const [status, google] = await Promise.all([
      tenantConfig.obterStatusIntegracoes(req.tenantId),
      googleCalendar.estaConectado(req.tenantId).catch(() => false),
    ]);
    let contasMetaAds = [];
    let avisoMetaAds = null;
    if (status.metaAds.conectado) {
      try {
        const desativadas = new Set(await tenantConfig.obterContasMetaAdsDesativadas(req.tenantId));
        const { contas, falhas } = await metaAds.listAdAccountsDetalhado(req.tenantId);
        if (falhas.length) avisoMetaAds = falhas.map((f) => `"${f.label}": ${f.erro}`).join(' | ');
        contasMetaAds = contas.map((c) => ({
          id: c.id,
          nome: c.name,
          empresa: c.empresa,
          ativa: !desativadas.has(c.id),
        }));
      } catch (err) {
        // conta configurada mas API falhou (token expirado etc) - devolve a lista vazia com o
        // erro pro front mostrar, em vez de quebrar a rota inteira
        return res.json({ ...status, google, contasMetaAds: [], erroMetaAds: err.message });
      }
    }
    res.json({ ...status, google, contasMetaAds, avisoMetaAds });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/integracoes/meta-ads/contas/:accountId/ativo', async (req, res) => {
  const { ativo } = req.body || {};
  try {
    await tenantConfig.definirContaMetaAdsAtiva(req.tenantId, req.params.accountId, !!ativo);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/integracoes/sistemas/:sistema/ativo', async (req, res) => {
  const { ativo } = req.body || {};
  try {
    await tenantConfig.definirIntegracaoAtiva(req.tenantId, req.params.sistema, !!ativo);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- Gerador de Propostas (public/gerador-propostas.html) - SO pra tenants cadastrados
// como assinante desse produto pela aba admin "Gerador de Propostas" (tenant_config.proposta_plano
// preenchido); um cliente comum da Lumia (proposta_plano null) e barrado com 403 aqui, mesmo
// logado, sem NENHUMA ligacao com esse produto. O plano em si (branded/white_label) so o
// super_admin muda. ----------

async function exigirAssinantePropostas(req, res, next) {
  try {
    const config = await tenantConfig.obterConfigProposta(req.tenantId);
    if (!config.plano) return res.status(403).json({ erro: 'essa conta nao tem acesso ao Gerador de Propostas' });
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

app.get('/api/minha-proposta/config', exigirAssinantePropostas, async (req, res) => {
  try {
    res.json(await tenantConfig.obterConfigProposta(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/minha-proposta/config', exigirAssinantePropostas, async (req, res) => {
  const { brandName, brandSubtitle, logoText, customDomain } = req.body || {};
  try {
    await tenantConfig.salvarMarcaProposta(req.tenantId, { brandName, brandSubtitle, logoText, customDomain });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/minha-proposta/propostas', exigirAssinantePropostas, async (req, res) => {
  try {
    res.json({ propostas: await propostas.listarPorTenant(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/minha-proposta/propostas/:id', exigirAssinantePropostas, async (req, res) => {
  try {
    const apagou = await propostas.deletar(req.tenantId, req.params.id);
    if (!apagou) return res.status(404).json({ erro: 'proposta nao encontrada' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/minha-proposta/propostas', exigirAssinantePropostas, async (req, res) => {
  const { doctorName, clinicName } = req.body || {};
  if (!doctorName || !clinicName) return res.status(400).json({ erro: 'nome do cliente e do negocio dele sao obrigatorios' });
  try {
    const marca = await tenantConfig.obterConfigProposta(req.tenantId);
    const id = await propostas.criar(req.tenantId, req.body || {}, marca);
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// modelo de conteudo proprio (Modo Editor de proposta.html, so pra assinantes white_label) -
// GET usa pro editor carregar o que ja foi salvo, POST salva a versao editada
app.get('/api/minha-proposta/template', exigirAssinantePropostas, async (req, res) => {
  try {
    res.json({ html: await tenantConfig.obterTemplateProposta(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/minha-proposta/template', exigirAssinantePropostas, async (req, res) => {
  try {
    const config = await tenantConfig.obterConfigProposta(req.tenantId);
    if (config.plano !== 'white_label') {
      return res.status(403).json({ erro: 'so disponivel no plano white label' });
    }
    await tenantConfig.salvarTemplateProposta(req.tenantId, (req.body || {}).html);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// admin-only: define se o assinante e "branded" (marca fixa Vivekananda) ou "white_label"
// (marca propria) - corresponde ao plano que ele pagou, nao e self-service
app.post('/api/admin/tenants/:id/proposta-plano', exigirSuperAdmin, async (req, res) => {
  const { plano } = req.body || {};
  try {
    await tenantConfig.definirPlanoProposta(Number(req.params.id), plano);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// aba admin "Propostas" - lista todo mundo com o plano do Gerador de Propostas de cada um,
// pra cadastrar/gerenciar os assinantes desse produto num lugar so
app.get('/api/admin/propostas-assinantes', exigirSuperAdmin, async (req, res) => {
  try {
    res.json({ assinantes: await tenantConfig.listarTenantsComPlano() });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// define o periodo de acesso (1-12 meses, ou vitalicio se "meses" vier vazio/null) e ja
// reativa o assinante - e assim que se renova/desbloqueia alguem que tinha expirado
app.post('/api/admin/tenants/:id/proposta-acesso', exigirSuperAdmin, async (req, res) => {
  const { meses } = req.body || {};
  try {
    await tenantConfig.definirAcessoProposta(Number(req.params.id), meses || null);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- Stats do sistema (painel do dashboard) ----------

const sessoesVistas = new Set();
let comandosProcessados = 0;

// mede uso de CPU comparando os contadores acumulados de os.cpus() em dois instantes - a
// API do Node nao da uma "porcentagem atual" pronta, so o total acumulado desde o boot
function medirUsoCpu() {
  const amostra = () => os.cpus().map((c) => ({ ocioso: c.times.idle, total: Object.values(c.times).reduce((s, v) => s + v, 0) }));
  const inicio = amostra();
  return new Promise((resolve) => {
    setTimeout(() => {
      const fim = amostra();
      let ociosoDelta = 0, totalDelta = 0;
      for (let i = 0; i < inicio.length; i++) {
        ociosoDelta += fim[i].ocioso - inicio[i].ocioso;
        totalDelta += fim[i].total - inicio[i].total;
      }
      resolve(totalDelta > 0 ? Math.round((1 - ociosoDelta / totalDelta) * 100) : 0);
    }, 200);
  });
}

// `df` so existe em Linux/Mac - em dev local no Windows (sem essa infra) devolve null em vez
// de quebrar o painel inteiro
async function medirDisco() {
  try {
    const { stdout } = await execAsync('df -Pk /');
    const linha = stdout.trim().split('\n')[1];
    const [, totalKb, usadoKb] = linha.split(/\s+/);
    return {
      usadoGB: Math.round((Number(usadoKb) / 1024 / 1024) * 10) / 10,
      totalGB: Math.round((Number(totalKb) / 1024 / 1024) * 10) / 10,
      percentual: Math.round((Number(usadoKb) / Number(totalKb)) * 100),
    };
  } catch {
    return null;
  }
}

app.get('/api/system-stats', async (req, res) => {
  try {
    const [cpuPercent, disco] = await Promise.all([medirUsoCpu(), medirDisco()]);
    const ramTotal = os.totalmem();
    const ramLivre = os.freemem();
    const ramUsada = ramTotal - ramLivre;

    res.json({
      cpuPercent,
      ram: {
        usadoGB: Math.round((ramUsada / 1024 ** 3) * 10) / 10,
        totalGB: Math.round((ramTotal / 1024 ** 3) * 10) / 10,
        percentual: Math.round((ramUsada / ramTotal) * 100),
      },
      disco,
      uptimeSegundos: Math.round(process.uptime()),
      comandosProcessados,
      sessoesAtivas: sessoesVistas.size,
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// prefixa o sessionId (gerado pelo proprio navegador, guardado no localStorage) com o tenant
// autenticado - nunca confia no cliente pra dizer "de qual tenant" e essa sessao, isso vem
// sempre do token verificado pelo middleware (req.tenantId). Mantem session_id globalmente
// unico como PK da tabela sessions sem precisar de chave composta.
function sessionIdDoTenant(req, sessionId) {
  return `t${req.tenantId}:${sessionId}`;
}

app.use(concienciaRouter); // aba ConciencIA (so o dono, ver conciencia.js)

app.post('/api/chat', async (req, res) => {
  const { message, sessionId, attachments } = req.body || {};
  const temAnexo = Array.isArray(attachments) && attachments.length > 0;
  if ((!message && !temAnexo) || !sessionId) {
    return res.status(400).json({ erro: 'message (ou attachments) e sessionId sao obrigatorios' });
  }

  try {
    const sessionIdCompleto = sessionIdDoTenant(req, sessionId);
    sessoesVistas.add(sessionIdCompleto);
    comandosProcessados++;
    // chat() devolve { reply } no caso normal, ou { reply: null, localAction } quando a
    // proxima coisa a fazer e uma acao no computador do usuario - o navegador que decide
    // rodar (via o agente local) e reporta o resultado em /api/local-action-result
    const resultado = await chat(req.tenantId, sessionIdCompleto, message, attachments);
    res.json(resultado);
  } catch (err) {
    console.error('Erro no chat:', err);
    if (ehErroDeCredito(err)) {
      registrarFalhaCredito().catch(() => {});
      return res.status(503).json({ erro: 'A IA está sem créditos na Anthropic no momento. Recarregue em console.anthropic.com → Plans & Billing que a Lumia volta a responder.' });
    }
    res.status(500).json({ erro: err.message });
  }
});

// o app faz polling nisso enquanto espera a resposta de /api/chat, pra mostrar um indicador
// na janela de conversa (pensando, rodando ferramenta, calculando, transcrevendo audio...) -
// leitura rapida em RAM, sem tocar no Postgres
app.get('/api/chat/status', (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId) return res.status(400).json({ erro: 'sessionId obrigatorio' });
  res.json(obterStatusAoVivo(sessionIdDoTenant(req, sessionId)) || { estado: null });
});

// o navegador chama isso depois de executar uma acao no computador do usuario (via agente
// local) - devolve o resultado real pra Claude continuar a conversa de onde parou
app.post('/api/local-action-result', async (req, res) => {
  const { sessionId, resultado } = req.body || {};
  if (!sessionId || resultado === undefined) {
    return res.status(400).json({ erro: 'sessionId e resultado sao obrigatorios' });
  }
  try {
    const saida = await continuarAcaoLocal(req.tenantId, sessionIdDoTenant(req, sessionId), resultado);
    res.json(saida);
  } catch (err) {
    console.error('Erro ao continuar acao local:', err);
    res.status(500).json({ erro: err.message });
  }
});

// baixa um arquivo gerado pela Lumia (PDF/Word/Excel/grafico/imagem) - protegido pelo mesmo
// middleware de senha do resto da API (o frontend busca via fetch com o header e monta o
// download no navegador, nao e um link direto clicavel, porque um <a href> comum nao manda
// o header x-app-password)
app.get('/api/arquivos/:id', (req, res) => {
  const item = obterArquivo(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Arquivo nao encontrado ou expirado (fica disponivel por 30min apos ser gerado)' });
  res.setHeader('Content-Type', item.mediaType);
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(item.nomeArquivo)}"`);
  res.send(item.buffer);
});

// apaga o historico da conversa de verdade (Postgres, nao so visualmente) - chamado pelo
// botao "Limpar" do app
app.post('/api/session/clear', async (req, res) => {
  const { sessionId } = req.body || {};
  if (!sessionId) return res.status(400).json({ erro: 'sessionId obrigatorio' });
  try {
    await limparConversa(req.tenantId, sessionIdDoTenant(req, sessionId));
    res.json({ ok: true });
  } catch (err) {
    console.error('Erro limpando sessao:', err);
    res.status(500).json({ erro: err.message });
  }
});

// devolve o audio (base64) + o alinhamento de tempo de cada caractere, pra sincronizar a
// legenda na tela com a fala de verdade
app.post('/api/tts', async (req, res) => {
  const { text } = req.body || {};
  if (!text) return res.status(400).json({ erro: 'text obrigatorio' });

  try {
    // mesma normalizacao usada no audio do auto-atendimento (moeda "R$"/"$" e hora "14h"/
    // "14:00h" faladas por extenso) - aqui ainda nao passava por nada antes, entao o Kokoro
    // podia ler o cifrao literal e soar como "real dolar" junto
    const textoFalado = autoAtendimento.prepararTextoParaAudio(text);
    // KOKORO_URL so existe nos ambientes com o Kokoro TTS auto-hospedado rodando ao lado (a
    // VPS) - voz fixa, sem cota nem custo por uso. Onde nao tem essa infra (ex: Render), cai
    // pro Gemini como estava antes.
    // voz padrao oficial da Lumia (Azure, pt-BR-ThalitaMultilingualNeural) quando configurada; senao
    // Kokoro (VPS) ou Gemini como antes - ver vozLumia.js
    const { audioBase64, alignment } = await synthesizeSpeechLumia(textoFalado, {
      kokoro: synthesizeSpeechKokoro,
      gemini: synthesizeSpeechWithTimestamps,
    });
    // devolve o texto normalizado tambem - o frontend usa ele (nao o "text" original) na
    // legenda final, senao a legenda mostraria "Real"/horas por extenso durante a fala e
    // "pularia" de volta pro "R$"/"14h" original no instante em que o audio termina
    res.json({ audio: audioBase64, alignment, textoFalado });
  } catch (err) {
    console.error('Erro no TTS:', err);
    res.status(500).json({ erro: err.message });
  }
});

// transcreve um audio gravado no navegador (fala -> texto) - usado pelo microfone do app web.
// Existe separado do /api/chat porque queremos mostrar pro usuario o texto que ele "falou"
// antes de mandar pra Lumia (mesma UX de digitar), em vez de mandar o audio direto sem o
// usuario ver o que foi entendido.
app.post('/api/transcribe', async (req, res) => {
  const { audioBase64, mediaType } = req.body || {};
  if (!audioBase64) return res.status(400).json({ erro: 'audioBase64 obrigatorio' });

  try {
    const buffer = Buffer.from(audioBase64, 'base64');
    const texto = await transcrever(buffer, mediaType || 'audio/webm');
    res.json({ text: texto });
  } catch (err) {
    console.error('Erro na transcricao:', err);
    res.status(500).json({ erro: err.message });
  }
});

// ---------- WhatsApp (Meta Cloud API) ----------

// handshake de verificacao que a Meta faz uma vez, quando voce configura o webhook no
// painel do app - so confirma que voce e dono do endpoint, devolvendo o "challenge" de volta
app.get('/webhook/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

// confere que a requisicao realmente veio da Meta (assinatura HMAC do corpo cru com o
// App Secret) - esse endpoint nao tem a senha do app, entao essa e a unica defesa contra
// alguem forjar uma mensagem falsa pra fazer a Lumia executar acoes.
function assinaturaWhatsappValida(req) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return true; // sem app secret configurado, pula a checagem (nao recomendado)
  if (!req.rawBody) return false;

  const assinatura = req.header('x-hub-signature-256') || '';
  const esperado = `sha256=${crypto.createHmac('sha256', secret).update(req.rawBody).digest('hex')}`;
  const a = Buffer.from(assinatura);
  const b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// so numeros na lista permitida podem conversar com a Lumia por aqui - ela age de verdade
// (cancela agendamento, consulta financeiro, etc), entao nao pode responder qualquer numero
// que mandar mensagem pro numero de WhatsApp do consultorio.
function numeroWhatsappPermitido(numero) {
  const lista = (process.env.WHATSAPP_ALLOWED_NUMBERS || '')
    .split(',').map((n) => n.trim()).filter(Boolean);
  if (lista.length === 0) return false; // sem lista configurada, nao permite ninguem
  return lista.includes(numero);
}

// canal legado (Meta Cloud API oficial, ao contrario do Evolution API que e o canal principal
// hoje) - ainda nao tem roteamento por tenant configuravel (WHATSAPP_ALLOWED_NUMBERS continua
// um env var global), entao fica fixo no tenant 1 por enquanto. Revisar se/quando outro tenant
// precisar desse canal especifico.
const TENANT_ID_WHATSAPP_META_LEGADO = 1;

async function processarMensagemWhatsapp(msg) {
  const from = msg.from;
  if (!numeroWhatsappPermitido(from)) return; // ignora silenciosamente numeros nao autorizados

  const tenantId = TENANT_ID_WHATSAPP_META_LEGADO;
  const sessionId = `t${tenantId}:whatsapp:${from}`;
  let texto = '';
  const attachments = [];

  if (msg.type === 'text') {
    texto = msg.text?.body || '';
  } else if (msg.type === 'image' || msg.type === 'audio') {
    try {
      const { buffer, mimeType } = await downloadMedia(msg[msg.type].id);
      attachments.push({ kind: msg.type, mediaType: mimeType, base64: buffer.toString('base64') });
      texto = msg[msg.type]?.caption || '';
    } catch (err) {
      await sendTextMessage(from, `Nao consegui baixar o arquivo que voce mandou: ${err.message}`);
      return;
    }
  } else {
    await sendTextMessage(from, 'Por aqui eu ainda so consigo analisar texto, imagem e audio - esse tipo de arquivo eu nao processo.');
    return;
  }

  if (!texto && attachments.length === 0) return;

  try {
    const resultado = await chat(tenantId, sessionId, texto, attachments);
    // controle do computador so funciona pelo navegador no proprio PC (precisa do agente
    // local) - por WhatsApp nao ha como executar isso, entao avisa em vez de travar
    if (resultado.localAction) {
      await sendTextMessage(from, 'Isso af envolve mexer no seu computador, e isso so funciona pelo app no proprio PC (nao da pra fazer por aqui pelo WhatsApp).');
      return;
    }
    await sendTextMessage(from, resultado.reply);
  } catch (err) {
    console.error('Erro no chat via WhatsApp:', err);
    await sendTextMessage(from, `Deu erro por aqui: ${err.message}`).catch(() => {});
  }
}

// a Meta espera um 200 rapido (senao ela reenvia a mesma mensagem varias vezes) - por isso
// respondemos na hora e processamos a mensagem de verdade depois, em segundo plano
app.post('/webhook/whatsapp', (req, res) => {
  if (!assinaturaWhatsappValida(req)) return res.sendStatus(401);
  res.sendStatus(200);

  const mensagens = req.body?.entry?.[0]?.changes?.[0]?.value?.messages || [];
  for (const msg of mensagens) {
    processarMensagemWhatsapp(msg).catch((err) => console.error('Erro ao processar mensagem do WhatsApp:', err));
  }
});

// ---------- WhatsApp (Evolution API - instancia propria e dedicada da Lumia) ----------
// diferente do webhook da Meta acima, esse fala com uma instancia do Evolution API (WhatsApp
// Web/Baileys) que ja roda na mesma VPS - sem as restricoes de janela de 24h/template da API
// oficial da Meta, entao da pra mandar lembrete e mensagem proativa a qualquer hora.

// extrai o numero (so digitos), o texto e o tipo de midia (se tiver) de uma mensagem no formato
// do Baileys - texto simples/resposta, ou imagem/audio/video (com ou sem legenda)
// o WhatsApp embrulha varios tipos de mensagem (temporaria, visualizacao unica, documento com
// legenda, editada) dentro de outro objeto - sem desembrulhar, essas mensagens pareciam vazias
// e sumiam do CRM
function desembrulharMensagem(msg) {
  let atual = msg || {};
  for (let n = 0; n < 4; n += 1) {
    const interna = atual.ephemeralMessage?.message
      || atual.viewOnceMessage?.message
      || atual.viewOnceMessageV2?.message
      || atual.viewOnceMessageV2Extension?.message
      || atual.documentWithCaptionMessage?.message
      || atual.editedMessage?.message
      || null;
    if (!interna) break;
    atual = interna;
  }
  return atual;
}

// messageTimestamp pode vir como numero (segundos) ou como objeto Long ({low, high}) conforme a
// versao do Evolution
// acima disso a mensagem e considerada "antiga" (entregue com atraso) e nao recebe resposta automatica
const MENSAGEM_ANTIGA_MS = 30 * 60 * 1000;

function horarioDaMensagem(data) {
  const bruto = data?.messageTimestamp;
  const seg = typeof bruto === 'object' && bruto !== null ? Number(bruto.low ?? bruto) : Number(bruto);
  return Number.isFinite(seg) && seg > 0 ? new Date(seg * 1000) : null;
}

function extrairMensagemEvolution(data) {
  const key = data?.key || {};
  // conversa 1-pra-1 nova do WhatsApp pode chegar como "@lid" (id interno, nao e telefone) - o
  // telefone real vem em remoteJidAlt quando o Evolution manda
  let remoteJid = key.remoteJid || '';
  if (remoteJid.endsWith('@lid') && key.remoteJidAlt) remoteJid = key.remoteJidAlt;
  const numero = remoteJid.split('@')[0];
  const msg = desembrulharMensagem(data?.message);
  const base = { numero, fromMe: !!key.fromMe, id: key.id || null, quando: horarioDaMensagem(data) };

  if (msg.imageMessage) return { ...base, texto: msg.imageMessage.caption || '', tipo: 'image' };
  if (msg.audioMessage) return { ...base, texto: '', tipo: 'audio' };
  if (msg.videoMessage) return { ...base, texto: msg.videoMessage.caption || '', tipo: 'video' };

  // tipos que nao sao texto nem midia que o app exibe: aparecem na conversa como uma linha
  // descritiva (espelho fiel do WhatsApp) mas NAO disparam resposta da IA (soEspelho)
  if (msg.documentMessage) {
    const d = msg.documentMessage;
    return { ...base, texto: `📄 Documento: ${d.fileName || d.title || 'arquivo'}${d.caption ? ` - ${d.caption}` : ''}`, tipo: 'text', soEspelho: true };
  }
  if (msg.stickerMessage) return { ...base, texto: '🙂 Figurinha', tipo: 'text', soEspelho: true };
  if (msg.locationMessage || msg.liveLocationMessage) {
    const l = msg.locationMessage || msg.liveLocationMessage;
    return { ...base, texto: `📍 Localização${l.name ? `: ${l.name}` : ''}${l.address ? ` - ${l.address}` : ''}`, tipo: 'text', soEspelho: true };
  }
  if (msg.contactMessage) return { ...base, texto: `👤 Contato: ${msg.contactMessage.displayName || ''}`.trim(), tipo: 'text', soEspelho: true };
  if (msg.contactsArrayMessage) return { ...base, texto: `👤 ${msg.contactsArrayMessage.contacts?.length || 0} contato(s) compartilhado(s)`, tipo: 'text', soEspelho: true };
  if (msg.pollCreationMessage || msg.pollCreationMessageV3) return { ...base, texto: `📊 Enquete: ${(msg.pollCreationMessage || msg.pollCreationMessageV3).name || ''}`.trim(), tipo: 'text', soEspelho: true };

  const texto = msg.conversation || msg.extendedTextMessage?.text || '';
  return { ...base, texto, tipo: 'text' };
}

// lead que clicou num anuncio de "clique pro WhatsApp" (Meta Ads): a primeira mensagem chega com o
// bloco externalAdReply (id do anuncio, titulo, link) dentro do contextInfo - o caminho muda conforme o
// tipo da mensagem, entao olha todos os lugares conhecidos
function extrairAnuncioDaMensagem(data) {
  const msg = desembrulharMensagem(data?.message);
  const contextos = [data?.contextInfo, msg.extendedTextMessage?.contextInfo, msg.imageMessage?.contextInfo, msg.videoMessage?.contextInfo, msg.audioMessage?.contextInfo, msg.documentMessage?.contextInfo, msg.buttonsResponseMessage?.contextInfo];
  for (const c of contextos) {
    const ad = c?.externalAdReply;
    if (ad) {
      return { sourceId: ad.sourceId ? String(ad.sourceId) : null, title: ad.title || null, body: ad.body || null, sourceUrl: ad.sourceUrl || null, ctwaClid: ad.ctwaClid || c.ctwaClid || null };
    }
  }
  return null;
}

// compara dois numeros de telefone ignorando formatacao (DDI "55" presente ou nao, o "9" extra
// de celular presente ou nao) - comparar string exata quebrava silenciosamente quando o numero
// admin era salvo sem o "55" na frente (formato facil de digitar errado na tela de config)
function normalizarTelefone(n) {
  return (n || '').replace(/\D/g, '');
}
// o "9" extra de celular fica ENTRE o DDD e o numero - comparar so os ultimos 10 digitos
// (slice(-10)) nao resolve isso, porque a presenca do 9 desloca todos os digitos que vem
// depois dele. Precisa separar DDD do numero pra so ai tirar o 9, senao "5582993220377" e
// "558293220377" (o mesmo numero, um com e outro sem o 9) nunca batem.
function numeroCanonicoBR(n) {
  let d = normalizarTelefone(n);
  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return d;
  const ddd = d.slice(0, 2);
  let local = d.slice(2);
  if (local.length === 9 && local[0] === '9') local = local.slice(1);
  return ddd + local;
}
function mesmoNumero(a, b) {
  const na = normalizarTelefone(a);
  const nb = normalizarTelefone(b);
  if (!na || !nb) return false;
  if (na === nb || na.slice(-10) === nb.slice(-10)) return true;
  return numeroCanonicoBR(a) === numeroCanonicoBR(b);
}

// ids das mensagens que a PROPRIA Lumia acabou de mandar pro numero do dono - quando o
// WhatsApp do dono e a mesma conta que a instancia da Lumia usa (o dono "conversa com ela
// mesma" no chat de "Mensagem para voce mesmo"), toda mensagem enviada por QUALQUER dispositivo
// dessa conta (inclusive as respostas que a propria Lumia manda) chega no webhook com
// fromMe:true - sem rastrear o que a gente mesma mandou, a resposta da Lumia seria reprocessada
// como se fosse uma nova pergunta do dono, entrando em loop infinito consigo mesma.
const idsEnviadosPorNos = new Set();
function lembrarEnviada(resposta) {
  const id = resposta?.key?.id;
  if (!id) return;
  idsEnviadosPorNos.add(id);
  if (idsEnviadosPorNos.size > 200) {
    idsEnviadosPorNos.delete(idsEnviadosPorNos.values().next().value);
  }
}

// baixa a midia (so imagem/audio - video fica de fora, arquivo grande e a aba CRM so mostra o
// icone mesmo) e ja guarda junto no CRM, pra dar pra ver/ouvir dias depois na aba CRM sem
// depender do WhatsApp/Evolution ainda ter o arquivo disponivel na hora que o dono for abrir.
// "melhor esforco": se o download falhar, ainda registra a mensagem (so sem midia, cai no
// icone de sempre) em vez de perder a mensagem inteira do historico do CRM.
async function registrarMensagemComMidia(tenantId, { numero, instancia, direcao, tipo, texto, nome, mensagemBruta, quando, waId, evitarEco, autor, origemAnuncio }) {
  let midiaBase64 = null;
  let midiaMimetype = null;
  if (tipo === 'image' || tipo === 'audio') {
    try {
      const midia = await evolutionApi.baixarMidiaMensagem(instancia, mensagemBruta);
      midiaBase64 = midia?.base64 || null;
      midiaMimetype = midia?.mimetype || null;
    } catch (err) {
      console.error('Erro baixando midia pro CRM:', err.message);
    }
  }
  await crm.registrarMensagem(tenantId, { numero, instancia, direcao, tipo, texto, nome, midiaBase64, midiaMimetype, quando, waId, evitarEco, autor, origemAnuncio });
}

// serializa o processamento de mensagens do MESMO contato (chave "tenantId:numero") - sem isso,
// duas mensagens do lead chegando perto uma da outra (bem comum: ele manda em varias bolhas
// seguidas) disparavam dois processarMensagem() em PARALELO, cada um lendo o historico da
// conversa ANTES do outro salvar - o ultimo a terminar sobrescrevia o historico do primeiro,
// entao aquele exchange sumia da memoria da IA (mesmo que a resposta tenha sido mandada de
// verdade pro contato). Fica bem mais provavel de acontecer com a espera configuravel antes de
// responder (Auto Atendimento), que estica a janela de sobreposicao de segundos pra minutos.
const filaPorContato = new Map();
function processarEmFila(chave, tarefa) {
  const anterior = filaPorContato.get(chave) || Promise.resolve();
  const atual = anterior.then(tarefa, tarefa);
  // guarda uma versao que nunca rejeita como "ultima da fila" - senao um erro numa mensagem
  // deixava toda mensagem SEGUINTE desse contato pra sempre "encadeada" numa promise rejeitada
  filaPorContato.set(chave, atual.catch(() => {}));
  return atual;
}

// ULTIMA CHECAGEM antes de qualquer resposta automatica: o contato foi pausado enquanto a resposta era pensada/esperava a vez? ou a conversa
// virou um LOOP (muitas respostas da IA em poucos minutos - normalmente e um robo do outro lado)? Devolve o motivo (e nao envia) ou null.
async function motivoParaNaoResponder(tenantId, numero, instancia) {
  if (await crm.estaPausado(tenantId, numero, instancia).catch(() => false)) return 'pausado';
  const n1 = await crm.respostasRecentesDaIA(tenantId, numero, instancia, 60).catch(() => 0);
  const n10 = n1 >= 8 ? n1 : await crm.respostasRecentesDaIA(tenantId, numero, instancia, 600).catch(() => 0);
  if (n1 >= 8 || n10 >= 30) {
    console.error(`[loop] IA pausada automaticamente (tenant ${tenantId}): ${n1} respostas em 1 min / ${n10} em 10 min para o mesmo contato - provavel robo do outro lado.`);
    try {
      const card = await crm.obterContato(tenantId, numero, instancia);
      if (card) {
        await crm.alternarAutoAtendimento(tenantId, card.id, true);
        await crm.criarNota(tenantId, card.id, { texto: '🤖 A IA foi PAUSADA automaticamente nesta conversa: respondeu muitas vezes em poucos minutos (provável robô ou loop do outro lado). Confira e reative se quiser.', autorNome: 'Sistema' });
      }
    } catch (err) { console.error('Erro pausando conversa em loop:', err.message); }
    return 'loop';
  }
  return null;
}

// gera e manda a resposta do Auto Atendimento pra um contato (presenca "digitando", IA, espera
// configurada, envio em texto/audio, registro no CRM). Usado pelo webhook (mensagem nova) e pelo
// verificador de pendentes (lead que escreveu fora do horario - retomarPendente=true). Quem chama
// e responsavel por serializar via processarEmFila.
async function atenderContato(tenantId, numero, instanciaDoWebhook, configAuto, { texto, tipo, data, retomarPendente = false, retomadaRetorno = null }) {
  if (!(await tenants.estaAtivo(tenantId))) return 'inativo'; // conta desativada: nao responde nada
  // conversa PAUSADA (ou em loop): nada de pensar nem responder - a checagem tambem se repete logo antes de enviar
  if (await motivoParaNaoResponder(tenantId, numero, instanciaDoWebhook)) return 'pausado';
  // "digitando..."/"gravando audio..." no WhatsApp expira sozinho depois de poucos segundos
  // (o app do contato esconde o indicador se nao renovar) - como pensar a resposta (chamar a
  // IA, rodar ferramenta de agenda/Clinicorp etc) pode levar bem mais que isso, reenvia o
  // sinal em loop ate o instante exato de mandar a mensagem de verdade, sem deixar "apagar" no
  // meio do caminho. Ja sabe de antemao se vai ser audio ou texto, pra mostrar o icone certo
  // desde o comeco (nao so "digitando" ate o fim e "gravando" so no ultimo segundo).
  const provavelAudio = await autoAtendimento.preverVaiSerAudio(tenantId, numero, tipo).catch(() => false);
  const tipoPresenca = provavelAudio ? 'recording' : 'composing';
  const manterPresenca = setInterval(() => {
    evolutionApi.enviarPresenca(instanciaDoWebhook, numero, tipoPresenca).catch(() => {});
  }, 4000);
  evolutionApi.enviarPresenca(instanciaDoWebhook, numero, tipoPresenca).catch(() => {});
  const inicioAtendimento = Date.now();

  try {
    // trava de seguranca: mesmo com os timeouts internos (Clinicorp, Evolution), algo
    // inesperado (ex: a propria API da Anthropic pendurada) ainda podia deixar o contato sem
    // resposta pra sempre - "travado" do lado de quem manda mensagem. Isso garante um limite
    // maximo de espera; se estourar, cai no catch abaixo e manda um aviso em vez de silencio.
    const resultado = await Promise.race([
      autoAtendimento.processarMensagem(tenantId, numero, instanciaDoWebhook, { texto, tipo, mensagemBruta: data, retomarPendente, retomadaRetorno }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Demorou demais pra gerar uma resposta (mais de 55s)')), 55000)),
    ]);
    if (!resultado) return;

    // espera minima configurada (aba Auto Atendimento) antes de mandar - a resposta ja esta
    // pronta aqui, mas so envia depois de completar esse tempo total desde a mensagem do lead
    // (descontando o que ja levou pra pensar), com uma variacao aleatoria de alguns segundos
    // pra nao ficar sempre no mesmo numero redondo. O "digitando"/"gravando audio" continua
    // renovando sozinho nesse meio tempo (setInterval acima), entao pro lead parece alguem
    // digitando de verdade, nao uma IA respondendo instantaneo.
    const esperaMinMs = (configAuto.respostaEsperaSegundos || 0) * 1000;
    if (esperaMinMs > 0) {
      const alvoMs = esperaMinMs + Math.floor(Math.random() * 3000);
      const faltaMs = alvoMs - (Date.now() - inicioAtendimento);
      if (faltaMs > 0) await new Promise((r) => setTimeout(r, faltaMs));
    }

    clearInterval(manterPresenca); // para de renovar bem no instante de mandar a mensagem

    // pausaram a conversa (ou ela virou loop) enquanto a resposta era pensada: descarta, nao envia
    if (await motivoParaNaoResponder(tenantId, numero, instanciaDoWebhook)) return 'pausado';

    if (resultado.respondeComAudio) {
      try {
        await autoAtendimento.enviarRespostaEmAudio(instanciaDoWebhook, numero, resultado.texto);
        crm.registrarMensagem(tenantId, { numero, instancia: instanciaDoWebhook, direcao: 'saida', tipo: 'audio', texto: resultado.texto, autor: 'ia' })
          .catch((err) => console.error('Erro registrando mensagem no CRM:', err.message));
        return;
      } catch (err) {
        console.error('Erro mandando resposta em audio, caindo pra texto:', err.message);
      }
    }
    await evolutionApi.enviarMensagemTextoPor(instanciaDoWebhook, numero, resultado.texto);
    crm.registrarMensagem(tenantId, { numero, instancia: instanciaDoWebhook, direcao: 'saida', tipo: 'text', texto: resultado.texto, autor: 'ia' })
      .catch((err) => console.error('Erro registrando mensagem no CRM:', err.message));
  } catch (err) {
    console.error('Erro no auto-atendimento via Evolution/WhatsApp:', err);
    // nunca deixa o contato literalmente sem resposta nenhuma por causa de um erro tecnico -
    // antes disso, um erro (Anthropic sobrecarregada, Clinicorp fora do ar etc) resultava em
    // silencio total, o que parecia a Lumia ter "travado" pra quem estava mandando mensagem
    // creditos da Anthropic acabaram: nao adianta pedir pro lead mandar de novo (ele so recebe um
    // pedido de desculpas a cada mensagem) - guarda a mensagem dele como pendente pra IA responder
    // sozinha quando o dono recarregar, e avisa o dono
    if (ehErroDeCredito(err)) {
      registrarFalhaCredito().catch(() => {});
      if (!retomarPendente && !retomadaRetorno) await autoAtendimento.guardarMensagemForaDoHorario(tenantId, numero, { texto, tipo }).catch(() => {});
      return 'sem-credito';
    }
    if (!retomadaRetorno) await evolutionApi.enviarMensagemTextoPor(instanciaDoWebhook, numero, 'Desculpa, tive um probleminha técnico aqui agora. Pode mandar sua mensagem de novo?').catch(() => {});
    return 'erro';
  } finally {
    clearInterval(manterPresenca);
  }
}

async function processarMensagemEvolution(instanciaDoWebhook, data) {
  // Status do WhatsApp (stories) chegam no webhook com remoteJid "status@broadcast" - e o
  // MESMO remoteJid pra QUALQUER contato que postou um status, nao um numero de contato de
  // verdade. Sem esse filtro, extrairMensagemEvolution() pegava "status" como se fosse o
  // numero, entao o status de contatos totalmente diferentes virava tudo UMA UNICA "conversa"
  // falsa (numero "status") misturada no CRM - bug real reportado pelo usuario. Ignora
  // qualquer coisa de "@broadcast" de proposito (inclui listas de transmissao tambem, mesmo
  // motivo: nao sao uma conversa 1-pra-1 de verdade).
  // GRUPOS (@g.us) e canais (@newsletter) tambem ficam de fora: nao sao um lead 1-pra-1 - antes,
  // um grupo virava um "card" com mensagens de varias pessoas misturadas (e a IA chegou a
  // responder dentro do grupo)
  if (/@(broadcast|g\.us|newsletter)$/.test(data?.key?.remoteJid || '')) return;

  // primeira coisa: descobre de qual tenant e essa instancia - sem mapeamento, ignora a
  // mensagem silenciosamente (mesmo padrao ja usado pra numero fora da allowlist). Isso
  // impede uma instancia nao cadastrada de "vazar" pra dentro de um tenant qualquer.
  const tenantId = await tenants.resolverTenantPorInstancia(instanciaDoWebhook);
  if (!tenantId) return;
  // cliente desativado: nada funciona pra ele - nem IA, nem CRM, nem espelho de mensagem
  if (!(await tenants.estaAtivo(tenantId))) return;

  const { numero, texto, tipo, fromMe, id, quando, soEspelho } = extrairMensagemEvolution(data);
  if (!numero) return;
  const { instanciaAtiva, numeroAdmin } = await whatsappInstances.obterConfig(tenantId);
  const ehNumeroAdmin = numeroAdmin && mesmoNumero(numero, numeroAdmin);

  if (tipo === 'text' && !texto) return; // reacao, apagar mensagem, etc - nada pra espelhar

  if (fromMe) {
    // eco confirmado de algo que a propria Lumia mandou (painel CRM ou auto-atendimento) -
    // esses dois caminhos ja registram a mensagem 'saida' no CRM no proprio ponto de envio,
    // entao so ignora aqui pra nao duplicar
    if (id && idsEnviadosPorNos.has(id)) { idsEnviadosPorNos.delete(id); return; }
    // fromMe sem ser eco rastreado, PRA UM CONTATO (nao o numero do dono): e o dono
    // respondendo manualmente pelo proprio WhatsApp de verdade (celular/WhatsApp Web), sem
    // passar pela Lumia nem pelo painel - registra no CRM como 'saida' pra a conversa la
    // ficar identica a conversa real (senao essas respostas manuais nunca apareciam no CRM).
    if (!ehNumeroAdmin) {
      registrarMensagemComMidia(tenantId, { numero, instancia: instanciaDoWebhook, direcao: 'saida', tipo, texto, mensagemBruta: data, quando, waId: id, evitarEco: true, autor: 'humano' })
        .catch((err) => console.error('Erro registrando mensagem manual (fromMe) no CRM:', err.message));
      return;
    }
    // fromMe pro proprio numero do dono (chat "Mensagem para voce mesmo") - continua nao
    // sendo uma conversa de CRM, e a conversa pessoal do dono com a Lumia
  }

  // espelha no CRM (Kanban) qualquer mensagem recebida de um contato que nao seja o proprio
  // dono, em qualquer instancia conectada - "best-effort", nunca trava o fluxo principal (a
  // resposta da Lumia) se o CRM der erro
  if (!ehNumeroAdmin) {
    registrarMensagemComMidia(tenantId, { numero, instancia: instanciaDoWebhook, direcao: 'entrada', tipo, texto, nome: data?.pushName, mensagemBruta: data, quando, waId: id, origemAnuncio: extrairAnuncioDaMensagem(data) })
      .catch((err) => console.error('Erro registrando mensagem no CRM:', err.message));
    disparos.registrarResposta(tenantId, numero, texto).catch(() => {}); // lead respondeu um disparo? (ou pediu pra sair)
  }

  // documento, figurinha, localizacao etc: ja foi espelhado no CRM acima, mas nao e algo que a IA
  // saiba responder - nao dispara nenhum atendimento automatico
  if (soEspelho) return;

  // MENSAGEM ANTIGA: o WhatsApp as vezes entrega de uma vez, horas depois (numero que ficou desconectado/reconectou), mensagens que o
  // paciente mandou de manha - a IA respondia tudo de madrugada, "do nada". A mensagem fica registrada no CRM (a equipe ve), mas NENHUM
  // motor automatico (auto-atendimento, follow-up, indicacoes) responde a uma mensagem com mais de 30 minutos. So responde quem fala AGORA.
  if (!ehNumeroAdmin && quando && Date.now() - quando.getTime() > MENSAGEM_ANTIGA_MS) {
    console.warn(`[webhook] mensagem antiga ignorada pela IA (tenant ${tenantId}, ${Math.round((Date.now() - quando.getTime()) / 60000)} min de atraso).`);
    return;
  }

  // mensagem do dono, na instancia pessoal ativa - conversa normal (todas as ferramentas,
  // memoria persistente, personalidade completa). Midia do dono continua so texto por
  // enquanto (esse caminho ja tinha essa limitacao antes do auto-atendimento existir).
  if (instanciaDoWebhook === instanciaAtiva && ehNumeroAdmin) {
    // no canal do dono: texto, audio (transcrito) e foto (comprovante, recado)
    if (!['text', 'audio', 'image'].includes(tipo)) return;
    try {
      const anexos = [];
      if (tipo !== 'text') {
        const midia = await evolutionApi.baixarMidiaMensagem(instanciaDoWebhook, data);
        if (!midia?.base64) throw new Error('não consegui baixar o arquivo que você mandou.');
        anexos.push({ kind: tipo, base64: midia.base64, mediaType: String(midia.mimetype || '').split(';')[0] });
      }
      const resultado = await chat(tenantId, `t${tenantId}:whatsapp-evo:${numero}`, texto, anexos);
      if (resultado.localAction) {
        lembrarEnviada(await enviarMensagemTexto(tenantId, numero, 'Isso aí envolve mexer no seu computador, e isso só funciona pelo app no próprio PC (não dá pra fazer por aqui pelo WhatsApp).'));
        return;
      }
      lembrarEnviada(await enviarMensagemTexto(tenantId, numero, resultado.reply));
    } catch (err) {
      console.error('Erro no chat via Evolution/WhatsApp:', err);
      if (ehErroDeCredito(err)) registrarFalhaCredito().catch(() => {});
      lembrarEnviada(await enviarMensagemTexto(tenantId, numero, ehErroDeCredito(err)
        ? '⚠️ Estou sem créditos na Anthropic agora, então não consigo responder. Recarregue em console.anthropic.com → Plans & Billing que eu volto na hora.'
        : `Deu erro por aqui: ${err.message}`).catch(() => {}));
    }
    return;
  }

  // numero responsavel pelas Indicacoes: SO a IA exclusiva dessa aba responde aqui (prompt/arquivos/memoria proprios),
  // nunca o Follow Up nem o Auto Atendimento normal. IA pausada/desligada = ninguem responde sozinho (a equipe atende).
  if (await indicacoesIA.ehNumeroDasIndicacoes(tenantId, instanciaDoWebhook).catch(() => false)) {
    return processarEmFila(`${tenantId}:${numero}`, async () => {
      try {
        await indicacoesIA.atender(tenantId, numero, instanciaDoWebhook, { texto, tipo });
      } catch (err) {
        console.error('Erro na IA das Indicacoes:', err);
        if (ehErroDeCredito(err)) registrarFalhaCredito().catch(() => {});
      }
    });
  }

  // se o card desse contato estiver na coluna "Follow Up" do CRM, quem responde e o motor de
  // Follow Up (followUp.js) - substitui 100% o auto-atendimento normal enquanto estiver nessa
  // coluna, pra nunca ter os dois motores respondendo a mesma conversa ao mesmo tempo. So volta
  // a usar o auto-atendimento normal se o lead demonstrar interesse (o proprio followUp.js move
  // o card pra "em_atendimento" nesse caso) ou for movido manualmente pra outra coluna.
  const cardCrm = await crm.obterContato(tenantId, numero, instanciaDoWebhook).catch(() => null);
  // funil "so sondagem" do Follow Up Inteligente: a resposta vai pra equipe, a IA nao responde
  if (await followUpInteligente.assumirPelaEquipe(tenantId, cardCrm, texto).catch((err) => { console.error('Erro passando conversa pra equipe:', err.message); return false; })) return;
  if (cardCrm?.etapa === 'follow_up') {
    if (cardCrm.auto_pausado) return;
    return processarEmFila(`${tenantId}:${numero}`, async () => {
      try {
        const resultado = await Promise.race([
          followUp.processarMensagem(tenantId, cardCrm.id, numero, instanciaDoWebhook, { texto, tipo }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Demorou demais pra gerar uma resposta (mais de 55s)')), 55000)),
        ]);
        if (!resultado) return;
        // o lead demonstrou interesse (o card ja foi pra "Em atendimento"): quem tem agenda/Clinicorp e cria o pre-agendamento e o
        // Auto Atendimento. Passa ESTA MESMA mensagem pra ele (senao o lead que ja escolheu dia e hora ficava sem o pre-agendamento
        // ate escrever de novo) e nao manda a resposta do Follow Up, que nao tem ferramenta de agenda.
        if (resultado.interesse) {
          const auto = await autoAtendimento.obterConfigEfetiva(tenantId).catch(() => null);
          const pausadoAgora = await crm.estaPausado(tenantId, numero, instanciaDoWebhook).catch(() => false);
          if (auto?.ativo && auto.instancia === instanciaDoWebhook && !pausadoAgora && autoAtendimento.dentroDoHorario(auto)) {
            await atenderContato(tenantId, numero, instanciaDoWebhook, auto, { texto, tipo, data });
            return;
          }
        }
        if (await motivoParaNaoResponder(tenantId, numero, instanciaDoWebhook)) return; // pausaram enquanto pensava (ou loop)
        await evolutionApi.enviarMensagemTextoPor(instanciaDoWebhook, numero, resultado.texto);
        crm.registrarMensagem(tenantId, { numero, instancia: instanciaDoWebhook, direcao: 'saida', tipo: 'text', texto: resultado.texto, autor: 'ia' })
          .catch((err) => console.error('Erro registrando mensagem no CRM:', err.message));
      } catch (err) {
        console.error('Erro no follow up via Evolution/WhatsApp:', err);
        // sem creditos da IA: avisa o dono e NAO manda pedido de desculpas pro paciente (a equipe ve a mensagem no CRM)
        if (ehErroDeCredito(err)) { registrarFalhaCredito().catch(() => {}); return; }
        await evolutionApi.enviarMensagemTextoPor(instanciaDoWebhook, numero, 'Desculpa, tive um probleminha técnico aqui agora. Pode mandar sua mensagem de novo?').catch(() => {});
      }
    });
  }

  // qualquer outro contato (nao o dono) - so responde se o auto-atendimento estiver ativo
  // NESSA instancia especifica; usa um motor totalmente separado (prompt/historico/ferramentas
  // proprios), nunca a conversa pessoal da Lumia
  const configAuto = await autoAtendimento.obterConfigEfetiva(tenantId);
  if (!configAuto.ativo || configAuto.instancia !== instanciaDoWebhook) return;
  // pausa pontual por conversa (aba CRM) - tem prioridade sobre a config global estar ativa;
  // a mensagem do contato ja foi registrada no CRM acima, so nao gera resposta automatica
  if (await crm.estaPausado(tenantId, numero, instanciaDoWebhook).catch(() => false)) return;
  // fora do horario de funcionamento configurado (aba Auto Atendimento): nao responde, so guarda
  // a mensagem no historico da IA (ja foi registrada no CRM acima)
  if (!autoAtendimento.dentroDoHorario(configAuto)) {
    return processarEmFila(`${tenantId}:${numero}`, () => autoAtendimento.guardarMensagemForaDoHorario(tenantId, numero, { texto, tipo })
      .catch((err) => console.error('Erro guardando mensagem fora do horario:', err.message)));
  }

  // serializado por contato (ver processarEmFila) - sem isso, duas mensagens seguidas do
  // mesmo lead rodavam processarMensagem() em paralelo e uma podia sobrescrever a memoria da
  // outra; com a espera configuravel antes de responder, a janela pra isso acontecer ficou
  // grande o suficiente pra ser bem provavel de acontecer de verdade
  return processarEmFila(`${tenantId}:${numero}`, () => atenderContato(tenantId, numero, instanciaDoWebhook, configAuto, { texto, tipo, data }));
}

// o Evolution API tambem espera resposta rapida - responde 200 na hora e processa depois
app.post('/api/whatsapp-evolution/webhook', (req, res) => {
  res.sendStatus(200);
  const evento = req.body?.event;
  const data = req.body?.data;
  // ligacao do WhatsApp (tocou/atendida/recusada/perdida/encerrada) - so registra, nunca responde
  if (evento === 'call') {
    tenants.resolverTenantPorInstancia(req.body?.instance)
      .then(async (tenantId) => {
        if (!tenantId || !(await tenants.estaAtivo(tenantId))) return;
        for (const ev of Array.isArray(data) ? data : [data]) await chamadas.registrarEventoChamada(tenantId, req.body.instance, ev);
      })
      .catch((err) => console.error('Erro registrando chamada:', err.message));
    return;
  }
  // status de entrega/leitura de mensagem (relatorio dos Disparos)
  if (evento === 'messages.update') {
    tenants.resolverTenantPorInstancia(req.body?.instance)
      .then(async (tenantId) => {
        if (!tenantId || !(await tenants.estaAtivo(tenantId))) return;
        await disparos.registrarStatusEntrega(tenantId, data);
      })
      .catch((err) => console.error('Erro registrando entrega de disparo:', err.message));
    return;
  }
  if (evento !== 'messages.upsert') return;
  if (!data) return;
  processarMensagemEvolution(req.body?.instance, data).catch((err) => console.error('Erro ao processar mensagem do Evolution:', err));
});

// ---------- Gestao de instancias do WhatsApp (trocar/reconectar numero pelo app) ----------

app.get('/api/whatsapp/status', async (req, res) => {
  try {
    const config = await whatsappInstances.obterConfig(req.tenantId);
    let conexao = null;
    try {
      conexao = await evolutionApi.statusConexaoInstancia(config.instanciaAtiva);
    } catch (err) {
      conexao = { instance: { state: 'erro', erro: err.message } };
    }
    res.json({ ...config, estado: conexao?.instance?.state || 'desconhecido' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// so mostra/deixa mexer nas instancias que pertencem AO TENANT LOGADO - o Evolution API por
// baixo e compartilhado entre todos os tenants, entao sem esse filtro um cliente conseguiria
// ver (e ate desconectar/reconectar) o WhatsApp de outro cliente
async function instanciaPertenceAoTenant(req, nome) {
  const dono = await tenants.resolverTenantPorInstancia(nome);
  return dono === req.tenantId;
}

app.get('/api/whatsapp/instancias', async (req, res) => {
  try {
    const permitidas = new Set(await tenants.listarInstanciasDoTenant(req.tenantId));
    const todas = await evolutionApi.listarInstancias();
    const [porNumero, operadores] = await Promise.all([tenants.operadoresPorNumero(req.tenantId), crm.listarOperadores(req.tenantId).catch(() => [])]);
    res.json({ operadores, instancias: todas.filter((i) => permitidas.has(i.nome)).map((i) => ({ ...i, operadorId: porNumero[i.nome] ?? null })) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/whatsapp/instancias/:nome/operador', async (req, res) => {
  try {
    res.json({ ok: true, ...(await crm.definirOperadorDoNumero(req.tenantId, req.params.nome, req.body?.operadorId)) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/whatsapp/instancias', async (req, res) => {
  const { nome } = req.body || {};
  if (!nome) return res.status(400).json({ erro: 'nome obrigatorio' });
  try {
    const resultado = await evolutionApi.criarInstancia(nome);
    // a instancia nasce ja vinculada a quem criou - sem isso ela ficaria "orfa" (sem tenant
    // nenhum mapeado) e nenhuma mensagem recebida nela seria roteada pra ninguem
    await tenants.mapearInstanciaParaTenant(nome, req.tenantId);
    res.json({ ok: true, qrcode: resultado?.qrcode?.base64 || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---- importar conversas recentes do WhatsApp conectado para o CRM (so o dono da conta) ----
const exigirDonoDaConta = (req, res) => {
  if (req.operadorId) { res.status(403).json({ erro: 'So o acesso principal da conta importa conversas.' }); return false; }
  return true;
};
app.get('/api/whatsapp/importar-conversas/previa', async (req, res) => {
  if (!exigirDonoDaConta(req, res)) return;
  try {
    res.json(await importarConversas.previa(req.tenantId, String(req.query.instancia || ''), String(req.query.periodo || 'mes')));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/whatsapp/importar-conversas/status', async (req, res) => {
  res.json(importarConversas.status(req.tenantId));
});
app.post('/api/whatsapp/importar-conversas/cancelar', async (req, res) => {
  if (!exigirDonoDaConta(req, res)) return;
  res.json(importarConversas.cancelar(req.tenantId));
});
app.post('/api/whatsapp/importar-conversas', async (req, res) => {
  if (!exigirDonoDaConta(req, res)) return;
  try {
    const { instancia, periodo, etapa, pausarIA } = req.body || {};
    res.json(await importarConversas.iniciar(req.tenantId, { instancia: String(instancia || ''), periodo: String(periodo || 'mes'), etapa: String(etapa || ''), pausarIA: pausarIA === true }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/whatsapp/qrcode/:nome', async (req, res) => {
  try {
    if (!(await instanciaPertenceAoTenant(req, req.params.nome))) {
      return res.status(403).json({ erro: 'Essa instancia nao pertence a essa conta.' });
    }
    // pedir QR numa instancia que ja esta conectada pode forcar o Evolution API a reiniciar o
    // socket dela - e foi exatamente isso (ou algo parecido) que causou uma desconexao real por
    // "conflict/device_removed" nessa mesma instancia. So gera QR de verdade quando precisa.
    const status = await evolutionApi.statusConexaoInstancia(req.params.nome).catch(() => null);
    if (status?.instance?.state === 'open') {
      return res.status(400).json({ erro: 'Essa instancia ja esta conectada - gerar um QR novo pode derrubar a conexao atual. So gera QR se ela estiver desconectada.' });
    }
    const resultado = await evolutionApi.obterQrCode(req.params.nome);
    res.json({ qrcode: resultado?.base64 || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/whatsapp/desconectar', async (req, res) => {
  const { nome } = req.body || {};
  if (!nome) return res.status(400).json({ erro: 'nome obrigatorio' });
  try {
    if (!(await instanciaPertenceAoTenant(req, nome))) {
      return res.status(403).json({ erro: 'Essa instancia nao pertence a essa conta.' });
    }
    await evolutionApi.desconectarInstancia(nome);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/whatsapp/ativar', async (req, res) => {
  const { nome } = req.body || {};
  if (!nome) return res.status(400).json({ erro: 'nome obrigatorio' });
  try {
    if (!(await instanciaPertenceAoTenant(req, nome))) {
      return res.status(403).json({ erro: 'Essa instancia nao pertence a essa conta.' });
    }
    await whatsappInstances.definirInstanciaAtiva(req.tenantId, nome);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/whatsapp/admin', async (req, res) => {
  const { numero } = req.body || {};
  if (!numero) return res.status(400).json({ erro: 'numero obrigatorio' });
  try {
    await whatsappInstances.definirNumeroAdmin(req.tenantId, numero);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Auto atendimento (persona/prompt isolado pra atender outros contatos) ----------

app.get('/api/auto-atendimento/config', async (req, res) => {
  try {
    res.json(await autoAtendimento.obterConfig(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/auto-atendimento/config', async (req, res) => {
  const { ativo, instancia, prompt, frequenciaAudio, audioSeReceberAudio, agendarClinicorp, agendarAgendaInterna, reiniciarAposHoras, agendamentoDiretoClinicorp, respostaEsperaSegundos, horaInicio, horaFim } = req.body || {};
  if (ativo && (!instancia || !prompt)) {
    return res.status(400).json({ erro: 'pra ativar, precisa escolher a instancia e escrever o prompt' });
  }
  try {
    await autoAtendimento.salvarConfig(req.tenantId, { ativo, instancia, prompt, frequenciaAudio, audioSeReceberAudio, agendarClinicorp, agendarAgendaInterna, reiniciarAposHoras, agendamentoDiretoClinicorp, respostaEsperaSegundos, horaInicio, horaFim });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// avisos de lead no WhatsApp do dono (avisoLeads.js): liga/desliga geral e por tipo, valendo na hora
app.get('/api/avisos-leads', async (req, res) => {
  try { res.json(await avisoLeads.obterConfig(req.tenantId)); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.post('/api/avisos-leads', async (req, res) => {
  try {
    const b = req.body || {}; const atual = await avisoLeads.obterConfig(req.tenantId);
    const bool = (v, padrao) => (typeof v === 'boolean' ? v : padrao);
    await avisoLeads.salvarConfig(req.tenantId, { ativo: bool(b.ativo, atual.ativo), novoLead: bool(b.novoLead, atual.novoLead), querAgendar: bool(b.querAgendar, atual.querAgendar), agendamento: bool(b.agendamento, atual.agendamento), interesse: bool(b.interesse, atual.interesse), instancia: atual.instancia });
    res.json({ ok: true, ...(await avisoLeads.obterConfig(req.tenantId)) });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});

// botao "resetar historico" do painel - apaga a memoria de conversa de TODOS os leads do
// tenant, entao o bot reinicia com todo mundo como se fosse a primeira conversa
app.post('/api/auto-atendimento/resetar-historico', async (req, res) => {
  try {
    const resultado = await autoAtendimento.resetarTodasSessoes(req.tenantId);
    res.json({ ok: true, ...resultado });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// arquivos de referencia que a Lumia pode mandar durante o auto-atendimento (PDF, imagem,
// video, audio) - sobem em base64 no corpo do JSON (o limite de 20mb do express.json ja cobre
// arquivos de tamanho razoavel pra esse uso)
app.get('/api/auto-atendimento/arquivos', async (req, res) => {
  try {
    res.json({ arquivos: await autoArquivos.listarArquivos(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/auto-atendimento/arquivos', async (req, res) => {
  const { nomeArquivo, descricao, mediaType, base64 } = req.body || {};
  if (!nomeArquivo || !descricao || !mediaType || !base64) {
    return res.status(400).json({ erro: 'nomeArquivo, descricao, mediaType e base64 sao obrigatorios' });
  }
  try {
    const id = await autoArquivos.salvarArquivo(req.tenantId, nomeArquivo, descricao, Buffer.from(base64, 'base64'), mediaType);
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/auto-atendimento/arquivos/:id', async (req, res) => {
  try {
    await autoArquivos.apagarArquivo(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Follow Up Inteligente (cards de follow-up por etapa do funil, cadencia em dias) ----------

// ---------- Funil Follow Up (Dia 0 a Dia 5, com tarefa diaria e alerta de retorno exclusivo) ----------
app.get('/api/funil-fu', async (req, res) => {
  try {
    const [leads, tarefas, instancias] = await Promise.all([
      funilFU.listarLeads(req.tenantId, req.query.instancia || ''),
      funilFU.obterTarefas(req.tenantId),
      tenants.listarInstanciasDoTenant(req.tenantId),
    ]);
    res.json({ dias: funilFU.DIAS, tarefas, leads: req.operadorId > 0 ? leads.filter((l) => l.atendenteId === req.operadorId) : leads, instancias });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/funil-fu/leads', async (req, res) => {
  try {
    res.json({ ok: true, id: await funilFU.adicionarLead(req.tenantId, req.body || {}) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/funil-fu/do-crm', async (req, res) => {
  try {
    res.json(await funilFU.adicionarDoCrm(req.tenantId, Number(req.body?.contatoId)));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/funil-fu/leads/:id/executar', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    await funilFU.executarTarefa(req.tenantId, req.params.id, perfil?.nome || 'Equipe');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/funil-fu/leads/:id/agenda', async (req, res) => {
  try {
    await funilFU.reprogramar(req.tenantId, req.params.id, req.body?.agenda);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/funil-fu/leads/:id', async (req, res) => {
  try {
    await funilFU.removerLead(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.put('/api/funil-fu/tarefas', async (req, res) => {
  try {
    await funilFU.salvarTarefas(req.tenantId, req.body?.tarefas);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- Saude das contas de anuncios do Meta (alertas diarios) ----------
app.get('/api/ads/saude', async (req, res) => {
  try {
    if (req.operadorId > 0) return res.status(403).json({ erro: 'so o acesso principal da conta pode ver isso' });
    res.json({ alertas: await metaSaude.listarAbertos(req.tenantId), ultima: await metaSaude.ultimaExecucao(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/ads/saude/verificar', async (req, res) => {
  try {
    if (req.operadorId > 0) return res.status(403).json({ erro: 'so o acesso principal da conta pode fazer isso' });
    const r = await metaSaude.verificarTenant(req.tenantId);
    res.json({ ok: true, ...r });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Resgate de orcamentos (aba: orcamentos aprovados inacabados, funil da CRM) ----------
// quando ha operador responsavel, so ele (e o acesso principal) acessa os dados dessa atividade
app.use('/api/resgate', async (req, res, next) => {
  try {
    if (!(req.operadorId > 0)) return next();
    const cfg = await resgate.obterConfig(req.tenantId);
    if (cfg.operador_id !== null && cfg.operador_id !== undefined && cfg.operador_id !== req.operadorId) {
      const op = (await crm.listarOperadores(req.tenantId).catch(() => [])).find((o) => o.id === cfg.operador_id);
      return res.status(403).json({ erro: `Esta atividade está com ${op?.nome || 'outro operador'}.`, bloqueado: true });
    }
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.get('/api/resgate', async (req, res) => {
  try {
    const cfg = await resgate.obterConfig(req.tenantId);
    const operadores = (await crm.listarOperadores(req.tenantId).catch(() => [])).filter((o) => o.id > 0);
    // primeira abertura: carga inicial no Clinicorp em segundo plano
    if (!cfg.ultima_sync) resgate.sincronizar(req.tenantId, { janelas: 6 }).catch((err) => console.error('[resgate] carga inicial:', err.message));
    res.json({
      etapas: resgate.ETAPAS, resultados: resgate.RESULTADOS,
      mensagem: cfg.msg_whatsapp || resgate.MSG_PADRAO, mensagemPersonalizada: !!cfg.msg_whatsapp,
      operadorId: cfg.operador_id, operadorNome: operadores.find((o) => o.id === cfg.operador_id)?.nome || null,
      operadores, podeEscolherOperador: !(req.operadorId > 0),
      ultimaSync: cfg.ultima_sync, resumoSync: cfg.ultimo_resumo, carregando: !cfg.ultima_sync,
      pacientes: await resgate.listar(req.tenantId),
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
// modo 2 da aba: quadro "Orcamentos em aberto" (mesmo prefixo /api/resgate = mesma liberacao por cliente e mesmo operador responsavel)
app.get('/api/resgate/aberto', async (req, res) => {
  try {
    const cfg = await resgate.obterConfig(req.tenantId);
    res.json({ etapas: orcAbertos.ETAPAS, ultimaSync: cfg.ultima_sync, pacientes: await orcAbertos.listar(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/resgate/aberto/:id/etapa', async (req, res) => {
  try {
    await orcAbertos.moverEtapa(req.tenantId, req.params.id, req.body?.etapa);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
// modo 3 da aba: Alertas de retorno (espelha CRM > Alertas de retorno do Clinicorp; lista por importacao). Mesmo prefixo /api/resgate:
// mesma liberacao por cliente e mesmo operador responsavel. Importar, trocar numero/operador padrao e tirar do funil: so o acesso principal.
const soDonoRetorno = (req, res) => { if (req.operadorId > 0) { res.status(403).json({ erro: 'so o acesso principal da conta pode fazer isso' }); return true; } return false; };
app.get('/api/resgate/retorno', async (req, res) => {
  try {
    const cfg = await retorno.obterConfig(req.tenantId);
    const operadores = (await crm.listarOperadores(req.tenantId).catch(() => [])).filter((o) => o.id > 0);
    res.json({
      etapas: retorno.ETAPAS, resultados: retorno.RESULTADOS,
      mensagem: cfg.msg_whatsapp || retorno.MSG_PADRAO, mensagemPersonalizada: !!cfg.msg_whatsapp,
      instancia: cfg.instancia, instancias: await tenants.listarInstanciasDoTenant(req.tenantId).catch(() => []),
      operadorId: cfg.operador_id, operadores, podeConfigurar: !(req.operadorId > 0),
      ultimaImportacao: cfg.ultima_importacao, resumo: cfg.ultimo_resumo ? JSON.parse(cfg.ultimo_resumo) : null,
      pacientes: await retorno.listar(req.tenantId),
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/importar', async (req, res) => {
  try {
    if (soDonoRetorno(req, res)) return;
    const resumo = await retorno.importar(req.tenantId, req.body?.linhas, { listaCompleta: req.body?.listaCompleta === true, usarEtapaClinicorp: req.body?.usarEtapaClinicorp === true });
    res.json({ ok: true, resumo });
    // quem entrou so com o nome (tela colada): ja busca um primeiro lote de telefones no Clinicorp, em segundo plano
    if (resumo.semTelefone) retorno.completarTelefones(req.tenantId, { limite: 8, automatico: true }).catch((err) => console.error('[retorno] completar telefones:', err.message));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
// le o texto copiado da tela "Alerta de Retorno" do Clinicorp (Ctrl+A / Ctrl+C) e devolve os pacientes encontrados (sem gravar nada)
app.post('/api/resgate/retorno/interpretar', async (req, res) => {
  try {
    const texto = String(req.body?.texto || '');
    if (texto.length > 400000) return res.status(400).json({ erro: 'O texto colado é grande demais.' });
    const lido = retorno.lerTextoClinicorp(texto);
    if (!lido.total) return res.status(400).json({ erro: 'Não encontrei nenhum alerta no texto. Abra CRC > Alerta de retorno no Clinicorp, aperte Ctrl+A, Ctrl+C e cole aqui.' });
    res.json({ ok: true, ...lido, etapas: retorno.ETAPAS });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
// busca no cadastro do Clinicorp o telefone de quem entrou so com o nome (lote pequeno por causa do limite de consultas)
app.post('/api/resgate/retorno/completar-telefones', async (req, res) => {
  try {
    if (soDonoRetorno(req, res)) return;
    res.json({ ok: true, ...(await retorno.completarTelefones(req.tenantId, { limite: 8, automatico: false })) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/manual', async (req, res) => {
  try {
    const { nome, telefone, motivo, dataAlerta } = req.body || {};
    res.json({ ok: true, resumo: await retorno.importar(req.tenantId, [{ nome, telefone, motivo, dataAlerta }], {}) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/resgate/retorno/config', async (req, res) => {
  try {
    if (soDonoRetorno(req, res)) return;
    const { operadorId, instancia, mensagem } = req.body || {};
    await retorno.salvarConfig(req.tenantId, { operadorId, instancia, mensagem }, await crm.listarOperadores(req.tenantId));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/:id/etapa', async (req, res) => {
  try {
    await retorno.moverEtapa(req.tenantId, req.params.id, req.body?.etapa);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/:id/tentativa', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json(await retorno.registrarTentativa(req.tenantId, req.params.id, { ...(req.body || {}), autor: perfil?.nome }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/:id/retorno', async (req, res) => {
  try {
    await retorno.definirRetorno(req.tenantId, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/resgate/retorno/:id/retorno', async (req, res) => {
  try {
    await retorno.limparRetorno(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/resgate/retorno/:id/notas', async (req, res) => {
  try {
    res.json({ notas: await retorno.listarNotas(req.tenantId, req.params.id), euId: req.operadorId || 0 });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/:id/notas', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, nota: await retorno.criarNota(req.tenantId, req.params.id, { texto: req.body?.texto, autorId: req.operadorId || 0, autorNome: perfil?.nome }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/resgate/retorno/notas/:id', async (req, res) => {
  try {
    await retorno.apagarNota(req.tenantId, Number(req.params.id), req.operadorId || 0);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/retorno/:id/atendente', async (req, res) => {
  try {
    if (soDonoRetorno(req, res)) return;
    await retorno.definirAtendente(req.tenantId, req.params.id, req.body?.operadorId ?? null);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/resgate/retorno/:id', async (req, res) => {
  try {
    if (soDonoRetorno(req, res)) return;
    await retorno.arquivar(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/atualizar', async (req, res) => {
  try {
    const cfg = await resgate.obterConfig(req.tenantId);
    if (cfg.ultima_sync && Date.now() - new Date(cfg.ultima_sync).getTime() < 10 * 60000) {
      return res.status(429).json({ erro: 'A última atualização foi há poucos minutos. O Clinicorp limita as consultas por hora - tente de novo em instantes.' });
    }
    res.json({ ok: true, ...(await resgate.sincronizar(req.tenantId, { janelas: 4 })) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/resgate/config', async (req, res) => {
  try {
    await resgate.definirOperador(req.tenantId, req.body?.operadorId, await crm.listarOperadores(req.tenantId));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/resgate/mensagem', async (req, res) => {
  try {
    await resgate.salvarMensagem(req.tenantId, req.body?.mensagem);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/:id/etapa', async (req, res) => {
  try {
    await resgate.moverEtapa(req.tenantId, req.params.id, req.body?.etapa);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/:id/tentativa', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json(await resgate.registrarTentativa(req.tenantId, req.params.id, { ...(req.body || {}), autor: perfil?.nome }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/resgate/:id/retorno', async (req, res) => {
  try {
    await resgate.definirRetorno(req.tenantId, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/resgate/:id/retorno', async (req, res) => {
  try {
    await resgate.limparRetorno(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.get('/api/resgate/:id/notas', async (req, res) => {
  try {
    res.json({ notas: await resgate.listarNotas(req.tenantId, req.params.id), euId: req.operadorId || 0 });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/resgate/:id/notas', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, nota: await resgate.criarNota(req.tenantId, req.params.id, { texto: req.body?.texto, autorId: req.operadorId || 0, autorNome: perfil?.nome }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/resgate/notas/:id', async (req, res) => {
  try {
    await resgate.apagarNota(req.tenantId, req.params.id, req.operadorId || 0);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Indicacoes (aba: indicador -> indicado, funil da CRM de indicacoes) ----------
app.get('/api/indicacoes', async (req, res) => {
  try {
    const [lista, config] = await Promise.all([indicacoes.listar(req.tenantId), indicacoes.obterConfig(req.tenantId)]);
    // numeros conectados da conta (com o operador de cada um) pra escolher o responsavel pelas Indicacoes
    const permitidas = new Set(await tenants.listarInstanciasDoTenant(req.tenantId).catch(() => []));
    const [evo, porNumero, operadores] = await Promise.all([evolutionApi.listarInstancias().catch(() => []), tenants.operadoresPorNumero(req.tenantId).catch(() => ({})), crm.listarOperadores(req.tenantId).catch(() => [])]);
    const numeros = evo.filter((i) => permitidas.has(i.nome) && !String(i.nome).startsWith('ig:')).map((i) => ({
      nome: i.nome, numero: i.numero || null, status: i.status || null,
      operadorId: porNumero[i.nome] ?? null, operadorNome: porNumero[i.nome] !== undefined ? (operadores.find((o) => o.id === porNumero[i.nome])?.nome || null) : null,
    }));
    res.json({ etapas: indicacoes.ETAPAS, origens: indicacoes.ORIGENS, resultados: indicacoes.RESULTADOS, etapasResp: indicacoes.ETAPAS_RESP, token: config.token, instancia: config.instancia, numeros, mensagens: { pedido: config.msg_pedido || indicacoes.MSG_PEDIDO_PADRAO, link: config.msg_link || indicacoes.MSG_LINK_PADRAO, personalizadas: !!(config.msg_pedido || config.msg_link) }, ...lista });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
// ---- IA exclusiva da aba Indicacoes ----
app.get('/api/indicacoes/ia', async (req, res) => {
  try {
    const [config, arquivos, cfgInd] = await Promise.all([indicacoesIA.obterConfig(req.tenantId), indicacoesIA.listarArquivos(req.tenantId), indicacoes.obterConfig(req.tenantId)]);
    res.json({ config, arquivos, promptPadrao: indicacoesIA.PROMPT_PADRAO, instancia: cfgInd.instancia });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.put('/api/indicacoes/ia/config', async (req, res) => {
  try {
    await indicacoesIA.salvarConfig(req.tenantId, { ativo: !!req.body?.ativo, prompt: req.body?.prompt });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/ia/ativo', async (req, res) => {
  try {
    await indicacoesIA.definirAtivo(req.tenantId, !!req.body?.ativo);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/ia/arquivos', async (req, res) => {
  try {
    const { nomeArquivo, base64, mediaType, descricao } = req.body || {};
    const id = await indicacoesIA.salvarArquivo(req.tenantId, { nomeArquivo, mediaType, descricao, buffer: Buffer.from(String(base64 || ''), 'base64') });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/ia/arquivos/:id', async (req, res) => {
  try {
    await indicacoesIA.apagarArquivo(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/ia-pausa', async (req, res) => {
  try {
    await indicacoesIA.pausarIndicado(req.tenantId, req.params.id, !!req.body?.pausada);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---- relatorio de ligacoes do numero responsavel pelas Indicacoes ----
app.get('/api/indicacoes/ligacoes', async (req, res) => {
  try {
    const cfg = await indicacoes.obterConfig(req.tenantId);
    if (!cfg.instancia) return res.status(400).json({ erro: 'Escolha primeiro o número responsável pelas Indicações.' });
    const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
    const ate = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.ate || '')) ? String(req.query.ate) : hoje;
    const de = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.de || '')) ? String(req.query.de) : new Date(Date.now() - 3 * 3600000 - 29 * 86400000).toISOString().slice(0, 10);
    res.json({ instancia: cfg.instancia, ...(await chamadas.relatorioChamadas(req.tenantId, { de, ate, instancia: cfg.instancia })) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/ligacoes', async (req, res) => {
  try {
    const cfg = await indicacoes.obterConfig(req.tenantId);
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    const b = req.body || {};
    const id = await chamadas.registrarChamadaManual(req.tenantId, { numero: b.numero, nome: b.nome, direcao: 'feita', status: b.status, duracaoSeg: b.duracaoSeg, quando: b.quando, operadorNome: perfil?.nome, obs: b.obs, instancia: cfg.instancia || 'manual' });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/ligacoes/:id', async (req, res) => {
  try {
    await chamadas.apagarChamada(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.put('/api/indicacoes/mensagens', async (req, res) => {
  try {
    await indicacoes.salvarMensagens(req.tenantId, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/indicacoes/config', async (req, res) => {
  try {
    await indicacoes.definirInstancia(req.tenantId, req.body?.instancia || null, await tenants.listarInstanciasDoTenant(req.tenantId));
    indicacoesIA.limparCacheNumero(req.tenantId);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    const r = await indicacoes.cadastrarIndicacao(req.tenantId, { ...(req.body || {}), origem: req.body?.origem, autor: perfil?.nome });
    res.json(r);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/importar', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, ...(await indicacoes.importarLista(req.tenantId, req.body?.linhas, perfil?.nome)) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/etapa', async (req, res) => {
  try {
    await indicacoes.moverEtapa(req.tenantId, req.params.id, req.body?.etapa);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.put('/api/indicacoes/:id', async (req, res) => {
  try {
    await indicacoes.editar(req.tenantId, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/:id', async (req, res) => {
  try {
    await indicacoes.apagar(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/tentativa', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json(await indicacoes.registrarTentativa(req.tenantId, req.params.id, { ...(req.body || {}), autor: perfil?.nome }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/retorno', async (req, res) => {
  try {
    await indicacoes.definirRetorno(req.tenantId, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/:id/retorno', async (req, res) => {
  try {
    await indicacoes.limparRetorno(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.get('/api/indicacoes/:id/notas', async (req, res) => {
  try {
    res.json({ notas: await indicacoes.listarNotas(req.tenantId, req.params.id), euId: req.operadorId || 0 });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/notas', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, nota: await indicacoes.criarNota(req.tenantId, req.params.id, { texto: req.body?.texto, autorId: req.operadorId || 0, autorNome: perfil?.nome }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/notas/:id', async (req, res) => {
  try {
    await indicacoes.apagarNota(req.tenantId, req.params.id, req.operadorId || 0);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/cadastrar-clinicorp', async (req, res) => {
  try {
    res.json(await indicacoes.cadastrarNoClinicorp(req.tenantId, req.params.id));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/respostas/:id/etapa', async (req, res) => {
  try {
    await indicacoes.moverEtapaResposta(req.tenantId, req.params.id, req.body?.etapa);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/indicacoes/respostas/:id/notas', async (req, res) => {
  try {
    res.json({ notas: await indicacoes.listarNotasResposta(req.tenantId, req.params.id), euId: req.operadorId || 0 });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/respostas/:id/notas', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, nota: await indicacoes.criarNotaResposta(req.tenantId, req.params.id, { texto: req.body?.texto, autorId: req.operadorId || 0, autorNome: perfil?.nome }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/respostas/:id/contatado', async (req, res) => {
  try {
    await indicacoes.marcarRespostaContatada(req.tenantId, req.params.id, req.body?.contatado !== false);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/indicacoes/respostas/:id', async (req, res) => {
  try {
    await indicacoes.apagarResposta(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/indicacoes/:id/conferir-clinicorp', async (req, res) => {
  try {
    res.json({ ok: true, ...(await indicacoes.conferirNoClinicorp(req.tenantId, req.params.id)) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/fu-inteligente/config', async (req, res) => {
  try {
    res.json(await followUpInteligente.obterConfig(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/config', async (req, res) => {
  try {
    await followUpInteligente.salvarConfig(req.tenantId, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/fu-inteligente/cards', async (req, res) => {
  try {
    res.json({ etapas: followUpInteligente.etapasSelecionaveis(), cards: await followUpInteligente.listarCards(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/cards', async (req, res) => {
  try {
    const r = await followUpInteligente.salvarCard(req.tenantId, req.body || {});
    res.json({ ok: true, ...r });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/fu-inteligente/cards/:id', async (req, res) => {
  try {
    await followUpInteligente.apagarCard(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/cards/:id/arquivos', async (req, res) => {
  const { ordem, nomeArquivo, mediaType, base64 } = req.body || {};
  if (!nomeArquivo || !mediaType || !base64) return res.status(400).json({ erro: 'nomeArquivo, mediaType e base64 sao obrigatorios' });
  try {
    res.json({ ok: true, arquivo: await followUpInteligente.salvarArquivo(req.tenantId, req.params.id, ordem, nomeArquivo, Buffer.from(base64, 'base64'), mediaType) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/fu-inteligente/arquivos/:id', async (req, res) => {
  try {
    await followUpInteligente.apagarArquivo(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---- Lembretes da consulta agendada (vivem na aba Follow Up Inteligente, mesmo prefixo = mesma liberacao de aba) ----
app.get('/api/fu-inteligente/lembretes', async (req, res) => {
  try {
    res.json({ config: await lembretesConsulta.obterConfig(req.tenantId), arquivos: await lembretesConsulta.listarArquivos(req.tenantId), consultas: await lembretesConsulta.listarConsultas(req.tenantId), profissionais: await lembretesConsulta.listarProfissionais(req.tenantId), agendadosSemConsulta: await lembretesConsulta.listarAgendadosSemConsulta(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/lembretes', async (req, res) => {
  try {
    await lembretesConsulta.salvarConfig(req.tenantId, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/lembretes/arquivos', async (req, res) => {
  const { marco, nomeArquivo, mediaType, base64, profissional } = req.body || {};
  if (!marco || !nomeArquivo || !mediaType || !base64) return res.status(400).json({ erro: 'marco, nomeArquivo, mediaType e base64 sao obrigatorios' });
  try {
    res.json({ ok: true, arquivo: await lembretesConsulta.salvarArquivo(req.tenantId, marco, nomeArquivo, Buffer.from(base64, 'base64'), mediaType, profissional || null) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// confirmacao e lembretes proprios por profissional (vale o do profissional do agendamento; sem config, o padrao da clinica)
app.post('/api/fu-inteligente/lembretes/profissionais', async (req, res) => {
  try {
    res.json({ ok: true, profissional: await lembretesConsulta.salvarProfissional(req.tenantId, req.body || {}) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/fu-inteligente/lembretes/profissionais/:chave', async (req, res) => {
  try {
    await lembretesConsulta.apagarProfissional(req.tenantId, req.params.chave);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// nomes dos profissionais do Clinicorp (pra escolher na tela); sem Clinicorp ou com o limite estourado devolve lista vazia (da pra digitar o nome)
const cacheProfissionaisLc = new Map();
app.get('/api/fu-inteligente/lembretes/profissionais-clinicorp', async (req, res) => {
  const c = cacheProfissionaisLc.get(req.tenantId);
  if (c && Date.now() - c.em < 10 * 60 * 1000) return res.json({ nomes: c.nomes });
  try {
    const lista = await clinicorp.listProfessionals(req.tenantId);
    const nomes = [...new Set((Array.isArray(lista) ? lista : []).map((p) => String(p.name || '').trim()).filter(Boolean))].sort();
    cacheProfissionaisLc.set(req.tenantId, { nomes, em: Date.now() });
    res.json({ nomes });
  } catch {
    res.json({ nomes: [] });
  }
});

app.delete('/api/fu-inteligente/lembretes/arquivos/:id', async (req, res) => {
  try {
    await lembretesConsulta.apagarArquivo(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/fu-inteligente/sugestao', async (req, res) => {
  try {
    res.json({ texto: await followUpInteligente.gerarSugestao(req.tenantId, req.body || {}) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Follow Up (reengajamento automatico de leads parados, na coluna "follow_up" do CRM) ----------

app.get('/api/follow-up/config', async (req, res) => {
  try {
    res.json(await followUp.obterConfig(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/follow-up/config', async (req, res) => {
  const { ativo, promptGeral, horaInicio, horaFim, modoResgate, promptResgate, reforcoAtivo, horaManha, horaTarde } = req.body || {};
  if (ativo && !promptGeral) {
    return res.status(400).json({ erro: 'pra ativar, escreva o script geral de como a IA deve se comportar' });
  }
  try {
    await followUp.salvarConfig(req.tenantId, { ativo, promptGeral, horaInicio, horaFim, modoResgate, promptResgate, reforcoAtivo, horaManha, horaTarde });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/follow-up/etapas', async (req, res) => {
  try {
    res.json({ etapas: await followUp.listarEtapas(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/follow-up/etapas/:ordem', async (req, res) => {
  const { dias, ativo, prompt } = req.body || {};
  try {
    await followUp.salvarEtapa(req.tenantId, req.params.ordem, { dias, ativo, prompt });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/follow-up/etapas/:ordem/arquivos', async (req, res) => {
  try {
    res.json({ arquivos: await followUp.listarArquivos(req.tenantId, req.params.ordem) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/follow-up/etapas/:ordem/arquivos', async (req, res) => {
  const { nomeArquivo, mediaType, base64 } = req.body || {};
  if (!nomeArquivo || !mediaType || !base64) {
    return res.status(400).json({ erro: 'nomeArquivo, mediaType e base64 sao obrigatorios' });
  }
  try {
    const id = await followUp.salvarArquivo(req.tenantId, req.params.ordem, nomeArquivo, Buffer.from(base64, 'base64'), mediaType);
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/follow-up/etapas/:ordem/arquivos/:id', async (req, res) => {
  try {
    await followUp.apagarArquivo(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Aniversariantes do mes (mensagem automatica de parabens, integrada ao Clinicorp) ----------

const mesDaQuery = (q) => {
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' }).split('-').map(Number);
  return { ano: Number(q.ano) || hoje[0], mes: Number(q.mes) || hoje[1] };
};

// Lumia Gestao Geral (app separado do gestor): leitura dos indicadores de cada setor. So o acesso
// principal da conta (rota gerencial) e so quem tem a ferramenta "gestaoGeral" liberada.
const gestaoErro = (res, err) => res.status(400).json({ erro: err.message });
const rotinaGestao = gestaoRotina.criarRotina({ ...gestaoStore, autoDiario: gestaoFontes.autoDiario });
gestaoFontes.iniciarScheduler();

// fontes reais do app de gestao: Clinicorp (sincronizado de hora em hora), Meta Ads e planilha do financeiro
const resumoFontes = (t, mes) => gestaoFontes.resumo(t, { mes, metricasMeta: (de, ate) => gestao.metaDoPeriodo(t, de, ate) });
app.get('/api/gestao/fontes', async (req, res) => {
  try { res.json(await resumoFontes(req.tenantId, req.query.mes)); } catch (err) { gestaoErro(res, err); }
});
app.post('/api/gestao/fontes/atualizar', async (req, res) => {
  try { await gestaoFontes.atualizarAgora(req.tenantId, req.body?.mes); res.json(await resumoFontes(req.tenantId, req.body?.mes)); } catch (err) { gestaoErro(res, err); }
});
app.post('/api/gestao/fontes/planilha', async (req, res) => {
  try { res.json(await gestaoFontes.importarPlanilha(req.tenantId, req.body || {})); } catch (err) { gestaoErro(res, err); }
});

// painel de um setor (vendas tem calculo proprio; os demais usam a definicao de indicadores)
app.get('/api/gestao/setor/:setor', async (req, res) => {
  try {
    const { setor } = req.params;
    if (!gestao.SETORES_COM_PAINEL.includes(setor)) return res.status(404).json({ erro: 'Setor desconhecido.' });
    const periodo = { de: req.query.de, ate: req.query.ate };
    if (setor === 'vendas') { periodo.metaDe = req.query.metaDe; periodo.metaAte = req.query.metaAte; }
    res.json(setor === 'vendas' ? await gestao.painelVendas(req.tenantId, periodo) : await gestao.painelSetor(req.tenantId, setor, periodo));
  } catch (err) { gestaoErro(res, err); }
});
// compatibilidade com a primeira versao do app
app.get('/api/gestao/vendas', async (req, res) => {
  try { res.json(await gestao.painelVendas(req.tenantId, { de: req.query.de, ate: req.query.ate })); } catch (err) { gestaoErro(res, err); }
});

// metas: catalogo de indicadores de todos os setores + valor atual (padrao ou o que o gestor salvou)
app.get('/api/gestao/metas', async (req, res) => {
  try {
    const catalogo = gestao.catalogoDeMetas();
    for (const [setor, def] of Object.entries(catalogo)) {
      const padroes = Object.fromEntries(def.indicadores.map((i) => [i.id, { meta: i.padrao, melhor: i.melhor }]));
      const metas = await gestaoStore.metasDoSetor(req.tenantId, setor, padroes);
      for (const i of def.indicadores) { i.meta = metas[i.id].meta; i.definida = metas[i.id].definida; }
    }
    res.json({ setores: catalogo });
  } catch (err) { gestaoErro(res, err); }
});
app.put('/api/gestao/metas', async (req, res) => {
  try {
    const { setor, indicador, valor } = req.body || {};
    await gestaoStore.salvarMeta(req.tenantId, setor, indicador, valor, gestao.indicadoresDoSetor(setor));
    res.json({ ok: true });
  } catch (err) { gestaoErro(res, err); }
});

// Meta Ads (so leitura): contas que o cliente enxerga e quais alimentam o painel de Vendas
app.get('/api/gestao/meta/contas', async (req, res) => {
  try { res.json(await gestao.contasMeta(req.tenantId)); } catch (err) { gestaoErro(res, err); }
});
app.put('/api/gestao/meta/contas', async (req, res) => {
  try {
    await gestao.salvarContasMeta(req.tenantId, req.body?.ids);
    res.json({ ok: true });
  } catch (err) { gestaoErro(res, err); }
});

// decisoes e tarefas
app.get('/api/gestao/decisoes', async (req, res) => {
  try { res.json({ decisoes: await gestaoStore.listarDecisoes(req.tenantId, { setor: req.query.setor || null }) }); } catch (err) { gestaoErro(res, err); }
});
app.post('/api/gestao/decisoes', async (req, res) => {
  try {
    const { setor, texto, responsavel, prazo } = req.body || {};
    res.json({ ok: true, decisao: await gestaoStore.criarDecisao(req.tenantId, setor, { texto, responsavel, prazo }) });
  } catch (err) { gestaoErro(res, err); }
});
app.patch('/api/gestao/decisoes/:id', async (req, res) => {
  try {
    const { texto, responsavel, prazo, situacao, resultado } = req.body || {};
    res.json({ ok: true, decisao: await gestaoStore.atualizarDecisao(req.tenantId, Number(req.params.id), { texto, responsavel, prazo, situacao, resultado }) });
  } catch (err) { gestaoErro(res, err); }
});
app.delete('/api/gestao/decisoes/:id', async (req, res) => {
  try { await gestaoStore.apagarDecisao(req.tenantId, Number(req.params.id)); res.json({ ok: true }); } catch (err) { gestaoErro(res, err); }
});

// IA da gestao: so leitura/sugestao. Custo atribuido a clinica (modulo 'gestao').
app.post('/api/gestao/ia/analisar', async (req, res) => {
  try {
    const { setor, de, ate } = req.body || {};
    if (!gestao.SETORES_COM_PAINEL.includes(setor)) return res.status(400).json({ erro: 'Setor invalido.' });
    res.json({ pontos: await gestaoIa.analisarSetor(req.tenantId, setor, { de, ate }) });
  } catch (err) { gestaoErro(res, err); }
});
app.post('/api/gestao/ia/perguntar', async (req, res) => {
  try {
    const { setor, pergunta, de, ate } = req.body || {};
    if (!gestao.SETORES_COM_PAINEL.includes(setor)) return res.status(400).json({ erro: 'Setor invalido.' });
    res.json({ resposta: await gestaoIa.perguntar(req.tenantId, setor, pergunta, { de, ate }) });
  } catch (err) { gestaoErro(res, err); }
});

// lancamento manual (indicadores sem integracao), por semana
app.put('/api/gestao/lancamentos', async (req, res) => {
  try {
    const { setor, indicador, valor, semana } = req.body || {};
    await gestaoStore.salvarLancamento(req.tenantId, setor, indicador, valor, semana, gestao.indicadoresManuais(setor));
    res.json({ ok: true });
  } catch (err) { gestaoErro(res, err); }
});

// rotina do gestor: checklist diario por setor, dia de cada setor, CRCs, metas em faixas, resultados do
// Comercial e o painel geral. Mesma logica do app (gestaoRotina.js), gravando no Postgres por tenant.
// lembretes do gestor no WhatsApp (so para o numero do proprio gestor, 07h-21h)
app.all(/^\/api\/gestao\/lembretes(\/(numero|\d+(\/testar)?))?$/, async (req, res) => {
  try {
    const caminho = req.path.slice('/api/gestao/'.length);
    const r = await gestaoLembretes.rotear(req.tenantId, req.method, caminho, req.body);
    if (r === undefined) return res.status(405).json({ erro: 'Metodo nao permitido.' });
    res.json(r);
  } catch (err) { gestaoErro(res, err); }
});

app.all(/^\/api\/gestao\/(.+)$/, async (req, res, next) => {
  const caminho = req.path.slice('/api/gestao/'.length);
  if (!gestaoRotina.ROTA_ROTINA_RE.test(caminho)) return next();
  try {
    const r = await gestaoRotina.rotearRotina(rotinaGestao, req.tenantId, req.method, caminho, req.query, req.body);
    if (r === undefined) return res.status(405).json({ erro: 'Metodo nao permitido.' });
    if (caminho === 'painel') r.indicadoresSemana = await gestao.resumoSemanalManual(req.tenantId).catch(() => ({}));
    res.json(r);
  } catch (err) { gestaoErro(res, err); }
});

app.get('/api/aniversariantes/config', async (req, res) => {
  try {
    res.json(await aniversariantes.obterConfig(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/aniversariantes/config', async (req, res) => {
  try {
    await aniversariantes.salvarConfig(req.tenantId, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/aniversariantes/mes', async (req, res) => {
  try {
    const { ano, mes } = mesDaQuery(req.query);
    res.json({ ano, mes, itens: await aniversariantes.listarMes(req.tenantId, ano, mes), totalAtraso: await aniversariantes.totalAtrasados(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/aniversariantes/sincronizar', async (req, res) => {
  try {
    const { ano, mes } = mesDaQuery(req.body || {});
    res.json({ ok: true, resumo: await aniversariantes.sincronizarMes(req.tenantId, ano, mes, { soHoje: req.body?.soHoje === true }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.patch('/api/aniversariantes/envios/:id', async (req, res) => {
  const { mensagem, status } = req.body || {};
  try {
    await aniversariantes.atualizarEnvio(req.tenantId, Number(req.params.id), { mensagem, status });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/aniversariantes/envios/:id/enviar', async (req, res) => {
  try {
    const r = await aniversariantes.enviarEnvio(req.tenantId, Number(req.params.id));
    res.json({ ok: true, avisos: r.avisos });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/aniversariantes/enviar-atrasados', async (req, res) => {
  try {
    const { ano, mes } = mesDaQuery(req.body || {});
    res.json({ ok: true, ...(await aniversariantes.enviarAtrasados(req.tenantId, ano, mes)) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// Escala dos Dentistas (planilha Google com vagas por dentista, atualizada 12h/18h) - rotas em escalaDentistas.js
app.use(escalaDentistas.router);

app.post('/api/aniversariantes/enviar-lote', async (req, res) => {
  try {
    res.json({ ok: true, ...(await aniversariantes.enviarLote(req.tenantId, req.body?.ids)) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// numero pelo qual os aniversarios saem (so os conectados da conta do cliente) e controle do envio em andamento
app.get('/api/aniversariantes/numeros', async (req, res) => {
  try {
    res.json(await aniversariantes.listarNumeros(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/aniversariantes/numero', async (req, res) => {
  try {
    await aniversariantes.definirInstanciaEnvio(req.tenantId, req.body?.nome);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/aniversariantes/envio', (req, res) => res.json(aniversariantes.statusEnvio(req.tenantId)));
for (const [acao, fn] of [['pausar', aniversariantes.pausarEnvio], ['continuar', aniversariantes.continuarEnvio], ['cancelar', aniversariantes.cancelarEnvio]]) {
  app.post(`/api/aniversariantes/envio/${acao}`, (req, res) => {
    try {
      res.json(fn(req.tenantId));
    } catch (err) {
      res.status(400).json({ erro: err.message });
    }
  });
}
app.post('/api/aniversariantes/teste', async (req, res) => {
  try {
    await aniversariantes.enviarTeste(req.tenantId, req.body?.numero);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/aniversariantes/arquivos', async (req, res) => {
  try {
    res.json({ arquivos: await aniversariantes.listarArquivos(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/aniversariantes/arquivos', async (req, res) => {
  const { nomeArquivo, mediaType, base64 } = req.body || {};
  if (!nomeArquivo || !mediaType || !base64) {
    return res.status(400).json({ erro: 'nomeArquivo, mediaType e base64 sao obrigatorios' });
  }
  try {
    const id = await aniversariantes.salvarArquivo(req.tenantId, nomeArquivo, Buffer.from(base64, 'base64'), mediaType);
    res.json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/aniversariantes/arquivos/:id', async (req, res) => {
  try {
    await aniversariantes.apagarArquivo(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Relatorios programados (aba "Relatorios") ----------

app.get('/api/relatorios/destinatarios', async (req, res) => {
  try {
    res.json({ destinatarios: await relatoriosProgramados.listarDestinatarios(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/relatorios/destinatarios', async (req, res) => {
  const { numero } = req.body || {};
  if (!numero) return res.status(400).json({ erro: 'numero obrigatorio' });
  try {
    const id = await relatoriosProgramados.adicionarDestinatario(req.tenantId, numero);
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/relatorios/destinatarios/:id', async (req, res) => {
  try {
    await relatoriosProgramados.removerDestinatario(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/relatorios/configs', async (req, res) => {
  try {
    res.json({ configs: await relatoriosProgramados.obterConfigs(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/relatorios/configs/:tipo', async (req, res) => {
  const { ativo, frequencia, horaEnvio, instancia } = req.body || {};
  try {
    if (instancia && !(await instanciaPertenceAoTenant(req, instancia))) {
      return res.status(403).json({ erro: 'Essa instancia nao pertence a essa conta.' });
    }
    await relatoriosProgramados.salvarConfig(req.tenantId, req.params.tipo, { ativo, frequencia, horaEnvio, instancia });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// manda o relatorio na hora, pra todos os destinatarios cadastrados - usado pelo botao
// "Enviar agora" da aba, sem esperar a data programada
app.post('/api/relatorios/enviar-agora/:tipo', async (req, res) => {
  try {
    const resultado = await relatoriosProgramados.enviarRelatorioAgora(req.tenantId, req.params.tipo);
    res.json({ ok: true, ...resultado });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Gerador de Relatorios (aba dedicada, relatorio HTML com IA + temas de cor) ----------

// ---------- Saldo dos videos (API do Google: video, musica, imagem - estimativa, ver saldoVideos.js) ----------
app.get('/api/saldo-videos', exigirSaldoIa, async (req, res) => {
  try {
    res.json(await saldoVideos.obterSituacao());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/saldo-videos', exigirSaldoIa, async (req, res) => {
  const num = (v) => (v === undefined || v === null || v === '' ? undefined : Number(String(v).replace(',', '.')));
  const saldoBrl = num(req.body?.saldoBrl);
  const limiteAlertaBrl = num(req.body?.limiteAlertaBrl);
  const veoUsdSegundo = num(req.body?.veoUsdSegundo);
  const fatorBrl = num(req.body?.fatorBrl);
  if ([saldoBrl, limiteAlertaBrl, veoUsdSegundo, fatorBrl].some((v) => v !== undefined && (!Number.isFinite(v) || v < 0 || v > 1e6))) {
    return res.status(400).json({ erro: 'valores invalidos (use numeros, ex.: 25 ou 12,50)' });
  }
  try {
    res.json(await saldoVideos.definirSaldo({ saldoBrl, limiteAlertaBrl, veoUsdSegundo, fatorBrl }));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/saldo-videos/recarga', exigirSaldoIa, async (req, res) => {
  try {
    res.json(await saldoVideos.registrarRecarga({ valorBrl: String(req.body?.valorBrl ?? '').replace(',', '.') }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// cada geracao feita fora do app (body: modelo, quantidade, custoUsd?, usageMetadata?, projeto, descricao, tenantId?);
// com { resumo: true, projeto } manda no WhatsApp o resumo do lote
app.post('/api/saldo-videos/uso', async (req, res) => {
  if (!saldoVideos.tokenUsoValido(req.header('x-uso-token'))) return res.status(401).json({ erro: 'token invalido' });
  try {
    if (req.body?.resumo) return res.json(await saldoVideos.avisarResumoProjeto({ projeto: req.body.projeto }));
    res.json(await saldoVideos.registrarGeracao(req.body || {}));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/saldo-videos/token-uso', exigirSaldoIa, (req, res) => res.json({ token: saldoVideos.tokenUso() }));

// ---------- Saldo da IA (creditos da Anthropic - estimativa, ver saldoIA.js; so o super_admin) ----------
app.get('/api/saldo-ia', exigirSaldoIa, async (req, res) => {
  try {
    res.json(await saldoIA.obterSituacao());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/saldo-ia', exigirSaldoIa, async (req, res) => {
  const num = (v) => (v === undefined || v === null || v === '' ? undefined : Number(String(v).replace(',', '.')));
  const saldoUsd = num(req.body?.saldoUsd);
  const limiteAlertaUsd = num(req.body?.limiteAlertaUsd);
  if ([saldoUsd, limiteAlertaUsd].some((v) => v !== undefined && (!Number.isFinite(v) || v < 0 || v > 1e6))) {
    return res.status(400).json({ erro: 'valores invalidos (use numeros em dolar, ex.: 25 ou 12,50)' });
  }
  try {
    res.json(await saldoIA.definirSaldo({ saldoUsd, limiteAlertaUsd }));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/saldo-ia/uso-externo', async (req, res) => {
  if (!saldoIA.tokenUsoExternoValido(req.header('x-uso-token'))) return res.status(401).json({ erro: 'token invalido' });
  try {
    res.json(await saldoIA.registrarUsoExterno(req.body || {}));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// mostra pro dono o token que um servico externo precisa mandar em x-uso-token
app.get('/api/saldo-ia/token-uso', exigirSaldoIa, (req, res) => res.json({ token: saldoIA.tokenUsoExterno() }));

app.post('/api/saldo-ia/gasto-externo', exigirSaldoIa, async (req, res) => {
  try {
    res.json(await saldoIA.registrarGastoExterno({ valorUsd: String(req.body?.valorUsd ?? '').replace(',', '.'), descricao: req.body?.descricao }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/saldo-ia/recarga', exigirSaldoIa, async (req, res) => {
  try {
    res.json(await saldoIA.registrarRecarga({ valorUsd: String(req.body?.valorUsd ?? '').replace(',', '.') }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/gerador-relatorios/contas', async (req, res) => {
  try {
    res.json({ contas: await metaAds.listAdAccounts(req.tenantId, { apenasAtivas: true }) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// marca (nome + logo) que aparece no HTML gerado - permite ao tenant colocar a propria marca
// no lugar de "Lumia", pra revender essa ferramenta pros proprios clientes dele
app.get('/api/gerador-relatorios/marca', async (req, res) => {
  try {
    res.json(await tenantConfig.obterMarcaRelatorio(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/gerador-relatorios/marca', async (req, res) => {
  const { nome, logo } = req.body || {};
  if (logo && logo.length > 3_000_000) return res.status(400).json({ erro: 'logo muito grande (maximo ~2MB)' });
  try {
    await tenantConfig.salvarMarcaRelatorio(req.tenantId, { nome, logo });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/gerador-relatorios/temas', async (req, res) => {
  try {
    res.json({ temas: await relatorioGerador.listarTemas(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/gerador-relatorios/temas', async (req, res) => {
  try {
    const tema = await relatorioGerador.criarTema(req.tenantId, req.body || {});
    res.json({ ok: true, tema });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/gerador-relatorios/temas/:id', async (req, res) => {
  try {
    const apagou = await relatorioGerador.apagarTema(req.tenantId, req.params.id);
    if (!apagou) return res.status(404).json({ erro: 'tema nao encontrado' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/gerador-relatorios/lista', async (req, res) => {
  try {
    res.json({ relatorios: await relatorioGerador.listarRelatorios(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/gerador-relatorios/:id', async (req, res) => {
  try {
    const relatorio = await relatorioGerador.buscarRelatorio(req.tenantId, req.params.id);
    if (!relatorio) return res.status(404).json({ erro: 'relatorio nao encontrado' });
    res.json(relatorio);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ajuste pedido em cima de um relatorio ja gerado (mesmos numeros, IA revisa texto + layout)
app.post('/api/gerador-relatorios/:id/ajustar', async (req, res) => {
  try {
    res.json({ ok: true, ...(await relatorioGerador.ajustarRelatorio(req.tenantId, req.params.id, req.body?.pedido)) });
  } catch (err) {
    if (ehErroDeCredito(err)) return res.status(503).json({ erro: 'A IA está sem créditos na Anthropic no momento, por isso o ajuste não pôde ser feito. Recarregue os créditos e tente de novo.', semCredito: true });
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/gerador-relatorios/:id', async (req, res) => {
  try {
    const apagou = await relatorioGerador.apagarRelatorio(req.tenantId, req.params.id);
    if (!apagou) return res.status(404).json({ erro: 'relatorio nao encontrado' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// arquivos anexados (modo manual) sobem em base64 no corpo do JSON, igual anexo de chat - o
// limite de 20mb do express.json ja cobre isso
app.post('/api/gerador-relatorios/gerar', async (req, res) => {
  const { fonte, temaId, accountId, from, to, arquivos, instrucoes, clienteNome, titulo } = req.body || {};
  if (!temaId) return res.status(400).json({ erro: 'tema obrigatorio' });
  if (fonte !== 'manual' && fonte !== 'auto') return res.status(400).json({ erro: 'fonte deve ser "auto" ou "manual"' });
  try {
    const resultado = await relatorioGerador.gerarRelatorio(req.tenantId, {
      fonte, temaId, accountId, from, to, arquivos, instrucoes, clienteNome, titulo,
    });
    res.json({ ok: true, ...resultado });
  } catch (err) {
    if (ehErroDeCredito(err)) return res.status(503).json({ erro: 'A IA está sem créditos na Anthropic no momento, por isso o relatório não pôde ser gerado. Recarregue os créditos e tente de novo.', semCredito: true });
    res.status(500).json({ erro: err.message });
  }
});

// ---------- CRM estilo Kanban (espelho das conversas do WhatsApp por etapa do funil) ----------

app.get('/api/crm/contatos', async (req, res) => {
  try {
    let contatos = await crm.listarContatos(req.tenantId);
    if (req.operadorId > 0) contatos = contatos.filter((c) => c.atendente_id === req.operadorId || c.atendente_id === null || c.atendente_id === undefined); // colaborador: os dele + a fila (sem operador)
    res.json({ etapas: crm.ETAPAS, contatos });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// botao "Follow Up Inteligente" do CRM: automacao Clinicorp (coluna Follow Up do CRC) -> coluna Follow Up do CRM, por numero
app.get('/api/crm/clinicorp-followup', async (req, res) => {
  try {
    if (!(await tenantConfig.obterClinicorp(req.tenantId))) return res.json({ disponivel: false });
    const { instanciaAtiva } = await whatsappInstances.obterConfig(req.tenantId);
    const instancia = String(req.query.instancia || instanciaAtiva || '');
    if (!instancia) return res.json({ disponivel: false });
    res.json({ disponivel: true, instancia, ...(await clinicorpFollowUp.obterAtivacao(req.tenantId, instancia)) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/clinicorp-followup', async (req, res) => {
  try {
    const instancia = String(req.body?.instancia || '').trim();
    if (!instancia) return res.status(400).json({ erro: 'Informe o número.' });
    let entregues = 0;
    if (req.body && 'operadorId' in req.body) entregues = (await clinicorpFollowUp.definirOperadorFollowUp(req.tenantId, instancia, req.body.operadorId)).entregues;
    if (req.body && 'ativo' in req.body) await clinicorpFollowUp.definirAtivacao(req.tenantId, instancia, !!req.body.ativo);
    res.json({ ok: true, entregues });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Instagram (DMs, respostas a comentario e publicacoes - ver instagram.js) ----------

app.get('/api/instagram/webhook', (req, res) => {
  const ok = req.query['hub.mode'] === 'subscribe' && process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN
    && req.query['hub.verify_token'] === process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN;
  if (!ok) return res.sendStatus(403);
  res.send(String(req.query['hub.challenge'] || ''));
});

app.post('/api/instagram/webhook', (req, res) => {
  if (!instagram.verificarAssinatura(req.rawBody, req.header('x-hub-signature-256'))) return res.sendStatus(401);
  res.sendStatus(200); // responde na hora - a Meta reenvia se demorar
  instagram.processarWebhook(req.body).catch((err) => console.error('Erro no webhook do Instagram:', err.message));
});

app.get('/api/instagram/conectar', (req, res) => {
  if (!req.tenantId) return res.status(401).send('Sessao invalida - abre essa tela de dentro do app, nao direto pela URL.');
  try {
    res.redirect(instagram.urlAutorizacao(req.tenantId));
  } catch (err) {
    res.redirect(`/?instagram=erro&msg=${encodeURIComponent(err.message)}`);
  }
});

app.get('/api/instagram/callback', async (req, res) => {
  const { code, state, error_description: erroDesc, error } = req.query;
  if (error || !code) return res.redirect(`/?instagram=erro&msg=${encodeURIComponent(String(erroDesc || error || 'conexao cancelada'))}`);
  try {
    await instagram.concluirConexao(state, code);
    res.redirect('/?instagram=conectado');
  } catch (err) {
    res.redirect(`/?instagram=erro&msg=${encodeURIComponent(err.message)}`);
  }
});

const rotaIg = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

// "Minha Empresa" (escritorio 3D): quem esta trabalhando agora e os numeros do dia - so leitura
app.get('/api/empresa/estado', rotaIg(async (req, res) => res.json(await empresa.estado(req.tenantId))));
app.get('/api/empresa/historico', rotaIg(async (req, res) => res.json(await empresa.historico(req.tenantId, String(req.query.agente || '')))));
app.get('/api/empresa/atividade', rotaIg(async (req, res) => res.json(await empresa.atividade(req.tenantId, String(req.query.agente || '')))));
// Sonar (investigador digital do escritorio): nicho + objetivo, garimpo sob demanda e achados guardados (isolado por tenant)
app.get('/api/empresa/sonar', rotaIg(async (req, res) => res.json({
  config: await sonar.obterConfig(req.tenantId),
  achados: await sonar.listarAchados(req.tenantId, { limite: 40, soFavoritos: req.query.favoritos === '1' }),
  objetivos: Object.entries(sonar.OBJETIVOS).map(([id, o]) => ({ id, nome: o.nome })),
  redes: Object.entries(sonar.REDES).map(([id, r]) => ({ id, nome: r.nome })),
  frequencias: Object.entries(sonar.FREQUENCIAS).map(([id, f]) => ({ id, nome: f.nome })),
  profundidades: Object.entries(sonar.PROFUNDIDADES).map(([id, p]) => ({ id, nome: p.nome, rodadas: p.rodadas, tempo: p.tempo, custo: p.custo })),
})));
app.post('/api/empresa/sonar/config', rotaIg(async (req, res) => {
  await sonar.salvarConfig(req.tenantId, { nicho: req.body?.nicho, objetivo: req.body?.objetivo, redes: req.body?.redes, pedido: req.body?.pedido, profundidade: req.body?.profundidade, frequencia: req.body?.frequencia, ativo: req.body?.ativo !== false });
  res.json({ ok: true, config: await sonar.obterConfig(req.tenantId) });
}));
app.post('/api/empresa/sonar/garimpar', rotaIg(async (req, res) => {
  sonar.validarGarimpo(await sonar.obterConfig(req.tenantId), req.tenantId, true);
  sonar.garimparEmSegundoPlano(req.tenantId, { manual: true });
  res.json({ ok: true, iniciado: true });
}));
app.post('/api/empresa/sonar/roteiro', rotaIg(async (req, res) => res.json({ roteiro: await sonar.gerarRoteiro(req.tenantId, req.body?.id) })));
app.get('/api/empresa/sonar/roteiro', rotaIg(async (req, res) => { if (!Number(req.query.id)) return res.status(400).json({ erro: 'id do achado obrigatorio' }); res.json(await sonar.obterRoteiro(req.tenantId, req.query.id)); }));
app.post('/api/empresa/sonar/favorito', rotaIg(async (req, res) => { await sonar.favoritar(req.tenantId, req.body?.id, !!req.body?.favorito); res.json({ ok: true }); }));
app.get('/api/empresa/kyan/monitorados', rotaIg(async (req, res) => res.json(await empresa.kyanMonitorados(req.tenantId))));
app.post('/api/empresa/kyan/monitorados', rotaIg(async (req, res) => res.json(await empresa.kyanDefinirMonitorados(req.tenantId, req.body?.ids))));
app.get('/api/empresa/kyan/contas', rotaIg(async (req, res) => res.json(await empresa.kyanContas(req.tenantId))));
app.get('/api/empresa/kyan/cliente', rotaIg(async (req, res) => res.json(await empresa.kyanCliente(req.tenantId, String(req.query.sel || ''), Number(req.query.dias) || 7))));

app.get('/api/instagram/status', rotaIg(async (req, res) => res.json(await instagram.status(req.tenantId))));
app.post('/api/instagram/desconectar', rotaIg(async (req, res) => { await instagram.desconectar(req.tenantId); res.json({ ok: true }); }));
app.post('/api/instagram/dm-ia', rotaIg(async (req, res) => { await instagram.definirDmIa(req.tenantId, !!req.body?.ativa); res.json({ ok: true }); }));
app.get('/api/instagram/publicacoes', rotaIg(async (req, res) => res.json({ publicacoes: await instagram.listarPublicacoes(req.tenantId) })));

app.get('/api/instagram/regras', rotaIg(async (req, res) => res.json({ regras: await instagram.listarRegras(req.tenantId) })));
app.post('/api/instagram/regras', rotaIg(async (req, res) => res.json({ ok: true, id: await instagram.salvarRegra(req.tenantId, req.body || {}) })));
app.post('/api/instagram/regras/:id/ativo', rotaIg(async (req, res) => { await instagram.alternarRegra(req.tenantId, req.params.id, !!req.body?.ativo); res.json({ ok: true }); }));
app.delete('/api/instagram/regras/:id', rotaIg(async (req, res) => { await instagram.apagarRegra(req.tenantId, req.params.id); res.json({ ok: true }); }));

// arquivo cru no corpo (foto JPG ou video MP4/MOV de ate 100mb) - nao cabe no JSON em base64
app.post('/api/instagram/midias', express.raw({ type: ['image/jpeg', 'video/mp4', 'video/quicktime'], limit: '100mb' }), rotaIg(async (req, res) => {
  const nome = decodeURIComponent(req.header('x-nome-arquivo') || '');
  res.json({ ok: true, ...(await instagram.guardarMidia(req.tenantId, { buffer: Buffer.isBuffer(req.body) ? req.body : null, mimetype: req.header('content-type'), nome })) });
}));
app.get('/api/instagram/posts', rotaIg(async (req, res) => res.json({ posts: await instagram.listarPosts(req.tenantId) })));
app.post('/api/instagram/posts', rotaIg(async (req, res) => res.json({ ok: true, id: await instagram.criarPost(req.tenantId, req.body || {}) })));
app.post('/api/instagram/posts/:id/cancelar', rotaIg(async (req, res) => { await instagram.cancelarPost(req.tenantId, req.params.id); res.json({ ok: true }); }));

// midia publica pra Meta buscar na hora de publicar (token aleatorio de 48 hex = nao da pra adivinhar)
app.get('/ig-midia/:token', async (req, res) => {
  try {
    const midia = await instagram.lerMidiaPublica(req.params.token);
    if (!midia) return res.sendStatus(404);
    res.setHeader('Content-Type', midia.mimetype);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.send(midia.dados);
  } catch {
    res.sendStatus(500);
  }
});

// ---------- Resultados (indicadores do atendimento por periodo) ----------

app.get('/api/crm/resultados', async (req, res) => {
  const { de, ate, instancia } = req.query;
  const dataValida = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!dataValida(de) || !dataValida(ate)) return res.status(400).json({ erro: 'de e ate (AAAA-MM-DD) sao obrigatorios' });
  try {
    const instancias = await tenants.listarInstanciasDoTenant(req.tenantId);
    if (instancia && !instancias.includes(instancia)) return res.status(400).json({ erro: 'Numero de WhatsApp invalido pra essa conta.' });
    const dados = await crm.resultadosAtendimento(req.tenantId, { de, ate, instancia: instancia || null });
    res.json({ ...dados, instancias, etapas: crm.ETAPAS });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// etapa 2 da aba Resultados: agenda, recuperacao, origem dos leads (blocos isolados), anuncios e metas
const resultadosDatas = (req, res) => {
  const { de, ate } = req.query;
  const ok = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!ok(de) || !ok(ate)) { res.status(400).json({ erro: 'de e ate (AAAA-MM-DD) sao obrigatorios' }); return null; }
  return { de, ate };
};
app.get('/api/crm/resultados-clinica', async (req, res) => {
  const datas = resultadosDatas(req, res);
  if (!datas) return;
  try {
    res.json(await resultadosClinica.resultadosClinica(req.tenantId, datas));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/crm/resultados-anuncios', async (req, res) => {
  const datas = resultadosDatas(req, res);
  if (!datas) return;
  try {
    res.json(await resultadosClinica.resultadosAnuncios(req.tenantId, datas));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.get('/api/crm/resultados-metas', async (req, res) => {
  try {
    res.json(await resultadosClinica.metasDoMes(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.put('/api/crm/resultados-metas', async (req, res) => {
  try {
    await resultadosClinica.salvarMetas(req.tenantId, req.body?.metas);
    res.json(await resultadosClinica.metasDoMes(req.tenantId));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- Base de contatos (aba Contatos) ----------

app.get('/api/crm/base-contatos', async (req, res) => {
  try {
    const [contatosTodos, instancias] = await Promise.all([
      crm.listarBaseContatos(req.tenantId),
      tenants.listarInstanciasDoTenant(req.tenantId),
    ]);
    const contatos = req.operadorId > 0 ? contatosTodos.filter((c) => c.atendente_id === req.operadorId || c.atendente_id === null || c.atendente_id === undefined) : contatosTodos;
    res.json({ etapas: crm.ETAPAS, instancias, contatos });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/base-contatos', async (req, res) => {
  try {
    const body = req.body || {};
    if (body.instancia && !(await tenants.listarInstanciasDoTenant(req.tenantId)).includes(body.instancia)) {
      return res.status(400).json({ erro: 'Numero de WhatsApp invalido pra essa conta.' });
    }
    res.json({ ok: true, id: await crm.salvarContatoBase(req.tenantId, { ...body, id: null }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.put('/api/crm/base-contatos/:id', async (req, res) => {
  try {
    res.json({ ok: true, id: await crm.salvarContatoBase(req.tenantId, { ...(req.body || {}), id: Number(req.params.id) }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// a tela le a planilha no navegador e manda as linhas ja mapeadas em lotes de ate 1000
// importacao de planilha: diz quais telefones da lista ja existem na base (a tela nao importa os repetidos)
app.post('/api/crm/base-contatos/conferir', async (req, res) => {
  try {
    res.json({ existentes: await crm.numerosQueJaExistem(req.tenantId, req.body?.numeros) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/base-contatos/importar', async (req, res) => {
  const { instancia, linhas, modo, etapa } = req.body || {};
  if (!Array.isArray(linhas) || !linhas.length) return res.status(400).json({ erro: 'Nenhuma linha pra importar.' });
  try {
    if (!(await tenants.listarInstanciasDoTenant(req.tenantId)).includes(instancia)) {
      return res.status(400).json({ erro: 'Escolha um numero de WhatsApp dessa conta.' });
    }
    const resultadoImp = await crm.importarContatos(req.tenantId, instancia, linhas, modo === 'atualizar' ? 'atualizar' : 'pular', etapa || null);
    await crm.aplicarOperadorDoNumero(req.tenantId, instancia).catch(() => {}); // lista importada num numero com operador ja nasce dele
    res.json({ ok: true, ...resultadoImp });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/follow-up/espelhar', async (req, res) => {
  const { instancia, linhas } = req.body || {};
  if (!Array.isArray(linhas) || !linhas.length) return res.status(400).json({ erro: 'Nenhuma linha na lista.' });
  try {
    if (!(await tenants.listarInstanciasDoTenant(req.tenantId)).includes(instancia)) {
      return res.status(400).json({ erro: 'Escolha um numero de WhatsApp dessa conta.' });
    }
    res.json({ ok: true, ...(await crm.espelharFollowUp(req.tenantId, instancia, linhas)) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// colaborador so abre/responde conversa de lead que e dele (ou ainda sem dono, se for pra assumir ao responder)
async function operadorPodeVer(req, numero, instancia, permitirSemDono = false) {
  if (!(req.operadorId > 0)) return true;
  const { existe, atendenteId } = await crm.atendenteDoContato(req.tenantId, numero, instancia);
  if (!existe) return permitirSemDono;
  if (atendenteId === req.operadorId) return true;
  return permitirSemDono && (atendenteId === null || atendenteId === undefined);
}

app.get('/api/crm/mensagens', async (req, res) => {
  const { numero, instancia } = req.query;
  if (!numero || !instancia) return res.status(400).json({ erro: 'numero e instancia sao obrigatorios' });
  try {
    if (!(await operadorPodeVer(req, String(numero), String(instancia), true))) return res.status(403).json({ erro: 'essa conversa nao e sua' });
    res.json({ mensagens: await crm.listarMensagens(req.tenantId, String(numero), String(instancia)) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/mensagens', async (req, res) => {
  const { numero, instancia, texto } = req.body || {};
  if (!numero || !instancia || !texto) return res.status(400).json({ erro: 'numero, instancia e texto sao obrigatorios' });
  try {
    if (!(await operadorPodeVer(req, String(numero), String(instancia), true))) return res.status(403).json({ erro: 'essa conversa nao e sua' });
    lembrarEnviada(await crm.enviarMensagem(req.tenantId, numero, instancia, texto));
    crm.assumirSeLivre(req.tenantId, numero, instancia, req.operadorId || 0).catch(() => {}); // quem responde primeiro vira o operador
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// envio de midia pela aba Conversas (foto, video, documento ou audio gravado no navegador) - o
// arquivo sobe em base64 no JSON (limite de 20mb do express.json)
app.post('/api/crm/mensagens/midia', async (req, res) => {
  const { numero, instancia, tipo, mimetype, base64, fileName, legenda } = req.body || {};
  if (!numero || !instancia || !tipo || !base64) return res.status(400).json({ erro: 'numero, instancia, tipo e arquivo sao obrigatorios' });
  try {
    const resposta = await crm.enviarMidiaContato(req.tenantId, String(numero), String(instancia), {
      tipo, mimetype, base64, fileName, legenda: typeof legenda === 'string' ? legenda.trim().slice(0, 1000) : '',
    });
    lembrarEnviada(resposta);
    crm.assumirSeLivre(req.tenantId, String(numero), String(instancia), req.operadorId || 0).catch(() => {});
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- operadores (quem atende cada lead) ----------

// ---------- Disparos (campanhas de mensagens em massa; ver disparos.js) ----------

app.get('/api/disparos', async (req, res) => {
  try {
    const [campanhas, instancias] = await Promise.all([disparos.listarCampanhas(req.tenantId), tenants.listarInstanciasDoTenant(req.tenantId)]);
    res.json({ campanhas, instancias });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/disparos', async (req, res) => {
  try {
    res.json({ ok: true, id: await disparos.salvarCampanha(req.tenantId, req.body || {}) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/disparos/painel', async (req, res) => {
  const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  const de = String(req.query.de || new Date(Date.now() - 3 * 3600000 - 29 * 86400000).toISOString().slice(0, 10));
  const ate = String(req.query.ate || hoje);
  try {
    res.json({ de, ate, ...(await disparos.painelGeral(req.tenantId, { de, ate, instancia: req.query.instancia ? String(req.query.instancia) : null })) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/disparos/:id/destinatarios/:destId', async (req, res) => {
  try {
    await disparos.removerDestinatario(req.tenantId, req.params.id, req.params.destId);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/disparos/optout', async (req, res) => {
  try {
    res.json({ optout: await disparos.listarOptout(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/disparos/optout/:numero', async (req, res) => {
  try {
    await disparos.removerOptout(req.tenantId, req.params.numero);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/disparos/previa', (req, res) => {
  const { mensagem, nome } = req.body || {};
  res.json({ texto: disparos.renderizarMensagem(String(mensagem || ''), { nome, vars: {} }) });
});

app.delete('/api/disparos/arquivos/:arqId', async (req, res) => {
  try {
    await disparos.apagarArquivo(req.tenantId, req.params.arqId);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/disparos/:id', async (req, res) => {
  try {
    const c = await disparos.obterCampanha(req.tenantId, req.params.id);
    if (!c) return res.status(404).json({ erro: 'Campanha não encontrada.' });
    res.json(c);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/disparos/:id', async (req, res) => {
  try {
    await disparos.apagarCampanha(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/disparos/:id/destinatarios', async (req, res) => {
  try {
    res.json({ destinatarios: await disparos.listarDestinatarios(req.tenantId, req.params.id, { status: req.query.status, pagina: req.query.pagina }) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/disparos/:id/destinatarios', async (req, res) => {
  try {
    res.json(await disparos.adicionarDestinatarios(req.tenantId, req.params.id, req.body?.lista));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/disparos/:id/destinatarios/crm', async (req, res) => {
  try {
    res.json(await disparos.adicionarDoCrm(req.tenantId, req.params.id, req.body || {}));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/disparos/:id/destinatarios', async (req, res) => {
  try {
    await disparos.limparPendentes(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/disparos/:id/acao', async (req, res) => {
  try {
    const r = await disparos.acaoCampanha(req.tenantId, req.params.id, req.body?.acao);
    res.json({ ok: true, id: r || null });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/disparos/:id/arquivos', async (req, res) => {
  const { nomeArquivo, mediaType, base64 } = req.body || {};
  if (!nomeArquivo || !mediaType || !base64) return res.status(400).json({ erro: 'nomeArquivo, mediaType e base64 sao obrigatorios' });
  try {
    res.json({ ok: true, arquivo: await disparos.salvarArquivo(req.tenantId, req.params.id, nomeArquivo, Buffer.from(base64, 'base64'), mediaType) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ---------- ligacoes (monitoramento; ver chamadas.js) ----------

app.get('/api/chamadas', async (req, res) => {
  const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  const de = String(req.query.de || new Date(Date.now() - 3 * 3600000 - 6 * 86400000).toISOString().slice(0, 10));
  const ate = String(req.query.ate || hoje);
  try {
    res.json({ de, ate, ...(await chamadas.relatorioChamadas(req.tenantId, { de, ate })) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/chamadas/ativar', async (req, res) => {
  try {
    const permitidas = await tenants.listarInstanciasDoTenant(req.tenantId);
    const todas = await evolutionApi.listarInstancias();
    const resultado = [];
    for (const i of todas.filter((x) => permitidas.includes(x.nome) && x.status === 'open')) {
      try {
        const r = await evolutionApi.habilitarEventoChamada(i.nome);
        resultado.push({ instancia: i.nome, ok: true, jaTinha: r.jaTinha });
      } catch (err) {
        resultado.push({ instancia: i.nome, ok: false, erro: err.message });
      }
    }
    res.json({ resultado });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/chamadas/manual', async (req, res) => {
  try {
    const operador = (await crm.listarOperadores(req.tenantId).catch(() => [])).find((o) => o.id === (req.operadorId || 0));
    const id = await chamadas.registrarChamadaManual(req.tenantId, { ...(req.body || {}), operadorNome: operador?.nome });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/chamadas/:id/resultado', async (req, res) => {
  try {
    await chamadas.informarResultadoChamada(req.tenantId, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/chamadas/:id', async (req, res) => {
  try {
    await chamadas.apagarChamada(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- origem dos leads (campanhas do Meta Ads) ----------

app.get('/api/crm/origem/regras', async (req, res) => {
  try {
    res.json({ regras: await crm.listarRegrasOrigem(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/origem/regras', async (req, res) => {
  try {
    await crm.salvarRegrasOrigem(req.tenantId, req.body?.regras);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/crm/origem/relatorio', async (req, res) => {
  const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  const de = String(req.query.de || new Date(Date.now() - 3 * 3600000 - 29 * 86400000).toISOString().slice(0, 10));
  const ate = String(req.query.ate || hoje);
  try {
    res.json({ de, ate, linhas: await crm.relatorioOrigem(req.tenantId, { de, ate }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// anotacoes sobre o paciente (historico do que esta sendo tratado/resolvido)
app.get('/api/crm/notas/buscar', async (req, res) => {
  try {
    let ids = await crm.buscarNotas(req.tenantId, req.query.q);
    if (req.operadorId > 0) {
      const meus = new Set((await crm.listarContatos(req.tenantId)).filter((c) => c.atendente_id === req.operadorId).map((c) => c.id));
      ids = ids.filter((id) => meus.has(id));
    }
    res.json({ contatoIds: ids });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.get('/api/crm/contatos/:id/notas', async (req, res) => {
  try {
    res.json({ notas: await crm.listarNotas(req.tenantId, req.params.id), euId: req.operadorId || 0 });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
app.post('/api/crm/contatos/:id/notas', async (req, res) => {
  try {
    const perfil = await tenants.obterPerfil(req.tenantId, req.operadorId || 0).catch(() => null);
    res.json({ ok: true, nota: await crm.criarNota(req.tenantId, req.params.id, { texto: req.body?.texto, autorId: req.operadorId || 0, autorNome: perfil?.nome }) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});
app.delete('/api/crm/notas/:id', async (req, res) => {
  try {
    await crm.apagarNota(req.tenantId, req.params.id, req.operadorId || 0);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/crm/etapas', (req, res) => res.json({ etapas: crm.ETAPAS }));

app.get('/api/crm/operadores', async (req, res) => {
  try {
    const operadores = await crm.listarOperadores(req.tenantId);
    res.json({ operadores, euId: req.operadorId || 0 });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/contatos/:id/atendente', async (req, res) => {
  const { operadorId } = req.body || {};
  try {
    await crm.definirAtendente(req.tenantId, Number(req.params.id), operadorId === null || operadorId === undefined || operadorId === '' ? null : Number(operadorId));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/crm/distribuicao', async (req, res) => {
  try {
    res.json(await crm.obterDistribuicao(req.tenantId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/distribuicao', async (req, res) => {
  try {
    await crm.salvarDistribuicao(req.tenantId, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.post('/api/crm/contatos/:id/etapa', async (req, res) => {
  const { etapa } = req.body || {};
  if (!etapa) return res.status(400).json({ erro: 'etapa e obrigatoria' });
  try {
    const id = Number(req.params.id);
    await crm.moverEtapa(req.tenantId, id, etapa);
    // entrando na coluna Follow Up, comeca a cadencia de tentativas do zero; saindo dela (pra
    // qualquer outra coluna), para o agendador de mandar mais tentativas pra esse contato
    if (etapa === 'follow_up') {
      await followUp.iniciarAcompanhamento(req.tenantId, id);
    } else {
      await followUp.encerrarAcompanhamento(req.tenantId, id);
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Alerta de retorno (lead pediu pra retomar o contato depois) + sino de notificacoes ----------

app.post('/api/crm/contatos/:id/retorno', async (req, res) => {
  const { quando, nota } = req.body || {};
  try {
    await crm.definirRetorno(req.tenantId, { id: Number(req.params.id) }, { quando, nota, origem: 'humano' });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/crm/contatos/:id/retorno', async (req, res) => {
  try {
    await crm.removerRetorno(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/crm/contatos/:id/lido', async (req, res) => {
  try {
    await crm.marcarLido(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// faltas (Clinicorp, ontem e hoje) - cache de 10min por tenant pra o sino nao bater na API do
// Clinicorp a cada atualizacao; qualquer erro (Clinicorp nao conectado, fora do ar) vira lista vazia
const faltasCache = new Map();
async function faltasRecentes(tenantId) {
  const cache = faltasCache.get(tenantId);
  if (cache && Date.now() - cache.em < 10 * 60 * 1000) return cache.lista;
  let lista = [];
  try {
    const fmt = (d) => d.toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
    const hoje = new Date();
    const ontem = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [agendamentos, statusList] = await Promise.all([
      clinicorp.listAppointments(tenantId, { from: fmt(ontem), to: fmt(hoje), includeCanceled: 'X' }),
      clinicorp.getAppointmentStatusList(tenantId),
    ]);
    const statusPorId = new Map(statusList.map((st) => [String(st.id), String(st.Description || '')]));
    lista = agendamentos
      .filter((a) => statusPorId.get(String(a.StatusId)).toLowerCase().includes('falt'))
      .map((a) => ({ paciente: a.PatientName, data: (a.date || '').slice(0, 10), hora: a.fromTime }));
  } catch { /* Clinicorp indisponivel/nao conectado - sem faltas no sino */ }
  faltasCache.set(tenantId, { em: Date.now(), lista });
  return lista;
}

function dataHoraBR(valor) {
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}

app.get('/api/notificacoes', async (req, res) => {
  try {
    const [resumo, faltas] = await Promise.all([crm.resumoNotificacoes(req.tenantId), faltasRecentes(req.tenantId)]);
    const tenant = await tenants.obterPorId(req.tenantId);
    const alertas = [];
    const hojeISO = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
    if (tenant?.super_admin) {
      const saldo = await saldoIA.obterSituacao().catch(() => null);
      if (creditoEsgotado() || saldo?.nivel === 'zerado') {
        alertas.push({ chave: `creditos:${hojeISO}`, tipo: 'creditos', gravidade: 'grave', recarregar: true, titulo: 'IA sem créditos na Anthropic', detalhe: 'O Auto Atendimento e a Lumia pararam de responder. Recarregue os créditos - as mensagens dos leads ficam guardadas e são respondidas sozinhas depois.' });
      } else if (saldo?.nivel === 'baixo') {
        alertas.push({ chave: `saldo-baixo:${hojeISO}`, tipo: 'saldo-baixo', gravidade: 'importante', recarregar: true, titulo: `Saldo da IA baixo (~US$ ${saldo.saldoUsd.toFixed(2)})`, detalhe: 'Recarregue antes que acabe e a IA pare de responder.' });
      }
    }
    // saude das contas de anuncios do Meta (so o dono da conta ve; vem do monitor em metaSaude.js)
    if (!(req.operadorId > 0)) {
      for (const a of await metaSaude.listarAbertos(req.tenantId).catch(() => [])) {
        alertas.push({ chave: `meta:${a.conta_id}:${a.tipo}:${a.nivel}:${crypto.createHash('md5').update(`${a.titulo}|${a.detalhe}`).digest('hex').slice(0, 8)}`, tipo: 'meta-ads', gravidade: a.nivel === 'critico' ? 'grave' : 'importante', titulo: `Meta Ads · ${a.cliente || a.conta_nome}: ${a.titulo}`, detalhe: a.detalhe, quando: a.atualizado_em });
      }
    }

    // tudo que o sino mostra vira um item com chave estavel, data de chegada e estado (visto/apagado) - ver notificacoesApp.js
    const itens = [];
    for (const a of alertas) itens.push({ chave: a.chave, tipo: a.tipo, gravidade: a.gravidade, titulo: `⚠️ ${a.titulo}`, detalhe: a.detalhe, acao: a.recarregar ? { tipo: 'recarregar' } : null, quando: a.quando });
    for (const r of resumo.retornos) {
      const nota = r.retorno_nota ? ` - ${r.retorno_nota}` : '';
      itens.push({ chave: `retorno:${r.id}:${new Date(r.retorno_em).toISOString()}`, tipo: 'retorno', gravidade: 'normal', titulo: `⏰ Retorno: ${r.nome || r.numero}`, detalhe: `${dataHoraBR(r.retorno_em)}${nota}${r.retorno_disparado_em ? ' · IA já retomou' : ''}`, acao: { tipo: 'contato', id: r.id }, quando: r.retorno_em });
    }
    for (const m of resumo.naoLidas) {
      itens.push({ chave: `msg:${m.id}:${new Date(m.ultima_entrada_em).toISOString()}`, tipo: 'mensagem', gravidade: 'normal', titulo: `💬 ${m.nome || m.numero}`, detalhe: m.ultima_mensagem, acao: { tipo: 'contato', id: m.id }, quando: m.ultima_entrada_em });
    }
    for (const p of resumo.preAgendamentos) {
      const pa = p.pre_agendamento || {};
      const [, mes, dia] = (pa.data || '').split('-');
      itens.push({ chave: `preag:${p.id}:${pa.data || ''}:${pa.de || ''}`, tipo: 'pre-agendamento', gravidade: 'normal', titulo: `📅 Pré-agendamento: ${p.nome || p.numero}`, detalhe: pa.data ? `${dia}/${mes} ${pa.de || ''}${pa.medico ? ` - ${pa.medico}` : ''} · aguardando confirmação` : 'sem horário anotado · aguardando confirmação', acao: { tipo: 'contato', id: p.id } });
    }
    for (const f of faltas) {
      const [, mes, dia] = (f.data || '').split('-');
      itens.push({ chave: `falta:${f.paciente}:${f.data}:${f.hora}`, tipo: 'falta', gravidade: 'normal', titulo: `❌ Falta: ${f.paciente || 'Paciente'}`, detalhe: `faltou em ${dia}/${mes} ${f.hora || ''} - vale tentar reagendar` });
    }
    // perguntas novas do blog publico: so o dono (super_admin) responde
    if (!(req.operadorId > 0)) {
      const donoDoBlog = await tenants.obterPorId(req.tenantId).catch(() => null);
      if (donoDoBlog?.super_admin) {
        for (const q of await blog.pendentes().catch(() => [])) {
          itens.push({ chave: `blog:${q.id}`, tipo: 'blog', gravidade: 'normal', titulo: '❓ Pergunta nova no blog', detalhe: q.pergunta, acao: { tipo: 'link', url: '/blog-admin.html' }, quando: q.criado_em });
        }
      }
    }
    const lista = await notificacoesApp.sincronizar(req.tenantId, req.operadorId > 0 ? req.operadorId : 0, itens);
    const naoVistas = lista.filter((i) => !i.lida).length;
    res.json({ total: naoVistas, itens: lista, ...resumo, faltas, alertas });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// vista / nao vista, apagar, marcar todas - sempre do usuario logado (dono ou colaborador)
const usuarioDasNotificacoes = (req) => (req.operadorId > 0 ? req.operadorId : 0);
app.post('/api/notificacoes/vistas', async (req, res) => {
  try { await notificacoesApp.marcarTodasVistas(req.tenantId, usuarioDasNotificacoes(req)); res.json({ ok: true }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.post('/api/notificacoes/apagar-vistas', async (req, res) => {
  try { res.json({ ok: true, apagadas: await notificacoesApp.apagarVistas(req.tenantId, usuarioDasNotificacoes(req)) }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.post('/api/notificacoes/:id/vista', async (req, res) => {
  try { await notificacoesApp.marcarVista(req.tenantId, usuarioDasNotificacoes(req), Number(req.params.id), req.body?.vista !== false); res.json({ ok: true }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.post('/api/notificacoes/:id/avisada', async (req, res) => {
  try { await notificacoesApp.marcarAvisada(req.tenantId, usuarioDasNotificacoes(req), Number(req.params.id)); res.json({ ok: true }); } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.delete('/api/notificacoes/:id', async (req, res) => {
  try { await notificacoesApp.apagar(req.tenantId, usuarioDasNotificacoes(req), Number(req.params.id)); res.json({ ok: true }); } catch (err) { res.status(500).json({ erro: err.message }); }
});

// ---------- Tribo de Agentes (piloto: so o dono da Lumia - super_admin, nunca colaborador) ----------
async function exigirDonoDaTribo(req, res) {
  const tenant = await tenants.obterPorId(req.tenantId).catch(() => null);
  if (!tenant?.super_admin || req.operadorId > 0) { res.status(403).json({ erro: 'A Tribo de Agentes está em teste, só o administrador vê por enquanto.' }); return false; }
  return true;
}
app.get('/api/tribo', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    res.json({ agentes: await tribo.listar(req.tenantId), objetivos: tribo.OBJETIVOS, tons: tribo.TONS });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.put('/api/tribo/:agente', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    const { avisos } = await tribo.salvar(req.tenantId, req.params.agente, req.body || {});
    res.json({ ok: true, avisos });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.get('/api/tribo/modelos', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    res.json({ modelos: tribo.MODELOS_CADENCIA, rotulos: tribo.ROTULOS });
  } catch (err) { res.status(500).json({ erro: err.message }); }
});
app.put('/api/tribo/:agente/passos', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    await tribo.salvarPassos(req.tenantId, req.params.agente, req.body?.passos);
    res.json({ ok: true });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
// upload em binario (nao em base64/JSON): video de ate 50 MB nao cabe no limite de 20 MB do JSON. Nome, tipo, passo e descricao vao na URL.
app.post('/api/tribo/:agente/arquivos', express.raw({ type: () => true, limit: '52mb' }), async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    const q = req.query || {};
    const arquivo = await tribo.salvarArquivo(req.tenantId, req.params.agente, {
      nome: String(q.nome || 'arquivo'), tipo: String(q.tipo || req.headers['content-type'] || ''), descricao: String(q.descricao || ''), passoId: q.passo ? Number(q.passo) : null, buffer: Buffer.isBuffer(req.body) ? req.body : null,
    });
    res.json({ ok: true, arquivo });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.put('/api/tribo/arquivos/:id', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    await tribo.atualizarDescricaoArquivo(req.tenantId, req.params.id, req.body?.descricao);
    res.json({ ok: true });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.delete('/api/tribo/arquivos/:id', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    await tribo.apagarArquivo(req.tenantId, req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});
app.get('/api/tribo/:agente/atividade', async (req, res) => {
  try {
    if (!(await exigirDonoDaTribo(req, res))) return;
    res.json({ itens: await tribo.atividade(req.tenantId, req.params.agente) });
  } catch (err) { res.status(400).json({ erro: err.message }); }
});

app.post('/api/crm/contatos/:id/auto', async (req, res) => {
  const { pausado } = req.body || {};
  try {
    await crm.alternarAutoAtendimento(req.tenantId, Number(req.params.id), !!pausado);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/crm/contatos/:id', async (req, res) => {
  try {
    await crm.apagarContato(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// esconde/reexibe manualmente uma conversa do funil ("conversas trancadas" que o dono quer
// tirar de vista - nao ha como detectar chat/contato bloqueado de verdade via Evolution API,
// esse dado de privacidade do WhatsApp oficial nao e sincronizado pro Baileys)
app.post('/api/crm/contatos/:id/ocultar', async (req, res) => {
  const { oculto } = req.body || {};
  try {
    await crm.alternarOcultar(req.tenantId, Number(req.params.id), !!oculto);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// senha extra (separada da senha geral do app) pra ver a lista de ocultas - protege contra
// quem tem acesso normal ao painel (ex: funcionario que usa o CRM no dia a dia) mas nao deve
// ver as conversas que o dono marcou pra ignorar/esconder
app.get('/api/crm/contatos-ocultos', async (req, res) => {
  try {
    const ok = await crm.verificarSenhaOcultas(req.tenantId, req.query.senha ? String(req.query.senha) : '');
    if (!ok) return res.status(401).json({ erro: 'senha incorreta' });
    res.json({ etapas: crm.ETAPAS, contatos: await crm.listarContatosOcultos(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// serve a imagem/audio guardada de uma mensagem do CRM - autenticado por query string (token)
// porque e usado direto em <img src>/<audio src>, que nao mandam header customizado. So essa
// rota fica de fora do middleware geral (ver acima), entao valida o token aqui na mao.
app.get('/api/crm/midia/:mensagemId', async (req, res) => {
  const info = tenants.verificarTokenInfo(req.query.senha);
  const tenantId = info?.tenantId || null;
  if (!tenantId || !(await tenants.sessaoValida(info))) return res.status(401).end();
  try {
    if (info.colaboradorId > 0) {
      const d = await crm.atendenteDaMensagem(tenantId, Number(req.params.mensagemId));
      if (d.existe && d.atendenteId !== null && d.atendenteId !== undefined && d.atendenteId !== info.colaboradorId) return res.status(403).end();
    }
    const midia = await crm.obterMidiaMensagem(tenantId, Number(req.params.mensagemId));
    if (!midia) return res.status(404).end();
    res.set('Content-Type', midia.mimetype);
    res.set('Cache-Control', 'private, max-age=31536000, immutable');
    res.send(Buffer.from(midia.base64, 'base64'));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/crm/ocultas/senha-status', async (req, res) => {
  try {
    res.json({ configurada: !!(await crm.obterSenhaOcultas(req.tenantId)) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// define/troca/remove a senha das ocultas - se ja existe uma, exige a atual pra trocar (mas o
// acesso a essa rota ja exige login no tenant, ver middleware de auth acima)
app.post('/api/crm/ocultas/senha', async (req, res) => {
  const { senhaAtual, novaSenha } = req.body || {};
  try {
    const atual = await crm.obterSenhaOcultas(req.tenantId);
    if (atual && senhaAtual !== atual) return res.status(401).json({ erro: 'senha atual incorreta' });
    await crm.definirSenhaOcultas(req.tenantId, novaSenha ? String(novaSenha) : null);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// tempo real da aba CRM via Server-Sent Events - EventSource nativo do browser nao manda
// headers customizados, entao o frontend usa fetch() + leitura manual do stream (mesmo token
// de sempre, so que como query string aqui, unico jeito de autenticar essa rota especifica
// sem mudar todo o esquema de auth do app). So essa rota fica de fora do middleware geral, e
// so repassa eventos do PROPRIO tenant - eventosCrm e um emissor global compartilhado por
// todos os tenants no mesmo processo, entao o filtro por tenantId aqui e essencial, senao um
// cliente veria em tempo real as conversas de outro.
app.get('/api/crm/eventos', async (req, res) => {
  const infoSse = tenants.verificarTokenInfo(req.query.senha);
  const tenantId = infoSse?.tenantId || null;
  const colabSse = infoSse?.colaboradorId || 0;
  if (!tenantId || !(await tenants.sessaoValida(infoSse))) return res.status(401).end();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // desliga buffering do Traefik/nginx na frente, senao o evento fica preso no proxy
  });
  res.write('\n');

  const mandar = (tipo, payload) => res.write(`data: ${JSON.stringify({ tipo, ...payload })}\n\n`);
  // conta desativada: avisa o navegador (que desloga na hora) e fecha a conexao
  if (!(await tenants.estaAtivo(tenantId))) { mandar('conta-inativa', {}); return res.end(); }
  // colaborador: so recebe evento de lead dele ou da fila (sem operador)
  const podeReceber = async (payload) => {
    if (!colabSse) return true;
    if (!payload.contatoId) return false;
    const d = await crm.atendenteDoContatoId(tenantId, payload.contatoId).catch(() => ({ existe: false }));
    return d.existe && (d.atendenteId === null || d.atendenteId === undefined || d.atendenteId === colabSse);
  };
  const onMensagem = async (payload) => { if (payload.tenantId === tenantId && await podeReceber(payload)) mandar('mensagem', payload); };
  const onContatoAtualizado = async (payload) => { if (payload.tenantId === tenantId && await podeReceber(payload)) mandar('contato-atualizado', payload); };
  crm.eventosCrm.on('mensagem', onMensagem);
  crm.eventosCrm.on('contato-atualizado', onContatoAtualizado);
  // desativada ENQUANTO conectado: o evento chega na hora quando foi desativada por este processo (aba
  // Clientes); o vigia de 5s cobre qualquer outro caminho (ex.: mudanca direto no banco)
  const encerrarPorInatividade = () => { try { mandar('conta-inativa', {}); } catch { /* conexao ja caiu */ } res.end(); };
  const onDesativado = (id) => { if (id === tenantId) encerrarPorInatividade(); };
  tenants.eventosTenant.on('desativado', onDesativado);
  const vigia = setInterval(async () => { if (!(await tenants.estaAtivo(tenantId))) encerrarPorInatividade(); }, 5000);

  // sem isso a conexao fica "ociosa" e proxies na frente (Traefik) derrubam depois de um
  // tempo sem trafego nenhum - um comentario SSE (linha comecando com ":") a cada 20s mantem
  // viva sem gerar evento nenhum pro frontend processar
  const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(vigia);
    tenants.eventosTenant.off('desativado', onDesativado);
    crm.eventosCrm.off('mensagem', onMensagem);
    crm.eventosCrm.off('contato-atualizado', onContatoAtualizado);
  });
});

// ---------- Agenda interna + sincronizacao opcional com o Google Agenda ----------

app.get('/api/agenda/eventos', async (req, res) => {
  try {
    const eventos = await agenda.listarEventos(req.tenantId, req.query.from, req.query.to);
    res.json({ eventos });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/agenda/eventos', async (req, res) => {
  const { titulo, descricao, local, inicio, fim } = req.body || {};
  if (!titulo || !inicio || !fim) return res.status(400).json({ erro: 'titulo, inicio e fim sao obrigatorios' });
  try {
    const resultado = await agenda.criarEvento(req.tenantId, { titulo, descricao, local, inicio, fim });
    res.json(resultado);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/agenda/eventos/:id', async (req, res) => {
  try {
    await agenda.cancelarEvento(req.tenantId, Number(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/agenda/google/status', async (req, res) => {
  try {
    res.json({ conectado: await googleCalendar.estaConectado(req.tenantId) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// estado anti-CSRF de curta duracao (2min) pro round-trip do OAuth - confirma que o callback
// que voltou do Google corresponde a um "conectar" que a gente mesmo iniciou, E carrega o
// tenantId (o callback do Google nao consegue mandar nosso token de sessao, entao e assim que
// sabemos pra qual tenant salvar os tokens de calendario)
const estadosOAuthPendentes = new Map();
setInterval(() => {
  const agora = Date.now();
  for (const [state, { criadoEm }] of estadosOAuthPendentes) {
    if (agora - criadoEm > 2 * 60 * 1000) estadosOAuthPendentes.delete(state);
  }
}, 60 * 1000).unref();

app.get('/api/agenda/google/conectar', (req, res) => {
  if (!req.tenantId) return res.status(401).send('Sessao invalida - abre essa tela de dentro do app, nao direto pela URL.');
  try {
    const state = crypto.randomUUID();
    const conta = req.query.para === 'extra' ? 'extra' : 'principal';
    if (conta === 'extra' && req.operadorId) return res.status(403).send('Só o dono da conta pode conectar contas Google.');
    estadosOAuthPendentes.set(state, { criadoEm: Date.now(), tenantId: req.tenantId, conta });
    res.redirect(`${googleCalendar.urlAutorizacao(conta)}&state=${state}`);
  } catch (err) {
    res.status(500).send(`Erro iniciando conexao com o Google: ${err.message}`);
  }
});

app.get('/api/agenda/google/callback', async (req, res) => {
  const { code, state, error } = req.query;
  if (error) return res.redirect(`/?agenda_google=erro&msg=${encodeURIComponent(String(error))}`);
  const pendente = state && estadosOAuthPendentes.get(String(state));
  if (!pendente) return res.status(400).send('Estado invalido ou expirado - tenta conectar de novo pelo app.');
  estadosOAuthPendentes.delete(String(state));

  try {
    await googleCalendar.trocarCodigoPorToken(pendente.tenantId, code, pendente.conta);
    res.redirect(pendente.conta === 'extra' ? '/?google_conta=conectada' : '/?agenda_google=conectado');
  } catch (err) {
    res.redirect(`/?agenda_google=erro&msg=${encodeURIComponent(err.message)}`);
  }
});

app.get('/api/google/contas', async (req, res) => {
  try {
    res.json({ contas: (await listarContasGoogle(req.tenantId)).map((c) => c.email), podeEditar: !req.operadorId });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/google/contas/remover', async (req, res) => {
  if (req.operadorId) return res.status(403).json({ erro: 'Só o dono da conta pode remover contas Google.' });
  try {
    await removerContaGoogle(req.tenantId, req.body?.email);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/agenda/google/desconectar', async (req, res) => {
  try {
    await googleCalendar.desconectar(req.tenantId);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ---------- Cerebro de IA (aba "Cerebro") - memoria compartilhada entre as IAs, ver cerebro.js ----------
const rotaCerebro = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

app.get('/api/cerebro/grafo', rotaCerebro(async (req, res) => {
  res.json(await cerebro.grafo(req.tenantId));
}));

app.get('/api/cerebro/buscar', rotaCerebro(async (req, res) => {
  res.json({ memorias: await cerebro.buscarMemorias(req.tenantId, { consulta: req.query.q, projeto: req.query.projeto, limite: 20 }) });
}));

app.get('/api/cerebro/memorias/:id', rotaCerebro(async (req, res) => {
  const m = await cerebro.obterMemoria(req.tenantId, Number(req.params.id));
  if (!m) return res.status(404).json({ erro: 'memoria nao encontrada' });
  res.json(m);
}));

app.post('/api/cerebro/memorias', rotaCerebro(async (req, res) => {
  res.json(await cerebro.salvarMemoria(req.tenantId, { ...req.body, origem: 'manual' }));
}));

app.put('/api/cerebro/memorias/:id', rotaCerebro(async (req, res) => {
  res.json(await cerebro.atualizarMemoria(req.tenantId, Number(req.params.id), req.body || {}));
}));

app.delete('/api/cerebro/memorias/:id', rotaCerebro(async (req, res) => {
  await cerebro.arquivarMemoria(req.tenantId, Number(req.params.id));
  res.json({ ok: true });
}));

app.get('/api/cerebro/tokens', rotaCerebro(async (req, res) => {
  res.json({ tokens: await cerebro.listarTokens(req.tenantId), origens: cerebro.ORIGENS });
}));

app.post('/api/cerebro/tokens', rotaCerebro(async (req, res) => {
  res.json(await cerebro.criarToken(req.tenantId, req.body || {}));
}));

app.delete('/api/cerebro/tokens/:id', rotaCerebro(async (req, res) => {
  await cerebro.revogarToken(req.tenantId, Number(req.params.id));
  res.json({ ok: true });
}));

iniciarSchedulerLembretes();
instagram.iniciarAgendadorInstagram();
iniciarSchedulerSecretaria();
iniciarCerebroMae();
// O alerta de saldo baixo fixo (env var LUMIA_WHATSAPP_ADMIN, sem configuracao de
// instancia/destinatarios) foi substituido pelo tipo "ads_saldo_baixo" na aba Relatorios -
// mesma logica, agora configuravel (instancia de envio, destinatarios, frequencia de checagem,
// "enviar agora"), e so alerta contas com campanha ativa (ver gerarAlertaSaldoBaixo).
// iniciarSchedulerSaldoAnuncios();
// O relatorio diario automatico antigo (por env var LUMIA_WHATSAPP_ADMIN) foi desativado a
// pedido do usuario - estava indo pra um numero errado. Continua disponivel sob demanda via
// gerarRelatorioDiario() no chat da Lumia.
// iniciarSchedulerRelatorioDiario();
// Scheduler dos relatorios configuraveis da aba Relatorios (inclui o alerta de saldo baixo
// acima) - cada tipo so e enviado automaticamente se estiver "Ativado" na aba; por padrao vem
// desativado, entao reativar esse scheduler geral e seguro.
relatoriosProgramados.iniciarSchedulerRelatoriosProgramados();
// Scheduler do Follow Up (aba "Follow Up") - manda as tentativas de reengajamento configuradas
// pra cada contato na coluna "follow_up" do CRM; por padrao vem desativado por tenant
// (follow_up_config.ativo), entao reativar esse scheduler geral e seguro.
followUp.iniciarSchedulerFollowUp();
// Scheduler do Follow Up Inteligente (cards por etapa do funil) - desativado por tenant por padrao.
followUpInteligente.iniciarSchedulerFollowUpInteligente();
lembretesConsulta.iniciarSchedulerLembretesConsulta();
// Tribo de Agentes: motor do Follow Up Pos-Agendamento (so age em quem LIGOU o agente na aba Tribo de Agentes)
triboPosAgendamento.iniciarSchedulerTribo();
errosSistema.iniciarResumoDiario();
sonar.iniciarSonar();
errosSistema.iniciarVigiaConexoes();
crm.iniciarEtiquetaPreAgendamentoVencido();
crm.iniciarLimpezaMidia();
chamadas.iniciarVigiaChamadas(); // fecha ligacoes que ficaram "tocando" sem aviso de encerramento
funilFU.iniciarSchedulerFunilFollowUp();
indicacoes.iniciarSchedulerIndicacoes();
resgate.iniciarSchedulerResgate();
retorno.iniciarSchedulerRetorno();
metaSaude.iniciarSchedulerMetaSaude();
crm.iniciarVarreduraRepetidos();
// Disparos (campanhas de mensagens em massa) - so envia campanhas que o dono iniciou/agendou na aba Disparos
disparos.iniciarSchedulerDisparos();
// Clinicorp -> CRM: orcamento que vai pra coluna Follow Up do CRC entra sozinho na coluna Follow Up do CRM (tenants com Clinicorp)
iniciarSchedulerClinicorpFollowUp();
// Aniversariantes do mes: puxa do Clinicorp e manda a mensagem de parabens no dia, so pra clinicas
// que ligaram a automacao (aniversariantes_config.ativo, desligada por padrao)
aniversariantes.iniciarSchedulerAniversariantes();
escalaDentistas.iniciarSchedulerEscalaDentistas();

// bloqueia assinantes do Gerador de Propostas E clientes da Lumia cujo periodo contratado
// (1-12 meses) venceu - roda no boot e depois a cada 30min; vitalicio (sem data de expiracao)
// nunca cai aqui
function checarAcessosExpirados() {
  tenantConfig.bloquearAssinantesExpirados().catch((err) => console.error('Erro checando acesso expirado (propostas):', err.message));
  tenants.bloquearClientesExpirados().catch((err) => console.error('Erro checando acesso expirado (clientes):', err.message));
}
checarAcessosExpirados();
setInterval(checarAcessosExpirados, 30 * 60 * 1000).unref();

// apaga de verdade quem foi marcado pra exclusao (aba Clientes/Propostas, botao "Apagar") ha
// mais de 30 dias e nunca foi restaurado - roda 1x no boot e depois 1x por dia, nunca mais
// seguido que isso (e uma exclusao definitiva, sem pressa nenhuma pra rodar rapido)
function checarTenantsParaPurgar() {
  tenants.purgarTenantsMarcados().catch((err) => console.error('Erro purgando tenants marcados pra exclusao:', err.message));
}
checarTenantsParaPurgar();
setInterval(checarTenantsParaPurgar, 24 * 60 * 60 * 1000).unref();

// pra tenants com "reiniciar atendimento apos X horas" configurado (aba Auto Atendimento) -
// apaga a sessao de qualquer lead que ficou esse tanto de tempo sem responder, entao a proxima
// mensagem dele comeca do zero sozinha, sem precisar clicar no botao manual. Roda a cada 15min
// (mais frequente que os outros sweeps porque aqui atraso vira o bot "lembrando" de mais tempo
// do que o cliente configurou).
function checarSessoesAutoAtendimentoInativas() {
  autoAtendimento.resetarSessoesInativas().catch((err) => console.error('Erro resetando sessoes inativas do auto-atendimento:', err.message));
}
checarSessoesAutoAtendimentoInativas();
setInterval(checarSessoesAutoAtendimentoInativas, 15 * 60 * 1000).unref();

// responde quem escreveu FORA do horario de funcionamento do Auto Atendimento assim que o horario
// abre (a mensagem foi guardada no historico + marcada como pendente - ver
// autoAtendimento.guardarMensagemForaDoHorario). Roda a cada 2min; espaca os envios (20-40s entre
// um lead e outro) pra nao disparar tudo no mesmo segundo quando acumulou gente de madrugada.
// Descarta sem responder: pendente com mais de 48h, conversa pausada no CRM, ou lead que uma
// atendente humana ja respondeu depois de ele ficar pendente.
let verificandoPendentes = false;
async function checarPendentesForaDoHorario() {
  if (verificandoPendentes) return;
  verificandoPendentes = true;
  try {
    for (const tenantId of await autoAtendimento.listarTenantsComPendentes()) {
      const config = await autoAtendimento.obterConfigEfetiva(tenantId);
      if (!config.ativo || !config.instancia || !autoAtendimento.dentroDoHorario(config)) continue;
      let semCredito = false;
      for (const { numero, pendente_desde: desde } of await autoAtendimento.listarPendentes(tenantId)) {
        try {
          const pausado = await crm.estaPausado(tenantId, numero, config.instancia).catch(() => false);
          if (pausado || autoAtendimento.pendenteExpirado(desde) || await autoAtendimento.pendenteJaRespondido(tenantId, numero, config.instancia, desde)) {
            await autoAtendimento.limparPendente(tenantId, numero);
            continue;
          }
          const resultadoAtendimento = await processarEmFila(`${tenantId}:${numero}`, () => atenderContato(tenantId, numero, config.instancia, config, { texto: '', tipo: 'text', data: null, retomarPendente: true }));
          // sem creditos da Anthropic: mantem TODOS na fila (nao limpa nem pede desculpa) e para por agora -
          // o proximo ciclo (2min) tenta de novo, e quando os creditos voltam todo mundo e respondido
          if (resultadoAtendimento === 'sem-credito') { semCredito = true; break; }
          // limpa de qualquer jeito (atenderContato ja trata erro mandando aviso ao lead) - senao um erro
          // repetia a mesma tentativa a cada 2min
          await autoAtendimento.limparPendente(tenantId, numero);
          await new Promise((r) => setTimeout(r, 20000 + Math.floor(Math.random() * 20000)));
        } catch (err) {
          console.error(`Erro respondendo pendente fora do horario (tenant ${tenantId}):`, err.message);
          // evita ficar tentando pra sempre (e repetindo erro) se algo estiver quebrado nesse contato
          await autoAtendimento.limparPendente(tenantId, numero).catch(() => {});
        }
      }
      if (semCredito) break;
    }
  } catch (err) {
    console.error('Erro checando pendentes fora do horario:', err.message);
  } finally {
    verificandoPendentes = false;
  }
}
setInterval(checarPendentesForaDoHorario, 2 * 60 * 1000).unref();

// alerta de retorno: quando chega a data/hora combinada, devolve o card pra "Em atendimento" e a IA
// retoma a conversa sozinha (mensagem proativa). Roda a cada minuto. Se a IA nao puder retomar
// (Auto Atendimento desligado, outra instancia ou conversa pausada), so marca como disparado - o
// card fica laranja e o sino avisa, e a atendente humana retoma. Fora do horario de funcionamento
// da IA, espera abrir. Espaca 20-40s entre contatos quando varios vencem juntos.
let verificandoRetornos = false;
async function checarRetornosVencidos() {
  if (verificandoRetornos) return;
  verificandoRetornos = true;
  try {
    for (const c of await crm.listarRetornosVencidos()) {
      try {
        const config = await autoAtendimento.obterConfigEfetiva(c.tenant_id);
        const pausado = await crm.estaPausado(c.tenant_id, c.numero, c.instancia).catch(() => false);
        const iaPodeRetomar = config.ativo && config.instancia === c.instancia && !pausado;
        if (iaPodeRetomar && !autoAtendimento.dentroDoHorario(config)) continue;
        if (!iaPodeRetomar) { await crm.marcarRetornoDisparado(c.tenant_id, c.id); continue; }
        const resultadoRetorno = await processarEmFila(`${c.tenant_id}:${c.numero}`, () => atenderContato(c.tenant_id, c.numero, c.instancia, config, { texto: '', tipo: 'text', data: null, retomadaRetorno: { nota: c.retorno_nota } }));
        // sem creditos: nao dispara (continua pendente e tenta no proximo minuto) - senao o retorno
        // combinado com o lead se perdia em silencio
        if (resultadoRetorno === 'sem-credito') break;
        await crm.marcarRetornoDisparado(c.tenant_id, c.id);
        await new Promise((r) => setTimeout(r, 20000 + Math.floor(Math.random() * 20000)));
      } catch (err) {
        console.error(`Erro disparando retorno (tenant ${c.tenant_id}, contato ${c.id}):`, err.message);
        await crm.marcarRetornoDisparado(c.tenant_id, c.id).catch(() => {}); // evita repetir o mesmo erro todo minuto
      }
    }
  } catch (err) {
    console.error('Erro checando retornos vencidos:', err.message);
  } finally {
    verificandoRetornos = false;
  }
}
setInterval(checarRetornosVencidos, 60 * 1000).unref();
setInterval(() => gestaoLembretes.verificarLembretes(), 60 * 1000).unref();

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Jarvis Cloud rodando na porta ${PORT}`);
  iniciarManutencaoDaVoz();
  // lista de BMs/contas do Meta (Kyan) sempre quente: o seletor de clientes aparece na hora
  setTimeout(() => empresa.aquecerKyan().catch(() => {}), 20000).unref?.();
  setInterval(() => empresa.aquecerKyan().catch(() => {}), 8 * 60 * 1000).unref?.();
});
