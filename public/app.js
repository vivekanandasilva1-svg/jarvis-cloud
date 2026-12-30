const loginScreen = document.getElementById('loginScreen');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
adicionarOlhinho(passwordInput);
const loginError = document.getElementById('loginError');
const appWindow = document.getElementById('appWindow');
const sidebarToggle = document.getElementById('sidebarToggle');
const appMain = document.querySelector('.app-main');

const chatLog = document.getElementById('chatLog');
const composer = document.getElementById('composer');
const textInput = document.getElementById('textInput');
const micBtn = document.getElementById('micBtn');
const convBtn = document.getElementById('convBtn');
const muteBtn = document.getElementById('muteBtn');
const logoutBtn = document.getElementById('logoutBtn');
const agentBtn = document.getElementById('agentBtn');
const agentDot = document.getElementById('agentDot');
const agentPanel = document.getElementById('agentPanel');
const agentPanelClose = document.getElementById('agentPanelClose');
const agentTokenInput = document.getElementById('agentTokenInput');
const agentSaveBtn = document.getElementById('agentSaveBtn');
const agentStatus = document.getElementById('agentStatus');
const controleAbasToggle = document.getElementById('controleAbasToggle');
const clearBtn = document.getElementById('clearBtn');
const extractBtn = document.getElementById('extractBtn');
const attachBtn = document.getElementById('attachBtn');
const fileInput = document.getElementById('fileInput');
const attachPreview = document.getElementById('attachPreview');
const bot = document.getElementById('bot');
const statusEl = document.getElementById('status');
const clockEl = document.getElementById('clock');
const hintEl = document.getElementById('hint');

// ---------- Painel: elementos ----------
const weatherBadge = document.getElementById('weatherBadge');
const weatherBadgeTemp = document.getElementById('weatherBadgeTemp');
const statsRefresh = document.getElementById('statsRefresh');
const cpuValue = document.getElementById('cpuValue');
const cpuBar = document.getElementById('cpuBar');
const cpuMini = document.getElementById('cpuMini');
const ramValue = document.getElementById('ramValue');
const ramBar = document.getElementById('ramBar');
const ramMini = document.getElementById('ramMini');
const diskMini = document.getElementById('diskMini');
const weatherRefresh = document.getElementById('weatherRefresh');
const weatherTemp = document.getElementById('weatherTemp');
const weatherPlace = document.getElementById('weatherPlace');
const weatherCond = document.getElementById('weatherCond');
const weatherHumidity = document.getElementById('weatherHumidity');
const weatherWind = document.getElementById('weatherWind');
const weatherFeels = document.getElementById('weatherFeels');
const cameraToggle = document.getElementById('cameraToggle');
const cameraVideo = document.getElementById('cameraVideo');
const cameraOffMsg = document.getElementById('cameraOffMsg');
const cameraHint = document.getElementById('cameraHint');
const uptimeLive = document.getElementById('uptimeLive');
const uptimeBig = document.getElementById('uptimeBig');
const sessionValue = document.getElementById('sessionValue');
const commandsValue = document.getElementById('commandsValue');
const loadLabel = document.getElementById('loadLabel');
const loadBar = document.getElementById('loadBar');

// ---------- Abas: elementos ----------
const tabBtnPainel = document.getElementById('tabBtnPainel');
const tabBtnAgenda = document.getElementById('tabBtnAgenda');
const tabBtnWhatsapp = document.getElementById('tabBtnWhatsapp');
const tabBtnCrm = document.getElementById('tabBtnCrm');
const tabBtnAuto = document.getElementById('tabBtnAuto');
const tabBtnFollowUp = document.getElementById('tabBtnFollowUp');
const tabBtnAniversariantes = document.getElementById('tabBtnAniversariantes');
const tabBtnEscalaDent = document.getElementById('tabBtnEscalaDent');
const tabBtnDisparos = document.getElementById('tabBtnDisparos');
const tabBtnChamadas = document.getElementById('tabBtnChamadas');
const tabBtnOrigem = document.getElementById('tabBtnOrigem');
const tabBtnFollowUpInteligente = document.getElementById('tabBtnFollowUpInteligente');
const tabBtnFunilFu = document.getElementById('tabBtnFunilFu');
const tabBtnIndicacoes = document.getElementById('tabBtnIndicacoes');
const tabBtnResgate = document.getElementById('tabBtnResgate');
const tabBtnRelatorios = document.getElementById('tabBtnRelatorios');
const tabBtnGeradorRelatorios = document.getElementById('tabBtnGeradorRelatorios');
const tabBtnIntegracoes = document.getElementById('tabBtnIntegracoes');
const tabBtnCerebro = document.getElementById('tabBtnCerebro');
const tabBtnClientes = document.getElementById('tabBtnClientes');
const tabBtnPropostasAdmin = document.getElementById('tabBtnPropostasAdmin');
const tabBtnTribo = document.getElementById('tabBtnTribo');
const tabPainel = document.getElementById('tabPainel');
const tabAgenda = document.getElementById('tabAgenda');
const tabWhatsapp = document.getElementById('tabWhatsapp');
const tabCrm = document.getElementById('tabCrm');
const tabConversas = document.getElementById('tabConversas');
const tabBtnConversas = document.getElementById('tabBtnConversas');
const conversasBadge = document.getElementById('conversasBadge');
const tabContatos = document.getElementById('tabContatos');
const tabBtnContatos = document.getElementById('tabBtnContatos');
const tabResultados = document.getElementById('tabResultados');
const tabBtnResultados = document.getElementById('tabBtnResultados');
const tabInstagram = document.getElementById('tabInstagram');
const tabBtnInstagram = document.getElementById('tabBtnInstagram');
const tabEmpresa = document.getElementById('tabEmpresa');
const tabConciencia = document.getElementById('tabConciencia');
const tabBtnConciencia = document.getElementById('tabBtnConciencia');
const tabBtnEmpresa = document.getElementById('tabBtnEmpresa');
const tabAuto = document.getElementById('tabAuto');
const tabFollowUp = document.getElementById('tabFollowUp');
const tabAniversariantes = document.getElementById('tabAniversariantes');
const tabEscalaDent = document.getElementById('tabEscalaDent');
const tabDisparos = document.getElementById('tabDisparos');
const tabChamadas = document.getElementById('tabChamadas');
const tabOrigem = document.getElementById('tabOrigem');
const tabFollowUpInteligente = document.getElementById('tabFollowUpInteligente');
const tabFunilFu = document.getElementById('tabFunilFu');
const tabIndicacoes = document.getElementById('tabIndicacoes');
const tabResgate = document.getElementById('tabResgate');
const tabRelatorios = document.getElementById('tabRelatorios');
const tabGeradorRelatorios = document.getElementById('tabGeradorRelatorios');
const tabIntegracoes = document.getElementById('tabIntegracoes');
const tabCerebro = document.getElementById('tabCerebro');
const tabClientes = document.getElementById('tabClientes');
const tabPropostasAdmin = document.getElementById('tabPropostasAdmin');
const tabTribo = document.getElementById('tabTribo');

// ---------- Integracoes (Meta Ads / sistemas conectados): elementos ----------
const integracoesMetaAdsLista = document.getElementById('integracoesMetaAdsLista');
const integracoesSistemasLista = document.getElementById('integracoesSistemasLista');
const integracoesEmBreveLista = document.getElementById('integracoesEmBreveLista');
const colaboradoresWrap = document.getElementById('colaboradoresWrap');
const colabNomeInput = document.getElementById('colabNomeInput');
const colabUsuarioInput = document.getElementById('colabUsuarioInput');
const colabSenhaInput = document.getElementById('colabSenhaInput');
adicionarOlhinho(colabSenhaInput);
const colabCriarBtn = document.getElementById('colabCriarBtn');
const colabCriarErro = document.getElementById('colabCriarErro');
const colaboradoresLista = document.getElementById('colaboradoresLista');

// ---------- Clientes (admin - so super_admin ve): elementos ----------
const clienteNomeInput = document.getElementById('clienteNomeInput');
const clienteUsuarioInput = document.getElementById('clienteUsuarioInput');
const clienteSenhaInput = document.getElementById('clienteSenhaInput');
adicionarOlhinho(clienteSenhaInput);
const clienteAcessoInput = document.getElementById('clienteAcessoInput');
const clienteCriarBtn = document.getElementById('clienteCriarBtn');
const clienteCriarErro = document.getElementById('clienteCriarErro');
const clientesLista = document.getElementById('clientesLista');
const clienteIntegracoesPainel = document.getElementById('clienteIntegracoesPainel');

// ---------- Propostas (admin - assinantes do Gerador de Propostas): elementos ----------
const propAdminNomeInput = document.getElementById('propAdminNomeInput');
const propAdminUsuarioInput = document.getElementById('propAdminUsuarioInput');
const propAdminSenhaInput = document.getElementById('propAdminSenhaInput');
adicionarOlhinho(propAdminSenhaInput);
const propAdminPlanoInput = document.getElementById('propAdminPlanoInput');
const propAdminAcessoInput = document.getElementById('propAdminAcessoInput');
const propAdminCriarBtn = document.getElementById('propAdminCriarBtn');
const propAdminCriarErro = document.getElementById('propAdminCriarErro');
const propAdminLista = document.getElementById('propAdminLista');
const agendaGoogleStatus = document.getElementById('agendaGoogleStatus');
const agendaGoogleBtn = document.getElementById('agendaGoogleBtn');
const agendaForm = document.getElementById('agendaForm');
const agendaTitulo = document.getElementById('agendaTitulo');
const agendaLocal = document.getElementById('agendaLocal');
const agendaData = document.getElementById('agendaData');
const agendaHoraInicio = document.getElementById('agendaHoraInicio');
const agendaHoraFim = document.getElementById('agendaHoraFim');
const agendaDescricao = document.getElementById('agendaDescricao');
const agendaErro = document.getElementById('agendaErro');
const agendaGrade = document.getElementById('agendaGrade');
const agendaRefresh = document.getElementById('agendaRefresh');
const agendaDiaTitulo = document.getElementById('agendaDiaTitulo');
const agendaDiaAnterior = document.getElementById('agendaDiaAnterior');
const agendaDiaHoje = document.getElementById('agendaDiaHoje');
const agendaDiaProximo = document.getElementById('agendaDiaProximo');

// ---------- WhatsApp: elementos ----------
const waInstanciaAtiva = document.getElementById('waInstanciaAtiva');
const waBadge = document.getElementById('waBadge');
const waAdminInput = document.getElementById('waAdminInput');
const waAdminSalvar = document.getElementById('waAdminSalvar');
const waNovoNome = document.getElementById('waNovoNome');
const waNovoCriar = document.getElementById('waNovoCriar');
const waQrArea = document.getElementById('waQrArea');
const waQrImg = document.getElementById('waQrImg');
const waQrFechar = document.getElementById('waQrFechar');
const waLista = document.getElementById('waLista');
const waRefresh = document.getElementById('waRefresh');

// ---------- CRM: elementos ----------
const crmBoard = document.getElementById('crmBoard');
const crmRefresh = document.getElementById('crmRefresh');
const crmScrollEsq = document.getElementById('crmScrollEsq');
const crmScrollDir = document.getElementById('crmScrollDir');
const crmConversa = document.getElementById('crmConversa');
const crmConversaNome = document.getElementById('crmConversaNome');
const crmConversaNumero = document.getElementById('crmConversaNumero');
const crmConversaLog = document.getElementById('crmConversaLog');
const crmConversaForm = document.getElementById('crmConversaForm');
const crmConversaInput = document.getElementById('crmConversaInput');
const crmConversaFechar = document.getElementById('crmConversaFechar');
const crmConversaErro = document.getElementById('crmConversaErro');
const crmConversaPausar = document.getElementById('crmConversaPausar');
const crmConversaApagar = document.getElementById('crmConversaApagar');
const crmConversaOcultar = document.getElementById('crmConversaOcultar');
const crmConversaAvatar = document.getElementById('crmConversaAvatar');
const crmConversaAvatarFallback = document.getElementById('crmConversaAvatarFallback');
const crmVerOcultas = document.getElementById('crmVerOcultas');
const crmOcultasModal = document.getElementById('crmOcultasModal');
const crmOcultasFechar = document.getElementById('crmOcultasFechar');
const crmOcultasLista = document.getElementById('crmOcultasLista');
const crmOcultasRodape = document.getElementById('crmOcultasRodape');
const crmOcultasTrocarSenhaBtn = document.getElementById('crmOcultasTrocarSenhaBtn');
const crmOcultasSenhaGate = document.getElementById('crmOcultasSenhaGate');
const crmOcultasSenhaTexto = document.getElementById('crmOcultasSenhaTexto');
const crmOcultasSenhaInput = document.getElementById('crmOcultasSenhaInput');
adicionarOlhinho(crmOcultasSenhaInput);
const crmOcultasSenhaEntrar = document.getElementById('crmOcultasSenhaEntrar');
const crmOcultasSenhaErro = document.getElementById('crmOcultasSenhaErro');
const crmOcultasTrocarSenha = document.getElementById('crmOcultasTrocarSenha');
const crmOcultasTrocarTexto = document.getElementById('crmOcultasTrocarTexto');
const crmOcultasSenhaAtualInput = document.getElementById('crmOcultasSenhaAtualInput');
adicionarOlhinho(crmOcultasSenhaAtualInput);
const crmOcultasSenhaNovaInput = document.getElementById('crmOcultasSenhaNovaInput');
adicionarOlhinho(crmOcultasSenhaNovaInput);
const crmOcultasSenhaSalvar = document.getElementById('crmOcultasSenhaSalvar');
const crmOcultasSenhaCancelar = document.getElementById('crmOcultasSenhaCancelar');
const crmOcultasTrocarErro = document.getElementById('crmOcultasTrocarErro');

// ---------- Auto Atendimento: elementos ----------
const autoAtivo = document.getElementById('autoAtivo');
const autoAtivoLabel = document.getElementById('autoAtivoLabel');
const autoInstancia = document.getElementById('autoInstancia');
const autoPrompt = document.getElementById('autoPrompt');
const autoFrequenciaAudio = document.getElementById('autoFrequenciaAudio');
const autoAudioSeReceberAudio = document.getElementById('autoAudioSeReceberAudio');
const autoEsperaSegundos = document.getElementById('autoEsperaSegundos');
const autoHoraInicio = document.getElementById('autoHoraInicio');
const autoHoraFim = document.getElementById('autoHoraFim');
const autoHoraLimpar = document.getElementById('autoHoraLimpar');
const autoAgendarInterna = document.getElementById('autoAgendarInterna');
const autoAgendarClinicorp = document.getElementById('autoAgendarClinicorp');
const autoAgendamentoDiretoWrap = document.getElementById('autoAgendamentoDiretoWrap');
const autoAgendamentoDireto = document.getElementById('autoAgendamentoDireto');
const autoAgendamentoDiretoLabel = document.getElementById('autoAgendamentoDiretoLabel');
const autoReiniciarValor = document.getElementById('autoReiniciarValor');
const autoReiniciarUnidade = document.getElementById('autoReiniciarUnidade');
const autoResetarHistorico = document.getElementById('autoResetarHistorico');
const autoSalvar = document.getElementById('autoSalvar');
const autoErro = document.getElementById('autoErro');
const autoArquivoInput = document.getElementById('autoArquivoInput');
const autoArquivoEscolher = document.getElementById('autoArquivoEscolher');
const autoArquivoNome = document.getElementById('autoArquivoNome');
const autoArquivoDescricao = document.getElementById('autoArquivoDescricao');
const autoArquivoEnviar = document.getElementById('autoArquivoEnviar');
const autoArquivosLista = document.getElementById('autoArquivosLista');

// ---------- Relatorios: elementos ----------
const relatorioNumeroInput = document.getElementById('relatorioNumeroInput');
const relatorioNumeroAdicionar = document.getElementById('relatorioNumeroAdicionar');
const relatorioNumeroErro = document.getElementById('relatorioNumeroErro');
const relatorioDestinatariosLista = document.getElementById('relatorioDestinatariosLista');
const relatorioConfigsLista = document.getElementById('relatorioConfigsLista');

let sessionId = localStorage.getItem('jarvis_session_id');
if (!sessionId) {
  sessionId = 'sess-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  localStorage.setItem('jarvis_session_id', sessionId);
}

// o header HTTP x-app-password so aceita ByteString (caracteres de 0-255) - se a senha
// guardada tiver algum caractere especial (ex: colada de um lugar com bullet point "•" ou
// outra formatacao), TODO pedido autenticado quebra com um erro criptico de "ByteString" que
// nao diz nada pro usuario. Detecta e limpa isso aqui, na largada, pra sessao se autocurar
// em vez de ficar travada pra sempre nesse estado.
function senhaValida(s) { return /^[\x00-\xFF]*$/.test(s); }

let appPassword = sessionStorage.getItem('jarvis_password') || '';
if (!senhaValida(appPassword)) {
  appPassword = '';
  sessionStorage.removeItem('jarvis_password');
}
// conta desativada pelo administrador: qualquer resposta 401 com `contaInativa` (ou o aviso da conexao ao
// vivo do CRM) derruba a sessao na hora - limpa o login, recarrega e mostra o aviso na tela de entrada
function sairPorContaDesativada() {
  try {
    sessionStorage.removeItem('jarvis_password');
    sessionStorage.setItem('jarvis_aviso_login', 'Sua conta foi desativada. Fale com o suporte para reativar o acesso.');
  } catch { /* sem sessionStorage: o reload abaixo ja cai na tela de login por falta de token */ }
  location.reload();
}
const fetchOriginal = window.fetch.bind(window);
window.fetch = async (...args) => {
  const res = await fetchOriginal(...args);
  if (res.status === 401) res.clone().json().then((d) => { if (d && d.contaInativa) sairPorContaDesativada(); }).catch(() => {});
  return res;
};
let vozAtivada = true;
let gravando = false;
let modoConversa = false;
let aguardandoResposta = false;
let processandoEnvio = false;
let silenceTimer = null;
const PAUSA_TOLERANCIA_MS = 4000; // quanto tempo de silencio aceitar (modo conversa) antes de considerar que a pessoa terminou de falar

// ---------- Relogio ----------

function atualizarRelogio() {
  const agora = new Date();
  clockEl.textContent = agora.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
atualizarRelogio();
setInterval(atualizarRelogio, 1000 * 30);

// ---------- Audio (desbloqueio para autoplay em celular) ----------

let audioCtx = null;
function ensureAudioContext() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function desbloquearAudio() {
  const ctx = ensureAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  document.removeEventListener('pointerdown', desbloquearAudio);
  document.removeEventListener('keydown', desbloquearAudio);
}
document.addEventListener('pointerdown', desbloquearAudio);
document.addEventListener('keydown', desbloquearAudio);

// ---------- Login / Logout ----------
// cada tenant (cliente) faz login com usuario/senha proprios - o servidor devolve um token
// assinado (nao mais a senha em si) que fica guardado em appPassword/sessionStorage e vai no
// mesmo header x-app-password de sempre em toda chamada. Como o header nunca mudou de nome,
// nenhum dos ~40 fetch() espalhados pelo resto deste arquivo precisou mudar - so o que
// acontece AQUI (obter/validar o valor) mudou.

// devolve o token em caso de sucesso, ou null - nunca mais reaproveita a senha digitada como
// se fosse a credencial de toda chamada seguinte
async function tentarEntrar(usuario, senha) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: usuario, password: senha }),
  });
  const raw = await res.text();
  try {
    const data = JSON.parse(raw);
    if (!data.ok) return data.contaInativa ? 'conta-desativada' : null;
    // ambiente sem SESSION_SECRET configurado (dev local sem Postgres) roda aberto - o
    // servidor devolve {ok:true} sem token, e o middleware la tambem nao exige nada nesse caso
    return data.token || 'sem-auth-configurada';
  } catch {
    return null;
  }
}

// so o dono da Lumia (tenant 1) tem isso true - controla se a aba "Clientes" aparece.
// Preenchido por tokenValido()/mostrarApp() ao consultar /api/me.
let souSuperAdmin = false;
let verSaldoIa = false; // botao de saldo da IA: administrador ou conta liberada por ele
let minhasTabsHabilitadas = null; // null = tudo liberado (default); array = so essas abas
let meuEhDono = true; // false = colaborador (so usa as ferramentas que o acesso principal liberou)
let meuPermiteColaboradores = false; // beneficio liberado pelo super_admin (aba Clientes) - ver tenants.permite_colaboradores
// Cerebro de IA e recurso pago a parte - false ate o admin liberar (super_admin sempre tem)
let meuCerebroLiberado = false;
let meusDadosMe = null; // resposta inteira de /api/me (perfil, numeros, operadores)


// confirma que o token guardado ainda e valido (nao expirou, tenant continua ativo) - chamado
// no carregamento da pagina, ja que um token velho nao pode mais ser "reenviado como senha"
// pra revalidar como acontecia antes. Aproveita e guarda se esse tenant e super_admin e quais
// abas o admin liberou pra ele (ver tenantConfig.tabs_habilitadas).
async function tokenValido() {
  if (!appPassword) return false;
  try {
    const res = await fetch('/api/me', { headers: { 'x-app-password': appPassword } });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    souSuperAdmin = !!data?.superAdmin;
    verSaldoIa = !!data?.verSaldoIa;
    minhasTabsHabilitadas = Array.isArray(data?.tabsHabilitadas) && data.tabsHabilitadas.length ? data.tabsHabilitadas : null;
    meuEhDono = data?.ehDono !== false;
    meuPermiteColaboradores = !!data?.permiteColaboradores;
    meuCerebroLiberado = !!data?.cerebroLiberado;
    meusDadosMe = data;
    return true;
  } catch {
    return false;
  }
}

// super_admin nunca fica restrito (evita o proprio dono se trancar fora sem querer) -
// tabsHabilitadas null = tudo liberado, e o comportamento de sempre pra quem o admin nao mexeu
// ferramentas do colaborador que o dono esta "acompanhando" no momento (null = todas, visao do proprio dono)
function tabsDaVisao() {
  try {
    if (!meuEhDono || typeof visaoOp === 'undefined' || !visaoOp.startsWith('op:')) return null;
    const op = (minhaVisao.operadores || []).find((o) => `op:${o.id}` === visaoOp);
    return Array.isArray(op?.tabs) && op.tabs.length ? op.tabs : null;
  } catch { return null; }
}
function abaLiberada(chave) {
  const daVisao = tabsDaVisao();
  if (daVisao && !daVisao.includes(chave)) return false;
  return souSuperAdmin || !minhasTabsHabilitadas || minhasTabsHabilitadas.includes(chave);
}

// mostra so as ferramentas liberadas (pra conta, pro colaborador logado e, pro dono, pra visao do colaborador que ele acompanha)
function aplicarMenuPermitido() {
  tabBtnPainel.hidden = !abaLiberada('painel');
  tabBtnAgenda.hidden = !abaLiberada('agenda');
  tabBtnWhatsapp.hidden = !abaLiberada('whatsapp');
  tabBtnCrm.hidden = !abaLiberada('crm');
  tabBtnConversas.hidden = !abaLiberada('crm'); // mesmas conversas do CRM, mesma permissao
  tabBtnContatos.hidden = !abaLiberada('crm'); // a base e a mesma tabela de contatos do CRM
  tabBtnResultados.hidden = !abaLiberada('crm') || !meuEhDono; // relatorios gerenciais: so o acesso principal // indicadores calculados sobre as conversas do CRM
  tabBtnInstagram.hidden = !abaLiberada('instagram');
  tabBtnEmpresa.hidden = !abaLiberada('empresa');
  tabBtnAuto.hidden = !abaLiberada('auto');
  tabBtnFollowUp.hidden = !abaLiberada('followUp');
  tabBtnAniversariantes.hidden = !abaLiberada('aniversariantes');
  tabBtnDisparos.hidden = !abaLiberada('disparos');
  tabBtnChamadas.hidden = !abaLiberada('whatsapp'); // ligacoes do numero conectado, mesma permissao do WhatsApp
  tabBtnOrigem.hidden = !abaLiberada('crm') || !meuEhDono; // origem dos leads usa a base do CRM, mesma permissao
  tabBtnFollowUpInteligente.hidden = !abaLiberada('followUpInteligente');
  tabBtnFunilFu.hidden = !abaLiberada('funilFollowUp');
  tabBtnIndicacoes.hidden = !abaLiberada('indicacoes');
  tabBtnResgate.hidden = !abaLiberada('resgateOrcamentos');
  tabBtnEscalaDent.hidden = !abaLiberada('escalaDentistas');
  tabBtnRelatorios.hidden = !abaLiberada('relatorios');
  tabBtnGeradorRelatorios.hidden = !abaLiberada('geradorRelatorios');
  tabBtnIntegracoes.hidden = !abaLiberada('integracoes');
  tabBtnCerebro.hidden = !meuCerebroLiberado;
  // ConciencIA e pessoal: so o dono, na conta administradora ou em cliente com a aba marcada
  tabBtnConciencia.hidden = !(meuEhDono && (meusDadosMe?.superAdmin || minhasTabsHabilitadas?.includes('conciencia')));
  tabBtnConciencia.addEventListener('click', abrirConciencia);
  atualizarGruposMenu();
  // a aba aberta pode ter deixado de valer (trocou a visao): vai pra primeira liberada
  const ativo = document.querySelector('.nav-btn.active');
  if (ativo && ativo.hidden && typeof mudarAba === 'function') {
    const primeira = [...document.querySelectorAll('.nav-btn[data-tab]')].find((b) => !b.hidden);
    if (primeira) mudarAba(primeira.dataset.tab);
  }
}

function abrirConciencia() { mudarAba('conciencia'); }

function mostrarApp() {
  loginScreen.hidden = true;
  appWindow.hidden = false;
  tabBtnClientes.hidden = !souSuperAdmin;
  tabBtnPropostasAdmin.hidden = !souSuperAdmin;
  tabBtnTribo.hidden = !souSuperAdmin; // piloto: so o administrador
  aplicarMenuPermitido();
  atualizarCabecalhoAba(document.querySelector('.nav-btn.active')?.dataset.tab || 'painel');
  lumienAoMudarAba(document.querySelector('.nav-btn.active')?.dataset.tab || 'painel');
  // se a aba visivel por padrao (Painel) foi restringida, pula pra primeira aba liberada em
  // vez de deixar a tela em branco
  if (tabBtnPainel.hidden && !tabPainel.hidden) {
    const primeiraLiberada = [
      ['conversas', tabBtnConversas], ['agenda', tabBtnAgenda], ['whatsapp', tabBtnWhatsapp], ['crm', tabBtnCrm], ['contatos', tabBtnContatos], ['resultados', tabBtnResultados], ['instagram', tabBtnInstagram],
      ['auto', tabBtnAuto], ['followUp', tabBtnFollowUp], ['aniversariantes', tabBtnAniversariantes], ['followUpInteligente', tabBtnFollowUpInteligente], ['funilFollowUp', tabBtnFunilFu], ['indicacoes', tabBtnIndicacoes], ['resgateOrcamentos', tabBtnResgate], ['escalaDentistas', tabBtnEscalaDent], ['relatorios', tabBtnRelatorios], ['geradorRelatorios', tabBtnGeradorRelatorios], ['integracoes', tabBtnIntegracoes],
    ].find(([, btn]) => !btn.hidden);
    if (primeiraLiberada) mudarAba(primeiraLiberada[0]);
  }
  if (!chatLog.childElementCount) {
    addBubble('Lumia pronta. Digite, aperte o microfone ou ative o modo conversa.', 'system');
  }
  setStatus('pronto', null);
  // o canvas do avatar fica em 0x0 enquanto a tela de login esta visivel (elemento pai
  // hidden) - o ResizeObserver nem sempre pega essa transicao de "escondido -> visivel",
  // entao forca a medicao de novo agora que o app realmente apareceu
  ajustarTamanhoCanvas();
  iniciarPainelSistema();
  iniciarClima();
  iniciarSino();
  testarConexaoAgenteLocal();
  if (meusDadosMe) iniciarPerfilTopo(meusDadosMe);
}

function sair() {
  pararModoConversa();
  window.speechSynthesis.cancel();
  appPassword = '';
  sessionStorage.removeItem('jarvis_password');
  passwordInput.value = '';
  appWindow.hidden = true;
  loginScreen.hidden = false;
}

logoutBtn.addEventListener('click', sair);
try {
  const avisoLogin = sessionStorage.getItem('jarvis_aviso_login');
  if (avisoLogin) { sessionStorage.removeItem('jarvis_aviso_login'); loginError.textContent = avisoLogin; }
} catch { /* sem sessionStorage */ }

if (appPassword) {
  tokenValido().then((ok) => {
    if (ok) mostrarApp();
    else { appPassword = ''; sessionStorage.removeItem('jarvis_password'); }
  });
}

// usuario vem VAZIO por padrao; so preenche se a pessoa marcou "Lembrar meu usuario" (guarda so o usuario, nunca a senha)
const lembrarUsuarioEl = document.getElementById('lembrarUsuario');
try {
  const salvo = localStorage.getItem('lumia_usuario_salvo');
  if (salvo) { usernameInput.value = salvo; lembrarUsuarioEl.checked = true; passwordInput.focus(); }
} catch { /* sem storage: segue vazio */ }

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const usuario = usernameInput.value;
  const senha = passwordInput.value;
  loginError.textContent = '';
  if (!senhaValida(senha)) {
    loginError.textContent = 'Essa senha tem um caractere invalido (parece colada de algum lugar com formatacao) - tenta digitar direto.';
    return;
  }
  const token = await tentarEntrar(usuario, senha);
  if (token === 'conta-desativada') {
    loginError.textContent = 'Sua conta esta desativada. Fale com o suporte para reativar o acesso.';
    return;
  }
  if (!token) {
    loginError.textContent = 'Usuario ou senha incorretos.';
    return;
  }
  try { if (lembrarUsuarioEl.checked) localStorage.setItem('lumia_usuario_salvo', usuario.trim()); else localStorage.removeItem('lumia_usuario_salvo'); } catch { /* sem storage */ }
  appPassword = token;
  sessionStorage.setItem('jarvis_password', token);
  await tokenValido(); // so pra popular souSuperAdmin antes de decidir mostrar a aba "Clientes"
  mostrarApp();
});

// ---------- Anexos (imagem, audio, video) ----------

let anexosPendentes = []; // [{ kind, mediaType, base64, label, thumb }]

function arquivoParaBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// reduz fotos grandes (celular tira facil 10-12MB) pra um tamanho razoavel antes de mandar
async function redimensionarImagem(file, maxDim = 1568, qualidade = 0.85) {
  const base64Original = await arquivoParaBase64(file);
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }

  let { width, height } = img;
  if (width <= maxDim && height <= maxDim && file.size < 4 * 1024 * 1024) {
    return { base64: base64Original, mediaType: file.type || 'image/jpeg' };
  }
  const escala = Math.min(1, maxDim / Math.max(width, height));
  width = Math.round(width * escala);
  height = Math.round(height * escala);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', qualidade);
  return { base64: dataUrl.split(',')[1], mediaType: 'image/jpeg' };
}

// extrai alguns quadros do video (a Lumia nao ouve o audio do video, so ve cenas dele)
function extrairQuadrosDeVideo(file, numQuadros = 3) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.preload = 'auto';
    video.src = URL.createObjectURL(file);

    const quadros = [];
    let indice = 0;
    let pontos = [];

    function capturarAtual() {
      const canvas = document.createElement('canvas');
      const escala = Math.min(1, 1024 / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * escala);
      canvas.height = Math.round(video.videoHeight * escala);
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      quadros.push(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
      indice += 1;
      if (indice < pontos.length) {
        video.currentTime = pontos[indice];
      } else {
        URL.revokeObjectURL(video.src);
        resolve(quadros);
      }
    }

    video.onloadedmetadata = () => {
      const duracao = video.duration || 0;
      pontos = Array.from({ length: numQuadros }, (_, i) => (duracao * (i + 1)) / (numQuadros + 1));
      video.currentTime = pontos[0] || 0;
    };
    video.onseeked = capturarAtual;
    video.onerror = () => { URL.revokeObjectURL(video.src); reject(new Error('nao consegui ler o video')); };
  });
}

function renderizarPreviewAnexos() {
  attachPreview.innerHTML = '';
  attachPreview.hidden = anexosPendentes.length === 0;
  anexosPendentes.forEach((anexo, i) => {
    const chip = document.createElement('div');
    chip.className = 'attach-chip';
    if (anexo.thumb) {
      const img = document.createElement('img');
      img.src = anexo.thumb;
      chip.appendChild(img);
    }
    const label = document.createElement('span');
    label.textContent = anexo.label;
    chip.appendChild(label);
    const removerBtn = document.createElement('button');
    removerBtn.type = 'button';
    removerBtn.textContent = '✕';
    removerBtn.title = 'Remover';
    removerBtn.addEventListener('click', () => {
      anexosPendentes.splice(i, 1);
      renderizarPreviewAnexos();
    });
    chip.appendChild(removerBtn);
    attachPreview.appendChild(chip);
  });
}

async function adicionarArquivo(file) {
  try {
    if (file.type.startsWith('image/')) {
      const { base64, mediaType } = await redimensionarImagem(file);
      anexosPendentes.push({ kind: 'image', mediaType, base64, label: file.name, thumb: `data:${mediaType};base64,${base64}` });
    } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      const base64 = await arquivoParaBase64(file);
      anexosPendentes.push({ kind: 'document', mediaType: 'application/pdf', base64, label: `📄 ${file.name}` });
    } else if (file.name.toLowerCase().endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const base64 = await arquivoParaBase64(file);
      anexosPendentes.push({ kind: 'word', mediaType: file.type, base64, label: `📝 ${file.name}` });
    } else if (file.name.toLowerCase().endsWith('.xlsx') || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      const base64 = await arquivoParaBase64(file);
      anexosPendentes.push({ kind: 'excel', mediaType: file.type, base64, label: `📊 ${file.name}` });
    } else if (file.type.startsWith('audio/')) {
      const base64 = await arquivoParaBase64(file);
      anexosPendentes.push({ kind: 'audio', mediaType: file.type || 'audio/mpeg', base64, label: `🎵 ${file.name}` });
    } else if (file.type.startsWith('video/')) {
      setStatus('processando video...', 'thinking');
      const quadros = await extrairQuadrosDeVideo(file);
      quadros.forEach((base64, idx) => {
        anexosPendentes.push({
          kind: 'video_frame',
          mediaType: 'image/jpeg',
          base64,
          label: `🎬 ${file.name} (quadro ${idx + 1})`,
          thumb: `data:image/jpeg;base64,${base64}`,
        });
      });
      setStatus('pronto', null);
    } else {
      addBubble(`Tipo de arquivo nao suportado: ${file.name}`, 'system');
      return;
    }
    renderizarPreviewAnexos();
  } catch (err) {
    addBubble(`Erro ao processar arquivo ${file.name}: ${err.message}`, 'system');
    setStatus('pronto', null);
  }
}

function resumirAnexosParaBolha(anexos) {
  const partes = [];
  const contagemVideo = {};
  for (const a of anexos) {
    if (a.kind === 'image') partes.push(`📷 ${a.label}`);
    else if (a.kind === 'document') partes.push(a.label);
    else if (a.kind === 'word') partes.push(a.label);
    else if (a.kind === 'excel') partes.push(a.label);
    else if (a.kind === 'audio') partes.push(a.label);
    else if (a.kind === 'video_frame') {
      const nomeArquivo = a.label.replace(/^🎬 /, '').replace(/ \(quadro \d+\)$/, '');
      contagemVideo[nomeArquivo] = (contagemVideo[nomeArquivo] || 0) + 1;
    }
  }
  for (const [nome, qtd] of Object.entries(contagemVideo)) {
    partes.push(`🎬 ${nome} (${qtd} quadro${qtd > 1 ? 's' : ''})`);
  }
  return partes.join('\n');
}

attachBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async () => {
  const arquivos = Array.from(fileInput.files || []);
  fileInput.value = '';
  for (const file of arquivos) {
    await adicionarArquivo(file);
  }
});

// ---------- Chat ----------

function setStatus(text, botState) {
  statusEl.textContent = text;
  bot.classList.remove('listening', 'thinking', 'speaking');
  if (botState) bot.classList.add(botState);

  // centraliza a troca pro video de "pensando" aqui (ponto unico por onde passam TODOS os
  // estados) em vez de espalhar chamadas em cada callsite que usa 'thinking' - assim nenhum
  // lugar que precise mostrar "pensando" fica esquecido. "speaking" e de proposito ignorado
  // aqui: quem liga a fala e iniciarFalaVisual() (chamado direto no audio.onplay), que faz o
  // dissolve DIRETO do video de pensando pro de fala - se essa funcao tambem reagisse a
  // 'speaking' voltando pro idle antes, criaria um flash de idle no meio (pensando -> idle ->
  // fala) em vez da transicao unica e continua que foi pedida.
  if (botState === 'thinking') {
    iniciarPensamentoVisual();
  } else if (botState !== 'speaking' && estaPensando()) {
    pararPensamentoVisual();
  }
}

function addBubble(text, kind) {
  const div = document.createElement('div');
  div.className = `bubble ${kind}`;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

// baixa um arquivo gerado pela Lumia (PDF/Word/Excel/grafico/imagem) - via fetch autenticado
// (com o header de senha do app) em vez de um <a href> direto, porque a API exige esse header
// em toda chamada e um link comum de navegador nao manda header nenhum
async function baixarArquivo(id, nomeArquivo, btn) {
  const textoOriginal = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Baixando...';
  try {
    const res = await fetch(`/api/arquivos/${id}`, { headers: { 'x-app-password': appPassword } });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.erro || `erro ${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    btn.textContent = 'Baixado ✓';
  } catch (err) {
    btn.textContent = textoOriginal;
    btn.disabled = false;
    addBubble(`Nao consegui baixar o arquivo: ${err.message}`, 'system');
  }
}

// anexa um botao real de download na bolha da resposta (nao um link vindo do texto da IA -
// isso nunca depende de renderizar HTML/markdown gerado por ela, so um botao que a gente cria)
function anexarBotaoDownload(bubbleEl, arquivo) {
  const btn = document.createElement('button');
  btn.className = 'botao-download-arquivo';
  btn.textContent = `⬇ Baixar ${arquivo.nomeArquivo}`;
  btn.addEventListener('click', () => baixarArquivo(arquivo.id, arquivo.nomeArquivo, btn));
  bubbleEl.appendChild(document.createElement('br'));
  bubbleEl.appendChild(btn);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// O avatar e um video real (com movimento e boca falando de verdade), gravado em fundo verde
// de estudio de verdade - entao a gente desenha cada quadro num canvas e faz chroma-key: apaga
// (ou suaviza, nas bordas) os pixels onde o verde domina claramente sobre vermelho/azul.
// #bot agora e um <canvas>; os <video> reais ficam escondidos (.bot-source) so fornecendo quadros.
// Tem varios videos de "parada" (poses/movimentos diferentes) que revezam sozinhos de vez em
// quando, e um video de fala. A troca entre qualquer um deles usa um crossfade (dissolve) em
// vez de corte seco, pra disfarcar a mudanca de pose e parecer um movimento continuo.
// duas instancias do MESMO clipe pra cada fase parada (neutro e gesto) - rodam fora de
// sincronia uma da outra, entao alternar entre elas com dissolve (ver POOLS_COM_ANTICORTE)
// evita o corte seco do <video loop> nativo quando uma fase fica em tela mais tempo que a
// duracao natural do clipe (o neutro, por exemplo, fica ate 30s com um clipe de so ~5.7s)
const poolIdleNeutro = [
  document.getElementById('botSrcIdle1a'),
  document.getElementById('botSrcIdle1b'),
];
const poolIdleGesto = [
  document.getElementById('botSrcIdle2a'),
  document.getElementById('botSrcIdle2b'),
];
const videosTalk = [
  document.getElementById('botSrcTalk1'),
  document.getElementById('botSrcTalk2'),
];
const videosPensando = [
  document.getElementById('botSrcPensando1'),
  document.getElementById('botSrcPensando2'),
];
const botCtx = bot.getContext('2d', { willReadFrequently: true });
const offCanvas = document.createElement('canvas');
const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

let videoAtivo = poolIdleNeutro[0];
let transicao = null; // { de, inicio, duracao }
let timerRevezamentoIdle = null;

// quanto o verde precisa dominar (g - max(r,b)) pra contar como fundo. Entre 0 e esse valor
// e zona de transicao (borda) - fica parcialmente transparente e com o verde residual suprimido,
// pra nao sobrar uma auréola verde ao redor do cabelo/ombros (green spill classico de chroma key)
const DOMINANCIA_VERDE_MAX = 24;

function removerFundo(imageData) {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const dominancia = g - Math.max(r, b);
    if (dominancia <= 0) continue; // verde nao domina - e ela mesma, deixa intacto
    const fator = Math.min(1, dominancia / DOMINANCIA_VERDE_MAX);
    d[i + 3] = Math.round(d[i + 3] * (1 - fator));
    const neutro = (r + b) / 2;
    d[i + 1] = Math.round(g - (g - neutro) * fator);
  }
}

function ajustarTamanhoCanvas() {
  // limita o pixel ratio usado no canvas do avatar - em tela retina/4K (dpr 3+) o canvas real
  // ficava enorme e cada quadro processado pixel a pixel (chave de croma pra tirar o fundo
  // verde) custava muito mais CPU sem ganho visivel nenhum, ja que o avatar ocupa uma area
  // modesta da tela
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = bot.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return; // ainda escondido (tela de login)
  bot.width = Math.max(1, Math.round(rect.width * dpr));
  bot.height = Math.max(1, Math.round(rect.height * dpr));
  offCanvas.width = bot.width;
  offCanvas.height = bot.height;
}
// ResizeObserver pega tanto o resize da janela quanto o momento em que o app deixa de
// estar escondido (tela de login -> app), quando o canvas passa de 0x0 pro tamanho real
new ResizeObserver(ajustarTamanhoCanvas).observe(bot);
ajustarTamanhoCanvas();

// desenha o video "cobrindo" o canvas inteiro (igual object-fit: cover), cortando o excesso
// "contain": encaixa o corpo inteiro dentro do quadro (nunca corta cabeca nem pe), ancorado
// embaixo - sobra espaco vazio nas laterais quando o quadro e mais largo que o corpo, mas
// isso e preferivel a cortar qualquer parte da Lumia (era o que "cover" fazia antes)
function desenharContido(ctx, video, destW, destH) {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return false;
  const escala = Math.min(destW / vw, destH / vh);
  const sw = vw * escala, sh = vh * escala;
  const dx = (destW - sw) / 2;
  const dy = destH - sh; // ancora embaixo - fica "de pe" no chao do quadro, nao flutuando
  ctx.clearRect(0, 0, destW, destH);
  ctx.drawImage(video, 0, 0, vw, vh, dx, dy, sw, sh);
  return true;
}

function obterQuadroTratado(ctx, video, w, h) {
  if (!desenharContido(ctx, video, w, h)) return null;
  const frame = ctx.getImageData(0, 0, w, h);
  removerFundo(frame);
  return frame;
}

function misturarQuadros(a, b, t) {
  const out = new ImageData(a.width, a.height);
  const ad = a.data, bd = b.data, od = out.data;
  for (let i = 0; i < od.length; i++) od[i] = Math.round(ad[i] * (1 - t) + bd[i] * t);
  return out;
}

// smoothstep - acelera e desacelera a transicao em vez de andar em velocidade constante,
// fica com uma cadencia mais organica (menos "computador fazendo fade")
function suavizar(t) { return t * t * (3 - 2 * t); }

// dissolve lento (pose parada trocando de outra pose parada) - aqui nao tem pressa, o
// importante e disfarcar a troca de pose, entao um fade mais longo fica mais natural
const DURACAO_CROSSFADE_IDLE_MS = 650;
// quase instantaneo ao COMECAR a falar - a boca precisa aparecer se mexendo NO MESMO frame que
// o audio comeca, nao alguns quadros depois. 120ms parece pouco mas nos primeiros ~100ms desse
// dissolve a tela ainda mostra majoritariamente a pose ANTERIOR (pensando/parada) misturada com
// a de fala - ficava perceptivelmente fora de sincronia com o audio, que ja tinha comecado.
// Com um valor bem menor que 1 quadro de render (~33ms a 30fps), o proprio "t" do dissolve ja
// chega perto de 1 (video de fala quase puro) logo no primeiro quadro renderizado depois da
// troca - dentro da margem de sincronia audio/video considerada imperceptivel (~40ms).
const DURACAO_CROSSFADE_INICIO_FALA_MS = 40;
// dissolve curto no meio de uma resposta longa (troca de um video de fala pro outro, antes
// do loop nativo) - precisa ser rapido pra nao borrar a boca em movimento por muito tempo
const DURACAO_CROSSFADE_LOOP_FALA_MS = 220;

function estaFalando() {
  return videosTalk.includes(videoAtivo);
}

function estaPensando() {
  return videosPensando.includes(videoAtivo);
}

// se chamarem trocarAvatarComTransicao de novo enquanto UMA JA esta rolando (ex: o anti-corte
// do loop trocou de instancia de fala bem no instante em que o audio termina), guarda aqui pra
// disparar assim que a atual terminar - em vez de interromper o dissolve no meio. Interromper
// no meio causava exatamente o "corte sem transicao" reportado: o "de" da nova transicao virava
// o video que AINDA nao tinha acabado de aparecer na tela (so parcialmente visivel no blend),
// entao o proximo quadro pulava desse blend parcial direto pro video cheio, um salto visivel.
let transicaoPendente = null;

// troca pra outro video (parado ou falando) com um dissolve suave em vez de corte seco -
// disfarca a mudanca de pose entre clipes diferentes. A duracao e ajustavel: rapida quando
// precisa sincronizar com audio (comeco da fala), mais lenta quando e so troca de pose parada.
function trocarAvatarComTransicao(novoVideo, duracaoMs = DURACAO_CROSSFADE_IDLE_MS) {
  if (novoVideo === videoAtivo) { transicaoPendente = null; return; }
  if (transicao) {
    transicaoPendente = { novoVideo, duracaoMs };
    return;
  }
  transicao = { de: videoAtivo, inicio: performance.now(), duracaoMs };
  novoVideo.currentTime = 0;
  novoVideo.play().catch(() => {});
  videoAtivo = novoVideo;
}

// pega o proximo video de um "pool" de 2 instancias do MESMO clipe, evitando repetir a
// instancia que acabou de tocar - usado tanto pra variar entre clipes (fala) quanto pra
// alternar entre copias do mesmo clipe fora de sincronia entre si (pensando, poses paradas),
// que e o que da o dissolve suave em vez do corte seco do <video loop> nativo (ver
// POOLS_COM_ANTICORTE/evitarCorteDoLoopNativo logo abaixo)
function criarEscolhedorDePool(pool) {
  let ultimoEscolhido = null;
  return function escolher() {
    const opcoes = pool.filter((v) => v !== ultimoEscolhido);
    const lista = opcoes.length ? opcoes : pool;
    const escolhido = lista[Math.floor(Math.random() * lista.length)];
    ultimoEscolhido = escolhido;
    return escolhido;
  };
}
const escolherVideoTalk = criarEscolhedorDePool(videosTalk);
const escolherVideoPensando = criarEscolhedorDePool(videosPensando);
const escolherVideoIdleNeutro = criarEscolhedorDePool(poolIdleNeutro);
const escolherVideoIdleGesto = criarEscolhedorDePool(poolIdleGesto);

// antecedencia com que troca pra outra instancia do mesmo pool ANTES do video ativo chegar no
// fim do proprio loop - sem isso, qualquer estado que fique em tela mais tempo que a duracao
// natural do clipe (resposta falada longa, "pensando" demorado, ou so ficar parada por 30s com
// um clipe de uns 6s) faria o proprio <video> reiniciar sozinho de corte seco a cada volta.
const ANTECEDENCIA_LOOP_S = 0.5;

// todo pool cujo video ativo precisa desse anti-corte - generico o bastante pra cobrir fala,
// pensando e as duas fases da sequencia parada sem repetir a mesma logica pra cada uma
const POOLS_COM_ANTICORTE = [
  { pool: videosTalk, escolher: escolherVideoTalk, duracaoMs: DURACAO_CROSSFADE_LOOP_FALA_MS },
  { pool: videosPensando, escolher: escolherVideoPensando, duracaoMs: DURACAO_CROSSFADE_LOOP_FALA_MS },
  { pool: poolIdleNeutro, escolher: escolherVideoIdleNeutro, duracaoMs: DURACAO_CROSSFADE_IDLE_MS },
  { pool: poolIdleGesto, escolher: escolherVideoIdleGesto, duracaoMs: DURACAO_CROSSFADE_IDLE_MS },
];

function evitarCorteDoLoopNativo() {
  if (!videoAtivo.duration || (videoAtivo.duration - videoAtivo.currentTime) >= ANTECEDENCIA_LOOP_S) return;
  const entrada = POOLS_COM_ANTICORTE.find((e) => e.pool.includes(videoAtivo));
  if (entrada) trocarAvatarComTransicao(entrada.escolher(), entrada.duracaoMs);
}

// a chave de croma (remocao do fundo verde) e processada pixel a pixel via getImageData -
// rodar isso a 60fps o tempo todo (mesmo com a Lumia parada, so respirando) e o maior peso
// do app na maquina do usuario. 30fps e imperceptivel num avatar com movimento sutil e corta
// pela metade esse custo de CPU/GPU enquanto o app fica aberto.
const FPS_ALVO_AVATAR = 30;
const INTERVALO_QUADRO_MS = 1000 / FPS_ALVO_AVATAR;
let ultimoQuadroEm = 0;

function renderizarQuadro(agora) {
  requestAnimationFrame(renderizarQuadro);
  if (agora - ultimoQuadroEm < INTERVALO_QUADRO_MS) return;
  ultimoQuadroEm = agora;

  const w = bot.width, h = bot.height;
  if (w > 0 && h > 0) {
    if (transicao) {
      const t = suavizar(Math.min(1, (performance.now() - transicao.inicio) / transicao.duracaoMs));
      const quadroDe = obterQuadroTratado(offCtx, transicao.de, w, h);
      const quadroPara = obterQuadroTratado(botCtx, videoAtivo, w, h);
      if (quadroDe && quadroPara) {
        botCtx.putImageData(misturarQuadros(quadroDe, quadroPara, t), 0, 0);
      } else if (quadroPara) {
        botCtx.putImageData(quadroPara, 0, 0);
      }
      if (t >= 1) {
        transicao = null;
        // dissolve atual acabou de resolver limpo (video cheio, sem blend) - so agora e seguro
        // comecar o proximo, se tiver algum esperando (ver transicaoPendente)
        if (transicaoPendente) {
          const { novoVideo, duracaoMs } = transicaoPendente;
          transicaoPendente = null;
          trocarAvatarComTransicao(novoVideo, duracaoMs);
        }
      }
    } else {
      evitarCorteDoLoopNativo();
      if (videoAtivo.readyState >= 2) {
        const quadro = obterQuadroTratado(botCtx, videoAtivo, w, h);
        if (quadro) botCtx.putImageData(quadro, 0, 0);
      }
    }
  }
}
requestAnimationFrame(renderizarQuadro);

// sequencia da Lumia parada (sem interacao) - pedido explicito do usuario, SO esses dois
// movimentos, nessa ordem, sempre: fica parada/seria olhando pra frente por um bom tempo, faz
// UM gesto (o clipe unico que sorri e olha de lado - e uma tomada continua, nao dois clipes
// separados) e volta a ficar parada olhando pra frente. Nunca mais que isso (nada de gesto de
// apontar - videosIdle3 continua fora da rotacao, como ja era antes). duracaoMs do gesto e
// menor que a duracao natural do proprio clipe (~6.2s) de proposito: garante que ele sempre
// toca so UMA vez, inteiro, antes de voltar pro neutro - nunca reinicia sozinho no meio.
const SEQUENCIA_IDLE = [
  { pool: poolIdleNeutro, escolher: escolherVideoIdleNeutro, duracaoMs: 30000 }, // parada, seria, olhando pra frente
  { pool: poolIdleGesto, escolher: escolherVideoIdleGesto, duracaoMs: 5000 }, // sorri e olha de lado, um play-through so
];
let indiceSequenciaIdle = 0;

function agendarProximoRevezamentoIdle() {
  clearTimeout(timerRevezamentoIdle);
  const fase = SEQUENCIA_IDLE[indiceSequenciaIdle];
  const variacao = 0.9 + Math.random() * 0.2; // +-10%, pra nao ficar cronometrado igual robo
  timerRevezamentoIdle = setTimeout(() => {
    // esta falando ou pensando - tenta de novo depois, nao interrompe pra trocar de pose parada
    if (estaFalando() || estaPensando()) { agendarProximoRevezamentoIdle(); return; }
    indiceSequenciaIdle = (indiceSequenciaIdle + 1) % SEQUENCIA_IDLE.length;
    trocarAvatarComTransicao(SEQUENCIA_IDLE[indiceSequenciaIdle].escolher());
    agendarProximoRevezamentoIdle();
  }, fase.duracaoMs * variacao);
}
agendarProximoRevezamentoIdle();

function iniciarFalaVisual() {
  clearTimeout(timerRevezamentoIdle);
  // transicao rapida aqui - a boca precisa comecar a se mexer junto com o audio, nao depois.
  // se ela ja estava no video de "pensando", esse dissolve vai DIRETO de pensando pra fala
  // (nunca passa pelo idle no meio), porque trocarAvatarComTransicao so olha pro video ativo
  // agora, nao pro estado logico anterior
  trocarAvatarComTransicao(escolherVideoTalk(), DURACAO_CROSSFADE_INICIO_FALA_MS);
}

// usado tanto ao sair da fala quanto ao sair do "pensando" sem chegar a falar (resposta so em
// texto, erro, voz desligada) - sempre volta pra fase atual da sequencia idle (nao pula
// aleatoriamente), mantendo o ritmo previsivel
function voltarParaIdleVisual() {
  clearTimeout(timerRevezamentoIdle);
  trocarAvatarComTransicao(SEQUENCIA_IDLE[indiceSequenciaIdle].escolher());
  agendarProximoRevezamentoIdle();
}

function pararFalaVisual() {
  voltarParaIdleVisual();
}

function iniciarPensamentoVisual() {
  clearTimeout(timerRevezamentoIdle);
  trocarAvatarComTransicao(escolherVideoPensando(), DURACAO_CROSSFADE_IDLE_MS);
}

function pararPensamentoVisual() {
  voltarParaIdleVisual();
}

// so um audio por vez - qualquer fala nova cancela a anterior, pra nao atropelar
let audioAtual = null;

function base64ParaBlob(base64, tipo) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}

// revela o texto na bolha em sincronia com o audio, usando o alinhamento de caracteres
// que o servidor devolve (estimado a partir da duracao real do audio gerado)
let legendaRAF = null;
function legendarProgressivo(audio, bubbleEl, characters, starts) {
  cancelAnimationFrame(legendaRAF);
  function atualizar() {
    const t = audio.currentTime;
    let idx = 0;
    while (idx < starts.length && starts[idx] <= t) idx++;
    bubbleEl.textContent = characters.slice(0, idx).join('');
    chatLog.scrollTop = chatLog.scrollHeight;
    if (!audio.paused && !audio.ended) legendaRAF = requestAnimationFrame(atualizar);
  }
  atualizar();
}

function pararLegenda(bubbleEl, textoCompleto) {
  if (legendaRAF) cancelAnimationFrame(legendaRAF);
  legendaRAF = null;
  if (bubbleEl) bubbleEl.textContent = textoCompleto;
}

async function falarComVozNatural(texto, bubbleEl) {
  // sem isso, o intervalo entre a resposta chegar (bolha "pensando" ja some antes daqui) e o
  // audio comecar a tocar ficava com a tela parada, sem feedback nenhum - parecia travado
  // mesmo quando o Kokoro so estava demorando um pouco (VPS sob carga)
  mostrarBolhaStatus('gerando_audio', 'Gerando audio...');
  let res;
  try {
    res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ text: texto }),
    });
  } finally {
    removerBolhaStatus();
  }
  if (!res.ok) throw new Error('tts indisponivel');
  const data = await res.json();
  if (!data.audio || !data.alignment) throw new Error('tts sem alinhamento');
  // texto normalizado (ex: "R$" -> "Real", "14h" -> "14 horas") que foi de fato falado - usa
  // ele na legenda final tambem, senao ela mostraria isso durante a fala e "pularia" de volta
  // pro texto original no instante em que o audio termina
  const textoFalado = data.textoFalado || texto;

  if (audioAtual) { audioAtual.pause(); audioAtual = null; }

  const blob = base64ParaBlob(data.audio, 'audio/mpeg');
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audioAtual = audio;

  const ctx = ensureAudioContext();
  if (ctx.state === 'suspended') await ctx.resume();
  const source = ctx.createMediaElementSource(audio);
  source.connect(ctx.destination);

  const characters = data.alignment.characters || [];
  const starts = data.alignment.character_start_times_seconds || [];

  await new Promise((resolve) => {
    let timeoutSeguranca = null;
    audio.onplay = () => {
      clearTimeout(timeoutSeguranca);
      setStatus('falando', 'speaking');
      iniciarFalaVisual();
      if (bubbleEl) legendarProgressivo(audio, bubbleEl, characters, starts);
    };
    const finalizar = () => {
      clearTimeout(timeoutSeguranca);
      pararFalaVisual();
      pararLegenda(bubbleEl, textoFalado);
      URL.revokeObjectURL(url);
      if (audioAtual === audio) audioAtual = null;
      resolve();
    };
    audio.onended = finalizar;
    audio.onerror = finalizar;
    audio.play().catch(finalizar);
    // se o <audio> nunca disparar "ended" (aba em segundo plano, engasgo do SO etc), o modo
    // conversa ficava esperando pra sempre sem nunca voltar a ouvir - rede de seguranca com
    // folga generosa (duracao estimada do audio, com minimo de 6s)
    timeoutSeguranca = setTimeout(finalizar, Math.max(6000, (starts[starts.length - 1] || 0) * 1000 + 4000));
  });
}


// fala a resposta revelando o texto em sincronia; se o modo conversa estiver ativo, so
// volta a ouvir depois de terminar
async function falar(texto, bubbleEl) {
  if (vozAtivada && texto) {
    try {
      await falarComVozNatural(texto, bubbleEl);
    } catch (err) {
      // a voz definitiva da Lumia e a Kokoro (auto-hospedada na VPS) - uma falha aqui costuma
      // ser um engasgo passageiro (o container reiniciando, por exemplo), entao tenta mais
      // uma vez antes de desistir, em vez de cair direto pra voz robotica do navegador. O
      // usuario pediu explicitamente pra nunca trocar de voz no meio da conversa - preferimos
      // ficar so em texto dessa vez a soar diferente dela mesma.
      console.warn('Voz da Kokoro falhou na 1a tentativa, tentando de novo:', err);
      try {
        await new Promise((r) => setTimeout(r, 500));
        await falarComVozNatural(texto, bubbleEl);
      } catch (err2) {
        console.warn('Voz da Kokoro falhou de novo, ficando so em texto (sem cair pra voz robotica):', err2);
        addBubble(`Voz indisponivel no momento (${err2.message}). A resposta acima ficou so em texto.`, 'system');
        if (bubbleEl) bubbleEl.textContent = texto;
      }
    }
  } else if (bubbleEl) {
    bubbleEl.textContent = texto;
  }
  setStatus('pronto', null);
  aguardandoResposta = false;
  if (modoConversa) setTimeout(ouvirSegmento, 350);
}

// ---------- Agente local (controle do computador) ----------
// o agente roda SO na maquina do usuario, escutando so em 127.0.0.1 - o navegador (aqui)
// e quem fala com ele, nunca o servidor na nuvem. Por isso so funciona enquanto essa aba
// esta aberta no PC de verdade, mesmo que a senha do site vaze pra alguem de fora.
const LOCAL_AGENT_URL = 'http://127.0.0.1:5391';

function obterTokenAgenteLocal() {
  return localStorage.getItem('lumia_agent_token') || '';
}

// controle de abas (abrir aba nova, mudar de aba) fica desligado por padrao, mesmo com o
// agente local conectado - o usuario pediu um botao a parte pra ligar/desligar isso quando
// quiser, sem depender so de estar/nao estar com o agente rodando
const TOOLS_CONTROLE_ABAS = new Set(['pc_abrir_aba', 'pc_mudar_aba']);
function controleAbasAtivado() {
  return localStorage.getItem('lumia_controle_abas') === '1';
}

const PC_ENDPOINTS = {
  pc_abrir_app: { path: '/abrir-app', montar: (i) => ({ nome: i.nome }) },
  pc_fechar_app: { path: '/fechar-app', montar: (i) => ({ nome: i.nome }) },
  pc_abrir_arquivo: { path: '/abrir-arquivo', montar: (i) => ({ caminho: i.caminho }) },
  pc_ler_arquivo: { path: '/ler-arquivo', montar: (i) => ({ caminho: i.caminho }) },
  pc_listar_pasta: { path: '/listar-pasta', montar: (i) => ({ caminho: i.caminho }) },
  pc_criar_arquivo: { path: '/criar-arquivo', montar: (i) => ({ caminho: i.caminho, conteudo: i.conteudo }) },
  pc_editar_arquivo: { path: '/editar-arquivo', montar: (i) => ({ caminho: i.caminho, conteudo: i.conteudo }) },
  pc_apagar_arquivo: { path: '/apagar-arquivo', montar: (i) => ({ caminho: i.caminho }) },
  pc_listar_favoritos: { path: '/favoritos', montar: () => ({}) },
  pc_listar_abas_navegador: { path: '/abas', montar: () => ({}) },
  pc_abrir_aba: { path: '/abrir-aba', montar: (i) => ({ url: i.url }) },
  pc_mudar_aba: { path: '/mudar-aba', montar: (i) => ({ termo: i.termo }) },
};

async function executarAcaoLocal(tool, input) {
  // ver_camera roda direto no navegador (getUserMedia) - nao passa pelo agente local, entao
  // nem precisa do token dele configurado
  if (tool === 'ver_camera') {
    try {
      const imagemBase64 = await capturarFrameCamera();
      return { imagemBase64, mediaType: 'image/jpeg' };
    } catch (err) {
      return { erro: `Nao consegui acessar a camera: ${err.message}` };
    }
  }

  if (TOOLS_CONTROLE_ABAS.has(tool) && !controleAbasAtivado()) {
    return { erro: 'Controle de abas do navegador esta desativado. Ative o botao "Controle de abas do navegador" no painel do agente (icone de computador) se quiser que eu faca isso.' };
  }

  const token = obterTokenAgenteLocal();
  if (!token) {
    return { erro: 'O agente local nao esta configurado neste navegador. Abre o icone de computador no topo, roda "npm run local-agent" no seu PC e cola o token que aparecer.' };
  }
  const endpoint = PC_ENDPOINTS[tool];
  if (!endpoint) return { erro: `Acao desconhecida: ${tool}` };

  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), 15000);
  try {
    const res = await fetch(LOCAL_AGENT_URL + endpoint.path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-agent-token': token },
      body: JSON.stringify(endpoint.montar(input)),
      signal: controlador.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { erro: (data && data.erro) || `agente local respondeu ${res.status}` };
    return data;
  } catch (err) {
    return { erro: `Nao consegui falar com o agente local no seu computador (${err.message}). Confirma que ele esta ligado (npm run local-agent) e que voce esta usando o app neste mesmo PC.` };
  } finally {
    clearTimeout(timer);
  }
}

async function testarConexaoAgenteLocal() {
  const token = obterTokenAgenteLocal();
  if (!token) { agentDot.classList.remove('conectado'); agentStatus.classList.remove('conectado'); agentStatus.textContent = 'Nao conectado.'; return; }
  try {
    const controlador = new AbortController();
    const timer = setTimeout(() => controlador.abort(), 4000);
    const res = await fetch(`${LOCAL_AGENT_URL}/ping`, { headers: { 'x-agent-token': token }, signal: controlador.signal });
    clearTimeout(timer);
    if (res.ok) {
      agentDot.classList.add('conectado');
      agentStatus.classList.add('conectado');
      agentStatus.textContent = 'Conectado - a Lumia ja pode controlar este computador.';
    } else {
      throw new Error('token invalido');
    }
  } catch {
    agentDot.classList.remove('conectado');
    agentStatus.classList.remove('conectado');
    agentStatus.textContent = 'Nao conectado - confirma que o agente esta rodando (npm run local-agent) e que o token esta certo.';
  }
}

agentBtn.addEventListener('click', () => {
  agentPanel.hidden = !agentPanel.hidden;
  if (!agentPanel.hidden) {
    agentTokenInput.value = obterTokenAgenteLocal();
    testarConexaoAgenteLocal();
    controleAbasToggle.checked = controleAbasAtivado();
  }
});
controleAbasToggle.addEventListener('change', () => {
  localStorage.setItem('lumia_controle_abas', controleAbasToggle.checked ? '1' : '0');
});
agentPanelClose.addEventListener('click', () => { agentPanel.hidden = true; });
agentSaveBtn.addEventListener('click', () => {
  localStorage.setItem('lumia_agent_token', agentTokenInput.value.trim());
  testarConexaoAgenteLocal();
});

// ---------- Indicador de status "ao vivo" na janela de conversa ----------
// enquanto espera a resposta de /api/chat (que pode levar um tempo se a Lumia estiver
// rodando varias ferramentas em sequencia), mostra uma bolha na propria janela de conversa
// com o que ela esta fazendo agora (pensando, calculando, transcrevendo audio, executando
// uma acao...), via polling num endpoint leve que so le um status em RAM no servidor.
let statusBubbleEl = null;
let statusPollTimer = null;

const ICONES_STATUS = {
  pensando: '🧠',
  executando: '⚙️',
  calculando: '🧮',
  transcrevendo: '🎙️',
  lendo_arquivo: '📄',
  gerando_arquivo: '📄',
  gerando_audio: '🔊',
};

function mostrarBolhaStatus(estado, detalhe) {
  if (!statusBubbleEl) {
    statusBubbleEl = document.createElement('div');
    statusBubbleEl.className = 'bubble assistant status-bubble';
    chatLog.appendChild(statusBubbleEl);
  }
  const icone = ICONES_STATUS[estado] || '💭';
  statusBubbleEl.innerHTML = `<span class="status-bubble-icone">${icone}</span><span class="status-bubble-texto">${detalhe || 'Trabalhando nisso...'}</span><span class="status-bubble-pontos"><span></span><span></span><span></span></span>`;
  chatLog.scrollTop = chatLog.scrollHeight;
}

function removerBolhaStatus() {
  if (statusBubbleEl) {
    statusBubbleEl.remove();
    statusBubbleEl = null;
  }
}

function iniciarPollingStatus() {
  pararPollingStatus();
  mostrarBolhaStatus('pensando', 'Pensando na resposta...');
  statusPollTimer = setInterval(async () => {
    try {
      const res = await fetch(`/api/chat/status?sessionId=${encodeURIComponent(sessionId)}`, {
        headers: { 'x-app-password': appPassword },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.estado) mostrarBolhaStatus(data.estado, data.detalhe);
    } catch {
      // e so um indicador visual - uma falha no polling nao pode travar o fluxo principal
    }
  }, 700);
}

function pararPollingStatus() {
  if (statusPollTimer) { clearInterval(statusPollTimer); statusPollTimer = null; }
  removerBolhaStatus();
}

async function enviarMensagem(texto) {
  const textoLimpo = (texto || '').trim();
  const anexos = anexosPendentes;
  if ((!textoLimpo && anexos.length === 0) || processandoEnvio) return;
  processandoEnvio = true;
  aguardandoResposta = true;
  clearTimeout(silenceTimer);

  anexosPendentes = [];
  renderizarPreviewAnexos();

  const resumoAnexos = anexos.length ? resumirAnexosParaBolha(anexos) : '';
  const textoBolha = textoLimpo && resumoAnexos ? `${textoLimpo}\n${resumoAnexos}` : (textoLimpo || resumoAnexos);
  addBubble(textoBolha, 'user');
  textInput.value = '';
  ajustarAlturaTextInput();
  setStatus('pensando', 'thinking');
  iniciarPollingStatus();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        message: textoLimpo,
        sessionId,
        attachments: anexos.map(({ kind, mediaType, base64, label }) => ({ kind, mediaType, base64, label })),
      }),
    });
    const raw = await res.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`Servidor respondeu algo inesperado (status ${res.status}). Tenta de novo em alguns segundos.`);
    }
    if (!res.ok) throw new Error(data.erro || 'Erro desconhecido');

    registrarComando();
    let resultado = data;
    // enquanto o servidor pedir uma acao no computador, executa aqui (via agente local) e
    // manda o resultado de volta - pode encadear mais de uma (ex: ler um arquivo, editar ele)
    while (resultado.localAction) {
      const resultadoLocal = await executarAcaoLocal(resultado.localAction.tool, resultado.localAction.input);
      const res2 = await fetch('/api/local-action-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ sessionId, resultado: resultadoLocal }),
      });
      const raw2 = await res2.text();
      let data2;
      try {
        data2 = JSON.parse(raw2);
      } catch {
        throw new Error(`Servidor respondeu algo inesperado (status ${res2.status}). Tenta de novo em alguns segundos.`);
      }
      if (!res2.ok) throw new Error(data2.erro || 'Erro desconhecido');
      resultado = data2;
    }

    pararPollingStatus();
    const bubble = addBubble('', 'assistant');
    await falar(resultado.reply, bubble);
    if (resultado.arquivo) anexarBotaoDownload(bubble, resultado.arquivo);
  } catch (err) {
    pararPollingStatus();
    addBubble(`Erro: ${err.message}`, 'system');
    setStatus('erro', null);
    aguardandoResposta = false;
    if (modoConversa) setTimeout(ouvirSegmento, 800);
  } finally {
    processandoEnvio = false;
    pararPollingStatus();
  }
}

composer.addEventListener('submit', (e) => {
  e.preventDefault();
  enviarMensagem(textInput.value);
});

// campo agora e um textarea multi-linha que cresce com o texto digitado (era um input de 1
// linha so, dificil de ver mensagens maiores) - Enter continua enviando, Shift+Enter quebra
// linha, igual WhatsApp/apps de chat em geral
function ajustarAlturaTextInput() {
  textInput.style.height = 'auto';
  textInput.style.height = `${textInput.scrollHeight}px`;
}
textInput.addEventListener('input', ajustarAlturaTextInput);
textInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    composer.requestSubmit();
  }
});

clearBtn.addEventListener('click', async () => {
  chatLog.innerHTML = '';
  // apaga de verdade no servidor (Postgres), nao so visualmente - senao a conversa "esquecida"
  // reaparecia sozinha na proxima mensagem, porque o historico continuaria salvo la
  try {
    await fetch('/api/session/clear', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ sessionId }),
    });
  } catch (err) {
    console.warn('Nao consegui confirmar a limpeza no servidor:', err);
  }
  addBubble('Conversa limpa. Pode continuar de onde quiser.', 'system');
});

extractBtn.addEventListener('click', () => {
  const linhas = Array.from(chatLog.querySelectorAll('.bubble')).map((b) => {
    const quem = b.classList.contains('user') ? 'Voce' : b.classList.contains('assistant') ? 'Lumia' : 'Sistema';
    return `${quem}: ${b.textContent}`;
  });
  const blob = new Blob([linhas.join('\n\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lumia-conversa-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

// ---------- Voz: gravacao + transcricao no servidor ----------
// A Web Speech API (webkitSpeechRecognition) nao existe no Safari/iPhone (nem no Chrome de
// iOS, que por exigencia da Apple usa o motor do Safari por baixo) - o microfone simplesmente
// nao funcionava em celular Apple. Em vez de depender do reconhecimento de voz do navegador,
// gravamos o audio de verdade (MediaRecorder, suportado em qualquer navegador/dispositivo
// moderno) e mandamos pro nosso servidor transcrever (Gemini) - funciona igual em todo lugar.

const gravacaoSuportada = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

let micStream = null;
let mediaRecorder = null;
let audioChunks = [];
let vadCtx = null;
let vadRAF = null;
let vadSource = null;
let vadAnalyser = null;
let vadFailsafeTimer = null;
const VOLUME_MINIMO_FALA = 12; // 0-255 (media de frequencia) - piso minimo do limiar de fala, mesmo apos calibrar
// se passar tanto tempo assim sem detectar NENHUMA fala, reinicia sozinho o segmento de escuta
// - antes disso, se o limiar de voz nunca disparasse (ambiente muito quieto, microfone com
// ganho baixo etc), o modo conversa ficava "ouvindo" pra sempre sem nunca fazer nada, o que
// parecia (e na pratica era) o modo conversa simplesmente nao funcionando
const SILENCIO_MAXIMO_SEM_FALAR_MS = 20000;

async function pedirMicrofone() {
  if (micStream && micStream.active) return micStream;
  // em alguns navegadores/SOs o pedido de permissao do microfone simplesmente nunca resolve
  // nem da erro (nao aparece prompt nenhum, ou fica pendurado) - sem esse limite, o modo
  // conversa ficava com o botao aceso pra sempre sem nunca comecar a ouvir de verdade
  const semResposta = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('o navegador nao respondeu ao pedido de microfone a tempo')), 10000);
  });
  micStream = await Promise.race([navigator.mediaDevices.getUserMedia({ audio: true }), semResposta]);
  return micStream;
}

function escolherMimeTypeGravacao() {
  const candidatos = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return candidatos.find((tipo) => window.MediaRecorder && MediaRecorder.isTypeSupported(tipo)) || '';
}

function blobParaBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function transcreverAudio(blob, mimeType) {
  const base64 = await blobParaBase64(blob);
  // sem limite de tempo aqui, uma trava no servidor (Whisper sobrecarregado, rede ruim etc)
  // deixava o modo conversa parado pra sempre em "transcrevendo..." sem nunca dar erro nem
  // voltar a ouvir - o servidor tenta Groq (15s) e, se falhar, cai pro Whisper auto-hospedado
  // (35s, ver WHISPER_TIMEOUT_MS em whisper.js) antes de desistir de vez - esse timeout aqui
  // tem que ser MAIOR que a soma dos dois, senao o frontend desiste primeiro e mostra "demorou
  // demais" mesmo quando o servidor teria respondido poucos segundos depois.
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), 55000);
  let res;
  try {
    res = await fetch('/api/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ audioBase64: base64, mediaType: mimeType }),
      signal: controlador.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('demorou demais pra transcrever, tenta de novo');
    throw err;
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.erro || 'erro na transcricao');
  return (data.text || '').trim();
}

// so usado no modo conversa: monitora o volume do microfone pra saber sozinho quando a
// pessoa parou de falar (no modo de toque unico, quem decide e o proprio usuario clicando de novo)
async function monitorarSilencio(stream, aoParar) {
  const ctx = ensureAudioContext();
  // sem isso, se o contexto ainda estiver suspenso (comum ate um gesto "de audio" liberar),
  // o analisador so le silencio pra sempre - a gravacao fica esperando sem nunca detectar
  // fala e nunca envia nada, o que parecia "o modo conversa nao funciona"
  if (ctx.state === 'suspended') await ctx.resume();
  vadCtx = ctx;
  // cria (e guarda pra desconectar depois em pararMonitorSilencio) um novo par source/analyser
  // a cada segmento de escuta - sem desconectar o anterior, cada rodada do modo conversa
  // deixava mais nos de audio pendurados no mesmo AudioContext pra sempre (vazamento que ia
  // deixando o navegador mais pesado quanto mais tempo a conversa continua ficava aberta)
  vadSource = ctx.createMediaStreamSource(stream);
  vadAnalyser = ctx.createAnalyser();
  vadAnalyser.fftSize = 512;
  vadSource.connect(vadAnalyser);

  const dataArray = new Uint8Array(vadAnalyser.frequencyBinCount);
  let falouAlgumaVez = false;

  // calibra o "ruido da sala" nos primeiros ~300ms antes de comecar a detectar fala de
  // verdade - assim o limiar se adapta ao microfone/ambiente de cada usuario, em vez de um
  // numero fixo que funciona numa maquina e nunca dispara em outra (ganho de mic baixo,
  // ruido de fundo diferente etc) - essa era a causa mais provavel do modo conversa parecer
  // travado: ela escutava, mas o limiar fixo nunca cruzava e nada acontecia
  const CALIBRACAO_FRAMES = 18; // ~300ms a 60fps
  let framesCalibracao = 0;
  let somaCalibracao = 0;
  let limiarFala = VOLUME_MINIMO_FALA;

  vadFailsafeTimer = setTimeout(() => { if (!falouAlgumaVez) aoParar(false); }, SILENCIO_MAXIMO_SEM_FALAR_MS);

  function checar() {
    vadAnalyser.getByteFrequencyData(dataArray);
    const media = dataArray.reduce((s, v) => s + v, 0) / dataArray.length;

    if (framesCalibracao < CALIBRACAO_FRAMES) {
      framesCalibracao++;
      somaCalibracao += media;
      if (framesCalibracao === CALIBRACAO_FRAMES) {
        const ruidoDeFundo = somaCalibracao / CALIBRACAO_FRAMES;
        limiarFala = Math.min(45, Math.max(VOLUME_MINIMO_FALA, ruidoDeFundo * 1.8 + 6));
      }
      vadRAF = requestAnimationFrame(checar);
      return;
    }

    if (media > limiarFala) {
      falouAlgumaVez = true;
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => { clearTimeout(vadFailsafeTimer); aoParar(falouAlgumaVez); }, PAUSA_TOLERANCIA_MS);
    }
    vadRAF = requestAnimationFrame(checar);
  }
  checar();
}

function pararMonitorSilencio() {
  if (vadRAF) cancelAnimationFrame(vadRAF);
  vadRAF = null;
  clearTimeout(silenceTimer);
  clearTimeout(vadFailsafeTimer);
  vadFailsafeTimer = null;
  if (vadSource) { try { vadSource.disconnect(); } catch { /* ja desconectado */ } vadSource = null; }
  if (vadAnalyser) { try { vadAnalyser.disconnect(); } catch { /* ja desconectado */ } vadAnalyser = null; }
}

async function iniciarGravacao(comDeteccaoSilencio) {
  const stream = await pedirMicrofone();
  const mimeType = escolherMimeTypeGravacao();
  audioChunks = [];
  mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };

  gravando = true;
  micBtn.classList.add('active');
  setStatus(modoConversa ? 'ouvindo (modo conversa)' : 'ouvindo...', 'listening');
  mediaRecorder.start();

  if (comDeteccaoSilencio) {
    monitorarSilencio(stream, (falouAlgumaVez) => {
      if (falouAlgumaVez) pararGravacaoEEnviar();
      else { pararGravacaoSemEnviar(); if (modoConversa) setTimeout(ouvirSegmento, 120); }
    });
  }
}

function pararGravacaoSemEnviar() {
  pararMonitorSilencio();
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.onstop = () => { gravando = false; micBtn.classList.remove('active'); };
    mediaRecorder.stop();
  } else {
    gravando = false;
    micBtn.classList.remove('active');
  }
}

async function pararGravacaoEEnviar() {
  if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
  pararMonitorSilencio();
  const mimeTypeGravado = mediaRecorder.mimeType || 'audio/webm';

  const texto = await new Promise((resolve) => {
    mediaRecorder.onstop = async () => {
      gravando = false;
      micBtn.classList.remove('active');
      if (audioChunks.length === 0) return resolve('');
      const blob = new Blob(audioChunks, { type: mimeTypeGravado });
      setStatus('transcrevendo...', 'thinking');
      try {
        resolve(await transcreverAudio(blob, mimeTypeGravado));
      } catch (err) {
        addBubble(`Nao consegui transcrever o audio: ${err.message}`, 'system');
        resolve('');
      }
    };
    mediaRecorder.stop();
  });

  if (texto) {
    enviarMensagem(texto);
  } else {
    setStatus('pronto', null);
    if (modoConversa) setTimeout(ouvirSegmento, 300);
  }
}

function ouvirSegmento() {
  if (!gravacaoSuportada || gravando || aguardandoResposta) return;
  iniciarGravacao(modoConversa).catch((err) => {
    addBubble(`Nao consegui acessar o microfone: ${err.message}`, 'system');
    if (modoConversa) pararModoConversa();
    else setStatus('pronto', null);
  });
}

if (!gravacaoSuportada) {
  micBtn.title = 'Microfone nao suportado neste navegador';
  micBtn.style.opacity = '0.35';
  convBtn.style.opacity = '0.35';
}

micBtn.addEventListener('click', () => {
  if (!gravacaoSuportada) return;
  if (modoConversa) { pararModoConversa(); return; }
  if (gravando) { pararGravacaoEEnviar(); return; }
  if (audioAtual) audioAtual.pause();
  window.speechSynthesis.cancel();
  ouvirSegmento();
});

function iniciarModoConversa() {
  if (!gravacaoSuportada) return;
  modoConversa = true;
  aguardandoResposta = false;
  convBtn.classList.add('active');
  hintEl.textContent = 'Modo conversa ativo - pode falar quando quiser';
  addBubble('Modo conversa ativado - pode falar, eu escuto e ja respondo sozinha.', 'system');
  ouvirSegmento();
}

function pararModoConversa() {
  modoConversa = false;
  aguardandoResposta = false;
  pararGravacaoSemEnviar();
  convBtn.classList.remove('active');
  hintEl.textContent = 'Aperte o microfone ou digite abaixo';
  setStatus('pronto', null);
}

convBtn.addEventListener('click', () => {
  if (modoConversa) pararModoConversa();
  else iniciarModoConversa();
});

muteBtn.addEventListener('click', () => {
  vozAtivada = !vozAtivada;
  muteBtn.textContent = vozAtivada ? '🔊' : '🔇';
  if (!vozAtivada) { window.speechSynthesis.cancel(); pararFalaVisual(); }
});

// ---------- Painel: System Stats + Uptime ----------
// dados reais do proprio servidor (CPU/RAM/disco da VPS, comandos processados) - nada
// inventado. O contador de comandos e por sessao de navegador (zera se recarregar a pagina),
// o resto vem direto do /api/system-stats.

let comandosNestaSessao = 0;
function registrarComando() {
  comandosNestaSessao++;
  commandsValue.textContent = String(comandosNestaSessao);
}

function corMedidor(elemento, percentual) {
  elemento.classList.toggle('silver', percentual < 55);
}

async function atualizarStatsSistema() {
  try {
    const res = await fetch('/api/system-stats', { headers: { 'x-app-password': appPassword } });
    if (!res.ok) return;
    const d = await res.json();

    cpuValue.textContent = `${d.cpuPercent}%`;
    cpuMini.textContent = `${d.cpuPercent}%`;
    cpuBar.style.width = `${d.cpuPercent}%`;
    corMedidor(cpuBar, d.cpuPercent);

    ramValue.textContent = `${d.ram.usadoGB} GB`;
    ramMini.textContent = `${d.ram.percentual}%`;
    ramBar.style.width = `${d.ram.percentual}%`;
    corMedidor(ramBar, d.ram.percentual);

    diskMini.textContent = d.disco ? `${d.disco.usadoGB}/${d.disco.totalGB}GB` : 'N/D';

    loadBar.style.width = `${d.cpuPercent}%`;
    corMedidor(loadBar, d.cpuPercent);
    loadLabel.textContent = d.cpuPercent < 30 ? 'Idle' : d.cpuPercent < 70 ? 'Moderate' : 'High';

    sessionValue.textContent = String(d.sessoesAtivas || 1);

    const h = Math.floor(d.uptimeSegundos / 3600).toString().padStart(2, '0');
    const m = Math.floor((d.uptimeSegundos % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(d.uptimeSegundos % 60).toString().padStart(2, '0');
    uptimeBig.textContent = `${h}:${m}:${s}`;
    uptimeLive.textContent = `${h}:${m}:${s}`;
  } catch {
    // painel decorativo em cima de dados reais - se a rede falhar por um instante, so
    // mantem o ultimo valor na tela em vez de quebrar a interface com erro visivel
  }
}

function iniciarPainelSistema() {
  atualizarStatsSistema();
  setInterval(atualizarStatsSistema, 5000);
  statsRefresh.addEventListener('click', atualizarStatsSistema);
}

// ---------- Painel: Weather ----------
// Open-Meteo (previsao) + BigDataCloud (geocodificacao reversa) - as duas sao gratuitas e
// nao exigem chave de API. Pede a localizacao real do navegador; se o usuario negar, cai
// pra Maceio/AL (onde fica a clinica) em vez de travar o painel sem dado nenhum.
const MACEIO_FALLBACK = { lat: -9.6498, lon: -35.7089, nome: 'Maceió, AL' };

const CODIGOS_TEMPO = {
  0: 'Ceu limpo', 1: 'Predominante limpo', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Neblina', 48: 'Neblina com geada', 51: 'Garoa fraca', 53: 'Garoa', 55: 'Garoa forte',
  61: 'Chuva fraca', 63: 'Chuva', 65: 'Chuva forte', 71: 'Neve fraca', 73: 'Neve',
  75: 'Neve forte', 80: 'Pancadas de chuva', 81: 'Pancadas de chuva', 82: 'Pancadas fortes',
  95: 'Tempestade', 96: 'Tempestade com granizo', 99: 'Tempestade forte',
};

async function buscarClima(lat, lon, nomeLocal) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`;
    const res = await fetch(url);
    const d = await res.json();
    const c = d.current;
    if (!c) return;

    const temp = Math.round(c.temperature_2m);
    weatherTemp.textContent = `${temp}°C`;
    weatherBadgeTemp.textContent = `${temp}°`;
    weatherBadge.hidden = false;
    weatherPlace.textContent = nomeLocal;
    weatherCond.textContent = CODIGOS_TEMPO[c.weather_code] || '';
    weatherHumidity.textContent = `${Math.round(c.relative_humidity_2m)}%`;
    weatherWind.textContent = `${c.wind_speed_10m.toFixed(1)} m/s`;
    weatherFeels.textContent = `${Math.round(c.apparent_temperature)}°C`;
  } catch {
    weatherPlace.textContent = 'Indisponivel';
  }
}

async function nomeDaLocalizacao(lat, lon) {
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`);
    const d = await res.json();
    const cidade = d.city || d.locality || d.principalSubdivision;
    return cidade ? `${cidade}${d.principalSubdivision ? ', ' + d.principalSubdivisionCode?.split('-')[1] || '' : ''}` : MACEIO_FALLBACK.nome;
  } catch {
    return MACEIO_FALLBACK.nome;
  }
}

async function obterClimaLocal() {
  if (!navigator.geolocation) {
    return buscarClima(MACEIO_FALLBACK.lat, MACEIO_FALLBACK.lon, MACEIO_FALLBACK.nome);
  }
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const nome = await nomeDaLocalizacao(latitude, longitude);
      buscarClima(latitude, longitude, nome);
    },
    () => buscarClima(MACEIO_FALLBACK.lat, MACEIO_FALLBACK.lon, MACEIO_FALLBACK.nome),
    { timeout: 8000 },
  );
}

function iniciarClima() {
  obterClimaLocal();
  setInterval(obterClimaLocal, 15 * 60 * 1000); // a cada 15min - clima nao muda rapido
  weatherRefresh.addEventListener('click', obterClimaLocal);
}

// ---------- Painel: Camera ----------
// preview da webcam local, independente do microfone/gravacao de audio - so um toggle
// liga/desliga, sem gravar nem mandar nada pra lugar nenhum.
let cameraStream = null;

async function ligarCamera() {
  if (cameraStream) return cameraStream;
  cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
  cameraVideo.srcObject = cameraStream;
  cameraVideo.hidden = false;
  cameraOffMsg.hidden = true;
  cameraHint.textContent = 'Camera ativa - fica so localmente, nada e enviado.';
  cameraToggle.classList.add('active');
  return cameraStream;
}

cameraToggle.addEventListener('click', async () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
    cameraVideo.hidden = true;
    cameraVideo.srcObject = null;
    cameraOffMsg.hidden = false;
    cameraHint.textContent = 'Camera is inactive. Click the power button to start.';
    cameraToggle.classList.remove('active');
    return;
  }
  try {
    await ligarCamera();
  } catch (err) {
    cameraHint.textContent = `Nao consegui acessar a camera: ${err.message}`;
  }
});

// usado quando a Lumia pede pra "ver" (ferramenta ver_camera) - liga a camera se estiver
// desligada, espera um quadro de verdade estar pronto e captura ele como JPEG base64
async function capturarFrameCamera() {
  await ligarCamera();
  if (cameraVideo.readyState < 2) {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('a camera demorou demais pra ficar pronta')), 5000);
      cameraVideo.addEventListener('loadeddata', () => { clearTimeout(timer); resolve(); }, { once: true });
    });
  }
  const canvas = document.createElement('canvas');
  canvas.width = cameraVideo.videoWidth || 640;
  canvas.height = cameraVideo.videoHeight || 480;
  canvas.getContext('2d').drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
}

// ---------- Sinalizacao: alteracao nao salva (vermelho) / salvo (verde) ----------
// qualquer botao de salvar pode ser "rastreado": quando o usuario mexe num dos campos dele, o
// botao fica vermelho e a aba no menu ganha um ponto vermelho, ate salvar com sucesso - ai o
// botao pisca verde e aparece o aviso "Salvo e atualizado" embaixo da tela
function rastrearAlteracoes(botao, campos) {
  const marcar = (ev) => { if (ev.isTrusted) marcarPendente(botao); };
  for (const el of campos) {
    if (!el) continue;
    el.addEventListener('input', marcar);
    el.addEventListener('change', marcar);
  }
}
function marcarPendente(botao) {
  botao.classList.remove('salvo');
  botao.classList.add('pendente');
  atualizarPendenciasMenu();
}
function limparPendente(botao) {
  botao.classList.remove('pendente');
  atualizarPendenciasMenu();
}
function acenderSalvo(botao) {
  botao.classList.remove('pendente');
  botao.classList.add('salvo');
  clearTimeout(botao._salvoTimer);
  botao._salvoTimer = setTimeout(() => botao.classList.remove('salvo'), 2500);
  atualizarPendenciasMenu();
}
function marcarSalvo(botao, mensagem) {
  if (botao) acenderSalvo(botao);
  mostrarAviso(mensagem || 'Salvo e atualizado', 'ok');
}

// PADRAO DO SISTEMA (vale pra todo botao "Salvar..." sem precisar chamar rastrearAlteracoes):
// mexeu em qualquer campo perto do botao -> ele fica prata escuro (pendente); salvou com sucesso
// (requisicao de escrita ok logo apos o clique) -> acende em branco. So age quando o botao de
// salvar mais proximo do campo e unico naquele bloco, pra nao marcar o botao errado.
function ehBotaoSalvar(b) {
  return b.dataset.salvar !== undefined || /^salvar/i.test(b.textContent.trim());
}
function botaoSalvarDoCampo(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const bs = [...p.querySelectorAll('button')].filter(ehBotaoSalvar);
    if (bs.length) return bs.length === 1 ? bs[0] : null;
  }
  return null;
}
function marcarPendenteGenerico(ev) {
  const el = ev.target;
  if (!ev.isTrusted || !el || !el.matches || !el.matches('input, textarea, select')) return;
  if (el.type === 'search' || el.type === 'file' || el.closest('[data-sem-salvar]')) return;
  if (/busca|filtro|pesquisa|search|periodo/i.test(`${el.id} ${el.className}`)) return;
  const botao = botaoSalvarDoCampo(el);
  if (botao && !botao.disabled) marcarPendente(botao);
}
document.addEventListener('input', marcarPendenteGenerico, true);
document.addEventListener('change', marcarPendenteGenerico, true);

let cliqueSalvar = null;
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('button');
  if (b && !b.disabled && ehBotaoSalvar(b)) cliqueSalvar = { b, t: Date.now() };
}, true);
const fetchAntesSalvar = window.fetch.bind(window);
window.fetch = (entrada, init) => {
  const p = fetchAntesSalvar(entrada, init);
  const metodo = String(init?.method || entrada?.method || 'GET').toUpperCase();
  const clique = cliqueSalvar;
  if (clique && metodo !== 'GET' && Date.now() - clique.t < 1500) {
    p.then((r) => { if (r.ok && clique.b.classList.contains('pendente')) acenderSalvo(clique.b); }).catch(() => {});
  }
  return p;
};
function atualizarPendenciasMenu() {
  for (const btn of document.querySelectorAll('.nav-btn[data-tab]')) {
    const id = btn.dataset.tab;
    const tab = document.getElementById(`tab${id[0].toUpperCase()}${id.slice(1)}`);
    btn.classList.toggle('pendente', !!tab?.querySelector('.pendente'));
  }
}
window.addEventListener('beforeunload', (ev) => {
  if (document.querySelector('.window-body .pendente')) { ev.preventDefault(); ev.returnValue = ''; }
});

let avisoTimer = null;
function mostrarAviso(texto, tipo = 'ok') {
  let el = document.getElementById('avisoFlutuante');
  if (!el) {
    el = document.createElement('div');
    el.id = 'avisoFlutuante';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.className = `aviso-flutuante ${tipo}`;
  el.textContent = `${tipo === 'ok' ? '✓' : '!'} ${texto}`;
  el.classList.add('visivel');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.remove('visivel'), 3200);
}

// titulo grande no topo de cada aba (etiqueta + titulo + descricao), no lugar de cada aba
// repetir o proprio cabecalho
const CABECALHOS_ABA = {
  painel: ['Início', 'Painel da Lumia', 'Converse com a Lumia e acompanhe o sistema em tempo real.'],
  agenda: ['Atendimento', 'Agenda', 'Compromissos e agendamentos, integrados ao Google Agenda.'],
  whatsapp: ['Atendimento', 'WhatsApp', 'Números conectados e status de cada instância.'],
  origem: ['Clientes', 'Origem dos leads', 'De qual campanha cada lead veio, e quanto cada uma rende.'],
  chamadas: ['Atendimento', 'Ligações', 'Ligações do WhatsApp: quantas, que horas, quanto duraram e quantas foram perdidas.'],
  disparos: ['Automação', 'Disparos', 'Campanhas de mensagens no WhatsApp: listas, programação, anexos, relatório e IA.'],
  followUp: ['Atendimento', 'Follow Up', 'Retome automaticamente os leads que pararam de responder.'],
  aniversariantes: ['Clientes', 'Aniversariantes do mês', 'Parabéns automático, no dia, para os pacientes que fazem aniversário (integrado ao Clinicorp).'],
  escalaDentistas: ['Clientes', 'Escala dos Dentistas', 'Vagas preenchidas e livres por dentista, dia, semana e mês, e o uso das cadeiras, pela escala da clínica e a agenda do Clinicorp'],
  conciencia: ['Pessoal', 'ConciencIA', 'Seu canal direto: finanças, lembretes e compromissos.'],
  resgateOrcamentos: ['Clientes', 'Resgate de orçamentos', 'Pacientes com orçamento aprovado inacabado ou sem iniciar, para a equipe retomar e fechar o restante.'],
  indicacoes: ['Clientes', 'Indicações', 'Pacientes que indicam, os indicados, a pesquisa de satisfação e o funil de contato da CRM de indicações.'],
  funilFollowUp: ['Clientes', 'Funil Follow Up', 'Dia 0 a Dia 5: uma tarefa por dia, com alerta de retorno programado pra cada lead.'],
  followUpInteligente: ['Atendimento', 'Follow Up Inteligente', 'Mensagens automáticas por etapa do funil, nos dias que você escolher.'],
  conversas: ['Atendimento', 'Conversas', 'Atenda o WhatsApp direto pela Lumia, em tempo real.'],
  crm: ['Clientes', 'CRM', 'Seus leads em cada etapa do funil, com a conversa do WhatsApp.'],
  contatos: ['Clientes', 'Contatos', 'Toda a sua base de leads: cadastre, importe e exporte planilhas.'],
  instagram: ['Redes sociais', 'Instagram', 'Publique e agende posts, responda comentários e atenda o direct.'],
  empresa: ['Minha Empresa', 'Escritório da Lumia', 'Veja seus agentes de IA trabalhando, setor por setor, em tempo real.'],
  resultados: ['Clientes', 'Resultados', 'Como está o atendimento: volume, velocidade de resposta e conversão do funil.'],
  auto: ['Automação', 'Auto Atendimento', 'Configure a IA que atende os contatos no WhatsApp.'],
  relatorios: ['Automação', 'Relatórios automáticos', 'Relatórios enviados sozinhos no WhatsApp, na frequência que você escolher.'],
  geradorRelatorios: ['Automação', 'Gerador de Relatórios', 'Relatórios de performance prontos pra mandar pro cliente.'],
  integracoes: ['Configurações', 'Integrações', 'Conecte as ferramentas e gerencie os colaboradores.'],
  cerebro: ['Administração', 'Cérebro', 'A memória viva da Lumia.'],
  clientes: ['Administração', 'Clientes', 'Contas que usam a Lumia.'],
  propostasAdmin: ['Administração', 'Gerador de Propostas', 'Propostas comerciais e assinaturas.'],
  tribo: ['Automação', 'Tribo de Agentes', 'O time de IA do seu funil: cada agente cuida de uma etapa, com a sua configuração e os seus números.'],
};
function atualizarCabecalhoAba(aba) {
  const cab = CABECALHOS_ABA[aba];
  const el = document.getElementById('pageHeader');
  if (!el) return;
  el.hidden = !cab || aba === 'cerebro' || aba === 'conversas'; // telas de tela cheia
  if (!cab) return;
  document.getElementById('pageHeaderEtiqueta').textContent = cab[0];
  document.getElementById('pageHeaderTitulo').textContent = cab[1];
  document.getElementById('pageHeaderSub').textContent = cab[2];
}

// esconde o titulo de grupo do menu quando nenhum item dele esta visivel pra essa conta
// (ex: grupo Administracao so aparece pro dono)
function atualizarGruposMenu() {
  for (const grupo of document.querySelectorAll('.nav-grupo')) {
    let el = grupo.nextElementSibling;
    let algumVisivel = false;
    while (el && !el.classList.contains('nav-grupo')) {
      if (el.classList.contains('nav-btn') && !el.hidden) algumVisivel = true;
      el = el.nextElementSibling;
    }
    grupo.hidden = !algumVisivel;
  }
}

// ---------- Abas: Painel / Agenda / WhatsApp ----------
function mudarAba(aba) {
  atualizarCabecalhoAba(aba);
  lumienAoMudarAba(aba);
  atualizarGruposMenu();
  tabPainel.hidden = aba !== 'painel';
  tabAgenda.hidden = aba !== 'agenda';
  tabWhatsapp.hidden = aba !== 'whatsapp';
  tabCrm.hidden = aba !== 'crm';
  tabConversas.hidden = aba !== 'conversas';
  tabContatos.hidden = aba !== 'contatos';
  tabResultados.hidden = aba !== 'resultados';
  tabInstagram.hidden = aba !== 'instagram';
  tabEmpresa.hidden = aba !== 'empresa';
  tabConciencia.hidden = aba !== 'conciencia';
  tabBtnConciencia.classList.toggle('active', aba === 'conciencia');
  empresaAoMudarAba(aba);
  tabAuto.hidden = aba !== 'auto';
  tabFollowUp.hidden = aba !== 'followUp';
  tabAniversariantes.hidden = aba !== 'aniversariantes';
  tabDisparos.hidden = aba !== 'disparos';
  tabChamadas.hidden = aba !== 'chamadas';
  tabOrigem.hidden = aba !== 'origem';
  tabFollowUpInteligente.hidden = aba !== 'followUpInteligente';
  tabFunilFu.hidden = aba !== 'funilFollowUp';
  tabIndicacoes.hidden = aba !== 'indicacoes';
  tabResgate.hidden = aba !== 'resgateOrcamentos';
  tabEscalaDent.hidden = aba !== 'escalaDentistas';
  tabRelatorios.hidden = aba !== 'relatorios';
  tabGeradorRelatorios.hidden = aba !== 'geradorRelatorios';
  tabIntegracoes.hidden = aba !== 'integracoes';
  tabCerebro.hidden = aba !== 'cerebro';
  tabClientes.hidden = aba !== 'clientes';
  tabPropostasAdmin.hidden = aba !== 'propostasAdmin';
  tabTribo.hidden = aba !== 'tribo';
  tabBtnPainel.classList.toggle('active', aba === 'painel');
  tabBtnAgenda.classList.toggle('active', aba === 'agenda');
  tabBtnWhatsapp.classList.toggle('active', aba === 'whatsapp');
  tabBtnCrm.classList.toggle('active', aba === 'crm');
  tabBtnConversas.classList.toggle('active', aba === 'conversas');
  tabBtnContatos.classList.toggle('active', aba === 'contatos');
  tabBtnResultados.classList.toggle('active', aba === 'resultados');
  tabBtnInstagram.classList.toggle('active', aba === 'instagram');
  tabBtnEmpresa.classList.toggle('active', aba === 'empresa');
  tabBtnAuto.classList.toggle('active', aba === 'auto');
  tabBtnFollowUp.classList.toggle('active', aba === 'followUp');
  tabBtnAniversariantes.classList.toggle('active', aba === 'aniversariantes');
  tabBtnDisparos.classList.toggle('active', aba === 'disparos');
  tabBtnChamadas.classList.toggle('active', aba === 'chamadas');
  tabBtnOrigem.classList.toggle('active', aba === 'origem');
  tabBtnFollowUpInteligente.classList.toggle('active', aba === 'followUpInteligente');
  tabBtnFunilFu.classList.toggle('active', aba === 'funilFollowUp');
  tabBtnIndicacoes.classList.toggle('active', aba === 'indicacoes');
  tabBtnResgate.classList.toggle('active', aba === 'resgateOrcamentos');
  tabBtnEscalaDent.classList.toggle('active', aba === 'escalaDentistas');
  tabBtnRelatorios.classList.toggle('active', aba === 'relatorios');
  tabBtnGeradorRelatorios.classList.toggle('active', aba === 'geradorRelatorios');
  tabBtnIntegracoes.classList.toggle('active', aba === 'integracoes');
  tabBtnCerebro.classList.toggle('active', aba === 'cerebro');
  tabBtnClientes.classList.toggle('active', aba === 'clientes');
  tabBtnPropostasAdmin.classList.toggle('active', aba === 'propostasAdmin');
  tabBtnTribo.classList.toggle('active', aba === 'tribo');
  if (aba === 'agenda') {
    carregarStatusGoogleAgenda();
    carregarEventosAgenda();
  } else if (aba === 'whatsapp') {
    carregarStatusWhatsapp();
    carregarInstanciasWhatsapp();
  } else if (aba === 'crm') {
    carregarCrm();
  } else if (aba === 'conversas') {
    carregarConversas();
  } else if (aba === 'contatos') {
    carregarContatos();
  } else if (aba === 'resultados') {
    carregarResultados();
  } else if (aba === 'instagram') {
    carregarInstagram();
  } else if (aba === 'auto') {
    carregarConfigAutoAtendimento();
  } else if (aba === 'origem') {
    carregarOrigem();
  } else if (aba === 'chamadas') {
    carregarChamadas();
  } else if (aba === 'disparos') {
    carregarDisparos();
  } else if (aba === 'followUp') {
    carregarFollowUp();
  } else if (aba === 'aniversariantes') {
    carregarAniversariantes();
  } else if (aba === 'followUpInteligente') {
    carregarFollowUpInteligente();
  } else if (aba === 'funilFollowUp') {
    carregarFunilFu();
  } else if (aba === 'indicacoes') {
    carregarIndicacoes();
  } else if (aba === 'resgateOrcamentos') {
    resCarregarModo();
  } else if (aba === 'escalaDentistas') {
    edCarregar();
  } else if (aba === 'relatorios') {
    carregarDestinatariosRelatorios();
    carregarConfigsRelatorios();
  } else if (aba === 'geradorRelatorios') {
    iniciarGeradorRelatorios();
  } else if (aba === 'integracoes') {
    carregarIntegracoes();
    carregarColaboradores();
  } else if (aba === 'clientes') {
    carregarClientes();
  } else if (aba === 'propostasAdmin') {
    carregarPropostasAssinantes();
  } else if (aba === 'tribo') {
    if (window.triboAoAbrir) window.triboAoAbrir();
  }
  // o polling do CRM (contatos + conversa aberta) so deve rodar com a aba visivel, senao fica
  // batendo na API/banco a toa em segundo plano pra sempre
  pararPollingCrm();
  if (aba === 'crm') iniciarPollingCrm();
  if (aba === 'conversas') {
    conectarEventosCrm();
    crmPollingContatos = setInterval(carregarConversas, 20000); // rede de seguranca do SSE
  }
  fecharSidebarMobile(); // no celular, escolher uma aba ja fecha a gaveta sozinho
  // o grafo 3D do Cerebro para de renderizar quando a aba nao esta visivel (nao gasta GPU/bateria a toa)
  if (aba === 'cerebro') abrirCerebro();
  else if (window.cerebroPausar) window.cerebroPausar();
}

// cerebro.js (+ a biblioteca do grafo 3D) so e baixado na PRIMEIRA vez que a aba e aberta -
// quem nunca abre (ex: cliente que nao contratou) nao baixa nada e o app continua leve
let cerebroCarregando = null;
function abrirCerebro() {
  if (window.cerebroAbrir) return window.cerebroAbrir(tabCerebro, appPassword);
  if (!cerebroCarregando) {
    cerebroCarregando = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = '/cerebro.js?v=15';
      s.onload = resolve;
      s.onerror = () => { cerebroCarregando = null; reject(new Error('falha ao carregar o Cerebro')); };
      document.head.appendChild(s);
    });
  }
  cerebroCarregando
    .then(() => { if (!tabCerebro.hidden) window.cerebroAbrir(tabCerebro, appPassword); })
    .catch((err) => addBubble(err.message, 'system'));
}

// ---------- Barra lateral em tela estreita (gaveta) ----------
function abrirSidebarMobile() { appWindow.classList.add('sidebar-aberta'); }
function fecharSidebarMobile() { appWindow.classList.remove('sidebar-aberta'); }
sidebarToggle.addEventListener('click', () => {
  appWindow.classList.contains('sidebar-aberta') ? fecharSidebarMobile() : abrirSidebarMobile();
});
// clicar no fundo escurecido (fora da gaveta) fecha ela - o proprio conteudo da aba continua
// clicavel normalmente quando a gaveta esta fechada, esse listener so age enquanto ela ta aberta
appMain.addEventListener('click', () => {
  if (appWindow.classList.contains('sidebar-aberta')) fecharSidebarMobile();
});

tabBtnPainel.addEventListener('click', () => mudarAba('painel'));
tabBtnAgenda.addEventListener('click', () => mudarAba('agenda'));
tabBtnWhatsapp.addEventListener('click', () => mudarAba('whatsapp'));
tabBtnCrm.addEventListener('click', () => mudarAba('crm'));
tabBtnConversas.addEventListener('click', () => mudarAba('conversas'));
tabBtnContatos.addEventListener('click', () => mudarAba('contatos'));
tabBtnResultados.addEventListener('click', () => mudarAba('resultados'));
tabBtnInstagram.addEventListener('click', () => mudarAba('instagram'));
tabBtnEmpresa.addEventListener('click', () => mudarAba('empresa'));

// "Minha Empresa": o escritorio 3D (Three.js + modulo proprio) so e baixado na 1a vez que a aba abre,
// e a animacao pausa assim que a aba fecha
let empresaModulo = null;
function empresaAoMudarAba(aba) {
  if (aba !== 'empresa') { empresaModulo?.pausar(); return; }
  if (empresaModulo) { empresaModulo.retomar(); return; }
  tabEmpresa.textContent = 'Carregando o escritório...';
  import('./minha-empresa.js?v=20261214b').then((m) => {
    empresaModulo = m;
    tabEmpresa.textContent = '';
    m.iniciar(tabEmpresa, { api: igApi });
    if (tabEmpresa.hidden) m.pausar();
  }).catch((err) => { tabEmpresa.textContent = `Não consegui abrir o escritório: ${err.message}`; });
}
tabBtnRelatorios.addEventListener('click', () => mudarAba('relatorios'));
tabBtnGeradorRelatorios.addEventListener('click', () => mudarAba('geradorRelatorios'));
tabBtnAuto.addEventListener('click', () => mudarAba('auto'));
tabBtnFollowUp.addEventListener('click', () => mudarAba('followUp'));
tabBtnAniversariantes.addEventListener('click', () => mudarAba('aniversariantes'));
tabBtnDisparos.addEventListener('click', () => mudarAba('disparos'));
tabBtnChamadas.addEventListener('click', () => mudarAba('chamadas'));
tabBtnOrigem.addEventListener('click', () => mudarAba('origem'));
tabBtnFollowUpInteligente.addEventListener('click', () => mudarAba('followUpInteligente'));
tabBtnFunilFu.addEventListener('click', () => mudarAba('funilFollowUp'));
tabBtnIndicacoes.addEventListener('click', () => mudarAba('indicacoes'));
tabBtnResgate.addEventListener('click', () => mudarAba('resgateOrcamentos'));
tabBtnEscalaDent.addEventListener('click', () => mudarAba('escalaDentistas'));
tabBtnIntegracoes.addEventListener('click', () => mudarAba('integracoes'));
tabBtnCerebro.addEventListener('click', () => mudarAba('cerebro'));
tabBtnClientes.addEventListener('click', () => mudarAba('clientes'));
tabBtnPropostasAdmin.addEventListener('click', () => mudarAba('propostasAdmin'));
tabBtnTribo.addEventListener('click', () => mudarAba('tribo'));

// ---------- Agenda: Google Agenda (conectar/desconectar) ----------
async function carregarStatusGoogleAgenda() {
  try {
    const res = await fetch('/api/agenda/google/status', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (data.conectado) {
      agendaGoogleStatus.textContent = 'Conectada - os compromissos ja sincronizam automaticamente.';
      agendaGoogleBtn.textContent = 'Desconectar';
      agendaGoogleBtn.classList.add('conectado');
    } else {
      agendaGoogleStatus.textContent = 'Nao conectada - a agenda funciona so aqui no app.';
      agendaGoogleBtn.textContent = 'Conectar';
      agendaGoogleBtn.classList.remove('conectado');
    }
  } catch {
    agendaGoogleStatus.textContent = 'Nao consegui checar o status da conexao.';
  }
}

agendaGoogleBtn.addEventListener('click', async () => {
  const conectado = agendaGoogleBtn.classList.contains('conectado');
  if (!conectado) {
    // precisa ser navegacao de pagina de verdade (nao fetch), entao nao da pra mandar o
    // header de autenticacao - vai por query param so nessa navegacao especifica (o servidor
    // le isso uma unica vez pra saber qual tenant esta conectando, ver server.js)
    window.location.href = `/api/agenda/google/conectar?token=${encodeURIComponent(appPassword)}`;
    return;
  }
  if (!confirm('Desconectar a Google Agenda? Os compromissos continuam salvos aqui no app, so param de sincronizar com o Google.')) return;
  try {
    await fetch('/api/agenda/google/desconectar', {
      method: 'POST',
      headers: { 'x-app-password': appPassword },
    });
    carregarStatusGoogleAgenda();
  } catch (err) {
    agendaGoogleStatus.textContent = `Erro desconectando: ${err.message}`;
  }
});

// depois do OAuth, o servidor redireciona de volta pra cá com ?agenda_google=conectado|erro -
// mostra o resultado numa bolha do chat e limpa o parametro da URL
(function tratarRetornoOAuthGoogle() {
  const params = new URLSearchParams(window.location.search);
  const resultado = params.get('agenda_google');
  if (!resultado) return;
  if (resultado === 'conectado') {
    addBubble('Google Agenda conectada com sucesso! Os compromissos ja passam a sincronizar.', 'system');
  } else if (resultado === 'erro') {
    addBubble(`Nao consegui conectar a Google Agenda: ${params.get('msg') || 'erro desconhecido'}`, 'system');
  }
  params.delete('agenda_google');
  params.delete('msg');
  const novaUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : '');
  window.history.replaceState({}, '', novaUrl);
})();

// ---------- Agenda: visao de dia estilo Clinicorp (coluna de horarios + blocos) ----------
const AGENDA_HORA_INICIO = 7; // 07:00
const AGENDA_HORA_FIM = 20; // ate 20:00 (compromissos fora dessa janela caem numa lista a parte)
const AGENDA_ALTURA_HORA = 56; // px, precisa bater com --agenda-grade-hora/linha no CSS

let agendaDiaSelecionado = new Date(); // sempre meio-dia local pra evitar virar o dia trocando fuso

function formatarDataAgendaISO(d) {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarHoraEvento(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit' });
}

function atualizarTituloDia() {
  agendaDiaTitulo.textContent = agendaDiaSelecionado.toLocaleDateString('pt-BR', {
    timeZone: 'America/Maceio',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
}

function montarGradeVazia() {
  agendaGrade.textContent = '';

  const colHoras = document.createElement('div');
  colHoras.className = 'agenda-grade-horas';
  for (let h = AGENDA_HORA_INICIO; h < AGENDA_HORA_FIM; h++) {
    const marca = document.createElement('div');
    marca.className = 'agenda-grade-hora';
    marca.textContent = `${String(h).padStart(2, '0')}:00`;
    colHoras.appendChild(marca);
  }

  const corpo = document.createElement('div');
  corpo.className = 'agenda-grade-corpo';
  corpo.id = 'agendaGradeCorpo';
  const totalHoras = AGENDA_HORA_FIM - AGENDA_HORA_INICIO;
  corpo.style.height = `${totalHoras * AGENDA_ALTURA_HORA}px`;
  for (let h = AGENDA_HORA_INICIO; h < AGENDA_HORA_FIM; h++) {
    const linha = document.createElement('div');
    linha.className = 'agenda-grade-linha';
    corpo.appendChild(linha);
  }

  agendaGrade.appendChild(colHoras);
  agendaGrade.appendChild(corpo);
  return corpo;
}

function criarBlocoEvento(ev) {
  const bloco = document.createElement('div');
  bloco.className = ev.origem === 'google' ? 'agenda-bloco agenda-bloco-google' : 'agenda-bloco';

  const titulo = document.createElement('div');
  titulo.className = 'agenda-bloco-titulo';
  titulo.textContent = ev.titulo;
  if (ev.origem === 'google') {
    const tag = document.createElement('span');
    tag.className = 'agenda-bloco-tag';
    tag.textContent = 'Google';
    titulo.appendChild(tag);
  }
  bloco.appendChild(titulo);

  const quando = document.createElement('div');
  quando.className = 'agenda-bloco-quando';
  quando.textContent = `${formatarHoraEvento(ev.inicio)} - ${formatarHoraEvento(ev.fim)}${ev.local ? ` · ${ev.local}` : ''}`;
  bloco.appendChild(quando);

  if (ev.origem !== 'google' && ev.id) {
    const cancelarBtn = document.createElement('button');
    cancelarBtn.type = 'button';
    cancelarBtn.className = 'agenda-bloco-cancelar';
    cancelarBtn.textContent = '✕';
    cancelarBtn.title = 'Cancelar compromisso';
    cancelarBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm(`Cancelar "${ev.titulo}"?`)) return;
      try {
        await fetch(`/api/agenda/eventos/${ev.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
        carregarEventosAgenda();
      } catch (err) {
        agendaErro.textContent = `Erro cancelando: ${err.message}`;
        agendaErro.hidden = false;
      }
    });
    bloco.appendChild(cancelarBtn);
  }

  return bloco;
}

function renderizarEventosAgenda(eventos) {
  const corpo = montarGradeVazia();
  const janelaInicioMin = AGENDA_HORA_INICIO * 60;
  const janelaFimMin = AGENDA_HORA_FIM * 60;
  const foraDoHorario = [];

  for (const ev of eventos) {
    const inicio = new Date(ev.inicio);
    const fim = new Date(ev.fim);
    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) continue;

    const minutosInicio = inicio.getHours() * 60 + inicio.getMinutes();
    let minutosFim = fim.getHours() * 60 + fim.getMinutes();
    if (fim.toDateString() !== inicio.toDateString()) minutosFim = janelaFimMin; // continua pro proximo dia - corta na borda

    if (minutosFim <= janelaInicioMin || minutosInicio >= janelaFimMin) {
      foraDoHorario.push(ev);
      continue;
    }

    const inicioClamp = Math.max(minutosInicio, janelaInicioMin);
    const fimClamp = Math.min(minutosFim, janelaFimMin);
    const top = ((inicioClamp - janelaInicioMin) / 60) * AGENDA_ALTURA_HORA;
    const altura = Math.max(((fimClamp - inicioClamp) / 60) * AGENDA_ALTURA_HORA, 26);

    const bloco = criarBlocoEvento(ev);
    bloco.style.top = `${top}px`;
    bloco.style.height = `${altura}px`;
    corpo.appendChild(bloco);
  }

  if (!eventos.length) {
    const vazio = document.createElement('p');
    vazio.className = 'agenda-fora-do-dia';
    vazio.textContent = 'Nenhum compromisso nesse dia.';
    corpo.appendChild(vazio);
  } else if (foraDoHorario.length) {
    const aviso = document.createElement('p');
    aviso.className = 'agenda-fora-do-dia';
    aviso.textContent = `+ ${foraDoHorario.length} compromisso(s) fora do horario ${String(AGENDA_HORA_INICIO).padStart(2, '0')}:00-${String(AGENDA_HORA_FIM).padStart(2, '0')}:00: ${foraDoHorario.map((e) => `${e.titulo} (${formatarHoraEvento(e.inicio)})`).join(', ')}`;
    agendaGrade.appendChild(aviso);
  }
}

async function carregarEventosAgenda() {
  atualizarTituloDia();
  agendaGrade.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  agendaGrade.appendChild(carregando);

  const inicioDia = new Date(agendaDiaSelecionado);
  inicioDia.setHours(0, 0, 0, 0);
  const fimDia = new Date(agendaDiaSelecionado);
  fimDia.setHours(23, 59, 59, 999);

  try {
    const params = new URLSearchParams({ from: inicioDia.toISOString(), to: fimDia.toISOString() });
    const res = await fetch(`/api/agenda/eventos?${params}`, { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    renderizarEventosAgenda(data.eventos || []);
  } catch (err) {
    agendaGrade.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar a agenda: ${err.message}`;
    agendaGrade.appendChild(erro);
  }
}

agendaRefresh.addEventListener('click', carregarEventosAgenda);
agendaDiaAnterior.addEventListener('click', () => {
  agendaDiaSelecionado.setDate(agendaDiaSelecionado.getDate() - 1);
  carregarEventosAgenda();
});
agendaDiaProximo.addEventListener('click', () => {
  agendaDiaSelecionado.setDate(agendaDiaSelecionado.getDate() + 1);
  carregarEventosAgenda();
});
agendaDiaHoje.addEventListener('click', () => {
  agendaDiaSelecionado = new Date();
  carregarEventosAgenda();
});

agendaForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  agendaErro.hidden = true;

  const data = agendaData.value;
  const horaInicio = agendaHoraInicio.value;
  const horaFim = agendaHoraFim.value;
  if (!data || !horaInicio || !horaFim) return;

  // Maceio e sempre UTC-03:00 (Brasil nao tem mais horario de verao) - monta o ISO com o
  // offset fixo pra nao depender do fuso do navegador de quem esta usando o app
  const inicio = `${data}T${horaInicio}:00-03:00`;
  const fim = `${data}T${horaFim}:00-03:00`;

  try {
    const res = await fetch('/api/agenda/eventos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        titulo: agendaTitulo.value.trim(),
        descricao: agendaDescricao.value.trim(),
        local: agendaLocal.value.trim(),
        inicio,
        fim,
      }),
    });
    const resultado = await res.json();
    if (!res.ok) throw new Error(resultado.erro || 'erro desconhecido');

    agendaForm.reset();
    carregarEventosAgenda();
  } catch (err) {
    agendaErro.textContent = err.message;
    agendaErro.hidden = false;
  }
});

// se o app abrir ja com ?agenda_google=... na URL (voltando do OAuth), mostra a aba Agenda
// direto em vez de deixar escondida atras da aba Painel
if (new URLSearchParams(window.location.search).has('agenda_google')) {
  mudarAba('agenda');
}

// ---------- WhatsApp: status da instancia ativa + numero admin ----------
async function carregarStatusWhatsapp() {
  try {
    const res = await fetch('/api/whatsapp/status', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    waInstanciaAtiva.textContent = data.instanciaAtiva || '--';
    waAdminInput.value = data.numeroAdmin || '';
    const conectada = data.estado === 'open';
    waBadge.textContent = conectada ? 'Conectada' : (data.estado === 'connecting' ? 'Conectando...' : 'Desconectada');
    waBadge.className = `wa-badge ${conectada ? 'wa-badge-ok' : 'wa-badge-off'}`;
  } catch (err) {
    waBadge.textContent = 'Erro';
    waBadge.className = 'wa-badge wa-badge-off';
    waInstanciaAtiva.textContent = err.message;
  }
}

rastrearAlteracoes(waAdminSalvar, [waAdminInput]);
waAdminSalvar.addEventListener('click', async () => {
  const numero = waAdminInput.value.replace(/\D/g, '');
  if (!numero) return;
  waAdminSalvar.disabled = true;
  try {
    const res = await fetch('/api/whatsapp/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ numero }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    addBubble('Numero autorizado do WhatsApp atualizado.', 'system');
    marcarSalvo(waAdminSalvar, 'Número autorizado atualizado');
  } catch (err) {
    addBubble(`Erro salvando numero: ${err.message}`, 'system');
  } finally {
    waAdminSalvar.disabled = false;
  }
});

// ---------- WhatsApp: lista de instancias ----------
let waQrPoll = null;
function pararAcompanharQr() { clearInterval(waQrPoll); waQrPoll = null; }
// enquanto o QR esta na tela, confere a cada 4 s se o numero conectou (ate 3 min): ai fecha o QR e oferece importar as conversas
function mostrarQr(base64, nomeInstancia) {
  waQrImg.src = base64;
  waQrArea.hidden = false;
  waQrArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  pararAcompanharQr();
  if (!nomeInstancia) return;
  const limite = Date.now() + 3 * 60 * 1000;
  waQrPoll = setInterval(async () => {
    if (Date.now() > limite || waQrArea.hidden) { pararAcompanharQr(); return; }
    try {
      const r = await fetch('/api/whatsapp/instancias', { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      const inst = (d.instancias || []).find((i) => i.nome === nomeInstancia);
      if (inst && inst.status === 'open') {
        pararAcompanharQr();
        waQrArea.hidden = true; waQrImg.src = '';
        mostrarAviso(`WhatsApp "${nomeInstancia}" conectado`, 'ok');
        carregarInstanciasWhatsapp();
      }
    } catch { /* tenta de novo no proximo ciclo */ }
  }, 4000);
}
waQrFechar.addEventListener('click', () => { waQrArea.hidden = true; waQrImg.src = ''; pararAcompanharQr(); });

// ---------- importar conversas recentes do WhatsApp conectado ----------
const waImpModal = document.getElementById('waImpModal');
const waImpEstado = { instancia: null, poll: null };
const waImpEl = (id) => document.getElementById(id);
waImpModal.addEventListener('click', (e) => { if (e.target === waImpModal || e.target.closest('[data-fechar="waImpModal"]')) { waImpModal.hidden = true; clearInterval(waImpEstado.poll); } });

async function waImpPrevia() {
  const alvo = waImpEl('waImpPrevia');
  alvo.textContent = 'Contando as conversas...';
  try {
    const r = await fetch(`/api/whatsapp/importar-conversas/previa?instancia=${encodeURIComponent(waImpEstado.instancia)}&periodo=${encodeURIComponent(waImpEl('waImpPeriodo').value)}`, { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    if (!waImpEl('waImpEtapa').options.length) {
      for (const e of d.etapas) waImpEl('waImpEtapa').add(new Option(e.nome, e.id));
      waImpEl('waImpEtapa').value = 'em_atendimento';
    }
    alvo.textContent = `${d.noPeriodo} conversa(s) neste período (de ${d.totalNoWhatsapp} que o WhatsApp trouxe).` + (d.noPeriodo < 5 ? ' Se o número foi conectado agora há pouco, o WhatsApp ainda pode estar enviando o histórico: tente de novo em alguns minutos.' : '');
    waImpEl('waImpIniciar').disabled = !d.noPeriodo;
  } catch (err) { alvo.textContent = `Não consegui contar: ${err.message}`; waImpEl('waImpIniciar').disabled = true; }
}
function waImpDesenharStatus(st) {
  const total = st.totalConversas || 0;
  const pct = total ? Math.round((st.processados / total) * 100) : 0;
  waImpEl('waImpBarra').style.width = `${pct}%`;
  const resumo = `${st.contatosNovos} contato(s) novo(s), ${st.contatosExistentes} que já existiam, ${st.mensagens} mensagens.` + (st.semTelefone ? ` ${st.semTelefone} conversa(s) sem telefone visível (o WhatsApp esconde): ficam identificadas pelo código do WhatsApp.` : '') + (st.erros ? ` ${st.erros} com erro.` : '');
  if (st.estado === 'rodando') waImpEl('waImpTexto').textContent = `${st.cancelando ? 'Cancelando... ' : 'Importando... '}${st.processados} de ${total} conversas (${pct}%). ${resumo}`;
  else {
    waImpEl('waImpTexto').textContent = `${st.estado === 'concluido' ? '✓ Importação concluída.' : st.estado === 'cancelado' ? 'Importação cancelada.' : `Importação interrompida: ${st.ultimoErro || 'erro'}`} ${resumo}`;
    waImpEl('waImpCancelar').hidden = true;
    waImpEl('waImpConcluir').hidden = false;
  }
}
async function waImpAcompanhar() {
  clearInterval(waImpEstado.poll);
  const passo = async () => {
    try {
      const r = await fetch('/api/whatsapp/importar-conversas/status', { headers: { 'x-app-password': appPassword } });
      const st = await r.json();
      if (st.estado === 'nenhuma') return;
      waImpEl('waImpForm').hidden = true; waImpEl('waImpProgresso').hidden = false;
      waImpDesenharStatus(st);
      if (st.estado !== 'rodando') {
        clearInterval(waImpEstado.poll);
        if (st.estado === 'concluido') { mostrarAviso('Conversas importadas para o CRM', 'ok'); if (typeof carregarCrm === 'function' && !tabCrm.hidden) carregarCrm(); }
      }
    } catch { /* tenta de novo */ }
  };
  await passo();
  waImpEstado.poll = setInterval(passo, 1500);
}
async function waImpAbrir(nomeInstancia) {
  waImpEstado.instancia = nomeInstancia;
  waImpEl('waImpNumero').textContent = nomeInstancia;
  waImpEl('waImpErro').hidden = true;
  waImpEl('waImpCancelar').hidden = false; waImpEl('waImpConcluir').hidden = true;
  waImpEl('waImpForm').hidden = false; waImpEl('waImpProgresso').hidden = true;
  waImpEl('waImpEtapa').textContent = '';
  waImpModal.hidden = false;
  // ja tem uma importacao rodando? mostra o andamento
  try {
    const r = await fetch('/api/whatsapp/importar-conversas/status', { headers: { 'x-app-password': appPassword } });
    const st = await r.json();
    if (st.estado === 'rodando') { waImpAcompanhar(); return; }
  } catch { /* segue pro formulario */ }
  waImpPrevia();
}
waImpEl('waImpPeriodo').addEventListener('change', waImpPrevia);
waImpEl('waImpIniciar').addEventListener('click', async () => {
  const botao = waImpEl('waImpIniciar');
  botao.disabled = true; waImpEl('waImpErro').hidden = true;
  try {
    const r = await fetch('/api/whatsapp/importar-conversas', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ instancia: waImpEstado.instancia, periodo: waImpEl('waImpPeriodo').value, etapa: waImpEl('waImpEtapa').value, pausarIA: waImpEl('waImpPausar').checked }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    try { localStorage.setItem(`waImportOferecido:${waImpEstado.instancia}`, '1'); } catch { /* sem armazenamento */ }
    waImpAcompanhar();
  } catch (err) { waImpEl('waImpErro').textContent = err.message; waImpEl('waImpErro').hidden = false; botao.disabled = false; }
});
waImpEl('waImpCancelar').addEventListener('click', async () => {
  waImpEl('waImpCancelar').disabled = true;
  await fetch('/api/whatsapp/importar-conversas/cancelar', { method: 'POST', headers: { 'x-app-password': appPassword } }).catch(() => {});
  waImpEl('waImpCancelar').disabled = false;
});
waImpEl('waImpConcluir').addEventListener('click', () => { waImpModal.hidden = true; clearInterval(waImpEstado.poll); });

async function carregarInstanciasWhatsapp() {
  waLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  waLista.appendChild(carregando);

  try {
    const [resInstancias, resStatus] = await Promise.all([
      fetch('/api/whatsapp/instancias', { headers: { 'x-app-password': appPassword } }),
      fetch('/api/whatsapp/status', { headers: { 'x-app-password': appPassword } }),
    ]);
    const dataInstancias = await resInstancias.json();
    const dataStatus = await resStatus.json();
    if (!resInstancias.ok) throw new Error(dataInstancias.erro || 'erro desconhecido');

    waLista.textContent = '';
    const instancias = dataInstancias.instancias || [];
    if (!instancias.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhuma instancia encontrada.';
      waLista.appendChild(vazio);
      return;
    }

    // numero conectado que ainda nao teve a oferta: convida a importar as conversas do mes atual
    for (const inst of instancias) {
      let oferecido = '1';
      try { oferecido = localStorage.getItem(`waImportOferecido:${inst.nome}`); } catch { /* sem armazenamento */ }
      if (inst.status !== 'open' || oferecido || !meuEhDono) continue;
      const banner = document.createElement('div');
      banner.className = 'wa-imp-banner';
      const txt = document.createElement('span');
      txt.textContent = `O número "${inst.nome}" está conectado. Quer trazer as conversas do mês atual para o CRM?`;
      const sim = document.createElement('button'); sim.type = 'button'; sim.textContent = 'Importar conversas';
      sim.addEventListener('click', () => waImpAbrir(inst.nome));
      const nao = document.createElement('button'); nao.type = 'button'; nao.className = 'wa-imp-banner-nao'; nao.textContent = 'Agora não';
      nao.addEventListener('click', () => { try { localStorage.setItem(`waImportOferecido:${inst.nome}`, '1'); } catch { /* sem armazenamento */ } banner.remove(); });
      banner.append(txt, sim, nao);
      waLista.appendChild(banner);
    }

    for (const inst of instancias) {
      const item = document.createElement('div');
      item.className = 'wa-instancia';

      const info = document.createElement('div');
      info.className = 'wa-instancia-info';
      const nome = document.createElement('div');
      nome.className = 'wa-instancia-nome';
      nome.textContent = inst.nome;
      if (inst.nome === dataStatus.instanciaAtiva) {
        const tag = document.createElement('span');
        tag.className = 'agenda-evento-tag';
        tag.textContent = 'Ativa';
        nome.appendChild(tag);
      }
      const detalhe = document.createElement('div');
      detalhe.className = 'wa-instancia-detalhe';
      detalhe.textContent = `${inst.numero || 'sem numero'} · ${inst.status || 'desconhecido'}`;
      info.appendChild(nome);
      info.appendChild(detalhe);
      item.appendChild(info);

      const acoes = document.createElement('div');
      acoes.className = 'wa-instancia-acoes';

      if ((dataInstancias.operadores || []).length > 1) {
        const opSel = document.createElement('select');
        opSel.className = 'wa-operador-sel';
        opSel.title = 'Operador responsável por este número: os leads dele entram direto com esse operador';
        opSel.add(new Option('Operador: ninguém', ''));
        for (const o of dataInstancias.operadores) opSel.add(new Option(`Operador: ${o.nome}`, String(o.id)));
        opSel.value = inst.operadorId === null || inst.operadorId === undefined ? '' : String(inst.operadorId);
        opSel.addEventListener('change', async () => {
          opSel.disabled = true;
          try {
            const r = await fetch(`/api/whatsapp/instancias/${encodeURIComponent(inst.nome)}/operador`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
              body: JSON.stringify({ operadorId: opSel.value === '' ? null : Number(opSel.value) }),
            });
            const d = await r.json();
            if (!r.ok) throw new Error(d.erro || 'erro');
            mostrarAviso(d.entregues ? `Operador do número salvo · ${d.entregues} lead(s) sem operador foram entregues a ele` : 'Operador do número salvo', 'ok');
            if (typeof carregarOperadoresCrm === 'function') carregarOperadoresCrm().catch(() => {});
            if (typeof carregarCrm === 'function' && !tabCrm.hidden) carregarCrm();
            // o cabecalho acompanha: numero e operador num lugar so
            minhaVisao.operadoresPorNumero = { ...(minhaVisao.operadoresPorNumero || {}) };
            if (opSel.value === '') delete minhaVisao.operadoresPorNumero[inst.nome]; else minhaVisao.operadoresPorNumero[inst.nome] = Number(opSel.value);
          } catch (err) { mostrarAviso(err.message, 'erro'); }
          opSel.disabled = false;
        });
        acoes.appendChild(opSel);
      }

      if (inst.nome !== dataStatus.instanciaAtiva) {
        const usarBtn = document.createElement('button');
        usarBtn.type = 'button';
        usarBtn.textContent = 'Usar esta';
        usarBtn.addEventListener('click', async () => {
          usarBtn.disabled = true;
          try {
            await fetch('/api/whatsapp/ativar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
              body: JSON.stringify({ nome: inst.nome }),
            });
            addBubble(`Instancia ativa trocada pra "${inst.nome}".`, 'system');
            carregarStatusWhatsapp();
            carregarInstanciasWhatsapp();
          } catch (err) {
            addBubble(`Erro ativando instancia: ${err.message}`, 'system');
            usarBtn.disabled = false;
          }
        });
        acoes.appendChild(usarBtn);
      }

      if (inst.status === 'open' && meuEhDono) {
        const impBtn = document.createElement('button');
        impBtn.type = 'button';
        impBtn.textContent = 'Importar conversas';
        impBtn.title = 'Traz para o CRM as conversas recentes deste número';
        impBtn.addEventListener('click', () => waImpAbrir(inst.nome));
        acoes.appendChild(impBtn);
      }

      const qrBtn = document.createElement('button');
      qrBtn.type = 'button';
      qrBtn.textContent = 'Gerar QR';
      qrBtn.addEventListener('click', async () => {
        qrBtn.disabled = true;
        try {
          const res = await fetch(`/api/whatsapp/qrcode/${encodeURIComponent(inst.nome)}`, { headers: { 'x-app-password': appPassword } });
          const data = await res.json();
          if (!res.ok || !data.qrcode) throw new Error(data.erro || 'nao consegui gerar o QR (talvez ja esteja conectada)');
          mostrarQr(data.qrcode, inst.nome);
        } catch (err) {
          addBubble(`Erro gerando QR: ${err.message}`, 'system');
        } finally {
          qrBtn.disabled = false;
        }
      });
      acoes.appendChild(qrBtn);

      const desconectarBtn = document.createElement('button');
      desconectarBtn.type = 'button';
      desconectarBtn.className = 'wa-instancia-desconectar';
      desconectarBtn.textContent = 'Desconectar';
      desconectarBtn.addEventListener('click', async () => {
        if (!confirm(`Desconectar o numero da instancia "${inst.nome}"? Vai precisar escanear um QR novo pra reconectar.`)) return;
        desconectarBtn.disabled = true;
        try {
          await fetch('/api/whatsapp/desconectar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ nome: inst.nome }),
          });
          carregarInstanciasWhatsapp();
          carregarStatusWhatsapp();
        } catch (err) {
          addBubble(`Erro desconectando: ${err.message}`, 'system');
          desconectarBtn.disabled = false;
        }
      });
      acoes.appendChild(desconectarBtn);

      item.appendChild(acoes);
      waLista.appendChild(item);
    }
  } catch (err) {
    waLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar as instancias: ${err.message}`;
    waLista.appendChild(erro);
  }
}
waRefresh.addEventListener('click', () => { carregarInstanciasWhatsapp(); carregarStatusWhatsapp(); });

waNovoCriar.addEventListener('click', async () => {
  const nome = waNovoNome.value.trim();
  if (!nome) return;
  waNovoCriar.disabled = true;
  try {
    const res = await fetch('/api/whatsapp/instancias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ nome }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    if (data.qrcode) mostrarQr(data.qrcode, nome);
    waNovoNome.value = '';
    carregarInstanciasWhatsapp();
    addBubble(`Instancia "${nome}" criada. Escaneia o QR pra conectar o numero, depois clica em "Usar esta" pra ativar ela.`, 'system');
  } catch (err) {
    addBubble(`Erro criando instancia: ${err.message}`, 'system');
  } finally {
    waNovoCriar.disabled = false;
  }
});

// ---------- CRM Kanban ----------
let crmContatoAberto = null; // {id, numero, instancia} - conversa aberta no momento, se tiver
let crmPollingContatos = null;
let crmPollingConversa = null;
let crmArrastandoId = null;

function crmFormatarQuando(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const agora = new Date();
  const mesmoDia = d.toDateString() === agora.toDateString();
  return mesmoDia
    ? d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' });
}

function crmCriarCard(contato) {
  const card = document.createElement('div');
  card.className = 'crm-card';
  card.draggable = true;
  card.dataset.id = contato.id;

  const nome = document.createElement('div');
  nome.className = 'crm-card-nome';
  nome.textContent = contato.nome || contato.numero;
  if (contato.auto_pausado) {
    const badge = document.createElement('span');
    badge.className = 'crm-card-pausado';
    badge.title = 'Auto-atendimento pausado nesta conversa';
    badge.textContent = '⏸';
    nome.appendChild(badge);
  }
  card.appendChild(nome);

  const numero = document.createElement('div');
  numero.className = 'crm-card-numero';
  numero.textContent = `${contato.numero} · ${contato.instancia}`;
  card.appendChild(numero);

  // quem esta atendendo esse lead (visivel pra toda a equipe)
  const operadorTag = document.createElement('div');
  operadorTag.className = `crm-card-operador${contato.atendente_nome ? '' : ' livre'}`;
  operadorTag.textContent = contato.atendente_nome ? `👤 ${contato.atendente_nome}` : 'Sem operador';
  card.appendChild(operadorTag);
  if (contato.origem_campanha) {
    const origemTag = document.createElement('div');
    origemTag.className = 'crm-card-origem';
    origemTag.textContent = `📣 ${contato.origem_campanha}`;
    origemTag.title = contato.origem_titulo ? `Anúncio: ${contato.origem_titulo}` : 'Origem do lead';
    card.appendChild(origemTag);
  }

  if (contato.retorno_hoje) card.classList.add('crm-card-retorno-hoje');
  if (contato.nao_lida) {
    const ponto = document.createElement('span');
    ponto.className = 'crm-card-nao-lida';
    ponto.title = 'Mensagem nova';
    nome.appendChild(ponto);
  }
  if (contato.retorno_em) {
    const ret = document.createElement('div');
    ret.className = `crm-card-retorno${contato.retorno_hoje ? ' hoje' : ''}`;
    ret.textContent = `⏰ ${contato.retorno_hoje ? 'Retorno HOJE' : 'Retorno'} ${crmFormatarRetorno(contato.retorno_em)}`;
    if (contato.retorno_nota) ret.title = contato.retorno_nota;
    card.appendChild(ret);
  }
  // pre-agendamento combinado pela IA, aguardando a atendente confirmar (dia/hora/medico)
  if (contato.etapa === 'pre_agendado' && contato.pre_agendamento) {
    const pa = contato.pre_agendamento;
    const [ano, mes, dia] = (pa.data || '').split('-');
    const pre = document.createElement('div');
    pre.className = 'crm-card-preagendamento';
    pre.textContent = `📅 ${dia && mes ? `${dia}/${mes}` : (pa.data || '')} ${pa.de || ''}${pa.medico ? ` - ${pa.medico}` : ''} · aguardando confirmação`;
    pre.title = [pa.paciente && `Paciente: ${pa.paciente}`, pa.telefone && `Telefone: ${pa.telefone}`, pa.resumo && `Resumo: ${pa.resumo}`].filter(Boolean).join(' | ');
    card.appendChild(pre);
  }

  if (contato.ultima_mensagem) {
    const preview = document.createElement('div');
    preview.className = 'crm-card-preview';
    preview.textContent = contato.ultima_mensagem;
    card.appendChild(preview);
  }

  const quando = document.createElement('div');
  quando.className = 'crm-card-quando';
  quando.textContent = crmFormatarQuando(contato.ultima_mensagem_em);
  card.appendChild(quando);

  card.addEventListener('dragstart', () => {
    crmArrastandoId = contato.id;
    card.classList.add('dragging');
  });
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    crmArrastandoId = null;
  });
  card.addEventListener('click', () => abrirConversaCrm(contato));

  return card;
}

async function carregarCrm() {
  try {
    const res = await fetch('/api/crm/contatos', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmUltimosDados = data;
    crmPreencherNumeros(data.contatos, null);
    crmCarregarFuiClinicorp();
    preencherSeletorEtapaConversa(data.etapas || []);
    await carregarOperadoresCrm();
    // pacientes dos Alertas de retorno (funil) ficam so no funil deles - a conversa continua em Conversas
    renderizarCrmBoard(data.etapas || [], crmFiltrarPorOperador((data.contatos || []).filter((c) => !c.funil)));
    if (crmContatoAberto) {
      const atualizado = (data.contatos || []).find((c) => c.id === crmContatoAberto.id);
      if (atualizado) {
        crmContatoAberto = { ...crmContatoAberto, ...atualizado };
        crmAtualizarRetorno();
        crmAtualizarBotaoPausar();
        crmAtualizarOperadorConversa();
        crmAtualizarEtapaConversa();
      }
    }
  } catch (err) {
    crmBoard.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar o CRM: ${err.message}`;
    crmBoard.appendChild(erro);
  }
}

function renderizarCrmBoard(etapas, contatos) {
  crmBoard.textContent = '';
  for (const etapa of etapas) {
    const coluna = document.createElement('div');
    coluna.className = 'crm-coluna';
    coluna.dataset.etapa = etapa.id;

    const contatosDaEtapa = contatos.filter((c) => c.etapa === etapa.id);

    const header = document.createElement('div');
    header.className = 'crm-coluna-header';
    const titulo = document.createElement('span');
    titulo.textContent = etapa.nome;
    const contagem = document.createElement('span');
    contagem.className = 'crm-coluna-contagem';
    contagem.textContent = contatosDaEtapa.length;
    header.appendChild(titulo);
    header.appendChild(contagem);
    coluna.appendChild(header);

    const cardsWrap = document.createElement('div');
    cardsWrap.className = 'crm-coluna-cards';
    if (!contatosDaEtapa.length) {
      const vazio = document.createElement('p');
      vazio.className = 'crm-coluna-vazia';
      vazio.textContent = 'Nenhum contato aqui.';
      cardsWrap.appendChild(vazio);
    } else {
      for (const contato of contatosDaEtapa) cardsWrap.appendChild(crmCriarCard(contato));
    }
    coluna.appendChild(cardsWrap);

    coluna.addEventListener('dragover', (e) => {
      e.preventDefault();
      coluna.classList.add('drag-over');
    });
    coluna.addEventListener('dragleave', () => coluna.classList.remove('drag-over'));
    coluna.addEventListener('drop', async (e) => {
      e.preventDefault();
      coluna.classList.remove('drag-over');
      const id = crmArrastandoId;
      if (!id) return;
      try {
        await fetch(`/api/crm/contatos/${id}/etapa`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
          body: JSON.stringify({ etapa: etapa.id }),
        });
        carregarCrm();
      } catch (err) {
        addBubble(`Erro movendo o card: ${err.message}`, 'system');
      }
    });

    crmBoard.appendChild(coluna);
  }
}

crmRefresh.addEventListener('click', carregarCrm);
// rolagem horizontal do board por botao - alem da barra de rolagem (que ja fica visivel/dourada
// no CSS), garante um jeito obvio de ver colunas que passam da largura da tela (ex: "Perdidos",
// a ultima, que ficava parecendo cortada sem nenhuma pista de que dava pra rolar)
crmScrollEsq.addEventListener('click', () => crmBoard.scrollBy({ left: -260, behavior: 'smooth' }));
crmScrollDir.addEventListener('click', () => crmBoard.scrollBy({ left: 260, behavior: 'smooth' }));

// tempo real via SSE (ver /api/crm/eventos no server) - o board e a conversa aberta atualizam
// na hora que uma mensagem chega/sai, sem esperar polling. O polling abaixo vira so uma rede
// de seguranca bem mais espacada, pro caso raro do SSE cair e nao reconectar sozinho.
let crmEventSource = null;

function conectarEventosCrm() {
  if (crmEventSource) return;
  crmEventSource = new EventSource(`/api/crm/eventos?senha=${encodeURIComponent(appPassword)}`);
  crmEventSource.onmessage = (ev) => {
    let data;
    try { data = JSON.parse(ev.data); } catch { return; }
    if (data.tipo === 'conta-inativa') { sairPorContaDesativada(); return; }
    if (!tabConversas.hidden) { cvTratarEvento(data); atualizarSino(); return; }
    if (data.tipo === 'mensagem') {
      carregarCrm(); // preview/ordem dos cards muda a cada mensagem nova
      if (crmContatoAberto && data.numero === crmContatoAberto.numero && data.instancia === crmContatoAberto.instancia) {
        carregarMensagensCrm();
        crmMarcarLido(crmContatoAberto.id);
      }
      atualizarSino();
    } else if (data.tipo === 'contato-atualizado') {
      carregarCrm();
      atualizarSino();
      if (data.apagado && crmContatoAberto?.id === data.contatoId) {
        crmConversa.hidden = true;
        crmContatoAberto = null;
      }
    }
  };
  // EventSource reconecta sozinho quando a conexao cai - so evita barulho no console
  crmEventSource.onerror = () => {};
}

function desconectarEventosCrm() {
  if (crmEventSource) { crmEventSource.close(); crmEventSource = null; }
}

function iniciarPollingCrm() {
  conectarEventosCrm();
  // rede de seguranca (nao a fonte principal de atualizacao) - 20s em vez dos 8s de antes
  crmPollingContatos = setInterval(carregarCrm, 20000);
}
function pararPollingCrm() {
  desconectarEventosCrm();
  if (crmPollingContatos) { clearInterval(crmPollingContatos); crmPollingContatos = null; }
  pararPollingConversaCrm();
}
function pararPollingConversaCrm() {
  if (crmPollingConversa) { clearInterval(crmPollingConversa); crmPollingConversa = null; }
}

const CRM_ICONE_MIDIA = { image: '🖼️', audio: '🎤', video: '🎥' };

function crmFormatarHora(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit' });
}

function crmFormatarSeparadorData(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hoje = new Date();
  const ontem = new Date(hoje.getTime() - 24 * 60 * 60 * 1000);
  const mesmaData = (a, b) => a.toDateString() === b.toDateString();
  if (mesmaData(d, hoje)) return 'Hoje';
  if (mesmaData(d, ontem)) return 'Ontem';
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', year: 'numeric' });
}

// visual proposital diferente do chat principal da Lumia - bolhas verde/cinza no estilo
// classico do WhatsApp (ver .crm-msg no CSS), com separador de data e timestamp+check em cada
// mensagem, pra essa aba parecer "a conversa de verdade" em vez do tema dourado do resto do app
function crmRenderizarMensagens(mensagens, log = crmConversaLog) {
  log.textContent = '';
  let ultimaDataSeparador = null;

  for (const m of mensagens) {
    const separador = crmFormatarSeparadorData(m.criado_em);
    if (separador && separador !== ultimaDataSeparador) {
      const sep = document.createElement('div');
      sep.className = 'crm-msg-data-separador';
      sep.textContent = separador;
      log.appendChild(sep);
      ultimaDataSeparador = separador;
    }

    const saida = m.direcao !== 'entrada';
    const bubble = document.createElement('div');
    bubble.className = `crm-msg ${saida ? 'crm-msg-saida' : 'crm-msg-entrada'}`;

    const corpo = document.createElement('div');
    corpo.className = 'crm-msg-corpo';
    if (m.tipo === 'image' && m.tem_midia) {
      const midia = document.createElement('div');
      midia.className = 'crm-msg-midia-imagem';
      const img = document.createElement('img');
      img.src = `/api/crm/midia/${m.id}?senha=${encodeURIComponent(appPassword)}`;
      img.alt = 'Imagem enviada pelo WhatsApp';
      img.loading = 'lazy';
      midia.appendChild(img);
      corpo.appendChild(midia);
      if (m.texto) {
        const legenda = document.createElement('div');
        legenda.className = 'crm-msg-legenda';
        legenda.textContent = m.texto;
        corpo.appendChild(legenda);
      }
    } else if (m.tipo === 'audio' && m.tem_midia) {
      const midia = document.createElement('div');
      midia.className = 'crm-msg-midia-audio';
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = `/api/crm/midia/${m.id}?senha=${encodeURIComponent(appPassword)}`;
      midia.appendChild(audio);
      corpo.appendChild(midia);
    } else if (m.tipo && m.tipo !== 'text') {
      const midia = document.createElement('div');
      midia.className = 'crm-msg-midia';
      midia.textContent = `${CRM_ICONE_MIDIA[m.tipo] || '📎'} ${m.texto || `[${m.tipo}]`}`;
      corpo.appendChild(midia);
    } else {
      corpo.textContent = m.texto || '';
    }
    bubble.appendChild(corpo);

    const meta = document.createElement('span');
    meta.className = 'crm-msg-meta';
    meta.textContent = crmFormatarHora(m.criado_em);
    if (saida) {
      const check = document.createElement('span');
      check.className = 'crm-msg-check';
      // sem status de entrega/leitura de verdade guardado no historico - so confirma que foi
      // enviada (nao finge "lido" sem esse dado real)
      check.textContent = '✓';
      meta.appendChild(check);
    }
    bubble.appendChild(meta);

    log.appendChild(bubble);
  }
  log.scrollTop = log.scrollHeight;
}

async function carregarMensagensCrm() {
  if (!crmContatoAberto) return;
  try {
    const params = new URLSearchParams({ numero: crmContatoAberto.numero, instancia: crmContatoAberto.instancia });
    const res = await fetch(`/api/crm/mensagens?${params}`, { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmRenderizarMensagens(data.mensagens || []);
  } catch (err) {
    crmConversaErro.textContent = `Nao consegui carregar a conversa: ${err.message}`;
    crmConversaErro.hidden = false;
  }
}

function crmAtualizarBotaoPausar() {
  const pausado = !!crmContatoAberto?.auto_pausado;
  crmConversaPausar.textContent = pausado ? 'Retomar auto-atendimento' : 'Pausar auto-atendimento';
  crmConversaPausar.classList.toggle('crm-btn-ativo', pausado);
}

function crmAtualizarAvatar(contato) {
  // sem foto de perfil guardada ainda - so a inicial do nome/numero como fallback, no mesmo
  // estilo circular que uma foto real ocuparia
  crmConversaAvatar.hidden = true;
  crmConversaAvatarFallback.hidden = false;
  const base = contato.nome || contato.numero || '?';
  crmConversaAvatarFallback.textContent = base.trim().charAt(0) || '?';
}

function crmAtualizarBotaoOcultar() {
  crmConversaOcultar.textContent = crmContatoAberto?.oculto ? 'Reexibir conversa' : 'Ocultar conversa';
}

function abrirConversaCrm(contato) {
  crmContatoAberto = contato;
  crmConversaNome.textContent = contato.nome || contato.numero;
  crmConversaNumero.textContent = `${contato.numero} · ${contato.instancia}`;
  crmConversaErro.hidden = true;
  crmConversa.hidden = false;
  crmAtualizarAvatar(contato);
  crmAtualizarBotaoPausar();
  crmAtualizarBotaoOcultar();
  crmAtualizarRetorno();
  crmAtualizarOperadorConversa();
  crmAtualizarEtapaConversa();
  crmRetornoPainel.hidden = true;
  if (typeof crmLigarFechar === "function") crmLigarFechar();
  crmMarcarLido(contato.id);
  carregarMensagensCrm();
  pararPollingConversaCrm();
  // o SSE (conectarEventosCrm) e a fonte principal de atualizacao em tempo real - isso aqui e
  // so uma rede de seguranca bem espacada, caso a conexao caia sem reconectar
  crmPollingConversa = setInterval(carregarMensagensCrm, 20000);
}

// ---------- Conversas (caixa de entrada estilo WhatsApp) ----------
// mesma base do CRM (crm_contatos/crm_mensagens + tempo real via /api/crm/eventos), so que no
// formato lista + conversa, pra atendente trabalhar o dia todo pelo app como no WhatsApp Web.
// Tudo que sai daqui vai pelo mesmo numero (instancia) do contato, e o que o dono responde pelo
// celular tambem aparece aqui (o webhook registra os "fromMe" como saida).
const cvBusca = document.getElementById('cvBusca');
const cvFiltros = document.getElementById('cvFiltros');
const cvInstancia = document.getElementById('cvInstancia');
const cvLista = document.getElementById('cvLista');
const cvVazio = document.getElementById('cvVazio');
const cvChatInner = document.getElementById('cvChatInner');
const cvVoltar = document.getElementById('cvVoltar');
const cvAvatar = document.getElementById('cvAvatar');
const cvNome = document.getElementById('cvNome');
const cvSub = document.getElementById('cvSub');
const cvEtapa = document.getElementById('cvEtapa');
const cvIaBtn = document.getElementById('cvIaBtn');
const cvLog = document.getElementById('cvLog');
const cvAnexoPreview = document.getElementById('cvAnexoPreview');
const cvAnexoNome = document.getElementById('cvAnexoNome');
const cvAnexoLegenda = document.getElementById('cvAnexoLegenda');
const cvAnexoCancelar = document.getElementById('cvAnexoCancelar');
const cvAnexoEnviar = document.getElementById('cvAnexoEnviar');
const cvForm = document.getElementById('cvForm');
const cvAnexarBtn = document.getElementById('cvAnexarBtn');
const cvArquivo = document.getElementById('cvArquivo');
const cvTexto = document.getElementById('cvTexto');
const cvGravarBtn = document.getElementById('cvGravarBtn');
const cvEnviarBtn = document.getElementById('cvEnviarBtn');
const cvErro = document.getElementById('cvErro');

let cvContatos = [];
let cvEtapas = [];
let cvAberto = null;
let cvFiltro = 'todas';
let cvAnexo = null; // { file, tipo }
let cvGravador = null; // { recorder, partes, stream }

const CV_LIMITE_ARQUIVO = 14 * 1024 * 1024; // em base64 vira ~19mb, dentro dos 20mb do servidor

function cvHoraLista(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const rotulo = crmFormatarSeparadorData(iso);
  if (rotulo === 'Hoje') return crmFormatarHora(iso);
  if (rotulo === 'Ontem') return 'Ontem';
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' });
}

// contato do Instagram: "numero" e o id interno da pessoa no Instagram, nao um telefone
const ehInstagram = (c) => String(c?.instancia || '').startsWith('ig:');
const rotuloContato = (c) => (ehInstagram(c) ? 'Contato do Instagram' : `+${c.numero}`);

function cvIniciais(c) {
  const base = (c.nome || '').trim();
  if (!base) return '#';
  const partes = base.split(/\s+/);
  return ((partes[0][0] || '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

function cvMostrarErro(msg) {
  cvErro.textContent = msg;
  cvErro.hidden = !msg;
}

function atualizarBadgeConversas(qtd) {
  conversasBadge.textContent = qtd > 99 ? '99+' : String(qtd);
  conversasBadge.hidden = !qtd;
}

async function carregarConversas() {
  try {
    const res = await fetch('/api/crm/contatos', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    cvContatos = data.contatos || [];
    cvEtapas = data.etapas || [];

    // mesmo numero escolhido no CRM/Contatos/Disparos (cada setor so ve o seu)
    numeroPreencher(cvInstancia, cvContatos.map((c) => c.instancia), null);

    if (cvAberto) {
      const novo = cvContatos.find((c) => c.id === cvAberto.id);
      if (novo) { cvAberto = { ...novo, nao_lida: false }; cvAtualizarTopo(); }
    }
    renderizarListaConversas();
    atualizarBadgeConversas(cvContatos.filter((c) => c.nao_lida && c.id !== cvAberto?.id && (!cvInstancia.value || c.instancia === cvInstancia.value) && contatoNoOperador(c)).length);
  } catch (err) {
    cvLista.textContent = '';
    const p = document.createElement('p');
    p.className = 'agenda-vazia';
    p.textContent = `Nao consegui carregar as conversas: ${err.message}`;
    cvLista.appendChild(p);
  }
}

function renderizarListaConversas() {
  const termo = cvBusca.value.trim().toLowerCase();
  const soDigitos = termo.replace(/\D/g, '');
  const lista = cvContatos.filter((c) => {
    if (cvInstancia.value && c.instancia !== cvInstancia.value) return false;
    if (!contatoNoOperador(c)) return false;
    if (cvFiltro === 'naoLidas' && !(c.nao_lida && c.id !== cvAberto?.id)) return false;
    if (cvFiltro === 'ia' && c.auto_pausado) return false;
    if (cvFiltro === 'humano' && !c.auto_pausado) return false;
    if (!termo) return true;
    return (c.nome || '').toLowerCase().includes(termo)
      || (soDigitos && c.numero.includes(soDigitos))
      || (c.ultima_mensagem || '').toLowerCase().includes(termo)
      || cvIdsComNota.has(c.id);
  });

  cvLista.textContent = '';
  if (!lista.length) {
    const vazio = document.createElement('div');
    vazio.className = 'cv-lista-vazia';
    vazio.textContent = cvContatos.length ? 'Nenhuma conversa com esse filtro.' : 'Nenhuma conversa ainda. Quando alguém mandar mensagem no WhatsApp conectado, aparece aqui.';
    cvLista.appendChild(vazio);
    return;
  }

  const nomeEtapa = Object.fromEntries(cvEtapas.map((e) => [e.id, e.nome]));
  for (const c of lista) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'cv-item';
    const naoLida = !!c.nao_lida && c.id !== cvAberto?.id;
    item.classList.toggle('ativo', c.id === cvAberto?.id);
    item.classList.toggle('nao-lida', naoLida);

    const avatar = document.createElement('div');
    avatar.className = 'cv-avatar';
    avatar.textContent = cvIniciais(c);

    const meio = document.createElement('div');
    meio.className = 'cv-item-meio';
    const linha1 = document.createElement('div');
    linha1.className = 'cv-item-linha';
    const nome = document.createElement('strong');
    nome.textContent = c.nome || rotuloContato(c);
    const hora = document.createElement('span');
    hora.className = 'cv-item-hora';
    hora.textContent = cvHoraLista(c.ultima_mensagem_em);
    linha1.append(nome, hora);

    const linha2 = document.createElement('div');
    linha2.className = 'cv-item-linha';
    const preview = document.createElement('span');
    preview.className = 'cv-item-preview';
    preview.textContent = c.ultima_mensagem || '';
    linha2.appendChild(preview);
    if (naoLida) {
      const ponto = document.createElement('span');
      ponto.className = 'cv-item-badge';
      ponto.textContent = '●';
      linha2.appendChild(ponto);
    }

    const tags = document.createElement('div');
    tags.className = 'cv-item-tags';
    const etapa = document.createElement('span');
    etapa.className = 'cv-tag';
    etapa.textContent = nomeEtapa[c.etapa] || c.etapa;
    tags.appendChild(etapa);
    if (c.auto_pausado) {
      const ia = document.createElement('span');
      ia.className = 'cv-tag cv-tag-humano';
      ia.textContent = 'IA pausada';
      tags.appendChild(ia);
    }
    if (c.retorno_hoje) {
      const ret = document.createElement('span');
      ret.className = 'cv-tag cv-tag-alerta';
      ret.textContent = 'Retorno hoje';
      tags.appendChild(ret);
    }

    meio.append(linha1, linha2, tags);
    item.append(avatar, meio);
    item.addEventListener('click', () => abrirConversa(c));
    cvLista.appendChild(item);
  }
}

function cvAtualizarTopo() {
  const c = cvAberto;
  if (!c) return;
  cvAvatar.textContent = cvIniciais(c);
  cvNome.textContent = c.nome || rotuloContato(c);
  cvSub.textContent = ehInstagram(c) ? `Instagram · @${c.instancia.slice(3)}` : `+${c.numero} · ${c.instancia}`;
  // Instagram: resposta pela Lumia so em texto por enquanto
  cvAnexarBtn.hidden = ehInstagram(c);
  cvGravarBtn.hidden = ehInstagram(c);
  cvEtapa.textContent = '';
  for (const e of cvEtapas) cvEtapa.appendChild(new Option(e.nome, e.id));
  cvEtapa.value = c.etapa;
  cvIaBtn.textContent = c.auto_pausado ? 'IA pausada' : 'IA atendendo';
  cvIaBtn.classList.toggle('pausada', !!c.auto_pausado);
  cvIaBtn.title = c.auto_pausado
    ? 'A IA não responde esta conversa - clique para ela voltar a atender'
    : 'A IA está respondendo esta conversa - clique para pausar e atender você mesmo';
}

function abrirConversa(contato) {
  const trocou = cvAberto?.id !== contato.id;
  cvAberto = { ...contato, nao_lida: false };
  cvVazio.hidden = true;
  cvChatInner.hidden = false;
  tabConversas.classList.add('cv-com-chat');
  cvMostrarErro('');
  cvAtualizarTopo();
  if (trocou) {
    cvLog.textContent = '';
    cvCancelarAnexo();
  }
  crmMarcarLido(contato.id);
  const local = cvContatos.find((c) => c.id === contato.id);
  if (local) local.nao_lida = false;
  renderizarListaConversas();
  atualizarBadgeConversas(cvContatos.filter((c) => c.nao_lida && c.id !== cvAberto.id).length);
  carregarMensagensConversa();
  if (window.matchMedia('(min-width: 900px)').matches) cvTexto.focus();
}

function fecharConversa() {
  cvAberto = null;
  cvChatInner.hidden = true;
  cvVazio.hidden = false;
  tabConversas.classList.remove('cv-com-chat');
  renderizarListaConversas();
}

async function carregarMensagensConversa() {
  if (!cvAberto) return;
  const pedido = cvAberto.id;
  try {
    const params = new URLSearchParams({ numero: cvAberto.numero, instancia: cvAberto.instancia });
    const res = await fetch(`/api/crm/mensagens?${params}`, { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    if (cvAberto?.id !== pedido) return; // trocou de conversa enquanto carregava
    crmRenderizarMensagens(data.mensagens || [], cvLog);
  } catch (err) {
    cvMostrarErro(`Nao consegui carregar a conversa: ${err.message}`);
  }
}

// tempo real: chamado pelo SSE do CRM (conectarEventosCrm) enquanto a aba Conversas esta aberta
function cvTratarEvento(data) {
  if (data.tipo === 'mensagem') {
    if (cvAberto && data.numero === cvAberto.numero && data.instancia === cvAberto.instancia) {
      carregarMensagensConversa();
      crmMarcarLido(cvAberto.id);
    }
    carregarConversas();
  } else if (data.tipo === 'contato-atualizado') {
    if (data.apagado && cvAberto?.id === data.contatoId) fecharConversa();
    carregarConversas();
  }
}

cvBusca.addEventListener('input', renderizarListaConversas);
cvInstancia.addEventListener('change', () => {
  numeroSalvar(cvInstancia.value);
  renderizarListaConversas();
  atualizarBadgeConversas(cvContatos.filter((c) => c.nao_lida && c.id !== cvAberto?.id && (!cvInstancia.value || c.instancia === cvInstancia.value) && contatoNoOperador(c)).length);
});
cvFiltros.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.cv-filtro');
  if (!btn) return;
  cvFiltro = btn.dataset.filtro;
  for (const b of cvFiltros.querySelectorAll('.cv-filtro')) b.classList.toggle('ativo', b === btn);
  renderizarListaConversas();
});
cvVoltar.addEventListener('click', fecharConversa);

cvEtapa.addEventListener('change', async () => {
  if (!cvAberto) return;
  const etapa = cvEtapa.value;
  try {
    const res = await fetch(`/api/crm/contatos/${cvAberto.id}/etapa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ etapa }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    cvAberto.etapa = etapa;
    mostrarAviso(`Movido para "${cvEtapa.selectedOptions[0]?.textContent || etapa}"`);
    carregarConversas();
  } catch (err) {
    cvEtapa.value = cvAberto.etapa;
    mostrarAviso(`Não consegui mudar a etapa: ${err.message}`, 'erro');
  }
});

cvIaBtn.addEventListener('click', async () => {
  if (!cvAberto) return;
  const pausado = !cvAberto.auto_pausado;
  cvIaBtn.disabled = true;
  try {
    const res = await fetch(`/api/crm/contatos/${cvAberto.id}/auto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ pausado }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    cvAberto.auto_pausado = pausado;
    cvAtualizarTopo();
    mostrarAviso(pausado ? 'IA pausada nesta conversa - agora é com você' : 'IA voltou a atender esta conversa');
    carregarConversas();
  } catch (err) {
    mostrarAviso(`Não consegui mudar: ${err.message}`, 'erro');
  } finally {
    cvIaBtn.disabled = false;
  }
});

// texto: Enter envia, Shift+Enter quebra linha (igual WhatsApp Web); a caixa cresce ate ~6 linhas
function cvAjustarAltura() {
  cvTexto.style.height = 'auto';
  cvTexto.style.height = `${Math.min(cvTexto.scrollHeight, 140)}px`;
}
cvTexto.addEventListener('input', cvAjustarAltura);
cvTexto.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
    ev.preventDefault();
    cvForm.requestSubmit();
  }
});

cvForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!cvAberto) return;
  const texto = cvTexto.value.trim();
  if (!texto) return;
  cvMostrarErro('');
  cvEnviarBtn.disabled = true;
  try {
    const res = await fetch('/api/crm/mensagens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ numero: cvAberto.numero, instancia: cvAberto.instancia, texto }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    cvTexto.value = '';
    cvAjustarAltura();
    carregarMensagensConversa();
  } catch (err) {
    cvMostrarErro(`Não enviou: ${err.message}`);
  } finally {
    cvEnviarBtn.disabled = false;
    cvTexto.focus();
  }
});

// anexo: foto/video/documento -> barra de confirmacao com legenda antes de mandar
function cvTipoDoArquivo(file) {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  return 'document';
}
function cvCancelarAnexo() {
  cvAnexo = null;
  cvAnexoPreview.hidden = true;
  cvAnexoLegenda.value = '';
}
cvAnexarBtn.addEventListener('click', () => cvArquivo.click());
cvArquivo.addEventListener('change', () => {
  const file = cvArquivo.files?.[0];
  cvArquivo.value = '';
  if (!file) return;
  if (file.size > CV_LIMITE_ARQUIVO) {
    cvMostrarErro('Arquivo grande demais (máximo 14 MB).');
    return;
  }
  cvMostrarErro('');
  cvAnexo = { file, tipo: cvTipoDoArquivo(file) };
  const icone = { image: '🖼️', video: '🎥', audio: '🎵', document: '📄' }[cvAnexo.tipo];
  cvAnexoNome.textContent = `${icone} ${file.name}`;
  cvAnexoLegenda.hidden = cvAnexo.tipo === 'audio';
  cvAnexoPreview.hidden = false;
  if (!cvAnexoLegenda.hidden) cvAnexoLegenda.focus();
});
cvAnexoCancelar.addEventListener('click', cvCancelarAnexo);
cvAnexoLegenda.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') { ev.preventDefault(); cvAnexoEnviar.click(); }
});

async function cvEnviarMidia({ tipo, base64, mimetype, fileName, legenda }) {
  const res = await fetch('/api/crm/mensagens/midia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
    body: JSON.stringify({ numero: cvAberto.numero, instancia: cvAberto.instancia, tipo, base64, mimetype, fileName, legenda }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
  carregarMensagensConversa();
}

cvAnexoEnviar.addEventListener('click', async () => {
  if (!cvAnexo || !cvAberto) return;
  cvAnexoEnviar.disabled = true;
  cvAnexoEnviar.textContent = 'Enviando...';
  cvMostrarErro('');
  try {
    const { file, tipo } = cvAnexo;
    const base64 = await arquivoParaBase64(file);
    await cvEnviarMidia({ tipo, base64, mimetype: file.type || 'application/octet-stream', fileName: file.name, legenda: cvAnexoLegenda.value.trim() });
    cvCancelarAnexo();
  } catch (err) {
    cvMostrarErro(`Não enviou o arquivo: ${err.message}`);
  } finally {
    cvAnexoEnviar.disabled = false;
    cvAnexoEnviar.textContent = 'Enviar';
  }
});

// audio: 1o clique comeca a gravar (botao fica vermelho), 2o clique para e manda como nota de voz
// (o Evolution converte pro formato do WhatsApp)
cvGravarBtn.addEventListener('click', async () => {
  if (!cvAberto) return;
  if (cvGravador) { cvGravador.recorder.stop(); return; }
  cvMostrarErro('');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    cvMostrarErro(`Não consegui usar o microfone: ${err.message}`);
    return;
  }
  const tipoPreferido = ['audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder?.isTypeSupported?.(t));
  const recorder = new MediaRecorder(stream, tipoPreferido ? { mimeType: tipoPreferido } : undefined);
  const partes = [];
  cvGravador = { recorder, partes, stream };
  recorder.addEventListener('dataavailable', (e) => { if (e.data.size) partes.push(e.data); });
  recorder.addEventListener('stop', async () => {
    stream.getTracks().forEach((t) => t.stop());
    cvGravador = null;
    cvGravarBtn.classList.remove('gravando');
    cvGravarBtn.textContent = '🎤';
    cvGravarBtn.title = 'Gravar áudio';
    const blob = new Blob(partes, { type: recorder.mimeType || 'audio/webm' });
    if (blob.size < 1500) return; // clique sem querer, nada gravado
    cvGravarBtn.disabled = true;
    try {
      const base64 = await arquivoParaBase64(blob);
      await cvEnviarMidia({ tipo: 'audio', base64, mimetype: blob.type.split(';')[0], fileName: 'audio' });
    } catch (err) {
      cvMostrarErro(`Não enviou o áudio: ${err.message}`);
    } finally {
      cvGravarBtn.disabled = false;
    }
  });
  recorder.start();
  cvGravarBtn.classList.add('gravando');
  cvGravarBtn.textContent = '⏹';
  cvGravarBtn.title = 'Parar e enviar o áudio';
});

// ---------- Contatos (base de leads: lista, cadastro, importar e exportar planilha) ----------
// mesma tabela de contatos do CRM - aqui aparecem tambem os importados/cadastrados que ainda nao
// conversaram (esses ficam fora do funil e da aba Conversas ate a primeira mensagem)
const ctBusca = document.getElementById('ctBusca');
const ctEtapa = document.getElementById('ctEtapa');
const ctEtiqueta = document.getElementById('ctEtiqueta');
const ctOrigem = document.getElementById('ctOrigem');
const ctFiltroNumero = document.getElementById('ctFiltroNumero');
const ctResumo = document.getElementById('ctResumo');
const ctCorpo = document.getElementById('ctCorpo');
const ctMaisBtn = document.getElementById('ctMaisBtn');
const ctModal = document.getElementById('ctModal');
const ctForm = document.getElementById('ctForm');
const ctModalTitulo = document.getElementById('ctModalTitulo');
const ctNome = document.getElementById('ctNome');
const ctCampoNovo = document.getElementById('ctCampoNovo');
const ctNumero = document.getElementById('ctNumero');
const ctInstanciaCad = document.getElementById('ctInstanciaCad');
const ctInstanciaCadLabel = document.getElementById('ctInstanciaCadLabel');
const ctInfoNumero = document.getElementById('ctInfoNumero');
const ctEmail = document.getElementById('ctEmail');
const ctEtiquetas = document.getElementById('ctEtiquetas');
const ctObs = document.getElementById('ctObs');
const ctModalErro = document.getElementById('ctModalErro');
const ctApagarBtn = document.getElementById('ctApagarBtn');
const ctConversarBtn = document.getElementById('ctConversarBtn');
const ctSalvarBtn = document.getElementById('ctSalvarBtn');
const ctImpModal = document.getElementById('ctImpModal');
const ctImpArquivo = document.getElementById('ctImpArquivo');
const ctImpPasso1 = document.getElementById('ctImpPasso1');
const ctImpPasso2 = document.getElementById('ctImpPasso2');
const ctImpInfo = document.getElementById('ctImpInfo');
const ctImpMapa = document.getElementById('ctImpMapa');
const ctImpInstancia = document.getElementById('ctImpInstancia');
const ctImpEtiquetaExtra = document.getElementById('ctImpEtiquetaExtra');
const ctImpModo = document.getElementById('ctImpModo');
const ctImpEtapa = document.getElementById('ctImpEtapa');
const ctImpResumo = document.getElementById('ctImpResumo');
const ctImpPrevia = document.getElementById('ctImpPrevia');
const ctImpResultado = document.getElementById('ctImpResultado');
const ctImpErro = document.getElementById('ctImpErro');
const ctImpVoltar = document.getElementById('ctImpVoltar');
const ctImpConfirmar = document.getElementById('ctImpConfirmar');
const ctImpEspelhar = document.getElementById('ctImpEspelhar');
const ctImpEspelharLabel = document.getElementById('ctImpEspelharLabel');
let ctImpEspelharPendente = false; // veio do botao "Espelhar Follow Up do Clinicorp" do CRM

const CT_POR_PAGINA = 200;
const CT_ORIGENS = { whatsapp: 'WhatsApp', importado: 'Importado', manual: 'Cadastrado' };
// campos que a importacao entende, com os nomes de coluna que costumam aparecer nas planilhas
// (comparados sem acento/maiuscula) - o cabecalho da propria exportacao sempre bate
const CT_CAMPOS_IMPORTACAO = [
  { id: 'numero', nome: 'Telefone', obrigatorio: true, apelidos: ['telefone', 'celular', 'whatsapp', 'numero', 'fone', 'tel', 'phone', 'contato', 'telefone celular', 'numero do whatsapp'] },
  { id: 'nome', nome: 'Nome', apelidos: ['nome', 'nome completo', 'cliente', 'paciente', 'lead', 'name'] },
  { id: 'email', nome: 'E-mail', apelidos: ['email', 'e-mail', 'mail'] },
  { id: 'etiquetas', nome: 'Etiquetas', apelidos: ['etiquetas', 'etiqueta', 'tags', 'tag', 'grupo', 'segmento'] },
  { id: 'observacoes', nome: 'Observações', apelidos: ['observacoes', 'observacao', 'obs', 'notas', 'anotacoes', 'comentarios'] },
  { id: 'etapa', nome: 'Etapa', apelidos: ['etapa', 'status', 'fase', 'estagio'] },
];

let ctContatos = [];
let ctEtapas = [];
let ctEtapaPendente = null; // etapa pedida pela aba Resultados antes dos contatos carregarem
let ctInstancias = [];
let ctLimite = CT_POR_PAGINA;
let ctEditando = null;
let ctImpLinhas = []; // linhas da planilha (array de arrays, sem o cabecalho)
let ctImpCabecalho = [];

const ctSemAcento = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function ctFormatarTelefone(numero, instancia) {
  if (String(instancia || '').startsWith('ig:')) return `Instagram @${instancia.slice(3)}`;
  const n = String(numero || '');
  let m = n.match(/^55(\d{2})(\d{5})(\d{4})$/);
  if (m) return `+55 (${m[1]}) ${m[2]}-${m[3]}`;
  m = n.match(/^55(\d{2})(\d{4})(\d{4})$/);
  if (m) return `+55 (${m[1]}) ${m[2]}-${m[3]}`;
  return n ? `+${n}` : '';
}

// mesma regra do servidor (crm.normalizarTelefone) - aqui so pra previa e contagem
function ctNormalizarTelefone(bruto) {
  let d = String(bruto ?? '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) d = `55${d}`;
  return d.length >= 10 && d.length <= 15 ? d : null;
}

async function carregarContatos() {
  try {
    const res = await fetch('/api/crm/base-contatos', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    ctContatos = data.contatos || [];
    ctEtapas = data.etapas || [];
    ctInstancias = data.instancias || [];
    numeroPreencher(ctFiltroNumero, [...ctInstancias, ...ctContatos.map((c) => c.instancia)], null);

    const etapaAtual = ctEtapa.value;
    ctEtapa.textContent = '';
    ctEtapa.appendChild(new Option('Todas as etapas', ''));
    for (const e of ctEtapas) ctEtapa.appendChild(new Option(e.nome, e.id));
    ctEtapa.value = ctEtapaPendente || etapaAtual;
    ctEtapaPendente = null;

    const etiquetas = new Map();
    for (const c of ctContatos) for (const t of c.etiquetas || []) if (!etiquetas.has(t.toLowerCase())) etiquetas.set(t.toLowerCase(), t);
    const etiquetaAtual = ctEtiqueta.value;
    ctEtiqueta.textContent = '';
    ctEtiqueta.appendChild(new Option('Todas as etiquetas', ''));
    for (const t of [...etiquetas.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))) ctEtiqueta.appendChild(new Option(t, t));
    ctEtiqueta.value = [...etiquetas.values()].includes(etiquetaAtual) ? etiquetaAtual : '';
    ctEtiqueta.hidden = !etiquetas.size;

    renderizarContatos();
  } catch (err) {
    ctCorpo.textContent = '';
    ctResumo.textContent = `Não consegui carregar os contatos: ${err.message}`;
  }
}

function ctFiltrados() {
  const termo = ctSemAcento(ctBusca.value);
  const digitos = termo.replace(/\D/g, '');
  return ctContatos.filter((c) => {
    if (ctFiltroNumero.value && c.instancia !== ctFiltroNumero.value) return false;
    if (ctEtapa.value && c.etapa !== ctEtapa.value) return false;
    if (ctOrigem.value && c.origem !== ctOrigem.value) return false;
    if (ctEtiqueta.value && !(c.etiquetas || []).includes(ctEtiqueta.value)) return false;
    if (!termo) return true;
    return ctSemAcento(c.nome).includes(termo)
      || ctSemAcento(c.email).includes(termo)
      || (c.etiquetas || []).some((t) => ctSemAcento(t).includes(termo))
      || (digitos.length >= 3 && c.numero.includes(digitos));
  });
}

function renderizarContatos() {
  const lista = ctFiltrados();
  const nomeEtapa = Object.fromEntries(ctEtapas.map((e) => [e.id, e.nome]));
  const total = ctContatos.filter((c) => !ctFiltroNumero.value || c.instancia === ctFiltroNumero.value).length;
  ctResumo.textContent = !total
    ? 'Nenhum contato ainda. Eles aparecem aqui sozinhos quando alguém conversa no WhatsApp, ou você pode cadastrar e importar uma planilha.'
    : lista.length === total
      ? `${total} ${total === 1 ? 'contato' : 'contatos'}`
      : `${lista.length} de ${total} contatos com esse filtro`;

  ctCorpo.textContent = '';
  for (const c of lista.slice(0, ctLimite)) {
    const tr = document.createElement('tr');
    tr.tabIndex = 0;
    tr.addEventListener('click', () => abrirModalContato(c));
    tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') abrirModalContato(c); });

    const celula = (texto, classe) => {
      const td = document.createElement('td');
      if (classe) td.className = classe;
      td.textContent = texto;
      tr.appendChild(td);
      return td;
    };
    const tdNome = celula(c.nome || 'Sem nome', c.nome ? 'ct-nome' : 'ct-nome ct-vazio');
    tdNome.dataset.rotulo = 'Nome';
    if (c.qtd_notas) { const q = document.createElement('span'); q.className = 'ct-notas-qtd'; q.textContent = `📝 ${c.qtd_notas}`; q.title = `${c.qtd_notas} anotação(ões)`; tdNome.appendChild(q); }
    celula(ctFormatarTelefone(c.numero, c.instancia), 'ct-tel').dataset.rotulo = 'WhatsApp';
    celula(c.email || '', 'ct-email').dataset.rotulo = 'E-mail';
    const tdTags = celula('', 'ct-tags');
    tdTags.dataset.rotulo = 'Etiquetas';
    for (const t of c.etiquetas || []) {
      const chip = document.createElement('span');
      chip.className = 'ct-chip';
      chip.textContent = t;
      tdTags.appendChild(chip);
    }
    celula(nomeEtapa[c.etapa] || c.etapa, 'ct-etapa').dataset.rotulo = 'Etapa';
    celula(c.ultima_mensagem_em ? crmFormatarQuando(c.ultima_mensagem_em) : 'Sem conversa', c.ultima_mensagem_em ? '' : 'ct-vazio').dataset.rotulo = 'Última conversa';
    celula(CT_ORIGENS[c.origem] || c.origem, 'ct-origem').dataset.rotulo = 'Origem';
    ctCorpo.appendChild(tr);
  }
  ctMaisBtn.hidden = lista.length <= ctLimite;
  if (!ctMaisBtn.hidden) ctMaisBtn.textContent = `Mostrar mais (${lista.length - ctLimite} restantes)`;
}

ctFiltroNumero.addEventListener('change', () => numeroSalvar(ctFiltroNumero.value));
for (const el of [ctFiltroNumero, ctEtapa, ctEtiqueta, ctOrigem]) el.addEventListener('change', () => { ctLimite = CT_POR_PAGINA; renderizarContatos(); });
ctBusca.addEventListener('input', () => { ctLimite = CT_POR_PAGINA; renderizarContatos(); });
ctMaisBtn.addEventListener('click', () => { ctLimite += CT_POR_PAGINA; renderizarContatos(); });

function ctPreencherInstancias(select) {
  select.textContent = '';
  for (const i of ctInstancias) select.appendChild(new Option(i, i));
}

function ctFecharModal(modal) {
  modal.hidden = true;
  if (modal === ctModal) limparPendente(ctSalvarBtn);
}
for (const btn of document.querySelectorAll('.ct-fechar')) {
  btn.addEventListener('click', () => ctFecharModal(document.getElementById(btn.dataset.fechar)));
}
for (const modal of [ctModal, ctImpModal]) {
  modal.addEventListener('click', (ev) => { if (ev.target === modal) ctFecharModal(modal); });
}
document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  if (!ctModal.hidden) ctFecharModal(ctModal);
  else if (!ctImpModal.hidden) ctFecharModal(ctImpModal);
});

function ctMostrarErroModal(msg) {
  ctModalErro.textContent = msg || '';
  ctModalErro.hidden = !msg;
}

function abrirModalContato(contato) {
  ctEditando = contato || null;
  ctMostrarErroModal('');
  limparPendente(ctSalvarBtn);
  ctModalTitulo.textContent = contato ? (contato.nome || ctFormatarTelefone(contato.numero)) : 'Novo contato';
  ctNome.value = contato?.nome || '';
  ctEmail.value = contato?.email || '';
  ctEtiquetas.value = (contato?.etiquetas || []).join(', ');
  ctObs.value = contato?.observacoes || '';
  ctCampoNovo.hidden = !!contato;
  ctInfoNumero.hidden = !contato;
  ctApagarBtn.hidden = !contato;
  ctConversarBtn.hidden = !contato;
  if (contato) {
    ctInfoNumero.textContent = `WhatsApp ${ctFormatarTelefone(contato.numero)} · atendido pelo número ${contato.instancia}`;
  } else {
    ctNumero.value = '';
    ctPreencherInstancias(ctInstanciaCad);
    ctInstanciaCadLabel.hidden = ctInstancias.length < 2;
    if (!ctInstancias.length) ctMostrarErroModal('Conecte um número na aba WhatsApp antes de cadastrar contatos.');
  }
  ctNotasEl.hidden = !contato;
  ctPainelNotas.definirContato(contato ? contato.id : null);
  ctModal.hidden = false;
  (contato ? ctNome : ctNumero).focus();
}

rastrearAlteracoes(ctSalvarBtn, [ctNome, ctNumero, ctInstanciaCad, ctEmail, ctEtiquetas, ctObs]);
document.getElementById('ctNovoBtn').addEventListener('click', () => abrirModalContato(null));

ctForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  ctMostrarErroModal('');
  const dados = { nome: ctNome.value, email: ctEmail.value, etiquetas: ctEtiquetas.value, observacoes: ctObs.value };
  if (!ctEditando) Object.assign(dados, { numero: ctNumero.value, instancia: ctInstanciaCad.value || ctInstancias[0] });
  ctSalvarBtn.disabled = true;
  try {
    const res = await fetch(ctEditando ? `/api/crm/base-contatos/${ctEditando.id}` : '/api/crm/base-contatos', {
      method: ctEditando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify(dados),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    marcarSalvo(ctSalvarBtn, ctEditando ? 'Contato atualizado' : 'Contato cadastrado');
    ctModal.hidden = true;
    carregarContatos();
  } catch (err) {
    ctMostrarErroModal(err.message);
  } finally {
    ctSalvarBtn.disabled = false;
  }
});

ctApagarBtn.addEventListener('click', async () => {
  const c = ctEditando;
  if (!c) return;
  const quem = c.nome || ctFormatarTelefone(c.numero);
  const aviso = c.ultima_mensagem_em
    ? `Apagar ${quem}? Isso remove o contato, o card do CRM e todo o histórico de conversa - não dá pra desfazer.`
    : `Apagar ${quem} da sua base de contatos?`;
  if (!confirm(aviso)) return;
  try {
    const res = await fetch(`/api/crm/contatos/${c.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    ctFecharModal(ctModal);
    mostrarAviso('Contato apagado');
    carregarContatos();
  } catch (err) {
    ctMostrarErroModal(`Não consegui apagar: ${err.message}`);
  }
});

// abre (ou comeca) a conversa desse contato na aba Conversas
ctConversarBtn.addEventListener('click', () => {
  const c = ctEditando;
  if (!c) return;
  ctFecharModal(ctModal);
  mudarAba('conversas');
  if (!cvEtapas.length) cvEtapas = ctEtapas;
  abrirConversa({ ...c, nao_lida: false });
});

// ---------- exportar ----------

function ctLinhasExportacao() {
  const nomeEtapa = Object.fromEntries(ctEtapas.map((e) => [e.id, e.nome]));
  const data = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Maceio' }) : '');
  const cabecalho = ['Nome', 'Telefone', 'E-mail', 'Etiquetas', 'Etapa', 'Origem', 'Número de atendimento', 'Última conversa', 'Cadastrado em', 'Observações'];
  const linhas = ctFiltrados().map((c) => [
    c.nome || '', c.numero, c.email || '', (c.etiquetas || []).join(', '), nomeEtapa[c.etapa] || c.etapa,
    CT_ORIGENS[c.origem] || c.origem, c.instancia, data(c.ultima_mensagem_em), data(c.criado_em), c.observacoes || '',
  ]);
  return [cabecalho, ...linhas];
}

function ctBaixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const ctNomeArquivo = (ext) => `contatos-lumia-${new Date().toISOString().slice(0, 10)}.${ext}`;

// CSV com ";" e BOM - e o formato que o Excel em portugues abre direto, com acento certo
function ctGerarCsv(linhas) {
  const campo = (v) => {
    const t = String(v ?? '');
    return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return '﻿' + linhas.map((l) => l.map(campo).join(';')).join('\r\n');
}

async function ctGarantirSheetJs() {
  if (!window.XLSX) await carregarScriptUmaVez('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
  return window.XLSX;
}

document.getElementById('ctExportarCsvBtn').addEventListener('click', () => {
  const linhas = ctLinhasExportacao();
  if (linhas.length < 2) return mostrarAviso('Nenhum contato pra exportar com esse filtro', 'erro');
  ctBaixar(new Blob([ctGerarCsv(linhas)], { type: 'text/csv;charset=utf-8' }), ctNomeArquivo('csv'));
  mostrarAviso(`${linhas.length - 1} contatos exportados`);
});

document.getElementById('ctExportarXlsxBtn').addEventListener('click', async () => {
  const linhas = ctLinhasExportacao();
  if (linhas.length < 2) return mostrarAviso('Nenhum contato pra exportar com esse filtro', 'erro');
  try {
    const XLSX = await ctGarantirSheetJs();
    const planilha = XLSX.utils.aoa_to_sheet(linhas);
    planilha['!cols'] = [28, 16, 26, 22, 18, 12, 18, 18, 18, 40].map((wch) => ({ wch }));
    const livro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(livro, planilha, 'Contatos');
    XLSX.writeFile(livro, ctNomeArquivo('xlsx'));
    mostrarAviso(`${linhas.length - 1} contatos exportados`);
  } catch (err) {
    mostrarAviso(`Não consegui gerar o Excel: ${err.message}`, 'erro');
  }
});

// ---------- importar ----------

function ctMostrarErroImp(msg) {
  ctImpErro.textContent = msg || '';
  ctImpErro.hidden = !msg;
}

function ctImpPasso(n) {
  ctImpPasso1.hidden = n !== 1;
  ctImpPasso2.hidden = n !== 2;
  ctImpVoltar.hidden = n !== 2;
  ctImpConfirmar.hidden = n !== 2;
  ctImpConfirmar.disabled = false;
  if (n === 1) ctImpArquivo.value = '';
}

document.getElementById('ctImportarBtn').addEventListener('click', () => {
  ctMostrarErroImp('');
  ctImpResultado.hidden = true;
  ctImpPasso(1);
  if (!ctInstancias.length) ctMostrarErroImp('Conecte um número na aba WhatsApp antes de importar contatos.');
  ctImpModal.hidden = false;
});
ctImpVoltar.addEventListener('click', () => { ctImpVoltar.textContent = 'Trocar planilha'; ctImpResultado.hidden = true; ctMostrarErroImp(''); ctImpPasso(1); });

document.getElementById('ctModeloBtn').addEventListener('click', () => {
  const modelo = [
    ['Nome', 'Telefone', 'E-mail', 'Etiquetas', 'Observações'],
    ['Maria Souza', '82 99999-0000', 'maria@exemplo.com', 'implante, indicação', 'Prefere atendimento à tarde'],
  ];
  ctBaixar(new Blob([ctGerarCsv(modelo)], { type: 'text/csv;charset=utf-8' }), 'modelo-contatos-lumia.csv');
});

// CSV simples com aspas - detecta o separador (";" do Excel brasileiro, "," ou tab) pela 1a linha
function ctLerCsv(texto) {
  const primeira = texto.split(/\r?\n/, 1)[0] || '';
  const sep = [';', ',', '\t'].map((s) => [s, primeira.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const linhas = [];
  let linha = [];
  let campo = '';
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (aspas) {
      if (ch === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (ch === '"') aspas = false;
      else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && texto[i + 1] === '\n') i++;
      linha.push(campo); linhas.push(linha); linha = []; campo = '';
    } else campo += ch;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

// planilha salva pelo Excel antigo vem em Windows-1252 - se nao for UTF-8 valido, le nesse formato
function ctDecodificarTexto(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer).replace(/^﻿/, '');
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

ctImpArquivo.addEventListener('change', async () => {
  const arquivo = ctImpArquivo.files?.[0];
  if (!arquivo) return;
  ctMostrarErroImp('');
  ctImpResultado.hidden = true;
  try {
    const buffer = await arquivo.arrayBuffer();
    let linhas;
    if (/\.(xlsx|xls)$/i.test(arquivo.name)) {
      const XLSX = await ctGarantirSheetJs();
      const livro = XLSX.read(buffer, { type: 'array' });
      const planilha = livro.Sheets[livro.SheetNames[0]];
      linhas = XLSX.utils.sheet_to_json(planilha, { header: 1, raw: false, defval: '' });
    } else {
      linhas = ctLerCsv(ctDecodificarTexto(buffer));
    }
    linhas = linhas.map((l) => l.map((v) => String(v ?? '').trim())).filter((l) => l.some(Boolean));
    if (linhas.length < 2) throw new Error('A planilha precisa ter uma linha de cabeçalho e pelo menos um contato.');
    ctImpCabecalho = linhas[0];
    ctImpLinhas = linhas.slice(1);
    ctImpExistentes = new Set();
    ctImpExistentesSig = '';
    ctMontarMapa();
    ctImpPasso(2);
    ctImpInfo.textContent = `${arquivo.name}: ${ctImpLinhas.length} ${ctImpLinhas.length === 1 ? 'linha' : 'linhas'}. Confira qual coluna é cada informação:`;
    ctPreencherInstancias(ctImpInstancia);
    ctImpInstancia.closest('label').hidden = ctInstancias.length < 2;
    ctImpEtiquetaExtra.value = '';
    // coluna do funil (inclui Follow Up: quem entra la comeca o acompanhamento, com a 1a tentativa na hora)
    ctImpEtapa.textContent = '';
    ctImpEtapa.appendChild(new Option('Nenhuma (só na aba Contatos)', ''));
    for (const e of ctEtapas) ctImpEtapa.appendChild(new Option(e.nome, e.id));
    ctImpEspelhar.checked = false;
    if (ctImpEspelharPendente) { ctImpEtapa.value = 'follow_up'; ctImpEspelhar.checked = true; ctImpModo.value = 'atualizar'; }
    ctImpEspelharPendente = false;
    ctAtualizarEspelhar();
    ctAtualizarPreviaImp();
  } catch (err) {
    ctMostrarErroImp(`Não consegui ler a planilha: ${err.message}`);
    ctImpArquivo.value = '';
  }
});

// um select por campo, ja escolhendo sozinho a coluna cujo nome bate com algum apelido
function ctMontarMapa() {
  ctImpMapa.textContent = '';
  const usadas = new Set();
  for (const campo of CT_CAMPOS_IMPORTACAO) {
    const label = document.createElement('label');
    label.className = 'ct-campo';
    label.textContent = campo.nome + (campo.obrigatorio ? ' *' : '');
    const sel = document.createElement('select');
    sel.dataset.campo = campo.id;
    sel.appendChild(new Option(campo.obrigatorio ? 'Escolha a coluna' : 'Não importar', ''));
    ctImpCabecalho.forEach((titulo, i) => sel.appendChild(new Option(titulo || `Coluna ${i + 1}`, String(i))));
    const achada = ctImpCabecalho.findIndex((t, i) => !usadas.has(i) && campo.apelidos.includes(ctSemAcento(t)));
    if (achada >= 0) { sel.value = String(achada); usadas.add(achada); }
    sel.addEventListener('change', ctAtualizarPreviaImp);
    label.appendChild(sel);
    ctImpMapa.appendChild(label);
  }
}

function ctMapaAtual() {
  const mapa = {};
  for (const sel of ctImpMapa.querySelectorAll('select')) if (sel.value !== '') mapa[sel.dataset.campo] = Number(sel.value);
  return mapa;
}

// etapa da planilha pode vir pelo nome ("Em atendimento") ou pelo id interno
function ctEtapaDaPlanilha(valor) {
  const v = ctSemAcento(valor);
  if (!v) return '';
  const achada = ctEtapas.find((e) => e.id === v || ctSemAcento(e.nome) === v);
  return achada ? achada.id : '';
}

// mesma pessoa com e sem o 9 depois do DDD conta como UM telefone
function ctChaveTelefone(n) {
  return /^55\d{2}9\d{8}$/.test(n) ? n.slice(0, 4) + n.slice(5) : n;
}
let ctImpExistentes = new Set(); // telefones da planilha que ja estao na base (vem do servidor)
let ctImpExistentesSig = '';
async function ctConferirExistentes(mapa) {
  if (mapa.numero === undefined) return;
  const sig = `${mapa.numero}|${ctImpLinhas.length}`;
  if (sig === ctImpExistentesSig) return;
  ctImpExistentesSig = sig;
  const numeros = [];
  for (const linha of ctImpLinhas) { const n = ctNormalizarTelefone(linha[mapa.numero] || ''); if (n) numeros.push(n); }
  try {
    const res = await fetch('/api/crm/base-contatos/conferir', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ numeros }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    ctImpExistentes = new Set(d.existentes || []);
  } catch {
    ctImpExistentes = new Set(); // sem a conferencia a tela segue; o servidor ainda ignora os repetidos no modo "Manter como esta"
  }
  ctAtualizarPreviaImp();
}

function ctMontarLinhasImp() {
  const mapa = ctMapaAtual();
  const extra = ctImpEtiquetaExtra.value.trim();
  const pega = (linha, campo) => (mapa[campo] === undefined ? '' : linha[mapa[campo]] || '');
  const vistos = new Set();
  const validas = [];
  let semTelefone = 0;
  let repetidas = 0;
  let jaExistem = 0; // ja estao na base: no modo "Manter como esta" NAO sobem
  const soNovos = ctImpModo.value !== 'atualizar';
  for (const linha of ctImpLinhas) {
    const numero = ctNormalizarTelefone(pega(linha, 'numero'));
    if (!numero) { semTelefone++; continue; }
    const chave = ctChaveTelefone(numero);
    if (vistos.has(chave)) { repetidas++; continue; }
    vistos.add(chave);
    if (ctImpExistentes.has(numero)) { jaExistem++; if (soNovos) continue; }
    const etiquetas = pega(linha, 'etiquetas');
    validas.push({
      numero,
      nome: pega(linha, 'nome'),
      email: pega(linha, 'email'),
      etiquetas: [etiquetas, extra].filter(Boolean).join(','),
      observacoes: pega(linha, 'observacoes'),
      etapa: ctEtapaDaPlanilha(pega(linha, 'etapa')),
    });
  }
  return { validas, semTelefone, repetidas, jaExistem, soNovos, temTelefone: mapa.numero !== undefined };
}

// ORIENTACAO (nao e trava): cada lead que entra no Follow Up recebe uma mensagem automatica na hora - lista grande de uma vez
// pode levar o WhatsApp a bloquear o numero. Acima do limite a tela alerta e pede confirmacao.
const CT_LIMITE_FOLLOWUP = 100;
const ctQtdParaFollowUp = (validas) => validas.filter((l) => (l.etapa || ctImpEtapa.value) === 'follow_up').length;
function ctAtualizarAvisoFollowUp(validas) {
  const el = document.getElementById('ctImpAvisoFu');
  if (!el) return;
  const n = ctQtdParaFollowUp(validas);
  el.hidden = n === 0;
  if (!n) return;
  el.style.color = n > CT_LIMITE_FOLLOWUP ? 'var(--f-abaixo, #e5534b)' : '';
  el.textContent = n > CT_LIMITE_FOLLOWUP
    ? `⚠️ Atenção: ${n} leads vão para o Follow Up e o orientado é até ${CT_LIMITE_FOLLOWUP} por vez. Cada um recebe uma mensagem automática na hora, e muitos envios seguidos podem levar o WhatsApp a bloquear o número. Divida a lista em lotes de até ${CT_LIMITE_FOLLOWUP}, com cerca de 1 hora entre eles.`
    : `Orientação: cada lead que entra no Follow Up recebe uma mensagem automática (a IA lê a conversa recente), uma por vez, com cerca de 1 minuto entre elas. Importe no máximo ${CT_LIMITE_FOLLOWUP} por vez e espere cerca de 1 hora entre listas, para não arriscar o número no WhatsApp.`;
}

function ctAtualizarPreviaImp() {
  const { validas, semTelefone, repetidas, jaExistem, soNovos, temTelefone } = ctMontarLinhasImp();
  ctConferirExistentes(ctMapaAtual());
  ctAtualizarAvisoFollowUp(validas);
  ctImpConfirmar.disabled = !temTelefone || !validas.length;
  if (!temTelefone) {
    ctImpResumo.textContent = 'Escolha qual coluna tem o telefone pra continuar.';
  } else {
    const partes = [`${validas.length} ${validas.length === 1 ? 'contato pronto' : 'contatos prontos'} pra importar`];
    if (semTelefone) partes.push(`${semTelefone} sem telefone válido (ficam de fora)`);
    if (repetidas) partes.push(`${repetidas} repetidos na planilha (só o primeiro de cada telefone sobe)`);
    if (jaExistem) partes.push(soNovos ? `${jaExistem} já estão na base e NÃO serão importados` : `${jaExistem} já estão na base e serão atualizados`);
    ctImpResumo.textContent = partes.join(' · ');
  }
  ctImpConfirmar.textContent = validas.length ? `Importar ${validas.length}` : 'Importar';

  ctImpPrevia.textContent = '';
  const cab = document.createElement('tr');
  for (const t of ['Nome', 'Telefone', 'E-mail', 'Etiquetas']) {
    const th = document.createElement('th');
    th.textContent = t;
    cab.appendChild(th);
  }
  const thead = document.createElement('thead');
  thead.appendChild(cab);
  const tbody = document.createElement('tbody');
  for (const l of validas.slice(0, 8)) {
    const tr = document.createElement('tr');
    for (const v of [l.nome || '—', ctFormatarTelefone(l.numero), l.email, l.etiquetas.split(',').filter(Boolean).join(', ')]) {
      const td = document.createElement('td');
      td.textContent = v;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  ctImpPrevia.append(thead, tbody);
}
ctImpEtiquetaExtra.addEventListener('input', ctAtualizarPreviaImp);

function ctAtualizarEspelhar() {
  ctImpEspelharLabel.hidden = ctImpEtapa.value !== 'follow_up';
  if (ctImpEspelharLabel.hidden) ctImpEspelhar.checked = false;
}
ctImpEtapa.addEventListener('change', ctAtualizarEspelhar);
ctImpEtapa.addEventListener('change', ctAtualizarPreviaImp);
ctImpModo.addEventListener('change', ctAtualizarPreviaImp);

ctImpConfirmar.addEventListener('click', async () => {
  const { validas } = ctMontarLinhasImp();
  if (!validas.length) return;
  // alerta: tentando subir mais leads pro Follow Up do que o orientado
  const qtdFu = ctImpEspelhar.checked && ctImpEtapa.value === 'follow_up' ? validas.length : ctQtdParaFollowUp(validas);
  if (qtdFu > CT_LIMITE_FOLLOWUP && !window.confirm(`⚠️ ALERTA\n\nVocê está subindo ${qtdFu} leads para o Follow Up, e o orientado é até ${CT_LIMITE_FOLLOWUP} por vez.\n\nCada lead recebe uma mensagem automática na hora. Muitos envios seguidos podem levar o WhatsApp a BLOQUEAR o número.\n\nO recomendado é dividir a lista em lotes de até ${CT_LIMITE_FOLLOWUP}, com cerca de 1 hora entre eles.\n\nQuer continuar mesmo assim?`)) return;
  ctMostrarErroImp('');
  ctImpConfirmar.disabled = true;
  if (ctImpEspelhar.checked && ctImpEtapa.value === 'follow_up') {
    try {
      if (validas.length > 2000) throw new Error('A lista tem mais de 2000 pacientes - divida em duas.');
      ctImpConfirmar.textContent = 'Espelhando...';
      const res = await fetch('/api/crm/follow-up/espelhar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ instancia: ctImpInstancia.value || ctInstancias[0], linhas: validas }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      const partes = [`${d.naLista} pacientes na lista`, `${d.novos} cartões novos`, `${d.movidos} já existiam em outra etapa e foram movidos (sem duplicar)`, `${d.jaEstavam} já estavam na coluna`, `${d.entraramNoFunil} entraram no Dia 0 do funil`];
      if (d.jaNoFunil) partes.push(`${d.jaNoFunil} já estavam no funil e não repetiram`);
      if (d.repetidosNaLista) partes.push(`${d.repetidosNaLista} repetidos dentro da própria planilha ignorados`);
      if (d.outroNumero) partes.push(`${d.outroNumero} já eram contatos de outro número da conta e foram reaproveitados`);
      if (d.apagados + d.retirados) partes.push(`${d.apagados + d.retirados} saíram (não estão mais no Clinicorp)`);
      if (d.pessoais) partes.push(`${d.pessoais} são contatos pessoais e foram ignorados`);
      if (d.invalidos) partes.push(`${d.invalidos} com telefone inválido`);
      ctImpResultado.textContent = `Follow Up espelhado: ${partes.join(', ')}.`;
      ctImpResultado.hidden = false;
      ctImpPasso(0);
      ctImpVoltar.hidden = false;
      ctImpVoltar.textContent = 'Espelhar outra lista';
      mostrarAviso('Follow Up espelhado');
      carregarContatos();
    } catch (err) {
      ctMostrarErroImp(`Não consegui espelhar: ${err.message}`);
      ctImpConfirmar.disabled = false;
      ctAtualizarPreviaImp();
    }
    return;
  }
  const total = { novos: 0, atualizados: 0, ignorados: 0, invalidos: 0, noFunil: 0, followUpNovos: 0 };
  try {
    for (let i = 0; i < validas.length; i += 500) {
      ctImpConfirmar.textContent = `Importando ${Math.min(i + 500, validas.length)} de ${validas.length}...`;
      const res = await fetch('/api/crm/base-contatos/importar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ instancia: ctImpInstancia.value || ctInstancias[0], modo: ctImpModo.value, etapa: ctImpEtapa.value || null, linhas: validas.slice(i, i + 500) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      for (const k of Object.keys(total)) total[k] += data[k] || 0;
    }
    const partes = [`${total.novos} ${total.novos === 1 ? 'contato novo' : 'contatos novos'}`];
    if (total.noFunil) partes.push(`${total.noFunil} no funil (coluna ${ctImpEtapa.selectedOptions[0]?.textContent || 'da planilha'})`);
    if (total.atualizados) partes.push(`${total.atualizados} atualizados`);
    if (total.ignorados) partes.push(`${total.ignorados} já existiam e ficaram como estavam`);
    if (total.invalidos) partes.push(`${total.invalidos} com telefone inválido`);
    if (total.followUpNovos) partes.push(`${total.followUpNovos} entraram no Follow Up e recebem a 1ª mensagem aos poucos (cerca de 1 minuto entre cada)${total.followUpNovos > CT_LIMITE_FOLLOWUP ? ` - acima do orientado de ${CT_LIMITE_FOLLOWUP}, acompanhe o número no WhatsApp` : ''}`);
    ctImpResultado.textContent = `Importação concluída: ${partes.join(', ')}.`;
    ctImpResultado.hidden = false;
    ctImpPasso(0);
    ctImpVoltar.hidden = false;
    ctImpVoltar.textContent = 'Importar outra planilha';
    mostrarAviso('Contatos importados');
    carregarContatos();
  } catch (err) {
    // cada lote e uma transacao no servidor: o que ja foi confirmado fica, o lote que falhou nao entra
    ctMostrarErroImp(`A importação parou: ${err.message}${total.novos + total.atualizados ? ` (${total.novos} novos e ${total.atualizados} atualizados já tinham entrado)` : ''}`);
    ctImpConfirmar.disabled = false;
    ctAtualizarPreviaImp();
  }
});

// ---------- Resultados (indicadores do atendimento por periodo) ----------
const rsPeriodos = document.getElementById('rsPeriodos');
const rsCustom = document.getElementById('rsCustom');
const rsDe = document.getElementById('rsDe');
const rsAte = document.getElementById('rsAte');
const rsInstancia = document.getElementById('rsInstancia');
const rsErro = document.getElementById('rsErro');
const rsResumo = document.getElementById('rsResumo');
const rsKpis = document.getElementById('rsKpis');
const rsGraficoDias = document.getElementById('rsGraficoDias');
const rsGraficoHoras = document.getElementById('rsGraficoHoras');
const rsTabelaDias = document.getElementById('rsTabelaDias');
const rsTabelaBtn = document.getElementById('rsTabelaBtn');
const rsAutores = document.getElementById('rsAutores');
const rsFunil = document.getElementById('rsFunil');
const rsTooltip = document.getElementById('rsTooltip');

let rsDias = 30; // 'custom' = usa rsDe/rsAte
let rsDados = null;
let rsPedido = 0;

const rsHojeMaceio = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
function rsSomarDias(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const rsDataCurta = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const rsNum = (n) => Number(n || 0).toLocaleString('pt-BR');

function rsIntervalo() {
  if (rsDias === 'custom') return { de: rsDe.value, ate: rsAte.value };
  const ate = rsHojeMaceio();
  return { de: rsSomarDias(ate, -(rsDias - 1)), ate };
}

function rsNomePeriodo() {
  if (rsDias === 1) return 'Hoje';
  if (rsDias === 'custom') {
    const { de, ate } = rsIntervalo();
    return de === ate ? `Em ${rsDataCurta(de)}` : `De ${rsDataCurta(de)} a ${rsDataCurta(ate)}`;
  }
  return `Nos últimos ${rsDias} dias`;
}

function rsFormatarTempo(seg) {
  if (seg == null) return '—';
  if (seg < 60) return `${seg}s`;
  const min = Math.round(seg / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const resto = min % 60;
  if (h < 24) return resto ? `${h}h ${resto}min` : `${h}h`;
  return `${Math.round(h / 24)} dias`;
}

async function carregarResultados() {
  const { de, ate } = rsIntervalo();
  if (!de || !ate || de > ate) {
    rsMostrarErro('Escolha uma data inicial antes da final.');
    return;
  }
  rsMostrarErro('');
  const pedido = ++rsPedido;
  rsResumo.classList.add('carregando');
  try {
    const params = new URLSearchParams({ de, ate });
    if (rsInstancia.value) params.set('instancia', rsInstancia.value);
    const res = await fetch(`/api/crm/resultados?${params}`, { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    if (pedido !== rsPedido) return; // trocou o filtro enquanto carregava
    rsDados = data;
    const atual = rsInstancia.value;
    rsInstancia.textContent = '';
    rsInstancia.appendChild(new Option('Todos os números', ''));
    for (const i of data.instancias || []) rsInstancia.appendChild(new Option(i, i));
    rsInstancia.value = (data.instancias || []).includes(atual) ? atual : '';
    rsInstancia.hidden = (data.instancias || []).length < 2;
    renderizarResultados();
    rsClinicaChave = null;
    rsAnunciosChave = null;
    if (RS_SUBS_CLINICA.has(rsSubAtual)) rsCarregarClinica();
  } catch (err) {
    if (pedido === rsPedido) rsMostrarErro(`Não consegui carregar os resultados: ${err.message}`);
  } finally {
    if (pedido === rsPedido) rsResumo.classList.remove('carregando');
  }
}

function rsMostrarErro(msg) {
  rsErro.textContent = msg || '';
  rsErro.hidden = !msg;
}

// variacao contra o periodo anterior de mesmo tamanho. menorMelhor = tempo de resposta
function rsVariacao(atual, anterior, menorMelhor = false) {
  if (atual == null || anterior == null) return null;
  if (!anterior) return atual ? { texto: 'novo no período', classe: '' } : null;
  const pct = Math.round(((atual - anterior) / anterior) * 100);
  if (pct === 0) return { texto: '= igual ao período anterior', classe: '' };
  const subiu = pct > 0;
  const bom = menorMelhor ? !subiu : subiu;
  return { texto: `${subiu ? '▲' : '▼'} ${Math.abs(pct)}% vs período anterior`, classe: bom ? 'bom' : 'ruim' };
}

// ---------- painel gamificado: helpers visuais ----------
const RS_NS = 'http://www.w3.org/2000/svg';
function rsSvg(tag, attrs = {}, pai = null) {
  const n = document.createElementNS(RS_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (pai) pai.appendChild(n);
  return n;
}
function rsEl(tag, classe, texto) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto != null) n.textContent = texto;
  return n;
}
function rsDicaMostrar(alvo, linhas) {
  rsTooltip.textContent = '';
  linhas.forEach((l, j) => rsTooltip.appendChild(rsEl('div', j === 0 ? 'rs-tooltip-titulo' : '', l)));
  rsTooltip.hidden = false;
  const c = alvo.getBoundingClientRect();
  const tw = rsTooltip.offsetWidth;
  rsTooltip.style.left = `${Math.min(Math.max(8, c.left + c.width / 2 - tw / 2), window.innerWidth - tw - 8)}px`;
  rsTooltip.style.top = `${Math.max(8, c.top - rsTooltip.offsetHeight - 8)}px`;
}
function rsDicaLigar(alvo, linhas) {
  alvo.addEventListener('mouseenter', () => rsDicaMostrar(alvo, linhas));
  alvo.addEventListener('mouseleave', () => { rsTooltip.hidden = true; });
}
function rsContar(el, final, formatar = rsNum) {
  const t0 = performance.now();
  const passo = (agora) => {
    const p = Math.min(1, (agora - t0) / 800);
    el.textContent = formatar(p < 1 ? Math.round(final * (1 - (1 - p) ** 3)) : final);
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
function rsConfete(origem) {
  const c = origem.getBoundingClientRect();
  const cores = ['#f0cf6b', '#d4af37', '#3fd68a', '#3ec5e0', '#f5f5f2'];
  for (let i = 0; i < 46; i++) {
    const p = rsEl('div', 'rs-confete');
    p.style.left = `${c.left + c.width / 2}px`;
    p.style.top = `${c.top + 20}px`;
    p.style.background = cores[i % cores.length];
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 520}px`);
    p.style.setProperty('--dy', `${-120 - Math.random() * 160}px`);
    p.style.setProperty('--rot', `${Math.random() * 720}deg`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1500);
  }
}
const rsClasseTempo = (seg) => (seg == null ? '' : seg <= 60 ? 'f-alto' : seg <= 300 ? 'f-medio' : seg <= 1800 ? 'f-baixo' : 'f-abaixo');
const rsClassePct = (p) => (p >= 80 ? 'f-alto' : p >= 55 ? 'f-medio' : p >= 30 ? 'f-baixo' : 'f-abaixo');
const RS_CONVERTIDOS = new Set(['agendado', 'compareceu', 'comprou']);

// ---------- nota de saude do atendimento (0-100), cada parte explicada ----------
function rsCalcularScore(d, pct5) {
  const a = d.atual;
  const totalFunil = d.funil.reduce((s, f) => s + f.total, 0);
  const conv = d.funil.filter((f) => RS_CONVERTIDOS.has(f.id)).reduce((s, f) => s + f.total, 0);
  const partes = [];
  if (a.contatos_iniciados) {
    partes.push({ nome: 'Velocidade', peso: 35, valor: pct5, dica: `${pct5}% dos contatos respondidos em até 5 min` });
    const cob = Math.round((a.respondidos / a.contatos_iniciados) * 100);
    partes.push({ nome: 'Ninguém esquecido', peso: 25, valor: cob, dica: `${rsNum(a.respondidos)} de ${rsNum(a.contatos_iniciados)} contatos receberam resposta` });
  }
  if (a.enviadas) {
    const auto = Math.round(((a.enviadas_ia + a.enviadas_followup) / a.enviadas) * 100);
    partes.push({ nome: 'Automação', peso: 15, valor: auto, dica: `${auto}% das mensagens enviadas pela IA e pelo follow-up` });
  }
  if (totalFunil) {
    const taxa = Math.round((conv / totalFunil) * 100);
    partes.push({ nome: 'Conversão', peso: 25, valor: Math.min(100, Math.round((taxa / 30) * 100)), dica: `${taxa}% dos contatos viraram agendamento ou mais (meta: 30%)` });
  }
  if (!partes.length) return null;
  const peso = partes.reduce((s, p) => s + p.peso, 0);
  const score = Math.round(partes.reduce((s, p) => s + p.valor * p.peso, 0) / peso);
  const nivel = score >= 85 ? { id: 'diamante', nome: 'Diamante', prox: null } : score >= 65 ? { id: 'ouro', nome: 'Ouro', prox: 85, proxNome: 'Diamante' }
    : score >= 40 ? { id: 'prata', nome: 'Prata', prox: 65, proxNome: 'Ouro' } : { id: 'bronze', nome: 'Bronze', prox: 40, proxNome: 'Prata' };
  return { score, partes, nivel };
}

function rsDesenharScore(d, pct5) {
  const s = rsCalcularScore(d, pct5);
  const anel = document.getElementById('rsScoreAnel');
  const lista = document.getElementById('rsScoreLista');
  const nivelEl = document.getElementById('rsNivel');
  const dica = document.getElementById('rsNivelDica');
  anel.textContent = '';
  lista.textContent = '';
  const r = 56;
  const circ = 2 * Math.PI * r;
  const svg = rsSvg('svg', { width: 132, height: 132, viewBox: '0 0 132 132' }, anel);
  rsSvg('circle', { cx: 66, cy: 66, r, fill: 'none', 'stroke-width': 10, class: 'rs-anel-trilho' }, svg);
  const val = rsSvg('circle', { cx: 66, cy: 66, r, fill: 'none', 'stroke-width': 10, 'stroke-linecap': 'round', class: 'rs-anel-valor', transform: 'rotate(-90 66 66)', 'stroke-dasharray': circ, 'stroke-dashoffset': circ }, svg);
  const meio = rsEl('div', 'rs-anel-meio');
  const num = rsEl('strong', '', s ? '0' : '—');
  meio.append(num, rsEl('small', '', 'de 100'));
  anel.appendChild(meio);
  if (!s) {
    nivelEl.className = 'rs-nivel';
    nivelEl.textContent = 'Sem dados ainda';
    dica.textContent = 'Quando chegarem conversas no período, a nota aparece aqui.';
    return;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => val.setAttribute('stroke-dashoffset', circ * (1 - s.score / 100))));
  rsContar(num, s.score, String);
  nivelEl.className = `rs-nivel n-${s.nivel.id}`;
  nivelEl.textContent = '';
  nivelEl.append(rsEl('span', 'rs-gema'), document.createTextNode(` ${s.nivel.nome}`));
  dica.textContent = s.nivel.prox ? `Faltam ${s.nivel.prox - s.score} pontos para ${s.nivel.proxNome}.` : 'Nível máximo! Atendimento de elite.';
  for (const p of s.partes) {
    const linha = rsEl('div', 'rs-score-item');
    const trilho = rsEl('div', 'rs-mini-trilho');
    const barra = rsEl('div', rsClassePct(p.valor));
    trilho.appendChild(barra);
    linha.append(rsEl('span', 'nome', p.nome), trilho, rsEl('strong', '', `${p.valor}%`));
    rsDicaLigar(linha, [p.nome, p.dica, `Vale ${p.peso} pontos na nota`]);
    lista.appendChild(linha);
    requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.width = `${p.valor}%`; }));
  }
}

// ---------- sequencia: dias seguidos com 80%+ respondidos em ate 5 min ----------
function rsCalcularSequencia(d) {
  const hoje = rsHojeMaceio();
  const dias = d.porDia.map((x) => {
    if (!x.iniciados) return { dia: x.dia, estado: 'vazio' };
    return { dia: x.dia, estado: x.em_5min / x.iniciados >= 0.8 ? 'bom' : 'ruim' };
  });
  let seq = 0;
  for (let i = dias.length - 1; i >= 0; i--) {
    if (dias[i].estado === 'vazio') continue;
    if (dias[i].estado === 'ruim' && dias[i].dia === hoje) continue; // hoje ainda esta em andamento
    if (dias[i].estado === 'bom') seq++;
    else break;
  }
  return { seq, dias: dias.slice(-14) };
}

function rsDesenharSequencia(d) {
  const { seq, dias } = rsCalcularSequencia(d);
  const box = document.getElementById('rsSeq');
  box.textContent = '';
  const chama = rsEl('div', `rs-chama${seq ? ' acesa' : ''}`);
  const svg = rsSvg('svg', { width: 54, height: 66, viewBox: '0 0 54 66' }, chama);
  rsSvg('path', { class: 'rs-chama-fora', d: 'M27 2c3 12 18 20 18 38a18 18 0 0 1-36 0c0-8 4-13 8-17 1 5 3 8 6 9-2-12 0-22 4-30z' }, svg);
  rsSvg('path', { class: 'rs-chama-dentro', d: 'M27 30c2 7 10 11 10 21a10 10 0 0 1-20 0c0-6 3-9 6-12 1 3 2 4 4 4-1-6-1-9 0-13z' }, svg);
  const grade = rsEl('div', 'rs-seq-dias');
  for (const x of dias) {
    const q = rsEl('span', x.estado);
    rsDicaLigar(q, [rsDataCurta(x.dia), x.estado === 'bom' ? 'Meta batida (80%+ em até 5 min)' : x.estado === 'ruim' ? 'Abaixo da meta' : 'Sem contatos novos']);
    grade.appendChild(q);
  }
  const num = rsEl('div', 'rs-seq-num', '0');
  box.append(chama, num, rsEl('p', 'rs-sub', seq ? (seq === 1 ? 'dia seguido na meta' : 'dias seguidos na meta') : 'Responda 80% dos contatos em até 5 min para acender a chama'), grade);
  rsContar(num, seq, String);
  return seq;
}

// ---------- medidor da velocidade de 1a resposta ----------
function rsDesenharMedidor(d) {
  const box = document.getElementById('rsMedidor');
  box.textContent = '';
  const seg = d.atual.mediana_seg;
  const wrap = rsEl('div', 'rs-medidor');
  const svg = rsSvg('svg', { viewBox: '0 0 200 122' }, wrap);
  const cx = 100, cy = 100, R = 80;
  const classes = ['f-alto', 'f-medio', 'f-baixo', 'f-abaixo'];
  const ponto = (graus) => [cx + R * Math.cos((graus * Math.PI) / 180), cy + R * Math.sin((graus * Math.PI) / 180)];
  classes.forEach((c, i) => {
    const a0 = 180 + i * 45 + 1.5, a1 = 180 + (i + 1) * 45 - 1.5;
    const [x0, y0] = ponto(a0), [x1, y1] = ponto(a1);
    rsSvg('path', { class: `rs-arco ${c}`, d: `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}` }, svg);
  });
  const limites = [0, 60, 300, 1800, 7200];
  [['1 min', 1], ['5 min', 2], ['30 min', 3]].forEach(([t, i]) => {
    const ang = ((180 + i * 45) * Math.PI) / 180;
    const [x, y] = [cx + (R + 17) * Math.cos(ang), cy + (R + 17) * Math.sin(ang)];
    const tx = rsSvg('text', { x, y: y + 3, 'text-anchor': i === 1 ? 'end' : i === 3 ? 'start' : 'middle', class: 'rs-eixo-txt' }, svg);
    tx.textContent = t;
  });
  const g = rsSvg('g', { class: 'rs-ponteiro' }, svg);
  rsSvg('line', { x1: 100, y1: 100, x2: 100, y2: 32 }, g);
  rsSvg('circle', { cx: 100, cy: 100, r: 6 }, g);
  g.style.transform = 'rotate(-90deg)';
  let t = 0;
  if (seg != null) {
    let i = limites.findIndex((b, k) => k > 0 && seg <= b);
    if (i < 0) i = 4;
    i = Math.max(1, i);
    t = i >= 4 && seg > limites[4] ? 1 : (i - 1 + (seg - limites[i - 1]) / (limites[i] - limites[i - 1])) / 4;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transform = `rotate(${-90 + 180 * (seg == null ? 0 : t)}deg)`; }));
  const valor = rsEl('div', `rs-medidor-valor ${rsClasseTempo(seg)}`, rsFormatarTempo(seg));
  const leg = rsEl('div', 'rs-medidor-leg', seg == null ? 'Sem conversas iniciadas no período' : seg <= 60 ? 'Resposta relâmpago' : seg <= 300 ? 'Rápido' : seg <= 1800 ? 'Dá para melhorar' : 'Pacientes esperando demais');
  wrap.append(valor, leg);
  box.appendChild(wrap);
}

// ---------- KPIs com mini grafico, comparacao e clique que leva ao detalhe ----------
function rsSpark(valores) {
  const svg = rsSvg('svg', { class: 'rs-spark', viewBox: '0 0 100 34', preserveAspectRatio: 'none' });
  if (valores.length < 2 || !valores.some((v) => v > 0)) return null;
  const max = Math.max(...valores, 1);
  const pts = valores.map((v, i) => [(i / (valores.length - 1)) * 100, 31 - (v / max) * 28]);
  const linha = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  rsSvg('path', { class: 'area', d: `${linha} L100,34 L0,34 Z` }, svg);
  rsSvg('path', { class: 'linha', d: linha, 'vector-effect': 'non-scaling-stroke' }, svg);
  return svg;
}

function rsDesenharKpis(d, tiles) {
  rsKpis.textContent = '';
  tiles.forEach((t, i) => {
    const el = rsEl('div', `rs-kpi ${t.classe || ''}`);
    el.style.setProperty('--i', i);
    el.tabIndex = 0;
    const val = rsEl('strong', 'rs-kpi-valor', t.valor);
    el.append(rsEl('span', 'rs-kpi-rotulo', t.rotulo), val, rsEl('span', 'rs-kpi-sub', t.sub));
    if (t.variacao) el.appendChild(rsEl('span', `rs-kpi-var ${t.variacao.classe}`, t.variacao.texto));
    if (t.serie) { const sp = rsSpark(t.serie); if (sp) el.appendChild(sp); }
    if (t.num != null && t.num > 0) rsContar(val, t.num, t.formatar || rsNum);
    const ir = () => rsIrSub(t.sub_aba || 'atendimento');
    el.addEventListener('click', ir);
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ir(); });
    rsKpis.appendChild(el);
  });
}

// ---------- mapa de calor ----------
function rsDesenharCalor(d) {
  const box = document.getElementById('rsCalor');
  box.textContent = '';
  const max = Math.max(1, ...d.calor.flat());
  const grade = rsEl('div', 'rs-calor');
  grade.appendChild(rsEl('span'));
  for (let h = 0; h < 24; h++) grade.appendChild(rsEl('span', 'rs-calor-h', h % 3 === 0 ? `${h}h` : ''));
  const nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  let melhor = { v: 0, dow: 0, h: 0 };
  [1, 2, 3, 4, 5, 6, 0].forEach((dow) => {
    grade.appendChild(rsEl('span', 'rs-calor-d', nomes[dow]));
    for (let h = 0; h < 24; h++) {
      const v = d.calor[dow][h];
      if (v > melhor.v) melhor = { v, dow, h };
      const c = rsEl('div', 'rs-calor-c');
      if (v) { const i = rsEl('i'); i.style.setProperty('--o', (0.14 + 0.86 * (v / max)).toFixed(2)); c.appendChild(i); }
      rsDicaLigar(c, [`${nomes[dow]}, ${h}h às ${(h + 1) % 24}h`, `${rsNum(v)} ${v === 1 ? 'mensagem recebida' : 'mensagens recebidas'}`]);
      grade.appendChild(c);
    }
  });
  box.appendChild(grade);
  const dicaEl = document.getElementById('rsCalorDica');
  const nomesLongos = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  dicaEl.textContent = melhor.v ? `Pico: ${nomesLongos[melhor.dow]} das ${melhor.h}h às ${(melhor.h + 1) % 24}h (${rsNum(melhor.v)} mensagens). Deixe a equipe e a IA afiadas nessa janela.` : 'Sem mensagens recebidas no período.';
}

// ---------- rosca: quem respondeu ----------
function rsDesenharRosca(d) {
  const box = document.getElementById('rsAutores');
  box.textContent = '';
  const a = d.atual;
  const sem = Math.max(0, a.enviadas - a.enviadas_ia - a.enviadas_followup - a.enviadas_humano);
  const itens = [
    { nome: 'IA (auto atendimento)', total: a.enviadas_ia, cor: '#f0cf6b' },
    { nome: 'Follow Up automático', total: a.enviadas_followup, cor: '#3ec5e0' },
    { nome: 'Equipe', total: a.enviadas_humano, cor: '#3fd68a' },
    { nome: 'Sem registro de autor', total: sem, cor: '#6b6e75' },
  ].filter((x) => x.total > 0);
  if (!a.enviadas) { box.appendChild(rsEl('p', 'rs-vazio', 'Nenhuma mensagem enviada no período.')); return; }
  const corpo = rsEl('div', 'rs-rosca-corpo');
  const wrap = rsEl('div', 'rs-rosca');
  const svg = rsSvg('svg', { viewBox: '0 0 150 150' }, wrap);
  const r = 50, circ = 2 * Math.PI * r;
  let acum = 0;
  for (const it of itens) {
    const len = (it.total / a.enviadas) * circ;
    const c = rsSvg('circle', { class: 'seg', cx: 75, cy: 75, r, stroke: it.cor, transform: 'rotate(-90 75 75)', 'stroke-dasharray': `0 ${circ}`, 'stroke-dashoffset': -acum }, svg);
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'stroke-dasharray 1.1s cubic-bezier(0.2,0.8,0.2,1), stroke-width 0.2s'; c.setAttribute('stroke-dasharray', `${Math.max(0, len - 2)} ${circ}`); }));
    rsDicaLigar(c, [it.nome, `${rsNum(it.total)} mensagens · ${Math.round((it.total / a.enviadas) * 100)}%`]);
    acum += len;
  }
  const tx = rsSvg('text', { x: 75, y: 82, 'text-anchor': 'middle', class: 'rs-rosca-centro' }, svg);
  tx.textContent = rsNum(a.enviadas);
  const leg = rsEl('div', 'rs-rosca-leg');
  for (const it of itens) {
    const l = rsEl('div');
    const q = rsEl('i'); q.style.background = it.cor;
    l.append(q, rsEl('span', '', it.nome), rsEl('b', '', `${rsNum(it.total)} · ${Math.round((it.total / a.enviadas) * 100)}%`));
    leg.appendChild(l);
  }
  corpo.append(wrap, leg);
  box.appendChild(corpo);
}

// ---------- conversas esperando resposta agora ----------
function rsDesenharAguardando(d) {
  const box = document.getElementById('rsAguardando');
  const sub = document.getElementById('rsAguardandoSub');
  box.textContent = '';
  const ag = d.aguardando || { total: 0, lista: [] };
  if (!ag.total) {
    sub.textContent = 'Últimos 30 dias';
    box.appendChild(rsEl('div', 'rs-ag-ok', 'Tudo respondido! Nenhum paciente esperando.'));
    return;
  }
  sub.textContent = `${rsNum(ag.total)} ${ag.total === 1 ? 'conversa aguardando' : 'conversas aguardando'} (últimos 30 dias) · as mais antigas primeiro`;
  const lista = rsEl('div', 'rs-aguardando-lista');
  for (const c of ag.lista) {
    const b = rsEl('button', 'rs-ag-item');
    b.type = 'button';
    const min = c.esperando_min || 0;
    const tempo = rsEl('span', `rs-ag-tempo ${min <= 5 ? 'f-alto' : min <= 60 ? 'f-baixo' : 'f-abaixo'}`, rsFormatarTempo(min * 60));
    b.append(rsEl('span', 'rs-ag-nome', c.nome || c.numero), tempo);
    b.addEventListener('click', () => { mudarAba('conversas'); try { abrirConversa({ ...c }); } catch { /* abre so a aba */ } });
    lista.appendChild(b);
  }
  box.appendChild(lista);
}

// ---------- funil clicavel ----------
function rsDesenharFunil(d) {
  const box = document.getElementById('rsFunil');
  box.textContent = '';
  const total = d.funil.reduce((s, f) => s + f.total, 0);
  if (!total) { box.appendChild(rsEl('p', 'rs-vazio', 'Nenhum contato novo com conversa no período.')); return; }
  const maior = Math.max(...d.funil.map((f) => f.total), 1);
  let i = 0;
  for (const f of d.funil.filter((x) => x.total > 0)) {
    const et = rsEl('div', 'rs-funil-etapa');
    const classe = RS_CONVERTIDOS.has(f.id) ? 'f-alto' : ['nao_compareceu', 'nao_comprou', 'perdido'].includes(f.id) ? 'f-abaixo' : '';
    const b = rsEl('button', `rs-funil-barra ${classe}`);
    b.type = 'button';
    b.style.setProperty('--w', `${Math.max(30, (f.total / maior) * 100)}%`);
    b.style.setProperty('--i', i++);
    b.append(rsEl('span', '', f.nome), rsEl('strong', '', `${rsNum(f.total)} · ${Math.round((f.total / total) * 100)}%`));
    b.title = `Ver os contatos em "${f.nome}"`;
    b.addEventListener('click', () => {
      ctEtapaPendente = f.id;
      mudarAba('contatos');
      if (ctEtapa.querySelector(`option[value="${f.id}"]`)) { ctEtapa.value = f.id; ctEtapa.dispatchEvent(new Event('change')); }
    });
    et.appendChild(b);
    box.appendChild(et);
  }
  const conv = d.funil.filter((f) => RS_CONVERTIDOS.has(f.id)).reduce((s, f) => s + f.total, 0);
  box.appendChild(rsEl('p', 'rs-dica', `${rsNum(conv)} de ${rsNum(total)} (${Math.round((conv / total) * 100)}%) já estão agendados, compareceram ou compraram.`));
}

// ---------- conquistas ----------
function rsDesenharMedalhas(d, pct5, seq) {
  const a = d.atual;
  const totalFunil = d.funil.reduce((s, f) => s + f.total, 0);
  const conv = d.funil.filter((f) => RS_CONVERTIDOS.has(f.id)).reduce((s, f) => s + f.total, 0);
  const pctIa = a.enviadas ? Math.round(((a.enviadas_ia + a.enviadas_followup) / a.enviadas) * 100) : 0;
  const taxa = totalFunil ? Math.round((conv / totalFunil) * 100) : 0;
  const lista = [
    { id: 'relampago', icone: '⚡', nome: 'Resposta relâmpago', desc: 'Tempo mediano de 1ª resposta de até 1 minuto', ganha: a.mediana_seg != null && a.mediana_seg <= 60, prog: `Hoje: ${rsFormatarTempo(a.mediana_seg)}` },
    { id: 'cinco', icone: '⏱️', nome: '90% em 5 minutos', desc: '90% ou mais dos contatos respondidos em até 5 min', ganha: pct5 != null && pct5 >= 90, prog: `Hoje: ${pct5 ?? 0}%` },
    { id: 'vacuo', icone: '🤝', nome: 'Ninguém no vácuo', desc: 'Todos os contatos que chamaram foram respondidos', ganha: a.contatos_iniciados > 0 && a.respondidos === a.contatos_iniciados, prog: `${rsNum(a.respondidos)} de ${rsNum(a.contatos_iniciados)}` },
    { id: 'semana', icone: '🔥', nome: 'Semana impecável', desc: '7 dias seguidos na meta de velocidade', ganha: seq >= 7, prog: `Sequência: ${seq} ${seq === 1 ? 'dia' : 'dias'}` },
    { id: 'ia', icone: '🤖', nome: 'Automação no comando', desc: '70% ou mais das mensagens enviadas pela IA e pelo follow-up', ganha: a.enviadas > 0 && pctIa >= 70, prog: `Hoje: ${pctIa}%` },
    { id: 'agenda', icone: '📈', nome: 'Agenda em alta', desc: 'Mais agendamentos que no período anterior', ganha: a.agendamentos > 0 && a.agendamentos > d.anterior.agendamentos, prog: `${rsNum(a.agendamentos)} agora · ${rsNum(d.anterior.agendamentos)} antes` },
    { id: 'funil', icone: '🎯', nome: 'Funil que converte', desc: '20% ou mais dos contatos já agendados, atendidos ou compradores', ganha: taxa >= 20, prog: `Hoje: ${taxa}%` },
    { id: 'movimento', icone: '🏥', nome: 'Clínica movimentada', desc: '50 ou mais contatos novos no período', ganha: a.novos >= 50, prog: `${rsNum(a.novos)} de 50` },
  ];
  const box = document.getElementById('rsMedalhas');
  box.textContent = '';
  lista.forEach((m, i) => {
    const el = rsEl('div', `rs-medalha${m.ganha ? ' ganha' : ''}`);
    el.style.setProperty('--i', i);
    el.append(rsEl('div', 'rs-medalha-icone', m.icone), rsEl('strong', '', m.nome), rsEl('p', '', m.desc), rsEl('p', '', m.ganha ? `Conquistada! ${m.prog}` : `Falta: ${m.prog}`));
    box.appendChild(el);
  });
  const ganhas = lista.filter((m) => m.ganha);
  document.getElementById('rsMedalhasSub').textContent = `${ganhas.length} de ${lista.length} conquistas neste período`;
  // confete so quando aparece conquista nova (a primeira visita so registra, sem festa)
  try {
    const chave = 'rs_medalhas_vistas';
    const salvas = localStorage.getItem(chave);
    const vistas = new Set(salvas ? JSON.parse(salvas) : []);
    const novas = ganhas.filter((m) => !vistas.has(m.id));
    if (salvas && novas.length) { rsConfete(document.getElementById('rsSubabas')); rsMostrarAviso(`Nova conquista: ${novas.map((m) => m.nome).join(', ')}`); }
    for (const m of ganhas) vistas.add(m.id);
    localStorage.setItem(chave, JSON.stringify([...vistas]));
  } catch { /* sem armazenamento: so nao comemora */ }
}
function rsMostrarAviso(texto) {
  rsResumo.textContent = `🏆 ${texto}. ${rsResumo.textContent}`;
}

// ---------- etapa 2: agenda, recuperacao, origem/anuncios e metas (carregam sob demanda) ----------
const rsMoeda = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const rsMoeda2 = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const RS_SUBS_CLINICA = new Set(['agenda', 'recuperacao', 'origem']);
let rsSubAtual = 'geral';
let rsClinica = null;
let rsClinicaChave = null;
let rsClinicaPedido = 0;
let rsAnuncios = null;
let rsAnunciosChave = null;
let rsMetasDados = null;

async function rsGet(url) {
  const res = await fetch(url, { headers: { 'x-app-password': appPassword } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
  return data;
}

function rsCartao(titulo, sub, extraClasse = '') {
  const c = rsEl('section', `rs-card ${extraClasse}`);
  c.appendChild(rsEl('h3', '', titulo));
  if (sub) c.appendChild(rsEl('p', 'rs-sub', sub));
  return c;
}
function rsIndisponivel(c, texto = 'Sem dados deste módulo para a sua clínica ainda.') {
  c.appendChild(rsEl('p', 'rs-vazio', texto));
  return c;
}
// numero grande que conta de 0 ate o valor
function rsNumeroGrande(rotulo, valor, sub, { formatar = rsNum, classe = '' } = {}) {
  const el = rsEl('div', `rs-kpi ${classe}`);
  const v = rsEl('strong', 'rs-kpi-valor', '0');
  el.append(rsEl('span', 'rs-kpi-rotulo', rotulo), v);
  if (sub) el.appendChild(rsEl('span', 'rs-kpi-sub', sub));
  if (valor == null) v.textContent = '—'; else rsContar(v, valor, formatar);
  el.style.cursor = 'default';
  return el;
}
// barras horizontais: itens { nome, valor, texto, classe }
function rsBarrasLista(itens, vazio) {
  const box = rsEl('div', 'rs-barras');
  const maior = Math.max(...itens.map((i) => i.valor), 0);
  if (!maior) { box.appendChild(rsEl('p', 'rs-vazio', vazio)); return box; }
  for (const it of itens) {
    const linha = rsEl('div', 'rs-barra-linha');
    const trilho = rsEl('div', 'rs-barra-trilho');
    const barra = rsEl('div', `rs-barra ${it.classe || ''}`);
    barra.style.width = '0';
    trilho.appendChild(barra);
    linha.append(rsEl('span', 'rs-barra-nome', it.nome), trilho, rsEl('span', 'rs-barra-valor', it.texto));
    box.appendChild(linha);
    requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.width = it.valor ? `max(4px, ${(it.valor / maior) * 100}%)` : '0'; }));
  }
  return box;
}
const RS_NOMES_ETAPA = {
  em_aberto: 'Em aberto', contato_realizado: 'Contato realizado', retornar_contato: 'Retornar contato', follow_up: 'Follow up',
  sem_inicio: 'Aprovado sem iniciar', novo: 'Novo', tentativa1: '1ª tentativa', tentativa2: '2ª tentativa', tentativa3: '3ª tentativa',
  agendou: 'Agendou', retomou: 'Retomou', sem_sucesso: 'Sem sucesso', em_contato: 'Em contato', retornar_novamente: 'Retornar novamente', retornou: 'Retornou',
};
const rsPorEtapa = (lista, ordem, campoValor = 'qtd') => ordem.map((id) => ({ id, nome: RS_NOMES_ETAPA[id] || id, valor: lista.find((e) => e.etapa === id)?.[campoValor] || 0, qtd: lista.find((e) => e.etapa === id)?.qtd || 0 }));

async function rsCarregarClinica(forcar = false) {
  const { de, ate } = rsIntervalo();
  if (!de || !ate || de > ate) return;
  const chave = `${de}|${ate}`;
  if (!forcar && rsClinicaChave === chave && rsClinica) return rsDesenharSubAtual();
  const pedido = ++rsClinicaPedido;
  for (const id of ['rsAgenda', 'rsRecup', 'rsOrigem']) { const el = document.getElementById(id); if (!rsClinica) el.textContent = 'Carregando...'; }
  try {
    const dados = await rsGet(`/api/crm/resultados-clinica?${new URLSearchParams({ de, ate })}`);
    if (pedido !== rsClinicaPedido) return;
    rsClinica = dados;
    rsClinicaChave = chave;
    rsDesenharSubAtual();
  } catch (err) {
    if (pedido === rsClinicaPedido) for (const id of ['rsAgenda', 'rsRecup', 'rsOrigem']) document.getElementById(id).textContent = `Não consegui carregar: ${err.message}`;
  }
}
function rsDesenharSubAtual() {
  if (!rsClinica) return;
  if (rsSubAtual === 'agenda') rsDesenharAgenda(rsClinica.agenda);
  else if (rsSubAtual === 'recuperacao') rsDesenharRecuperacao(rsClinica.recuperacao);
  else if (rsSubAtual === 'origem') { rsDesenharOrigem(rsClinica.origem); rsCarregarAnuncios(); }
}

// ----- agenda -----
function rsDesenharAgenda(a) {
  const box = document.getElementById('rsAgenda');
  box.className = 'rs-pilha';
  box.textContent = '';
  if (!a.disponivel) { box.appendChild(rsIndisponivel(rsCartao('Agenda e comparecimento'), 'Não consegui ler os dados da agenda agora.')); return; }
  const grade = rsEl('div', 'rs-kpis');
  grade.append(
    rsNumeroGrande('Pré-agendamentos', a.preAgendados, 'no período'),
    rsNumeroGrande('Agendamentos', a.agendados, 'contatos que foram para Agendado'),
    rsNumeroGrande('Comparecimento', a.taxaComparecimento, a.compareceu + a.faltou ? `${rsNum(a.compareceu)} vieram · ${rsNum(a.faltou)} faltaram` : 'ainda sem comparecimentos registrados', { formatar: (n) => `${n}%`, classe: a.taxaComparecimento == null ? '' : rsClassePct(a.taxaComparecimento) }),
    rsNumeroGrande('Faltas', a.faltou, 'não compareceram', { classe: a.faltou ? 'f-abaixo' : 'f-alto' }),
    rsNumeroGrande('Fechamento', a.taxaFechamento, a.comprou + a.naoComprou ? `${rsNum(a.comprou)} compraram · ${rsNum(a.naoComprou)} não` : 'ainda sem fechamentos registrados', { formatar: (n) => `${n}%`, classe: a.taxaFechamento == null ? '' : rsClassePct(a.taxaFechamento) }),
  );
  box.appendChild(grade);

  const duas = rsEl('div', 'rs-duas');
  const c1 = rsCartao('Do agendamento ao fechamento', 'Contatos que passaram por cada etapa no período');
  c1.appendChild(rsBarrasLista([
    { nome: 'Pré-agendados', valor: a.preAgendados, texto: rsNum(a.preAgendados) },
    { nome: 'Agendados', valor: a.agendados, texto: rsNum(a.agendados), classe: 'f-medio' },
    { nome: 'Compareceram', valor: a.compareceu, texto: rsNum(a.compareceu), classe: 'f-alto' },
    { nome: 'Faltaram', valor: a.faltou, texto: rsNum(a.faltou), classe: 'f-abaixo' },
    { nome: 'Compraram', valor: a.comprou, texto: rsNum(a.comprou), classe: 'f-alto' },
  ], 'Nenhum agendamento registrado no período.'));
  if (a.faltou && a.taxaComparecimento != null && a.taxaComparecimento < 80) c1.appendChild(rsEl('p', 'rs-dica', `${rsNum(a.faltou)} faltas no período. Confirmações e lembretes automáticos costumam reduzir isso.`));
  const c2 = rsCartao('Próximos 7 dias na agenda', 'Compromissos cadastrados na Agenda do app');
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const iso = rsSomarDias(rsHojeMaceio(), i);
    dias.push({ nome: i === 0 ? 'Hoje' : `${RS_DIAS_SEMANA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${rsDataCurta(iso)}`, valor: a.proximos7.find((p) => p.dia === iso)?.total || 0 });
  }
  c2.appendChild(rsBarrasLista(dias.map((d) => ({ ...d, texto: String(d.valor), classe: 'f-medio' })), 'Nenhum compromisso nos próximos 7 dias.'));
  duas.append(c1, c2);
  box.appendChild(duas);
}

// ----- recuperacao -----
function rsDesenharRecuperacao(r) {
  const box = document.getElementById('rsRecup');
  box.className = 'rs-pilha';
  box.textContent = '';
  const din = r.dinheiroRecuperado;
  const hero = rsEl('section', 'rs-card rs-inclina rs-dinheiro');
  hero.appendChild(rsEl('div', 'rs-cab', 'Dinheiro que voltou no período'));
  const grande = rsEl('div', 'rs-dinheiro-valor', rsMoeda(0));
  hero.appendChild(grande);
  rsContar(grande, Math.round(din.valor), rsMoeda);
  hero.appendChild(rsEl('p', 'rs-sub', din.valor ? `${rsMoeda(din.orcamentosAprovados)} em orçamentos aprovados + ${rsMoeda(din.resgatesRetomados)} em tratamentos retomados` : 'Quando orçamentos forem aprovados ou tratamentos retomados, o valor aparece aqui.'));
  box.appendChild(hero);

  const grade = rsEl('div', 'rs-grade2');
  // orcamentos em aberto
  const co = rsCartao('Orçamentos em aberto', 'Dinheiro esperando decisão do paciente (Clinicorp)');
  if (!r.orcamentos.disponivel) rsIndisponivel(co); else {
    const o = r.orcamentos;
    co.appendChild(rsEl('div', 'rs-dinheiro-medio', rsMoeda(o.emAberto.valor)));
    co.appendChild(rsEl('p', 'rs-sub', `${rsNum(o.emAberto.qtd)} orçamentos${o.parados30.qtd ? ` · ${rsNum(o.parados30.qtd)} parados há mais de 30 dias (${rsMoeda(o.parados30.valor)})` : ''}`));
    co.appendChild(rsBarrasLista(rsPorEtapa(o.porEtapa, ['em_aberto', 'contato_realizado', 'retornar_contato', 'follow_up'], 'valor').map((e) => ({ nome: e.nome, valor: e.valor, texto: `${rsMoeda(e.valor)} · ${e.qtd}`, classe: e.id === 'em_aberto' ? 'f-abaixo' : 'f-medio' })), 'Nenhum orçamento em aberto.'));
    if (o.aprovadosNoPeriodo.qtd) co.appendChild(rsEl('p', 'rs-dica', `${rsNum(o.aprovadosNoPeriodo.qtd)} aprovados no período: ${rsMoeda(o.aprovadosNoPeriodo.valor)}`));
  }
  // resgate
  const cr = rsCartao('Resgate de orçamentos', 'Aprovados que pararam no meio do tratamento');
  if (!r.resgate.disponivel) rsIndisponivel(cr); else {
    const g = r.resgate;
    cr.appendChild(rsEl('div', 'rs-dinheiro-medio', rsMoeda(g.pendente.valor)));
    cr.appendChild(rsEl('p', 'rs-sub', `${rsNum(g.pendente.qtd)} pacientes com tratamento por concluir · ${rsNum(g.tentativas)} contatos feitos no período`));
    cr.appendChild(rsBarrasLista(rsPorEtapa(g.porEtapa, ['sem_inicio', 'novo', 'tentativa1', 'tentativa2', 'tentativa3', 'agendou', 'retomou', 'sem_sucesso']).map((e) => ({ nome: e.nome, valor: e.valor, texto: rsNum(e.valor), classe: e.id === 'retomou' ? 'f-alto' : e.id === 'sem_sucesso' ? 'f-abaixo' : '' })), 'Nenhum paciente no resgate.'));
    if (g.retomouNoPeriodo.qtd) cr.appendChild(rsEl('p', 'rs-dica', `${rsNum(g.retomouNoPeriodo.qtd)} retomaram o tratamento no período (${rsMoeda(g.retomouNoPeriodo.valor)}).`));
  }
  // retorno
  const ct = rsCartao('Retorno de pacientes', 'Manutenções e retornos que ninguém pode esquecer');
  if (!r.retorno.disponivel) rsIndisponivel(ct); else {
    const t = r.retorno;
    ct.appendChild(rsBarrasLista(rsPorEtapa(t.porEtapa, ['novo', 'em_contato', 'retornar_novamente', 'agendou', 'retornou', 'sem_sucesso']).map((e) => ({ nome: { novo: 'A contatar', agendou: 'Agendado', retornou: 'Retornou', sem_sucesso: 'Retorno recusado' }[e.id] || e.nome, valor: e.valor, texto: rsNum(e.valor), classe: ['agendou', 'retornou'].includes(e.id) ? 'f-alto' : e.id === 'sem_sucesso' ? 'f-abaixo' : '' })), 'Nenhum paciente na lista de retorno.'));
    ct.appendChild(rsEl('p', 'rs-dica', `${rsNum(t.recuperadosNoPeriodo)} pacientes agendaram ou voltaram no período · ${rsNum(t.tentativas)} contatos feitos.`));
  }
  // indicacoes
  const ci = rsCartao('Indicações', 'Pacientes que trouxeram novos pacientes');
  if (!r.indicacoes.disponivel) rsIndisponivel(ci); else {
    const n = r.indicacoes;
    ci.appendChild(rsBarrasLista([
      { nome: 'Indicados recebidos', valor: n.novos, texto: rsNum(n.novos) },
      { nome: 'Agendaram', valor: n.agendados, texto: rsNum(n.agendados), classe: 'f-medio' },
      { nome: 'Compareceram', valor: n.compareceram, texto: rsNum(n.compareceram), classe: 'f-alto' },
    ], 'Nenhuma indicação no período.'));
    ci.appendChild(rsEl('p', 'rs-dica', `${rsNum(n.indicadores)} ${n.indicadores === 1 ? 'paciente já indicou' : 'pacientes já indicaram'} alguém.`));
  }
  // follow-up
  const cf = rsCartao('Follow-up automático', 'A Lumia insistindo por você');
  if (!r.followUp.disponivel) rsIndisponivel(cf); else {
    const f = r.followUp;
    const taxa = f.contatos ? Math.round((f.voltaramAResponder / f.contatos) * 100) : null;
    const g2 = rsEl('div', 'rs-mini-kpis');
    g2.append(rsNumeroGrande('Contatos acionados', f.contatos, `${rsNum(f.mensagens)} mensagens enviadas`), rsNumeroGrande('Voltaram a responder', f.voltaramAResponder, taxa == null ? '' : `${taxa}% em até 3 dias`, { classe: taxa == null ? '' : rsClassePct(Math.min(100, taxa * 3)) }));
    cf.appendChild(g2);
    cf.appendChild(rsEl('p', 'rs-dica', `${rsNum(f.entraram)} contatos entraram nos funis de follow-up no período.`));
    if (f.faltosos && f.faltosos.faltaram) {
      cf.appendChild(rsEl('p', 'rs-dica', 'Pacientes que faltaram (etapa Não compareceu) e o que aconteceu depois:'));
      cf.appendChild(rsBarrasLista([
        { nome: 'Faltaram', valor: f.faltosos.faltaram, texto: rsNum(f.faltosos.faltaram) },
        { nome: 'Voltaram a responder', valor: f.faltosos.voltaram, texto: rsNum(f.faltosos.voltaram), classe: 'f-medio' },
        { nome: 'Remarcaram (pré-agendado ou agendado)', valor: f.faltosos.remarcaram, texto: rsNum(f.faltosos.remarcaram), classe: 'f-alto' },
      ], ''));
    }
    if (f.resgate && f.resgate.resgatados) {
      cf.appendChild(rsEl('p', 'rs-dica', 'Resgate do Follow Up: leads que voltaram a conversar e a IA tentou remarcar.'));
      cf.appendChild(rsBarrasLista([
        { nome: 'Resgatados', valor: f.resgate.resgatados, texto: rsNum(f.resgate.resgatados) },
        { nome: 'Agendaram depois', valor: f.resgate.agendaram, texto: rsNum(f.resgate.agendaram), classe: 'f-medio' },
        { nome: 'Compareceram', valor: f.resgate.compareceram, texto: rsNum(f.resgate.compareceram), classe: 'f-alto' },
      ], ''));
    }
  }
  // aniversariantes
  const ca = rsCartao('Relacionamento', 'Mensagens de aniversário enviadas');
  if (!r.aniversariantes.disponivel) rsIndisponivel(ca); else ca.appendChild(rsNumeroGrande('Aniversariantes lembrados', r.aniversariantes.enviados, 'mensagens enviadas no período'));
  grade.append(co, cr, ct, ci, cf, ca);
  box.appendChild(grade);
}

// ----- origem e anuncios -----
function rsDesenharOrigem(o) {
  const box = document.getElementById('rsOrigem');
  box.className = 'rs-pilha';
  box.textContent = '';
  const c = rsCartao('De onde vêm os pacientes', 'Contatos novos do período por campanha ou origem, e quantos já agendaram ou compraram');
  if (!o.disponivel) { box.appendChild(rsIndisponivel(c, 'Não consegui ler a origem dos contatos agora.')); return; }
  if (!o.total) c.appendChild(rsEl('p', 'rs-vazio', 'Nenhum contato novo no período.'));
  else {
    const lista = rsEl('div', 'rs-origens');
    const maior = Math.max(...o.lista.map((x) => x.leads), 1);
    o.lista.forEach((x, i) => {
      const linha = rsEl('div', 'rs-origem-linha');
      linha.style.setProperty('--i', i);
      const topo = rsEl('div', 'rs-origem-topo');
      topo.append(rsEl('strong', '', x.origem), x.anuncio ? rsEl('span', 'rs-selo', 'anúncio') : rsEl('span'), rsEl('span', 'rs-origem-n', `${rsNum(x.leads)} · ${Math.round((x.leads / o.total) * 100)}%`));
      const trilho = rsEl('div', 'rs-barra-trilho');
      const barra = rsEl('div', 'rs-barra');
      barra.style.width = '0';
      trilho.appendChild(barra);
      requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.width = `max(4px, ${(x.leads / maior) * 100}%)`; }));
      const conv = x.leads ? Math.round((x.convertidos / x.leads) * 100) : 0;
      linha.append(topo, trilho, rsEl('small', 'rs-sub', `${rsNum(x.convertidos)} já agendaram ou vieram (${conv}%)${x.comprou ? ` · ${rsNum(x.comprou)} compraram` : ''}`));
      lista.appendChild(linha);
    });
    c.appendChild(lista);
  }
  box.appendChild(c);
  const anuncios = rsEl('div', 'rs-pilha');
  anuncios.id = 'rsAnunciosBox';
  box.appendChild(anuncios);
  rsDesenharAnuncios();
}

async function rsCarregarAnuncios() {
  const { de, ate } = rsIntervalo();
  const chave = `${de}|${ate}`;
  if (rsAnunciosChave === chave && rsAnuncios) return;
  rsAnuncios = null;
  rsDesenharAnuncios('Buscando os números do Meta Ads...');
  try {
    const dados = await rsGet(`/api/crm/resultados-anuncios?${new URLSearchParams({ de, ate })}`);
    if (`${rsIntervalo().de}|${rsIntervalo().ate}` !== chave) return;
    rsAnuncios = dados;
    rsAnunciosChave = chave;
  } catch (err) {
    rsAnuncios = { conectado: true, erro: err.message, contas: [] };
  }
  rsDesenharAnuncios();
}

function rsDesenharAnuncios(carregando) {
  const box = document.getElementById('rsAnunciosBox');
  if (!box) return;
  box.textContent = '';
  const c = rsCartao('Anúncios (Meta Ads)', 'Investimento e resultado no período');
  box.appendChild(c);
  if (carregando) { c.appendChild(rsEl('p', 'rs-vazio', carregando)); return; }
  const a = rsAnuncios;
  if (!a) return;
  if (!a.conectado) { c.appendChild(rsEl('p', 'rs-vazio', 'Meta Ads não conectado. Conecte em Integrações para ver investimento, resultados e custo por contato aqui.')); return; }
  if (a.erro) { c.appendChild(rsEl('p', 'rs-vazio', `Não consegui consultar o Meta agora: ${a.erro}`)); return; }
  if (!a.contas.length) { c.appendChild(rsEl('p', 'rs-vazio', 'Nenhuma conta com gasto no período.')); return; }
  const leadsCrm = rsClinica?.origem?.deAnuncio || 0;
  const grade = rsEl('div', 'rs-kpis');
  grade.append(
    rsNumeroGrande('Investido', Math.round(a.totais.gasto), `${rsNum(a.contas.length)} ${a.contas.length === 1 ? 'conta' : 'contas'}`, { formatar: rsMoeda }),
    rsNumeroGrande('Resultados', a.totais.resultados, 'conversas e leads gerados pelos anúncios'),
    rsNumeroGrande('Custo por resultado', a.totais.custoPorResultado == null ? null : Math.round(a.totais.custoPorResultado * 100) / 100, 'média das contas', { formatar: rsMoeda2 }),
    rsNumeroGrande('Custo por contato no CRM', leadsCrm ? Math.round((a.totais.gasto / leadsCrm) * 100) / 100 : null, leadsCrm ? `${rsNum(leadsCrm)} contatos que chegaram por anúncio` : 'nenhum contato com origem de anúncio', { formatar: rsMoeda2 }),
  );
  c.appendChild(grade);
  c.appendChild(rsBarrasLista(a.contas.map((x) => ({ nome: x.nome, valor: x.gasto, texto: `${rsMoeda(x.gasto)} · ${rsNum(x.resultados)} res.${x.custoPorResultado ? ` · ${rsMoeda2(x.custoPorResultado)}` : ''}` })), 'Sem gasto no período.'));
  if (a.falhas?.length) c.appendChild(rsEl('p', 'rs-dica', `Não consegui ler ${a.falhas.length} ${a.falhas.length === 1 ? 'conta' : 'contas'}: ${a.falhas.map((f) => f.nome).join(', ')}.`));
}

// ----- metas do mes -----
const RS_METAS_DEF = [
  { id: 'novos', nome: 'Novos contatos', unidade: '', icone: '🧲', fmt: rsNum, projeta: true },
  { id: 'agendamentos', nome: 'Agendamentos', unidade: '', icone: '📅', fmt: rsNum, projeta: true },
  { id: 'pct5', nome: 'Respondidos em até 5 min', unidade: '%', icone: '⚡', fmt: (n) => `${n}%`, projeta: false },
  { id: 'recuperado', nome: 'Dinheiro recuperado', unidade: 'R$', icone: '💰', fmt: rsMoeda, projeta: true },
];

async function rsCarregarMetas() {
  try {
    rsMetasDados = await rsGet('/api/crm/resultados-metas');
    rsDesenharMetas();
  } catch (err) {
    document.getElementById('rsMetas').textContent = `Não consegui carregar as metas: ${err.message}`;
  }
}

function rsDesenharMetas(editando = false) {
  const d = rsMetasDados;
  const box = document.getElementById('rsMetas');
  box.textContent = '';
  if (!d) return;
  const algumaMeta = RS_METAS_DEF.some((m) => d.metas[m.id]);
  document.getElementById('rsMetasSub').textContent = `${String(d.mes.mes).padStart(2, '0')}/${d.mes.ano} · dia ${d.mes.diaAtual} de ${d.mes.diasMes}. Defina quanto quer alcançar e acompanhe a projeção até o fim do mês.`;
  document.getElementById('rsMetasEditar').textContent = editando ? 'Cancelar' : algumaMeta ? 'Editar metas' : 'Definir metas';
  if (editando) {
    const form = rsEl('form', 'rs-metas-form');
    for (const m of RS_METAS_DEF) {
      const l = rsEl('label', 'rs-metas-campo');
      const inp = rsEl('input');
      inp.type = 'number'; inp.min = '0'; inp.step = m.id === 'recuperado' ? '100' : '1'; inp.name = m.id;
      inp.value = d.metas[m.id] || '';
      inp.placeholder = m.id === 'pct5' ? 'ex.: 85' : m.id === 'recuperado' ? 'ex.: 50000' : 'ex.: 100';
      l.append(rsEl('span', '', `${m.icone} ${m.nome}${m.unidade ? ` (${m.unidade})` : ''}`), inp);
      form.appendChild(l);
    }
    const ok = rsEl('button', 'relatorio-config-enviar', 'Salvar metas');
    ok.type = 'submit';
    form.appendChild(ok);
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const metas = {};
      for (const m of RS_METAS_DEF) { const v = Number(form.elements[m.id].value); if (v > 0) metas[m.id] = v; }
      ok.disabled = true;
      try {
        const res = await fetch('/api/crm/resultados-metas', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ metas }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.erro || 'erro');
        rsMetasDados = data;
        rsDesenharMetas();
      } catch (err) { ok.disabled = false; ok.textContent = `Erro: ${err.message}`; }
    });
    box.appendChild(form);
    return;
  }
  if (!algumaMeta) { box.appendChild(rsEl('p', 'rs-vazio', 'Nenhuma meta definida ainda. Clique em "Definir metas" para começar.')); return; }
  const grade = rsEl('div', 'rs-metas-grade');
  const batidas = [];
  RS_METAS_DEF.filter((m) => d.metas[m.id]).forEach((m, i) => {
    const meta = d.metas[m.id];
    const atual = d.atual[m.id];
    const pct = atual == null ? 0 : Math.min(100, Math.round((atual / meta) * 100));
    const proj = m.projeta ? d.projecao[m.id] : null;
    const bateu = atual != null && atual >= meta;
    if (bateu) batidas.push(m);
    const el = rsEl('div', `rs-meta rs-inclina${bateu ? ' bateu' : ''}`);
    el.style.setProperty('--i', i);
    const anel = rsEl('div', 'rs-anel rs-anel-meta');
    const r = 38, circ = 2 * Math.PI * r;
    const svg = rsSvg('svg', { width: 92, height: 92, viewBox: '0 0 92 92' }, anel);
    rsSvg('circle', { cx: 46, cy: 46, r, fill: 'none', 'stroke-width': 8, class: 'rs-anel-trilho' }, svg);
    const val = rsSvg('circle', { cx: 46, cy: 46, r, fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round', class: 'rs-anel-valor', transform: 'rotate(-90 46 46)', 'stroke-dasharray': circ, 'stroke-dashoffset': circ }, svg);
    if (bateu) val.style.stroke = 'var(--f-alto)';
    requestAnimationFrame(() => requestAnimationFrame(() => val.setAttribute('stroke-dashoffset', circ * (1 - pct / 100))));
    const meio = rsEl('div', 'rs-anel-meio');
    meio.append(rsEl('strong', '', `${pct}%`));
    meio.firstChild.style.fontSize = '20px';
    anel.appendChild(meio);
    const lado = rsEl('div', 'rs-meta-lado');
    lado.append(rsEl('strong', '', `${m.icone} ${m.nome}`), rsEl('div', 'rs-meta-valor', atual == null ? '—' : m.fmt(atual)), rsEl('small', 'rs-sub', `meta: ${m.fmt(meta)}`));
    if (bateu) lado.appendChild(rsEl('span', 'rs-selo ok', 'Meta batida!'));
    else if (proj != null) lado.appendChild(rsEl('span', `rs-selo ${proj >= meta ? 'ok' : 'alerta'}`, proj >= meta ? `No ritmo: projeção ${m.fmt(proj)}` : `Ritmo atual leva a ${m.fmt(proj)}`));
    else if (atual == null) lado.appendChild(rsEl('small', 'rs-sub', 'sem conversas no mês'));
    el.append(anel, lado);
    grade.appendChild(el);
  });
  box.appendChild(grade);
  // confete uma vez por meta batida em cada mes
  try {
    const chave = `rs_metas_batidas_${d.mes.ano}-${d.mes.mes}`;
    const salvas = new Set(JSON.parse(localStorage.getItem(chave) || '[]'));
    const novas = batidas.filter((m) => !salvas.has(m.id));
    if (novas.length) { rsConfete(box); for (const m of novas) salvas.add(m.id); localStorage.setItem(chave, JSON.stringify([...salvas])); }
  } catch { /* sem armazenamento: so nao comemora */ }
}
document.getElementById('rsMetasEditar').addEventListener('click', () => {
  const editando = !!document.querySelector('#rsMetas .rs-metas-form');
  rsDesenharMetas(!editando);
});

// ---------- sub-abas ----------
function rsIrSub(sub) {
  rsSubAtual = sub;
  for (const b of document.getElementById('rsSubabas').querySelectorAll('button')) b.classList.toggle('ativo', b.dataset.sub === sub);
  for (const p of tabResultados.querySelectorAll('.rs-painel')) p.hidden = p.dataset.sub !== sub;
  rsDesenharGraficos();
  if (RS_SUBS_CLINICA.has(sub)) rsCarregarClinica();
  else if (sub === 'conquistas') rsCarregarMetas();
}
document.getElementById('rsSubabas').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-sub]');
  if (b) rsIrSub(b.dataset.sub);
});
// cartoes principais inclinam em 3D acompanhando o mouse
tabResultados.addEventListener('mousemove', (ev) => {
  const c = ev.target.closest?.('.rs-inclina');
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--rx', `${(-((ev.clientY - r.top) / r.height - 0.5) * 5).toFixed(2)}deg`);
  c.style.setProperty('--ry', `${(((ev.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}deg`);
});
tabResultados.addEventListener('mouseout', (ev) => {
  const c = ev.target.closest?.('.rs-inclina');
  if (c && !c.contains(ev.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }
});

function renderizarResultados() {
  const d = rsDados;
  if (!d) return;
  const a = d.atual;
  const b = d.anterior;
  const inicioPeriodo = new Date(d.periodo.inicio);
  const etapasDesde = d.registroDesde?.etapas ? new Date(d.registroDesde.etapas) : null;
  const autorDesde = d.registroDesde?.autor ? new Date(d.registroDesde.autor) : null;
  const dataBR = (dt) => dt.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' });
  const avisoEtapas = !etapasDesde ? 'contando a partir de agora' : etapasDesde > inicioPeriodo ? `contando desde ${dataBR(etapasDesde)}` : '';
  const avisoAutor = !autorDesde ? 'registrando a partir de agora' : autorDesde > inicioPeriodo ? `registrado desde ${dataBR(autorDesde)}` : '';
  const pctIa = a.enviadas ? Math.round((a.enviadas_ia / a.enviadas) * 100) : null;
  const pct5 = a.contatos_iniciados ? Math.round((a.em_5min / a.contatos_iniciados) * 100) : null;
  const comparaEtapas = etapasDesde && etapasDesde <= new Date(d.periodo.anteriorInicio);
  const ag = d.aguardando?.total || 0;

  const tiles = [
    { rotulo: 'Novos contatos', valor: rsNum(a.novos), num: a.novos, sub: 'chegaram pelo WhatsApp', variacao: rsVariacao(a.novos, b.novos), serie: d.porDia.map((x) => x.novos), sub_aba: 'funil' },
    { rotulo: 'Conversas com movimento', valor: rsNum(a.conversas), num: a.conversas, sub: `${rsNum(a.recebidas)} recebidas · ${rsNum(a.enviadas)} enviadas`, variacao: rsVariacao(a.conversas, b.conversas), serie: d.porDia.map((x) => x.recebidas + x.enviadas) },
    { rotulo: 'Mensagens recebidas', valor: rsNum(a.recebidas), num: a.recebidas, sub: 'dos contatos', variacao: rsVariacao(a.recebidas, b.recebidas), serie: d.porDia.map((x) => x.recebidas) },
    {
      rotulo: 'Tempo de 1ª resposta', valor: rsFormatarTempo(a.mediana_seg), classe: rsClasseTempo(a.mediana_seg),
      sub: pct5 == null ? 'sem conversas iniciadas' : `mediana · ${pct5}% respondidos em até 5 min`,
      variacao: rsVariacao(a.mediana_seg, b.mediana_seg, true), serie: d.porDia.map((x) => (x.iniciados ? Math.round((x.em_5min / x.iniciados) * 100) : 0)),
    },
    {
      rotulo: 'Agendamentos', valor: rsNum(a.agendamentos), num: a.agendamentos,
      sub: [a.pre_agendamentos ? `+ ${rsNum(a.pre_agendamentos)} pré-agendamentos` : '', avisoEtapas].filter(Boolean).join(' · ') || 'contatos que foram para Agendado',
      variacao: comparaEtapas ? rsVariacao(a.agendamentos, b.agendamentos) : null, sub_aba: 'funil',
    },
    {
      rotulo: 'Respondido pela IA', valor: pctIa == null ? '—' : `${pctIa}%`, classe: pctIa == null ? '' : rsClassePct(pctIa),
      sub: [a.enviadas ? `${rsNum(a.enviadas_ia)} de ${rsNum(a.enviadas)} enviadas` : 'nenhuma mensagem enviada', avisoAutor].filter(Boolean).join(' · '),
      variacao: null,
    },
    { rotulo: 'Esperando resposta agora', valor: rsNum(ag), num: ag, classe: ag === 0 ? 'f-alto' : ag <= 3 ? 'f-baixo' : 'f-abaixo', sub: ag ? 'clique para ver quem é' : 'ninguém esperando', variacao: null },
  ];
  rsDesenharKpis(d, tiles);
  rsDesenharScore(d, pct5);
  const seq = rsDesenharSequencia(d);
  rsDesenharMedidor(d);

  rsResumo.textContent = rsMontarResumo(d, pct5);
  rsDesenharGraficos();
  rsDesenharCalor(d);
  rsDesenharRosca(d);
  rsRenderizarBarras(document.getElementById('rsFaixas'), d.faixasTempo.map((f) => ({
    nome: f.nome, total: f.total, classe: { f_1min: 'f-alto', f_5min: 'f-medio', f_30min: 'f-baixo', f_2h: 'f-abaixo', f_mais: 'f-abaixo', f_sem: 'f-abaixo' }[f.id],
  })), d.faixasTempo.reduce((s, f) => s + f.total, 0), 'Nenhum contato iniciou conversa no período.');
  rsDesenharAguardando(d);
  rsDesenharFunil(d);
  rsDesenharMedalhas(d, pct5, seq);
  rsRenderizarTabelaDias();
}

// resumo escrito com os proprios numeros (sem IA - nao gasta credito e nunca inventa)
function rsMontarResumo(d, pct5) {
  const a = d.atual;
  if (!a.recebidas && !a.enviadas && !a.novos) return `${rsNomePeriodo()} não houve conversa no WhatsApp${rsInstancia.value ? ' nesse número' : ''}.`;
  const frases = [];
  const varNovos = rsVariacao(a.novos, d.anterior.novos);
  const comparacao = varNovos && varNovos.classe ? ` (${varNovos.texto.replace(' vs período anterior', '').replace('▲', 'alta de').replace('▼', 'queda de')} em relação ao período anterior)` : '';
  frases.push(`${rsNomePeriodo()}, chegaram ${rsNum(a.novos)} ${a.novos === 1 ? 'contato novo' : 'contatos novos'}${comparacao} e ${rsNum(a.conversas)} ${a.conversas === 1 ? 'conversa teve' : 'conversas tiveram'} movimento.`);
  if (a.mediana_seg != null) {
    frases.push(`A primeira resposta saiu em ${rsFormatarTempo(a.mediana_seg)} (mediana)${pct5 != null ? `, e ${pct5}% dos contatos foram respondidos em até 5 minutos` : ''}.`);
  }
  if (a.contatos_iniciados > a.respondidos) {
    const sem = a.contatos_iniciados - a.respondidos;
    frases.push(`${rsNum(sem)} ${sem === 1 ? 'contato ficou' : 'contatos ficaram'} sem resposta até agora.`);
  }
  const pico = d.porHora.reduce((m, h) => (h.recebidas > m.recebidas ? h : m), { hora: -1, recebidas: 0 });
  if (pico.recebidas) frases.push(`O horário de mais movimento é das ${pico.hora}h às ${(pico.hora + 1) % 24}h.`);
  if (d.porDia.length > 1) {
    const diaTop = d.porDia.reduce((m, x) => (x.recebidas > m.recebidas ? x : m), d.porDia[0]);
    if (diaTop.recebidas) frases.push(`O dia mais cheio foi ${rsDataCurta(diaTop.dia)}, com ${rsNum(diaTop.recebidas)} mensagens recebidas.`);
  }
  const totalFunil = d.funil.reduce((s, f) => s + f.total, 0);
  const convertidos = d.funil.filter((f) => f.id === 'agendado' || f.id === 'compareceu' || f.id === 'comprou').reduce((s, f) => s + f.total, 0);
  if (totalFunil) frases.push(`Dos contatos que chegaram no período, ${rsNum(convertidos)} (${Math.round((convertidos / totalFunil) * 100)}%) já estão agendados, compareceram ou compraram.`);
  return frases.join(' ');
}

function rsRenderizarBarras(container, itens, total, vazio) {
  container.textContent = '';
  if (!total) {
    const p = document.createElement('p');
    p.className = 'rs-vazio';
    p.textContent = vazio;
    container.appendChild(p);
    return;
  }
  const maior = Math.max(...itens.map((i) => i.total), 1);
  for (const item of itens) {
    const linha = document.createElement('div');
    linha.className = 'rs-barra-linha';
    const nome = document.createElement('span');
    nome.className = 'rs-barra-nome';
    nome.textContent = item.nome;
    const trilho = document.createElement('div');
    trilho.className = 'rs-barra-trilho';
    const barra = document.createElement('div');
    barra.className = `rs-barra ${item.classe || ''}`;
    barra.style.width = item.total ? `max(4px, ${(item.total / maior) * 100}%)` : '0';
    trilho.appendChild(barra);
    const valor = document.createElement('span');
    valor.className = 'rs-barra-valor';
    valor.textContent = `${rsNum(item.total)} · ${Math.round((item.total / total) * 100)}%`;
    linha.append(nome, trilho, valor);
    container.appendChild(linha);
  }
}

// grafico de colunas em SVG (uma serie so, cor da marca), com dica ao passar o mouse/tocar
function rsGraficoColunas(container, pontos, { rotuloX, dica, altura = 200 }) {
  container.textContent = '';
  const largura = Math.max(container.clientWidth, 260);
  const margem = { topo: 12, dir: 8, base: 26, esq: 34 };
  const w = largura - margem.esq - margem.dir;
  const h = altura - margem.topo - margem.base;
  const maior = Math.max(...pontos.map((p) => p.valor), 0);
  // escala "redonda" pro eixo (1, 2, 5, 10, 20, 50...)
  const passoBruto = Math.max(maior, 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(passoBruto));
  const passo = Math.max(1, [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= passoBruto));
  const topoEixo = Math.max(passo, Math.ceil(maior / passo) * passo);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', largura);
  svg.setAttribute('height', altura);
  svg.setAttribute('role', 'img');
  svg.classList.add('rs-svg');
  const el = (tag, attrs, pai = svg) => {
    const n = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    pai.appendChild(n);
    return n;
  };

  for (let v = 0; v <= topoEixo; v += passo) {
    const y = margem.topo + h - (v / topoEixo) * h;
    el('line', { x1: margem.esq, x2: margem.esq + w, y1: y, y2: y, class: v === 0 ? 'rs-eixo' : 'rs-grade' });
    el('text', { x: margem.esq - 6, y: y + 4, 'text-anchor': 'end', class: 'rs-rotulo' }).textContent = rsNum(v);
  }

  const faixa = w / pontos.length;
  const largBarra = Math.max(2, Math.min(28, faixa - 2));
  const cadaQuantos = Math.ceil(pontos.length / Math.max(1, Math.floor(w / 46)));
  pontos.forEach((p, i) => {
    const x = margem.esq + i * faixa + (faixa - largBarra) / 2;
    const alt = topoEixo ? (p.valor / topoEixo) * h : 0;
    const yBase = margem.topo + h;
    if (alt > 0) {
      const r = Math.min(4, largBarra / 2, alt);
      // topo arredondado, base reta no eixo
      el('path', {
        class: 'rs-coluna',
        d: `M${x},${yBase} V${yBase - alt + r} Q${x},${yBase - alt} ${x + r},${yBase - alt} H${x + largBarra - r} Q${x + largBarra},${yBase - alt} ${x + largBarra},${yBase - alt + r} V${yBase} Z`,
      });
    }
    if (i % cadaQuantos === 0) {
      el('text', { x: x + largBarra / 2, y: altura - 8, 'text-anchor': 'middle', class: 'rs-rotulo' }).textContent = rotuloX(p);
    }
    // area de toque maior que a coluna (a faixa inteira)
    const alvo = el('rect', { x: margem.esq + i * faixa, y: margem.topo, width: faixa, height: h, class: 'rs-alvo', tabindex: 0 });
    const mostrar = () => {
      for (const c of svg.querySelectorAll('.rs-alvo.ativo')) c.classList.remove('ativo');
      alvo.classList.add('ativo');
      rsTooltip.textContent = '';
      for (const [j, linha] of dica(p).entries()) {
        const div = document.createElement('div');
        if (j === 0) div.className = 'rs-tooltip-titulo';
        div.textContent = linha;
        rsTooltip.appendChild(div);
      }
      rsTooltip.hidden = false;
      const caixa = alvo.getBoundingClientRect();
      const tw = rsTooltip.offsetWidth;
      const left = Math.min(Math.max(8, caixa.left + caixa.width / 2 - tw / 2), window.innerWidth - tw - 8);
      rsTooltip.style.left = `${left}px`;
      rsTooltip.style.top = `${Math.max(8, caixa.top - rsTooltip.offsetHeight - 8 + (h - alt))}px`;
    };
    const esconder = () => { alvo.classList.remove('ativo'); rsTooltip.hidden = true; };
    alvo.addEventListener('mouseenter', mostrar);
    alvo.addEventListener('focus', mostrar);
    alvo.addEventListener('click', mostrar);
    alvo.addEventListener('mouseleave', esconder);
    alvo.addEventListener('blur', esconder);
  });
  svg.setAttribute('aria-label', pontos.map((p) => `${rotuloX(p)}: ${p.valor}`).join(', '));
  container.appendChild(svg);
}

const RS_DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function rsDesenharGraficos() {
  const d = rsDados;
  if (!d || tabResultados.hidden) return;
  rsGraficoColunas(rsGraficoDias, d.porDia.map((x) => ({ ...x, valor: x.recebidas })), {
    rotuloX: (p) => rsDataCurta(p.dia),
    dica: (p) => [
      `${RS_DIAS_SEMANA[new Date(`${p.dia}T12:00:00Z`).getUTCDay()]}, ${rsDataCurta(p.dia)}`,
      `${rsNum(p.recebidas)} recebidas`,
      `${rsNum(p.enviadas)} enviadas`,
      `${rsNum(p.novos)} ${p.novos === 1 ? 'contato novo' : 'contatos novos'}`,
    ],
  });
  rsGraficoColunas(rsGraficoHoras, d.porHora.map((x) => ({ ...x, valor: x.recebidas })), {
    rotuloX: (p) => `${p.hora}h`,
    dica: (p) => [`Das ${p.hora}h às ${(p.hora + 1) % 24}h`, `${rsNum(p.recebidas)} mensagens recebidas`],
    altura: 180,
  });
}

function rsRenderizarTabelaDias() {
  rsTabelaDias.textContent = '';
  const tabela = document.createElement('table');
  tabela.className = 'ct-tabela';
  const cab = document.createElement('tr');
  for (const t of ['Dia', 'Recebidas', 'Enviadas', 'Contatos novos']) {
    const th = document.createElement('th');
    th.textContent = t;
    cab.appendChild(th);
  }
  const thead = document.createElement('thead');
  thead.appendChild(cab);
  const tbody = document.createElement('tbody');
  for (const p of [...rsDados.porDia].reverse()) {
    const tr = document.createElement('tr');
    for (const v of [rsDataCurta(p.dia), rsNum(p.recebidas), rsNum(p.enviadas), rsNum(p.novos)]) {
      const td = document.createElement('td');
      td.textContent = v;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  tabela.append(thead, tbody);
  rsTabelaDias.appendChild(tabela);
}

rsTabelaBtn.addEventListener('click', () => {
  rsTabelaDias.hidden = !rsTabelaDias.hidden;
  rsGraficoDias.hidden = !rsTabelaDias.hidden;
  rsTabelaBtn.textContent = rsTabelaDias.hidden ? 'Ver em tabela' : 'Ver gráfico';
  if (rsTabelaDias.hidden) rsDesenharGraficos();
});

rsPeriodos.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-dias]');
  if (!btn) return;
  for (const b of rsPeriodos.querySelectorAll('button')) b.classList.toggle('ativo', b === btn);
  if (btn.dataset.dias === 'custom') {
    if (!rsDe.value) {
      const { de, ate } = rsIntervalo();
      rsDe.value = de;
      rsAte.value = ate;
    }
    rsDias = 'custom';
    rsCustom.hidden = false;
    return;
  }
  rsCustom.hidden = true;
  rsDias = Number(btn.dataset.dias);
  carregarResultados();
});
document.getElementById('rsAplicar').addEventListener('click', carregarResultados);
rsInstancia.addEventListener('change', carregarResultados);

// redesenha os graficos quando a largura muda (gaveta, rotacao do celular, janela)
let rsRedesenhoTimer = null;
new ResizeObserver(() => {
  clearTimeout(rsRedesenhoTimer);
  rsRedesenhoTimer = setTimeout(rsDesenharGraficos, 120);
}).observe(rsGraficoDias);
document.addEventListener('scroll', () => { rsTooltip.hidden = true; }, true);

// ---------- Lumien (assistente flutuante: conversa com a Lumia e executa acoes no app) ----------
// usa o mesmo /api/chat da Lumia com uma sessao propria ("lumien:...") - o servidor reconhece esse
// prefixo, tira o controle do PC e devolve acoesTela (telas pra abrir) e aguardandoConfirmacao
const lumienBtn = document.getElementById('lumienBtn');
const lumienPainel = document.getElementById('lumienPainel');
const lumienLog = document.getElementById('lumienLog');
const lumienSugestoes = document.getElementById('lumienSugestoes');
const lumienForm = document.getElementById('lumienForm');
const lumienTexto = document.getElementById('lumienTexto');
const lumienEnviar = document.getElementById('lumienEnviar');
const lumienSub = document.getElementById('lumienSub');

const LUMIEN_CHAVE_SESSAO = 'lumien_session_id';
let lumienSessao = null;
let lumienOcupado = false;
let lumienPollTimer = null;

function lumienNovaSessao() {
  lumienSessao = `lumien:${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  try { localStorage.setItem(LUMIEN_CHAVE_SESSAO, lumienSessao); } catch { /* sem storage: vale so nesta aba */ }
}
try { lumienSessao = localStorage.getItem(LUMIEN_CHAVE_SESSAO); } catch { lumienSessao = null; }
if (!lumienSessao) lumienNovaSessao();

// chamado pelo mudarAba/mostrarApp - le os elementos direto do DOM porque pode rodar antes deste
// trecho do arquivo ter sido executado
function lumienAoMudarAba(aba) {
  const btn = document.getElementById('lumienBtn');
  const painel = document.getElementById('lumienPainel');
  if (!btn || !painel) return;
  const noInicio = aba === 'painel'; // o Inicio ja e a conversa com a Lumia
  btn.hidden = noInicio || !painel.hidden;
  if (noInicio) painel.hidden = true;
  document.body.classList.toggle('lumien-em-conversas', aba === 'conversas');
  if (!painel.hidden && typeof lumienAtualizarSugestoes === 'function') lumienAtualizarSugestoes();
}

function lumienAbaAtual() {
  return document.querySelector('.nav-btn.active')?.dataset.tab || 'painel';
}

// o que o usuario esta vendo agora - vai junto de cada mensagem pra "essa conversa", "esse
// contato" funcionarem sem ele repetir o nome
function lumienContexto() {
  const aba = lumienAbaAtual();
  const nome = CABECALHOS_ABA[aba]?.[1] || aba;
  const partes = [`aba ${nome}`];
  if (aba === 'conversas' && cvAberto) partes.push(`conversa aberta com ${cvAberto.nome || `+${cvAberto.numero}`} (contatoId ${cvAberto.id})`);
  if (aba === 'contatos' && !ctModal.hidden && ctEditando) partes.push(`ficha aberta de ${ctEditando.nome || `+${ctEditando.numero}`} (contatoId ${ctEditando.id})`);
  if (aba === 'crm' && typeof crmContatoAberto !== 'undefined' && crmContatoAberto) partes.push(`conversa aberta com ${crmContatoAberto.nome || `+${crmContatoAberto.numero}`} (contatoId ${crmContatoAberto.id})`);
  return `[Tela atual: ${partes.join(' · ')}]`;
}

function lumienSugestoesDaTela() {
  const aba = lumienAbaAtual();
  if (aba === 'conversas' && cvAberto) return ['Resuma esta conversa', 'Sugira uma resposta', cvAberto.auto_pausado ? 'Volte a IA nesta conversa' : 'Pause a IA nesta conversa'];
  if (aba === 'resultados') return ['Como foi o atendimento esta semana?', 'O que posso melhorar?'];
  if (aba === 'contatos') return ['Quem está esperando resposta?', 'Cadastre um contato'];
  return ['Quem está esperando resposta?', 'Como foi o atendimento hoje?'];
}

function lumienAtualizarSugestoes() {
  lumienSugestoes.textContent = '';
  if (lumienOcupado) return;
  for (const texto of lumienSugestoesDaTela()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.addEventListener('click', () => lumienMandar(texto));
    lumienSugestoes.appendChild(b);
  }
}

function lumienBolha(texto, tipo) {
  const div = document.createElement('div');
  div.className = `lumien-msg ${tipo}`;
  div.textContent = texto;
  lumienLog.appendChild(div);
  lumienLog.scrollTop = lumienLog.scrollHeight;
  return div;
}

function lumienBoasVindas() {
  if (lumienLog.childElementCount) return;
  lumienBolha('Oi! Sou o Lumien. Posso achar contatos, resumir conversas, mover etapas, pausar a IA, cadastrar leads, mostrar resultados e abrir telas pra você. Mensagem pra paciente eu só envio depois que você confirmar.', 'lumien');
}

function lumienAbrir() {
  lumienPainel.hidden = false;
  lumienBtn.hidden = true;
  lumienBoasVindas();
  lumienAtualizarSugestoes();
  if (window.matchMedia('(min-width: 900px)').matches) lumienTexto.focus();
}
function lumienFechar() {
  lumienPainel.hidden = true;
  lumienBtn.hidden = lumienAbaAtual() === 'painel';
}
lumienBtn.addEventListener('click', lumienAbrir);
document.getElementById('lumienFechar').addEventListener('click', lumienFechar);
document.getElementById('lumienNova').addEventListener('click', () => {
  if (lumienOcupado) return;
  lumienNovaSessao();
  lumienLog.textContent = '';
  lumienBoasVindas();
  lumienAtualizarSugestoes();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !lumienPainel.hidden && ctModal.hidden && ctImpModal.hidden) lumienFechar();
});

function lumienAjustarAltura() {
  lumienTexto.style.height = 'auto';
  lumienTexto.style.height = `${Math.min(lumienTexto.scrollHeight, 120)}px`;
}
lumienTexto.addEventListener('input', lumienAjustarAltura);
lumienTexto.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    lumienForm.requestSubmit();
  }
});
lumienForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const texto = lumienTexto.value.trim();
  if (!texto) return;
  lumienTexto.value = '';
  lumienAjustarAltura();
  lumienMandar(texto);
});

function lumienPararPolling() {
  clearInterval(lumienPollTimer);
  lumienPollTimer = null;
}

async function lumienMandar(texto) {
  if (lumienOcupado) return;
  lumienOcupado = true;
  lumienEnviar.disabled = true;
  lumienSugestoes.textContent = '';
  for (const b of lumienLog.querySelectorAll('.lumien-confirmar')) b.remove();
  lumienBolha(texto, 'usuario');
  const pensando = lumienBolha('Pensando...', 'lumien pensando');
  lumienPollTimer = setInterval(async () => {
    try {
      const res = await fetch(`/api/chat/status?sessionId=${encodeURIComponent(lumienSessao)}`, { headers: { 'x-app-password': appPassword } });
      const data = res.ok ? await res.json() : null;
      if (data?.detalhe) pensando.textContent = data.detalhe;
    } catch { /* so indicador visual */ }
  }, 900);

  try {
    // confirmacao ("sim"/"nao") vai sem prefixo - o servidor confere o comeco da mensagem
    const ehResposta = /^\s*(sim|s|n[aã]o|n)\s*[.!]?\s*$/i.test(texto);
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ message: ehResposta ? texto : `${lumienContexto()}\n${texto}`, sessionId: lumienSessao }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    lumienPararPolling();
    pensando.remove();
    const bolha = lumienBolha(data.reply || 'Feito.', 'lumien');
    if (data.arquivo) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lumien-baixar';
      btn.textContent = `⬇ Baixar ${data.arquivo.nomeArquivo}`;
      btn.addEventListener('click', () => baixarArquivo(data.arquivo.id, data.arquivo.nomeArquivo, btn));
      bolha.appendChild(btn);
    }
    if (data.aguardandoConfirmacao) lumienBotoesConfirmar();
    if (data.acoesTela?.length) await lumienExecutarTelas(data.acoesTela);
    lumienRecarregarTela();
  } catch (err) {
    lumienPararPolling();
    pensando.remove();
    lumienBolha(`Não consegui: ${err.message}`, 'lumien erro');
  } finally {
    lumienOcupado = false;
    lumienEnviar.disabled = false;
    if (!lumienLog.querySelector('.lumien-confirmar')) lumienAtualizarSugestoes();
  }
}

function lumienBotoesConfirmar() {
  const linha = document.createElement('div');
  linha.className = 'lumien-confirmar';
  const sim = document.createElement('button');
  sim.type = 'button';
  sim.className = 'sim';
  sim.textContent = 'Sim, pode fazer';
  sim.addEventListener('click', () => lumienMandar('sim'));
  const nao = document.createElement('button');
  nao.type = 'button';
  nao.textContent = 'Não';
  nao.addEventListener('click', () => lumienMandar('não'));
  linha.append(sim, nao);
  lumienLog.appendChild(linha);
  lumienLog.scrollTop = lumienLog.scrollHeight;
}

// abre as telas que o Lumien pediu (app_abrir_tela)
async function lumienExecutarTelas(acoes) {
  for (const { tela, contatoId } of acoes) {
    const btn = document.querySelector(`.nav-btn[data-tab="${tela}"]`);
    if (!btn || btn.hidden) continue;
    mudarAba(tela);
    if (!contatoId) continue;
    if (tela === 'conversas') {
      await carregarConversas();
      let c = cvContatos.find((x) => x.id === contatoId);
      if (!c) {
        // contato que ainda nao conversou nao aparece na lista - busca na base
        await carregarContatos();
        c = ctContatos.find((x) => x.id === contatoId);
        if (!cvEtapas.length) cvEtapas = ctEtapas;
      }
      if (c) abrirConversa(c);
    } else if (tela === 'contatos') {
      await carregarContatos();
      const c = ctContatos.find((x) => x.id === contatoId);
      if (c) abrirModalContato(c);
    }
  }
}

// depois de uma acao, recarrega os dados da tela visivel (as que nao tem tempo real proprio)
function lumienRecarregarTela() {
  const aba = lumienAbaAtual();
  if (aba === 'contatos' && ctModal.hidden) carregarContatos();
  else if (aba === 'resultados') carregarResultados();
  else if (aba === 'conversas') carregarConversas();
  else if (aba === 'crm') carregarCrm();
}

// ---------- Instagram (conexao, publicacoes, respostas a comentario e direct) ----------
const igConta = document.getElementById('igConta');
const igConectadoBloco = document.getElementById('igConectadoBloco');
const igTipos = document.getElementById('igTipos');
const igTipoDica = document.getElementById('igTipoDica');
const igArquivos = document.getElementById('igArquivos');
const igArquivosTexto = document.getElementById('igArquivosTexto');
const igPrevias = document.getElementById('igPrevias');
const igLegendaCampo = document.getElementById('igLegendaCampo');
const igLegenda = document.getElementById('igLegenda');
const igLegendaConta = document.getElementById('igLegendaConta');
const igAgendarPara = document.getElementById('igAgendarPara');
const igPostErro = document.getElementById('igPostErro');
const igPublicarBtn = document.getElementById('igPublicarBtn');
const igPosts = document.getElementById('igPosts');
const igRegraTitulo = document.getElementById('igRegraTitulo');
const igRegraPalavras = document.getElementById('igRegraPalavras');
const igRegraPost = document.getElementById('igRegraPost');
const igRegraPublica = document.getElementById('igRegraPublica');
const igRegraDm = document.getElementById('igRegraDm');
const igRegraErro = document.getElementById('igRegraErro');
const igRegraSalvar = document.getElementById('igRegraSalvar');
const igRegraCancelar = document.getElementById('igRegraCancelar');
const igRegras = document.getElementById('igRegras');
const igDmIa = document.getElementById('igDmIa');
const igDmIaLabel = document.getElementById('igDmIaLabel');

const IG_TIPOS = {
  feed: { nome: 'Foto no feed', aceita: 'image/*', varios: false, dica: 'Uma foto. A Lumia ajusta pra proporção aceita pelo feed (entre 4:5 em pé e 1,91:1 deitada).', botao: 'Escolher foto' },
  carrossel: { nome: 'Carrossel', aceita: 'image/*,video/mp4,video/quicktime', varios: true, dica: 'De 2 a 10 fotos ou vídeos, na ordem em que você escolher.', botao: 'Escolher fotos e vídeos' },
  reels: { nome: 'Reels', aceita: 'video/mp4,video/quicktime', varios: false, dica: 'Um vídeo MP4 ou MOV em pé (9:16), de 3 segundos a 15 minutos, até 100 MB.', botao: 'Escolher vídeo' },
  story: { nome: 'Story', aceita: 'image/*,video/mp4,video/quicktime', varios: false, dica: 'Uma foto ou um vídeo em pé (9:16). Story não tem legenda pela API do Instagram.', botao: 'Escolher foto ou vídeo' },
};
const IG_STATUS = { agendado: 'Agendado', processando: 'Publicando...', publicado: 'Publicado', erro: 'Erro', cancelado: 'Cancelado' };

let igStatus = null;
let igTipo = 'feed';
let igSelecionados = []; // File[]
let igRegrasLista = [];
let igRegraEditando = null;
let igPollTimer = null;

async function igApi(caminho, opcoes = {}) {
  const res = await fetch(caminho, {
    ...opcoes,
    headers: { 'x-app-password': appPassword, ...(opcoes.body && typeof opcoes.body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...(opcoes.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erro || `erro ${res.status}`);
  return data;
}

async function carregarInstagram() {
  clearInterval(igPollTimer);
  try {
    igStatus = await igApi('/api/instagram/status');
  } catch (err) {
    igConta.textContent = '';
    igConta.appendChild(Object.assign(document.createElement('p'), { className: 'rs-sub', textContent: `Não consegui carregar: ${err.message}` }));
    return;
  }
  igRenderizarConta();
  igConectadoBloco.hidden = !igStatus.conectado;
  if (!igStatus.conectado) return;
  igDmIa.checked = !!igStatus.conta.dmIaAtiva;
  igAtualizarRotuloDm();
  igAtualizarTipo();
  carregarPostsInstagram();
  carregarRegrasInstagram();
  carregarPublicacoesInstagram();
  igPollTimer = setInterval(() => { if (!tabInstagram.hidden) carregarPostsInstagram(); else clearInterval(igPollTimer); }, 30000);
}

function igRenderizarConta() {
  igConta.textContent = '';
  const s = igStatus;
  const linha = document.createElement('div');
  linha.className = 'ig-conta-linha';
  const info = document.createElement('div');
  info.className = 'ig-conta-info';
  const titulo = document.createElement('h3');
  const sub = document.createElement('p');
  sub.className = 'rs-sub';
  if (!s.configurado) {
    titulo.textContent = 'Instagram: aguardando liberação da Meta';
    sub.textContent = 'A integração já está pronta aqui na Lumia. Falta a Meta aprovar o app que dá acesso às DMs, comentários e publicações. Assim que for aprovado, o botão de conectar aparece aqui.';
    info.append(titulo, sub);
    linha.appendChild(info);
  } else if (!s.conectado) {
    titulo.textContent = 'Conecte o Instagram da sua empresa';
    sub.textContent = 'Precisa ser uma conta profissional (comercial ou criador de conteúdo). Você entra com o login do Instagram e autoriza a Lumia a ler e responder as mensagens e comentários e a publicar.';
    info.append(titulo, sub);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'relatorio-config-enviar';
    btn.textContent = 'Conectar Instagram';
    btn.addEventListener('click', () => { window.location.href = `/api/instagram/conectar?token=${encodeURIComponent(appPassword)}`; });
    linha.append(info, btn);
  } else {
    const c = s.conta;
    // sem foto (ou foto que falhou): bolinha com a inicial, em vez da imagem quebrada
    const inicial = document.createElement('span');
    inicial.className = 'ig-foto ig-foto-inicial';
    inicial.textContent = String(c.nome || c.username || '?').trim().charAt(0).toUpperCase();
    if (c.fotoUrl) {
      const img = document.createElement('img');
      img.className = 'ig-foto';
      img.src = c.fotoUrl;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => img.replaceWith(inicial));
      linha.appendChild(img);
    } else {
      linha.appendChild(inicial);
    }
    titulo.textContent = `@${c.username}${c.nome ? ` · ${c.nome}` : ''}`;
    sub.textContent = `Conectado desde ${new Date(c.conectadoEm).toLocaleDateString('pt-BR', { timeZone: 'America/Maceio' })}. O acesso renova sozinho.`;
    info.append(titulo, sub);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'crm-btn-secundario';
    btn.textContent = 'Desconectar';
    btn.addEventListener('click', async () => {
      if (!confirm(`Desconectar @${c.username}? As DMs e comentários param de chegar e as publicações agendadas não saem até conectar de novo.`)) return;
      try {
        await igApi('/api/instagram/desconectar', { method: 'POST' });
        mostrarAviso('Instagram desconectado');
        carregarInstagram();
      } catch (err) {
        mostrarAviso(`Não consegui desconectar: ${err.message}`, 'erro');
      }
    });
    linha.append(info, btn);
  }
  igConta.appendChild(linha);
}

// sub-abas (Publicar / Respostas a comentarios / Direct)
document.querySelector('.ig-abas').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-ig-sec]');
  if (!btn) return;
  for (const b of document.querySelectorAll('.ig-abas button')) b.classList.toggle('ativo', b === btn);
  for (const p of document.querySelectorAll('[data-ig-painel]')) p.hidden = p.dataset.igPainel !== btn.dataset.igSec;
});

// ---------- publicar ----------

function igAtualizarTipo() {
  const t = IG_TIPOS[igTipo];
  for (const b of igTipos.querySelectorAll('button')) b.classList.toggle('ativo', b.dataset.tipo === igTipo);
  igTipoDica.textContent = t.dica;
  igArquivos.accept = t.aceita;
  igArquivos.multiple = t.varios;
  igArquivosTexto.textContent = t.botao;
  igLegendaCampo.hidden = igTipo === 'story';
  igSelecionados = [];
  igRenderizarPrevias();
}
igTipos.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-tipo]');
  if (!btn) return;
  igTipo = btn.dataset.tipo;
  igAtualizarTipo();
});

igArquivos.addEventListener('change', () => {
  const novos = [...(igArquivos.files || [])];
  igSelecionados = IG_TIPOS[igTipo].varios ? [...igSelecionados, ...novos].slice(0, 10) : novos.slice(0, 1);
  igArquivos.value = '';
  igRenderizarPrevias();
});

function igRenderizarPrevias() {
  for (const url of igPrevias.querySelectorAll('[data-url]')) URL.revokeObjectURL(url.dataset.url);
  igPrevias.textContent = '';
  igSelecionados.forEach((arq, i) => {
    const item = document.createElement('div');
    item.className = 'ig-previa';
    const url = URL.createObjectURL(arq);
    item.dataset.url = url;
    const midia = document.createElement(arq.type.startsWith('video/') ? 'video' : 'img');
    midia.src = url;
    if (midia.tagName === 'VIDEO') { midia.muted = true; midia.playsInline = true; }
    const remover = document.createElement('button');
    remover.type = 'button';
    remover.textContent = '✕';
    remover.title = 'Tirar';
    remover.addEventListener('click', () => { igSelecionados.splice(i, 1); igRenderizarPrevias(); });
    item.append(midia, remover);
    if (igSelecionados.length > 1) {
      const n = document.createElement('span');
      n.className = 'ig-previa-n';
      n.textContent = String(i + 1);
      item.appendChild(n);
    }
    igPrevias.appendChild(item);
  });
}

igLegenda.addEventListener('input', () => { igLegendaConta.textContent = `${igLegenda.value.length} / 2200`; });
for (const r of document.querySelectorAll('input[name="igQuando"]')) {
  r.addEventListener('change', () => {
    const agendar = document.querySelector('input[name="igQuando"]:checked').value === 'agendar';
    igAgendarPara.hidden = !agendar;
    igPublicarBtn.textContent = agendar ? 'Agendar publicação' : 'Publicar agora';
    if (agendar && !igAgendarPara.value) {
      const d = new Date(Date.now() + 60 * 60 * 1000);
      d.setMinutes(0, 0, 0);
      igAgendarPara.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }
  });
}

// o Instagram so publica foto em JPEG e recusa proporcao fora de 4:5..1,91:1 no feed - converte
// e corta pelo centro aqui no navegador, antes de subir
async function igPrepararFoto(arquivo, tipo) {
  const bitmap = await createImageBitmap(arquivo);
  let { width: w, height: h } = bitmap;
  let sx = 0;
  let sy = 0;
  if (tipo !== 'story') {
    const r = w / h;
    if (r < 0.8) { const nh = Math.round(w / 0.8); sy = Math.round((h - nh) / 2); h = nh; }
    else if (r > 1.91) { const nw = Math.round(h * 1.91); sx = Math.round((w - nw) / 2); w = nw; }
  }
  const escala = Math.min(1, 1440 / w);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * escala);
  canvas.height = Math.round(h * escala);
  canvas.getContext('2d').drawImage(bitmap, sx, sy, w, h, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('não consegui converter a foto'))), 'image/jpeg', 0.9));
}

function igMostrarErroPost(msg) {
  igPostErro.textContent = msg || '';
  igPostErro.hidden = !msg;
}

igPublicarBtn.addEventListener('click', async () => {
  igMostrarErroPost('');
  if (!igSelecionados.length) return igMostrarErroPost('Escolha o arquivo da publicação.');
  if (igTipo === 'carrossel' && igSelecionados.length < 2) return igMostrarErroPost('Carrossel precisa de pelo menos 2 arquivos.');
  const agendar = document.querySelector('input[name="igQuando"]:checked').value === 'agendar';
  if (agendar && (!igAgendarPara.value || new Date(igAgendarPara.value) <= new Date())) return igMostrarErroPost('Escolha uma data e hora no futuro.');
  const textoBotao = igPublicarBtn.textContent;
  igPublicarBtn.disabled = true;
  try {
    const tokens = [];
    for (const [i, arq] of igSelecionados.entries()) {
      igPublicarBtn.textContent = `Enviando arquivo ${i + 1} de ${igSelecionados.length}...`;
      let corpo = arq;
      let tipoMime = arq.type;
      if (arq.type.startsWith('image/')) {
        corpo = await igPrepararFoto(arq, igTipo);
        tipoMime = 'image/jpeg';
      } else if (!/^video\/(mp4|quicktime)$/.test(arq.type)) {
        throw new Error(`"${arq.name}" não é foto nem vídeo MP4/MOV.`);
      } else if (arq.size > 100 * 1024 * 1024) {
        throw new Error(`"${arq.name}" passa de 100 MB.`);
      }
      const r = await igApi('/api/instagram/midias', { method: 'POST', body: corpo, headers: { 'Content-Type': tipoMime, 'x-nome-arquivo': encodeURIComponent(arq.name) } });
      tokens.push(r.token);
    }
    igPublicarBtn.textContent = agendar ? 'Agendando...' : 'Publicando...';
    await igApi('/api/instagram/posts', {
      method: 'POST',
      body: JSON.stringify({ tipo: igTipo, legenda: igLegenda.value, midias: tokens, agendadoPara: agendar ? new Date(igAgendarPara.value).toISOString() : null }),
    });
    mostrarAviso(agendar ? 'Publicação agendada' : 'Publicando no Instagram - em instantes aparece como publicada');
    igSelecionados = [];
    igRenderizarPrevias();
    igLegenda.value = '';
    igLegendaConta.textContent = '0 / 2200';
    carregarPostsInstagram();
  } catch (err) {
    igMostrarErroPost(err.message);
  } finally {
    igPublicarBtn.disabled = false;
    igPublicarBtn.textContent = textoBotao;
  }
});

async function carregarPostsInstagram() {
  try {
    const { posts } = await igApi('/api/instagram/posts');
    igPosts.textContent = '';
    if (!posts.length) {
      igPosts.appendChild(Object.assign(document.createElement('p'), { className: 'rs-vazio', textContent: 'Nenhuma publicação feita pela Lumia ainda.' }));
      return;
    }
    const quando = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    for (const p of posts) {
      const item = document.createElement('div');
      item.className = 'ig-item';
      const topo = document.createElement('div');
      topo.className = 'ig-item-topo';
      const nome = document.createElement('strong');
      nome.textContent = `${IG_TIPOS[p.tipo]?.nome || p.tipo}${p.midias.length > 1 ? ` · ${p.midias.length} arquivos` : ''}`;
      const chip = document.createElement('span');
      chip.className = `ig-status ${p.status}`;
      chip.textContent = p.status === 'agendado' ? `Agendado · ${quando(p.agendado_para)}`
        : p.status === 'publicado' ? `Publicado · ${quando(p.publicado_em)}` : IG_STATUS[p.status] || p.status;
      topo.append(nome, chip);
      item.appendChild(topo);
      if (p.legenda) item.appendChild(Object.assign(document.createElement('p'), { className: 'ig-item-texto', textContent: p.legenda.length > 160 ? `${p.legenda.slice(0, 160)}…` : p.legenda }));
      if (p.erro) item.appendChild(Object.assign(document.createElement('p'), { className: 'ig-item-erro', textContent: p.erro }));
      const acoes = document.createElement('div');
      acoes.className = 'ig-item-acoes';
      if (p.permalink) {
        const a = document.createElement('a');
        a.href = p.permalink;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'Ver no Instagram';
        acoes.appendChild(a);
      }
      if (p.status === 'agendado') {
        const cancelar = document.createElement('button');
        cancelar.type = 'button';
        cancelar.className = 'ct-link';
        cancelar.textContent = 'Cancelar';
        cancelar.addEventListener('click', async () => {
          if (!confirm('Cancelar essa publicação agendada?')) return;
          try {
            await igApi(`/api/instagram/posts/${p.id}/cancelar`, { method: 'POST' });
            carregarPostsInstagram();
          } catch (err) {
            mostrarAviso(err.message, 'erro');
          }
        });
        acoes.appendChild(cancelar);
      }
      if (acoes.childElementCount) item.appendChild(acoes);
      igPosts.appendChild(item);
    }
  } catch (err) {
    igPosts.textContent = `Não consegui carregar as publicações: ${err.message}`;
  }
}
document.getElementById('igPostsAtualizar').addEventListener('click', carregarPostsInstagram);

// ---------- respostas a comentarios ----------

async function carregarPublicacoesInstagram() {
  try {
    const { publicacoes } = await igApi('/api/instagram/publicacoes');
    const atual = igRegraPost.value;
    igRegraPost.textContent = '';
    igRegraPost.appendChild(new Option('Todas as publicações', ''));
    for (const p of publicacoes) {
      const data = new Date(p.em).toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' });
      igRegraPost.appendChild(new Option(`${data} · ${p.legenda || '(sem legenda)'}`.slice(0, 80), p.id));
    }
    igRegraPost.value = [...igRegraPost.options].some((o) => o.value === atual) ? atual : '';
  } catch { /* fica so "Todas as publicacoes" */ }
}

function igMostrarErroRegra(msg) {
  igRegraErro.textContent = msg || '';
  igRegraErro.hidden = !msg;
}

function igEditarRegra(regra) {
  igRegraEditando = regra;
  igRegraTitulo.textContent = regra ? 'Editar resposta automática' : 'Nova resposta automática';
  igRegraPalavras.value = regra ? regra.palavras.join(', ') : '';
  if (regra?.media_id && ![...igRegraPost.options].some((o) => o.value === regra.media_id)) {
    igRegraPost.appendChild(new Option(regra.media_legenda || 'Publicação escolhida', regra.media_id));
  }
  igRegraPost.value = regra?.media_id || '';
  igRegraPublica.value = regra?.resposta_publica || '';
  igRegraDm.value = regra?.resposta_dm || '';
  igRegraCancelar.hidden = !regra;
  igMostrarErroRegra('');
  limparPendente(igRegraSalvar);
  if (regra) igRegraPalavras.focus();
}
igRegraCancelar.addEventListener('click', () => igEditarRegra(null));
rastrearAlteracoes(igRegraSalvar, [igRegraPalavras, igRegraPost, igRegraPublica, igRegraDm]);

igRegraSalvar.addEventListener('click', async () => {
  igMostrarErroRegra('');
  igRegraSalvar.disabled = true;
  try {
    const opcao = igRegraPost.selectedOptions[0];
    await igApi('/api/instagram/regras', {
      method: 'POST',
      body: JSON.stringify({
        id: igRegraEditando?.id || null,
        palavras: igRegraPalavras.value,
        mediaId: igRegraPost.value || null,
        mediaLegenda: igRegraPost.value ? opcao?.textContent : null,
        respostaPublica: igRegraPublica.value,
        respostaDm: igRegraDm.value,
      }),
    });
    marcarSalvo(igRegraSalvar, igRegraEditando ? 'Resposta atualizada' : 'Resposta automática criada');
    igEditarRegra(null);
    carregarRegrasInstagram();
  } catch (err) {
    igMostrarErroRegra(err.message);
  } finally {
    igRegraSalvar.disabled = false;
  }
});

async function carregarRegrasInstagram() {
  try {
    const { regras } = await igApi('/api/instagram/regras');
    igRegrasLista = regras;
    igRegras.textContent = '';
    if (!regras.length) {
      igRegras.appendChild(Object.assign(document.createElement('p'), { className: 'rs-vazio', textContent: 'Nenhuma resposta automática ainda.' }));
      return;
    }
    for (const r of regras) {
      const item = document.createElement('div');
      item.className = `ig-item${r.ativo ? '' : ' inativo'}`;
      const topo = document.createElement('div');
      topo.className = 'ig-item-topo';
      const chips = document.createElement('div');
      chips.className = 'ig-chips';
      for (const p of r.palavras) chips.appendChild(Object.assign(document.createElement('span'), { className: 'ct-chip', textContent: p }));
      const chave = document.createElement('label');
      chave.className = 'auto-switch ig-switch';
      chave.title = r.ativo ? 'Ligada - clique para pausar' : 'Pausada - clique para ligar';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = r.ativo;
      cb.addEventListener('change', async () => {
        try {
          await igApi(`/api/instagram/regras/${r.id}/ativo`, { method: 'POST', body: JSON.stringify({ ativo: cb.checked }) });
          carregarRegrasInstagram();
        } catch (err) {
          mostrarAviso(err.message, 'erro');
          cb.checked = !cb.checked;
        }
      });
      const trilho = document.createElement('span');
      trilho.className = 'auto-switch-track';
      trilho.appendChild(Object.assign(document.createElement('span'), { className: 'auto-switch-thumb' }));
      chave.append(cb, trilho);
      topo.append(chips, chave);
      item.appendChild(topo);
      item.appendChild(Object.assign(document.createElement('p'), { className: 'rs-sub', textContent: `${r.media_id ? `Só em: ${r.media_legenda || 'uma publicação'}` : 'Todas as publicações'} · respondeu ${r.disparos} ${r.disparos === 1 ? 'vez' : 'vezes'}` }));
      if (r.resposta_publica) item.appendChild(Object.assign(document.createElement('p'), { className: 'ig-item-texto', textContent: `Comentário: ${r.resposta_publica}` }));
      if (r.resposta_dm) item.appendChild(Object.assign(document.createElement('p'), { className: 'ig-item-texto', textContent: `Direct: ${r.resposta_dm}` }));
      const acoes = document.createElement('div');
      acoes.className = 'ig-item-acoes';
      const editar = Object.assign(document.createElement('button'), { type: 'button', className: 'ct-link', textContent: 'Editar' });
      editar.addEventListener('click', () => { igEditarRegra(r); igRegraPalavras.scrollIntoView({ block: 'center' }); });
      const apagar = Object.assign(document.createElement('button'), { type: 'button', className: 'ct-link ig-perigo', textContent: 'Apagar' });
      apagar.addEventListener('click', async () => {
        if (!confirm(`Apagar a resposta automática para "${r.palavras.join(', ')}"?`)) return;
        try {
          await igApi(`/api/instagram/regras/${r.id}`, { method: 'DELETE' });
          if (igRegraEditando?.id === r.id) igEditarRegra(null);
          carregarRegrasInstagram();
        } catch (err) {
          mostrarAviso(err.message, 'erro');
        }
      });
      acoes.append(editar, apagar);
      item.appendChild(acoes);
      igRegras.appendChild(item);
    }
  } catch (err) {
    igRegras.textContent = `Não consegui carregar as respostas: ${err.message}`;
  }
}

// ---------- direct ----------

function igAtualizarRotuloDm() {
  igDmIaLabel.textContent = igDmIa.checked ? 'IA respondendo o direct' : 'IA desligada no direct';
}
igDmIa.addEventListener('change', async () => {
  igAtualizarRotuloDm();
  try {
    await igApi('/api/instagram/dm-ia', { method: 'POST', body: JSON.stringify({ ativa: igDmIa.checked }) });
    mostrarAviso(igDmIa.checked ? 'A IA passa a responder o direct' : 'IA desligada no direct');
  } catch (err) {
    igDmIa.checked = !igDmIa.checked;
    igAtualizarRotuloDm();
    mostrarAviso(err.message, 'erro');
  }
});

// volta do login do Instagram (?instagram=conectado|erro)
(function tratarRetornoInstagram() {
  const params = new URLSearchParams(window.location.search);
  const resultado = params.get('instagram');
  if (!resultado) return;
  const msg = params.get('msg');
  params.delete('instagram');
  params.delete('msg');
  window.history.replaceState({}, '', window.location.pathname + (params.toString() ? `?${params}` : ''));
  setTimeout(() => {
    if (resultado === 'conectado') mostrarAviso('Instagram conectado');
    else mostrarAviso(`Não consegui conectar o Instagram: ${msg || 'erro desconhecido'}`, 'erro');
    if (appPassword) mudarAba('instagram');
  }, 600);
})();

// ---------- Alerta de retorno (conversa do CRM) ----------
const crmConversaRetorno = document.getElementById('crmConversaRetorno');
const crmRetornoBanner = document.getElementById('crmRetornoBanner');
const crmRetornoPainel = document.getElementById('crmRetornoPainel');
const crmRetornoQuando = document.getElementById('crmRetornoQuando');
const crmRetornoNota = document.getElementById('crmRetornoNota');
const crmRetornoSalvar = document.getElementById('crmRetornoSalvar');
const crmRetornoRemover = document.getElementById('crmRetornoRemover');
const crmRetornoFechar = document.getElementById('crmRetornoFechar');
const crmRetornoErro = document.getElementById('crmRetornoErro');

function crmFormatarRetorno(iso) {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function crmParaInputLocal(data) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}T${pad(data.getHours())}:${pad(data.getMinutes())}`;
}

function crmMarcarLido(id) {
  fetch(`/api/crm/contatos/${id}/lido`, { method: 'POST', headers: { 'x-app-password': appPassword } })
    .then(() => atualizarSino())
    .catch(() => {});
}

function crmAtualizarRetorno() {
  const c = crmContatoAberto;
  crmConversaRetorno.textContent = c?.retorno_em ? 'Alerta de retorno ✓' : 'Alerta de retorno';
  crmConversaRetorno.classList.toggle('crm-btn-ativo', !!c?.retorno_em);
  if (!c?.retorno_em) { crmRetornoBanner.hidden = true; return; }
  const quando = crmFormatarRetorno(c.retorno_em);
  const nota = c.retorno_nota ? ` - ${c.retorno_nota}` : '';
  const ia = c.retorno_origem === 'ia' ? ' (combinado pela IA)' : '';
  const retomou = c.retorno_disparado_em ? ' · a IA já retomou o contato' : '';
  crmRetornoBanner.textContent = c.retorno_hoje
    ? `⏰ HOJE é o dia do retorno (${quando})${nota}${ia}${retomou}`
    : `⏰ Retorno agendado para ${quando}${nota}${ia}`;
  crmRetornoBanner.classList.toggle('hoje', !!c.retorno_hoje);
  crmRetornoBanner.hidden = false;
}

crmConversaRetorno.addEventListener('click', () => {
  if (!crmContatoAberto) return;
  crmRetornoErro.hidden = true;
  if (!crmRetornoPainel.hidden) { crmRetornoPainel.hidden = true; return; }
  if (crmContatoAberto.retorno_em) {
    crmRetornoQuando.value = crmParaInputLocal(new Date(crmContatoAberto.retorno_em));
    crmRetornoNota.value = crmContatoAberto.retorno_nota || '';
  } else {
    const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000);
    amanha.setHours(9, 0, 0, 0);
    crmRetornoQuando.value = crmParaInputLocal(amanha);
    crmRetornoNota.value = '';
  }
  crmRetornoRemover.hidden = !crmContatoAberto.retorno_em;
  crmRetornoPainel.hidden = false;
});
crmRetornoFechar.addEventListener('click', () => { crmRetornoPainel.hidden = true; });

crmRetornoSalvar.addEventListener('click', async () => {
  if (!crmContatoAberto) return;
  crmRetornoErro.hidden = true;
  if (!crmRetornoQuando.value) {
    crmRetornoErro.textContent = 'Escolha a data e a hora do retorno.';
    crmRetornoErro.hidden = false;
    return;
  }
  crmRetornoSalvar.disabled = true;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/retorno`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ quando: new Date(crmRetornoQuando.value).toISOString(), nota: crmRetornoNota.value.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmRetornoPainel.hidden = true;
    marcarSalvo(crmRetornoSalvar, 'Alerta de retorno salvo');
    await carregarCrm();
    atualizarSino();
  } catch (err) {
    crmRetornoErro.textContent = err.message;
    crmRetornoErro.hidden = false;
  } finally {
    crmRetornoSalvar.disabled = false;
  }
});

crmRetornoRemover.addEventListener('click', async () => {
  if (!crmContatoAberto) return;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/retorno`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
    if (!res.ok) throw new Error((await res.json()).erro || 'erro desconhecido');
    crmContatoAberto.retorno_em = null;
    crmRetornoPainel.hidden = true;
    await carregarCrm();
    atualizarSino();
  } catch (err) {
    crmRetornoErro.textContent = err.message;
    crmRetornoErro.hidden = false;
  }
});

// ---------- Sino de notificacoes (barra do topo) ----------
const sinoBtn = document.getElementById('sinoBtn');
const sinoBadge = document.getElementById('sinoBadge');
const sinoPainel = document.getElementById('sinoPainel');
const sinoLista = document.getElementById('sinoLista');
const sinoTotal = document.getElementById('sinoTotal');
let sinoIniciado = false;
const URL_RECARGA_ANTHROPIC = 'https://platform.claude.com/settings/billing'; // Console da Anthropic: Plans & Billing

// "Hoje 14:32", "Ontem 09:10" ou "12/12 18:40" - a data em que o aviso chegou (fuso de Maceio)
function sinoFormatarChegada(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dia = (x) => x.toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
  const hora = d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false });
  const hoje = new Date();
  if (dia(d) === dia(hoje)) return `Hoje ${hora}`;
  if (dia(d) === dia(new Date(hoje.getTime() - 24 * 60 * 60 * 1000))) return `Ontem ${hora}`;
  return `${d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' })} ${hora}`;
}

async function sinoChamar(metodo, caminho, corpo) {
  try {
    await fetch(caminho, { method: metodo, headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: corpo ? JSON.stringify(corpo) : undefined });
  } catch { /* sem rede: o proximo ciclo mostra o estado real */ }
}

function sinoExecutarAcao(item) {
  if (item.acao?.tipo === 'contato') sinoAbrirContato(item.acao.id);
  if (item.acao?.tipo === 'link' && /^\/[a-z0-9-]+\.html$/.test(item.acao.url || '')) window.open(item.acao.url, '_blank');
}

function sinoCriarBotao(rotulo, titulo, aoClicar) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sino-acao';
  b.textContent = rotulo;
  b.title = titulo;
  b.setAttribute('aria-label', titulo);
  b.addEventListener('click', (ev) => { ev.stopPropagation(); aoClicar(); });
  return b;
}

function sinoCriarItem(item) {
  const el = document.createElement('div');
  el.className = `sino-item ${item.gravidade === 'grave' ? 'vermelho' : item.gravidade === 'importante' ? 'laranja' : ''} ${item.lida ? 'lida' : 'nao-lida'}`;
  const corpo = document.createElement('div');
  corpo.className = 'sino-item-corpo';
  const titulo = document.createElement('strong');
  titulo.textContent = item.titulo;
  corpo.appendChild(titulo);
  if (item.detalhe) {
    const small = document.createElement('small');
    small.textContent = item.detalhe;
    corpo.appendChild(small);
  }
  const data = document.createElement('span');
  data.className = 'sino-data';
  data.textContent = `🕒 Chegou: ${sinoFormatarChegada(item.criado_em)}`;
  corpo.appendChild(data);
  if (item.acao?.tipo === 'recarregar') {
    const a = document.createElement('a');
    a.className = 'sino-recarregar';
    a.href = URL_RECARGA_ANTHROPIC;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Recarregar créditos ↗';
    a.addEventListener('click', (ev) => ev.stopPropagation());
    corpo.appendChild(a);
  }
  el.appendChild(corpo);
  const acoes = document.createElement('div');
  acoes.className = 'sino-item-acoes';
  acoes.appendChild(sinoCriarBotao(item.lida ? '↺' : '✓', item.lida ? 'Marcar como não vista' : 'Marcar como vista', async () => {
    await sinoChamar('POST', `/api/notificacoes/${item.id}/vista`, { vista: !item.lida });
    atualizarSino();
  }));
  acoes.appendChild(sinoCriarBotao('🗑', 'Apagar notificação', async () => {
    await sinoChamar('DELETE', `/api/notificacoes/${item.id}`);
    atualizarSino();
  }));
  el.appendChild(acoes);
  // clicar no aviso: marca como visto e abre o que ele pede (conversa, etc.)
  el.addEventListener('click', async () => {
    if (!item.lida) await sinoChamar('POST', `/api/notificacoes/${item.id}/vista`, { vista: true });
    sinoExecutarAcao(item);
    atualizarSino();
  });
  return el;
}

// ---------- Telinha de alerta (avisos GRAVES e IMPORTANTES ainda nao vistos) ----------
const alertaModal = document.getElementById('alertaModal');
const alertaFila = [];
let alertaAtual = null;

function alertaMostrarProximo() {
  if (alertaAtual || !alertaFila.length || !alertaModal) return;
  alertaAtual = alertaFila.shift();
  const grave = alertaAtual.gravidade === 'grave';
  alertaModal.classList.toggle('grave', grave);
  document.getElementById('alertaNivel').textContent = grave ? '🚨 ALERTA GRAVE' : '⚠️ AVISO IMPORTANTE';
  document.getElementById('alertaTitulo').textContent = alertaAtual.titulo.replace(/^⚠️\s*/, '');
  document.getElementById('alertaMensagem').textContent = alertaAtual.detalhe || '';
  document.getElementById('alertaChegada').textContent = `🕒 Chegou: ${sinoFormatarChegada(alertaAtual.criado_em)}`;
  const recarregar = document.getElementById('alertaRecarregar');
  recarregar.hidden = alertaAtual.acao?.tipo !== 'recarregar';
  recarregar.href = URL_RECARGA_ANTHROPIC;
  alertaModal.hidden = false;
  document.getElementById('alertaEntendi').focus();
}

async function alertaFechar(acao) {
  const item = alertaAtual;
  if (!item) return;
  alertaModal.hidden = true;
  alertaAtual = null;
  if (acao === 'entendi') await sinoChamar('POST', `/api/notificacoes/${item.id}/vista`, { vista: true });
  else if (acao === 'apagar') await sinoChamar('DELETE', `/api/notificacoes/${item.id}`);
  else await sinoChamar('POST', `/api/notificacoes/${item.id}/avisada`); // "depois": nao abre de novo sozinho, segue no sino
  atualizarSino();
  alertaMostrarProximo();
}
if (alertaModal) {
  document.getElementById('alertaEntendi').addEventListener('click', () => alertaFechar('entendi'));
  document.getElementById('alertaApagar').addEventListener('click', () => alertaFechar('apagar'));
  document.getElementById('alertaDepois').addEventListener('click', () => alertaFechar('depois'));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && alertaAtual) alertaFechar('depois'); });
}

function sinoEnfileirarAlertas(itens) {
  for (const i of itens) {
    if (i.gravidade === 'normal' || i.lida || i.avisada) continue;
    if (alertaAtual?.id === i.id || alertaFila.some((x) => x.id === i.id)) continue;
    alertaFila.push(i);
  }
  alertaMostrarProximo();
}

async function sinoAbrirContato(id) {
  sinoPainel.hidden = true;
  const emConversas = !tabBtnConversas.hidden;
  mudarAba(emConversas ? 'conversas' : 'crm');
  try {
    const res = await fetch('/api/crm/contatos', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    const contato = (data.contatos || []).find((c) => c.id === id);
    if (contato) (emConversas ? abrirConversa : abrirConversaCrm)(contato);
  } catch { /* o board ja carrega sozinho ao entrar na aba */ }
}

async function atualizarSino() {
  if (appWindow.hidden) return;
  try {
    const res = await fetch('/api/notificacoes', { headers: { 'x-app-password': appPassword } });
    if (!res.ok) return;
    const d = await res.json();
    const itens = d.itens || [];
    const naoVistas = itens.filter((i) => !i.lida).length;
    sinoBadge.hidden = !naoVistas;
    sinoBadge.textContent = naoVistas > 9 ? '9+' : String(naoVistas);
    if (tabConversas.hidden) atualizarBadgeConversas(d.naoLidas?.length || 0);
    sinoTotal.textContent = itens.length ? `${naoVistas} não vista(s)` : '';
    const barra = document.getElementById('sinoBarra');
    if (barra) barra.hidden = !itens.length;
    sinoLista.textContent = '';
    if (!itens.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Tudo em dia - nenhuma notificação.';
      sinoLista.appendChild(vazio);
      return;
    }
    for (const item of itens) sinoLista.appendChild(sinoCriarItem(item));
    sinoEnfileirarAlertas(itens);
  } catch { /* sem rede / sessao expirada - tenta de novo no proximo ciclo */ }
}

document.getElementById('sinoTodasVistas')?.addEventListener('click', async () => { await sinoChamar('POST', '/api/notificacoes/vistas'); atualizarSino(); });
document.getElementById('sinoApagarVistas')?.addEventListener('click', async () => { await sinoChamar('POST', '/api/notificacoes/apagar-vistas'); atualizarSino(); });

sinoBtn.addEventListener('click', (ev) => {
  ev.stopPropagation();
  sinoPainel.hidden = !sinoPainel.hidden;
  if (!sinoPainel.hidden) atualizarSino();
});
document.addEventListener('click', (ev) => {
  if (!sinoPainel.hidden && !document.getElementById('sinoWrap').contains(ev.target)) sinoPainel.hidden = true;
});

// ---------- Indicador de saldo da IA (so o dono; estimativa - ver src/saldoIA.js) ----------
const saldoWrap = document.getElementById('saldoWrap');
const saldoChip = document.getElementById('saldoChip');
const saldoChipTexto = document.getElementById('saldoChipTexto');
const saldoPainel = document.getElementById('saldoPainel');
const saldoValor = document.getElementById('saldoValor');
const saldoDetalhe = document.getElementById('saldoDetalhe');
const saldoNivel = document.getElementById('saldoNivel');
const saldoInput = document.getElementById('saldoInput');
const saldoLimite = document.getElementById('saldoLimite');
const saldoSalvar = document.getElementById('saldoSalvar');
const saldoMsg = document.getElementById('saldoMsg');
const saldoUso = document.getElementById('saldoUso');
const saldoMovValor = document.getElementById('saldoMovValor');
const saldoMovDesc = document.getElementById('saldoMovDesc');
const saldoRecarga = document.getElementById('saldoRecarga');
const saldoGastoExterno = document.getElementById('saldoGastoExterno');
const saldoHistorico = document.getElementById('saldoHistorico');
let saldoIniciado = false;

const usd = (v) => `US$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const NIVEL_TEXTO = { ok: 'Saldo ok', atencao: 'Atenção', baixo: 'Saldo baixo', zerado: 'ZERADO', 'sem-config': 'Não informado' };

// atalho de um clique para a recarga, ao lado do botao: aparece quando o saldo esta baixo ou zerado
const saldoRecargaRapida = document.createElement('a');
saldoRecargaRapida.className = 'saldo-recarga-rapida';
saldoRecargaRapida.href = 'https://platform.claude.com/settings/billing';
saldoRecargaRapida.target = '_blank';
saldoRecargaRapida.rel = 'noopener noreferrer';
saldoRecargaRapida.textContent = 'Recarregar';
saldoRecargaRapida.hidden = true;
saldoChip.after(saldoRecargaRapida);

function renderSaldo(d) {
  saldoRecargaRapida.hidden = !(d.nivel === 'baixo' || d.nivel === 'zerado');
  saldoChip.className = `saldo-chip ${d.nivel}`;
  saldoPainel.classList.toggle('critico', d.nivel === 'baixo' || d.nivel === 'zerado');
  saldoNivel.textContent = NIVEL_TEXTO[d.nivel] || '';
  if (!d.configurado) {
    saldoChipTexto.textContent = 'Saldo IA';
    saldoValor.textContent = '--';
    saldoDetalhe.textContent = 'Informe abaixo quanto você tem na Anthropic para o app acompanhar o consumo e avisar antes de acabar.';
  } else {
    saldoChipTexto.textContent = d.nivel === 'zerado' ? 'IA sem saldo - recarregar' : `IA ${usd(d.saldoUsd)}`;
    saldoValor.textContent = `~${usd(d.saldoUsd)}`;
    const partes = [`Gasto hoje: ${usd(d.gastoHojeUsd)}`, `média ${usd(d.mediaDiariaUsd)}/dia (7 dias)`];
    if (d.diasRestantes !== null) partes.push(`dá para ~${d.diasRestantes < 1 ? 'menos de 1 dia' : `${Math.floor(d.diasRestantes)} dia(s)`} neste ritmo${d.previsao?.esgotaEm ? ` (acaba por ${new Date(d.previsao.esgotaEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })})` : ''}`);
    saldoDetalhe.textContent = partes.join(' · ');
  }
  // cache + quem mais consome (7 dias) - mostra se a economia por prompt caching esta funcionando
  saldoUso.textContent = '';
  const linha = (rotulo, valor) => {
    const l = document.createElement('div');
    l.className = 'linha';
    const a = document.createElement('span');
    a.textContent = rotulo;
    const b = document.createElement('strong');
    b.textContent = valor;
    l.append(a, b);
    saldoUso.appendChild(l);
  };
  if (d.previsao) {
    linha('Gasto no mês até agora', usd(d.previsao.gastoMesUsd));
    linha('Previsão de fechamento do mês (ritmo de 7 dias)', usd(d.previsao.projecaoMesUsd));
    if (d.previsao.faltaParaFimDoMesUsd > 0) linha('Precisa recarregar até o fim do mês', usd(d.previsao.faltaParaFimDoMesUsd));
  }
  if (d.buscasWeb7dias > 0) linha(`Buscas na web (7 dias): ${d.buscasWeb7dias}`, usd(d.custoBuscasWeb7diasUsd));
  if (d.cachePct !== null && d.cachePct !== undefined) linha('Entrada vinda do cache (7 dias)', `${d.cachePct}%`);
  // diferenca entre o que o app achava e o que o Console mostrava na ultima conferencia
  if (d.ultimaConferencia) {
    const c = d.ultimaConferencia;
    linha(`Última conferência (${new Date(c.em).toLocaleDateString('pt-BR')}): app achava ${usd(c.estimadoUsd)}, real ${usd(c.realUsd)}`, c.diferencaUsd > 0 ? `−${usd(c.diferencaUsd)} fora do app` : 'sem diferença');
  }
  if (d.foraDoApp30diasUsd > 0) linha('Gasto fora do app (30 dias)', usd(d.foraDoApp30diasUsd));
  const NOMES_MODULO = { 'auto-atendimento': 'Auto Atendimento', lumia: 'Lumia', 'follow-up': 'Follow Up', aniversariantes: 'Aniversariantes', indicacoes: 'Indicações', 'follow-up-inteligente': 'Follow Up Inteligente', externo: 'Gasto externo', 'gerador-relatorios': 'Gerador de Relatórios', gestao: 'Gestão Geral' };
  for (const r of d.porCliente || []) linha(`${r.nome} · ${NOMES_MODULO[r.modulo] || r.modulo || 'outros'}`, usd(r.custoUsd));
  saldoHistorico.textContent = '';
  const ROTULO_AJUSTE = { conferencia: 'Conferência', recarga: 'Recarga', gasto_externo: 'Gasto externo' };
  for (const a of d.ajustes || []) {
    const l = document.createElement('div');
    l.className = 'linha';
    const x = document.createElement('span');
    x.textContent = `${new Date(a.em).toLocaleDateString('pt-BR')} · ${ROTULO_AJUSTE[a.tipo] || a.tipo}${a.descricao && a.tipo === 'gasto_externo' ? ` (${a.descricao})` : ''}`;
    const y = document.createElement('strong');
    y.textContent = a.tipo === 'recarga' ? `+${usd(a.valorUsd)}` : a.tipo === 'gasto_externo' ? `−${usd(a.valorUsd)}` : (a.valorUsd > 0 ? `−${usd(a.valorUsd)}` : `+${usd(-a.valorUsd)}`);
    l.append(x, y);
    saldoHistorico.appendChild(l);
  }
  if (document.activeElement !== saldoLimite) saldoLimite.value = String(d.limiteAlertaUsd).replace('.', ',');
}

async function atualizarSaldo() {
  if (appWindow.hidden || !verSaldoIa) { saldoWrap.hidden = true; return; }
  try {
    const res = await fetch('/api/saldo-ia', { headers: { 'x-app-password': appPassword } });
    if (!res.ok) return;
    saldoWrap.hidden = false;
    renderSaldo(await res.json());
  } catch { /* tenta de novo no proximo ciclo */ }
}

saldoChip.addEventListener('click', (ev) => {
  ev.stopPropagation();
  saldoPainel.hidden = !saldoPainel.hidden;
  if (!saldoPainel.hidden) { saldoMsg.textContent = ''; atualizarSaldo(); }
});
saldoPainel.addEventListener('click', (ev) => ev.stopPropagation());
document.addEventListener('click', () => { saldoPainel.hidden = true; });
saldoSalvar.addEventListener('click', async () => {
  saldoMsg.textContent = 'Salvando...';
  try {
    const res = await fetch('/api/saldo-ia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ saldoUsd: saldoInput.value.trim(), limiteAlertaUsd: saldoLimite.value.trim() }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro ao salvar');
    saldoInput.value = '';
    renderSaldo(d);
    saldoMsg.textContent = 'Salvo.';
    marcarSalvo(saldoSalvar, 'Saldo da IA atualizado');
    atualizarSino();
  } catch (err) {
    saldoMsg.textContent = err.message;
  }
});

async function registrarMovimentoSaldo(rota, corpo, botao, aviso) {
  saldoMsg.textContent = 'Salvando...';
  botao.disabled = true;
  try {
    const res = await fetch(`/api/saldo-ia/${rota}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify(corpo),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro ao salvar');
    saldoMovValor.value = '';
    saldoMovDesc.value = '';
    renderSaldo(d);
    saldoMsg.textContent = 'Salvo.';
    marcarSalvo(botao, aviso);
    atualizarSino();
  } catch (err) {
    saldoMsg.textContent = err.message;
  } finally {
    botao.disabled = false;
  }
}
saldoRecarga.addEventListener('click', () => registrarMovimentoSaldo('recarga', { valorUsd: saldoMovValor.value.trim() }, saldoRecarga, 'Recarga registrada'));
saldoGastoExterno.addEventListener('click', () => registrarMovimentoSaldo('gasto-externo', { valorUsd: saldoMovValor.value.trim(), descricao: saldoMovDesc.value.trim() }, saldoGastoExterno, 'Gasto externo registrado'));

// ---------- Saldo dos videos (API do Google - estimativa, ver src/saldoVideos.js) ----------
const vidWrap = document.getElementById('vidWrap');
const vidChip = document.getElementById('vidChip');
const vidChipTexto = document.getElementById('vidChipTexto');
const vidPainel = document.getElementById('vidPainel');
const vidMsg = document.getElementById('vidMsg');
const vidInput = document.getElementById('vidInput');
const vidLimite = document.getElementById('vidLimite');
const vidRecargaValor = document.getElementById('vidRecargaValor');
let vidIniciado = false;

function vidLinha(alvo, rotulo, valor) {
  const l = document.createElement('div');
  l.className = 'linha';
  const a = document.createElement('span');
  a.textContent = rotulo;
  const b = document.createElement('strong');
  b.textContent = valor;
  l.append(a, b);
  alvo.appendChild(l);
}

const brlFmt = (v) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function renderVideos(d) {
  vidChip.className = `saldo-chip ${d.nivel}`;
  vidPainel.classList.toggle('critico', d.nivel === 'baixo' || d.nivel === 'zerado');
  document.getElementById('vidNivel').textContent = NIVEL_TEXTO[d.nivel] || '';
  const detalhe = document.getElementById('vidDetalhe');
  if (!d.configurado) {
    vidChipTexto.textContent = 'Google';
    document.getElementById('vidValor').textContent = '--';
    detalhe.textContent = 'Informe abaixo o saldo de crédito que aparece em Faturamento no Google AI Studio. O app desconta cada geração (vídeo, voz, imagem) e avisa antes de acabar.';
  } else {
    vidChipTexto.textContent = d.nivel === 'zerado' ? 'Google sem saldo' : `Google ${brlFmt(d.saldoBrl)}`;
    document.getElementById('vidValor').textContent = `~${brlFmt(d.saldoBrl)}`;
    const partes = [`Gasto hoje: ${brlFmt(d.gastoHojeBrl)}`, `no mês: ${brlFmt(d.gastoMesBrl)} (${d.geracoesMes} uso(s))`];
    if (d.diasRestantes !== null) partes.push(`dá para ~${d.diasRestantes < 1 ? 'menos de 1 dia' : `${Math.floor(d.diasRestantes)} dia(s)`} neste ritmo${d.previsao?.esgotaEm ? ` (acaba por ${new Date(d.previsao.esgotaEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })})` : ''}`);
    detalhe.textContent = partes.join(' · ');
  }
  const uso = document.getElementById('vidUso');
  uso.textContent = '';
  vidLinha(uso, 'Dólar usado (automático) × ajuste', `R$ ${Number(d.cotacao).toFixed(4).replace('.', ',')} × ${String(d.fatorBrl).replace('.', ',')}`);
  if (d.ultimaConferencia) vidLinha(uso, `Última conferência (${new Date(d.ultimaConferencia.em).toLocaleDateString('pt-BR')}): app achava ${brlFmt(d.ultimaConferencia.estimadoBrl)}, real ${brlFmt(d.ultimaConferencia.realBrl)}`, d.ultimaConferencia.diferencaBrl > 0 ? `−${brlFmt(d.ultimaConferencia.diferencaBrl)} fora do app` : 'sem diferença');
  for (const r of d.porProjeto || []) vidLinha(uso, `${r.projeto} · ${r.geracoes} uso(s)`, brlFmt(r.custoBrl));
  const hist = document.getElementById('vidHistorico');
  hist.textContent = '';
  const ROT = { conferencia: 'Conferência', recarga: 'Recarga' };
  for (const a of d.ajustes || []) {
    const v = a.valorBrl === null ? 0 : a.valorBrl;
    const valor = a.tipo === 'recarga' ? `+${brlFmt(v)}` : (v > 0 ? `−${brlFmt(v)}` : `+${brlFmt(-v)}`);
    vidLinha(hist, `${new Date(a.em).toLocaleDateString('pt-BR')} · ${ROT[a.tipo] || a.tipo}`, valor);
  }
  const vidVeo = document.getElementById('vidVeo');
  if (document.activeElement !== vidVeo) vidVeo.value = d.veoUsdSegundo === null || d.veoUsdSegundo === undefined ? '' : String(d.veoUsdSegundo).replace('.', ',');
  const vidFator = document.getElementById('vidFator');
  if (document.activeElement !== vidFator) vidFator.value = String(d.fatorBrl).replace('.', ',');
  if (document.activeElement !== vidLimite) vidLimite.value = String(d.limiteAlertaBrl).replace('.', ',');
}

async function atualizarVideos() {
  if (appWindow.hidden || !verSaldoIa) { vidWrap.hidden = true; return; }
  try {
    const res = await fetch('/api/saldo-videos', { headers: { 'x-app-password': appPassword } });
    if (!res.ok) return;
    const d = await res.json();
    if (d.configurado === false && d.nivel === undefined) return;
    vidWrap.hidden = false;
    renderVideos(d);
  } catch { /* tenta de novo no proximo ciclo */ }
}

async function enviarVideos(rota, corpo, botao, aviso) {
  vidMsg.textContent = 'Salvando...';
  botao.disabled = true;
  try {
    const res = await fetch(`/api/saldo-videos${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify(corpo) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro ao salvar');
    vidInput.value = '';
    vidRecargaValor.value = '';
    renderVideos(d);
    vidMsg.textContent = 'Salvo.';
    marcarSalvo(botao, aviso);
  } catch (err) {
    vidMsg.textContent = err.message;
  } finally {
    botao.disabled = false;
  }
}

vidChip.addEventListener('click', (ev) => {
  ev.stopPropagation();
  vidPainel.hidden = !vidPainel.hidden;
  if (!vidPainel.hidden) { vidMsg.textContent = ''; atualizarVideos(); }
});
vidPainel.addEventListener('click', (ev) => ev.stopPropagation());
document.addEventListener('click', () => { vidPainel.hidden = true; });
document.getElementById('vidSalvar').addEventListener('click', (ev) => enviarVideos('', { saldoBrl: vidInput.value.trim(), limiteAlertaBrl: vidLimite.value.trim(), veoUsdSegundo: document.getElementById('vidVeo').value.trim(), fatorBrl: document.getElementById('vidFator').value.trim() }, ev.currentTarget, 'Saldo dos vídeos atualizado'));
document.getElementById('vidRecarga').addEventListener('click', (ev) => enviarVideos('/recarga', { valorBrl: vidRecargaValor.value.trim() }, ev.currentTarget, 'Recarga registrada'));
document.getElementById('vidToken').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/saldo-videos/token-uso', { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    vidMsg.textContent = `Token (envie no cabeçalho x-uso-token para POST /api/saldo-videos/uso): ${d.token}`;
  } catch (err) { vidMsg.textContent = err.message; }
});

function iniciarSino() {
  const blogChip = document.getElementById('blogChip');
  blogChip.hidden = !souSuperAdmin; // gestao do blog: so o administrador
  blogChip.onclick = () => window.open('/blog-admin.html', '_blank'); // aba nova herda a sessao desta
  atualizarSino();
  atualizarSaldo();
  atualizarVideos();
  if (!saldoIniciado) { saldoIniciado = true; setInterval(atualizarSaldo, 60000); }
  if (!vidIniciado) { vidIniciado = true; setInterval(atualizarVideos, 60000); }
  if (sinoIniciado) return;
  sinoIniciado = true;
  setInterval(atualizarSino, 30000);
}

crmConversaFechar.addEventListener('click', () => {
  crmConversa.hidden = true;
  crmContatoAberto = null;
  pararPollingConversaCrm();
});

crmConversaPausar.addEventListener('click', async () => {
  if (!crmContatoAberto) return;
  const novoPausado = !crmContatoAberto.auto_pausado;
  crmConversaPausar.disabled = true;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/auto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ pausado: novoPausado }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmContatoAberto.auto_pausado = novoPausado;
    crmAtualizarBotaoPausar();
    carregarCrm();
  } catch (err) {
    crmConversaErro.textContent = `Nao consegui atualizar: ${err.message}`;
    crmConversaErro.hidden = false;
  } finally {
    crmConversaPausar.disabled = false;
  }
});

crmConversaApagar.addEventListener('click', async () => {
  if (!crmContatoAberto) return;
  const nomeOuNumero = crmContatoAberto.nome || crmContatoAberto.numero;
  if (!confirm(`Apagar a conversa com ${nomeOuNumero}? Isso remove o card e todo o historico de mensagens do CRM - nao da pra desfazer.`)) return;
  crmConversaApagar.disabled = true;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}`, {
      method: 'DELETE',
      headers: { 'x-app-password': appPassword },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmConversa.hidden = true;
    crmContatoAberto = null;
    pararPollingConversaCrm();
    carregarCrm();
  } catch (err) {
    crmConversaErro.textContent = `Nao consegui apagar: ${err.message}`;
    crmConversaErro.hidden = false;
  } finally {
    crmConversaApagar.disabled = false;
  }
});

crmConversaOcultar.addEventListener('click', async () => {
  if (!crmContatoAberto) return;
  const novoOculto = !crmContatoAberto.oculto;
  crmConversaOcultar.disabled = true;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/ocultar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ oculto: novoOculto }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmContatoAberto.oculto = novoOculto;
    crmAtualizarBotaoOcultar();
    // ocultar tira da lista padrao do board - fecha a conversa junto pra nao ficar olhando
    // pra uma conversa que "sumiu" da lista de tras
    if (novoOculto) {
      crmConversa.hidden = true;
      crmContatoAberto = null;
      pararPollingConversaCrm();
    }
    carregarCrm();
  } catch (err) {
    crmConversaErro.textContent = `Nao consegui atualizar: ${err.message}`;
    crmConversaErro.hidden = false;
  } finally {
    crmConversaOcultar.disabled = false;
  }
});

// ---------- CRM: gerenciar conversas ocultas (protegido por uma segunda senha, separada da
// senha geral do app - pra um funcionario que usa o CRM no dia a dia nao conseguir ver as
// conversas que o dono marcou pra ignorar so por ter a senha normal do painel) ----------

// true/false conforme a ultima checagem de status - usado so pra escolher o texto certo do
// botao "Trocar/remover senha" x "Definir senha"; a senha em si nunca fica guardada aqui, o
// gate e sempre pedido de novo a cada vez que o modal abre
let crmOcultasSenhaConfiguradaAtual = false;

function crmOcultasMostrarSoLista() {
  crmOcultasSenhaGate.hidden = true;
  crmOcultasTrocarSenha.hidden = true;
  crmOcultasLista.hidden = false;
  crmOcultasRodape.hidden = false;
  crmOcultasTrocarSenhaBtn.textContent = crmOcultasSenhaConfiguradaAtual ? 'Trocar/remover senha' : 'Definir senha';
}

function crmOcultasMostrarGate(mensagemErro) {
  crmOcultasLista.hidden = true;
  crmOcultasRodape.hidden = true;
  crmOcultasTrocarSenha.hidden = true;
  crmOcultasSenhaGate.hidden = false;
  crmOcultasSenhaInput.value = '';
  crmOcultasSenhaErro.hidden = !mensagemErro;
  crmOcultasSenhaErro.textContent = mensagemErro || '';
  crmOcultasSenhaInput.focus();
}

function crmOcultasRenderizarLista(lista) {
  crmOcultasLista.textContent = '';
  if (!lista.length) {
    const vazio = document.createElement('p');
    vazio.className = 'agenda-vazia';
    vazio.textContent = 'Nenhuma conversa oculta.';
    crmOcultasLista.appendChild(vazio);
    return;
  }
  for (const contato of lista) {
    const item = document.createElement('div');
    item.className = 'auto-arquivo-item';
    const info = document.createElement('div');
    info.className = 'auto-arquivo-info';
    const nome = document.createElement('div');
    nome.className = 'auto-arquivo-nome';
    nome.textContent = contato.nome || contato.numero;
    info.appendChild(nome);
    item.appendChild(info);

    const reexibirBtn = document.createElement('button');
    reexibirBtn.type = 'button';
    reexibirBtn.className = 'agenda-evento-cancelar';
    reexibirBtn.textContent = '↩';
    reexibirBtn.title = 'Reexibir no funil';
    reexibirBtn.addEventListener('click', async () => {
      try {
        await fetch(`/api/crm/contatos/${contato.id}/ocultar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
          body: JSON.stringify({ oculto: false }),
        });
        crmOcultasCarregarLista();
        carregarCrm();
      } catch (err) {
        addBubble(`Erro reexibindo conversa: ${err.message}`, 'system');
      }
    });
    item.appendChild(reexibirBtn);

    crmOcultasLista.appendChild(item);
  }
}

// busca a lista ja passando a senha (vazia se ainda nao ha protecao configurada) - o backend
// e quem decide se aceita ou nao (verificarSenhaOcultas)
async function crmOcultasCarregarLista(senha = '') {
  crmOcultasLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  crmOcultasLista.appendChild(carregando);

  try {
    const res = await fetch(`/api/crm/contatos-ocultos?senha=${encodeURIComponent(senha)}`, {
      headers: { 'x-app-password': appPassword },
    });
    const data = await res.json();
    if (res.status === 401) { crmOcultasMostrarGate('Senha incorreta.'); return; }
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmOcultasMostrarSoLista();
    crmOcultasRenderizarLista(data.contatos || []);
  } catch (err) {
    crmOcultasMostrarSoLista();
    crmOcultasLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar: ${err.message}`;
    crmOcultasLista.appendChild(erro);
  }
}

crmVerOcultas.addEventListener('click', async () => {
  crmOcultasModal.hidden = false;
  try {
    const res = await fetch('/api/crm/ocultas/senha-status', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    crmOcultasSenhaConfiguradaAtual = !!data.configurada;
  } catch {
    crmOcultasSenhaConfiguradaAtual = false;
  }
  if (crmOcultasSenhaConfiguradaAtual) {
    crmOcultasMostrarGate();
  } else {
    crmOcultasCarregarLista('');
  }
});

crmOcultasFechar.addEventListener('click', () => { crmOcultasModal.hidden = true; });

crmOcultasSenhaEntrar.addEventListener('click', () => {
  const senha = crmOcultasSenhaInput.value;
  if (!senha) { crmOcultasSenhaErro.hidden = false; crmOcultasSenhaErro.textContent = 'Digite a senha.'; return; }
  crmOcultasCarregarLista(senha);
});
crmOcultasSenhaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') crmOcultasSenhaEntrar.click();
});

crmOcultasTrocarSenhaBtn.addEventListener('click', () => {
  crmOcultasLista.hidden = true;
  crmOcultasRodape.hidden = true;
  crmOcultasTrocarTexto.textContent = crmOcultasSenhaConfiguradaAtual
    ? 'Trocar ou remover a senha das conversas ocultas.'
    : 'Definir uma senha pra proteger as conversas ocultas.';
  crmOcultasSenhaAtualInput.hidden = !crmOcultasSenhaConfiguradaAtual;
  crmOcultasSenhaAtualInput.value = '';
  crmOcultasSenhaNovaInput.value = '';
  crmOcultasTrocarErro.hidden = true;
  crmOcultasTrocarSenha.hidden = false;
});

crmOcultasSenhaCancelar.addEventListener('click', () => {
  crmOcultasTrocarSenha.hidden = true;
  crmOcultasLista.hidden = false;
  crmOcultasRodape.hidden = false;
});

crmOcultasSenhaSalvar.addEventListener('click', async () => {
  const senhaAtual = crmOcultasSenhaAtualInput.value;
  const novaSenha = crmOcultasSenhaNovaInput.value;
  try {
    const res = await fetch('/api/crm/ocultas/senha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ senhaAtual, novaSenha }),
    });
    const data = await res.json();
    if (!res.ok) {
      crmOcultasTrocarErro.hidden = false;
      crmOcultasTrocarErro.textContent = data.erro || 'erro desconhecido';
      return;
    }
    crmOcultasSenhaConfiguradaAtual = !!novaSenha;
    crmOcultasCarregarLista(novaSenha);
  } catch (err) {
    crmOcultasTrocarErro.hidden = false;
    crmOcultasTrocarErro.textContent = err.message;
  }
});

crmConversaForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  crmConversaErro.hidden = true;
  const texto = crmConversaInput.value.trim();
  if (!texto || !crmContatoAberto) return;
  try {
    const res = await fetch('/api/crm/mensagens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ numero: crmContatoAberto.numero, instancia: crmContatoAberto.instancia, texto }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    crmConversaInput.value = '';
    carregarMensagensCrm();
  } catch (err) {
    crmConversaErro.textContent = err.message;
    crmConversaErro.hidden = false;
  }
});

// ---------- Auto Atendimento ----------
autoAtivo.addEventListener('change', () => {
  autoAtivoLabel.textContent = autoAtivo.checked ? 'Ativado' : 'Desativado';
});

// o toggle "Agendar direto no Clinicorp" so faz sentido com o Clinicorp ligado - fica escondido
// senao. Nao mexe no valor salvo (checked) so por esconder/mostrar, so na visibilidade.
function atualizarVisibilidadeAgendamentoDireto() {
  autoAgendamentoDiretoWrap.hidden = !autoAgendarClinicorp.checked;
}
autoAgendarClinicorp.addEventListener('change', atualizarVisibilidadeAgendamentoDireto);
autoHoraLimpar.addEventListener('click', () => {
  autoHoraInicio.value = '';
  autoHoraFim.value = '';
  marcarAlteracoesNaoSalvas();
});
autoAgendamentoDireto.addEventListener('change', () => {
  autoAgendamentoDiretoLabel.textContent = autoAgendamentoDireto.checked ? 'Agendar direto no Clinicorp' : 'So pre-agendar (atendente confirma depois)';
});

// o botao "Salvar Configurações" fica vermelho assim que qualquer campo da aba muda (avisa que
// tem alteracao pendente) e volta pro dourado (com um "pulso" rapido) so depois de salvar de
// verdade com sucesso - assim fica visivelmente claro quando ainda falta salvar
function marcarAlteracoesNaoSalvas() {
  marcarPendente(autoSalvar);
}
[autoAtivo, autoInstancia, autoPrompt, autoFrequenciaAudio, autoAudioSeReceberAudio, autoEsperaSegundos, autoHoraInicio, autoHoraFim, autoAgendarInterna, autoAgendarClinicorp, autoAgendamentoDireto, autoReiniciarValor, autoReiniciarUnidade]
  .forEach((el) => {
    // 'input' pega cada tecla digitada no prompt; 'change' cobre checkbox/select (que nem
    // sempre disparam 'input' de forma consistente entre navegadores)
    el.addEventListener('input', marcarAlteracoesNaoSalvas);
    el.addEventListener('change', marcarAlteracoesNaoSalvas);
  });

async function carregarConfigAutoAtendimento() {
  autoErro.hidden = true;
  try {
    const [resConfig, resInstancias] = await Promise.all([
      fetch('/api/auto-atendimento/config', { headers: { 'x-app-password': appPassword } }),
      fetch('/api/whatsapp/instancias', { headers: { 'x-app-password': appPassword } }),
    ]);
    const config = await resConfig.json();
    const dataInstancias = await resInstancias.json();
    if (!resConfig.ok) throw new Error(config.erro || 'erro desconhecido');

    autoInstancia.textContent = '';
    const vazio = document.createElement('option');
    vazio.value = '';
    vazio.textContent = '-- escolha um numero --';
    autoInstancia.appendChild(vazio);
    for (const inst of dataInstancias.instancias || []) {
      const opt = document.createElement('option');
      opt.value = inst.nome;
      opt.textContent = `${inst.nome} (${inst.numero || 'sem numero'})`;
      autoInstancia.appendChild(opt);
    }

    autoAtivo.checked = !!config.ativo;
    autoAtivoLabel.textContent = config.ativo ? 'Ativado' : 'Desativado';
    autoInstancia.value = config.instancia || '';
    autoPrompt.value = config.prompt || '';
    autoFrequenciaAudio.value = String(config.frequenciaAudio || 0);
    autoAudioSeReceberAudio.checked = !!config.audioSeReceberAudio;
    autoEsperaSegundos.value = config.respostaEsperaSegundos > 0 ? String(config.respostaEsperaSegundos) : '';
    autoHoraInicio.value = config.horaInicio || '';
    autoHoraFim.value = config.horaFim || '';
    autoAgendarInterna.checked = !!config.agendarAgendaInterna;
    autoAgendarClinicorp.checked = !!config.agendarClinicorp;
    autoAgendamentoDireto.checked = config.agendamentoDiretoClinicorp !== false;
    autoAgendamentoDiretoLabel.textContent = autoAgendamentoDireto.checked ? 'Agendar direto no Clinicorp' : 'So pre-agendar (atendente confirma depois)';
    atualizarVisibilidadeAgendamentoDireto();

    // horas guardadas no banco -> mostra na unidade mais legivel (dias quando da exato, senao horas)
    if (config.reiniciarAposHoras && config.reiniciarAposHoras > 0) {
      if (config.reiniciarAposHoras % 24 === 0) {
        autoReiniciarValor.value = String(config.reiniciarAposHoras / 24);
        autoReiniciarUnidade.value = 'dias';
      } else {
        autoReiniciarValor.value = String(config.reiniciarAposHoras);
        autoReiniciarUnidade.value = 'horas';
      }
    } else {
      autoReiniciarValor.value = '';
      autoReiniciarUnidade.value = 'horas';
    }

    // acabou de carregar do servidor - nao tem nada "nao salvo" ainda
    limparPendente(autoSalvar);
  } catch (err) {
    autoErro.textContent = `Nao consegui carregar a configuracao: ${err.message}`;
    autoErro.hidden = false;
  }
  carregarArquivosAutoAtendimento();
  carregarAvisosLeads();
}

// ---- avisos de lead no WhatsApp do dono: cada interruptor grava na hora (POST /api/avisos-leads) ----
const AVISOS_CAMPOS = { avisoAtivo: 'ativo', avisoNovoLead: 'novoLead', avisoQuerAgendar: 'querAgendar', avisoAgendamento: 'agendamento', avisoInteresse: 'interesse' };
function pintarAvisosLeads(c) {
  for (const [id, campo] of Object.entries(AVISOS_CAMPOS)) document.getElementById(id).checked = !!c[campo];
  document.getElementById('avisoAtivoLabel').textContent = c.ativo ? 'Avisos ligados' : 'Avisos desligados';
  document.getElementById('avisosLeadsTipos').style.opacity = c.ativo ? '1' : '.5';
}
async function carregarAvisosLeads() {
  const erro = document.getElementById('avisosLeadsErro'); if (!erro) return; erro.hidden = true;
  try {
    const r = await fetch('/api/avisos-leads', { headers: { 'x-app-password': appPassword } }); const c = await r.json();
    if (!r.ok) throw new Error(c.erro || 'erro desconhecido'); pintarAvisosLeads(c);
  } catch (err) { erro.textContent = `Nao consegui carregar os avisos: ${err.message}`; erro.hidden = false; }
}
for (const [id, campo] of Object.entries(AVISOS_CAMPOS)) {
  document.getElementById(id)?.addEventListener('change', async (ev) => {
    const erro = document.getElementById('avisosLeadsErro'); erro.hidden = true; const el = ev.target; el.disabled = true;
    try {
      const r = await fetch('/api/avisos-leads', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ [campo]: el.checked }) });
      const c = await r.json(); if (!r.ok) throw new Error(c.erro || 'erro desconhecido'); pintarAvisosLeads(c);
    } catch (err) { el.checked = !el.checked; erro.textContent = `Nao consegui salvar: ${err.message}`; erro.hidden = false; }
    finally { el.disabled = false; }
  });
}

// um unico botao "Salvar Configurações" grava TUDO da tela de uma vez (ativo/inativo, numero,
// prompt, cadencia de audio, destino do agendamento) - entra em vigor imediatamente na proxima
// mensagem, sem precisar de mais nada (a config e lida do banco a cada mensagem recebida)
autoSalvar.addEventListener('click', async () => {
  autoErro.hidden = true;
  const ativo = autoAtivo.checked;
  const instancia = autoInstancia.value;
  const prompt = autoPrompt.value.trim();
  const frequenciaAudio = Number(autoFrequenciaAudio.value) || 0;
  const audioSeReceberAudio = autoAudioSeReceberAudio.checked;
  const respostaEsperaSegundos = Number(autoEsperaSegundos.value) || 0;
  const horaInicio = autoHoraInicio.value;
  const horaFim = autoHoraFim.value;
  const agendarAgendaInterna = autoAgendarInterna.checked;
  const agendarClinicorp = autoAgendarClinicorp.checked;
  const agendamentoDiretoClinicorp = autoAgendamentoDireto.checked;
  const reiniciarValor = Number(autoReiniciarValor.value) || 0;
  const reiniciarAposHoras = reiniciarValor > 0 ? (autoReiniciarUnidade.value === 'dias' ? reiniciarValor * 24 : reiniciarValor) : null;
  if (ativo && (!instancia || !prompt)) {
    autoErro.textContent = 'Pra ativar, escolhe o numero e escreve o prompt de treinamento.';
    autoErro.hidden = false;
    return;
  }
  autoSalvar.disabled = true;
  try {
    const res = await fetch('/api/auto-atendimento/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ ativo, instancia, prompt, frequenciaAudio, audioSeReceberAudio, respostaEsperaSegundos, horaInicio, horaFim, agendarAgendaInterna, agendarClinicorp, agendamentoDiretoClinicorp, reiniciarAposHoras }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    // salvou de verdade - tira o vermelho, volta pro dourado com um "pulso" rapido pra ficar
    // visivel que salvou agora mesmo (nao so que "nao ha mudanca pendente")
    marcarSalvo(autoSalvar, 'Configurações do Auto Atendimento salvas e valendo');

    addBubble(`Configurações salvas e já valendo${ativo ? ` no numero "${instancia}"` : ' (desativado)'}.`, 'system');
  } catch (err) {
    autoErro.textContent = err.message;
    autoErro.hidden = false;
  } finally {
    autoSalvar.disabled = false;
  }
});

// botao "Resetar histórico de todas as conversas" - apaga a memoria de TODOS os leads do tenant
// de uma vez so, pedindo confirmacao explicita antes ja que nao tem como desfazer
autoResetarHistorico.addEventListener('click', async () => {
  const ok = confirm('Isso apaga a memoria de conversa de TODOS os leads desse numero. A proxima mensagem de qualquer contato vai comecar do zero, como se nunca tivesse falado com ela antes. Nao da pra desfazer. Confirma?');
  if (!ok) return;
  autoResetarHistorico.disabled = true;
  try {
    const res = await fetch('/api/auto-atendimento/resetar-historico', {
      method: 'POST',
      headers: { 'x-app-password': appPassword },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    addBubble(`Histórico de conversas resetado (${data.apagadas || 0} conversa(s) apagada(s)). Todo lead vai comecar do zero na proxima mensagem.`, 'system');
  } catch (err) {
    autoErro.textContent = err.message;
    autoErro.hidden = false;
  } finally {
    autoResetarHistorico.disabled = false;
  }
});

// ---------- Auto Atendimento: arquivos de referencia ----------
let autoArquivoSelecionado = null;

autoArquivoEscolher.addEventListener('click', () => autoArquivoInput.click());
autoArquivoInput.addEventListener('change', () => {
  autoArquivoSelecionado = autoArquivoInput.files[0] || null;
  autoArquivoNome.textContent = autoArquivoSelecionado ? autoArquivoSelecionado.name : 'Nenhum arquivo escolhido';
});

function formatarTamanho(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function carregarArquivosAutoAtendimento() {
  autoArquivosLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  autoArquivosLista.appendChild(carregando);

  try {
    const res = await fetch('/api/auto-atendimento/arquivos', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    autoArquivosLista.textContent = '';
    const lista = data.arquivos || [];
    if (!lista.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum arquivo cadastrado ainda.';
      autoArquivosLista.appendChild(vazio);
      return;
    }

    for (const arq of lista) {
      const item = document.createElement('div');
      item.className = 'auto-arquivo-item';

      const info = document.createElement('div');
      info.className = 'auto-arquivo-info';
      const nome = document.createElement('div');
      nome.className = 'auto-arquivo-nome';
      nome.textContent = arq.nome_arquivo;
      const detalhe = document.createElement('div');
      detalhe.className = 'auto-arquivo-detalhe';
      detalhe.textContent = `${arq.descricao} · ${formatarTamanho(Number(arq.tamanho))}`;
      info.appendChild(nome);
      info.appendChild(detalhe);
      item.appendChild(info);

      const apagarBtn = document.createElement('button');
      apagarBtn.type = 'button';
      apagarBtn.className = 'agenda-evento-cancelar';
      apagarBtn.textContent = '✕';
      apagarBtn.title = 'Apagar arquivo';
      apagarBtn.addEventListener('click', async () => {
        if (!confirm(`Apagar "${arq.nome_arquivo}"?`)) return;
        try {
          await fetch(`/api/auto-atendimento/arquivos/${arq.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
          carregarArquivosAutoAtendimento();
        } catch (err) {
          addBubble(`Erro apagando arquivo: ${err.message}`, 'system');
        }
      });
      item.appendChild(apagarBtn);

      autoArquivosLista.appendChild(item);
    }
  } catch (err) {
    autoArquivosLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os arquivos: ${err.message}`;
    autoArquivosLista.appendChild(erro);
  }
}

autoArquivoEnviar.addEventListener('click', async () => {
  const descricao = autoArquivoDescricao.value.trim();
  if (!autoArquivoSelecionado) { addBubble('Escolhe um arquivo primeiro.', 'system'); return; }
  if (!descricao) { addBubble('Escreve pra que serve o arquivo antes de enviar.', 'system'); return; }

  autoArquivoEnviar.disabled = true;
  try {
    const base64 = await arquivoParaBase64(autoArquivoSelecionado);
    const res = await fetch('/api/auto-atendimento/arquivos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        nomeArquivo: autoArquivoSelecionado.name,
        descricao,
        mediaType: autoArquivoSelecionado.type || 'application/octet-stream',
        base64,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    autoArquivoSelecionado = null;
    autoArquivoInput.value = '';
    autoArquivoNome.textContent = 'Nenhum arquivo escolhido';
    autoArquivoDescricao.value = '';
    carregarArquivosAutoAtendimento();
  } catch (err) {
    addBubble(`Erro enviando arquivo: ${err.message}`, 'system');
  } finally {
    autoArquivoEnviar.disabled = false;
  }
});

// ---------- Follow Up (reengajamento automatico de leads parados, coluna "follow_up" do CRM) ----------

const fuAtivo = document.getElementById('fuAtivo');
const fuAtivoLabel = document.getElementById('fuAtivoLabel');
const fuPromptGeral = document.getElementById('fuPromptGeral');
const fuHoraInicio = document.getElementById('fuHoraInicio');
const fuHoraFim = document.getElementById('fuHoraFim');
const fuModoResgate = document.getElementById('fuModoResgate');
const fuModoResgateLabel = document.getElementById('fuModoResgateLabel');
const fuAvisoResgate = document.getElementById('fuAvisoResgate');
const fuPromptResgate = document.getElementById('fuPromptResgate');
const fuUsarRecomendadoGeral = document.getElementById('fuUsarRecomendadoGeral');
const fuUsarRecomendadoResgate = document.getElementById('fuUsarRecomendadoResgate');
let fuRecomendados = { promptGeral: '', promptResgate: '' };
const fuSalvar = document.getElementById('fuSalvar');
const fuErro = document.getElementById('fuErro');
const fuEtapasLista = document.getElementById('fuEtapasLista');

fuAtivo.addEventListener('change', () => {
  fuAtivoLabel.textContent = fuAtivo.checked ? 'Ativado' : 'Desativado';
});

// o resgate depende do Auto Atendimento: depois que o lead volta, e ele quem conversa e marca o horario na agenda
async function avisarResgateSemAutoAtendimento() {
  fuAvisoResgate.hidden = true;
  if (!fuModoResgate.checked) return;
  try {
    const res = await fetch('/api/auto-atendimento/config', { headers: { 'x-app-password': appPassword } });
    const cfg = await res.json();
    if (res.ok && !cfg.ativo) {
      fuAvisoResgate.textContent = 'Atenção: o Auto Atendimento está desativado. Sem ele, o lead resgatado volta para Em Atendimento mas ninguém responde automaticamente nem marca o horário. Ative o Auto Atendimento para o resgate funcionar por completo.';
      fuAvisoResgate.hidden = false;
    }
  } catch { /* sem aviso */ }
}
fuModoResgate.addEventListener('change', () => {
  fuModoResgateLabel.textContent = fuModoResgate.checked ? 'Ativado' : 'Desativado';
  avisarResgateSemAutoAtendimento();
});
function usarRecomendado(campo, texto, nome) {
  if (!texto) return;
  if (campo.value.trim() && campo.value.trim() !== texto.trim() && !confirm(`Substituir o ${nome} atual pelo texto recomendado?`)) return;
  campo.value = texto;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
}
fuUsarRecomendadoGeral.addEventListener('click', () => usarRecomendado(fuPromptGeral, fuRecomendados.promptGeral, 'script geral'));
fuUsarRecomendadoResgate.addEventListener('click', () => usarRecomendado(fuPromptResgate, fuRecomendados.promptResgate, 'texto de postura'));

async function carregarFollowUp() {
  fuErro.hidden = true;
  try {
    const res = await fetch('/api/follow-up/config', { headers: { 'x-app-password': appPassword } });
    const config = await res.json();
    if (!res.ok) throw new Error(config.erro || 'erro desconhecido');
    fuAtivo.checked = !!config.ativo;
    fuAtivoLabel.textContent = config.ativo ? 'Ativado' : 'Desativado';
    fuRecomendados = config.recomendados || fuRecomendados;
    fuPromptGeral.value = config.promptGeral || '';
    fuModoResgate.checked = !!config.modoResgate;
    fuModoResgateLabel.textContent = config.modoResgate ? 'Ativado' : 'Desativado';
    fuPromptResgate.value = config.promptResgate || fuRecomendados.promptResgate || ''; // vazio = mostra a recomendada (so vale depois de salvar)
    avisarResgateSemAutoAtendimento();
    fuHoraInicio.value = config.horaInicio || '08:00';
    fuHoraFim.value = config.horaFim || '20:00';
    fuReforcoAtivo.checked = config.reforcoAtivo !== false;
    fuHoraManha.value = config.horaManha || '09:00';
    fuHoraTarde.value = config.horaTarde || '14:00';
    limparPendente(fuSalvar);
  } catch (err) {
    fuErro.textContent = `Nao consegui carregar a configuracao: ${err.message}`;
    fuErro.hidden = false;
  }
  carregarEtapasFollowUp();
}

const fuReforcoAtivo = document.getElementById('fuReforcoAtivo');
const fuHoraManha = document.getElementById('fuHoraManha');
const fuHoraTarde = document.getElementById('fuHoraTarde');
rastrearAlteracoes(fuSalvar, [fuAtivo, fuPromptGeral, fuHoraInicio, fuHoraFim, fuModoResgate, fuPromptResgate, fuReforcoAtivo, fuHoraManha, fuHoraTarde]);
fuSalvar.addEventListener('click', async () => {
  fuErro.hidden = true;
  const ativo = fuAtivo.checked;
  const promptGeral = fuPromptGeral.value.trim();
  const horaInicio = fuHoraInicio.value;
  const horaFim = fuHoraFim.value;
  if (ativo && !promptGeral) {
    fuErro.textContent = 'Pra ativar, escreve o script geral de como a IA deve se comportar.';
    fuErro.hidden = false;
    return;
  }
  if (horaInicio && horaFim && horaInicio >= horaFim) {
    fuErro.textContent = 'O horario de inicio precisa ser antes do horario de fim.';
    fuErro.hidden = false;
    return;
  }
  fuSalvar.disabled = true;
  try {
    const res = await fetch('/api/follow-up/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ ativo, promptGeral, horaInicio, horaFim, modoResgate: fuModoResgate.checked, promptResgate: fuPromptResgate.value.trim(), reforcoAtivo: fuReforcoAtivo.checked, horaManha: fuHoraManha.value, horaTarde: fuHoraTarde.value }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    addBubble(`Configurações do Follow Up salvas${ativo ? '' : ' (desativado)'}.`, 'system');
    marcarSalvo(fuSalvar, 'Configurações do Follow Up salvas');
  } catch (err) {
    fuErro.textContent = err.message;
    fuErro.hidden = false;
  } finally {
    fuSalvar.disabled = false;
  }
});

async function carregarEtapasFollowUp() {
  fuEtapasLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  fuEtapasLista.appendChild(carregando);

  try {
    const res = await fetch('/api/follow-up/etapas', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    fuEtapasLista.textContent = '';
    for (const etapa of data.etapas || []) {
      fuEtapasLista.appendChild(criarCardEtapaFollowUp(etapa));
    }
  } catch (err) {
    fuEtapasLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar as tentativas: ${err.message}`;
    fuEtapasLista.appendChild(erro);
  }
}

function criarCardEtapaFollowUp(etapa) {
  const card = document.createElement('div');
  card.className = 'auto-aviso relatorio-config-card';

  const titulo = document.createElement('div');
  titulo.className = 'relatorio-config-titulo';
  titulo.textContent = `Tentativa ${etapa.ordem}`;
  card.appendChild(titulo);

  const toggleRow = document.createElement('div');
  toggleRow.className = 'auto-toggle-row';
  const switchLabel = document.createElement('label');
  switchLabel.className = 'auto-switch';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!etapa.ativo;
  const track = document.createElement('span');
  track.className = 'auto-switch-track';
  const thumb = document.createElement('span');
  thumb.className = 'auto-switch-thumb';
  track.appendChild(thumb);
  switchLabel.appendChild(checkbox);
  switchLabel.appendChild(track);
  toggleRow.appendChild(switchLabel);
  const statusLabel = document.createElement('span');
  statusLabel.textContent = etapa.ativo ? 'Ativado' : 'Desativado';
  toggleRow.appendChild(statusLabel);
  card.appendChild(toggleRow);
  checkbox.addEventListener('change', () => {
    statusLabel.textContent = checkbox.checked ? 'Ativado' : 'Desativado';
  });

  const rotuloDias = document.createElement('label');
  rotuloDias.className = 'auto-label';
  rotuloDias.textContent = etapa.ordem === 1 ? 'Tentativa 1: sai assim que o lead entra em Follow Up (a IA lê a conversa recente). O número abaixo só vale se você desativar esta e usar a próxima como primeira.' : 'Quantos dias depois de entrar em Follow Up';
  card.appendChild(rotuloDias);
  const inputDias = document.createElement('input');
  inputDias.type = 'number';
  inputDias.min = '1';
  inputDias.className = 'relatorio-config-select';
  inputDias.value = etapa.dias;
  card.appendChild(inputDias);

  const rotuloScript = document.createElement('label');
  rotuloScript.className = 'auto-label';
  rotuloScript.textContent = 'Script dessa tentativa (opcional - some ao script geral)';
  card.appendChild(rotuloScript);
  const textareaScript = document.createElement('textarea');
  textareaScript.placeholder = 'Ex: Pergunte se ainda tem interesse em agendar e ofereça mandar mais informações...';
  textareaScript.value = etapa.prompt || '';
  textareaScript.style.minHeight = '80px';
  card.appendChild(textareaScript);

  const erroCard = document.createElement('p');
  erroCard.className = 'agenda-erro';
  erroCard.hidden = true;
  card.appendChild(erroCard);

  const salvarBtn = document.createElement('button');
  salvarBtn.type = 'button';
  salvarBtn.textContent = 'Salvar tentativa';
  salvarBtn.addEventListener('click', async () => {
    erroCard.hidden = true;
    const dias = Number(inputDias.value);
    if (!dias || dias <= 0) {
      erroCard.textContent = 'Numero de dias precisa ser maior que zero.';
      erroCard.hidden = false;
      return;
    }
    salvarBtn.disabled = true;
    try {
      const res = await fetch(`/api/follow-up/etapas/${etapa.ordem}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ dias, ativo: checkbox.checked, prompt: textareaScript.value.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      salvarBtn.textContent = 'Salvo ✓';
      setTimeout(() => { salvarBtn.textContent = 'Salvar tentativa'; }, 1200);
    } catch (err) {
      erroCard.textContent = err.message;
      erroCard.hidden = false;
    } finally {
      salvarBtn.disabled = false;
    }
  });
  card.appendChild(salvarBtn);

  // ---------- anexos dessa tentativa (imagem/pdf/video mandados junto da mensagem) ----------
  const arquivosWrap = document.createElement('div');
  arquivosWrap.className = 'auto-arquivos-wrap';
  const arquivosHeader = document.createElement('div');
  arquivosHeader.className = 'auto-arquivos-header';
  arquivosHeader.textContent = 'Anexos dessa tentativa (imagem, PDF ou video)';
  arquivosWrap.appendChild(arquivosHeader);

  const uploadRow = document.createElement('div');
  uploadRow.className = 'auto-upload-row';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*,application/pdf,video/*';
  fileInput.hidden = true;
  const escolherBtn = document.createElement('button');
  escolherBtn.type = 'button';
  escolherBtn.textContent = 'Escolher arquivo';
  const nomeSpan = document.createElement('span');
  nomeSpan.textContent = 'Nenhum arquivo escolhido';
  escolherBtn.addEventListener('click', () => fileInput.click());
  let arquivoSelecionado = null;
  fileInput.addEventListener('change', () => {
    arquivoSelecionado = fileInput.files[0] || null;
    nomeSpan.textContent = arquivoSelecionado ? arquivoSelecionado.name : 'Nenhum arquivo escolhido';
  });
  uploadRow.appendChild(fileInput);
  uploadRow.appendChild(escolherBtn);
  uploadRow.appendChild(nomeSpan);
  arquivosWrap.appendChild(uploadRow);

  const enviarArquivoBtn = document.createElement('button');
  enviarArquivoBtn.type = 'button';
  enviarArquivoBtn.textContent = 'Enviar arquivo';
  arquivosWrap.appendChild(enviarArquivoBtn);

  const listaArquivos = document.createElement('div');
  listaArquivos.className = 'auto-arquivos-lista';
  arquivosWrap.appendChild(listaArquivos);
  card.appendChild(arquivosWrap);

  async function carregarArquivosDaEtapa() {
    listaArquivos.textContent = '';
    const carregando = document.createElement('p');
    carregando.className = 'agenda-vazia';
    carregando.textContent = 'Carregando...';
    listaArquivos.appendChild(carregando);
    try {
      const res = await fetch(`/api/follow-up/etapas/${etapa.ordem}/arquivos`, { headers: { 'x-app-password': appPassword } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      listaArquivos.textContent = '';
      const lista = data.arquivos || [];
      if (!lista.length) {
        const vazio = document.createElement('p');
        vazio.className = 'agenda-vazia';
        vazio.textContent = 'Nenhum anexo cadastrado ainda.';
        listaArquivos.appendChild(vazio);
        return;
      }
      for (const arq of lista) {
        const item = document.createElement('div');
        item.className = 'auto-arquivo-item';
        const info = document.createElement('div');
        info.className = 'auto-arquivo-info';
        const nome = document.createElement('div');
        nome.className = 'auto-arquivo-nome';
        nome.textContent = arq.nome_arquivo;
        const detalhe = document.createElement('div');
        detalhe.className = 'auto-arquivo-detalhe';
        detalhe.textContent = formatarTamanho(Number(arq.tamanho));
        info.appendChild(nome);
        info.appendChild(detalhe);
        item.appendChild(info);
        const apagarBtn = document.createElement('button');
        apagarBtn.type = 'button';
        apagarBtn.className = 'agenda-evento-cancelar';
        apagarBtn.textContent = '✕';
        apagarBtn.title = 'Apagar anexo';
        apagarBtn.addEventListener('click', async () => {
          if (!confirm(`Apagar "${arq.nome_arquivo}"?`)) return;
          try {
            await fetch(`/api/follow-up/etapas/${etapa.ordem}/arquivos/${arq.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
            carregarArquivosDaEtapa();
          } catch (err) {
            addBubble(`Erro apagando anexo: ${err.message}`, 'system');
          }
        });
        item.appendChild(apagarBtn);
        listaArquivos.appendChild(item);
      }
    } catch (err) {
      listaArquivos.textContent = '';
      const erro = document.createElement('p');
      erro.className = 'agenda-vazia';
      erro.textContent = `Nao consegui carregar os anexos: ${err.message}`;
      listaArquivos.appendChild(erro);
    }
  }

  enviarArquivoBtn.addEventListener('click', async () => {
    if (!arquivoSelecionado) { addBubble('Escolhe um arquivo primeiro.', 'system'); return; }
    enviarArquivoBtn.disabled = true;
    try {
      const base64 = await arquivoParaBase64(arquivoSelecionado);
      const res = await fetch(`/api/follow-up/etapas/${etapa.ordem}/arquivos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({
          nomeArquivo: arquivoSelecionado.name,
          mediaType: arquivoSelecionado.type || 'application/octet-stream',
          base64,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      arquivoSelecionado = null;
      fileInput.value = '';
      nomeSpan.textContent = 'Nenhum arquivo escolhido';
      carregarArquivosDaEtapa();
    } catch (err) {
      addBubble(`Erro enviando anexo: ${err.message}`, 'system');
    } finally {
      enviarArquivoBtn.disabled = false;
    }
  });

  carregarArquivosDaEtapa();

  return card;
}

// ---------- Relatorios programados ----------

const RELATORIO_FREQUENCIAS = [
  { valor: '6_horas', rotulo: 'A cada 6 horas' },
  { valor: '12_horas', rotulo: 'A cada 12 horas' },
  { valor: 'diario', rotulo: 'Diário' },
  { valor: 'semanal', rotulo: 'Semanal' },
  { valor: 'quinzenal', rotulo: 'Quinzenal' },
  { valor: 'mensal', rotulo: 'Mensal' },
  { valor: 'semestral', rotulo: 'Semestral' },
  { valor: 'anual', rotulo: 'Anual' },
];
// frequencias sem "hora do dia" fixa (o alerta de saldo baixo, por ex, roda relativo ao ultimo
// envio) - o campo de horario some da UI pra essas, ja que o backend ignora ele mesmo assim
const FREQUENCIAS_SUB_DIARIAS = new Set(['6_horas', '12_horas']);

async function carregarDestinatariosRelatorios() {
  relatorioDestinatariosLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  relatorioDestinatariosLista.appendChild(carregando);

  try {
    const res = await fetch('/api/relatorios/destinatarios', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    relatorioDestinatariosLista.textContent = '';
    const lista = data.destinatarios || [];
    if (!lista.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum numero cadastrado ainda - os relatorios nao tem pra onde ir.';
      relatorioDestinatariosLista.appendChild(vazio);
      return;
    }

    for (const dest of lista) {
      const item = document.createElement('div');
      item.className = 'auto-arquivo-item';

      const info = document.createElement('div');
      info.className = 'auto-arquivo-info';
      const nome = document.createElement('div');
      nome.className = 'auto-arquivo-nome';
      nome.textContent = dest.numero;
      info.appendChild(nome);
      item.appendChild(info);

      const apagarBtn = document.createElement('button');
      apagarBtn.type = 'button';
      apagarBtn.className = 'agenda-evento-cancelar';
      apagarBtn.textContent = '✕';
      apagarBtn.title = 'Remover numero';
      apagarBtn.addEventListener('click', async () => {
        if (!confirm(`Remover ${dest.numero} dos destinatarios de relatorio?`)) return;
        try {
          await fetch(`/api/relatorios/destinatarios/${dest.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
          carregarDestinatariosRelatorios();
        } catch (err) {
          addBubble(`Erro removendo numero: ${err.message}`, 'system');
        }
      });
      item.appendChild(apagarBtn);

      relatorioDestinatariosLista.appendChild(item);
    }
  } catch (err) {
    relatorioDestinatariosLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os destinatarios: ${err.message}`;
    relatorioDestinatariosLista.appendChild(erro);
  }
}

relatorioNumeroAdicionar.addEventListener('click', async () => {
  const numero = relatorioNumeroInput.value.trim();
  relatorioNumeroErro.hidden = true;
  if (!numero) return;
  try {
    const res = await fetch('/api/relatorios/destinatarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ numero }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    relatorioNumeroInput.value = '';
    carregarDestinatariosRelatorios();
  } catch (err) {
    relatorioNumeroErro.textContent = err.message;
    relatorioNumeroErro.hidden = false;
  }
});

function formatarUltimoEnvio(iso) {
  if (!iso) return 'Nunca enviado ainda';
  const data = new Date(iso);
  return `Ultimo envio: ${data.toLocaleDateString('pt-BR')} ${data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

async function carregarConfigsRelatorios() {
  relatorioConfigsLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  relatorioConfigsLista.appendChild(carregando);

  try {
    const [resConfigs, resInstancias] = await Promise.all([
      fetch('/api/relatorios/configs', { headers: { 'x-app-password': appPassword } }),
      fetch('/api/whatsapp/instancias', { headers: { 'x-app-password': appPassword } }),
    ]);
    const data = await resConfigs.json();
    if (!resConfigs.ok) throw new Error(data.erro || 'erro desconhecido');
    const dataInstancias = await resInstancias.json().catch(() => ({}));
    const instancias = resInstancias.ok ? (dataInstancias.instancias || []) : [];

    relatorioConfigsLista.textContent = '';
    for (const cfg of data.configs || []) {
      relatorioConfigsLista.appendChild(criarCardConfigRelatorio(cfg, instancias));
    }
  } catch (err) {
    relatorioConfigsLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os relatorios: ${err.message}`;
    relatorioConfigsLista.appendChild(erro);
  }
}

function criarCardConfigRelatorio(cfg, instancias) {
  const card = document.createElement('div');
  card.className = 'auto-aviso relatorio-config-card';

  const titulo = document.createElement('div');
  titulo.className = 'relatorio-config-titulo';
  titulo.textContent = cfg.nome;
  card.appendChild(titulo);

  const toggleRow = document.createElement('div');
  toggleRow.className = 'auto-toggle-row';
  const switchLabel = document.createElement('label');
  switchLabel.className = 'auto-switch';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!cfg.ativo;
  const track = document.createElement('span');
  track.className = 'auto-switch-track';
  const thumb = document.createElement('span');
  thumb.className = 'auto-switch-thumb';
  track.appendChild(thumb);
  switchLabel.appendChild(checkbox);
  switchLabel.appendChild(track);
  toggleRow.appendChild(switchLabel);
  const statusLabel = document.createElement('span');
  statusLabel.textContent = cfg.ativo ? 'Ativado' : 'Desativado';
  toggleRow.appendChild(statusLabel);
  card.appendChild(toggleRow);

  const linhaConfig = document.createElement('div');
  linhaConfig.className = 'relatorio-config-linha';

  const blocoFrequencia = document.createElement('div');
  blocoFrequencia.className = 'relatorio-config-bloco';
  const rotuloFrequencia = document.createElement('label');
  rotuloFrequencia.className = 'auto-label';
  rotuloFrequencia.textContent = 'De quanto em quanto tempo';
  blocoFrequencia.appendChild(rotuloFrequencia);
  const selectFrequencia = document.createElement('select');
  selectFrequencia.className = 'relatorio-config-select';
  for (const f of RELATORIO_FREQUENCIAS) {
    const opt = document.createElement('option');
    opt.value = f.valor;
    opt.textContent = f.rotulo;
    if (f.valor === cfg.frequencia) opt.selected = true;
    selectFrequencia.appendChild(opt);
  }
  blocoFrequencia.appendChild(selectFrequencia);
  linhaConfig.appendChild(blocoFrequencia);

  const blocoHora = document.createElement('div');
  blocoHora.className = 'relatorio-config-bloco';
  const rotuloHora = document.createElement('label');
  rotuloHora.className = 'auto-label';
  rotuloHora.textContent = 'Horario do envio';
  blocoHora.appendChild(rotuloHora);
  const inputHora = document.createElement('input');
  inputHora.type = 'time';
  inputHora.className = 'relatorio-config-select';
  inputHora.value = cfg.horaEnvio || '07:00';
  blocoHora.appendChild(inputHora);
  linhaConfig.appendChild(blocoHora);

  // frequencias sub-diarias (alerta de saldo baixo, por ex) nao tem "hora do dia" - o campo
  // some pra nao confundir, ja que o backend ignora ele mesmo assim nesse caso
  const atualizarVisibilidadeHora = () => {
    blocoHora.hidden = FREQUENCIAS_SUB_DIARIAS.has(selectFrequencia.value);
  };
  atualizarVisibilidadeHora();

  const blocoInstancia = document.createElement('div');
  blocoInstancia.className = 'relatorio-config-bloco';
  const rotuloInstancia = document.createElement('label');
  rotuloInstancia.className = 'auto-label';
  rotuloInstancia.textContent = 'Instância de envio';
  blocoInstancia.appendChild(rotuloInstancia);
  const selectInstancia = document.createElement('select');
  selectInstancia.className = 'relatorio-config-select';
  const optPadrao = document.createElement('option');
  optPadrao.value = '';
  optPadrao.textContent = 'Padrão (ativa)';
  if (!cfg.instancia) optPadrao.selected = true;
  selectInstancia.appendChild(optPadrao);
  for (const inst of instancias || []) {
    const opt = document.createElement('option');
    opt.value = inst.nome;
    opt.textContent = inst.numero ? `${inst.nome} (${inst.numero})` : inst.nome;
    if (inst.nome === cfg.instancia) opt.selected = true;
    selectInstancia.appendChild(opt);
  }
  blocoInstancia.appendChild(selectInstancia);
  linhaConfig.appendChild(blocoInstancia);

  card.appendChild(linhaConfig);

  const salvar = async () => {
    try {
      await fetch(`/api/relatorios/configs/${cfg.tipo}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({
          ativo: checkbox.checked,
          frequencia: selectFrequencia.value,
          horaEnvio: inputHora.value,
          instancia: selectInstancia.value || null,
        }),
      });
      statusLabel.textContent = checkbox.checked ? 'Ativado' : 'Desativado';
    } catch (err) {
      addBubble(`Erro salvando configuracao do relatorio: ${err.message}`, 'system');
    }
  };
  checkbox.addEventListener('change', salvar);
  selectFrequencia.addEventListener('change', () => { atualizarVisibilidadeHora(); salvar(); });
  inputHora.addEventListener('change', salvar);
  selectInstancia.addEventListener('change', salvar);

  const ultimoEnvio = document.createElement('p');
  ultimoEnvio.className = 'agenda-vazia';
  ultimoEnvio.style.margin = '0';
  ultimoEnvio.textContent = formatarUltimoEnvio(cfg.ultimoEnvioEm);
  card.appendChild(ultimoEnvio);

  const enviarBtn = document.createElement('button');
  enviarBtn.type = 'button';
  enviarBtn.className = 'relatorio-config-enviar';
  enviarBtn.textContent = 'Enviar agora';
  enviarBtn.addEventListener('click', async () => {
    enviarBtn.disabled = true;
    enviarBtn.textContent = 'Enviando...';
    try {
      const res = await fetch(`/api/relatorios/enviar-agora/${cfg.tipo}`, {
        method: 'POST',
        headers: { 'x-app-password': appPassword },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      enviarBtn.textContent = data.semNadaAReportar ? 'Nada a reportar agora' : 'Enviado ✓';
      carregarConfigsRelatorios();
    } catch (err) {
      addBubble(`Erro enviando relatorio: ${err.message}`, 'system');
      enviarBtn.textContent = 'Enviar agora';
    } finally {
      enviarBtn.disabled = false;
    }
  });
  card.appendChild(enviarBtn);

  return card;
}

// ---------- Gerador de Relatorios (relatorio HTML com IA + temas de cor, pra baixar e mandar) ----------

const grFonteAuto = document.getElementById('grFonteAuto');
const grFonteManual = document.getElementById('grFonteManual');
const grBlocoAuto = document.getElementById('grBlocoAuto');
const grBlocoManual = document.getElementById('grBlocoManual');
const grContaSelect = document.getElementById('grContaSelect');
const grDataDe = document.getElementById('grDataDe');
const grDataAte = document.getElementById('grDataAte');
const grArquivoInput = document.getElementById('grArquivoInput');
const grArquivosLista = document.getElementById('grArquivosLista');
const grTemaSelect = document.getElementById('grTemaSelect');
const grNovoTemaBtn = document.getElementById('grNovoTemaBtn');
const grNovoTemaForm = document.getElementById('grNovoTemaForm');
const grTemaNome = document.getElementById('grTemaNome');
const grTemaBg = document.getElementById('grTemaBg');
const grTemaPanel = document.getElementById('grTemaPanel');
const grTemaTexto = document.getElementById('grTemaTexto');
const grTemaMuted = document.getElementById('grTemaMuted');
const grTemaAccent = document.getElementById('grTemaAccent');
const grTemaAccent2 = document.getElementById('grTemaAccent2');
const grSalvarTemaBtn = document.getElementById('grSalvarTemaBtn');
const grTemaPreviewWrap = document.getElementById('grTemaPreviewWrap');
const grTemaPreviewHeader = document.getElementById('grTemaPreviewHeader');
const grTemaPreviewBody = document.getElementById('grTemaPreviewBody');
const grTemaPreviewCard = document.getElementById('grTemaPreviewCard');
const grTemaPreviewMuted = document.getElementById('grTemaPreviewMuted');
const grTemaPreviewTexto = document.getElementById('grTemaPreviewTexto');
const grTemaPreviewAccentBtn = document.getElementById('grTemaPreviewAccentBtn');
const grClienteNome = document.getElementById('grClienteNome');
const grInstrucoes = document.getElementById('grInstrucoes');
const grInstrucoesContador = document.getElementById('grInstrucoesContador');
const grPedidoInfo = document.getElementById('grPedidoInfo');
const grAjusteTexto = document.getElementById('grAjusteTexto');
const grAjustarBtn = document.getElementById('grAjustarBtn');
const grAjusteErro = document.getElementById('grAjusteErro');
let grIdAtual = null;
const grGerarBtn = document.getElementById('grGerarBtn');
const grErro = document.getElementById('grErro');
const grHistoricoLista = document.getElementById('grHistoricoLista');
const grPreviewWrap = document.getElementById('grPreviewWrap');
const grPreviewIframe = document.getElementById('grPreviewIframe');
const grBaixarPdfBtn = document.getElementById('grBaixarPdfBtn');
const grBaixarJpgBtn = document.getElementById('grBaixarJpgBtn');
const grBaixarErro = document.getElementById('grBaixarErro');

let grArquivosPendentes = []; // [{ name, mediaType, base64 }]
let grHtmlAtual = null;
let grTituloAtual = null;
let grIniciado = false;
let grLogoAtual = null; // data URI, ou null

const grMarcaNome = document.getElementById('grMarcaNome');
const grMarcaLogoInput = document.getElementById('grMarcaLogoInput');
const grMarcaLogoRemover = document.getElementById('grMarcaLogoRemover');
const grMarcaLogoPreview = document.getElementById('grMarcaLogoPreview');
const grMarcaSalvarBtn = document.getElementById('grMarcaSalvarBtn');

async function carregarMarcaGerador() {
  try {
    const r = await fetch('/api/gerador-relatorios/marca', { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    grMarcaNome.value = d.nome || '';
    grLogoAtual = d.logo || null;
    if (grLogoAtual) {
      grMarcaLogoPreview.src = grLogoAtual;
      grMarcaLogoPreview.hidden = false;
    } else {
      grMarcaLogoPreview.hidden = true;
    }
  } catch (err) {
    console.error('Erro carregando marca do gerador:', err);
  }
}

grMarcaLogoInput.addEventListener('change', async () => {
  const file = grMarcaLogoInput.files?.[0];
  if (!file) return;
  const base64 = await arquivoParaBase64(file);
  grLogoAtual = `data:${file.type};base64,${base64}`;
  grMarcaLogoPreview.src = grLogoAtual;
  grMarcaLogoPreview.hidden = false;
  grMarcaLogoInput.value = '';
});

grMarcaLogoRemover.addEventListener('click', () => {
  grLogoAtual = null;
  marcarPendente(grMarcaSalvarBtn);
  grMarcaLogoPreview.hidden = true;
});

rastrearAlteracoes(grMarcaSalvarBtn, [grMarcaNome, grMarcaLogoInput]);
grMarcaSalvarBtn.addEventListener('click', async () => {
  try {
    const r = await fetch('/api/gerador-relatorios/marca', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ nome: grMarcaNome.value.trim() || null, logo: grLogoAtual }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    addBubble('Marca do relatorio salva.', 'system');
    marcarSalvo(grMarcaSalvarBtn, 'Marca do relatório salva');
  } catch (err) {
    addBubble(`Erro salvando marca: ${err.message}`, 'system');
  }
});

grFonteAuto.addEventListener('change', () => {
  grBlocoAuto.hidden = false;
  grBlocoManual.hidden = true;
});
grFonteManual.addEventListener('change', () => {
  grBlocoAuto.hidden = true;
  grBlocoManual.hidden = false;
});

grArquivoInput.addEventListener('change', async () => {
  for (const file of Array.from(grArquivoInput.files || [])) {
    try {
      const base64 = await arquivoParaBase64(file);
      grArquivosPendentes.push({ name: file.name, mediaType: file.type || 'application/octet-stream', base64 });
    } catch (err) {
      console.error('Erro lendo arquivo:', err);
    }
  }
  grArquivoInput.value = '';
  renderizarArquivosPendentesGerador();
});

function renderizarArquivosPendentesGerador() {
  grArquivosLista.innerHTML = '';
  if (!grArquivosPendentes.length) {
    grArquivosLista.innerHTML = '<p class="agenda-vazia">Nenhum arquivo anexado.</p>';
    return;
  }
  grArquivosPendentes.forEach((arq, i) => {
    const row = document.createElement('div');
    row.className = 'auto-arquivo-item';
    const nome = document.createElement('span');
    nome.textContent = arq.name;
    const remover = document.createElement('button');
    remover.type = 'button';
    remover.textContent = 'Remover';
    remover.addEventListener('click', () => {
      grArquivosPendentes.splice(i, 1);
      renderizarArquivosPendentesGerador();
    });
    // miniatura da imagem - da pra conferir que e o print certo antes de gastar a geracao
    if (arq.mediaType.startsWith('image/')) {
      const mini = document.createElement('img');
      mini.className = 'gr-arquivo-mini';
      mini.src = `data:${arq.mediaType};base64,${arq.base64}`;
      mini.alt = '';
      row.appendChild(mini);
    }
    row.append(nome, remover);
    grArquivosLista.appendChild(row);
  });
}

async function carregarContasGerador() {
  try {
    const r = await fetch('/api/gerador-relatorios/contas', { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    grContaSelect.innerHTML = '';
    for (const conta of d.contas || []) {
      const opt = document.createElement('option');
      opt.value = conta.id;
      opt.textContent = `${conta.empresa || conta.name || conta.id}`;
      grContaSelect.appendChild(opt);
    }
    if (!d.contas?.length) grContaSelect.innerHTML = '<option value="">Nenhuma conta conectada</option>';
  } catch (err) {
    grContaSelect.innerHTML = `<option value="">Erro: ${err.message}</option>`;
  }
}

async function carregarTemasGerador() {
  try {
    const r = await fetch('/api/gerador-relatorios/temas', { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    grTemaSelect.innerHTML = '';
    for (const tema of d.temas || []) {
      const opt = document.createElement('option');
      opt.value = tema.id;
      opt.textContent = tema.nome;
      grTemaSelect.appendChild(opt);
    }
  } catch (err) {
    grTemaSelect.innerHTML = '<option value="">Erro ao carregar</option>';
  }
}

// mockup simples (sem gerar relatorio de verdade) que reflete as 6 cores escolhidas em tempo
// real - existe porque o seletor de cor nativo (<input type="color">) e controlado pelo proprio
// navegador/sistema operacional, sem jeito do app confirmar ou mostrar feedback por dentro dele;
// o 'input' dispara a cada mudanca (inclusive arrastando dentro do seletor nativo, antes de
// fechar), entao o preview atualiza a medida que a pessoa escolhe, nao so depois de fechar
function atualizarPreviewTema() {
  grTemaPreviewHeader.style.background = grTemaBg.value;
  grTemaPreviewHeader.style.color = grTemaTexto.value;
  grTemaPreviewBody.style.background = grTemaBg.value;
  grTemaPreviewCard.style.background = grTemaPanel.value;
  grTemaPreviewMuted.style.color = grTemaMuted.value;
  grTemaPreviewTexto.style.color = grTemaTexto.value;
  grTemaPreviewAccentBtn.style.background = grTemaAccent.value;
  grTemaPreviewAccentBtn.style.color = grTemaBg.value;
  grTemaPreviewAccentBtn.style.border = `1px solid ${grTemaAccent2.value}`;
}
[grTemaBg, grTemaPanel, grTemaTexto, grTemaMuted, grTemaAccent, grTemaAccent2]
  .forEach((input) => input.addEventListener('input', atualizarPreviewTema));

grNovoTemaBtn.addEventListener('click', () => {
  grNovoTemaForm.hidden = !grNovoTemaForm.hidden;
  grTemaPreviewWrap.hidden = grNovoTemaForm.hidden;
  if (!grNovoTemaForm.hidden) atualizarPreviewTema();
});

grSalvarTemaBtn.addEventListener('click', async () => {
  if (!grTemaNome.value.trim()) {
    addBubble('De um nome pro tema antes de salvar.', 'system');
    return;
  }
  try {
    const r = await fetch('/api/gerador-relatorios/temas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        nome: grTemaNome.value.trim(), bg: grTemaBg.value, panel: grTemaPanel.value,
        texto: grTemaTexto.value, muted: grTemaMuted.value, accent: grTemaAccent.value, accent2: grTemaAccent2.value,
      }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    grTemaNome.value = '';
    grNovoTemaForm.hidden = true;
    grTemaPreviewWrap.hidden = true;
    await carregarTemasGerador();
    grTemaSelect.value = d.tema.id;
    marcarSalvo(null, 'Tema salvo');
  } catch (err) {
    addBubble(`Erro salvando tema: ${err.message}`, 'system');
  }
});

function grFormatarData(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

async function carregarHistoricoGerador() {
  grHistoricoLista.innerHTML = '<p class="agenda-vazia">Carregando...</p>';
  try {
    const r = await fetch('/api/gerador-relatorios/lista', { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    grHistoricoLista.innerHTML = '';
    if (!d.relatorios?.length) {
      grHistoricoLista.innerHTML = '<p class="agenda-vazia">Nenhum relatorio ainda.</p>';
      return;
    }
    for (const rel of d.relatorios) {
      const card = document.createElement('div');
      card.className = 'auto-arquivo-item';
      const info = document.createElement('span');
      info.className = 'gr-hist-info';
      info.textContent = `${rel.titulo || 'Relatorio'} - ${grFormatarData(rel.criado_em)}`;
      // o que foi pedido pra IA fica visivel na propria lista
      if (rel.instrucoes || Number(rel.qtd_ajustes) > 0) {
        const pedido = document.createElement('small');
        pedido.className = 'gr-hist-pedido';
        const partes = [];
        if (rel.instrucoes) partes.push(`Pedido: ${rel.instrucoes.length > 110 ? `${rel.instrucoes.slice(0, 110)}…` : rel.instrucoes}`);
        if (Number(rel.qtd_ajustes) > 0) partes.push(`${rel.qtd_ajustes} ajuste(s)`);
        pedido.textContent = partes.join(' · ');
        pedido.title = rel.instrucoes || '';
        info.appendChild(pedido);
      }
      const abrir = document.createElement('button');
      abrir.type = 'button';
      abrir.textContent = 'Abrir';
      abrir.addEventListener('click', () => abrirRelatorioGerado(rel.id));
      const apagar = document.createElement('button');
      apagar.type = 'button';
      apagar.textContent = 'Apagar';
      apagar.addEventListener('click', async () => {
        await fetch(`/api/gerador-relatorios/${rel.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
        carregarHistoricoGerador();
      });
      card.append(info, abrir, apagar);
      grHistoricoLista.appendChild(card);
    }
  } catch (err) {
    grHistoricoLista.innerHTML = `<p class="agenda-erro">Erro: ${err.message}</p>`;
  }
}

// mostra o relatorio na pre-visualizacao junto com o que foi pedido pra IA (pedido original,
// ajustes feitos depois e o que ela avisou que nao conseguiu fazer)
function mostrarRelatorioGerado(d) {
  grIdAtual = d.id;
  grHtmlAtual = d.html;
  grTituloAtual = d.titulo;
  grPreviewIframe.srcdoc = d.html;
  grPreviewWrap.hidden = false;
  grAjusteErro.hidden = true;
  renderizarPedidoGerador(d);
}

function renderizarPedidoGerador(d) {
  const ajustes = Array.isArray(d.ajustes) ? d.ajustes : [];
  const avisos = Array.isArray(d.avisos) ? d.avisos : [];
  grPedidoInfo.innerHTML = '';
  const titulo = document.createElement('div');
  titulo.className = 'gr-pedido-titulo';
  titulo.textContent = 'O que foi pedido pra IA';
  grPedidoInfo.appendChild(titulo);
  const item = (rotulo, textoItem, classe = '') => {
    const el = document.createElement('div');
    el.className = `gr-pedido-item ${classe}`;
    const b = document.createElement('b');
    b.textContent = rotulo;
    const t = document.createElement('span');
    t.textContent = textoItem;
    el.append(b, t);
    grPedidoInfo.appendChild(el);
  };
  item('Pedido inicial:', d.instrucoes || 'nenhum (relatório no padrão)');
  ajustes.forEach((a, i) => item(`Ajuste ${i + 1}:`, a.pedido));
  if (avisos.length) item('A IA avisou:', avisos.join(' · '), 'aviso');
  grPedidoInfo.hidden = false;
}

grInstrucoes.addEventListener('input', () => {
  grInstrucoesContador.textContent = `${grInstrucoes.value.length} / 4000`;
});

async function aplicarAjusteGerador() {
  const pedido = grAjusteTexto.value.trim();
  grAjusteErro.hidden = true;
  if (!grIdAtual) return;
  if (!pedido) {
    grAjusteErro.textContent = 'Escreva o ajuste que você quer.';
    grAjusteErro.hidden = false;
    return;
  }
  grAjustarBtn.disabled = true;
  grAjustarBtn.textContent = 'Aplicando ajuste...';
  try {
    const r = await fetch(`/api/gerador-relatorios/${grIdAtual}/ajustar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ pedido }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    mostrarRelatorioGerado(d);
    grAjusteTexto.value = '';
    carregarHistoricoGerador();
    addBubble(d.avisos?.length ? `Ajuste aplicado, com aviso da IA: ${d.avisos.join(' · ')}` : 'Ajuste aplicado no relatório.', 'system');
  } catch (err) {
    grAjusteErro.textContent = err.message;
    grAjusteErro.hidden = false;
  } finally {
    grAjustarBtn.disabled = false;
    grAjustarBtn.textContent = 'Aplicar ajuste';
  }
}
grAjustarBtn.addEventListener('click', aplicarAjusteGerador);
grAjusteTexto.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aplicarAjusteGerador(); }
});

async function abrirRelatorioGerado(id) {
  try {
    const r = await fetch(`/api/gerador-relatorios/${id}`, { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    mostrarRelatorioGerado(d);
  } catch (err) {
    addBubble(`Erro abrindo relatorio: ${err.message}`, 'system');
  }
}

grGerarBtn.addEventListener('click', async () => {
  grErro.hidden = true;
  const fonte = grFonteManual.checked ? 'manual' : 'auto';
  if (fonte === 'auto' && (!grContaSelect.value || !grDataDe.value || !grDataAte.value)) {
    grErro.textContent = 'Escolha a conta e o periodo.';
    grErro.hidden = false;
    return;
  }
  if (fonte === 'manual' && !grArquivosPendentes.length) {
    grErro.textContent = 'Anexe pelo menos um arquivo.';
    grErro.hidden = false;
    return;
  }
  if (!grTemaSelect.value) {
    grErro.textContent = 'Escolha um tema.';
    grErro.hidden = false;
    return;
  }
  grGerarBtn.disabled = true;
  grGerarBtn.textContent = 'Gerando...';
  try {
    const r = await fetch('/api/gerador-relatorios/gerar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        fonte, temaId: grTemaSelect.value,
        accountId: grContaSelect.value, from: grDataDe.value, to: grDataAte.value,
        arquivos: fonte === 'manual' ? grArquivosPendentes : undefined,
        instrucoes: grInstrucoes.value.trim() || undefined,
        clienteNome: grClienteNome.value.trim() || undefined,
      }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    mostrarRelatorioGerado(d);
    grArquivosPendentes = [];
    renderizarArquivosPendentesGerador();
    carregarHistoricoGerador();
    addBubble('Relatorio gerado com sucesso.', 'system');
  } catch (err) {
    grErro.textContent = err.message;
    grErro.hidden = false;
  } finally {
    grGerarBtn.disabled = false;
    grGerarBtn.textContent = 'Gerar Relatório';
  }
});

// html2canvas + jsPDF sao carregados so quando o usuario realmente for baixar (a maioria das
// visitas na aba nem chega a gerar relatorio) - evita pesar o carregamento inicial do app pra
// uma funcionalidade que so entra em uso as vezes
function carregarScriptUmaVez(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Falha carregando biblioteca (${src})`));
    document.head.appendChild(s);
  });
}

async function garantirLibsDownloadRelatorio() {
  if (!window.html2canvas) {
    await carregarScriptUmaVez('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  }
  if (!window.jspdf) {
    await carregarScriptUmaVez('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  }
}

// tira uma "foto" em alta resolucao do relatorio renderizado dentro do iframe de
// pre-visualizacao - serve tanto pro JPG (direto) quanto pro PDF (a imagem vira o conteudo
// de uma unica pagina do tamanho do relatorio, ja que o layout usa cores/gradiente que um PDF
// "de texto" gerado na mao (via pdfkit) nao reproduziria fielmente)
async function capturarCanvasRelatorio() {
  await garantirLibsDownloadRelatorio();
  const doc = grPreviewIframe.contentDocument;
  if (!doc?.body) throw new Error('pre-visualizacao ainda nao carregou');
  return window.html2canvas(doc.body, { backgroundColor: null, scale: 2, useCORS: true });
}

function nomeArquivoRelatorio(extensao) {
  return `${(grTituloAtual || 'relatorio').replace(/[^a-z0-9]+/gi, '_')}.${extensao}`;
}

async function baixarComoRelatorio(botao, extensao, gerar) {
  if (!grHtmlAtual) return;
  grBaixarErro.hidden = true;
  const textoOriginal = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Gerando...';
  try {
    const canvas = await capturarCanvasRelatorio();
    gerar(canvas);
  } catch (err) {
    grBaixarErro.textContent = `Erro gerando ${extensao.toUpperCase()}: ${err.message}`;
    grBaixarErro.hidden = false;
  } finally {
    botao.disabled = false;
    botao.textContent = textoOriginal;
  }
}

grBaixarJpgBtn.addEventListener('click', () => baixarComoRelatorio(grBaixarJpgBtn, 'jpg', (canvas) => {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/jpeg', 0.92);
  a.download = nomeArquivoRelatorio('jpg');
  a.click();
}));

grBaixarPdfBtn.addEventListener('click', () => baixarComoRelatorio(grBaixarPdfBtn, 'pdf', (canvas) => {
  const { jsPDF } = window.jspdf;
  // jsPDF com unit:"px" da erro interno de escala em varias versoes - converte pra pt (1px =
  // 0.75pt a 96dpi) e usa unit:"pt", que e o caminho estavel da biblioteca
  const wPt = canvas.width * 0.75;
  const hPt = canvas.height * 0.75;
  const pdf = new jsPDF({ unit: 'pt', format: [wPt, hPt] });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, wPt, hPt);
  pdf.save(nomeArquivoRelatorio('pdf'));
}));

function iniciarGeradorRelatorios() {
  if (!grIniciado) {
    grIniciado = true;
    renderizarArquivosPendentesGerador();
  }
  carregarContasGerador();
  carregarTemasGerador();
  carregarHistoricoGerador();
  carregarMarcaGerador();
}

// ---------- Integracoes (visivel pra qualquer tenant - so mostra/mexe nas PROPRIAS contas) ----------
// contas de anuncio Meta Ads (com toggle por conta pra relatorio automatico), sistemas
// conectados (Clinicorp/Trello/Google - liga/desliga sem apagar credencial) e placeholders
// "em breve" pra Google Ads/TikTok Ads, que ainda nao tem integracao de verdade no backend.

function criarSwitch(id, marcado) {
  const label = document.createElement('label');
  label.className = 'auto-switch';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = id;
  input.checked = !!marcado;
  const track = document.createElement('span');
  track.className = 'auto-switch-track';
  track.innerHTML = '<span class="auto-switch-thumb"></span>';
  label.append(input, track);
  return { label, input };
}

// botao "Apagar definitivamente" (pedido explicito do usuario, alem do "Apagar" normal que so
// marca por 30 dias) - a friccao contra clique errado e o proprio usuario ter que DIGITAR o
// nome exato do tenant pra confirmar, nao um simples OK/Cancelar. O servidor confere o nome de
// novo antes de apagar (ver rota DELETE /api/admin/tenants/:id/definitivo).
function criarBotaoApagarDefinitivo(id, nome, aoTerminar) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = `Apagar "${nome}" definitivamente`;
  btn.style.cssText = 'background:rgba(220,38,38,0.28);border:1px solid #dc2626;color:#fca5a5;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;margin-top:6px;';
  btn.addEventListener('click', async (ev) => {
    ev.stopPropagation();
    const digitado = prompt(`Isso apaga "${nome}" e TODOS os dados dele AGORA, sem os 30 dias de espera - não dá pra desfazer.\n\nPra confirmar, digite o nome exato: ${nome}`);
    if (digitado === null) return;
    if (digitado.trim() !== nome) {
      alert('Nome digitado não bate - nada foi apagado.');
      return;
    }
    try {
      const r = await fetch(`/api/admin/tenants/${id}/definitivo`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ confirmarNome: digitado.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      aoTerminar();
    } catch (err) {
      addBubble(`Erro apagando "${nome}" definitivamente: ${err.message}`, 'system');
    }
  });
  return btn;
}

// botaozinho "copiar" ao lado do usuario de login - a senha em si NUNCA fica visivel de novo
// depois de criada (guardada como hash irreversivel, nao em texto legivel), entao "ver login"
// na pratica vira "copiar o usuario facil" + "redefinir senha" (ja existe em cada card/painel)
function criarBotaoCopiarUsuario(username) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Copiar usuário';
  btn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
  btn.addEventListener('click', async (ev) => {
    ev.stopPropagation();
    try {
      await navigator.clipboard.writeText(username);
      const original = btn.textContent;
      btn.textContent = 'Copiado!';
      setTimeout(() => { btn.textContent = original; }, 1500);
    } catch {
      addBubble(`Usuário: ${username}`, 'system');
    }
  });
  return btn;
}

// botao "Ver senha" - so funciona pra senha criada/redefinida depois dessa funcionalidade
// existir (guardada cifrada de proposito, ver tenants.js). Mostra num prompt (facil de
// selecionar/copiar) em vez de deixar exposta na tela o tempo todo.
function criarBotaoVerSenha(id, nome) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Ver senha';
  btn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
  btn.addEventListener('click', async (ev) => {
    ev.stopPropagation();
    try {
      const r = await fetch(`/api/admin/tenants/${id}/senha`, { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      if (d.senha == null) {
        alert(`Não tenho a senha de "${nome}" guardada de um jeito reversível (ela foi criada antes dessa função existir). Use "Redefinir senha" pra colocar uma nova.`);
      } else {
        prompt(`Senha de "${nome}" (Ctrl+C pra copiar):`, d.senha);
      }
    } catch (err) {
      addBubble(`Erro consultando senha: ${err.message}`, 'system');
    }
  });
  return btn;
}

// insere um botaozinho "olho" ao lado de um <input type="password"> pra mostrar/ocultar o que
// esta sendo digitado - funciona tanto num input ja no DOM quanto num recem-criado (nesse caso
// devolve um wrapper <span> que o chamador deve appendar NO LUGAR do input sozinho)
function adicionarOlhinho(input) {
  const wrap = document.createElement('span');
  wrap.style.cssText = 'position:relative;display:inline-flex;flex:1;min-width:0;';
  const parent = input.parentNode;
  const proximo = input.nextSibling;
  wrap.appendChild(input);
  input.style.paddingRight = '34px';
  input.style.boxSizing = 'border-box';
  input.style.width = '100%';
  const olho = document.createElement('button');
  olho.type = 'button';
  olho.textContent = '👁';
  olho.title = 'Mostrar/ocultar senha';
  olho.style.cssText = 'position:absolute;right:2px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:13px;padding:2px 6px;line-height:1;';
  olho.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    input.type = input.type === 'password' ? 'text' : 'password';
    olho.textContent = input.type === 'password' ? '👁' : '🙈';
  });
  wrap.appendChild(olho);
  if (parent) parent.insertBefore(wrap, proximo);
  return wrap;
}

async function carregarIntegracoes() {
  integracoesMetaAdsLista.innerHTML = '<p class="agenda-vazia">Carregando...</p>';
  integracoesSistemasLista.innerHTML = '<p class="agenda-vazia">Carregando...</p>';
  try {
    const res = await fetch('/api/integracoes', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'Erro ao carregar integrações');
    renderizarMetaAdsContas(data);
    renderizarSistemasConectados(data);
    renderizarEmBreve();
  } catch (err) {
    integracoesMetaAdsLista.innerHTML = `<p class="agenda-erro">${err.message}</p>`;
    integracoesSistemasLista.innerHTML = '';
  }
}

function renderizarMetaAdsContas(data) {
  integracoesMetaAdsLista.innerHTML = '';
  if (!data.metaAds.conectado) {
    integracoesMetaAdsLista.innerHTML = '<p class="agenda-vazia">Nenhuma conta de anúncio Meta Ads conectada ainda. Peça pro administrador cadastrar na aba Clientes.</p>';
    return;
  }
  if (data.erroMetaAds) {
    integracoesMetaAdsLista.innerHTML = `<p class="agenda-erro">Não consegui buscar as contas agora: ${data.erroMetaAds}</p>`;
    return;
  }
  if (data.avisoMetaAds) {
    const aviso = document.createElement('p');
    aviso.className = 'agenda-erro';
    aviso.textContent = `Atenção: uma ou mais conexões do Meta falharam e as contas delas NÃO entram nos relatórios (reconecte o token na aba Clientes): ${data.avisoMetaAds}`;
    integracoesMetaAdsLista.appendChild(aviso);
  }
  if (!data.contasMetaAds.length) {
    integracoesMetaAdsLista.insertAdjacentHTML('beforeend', '<p class="agenda-vazia">Nenhuma conta de anúncio encontrada nos tokens conectados.</p>');
    return;
  }
  for (const conta of data.contasMetaAds) {
    const item = document.createElement('div');
    item.className = 'auto-arquivo-item';
    const info = document.createElement('div');
    info.className = 'auto-arquivo-info';
    const nome = document.createElement('div');
    nome.className = 'auto-arquivo-nome';
    nome.textContent = conta.nome;
    const detalhe = document.createElement('div');
    detalhe.className = 'auto-arquivo-detalhe';
    detalhe.textContent = `${conta.empresa} · ${conta.ativa ? 'inclui nos relatórios automáticos' : 'fora dos relatórios automáticos'}`;
    info.append(nome, detalhe);

    const { label, input } = criarSwitch(`metaAdsConta_${conta.id}`, conta.ativa);
    input.addEventListener('change', async () => {
      input.disabled = true;
      try {
        const res = await fetch(`/api/integracoes/meta-ads/contas/${encodeURIComponent(conta.id)}/ativo`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
          body: JSON.stringify({ ativo: input.checked }),
        });
        if (!res.ok) throw new Error((await res.json()).erro || 'Erro ao salvar');
        detalhe.textContent = `${conta.empresa} · ${input.checked ? 'inclui nos relatórios automáticos' : 'fora dos relatórios automáticos'}`;
      } catch (err) {
        input.checked = !input.checked;
        alert(`Erro: ${err.message}`);
      } finally {
        input.disabled = false;
      }
    });

    item.append(info, label);
    integracoesMetaAdsLista.appendChild(item);
  }
}

function renderizarSistemasConectados(data) {
  integracoesSistemasLista.innerHTML = '';

  // Clinicorp e Trello: liga/desliga real (obterClinicorp/obterTrello devolvem null enquanto
  // desativado, entao as ferramentas correspondentes param de funcionar de verdade)
  for (const sistema of ['clinicorp', 'trello']) {
    const info = data[sistema];
    const item = document.createElement('div');
    item.className = 'auto-arquivo-item';
    const infoBox = document.createElement('div');
    infoBox.className = 'auto-arquivo-info';
    const nome = document.createElement('div');
    nome.className = 'auto-arquivo-nome';
    nome.textContent = sistema === 'clinicorp' ? 'Clinicorp' : 'Trello';
    const detalhe = document.createElement('div');
    detalhe.className = 'auto-arquivo-detalhe';
    detalhe.textContent = info.conectado
      ? (info.ativo ? 'Conectado · ativo' : 'Conectado · desativado')
      : 'Não conectado';
    infoBox.append(nome, detalhe);
    item.appendChild(infoBox);

    if (info.conectado) {
      const { label, input } = criarSwitch(`sistemaAtivo_${sistema}`, info.ativo);
      input.addEventListener('change', async () => {
        input.disabled = true;
        try {
          const res = await fetch(`/api/integracoes/sistemas/${sistema}/ativo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ ativo: input.checked }),
          });
          if (!res.ok) throw new Error((await res.json()).erro || 'Erro ao salvar');
          detalhe.textContent = input.checked ? 'Conectado · ativo' : 'Conectado · desativado';
        } catch (err) {
          input.checked = !input.checked;
          alert(`Erro: ${err.message}`);
        } finally {
          input.disabled = false;
        }
      });
      item.appendChild(label);
    }
    integracoesSistemasLista.appendChild(item);
  }

  // Meta Ads: so status (o controle fino e por conta, na coluna da esquerda)
  const itemAds = document.createElement('div');
  itemAds.className = 'auto-arquivo-item';
  const infoAds = document.createElement('div');
  infoAds.className = 'auto-arquivo-info';
  infoAds.innerHTML = `<div class="auto-arquivo-nome">Meta Ads</div><div class="auto-arquivo-detalhe">${data.metaAds.conectado ? `${data.metaAds.quantidade} conta(s) conectada(s) - gerencie ao lado` : 'Não conectado'}</div>`;
  itemAds.appendChild(infoAds);
  integracoesSistemasLista.appendChild(itemAds);

  // Google Calendar/Sheets: mesma conexao pras duas ferramentas - status + desconectar
  // reaproveitando a rota que a aba Agenda ja usa
  const itemGoogle = document.createElement('div');
  itemGoogle.className = 'auto-arquivo-item';
  const infoGoogle = document.createElement('div');
  infoGoogle.className = 'auto-arquivo-info';
  infoGoogle.innerHTML = `<div class="auto-arquivo-nome">Google (Agenda + Planilhas)</div><div class="auto-arquivo-detalhe">${data.google ? 'Conectado' : 'Não conectado'}</div>`;
  itemGoogle.appendChild(infoGoogle);
  if (data.google) {
    const desconectarBtn = document.createElement('button');
    desconectarBtn.type = 'button';
    desconectarBtn.className = 'relatorio-config-enviar';
    desconectarBtn.textContent = 'Desconectar';
    desconectarBtn.addEventListener('click', async () => {
      if (!confirm('Desconectar sua conta Google? A agenda para de sincronizar ate voce reconectar pela aba Agenda.')) return;
      try {
        await fetch('/api/agenda/google/desconectar', { method: 'POST', headers: { 'x-app-password': appPassword } });
        carregarIntegracoes();
      } catch (err) {
        alert(`Erro: ${err.message}`);
      }
    });
    itemGoogle.appendChild(desconectarBtn);
  }
  integracoesSistemasLista.appendChild(itemGoogle);
}

// ---------- Colaboradores (logins extras dentro da PROPRIA conta - so aparece se o
// super_admin liberou esse beneficio, ver meuPermiteColaboradores) ----------
async function carregarColaboradores() {
  colaboradoresWrap.hidden = !meuPermiteColaboradores;
  if (!meuPermiteColaboradores) return;

  colaboradoresLista.innerHTML = '<p class="agenda-vazia">Carregando...</p>';
  try {
    const r = await fetch('/api/colaboradores', { headers: { 'x-app-password': appPassword } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');

    colaboradoresLista.innerHTML = '';
    if (!d.colaboradores?.length) {
      colaboradoresLista.innerHTML = '<p class="agenda-vazia">Nenhum colaborador criado ainda.</p>';
      return;
    }
    for (const c of d.colaboradores) {
      const item = document.createElement('div');
      item.className = 'auto-arquivo-item';
      const info = document.createElement('div');
      info.className = 'auto-arquivo-info';
      const infoNome = document.createElement('div');
      infoNome.className = 'auto-arquivo-nome';
      infoNome.textContent = c.nome;
      const infoDetalhe = document.createElement('div');
      infoDetalhe.className = 'auto-arquivo-detalhe';
      infoDetalhe.textContent = `usuário: ${c.username} - ${c.ativo ? 'ativo' : 'desativado'} - ${Array.isArray(c.tabs) ? `${c.tabs.length} ferramenta(s)` : 'todas as ferramentas'}`;
      info.appendChild(infoNome);
      info.appendChild(infoDetalhe);
      item.appendChild(info);

      const ferrBtn = document.createElement('button');
      ferrBtn.type = 'button'; ferrBtn.textContent = 'Ferramentas';
      ferrBtn.title = 'Escolha quais ferramentas esse colaborador usa na versão dele do app';
      ferrBtn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
      ferrBtn.addEventListener('click', () => abrirFerramentasColab(c));
      item.appendChild(ferrBtn);

      const verSenhaBtn = document.createElement('button');
      verSenhaBtn.type = 'button'; verSenhaBtn.textContent = 'Ver senha';
      verSenhaBtn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
      verSenhaBtn.addEventListener('click', async () => {
        try {
          const rs = await fetch(`/api/colaboradores/${c.id}/senha`, { headers: { 'x-app-password': appPassword } });
          const ds = await rs.json();
          if (!rs.ok) throw new Error(ds.erro || 'erro desconhecido');
          if (ds.senha == null) alert('Nao tenho essa senha guardada de um jeito reversivel.');
          else prompt(`Senha de "${c.nome}" (Ctrl+C pra copiar):`, ds.senha);
        } catch (err) { addBubble(`Erro: ${err.message}`, 'system'); }
      });
      item.appendChild(verSenhaBtn);

      const redefinirBtn = document.createElement('button');
      redefinirBtn.type = 'button'; redefinirBtn.textContent = 'Redefinir senha';
      redefinirBtn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
      redefinirBtn.addEventListener('click', async () => {
        const novaSenha = prompt(`Nova senha pra "${c.nome}":`);
        if (!novaSenha) return;
        try {
          const rs = await fetch(`/api/colaboradores/${c.id}/redefinir-senha`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ novaSenha }),
          });
          const ds = await rs.json();
          if (!rs.ok) throw new Error(ds.erro || 'erro desconhecido');
          addBubble(`Senha de "${c.nome}" redefinida.`, 'system');
        } catch (err) { addBubble(`Erro: ${err.message}`, 'system'); }
      });
      item.appendChild(redefinirBtn);

      const ativoBtn = document.createElement('button');
      ativoBtn.type = 'button'; ativoBtn.textContent = c.ativo ? 'Desativar' : 'Ativar';
      ativoBtn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;';
      ativoBtn.addEventListener('click', async () => {
        try {
          const rs = await fetch(`/api/colaboradores/${c.id}/ativo`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ ativo: !c.ativo }),
          });
          const ds = await rs.json();
          if (!rs.ok) throw new Error(ds.erro || 'erro desconhecido');
          carregarColaboradores();
        } catch (err) { addBubble(`Erro: ${err.message}`, 'system'); }
      });
      item.appendChild(ativoBtn);

      const apagarBtn = document.createElement('button');
      apagarBtn.type = 'button'; apagarBtn.textContent = 'Apagar';
      apagarBtn.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;color:#f87171;';
      apagarBtn.addEventListener('click', async () => {
        if (!confirm(`Apagar o acesso de "${c.nome}"? Ele nao vai mais conseguir logar.`)) return;
        try {
          const rs = await fetch(`/api/colaboradores/${c.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
          const ds = await rs.json();
          if (!rs.ok) throw new Error(ds.erro || 'erro desconhecido');
          carregarColaboradores();
        } catch (err) { addBubble(`Erro: ${err.message}`, 'system'); }
      });
      item.appendChild(apagarBtn);

      colaboradoresLista.appendChild(item);
    }
  } catch (err) {
    colaboradoresLista.innerHTML = `<p class="agenda-erro">${err.message}</p>`;
  }
}

colabCriarBtn.addEventListener('click', async () => {
  colabCriarErro.hidden = true;
  const nome = colabNomeInput.value.trim();
  const username = colabUsuarioInput.value.trim();
  const senha = colabSenhaInput.value;
  if (!nome || !username || !senha) {
    colabCriarErro.textContent = 'Preenche nome, usuario e senha.';
    colabCriarErro.hidden = false;
    return;
  }
  colabCriarBtn.disabled = true;
  try {
    const r = await fetch('/api/colaboradores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ nome, username, senha }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    colabNomeInput.value = '';
    colabUsuarioInput.value = '';
    colabSenhaInput.value = '';
    addBubble(`Acesso de "${nome}" criado.`, 'system');
    carregarColaboradores();
  } catch (err) {
    colabCriarErro.textContent = err.message;
    colabCriarErro.hidden = false;
  } finally {
    colabCriarBtn.disabled = false;
  }
});

function renderizarEmBreve() {
  integracoesEmBreveLista.innerHTML = '';
  for (const nome of ['Google Ads', 'TikTok Ads']) {
    const item = document.createElement('div');
    item.className = 'auto-arquivo-item';
    item.innerHTML = `<div class="auto-arquivo-info"><div class="auto-arquivo-nome">${nome}</div><div class="auto-arquivo-detalhe">Integração ainda não disponível - avise que voce quer pra gente priorizar.</div></div>`;
    integracoesEmBreveLista.appendChild(item);
  }
}

// ---------- Clientes (painel admin - so super_admin ve, ver tokenValido()/mostrarApp()) ----------
// cadastro manual de tenant novo (decisao explicita do usuario: sem cadastro publico/cobranca
// automatica por enquanto) + configuracao das integracoes isoladas de cada um (Clinicorp, Meta
// Ads, Trello) - nunca mostra o segredo salvo de volta, so confirma o que ja esta configurado.
let clienteSelecionadoId = null;

async function carregarClientes() {
  clientesLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  clientesLista.appendChild(carregando);

  try {
    const res = await fetch('/api/admin/tenants', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    clientesLista.textContent = '';

    if (!data.tenants.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum cliente cadastrado ainda.';
      clientesLista.appendChild(vazio);
      return;
    }

    for (const t of data.tenants) {
      const card = document.createElement('div');
      card.className = 'cliente-card' + (t.id === clienteSelecionadoId ? ' selecionado' : '');
      card.addEventListener('click', () => selecionarCliente(t.id, t.nome, t.username));

      const nome = document.createElement('div');
      nome.className = 'cliente-card-nome';
      nome.textContent = t.nome;
      card.appendChild(nome);

      const meta = document.createElement('div');
      meta.className = 'cliente-card-meta';
      meta.textContent = `usuario: ${t.username}`;
      meta.appendChild(criarBotaoCopiarUsuario(t.username));
      meta.appendChild(criarBotaoVerSenha(t.id, t.nome));
      card.appendChild(meta);

      const acessoMeta = document.createElement('div');
      acessoMeta.className = 'cliente-card-meta';
      if (!t.acesso_expira_em) {
        acessoMeta.textContent = 'Acesso: Vitalício';
      } else {
        const dataExpira = new Date(t.acesso_expira_em);
        acessoMeta.textContent = dataExpira.getTime() < Date.now()
          ? `Acesso expirado em ${dataExpira.toLocaleDateString('pt-BR')} - bloqueado`
          : `Acesso até ${dataExpira.toLocaleDateString('pt-BR')}`;
      }
      card.appendChild(acessoMeta);

      if (t.apagar_em) {
        // marcado pra exclusao - avisa e oferece restaurar em vez das acoes normais (ativar/
        // desativar nao fazem sentido pra quem ja esta marcado pra sumir)
        const aviso = document.createElement('div');
        aviso.className = 'cliente-card-meta';
        aviso.style.color = '#f87171';
        aviso.textContent = `Marcado pra exclusão - apaga de vez em ${new Date(t.apagar_em).toLocaleDateString('pt-BR')}`;
        card.appendChild(aviso);

        const restaurarBtn = document.createElement('button');
        restaurarBtn.type = 'button';
        restaurarBtn.textContent = 'Restaurar';
        restaurarBtn.addEventListener('click', async (ev) => {
          ev.stopPropagation();
          try {
            await fetch(`/api/admin/tenants/${t.id}/restaurar`, { method: 'POST', headers: { 'x-app-password': appPassword } });
            carregarClientes();
          } catch (err) {
            addBubble(`Erro restaurando cliente: ${err.message}`, 'system');
          }
        });
        card.appendChild(restaurarBtn);
        card.appendChild(criarBotaoApagarDefinitivo(t.id, t.nome, carregarClientes));
        clientesLista.appendChild(card);
        continue;
      }

      const row = document.createElement('div');
      row.className = 'cliente-card-row';
      const status = document.createElement('span');
      status.className = 'cliente-card-meta';
      status.textContent = t.ativo ? 'Ativo' : 'Desativado';
      row.appendChild(status);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = t.ativo ? 'Desativar' : 'Ativar';
      toggleBtn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        try {
          await fetch(`/api/admin/tenants/${t.id}/ativo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ ativo: !t.ativo }),
          });
          carregarClientes();
        } catch (err) {
          addBubble(`Erro atualizando cliente: ${err.message}`, 'system');
        }
      });
      row.appendChild(toggleBtn);
      card.appendChild(row);
      card.appendChild(criarBotaoApagarDefinitivo(t.id, t.nome, carregarClientes));

      clientesLista.appendChild(card);
    }
  } catch (err) {
    clientesLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os clientes: ${err.message}`;
    clientesLista.appendChild(erro);
  }
}

clienteCriarBtn.addEventListener('click', async () => {
  const nome = clienteNomeInput.value.trim();
  const username = clienteUsuarioInput.value.trim();
  const senha = clienteSenhaInput.value;
  clienteCriarErro.hidden = true;
  if (!nome || !username || !senha) {
    clienteCriarErro.textContent = 'Preenche nome, usuario e senha.';
    clienteCriarErro.hidden = false;
    return;
  }
  try {
    const res = await fetch('/api/admin/tenants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ nome, username, senha }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    const meses = clienteAcessoInput.value;
    if (meses) {
      const r2 = await fetch(`/api/admin/tenants/${data.id}/acesso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ meses }),
      });
      const d2 = await r2.json();
      if (!r2.ok) throw new Error(d2.erro || 'cliente criado, mas erro ao definir o periodo de acesso');
    }

    clienteNomeInput.value = '';
    clienteUsuarioInput.value = '';
    clienteSenhaInput.value = '';
    clienteAcessoInput.value = '';
    carregarClientes();
  } catch (err) {
    clienteCriarErro.textContent = err.message;
    clienteCriarErro.hidden = false;
  }
});

// ---------- Propostas (admin - assinantes do Gerador de Propostas) ----------
async function carregarPropostasAssinantes() {
  propAdminLista.textContent = '';
  const carregando = document.createElement('p');
  carregando.className = 'agenda-vazia';
  carregando.textContent = 'Carregando...';
  propAdminLista.appendChild(carregando);

  try {
    const res = await fetch('/api/admin/propostas-assinantes', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    propAdminLista.textContent = '';

    if (!data.assinantes.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum assinante cadastrado ainda.';
      propAdminLista.appendChild(vazio);
      return;
    }

    for (const a of data.assinantes) {
      const card = document.createElement('div');
      card.className = 'cliente-card';

      const nome = document.createElement('div');
      nome.className = 'cliente-card-nome';
      nome.textContent = a.nome;
      card.appendChild(nome);

      const meta = document.createElement('div');
      meta.className = 'cliente-card-meta';
      meta.textContent = `usuario: ${a.username} - ${a.ativo ? 'Ativo' : 'Desativado'}`;
      meta.appendChild(criarBotaoCopiarUsuario(a.username));
      card.appendChild(meta);

      const acessoMeta = document.createElement('div');
      acessoMeta.className = 'cliente-card-meta';
      if (!a.propostaAcessoExpiraEm) {
        acessoMeta.textContent = 'Acesso: Vitalício';
      } else {
        const dataExpira = new Date(a.propostaAcessoExpiraEm);
        const expirado = dataExpira.getTime() < Date.now();
        acessoMeta.textContent = expirado
          ? `Acesso expirado em ${dataExpira.toLocaleDateString('pt-BR')} - bloqueado`
          : `Acesso até ${dataExpira.toLocaleDateString('pt-BR')}`;
      }
      card.appendChild(acessoMeta);

      const row = document.createElement('div');
      row.className = 'cliente-card-row';

      const planoSelect = document.createElement('select');
      const optBranded = document.createElement('option'); optBranded.value = 'branded'; optBranded.textContent = 'Branded';
      const optWhiteLabel = document.createElement('option'); optWhiteLabel.value = 'white_label'; optWhiteLabel.textContent = 'White Label';
      planoSelect.append(optBranded, optWhiteLabel);
      planoSelect.value = a.propostaPlano === 'white_label' ? 'white_label' : 'branded';
      planoSelect.addEventListener('change', async () => {
        try {
          const r = await fetch(`/api/admin/tenants/${a.id}/proposta-plano`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ plano: planoSelect.value }),
          });
          const d = await r.json();
          if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
          carregarPropostasAssinantes();
        } catch (err) {
          addBubble(`Erro mudando plano: ${err.message}`, 'system');
        }
      });
      row.appendChild(planoSelect);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = a.ativo ? 'Desativar' : 'Ativar';
      toggleBtn.addEventListener('click', async () => {
        try {
          await fetch(`/api/admin/tenants/${a.id}/ativo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ ativo: !a.ativo }),
          });
          carregarPropostasAssinantes();
        } catch (err) {
          addBubble(`Erro atualizando assinante: ${err.message}`, 'system');
        }
      });
      row.appendChild(toggleBtn);
      card.appendChild(row);

      // renovar/definir periodo de acesso - tambem reativa quem tinha expirado
      const acessoRow = document.createElement('div');
      acessoRow.className = 'cliente-card-row';

      const acessoSelect = document.createElement('select');
      const optVitalicio = document.createElement('option'); optVitalicio.value = ''; optVitalicio.textContent = 'Vitalício';
      acessoSelect.appendChild(optVitalicio);
      for (let m = 1; m <= 12; m++) {
        const opt = document.createElement('option');
        opt.value = String(m);
        opt.textContent = m === 1 ? '1 mês' : `${m} meses`;
        acessoSelect.appendChild(opt);
      }
      acessoRow.appendChild(acessoSelect);

      const renovarBtn = document.createElement('button');
      renovarBtn.type = 'button';
      renovarBtn.textContent = 'Renovar/Definir acesso';
      renovarBtn.addEventListener('click', async () => {
        try {
          const r = await fetch(`/api/admin/tenants/${a.id}/proposta-acesso`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ meses: acessoSelect.value || null }),
          });
          const d = await r.json();
          if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
          carregarPropostasAssinantes();
        } catch (err) {
          addBubble(`Erro definindo acesso: ${err.message}`, 'system');
        }
      });
      acessoRow.appendChild(renovarBtn);
      card.appendChild(acessoRow);

      // redefinir senha (nao da pra "ver" a senha ja cadastrada - fica guardada como hash
      // irreversivel, nunca em texto legivel; redefinir e o equivalente seguro disso)
      const senhaRow = document.createElement('div');
      senhaRow.className = 'cliente-card-row';
      const novaSenhaInput = document.createElement('input');
      novaSenhaInput.type = 'password';
      novaSenhaInput.placeholder = 'Nova senha';
      senhaRow.appendChild(adicionarOlhinho(novaSenhaInput));
      const senhaBtn = document.createElement('button');
      senhaBtn.type = 'button';
      senhaBtn.textContent = 'Redefinir senha';
      senhaBtn.addEventListener('click', async () => {
        if (!novaSenhaInput.value) return;
        try {
          const r = await fetch(`/api/admin/tenants/${a.id}/senha`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ novaSenha: novaSenhaInput.value }),
          });
          const d = await r.json();
          if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
          novaSenhaInput.value = '';
          addBubble(`Senha de "${a.nome}" redefinida.`, 'system');
        } catch (err) {
          addBubble(`Erro redefinindo senha: ${err.message}`, 'system');
        }
      });
      senhaRow.appendChild(senhaBtn);
      senhaRow.appendChild(criarBotaoVerSenha(a.id, a.nome));
      card.appendChild(senhaRow);

      if (a.apagarEm) {
        // marcado pra exclusao - mostra o aviso + botao pra desfazer, no lugar do botao de apagar
        const aviso = document.createElement('p');
        aviso.className = 'agenda-erro';
        aviso.textContent = `Marcado pra exclusão - apaga de vez em ${new Date(a.apagarEm).toLocaleDateString('pt-BR')}.`;
        card.appendChild(aviso);

        const restaurarBtn = document.createElement('button');
        restaurarBtn.type = 'button';
        restaurarBtn.textContent = `Restaurar "${a.nome}"`;
        restaurarBtn.style.cssText = 'background:rgba(212,175,55,0.16);border:1px solid rgba(212,175,55,0.5);color:#d4af37;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:600;cursor:pointer;margin-top:6px;';
        restaurarBtn.addEventListener('click', async () => {
          try {
            const r = await fetch(`/api/admin/tenants/${a.id}/restaurar`, { method: 'POST', headers: { 'x-app-password': appPassword } });
            const d = await r.json();
            if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
            carregarPropostasAssinantes();
          } catch (err) {
            addBubble(`Erro restaurando assinante: ${err.message}`, 'system');
          }
        });
        card.appendChild(restaurarBtn);
        card.appendChild(criarBotaoApagarDefinitivo(a.id, a.nome, carregarPropostasAssinantes));
      } else {
        const apagarBtn = document.createElement('button');
        apagarBtn.type = 'button';
        apagarBtn.textContent = `Apagar "${a.nome}"`;
        apagarBtn.style.cssText = 'background:rgba(220,38,38,0.16);border:1px solid rgba(220,38,38,0.5);color:#f87171;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:600;cursor:pointer;margin-top:6px;';
        apagarBtn.addEventListener('click', async () => {
          const confirmado = confirm(`Apagar "${a.nome}"? O acesso dele e desativado na hora, e os dados ficam guardados por 30 dias (da pra restaurar aqui na lista) antes de serem apagados de vez.`);
          if (!confirmado) return;
          try {
            const r = await fetch(`/api/admin/tenants/${a.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
            const d = await r.json();
            if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
            carregarPropostasAssinantes();
          } catch (err) {
            addBubble(`Erro apagando assinante: ${err.message}`, 'system');
          }
        });
        card.appendChild(apagarBtn);
        card.appendChild(criarBotaoApagarDefinitivo(a.id, a.nome, carregarPropostasAssinantes));
      }

      propAdminLista.appendChild(card);
    }
  } catch (err) {
    propAdminLista.textContent = '';
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os assinantes: ${err.message}`;
    propAdminLista.appendChild(erro);
  }
}

propAdminCriarBtn.addEventListener('click', async () => {
  const nome = propAdminNomeInput.value.trim();
  const username = propAdminUsuarioInput.value.trim();
  const senha = propAdminSenhaInput.value;
  const plano = propAdminPlanoInput.value;
  propAdminCriarErro.hidden = true;
  if (!nome || !username || !senha) {
    propAdminCriarErro.textContent = 'Preenche nome, usuario e senha.';
    propAdminCriarErro.hidden = false;
    return;
  }
  try {
    const res = await fetch('/api/admin/tenants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ nome, username, senha }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');

    // sempre define o plano explicitamente (mesmo "branded") - e o que marca esse tenant como
    // assinante de verdade do Gerador de Propostas (proposta_plano preenchido). Sem isso, ele
    // ficaria com proposta_plano NULL e nao teria acesso nenhum ao produto.
    const r2 = await fetch(`/api/admin/tenants/${data.id}/proposta-plano`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ plano }),
    });
    const d2 = await r2.json();
    if (!r2.ok) throw new Error(d2.erro || 'assinante criado, mas erro ao definir o plano');

    const meses = propAdminAcessoInput.value;
    if (meses) {
      const r3 = await fetch(`/api/admin/tenants/${data.id}/proposta-acesso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ meses }),
      });
      const d3 = await r3.json();
      if (!r3.ok) throw new Error(d3.erro || 'assinante criado, mas erro ao definir o periodo de acesso');
    }

    propAdminNomeInput.value = '';
    propAdminUsuarioInput.value = '';
    propAdminSenhaInput.value = '';
    propAdminPlanoInput.value = 'branded';
    propAdminAcessoInput.value = '';
    carregarPropostasAssinantes();
  } catch (err) {
    propAdminCriarErro.textContent = err.message;
    propAdminCriarErro.hidden = false;
  }
});

async function selecionarCliente(id, nome, username) {
  clienteSelecionadoId = id;
  carregarClientes(); // redesenha pra marcar o card selecionado
  clienteIntegracoesPainel.textContent = '';

  const titulo = document.createElement('h3');
  titulo.textContent = `Integracoes de "${nome}"`;
  clienteIntegracoesPainel.appendChild(titulo);

  const carregandoIntegracoes = document.createElement('p');
  carregandoIntegracoes.className = 'agenda-vazia';
  carregandoIntegracoes.textContent = 'Carregando...';
  clienteIntegracoesPainel.appendChild(carregandoIntegracoes);

  let resumo;
  try {
    const res = await fetch(`/api/admin/tenants/${id}/integracoes`, { headers: { 'x-app-password': appPassword } });
    resumo = await res.json();
    if (!res.ok) throw new Error(resumo.erro || 'erro desconhecido');
  } catch (err) {
    clienteIntegracoesPainel.textContent = '';
    clienteIntegracoesPainel.appendChild(titulo);
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar as integracoes: ${err.message}`;
    clienteIntegracoesPainel.appendChild(erro);
    return;
  }

  clienteIntegracoesPainel.textContent = '';
  clienteIntegracoesPainel.appendChild(titulo);

  // ---- Clinicorp ----
  const clinicorpLabel = document.createElement('label'); clinicorpLabel.className = 'auto-label'; clinicorpLabel.textContent = 'Clinicorp';
  clienteIntegracoesPainel.appendChild(clinicorpLabel);
  const clinicorpStatus = document.createElement('p');
  clinicorpStatus.className = 'agenda-vazia';
  clinicorpStatus.textContent = resumo.clinicorp
    ? `Conectado (usuario: ${resumo.clinicorp.apiUser})`
    : 'Nao conectado.';
  clienteIntegracoesPainel.appendChild(clinicorpStatus);

  const clinicorpForm = document.createElement('div');
  clinicorpForm.className = 'cliente-form';
  const ccApiUser = document.createElement('input'); ccApiUser.placeholder = 'API User';
  const ccApiToken = document.createElement('input'); ccApiToken.placeholder = 'API Token'; ccApiToken.type = 'password';
  const ccSubscriber = document.createElement('input'); ccSubscriber.placeholder = 'Subscriber ID';
  const ccBusiness = document.createElement('input'); ccBusiness.placeholder = 'Default Business ID (opcional)';
  const ccSalvar = document.createElement('button'); ccSalvar.type = 'button'; ccSalvar.textContent = 'Salvar Clinicorp';
  ccSalvar.addEventListener('click', async () => {
    try {
      const res = await fetch(`/api/admin/tenants/${id}/integracoes/clinicorp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ apiUser: ccApiUser.value.trim(), apiToken: ccApiToken.value, subscriberId: ccSubscriber.value.trim(), defaultBusinessId: ccBusiness.value.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      selecionarCliente(id, nome);
    } catch (err) {
      addBubble(`Erro salvando Clinicorp: ${err.message}`, 'system');
    }
  });
  clinicorpForm.append(ccApiUser, ccApiToken, ccSubscriber, ccBusiness, ccSalvar);
  // codigo de acesso do Agendamento Online (Clinicorp > Configuracoes > Agendamento Online): a IA so oferece/marca dias e horarios ABERTOS com ele
  const ccCodigoForm = document.createElement('div');
  ccCodigoForm.className = 'cliente-form';
  const ccCodigo = document.createElement('input'); ccCodigo.placeholder = resumo.clinicorp?.temCodigoAcesso ? 'Código de acesso salvo (digite pra trocar)' : 'Código de acesso do Agendamento Online';
  const ccCodigoSalvar = document.createElement('button'); ccCodigoSalvar.type = 'button'; ccCodigoSalvar.textContent = 'Salvar código de acesso';
  ccCodigoSalvar.addEventListener('click', async () => {
    try {
      const res = await fetch(`/api/admin/tenants/${id}/integracoes/clinicorp-codigo`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ codigo: ccCodigo.value.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      ccCodigo.value = '';
      mostrarAviso('Código de acesso salvo', 'ok');
      carregarClientes();
    } catch (err) {
      mostrarAviso(`Não consegui salvar: ${err.message}`, 'erro');
    }
  });
  ccCodigoForm.append(ccCodigo, ccCodigoSalvar);
  const ccCodigoDica = document.createElement('p');
  ccCodigoDica.className = 'cliente-status';
  ccCodigoDica.textContent = resumo.clinicorp?.temCodigoAcesso ? 'A IA confere dias abertos/bloqueados no Clinicorp antes de agendar.' : 'Sem o código de acesso a IA não consegue conferir dias bloqueados (e não agenda direto).';
  clienteIntegracoesPainel.appendChild(clinicorpForm);
  clienteIntegracoesPainel.appendChild(ccCodigoForm);
  clienteIntegracoesPainel.appendChild(ccCodigoDica);

  // ---- Meta Ads ----
  const metaAdsLabel = document.createElement('label'); metaAdsLabel.className = 'auto-label'; metaAdsLabel.textContent = 'Meta Ads';
  clienteIntegracoesPainel.appendChild(metaAdsLabel);
  const metaAdsStatus = document.createElement('p');
  metaAdsStatus.className = 'agenda-vazia';
  metaAdsStatus.textContent = resumo.metaAds.length
    ? `${resumo.metaAds.length} conta(s) conectada(s): ${resumo.metaAds.join(', ')}`
    : 'Nenhuma conta conectada.';
  clienteIntegracoesPainel.appendChild(metaAdsStatus);

  const metaAdsForm = document.createElement('div');
  metaAdsForm.className = 'cliente-form';
  const maAviso = document.createElement('p');
  maAviso.className = 'agenda-vazia';
  maAviso.textContent = 'Cole 1 conta por linha, no formato "Nome da empresa | token_de_acesso". Isso SUBSTITUI a lista atual desse cliente.';
  const maTextarea = document.createElement('textarea');
  maTextarea.placeholder = 'Ex:\nClinica Sorriso | EAABw...token...\nOutra Empresa | EAABw...token2...';
  maTextarea.rows = 4;
  const maSalvar = document.createElement('button'); maSalvar.type = 'button'; maSalvar.textContent = 'Salvar Meta Ads';
  maSalvar.addEventListener('click', async () => {
    const linhas = maTextarea.value.split('\n').map((l) => l.trim()).filter(Boolean);
    const tokens = linhas.map((l) => {
      const [label, token] = l.split('|').map((p) => p?.trim());
      return { label: label || 'Conta', token: token || '' };
    }).filter((t) => t.token);
    try {
      const res = await fetch(`/api/admin/tenants/${id}/integracoes/metaads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ tokens }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      selecionarCliente(id, nome);
    } catch (err) {
      addBubble(`Erro salvando Meta Ads: ${err.message}`, 'system');
    }
  });
  metaAdsForm.append(maAviso, maTextarea, maSalvar);
  clienteIntegracoesPainel.appendChild(metaAdsForm);

  // adicionar 1 conta SEM apagar as outras (o servidor confere o token no Meta antes de guardar)
  const maAddForm = document.createElement('div');
  maAddForm.className = 'cliente-form';
  const maAddAviso = document.createElement('p');
  maAddAviso.className = 'agenda-vazia';
  maAddAviso.textContent = 'Adicionar uma conta (NÃO apaga as outras). Se o nome já existir, só troca o token dessa conta.';
  const maAddNome = document.createElement('input'); maAddNome.type = 'text'; maAddNome.placeholder = 'Nome da conta (ex: Sorria Rio Macaé 01)';
  const maAddToken = document.createElement('input'); maAddToken.type = 'password'; maAddToken.placeholder = 'Cole aqui o token de acesso'; maAddToken.autocomplete = 'off';
  const maAddBtn = document.createElement('button'); maAddBtn.type = 'button'; maAddBtn.textContent = 'Adicionar conta';
  const maAddMsg = document.createElement('p'); maAddMsg.className = 'agenda-vazia'; maAddMsg.hidden = true;
  maAddBtn.addEventListener('click', async () => {
    maAddBtn.disabled = true; maAddMsg.hidden = false; maAddMsg.textContent = 'Conferindo o token no Meta...';
    try {
      const res = await fetch(`/api/admin/tenants/${id}/integracoes/metaads/adicionar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ label: maAddNome.value, token: maAddToken.value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      maAddToken.value = '';
      maAddMsg.textContent = `✓ ${data.substituiu ? 'Token da conta atualizado' : 'Conta adicionada'}. Este token enxerga: ${data.contas.map((c) => `${c.nome} (${c.id})`).join('; ')}.${(data.jaExistiam || []).length ? ` Já existiam por outro token (não duplicam): ${data.jaExistiam.join('; ')}.` : ''} Agora são ${data.labels.length} token(s) conectado(s).`;
      metaAdsStatus.textContent = `${data.labels.length} conta(s) conectada(s): ${data.labels.join(', ')}`;
    } catch (err) {
      maAddMsg.textContent = `Não salvei: ${err.message}`;
    }
    maAddBtn.disabled = false;
  });
  maAddForm.append(maAddAviso, maAddNome, maAddToken, maAddBtn, maAddMsg);
  clienteIntegracoesPainel.appendChild(maAddForm);

  // ---- Trello ----
  const trelloLabel = document.createElement('label'); trelloLabel.className = 'auto-label'; trelloLabel.textContent = 'Trello';
  clienteIntegracoesPainel.appendChild(trelloLabel);
  const trelloStatus = document.createElement('p');
  trelloStatus.className = 'agenda-vazia';
  trelloStatus.textContent = resumo.trello ? 'Conectado.' : 'Nao conectado.';
  clienteIntegracoesPainel.appendChild(trelloStatus);

  const trelloForm = document.createElement('div');
  trelloForm.className = 'cliente-form';
  const trApiKey = document.createElement('input'); trApiKey.placeholder = 'API Key';
  const trToken = document.createElement('input'); trToken.placeholder = 'Token'; trToken.type = 'password';
  const trSalvar = document.createElement('button'); trSalvar.type = 'button'; trSalvar.textContent = 'Salvar Trello';
  trSalvar.addEventListener('click', async () => {
    try {
      const res = await fetch(`/api/admin/tenants/${id}/integracoes/trello`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ apiKey: trApiKey.value.trim(), token: trToken.value.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      selecionarCliente(id, nome);
    } catch (err) {
      addBubble(`Erro salvando Trello: ${err.message}`, 'system');
    }
  });
  trelloForm.append(trApiKey, trToken, trSalvar);
  clienteIntegracoesPainel.appendChild(trelloForm);

  // Gerador de Propostas NAO aparece aqui de proposito - um cliente comum da Lumia nao deve
  // ter nenhuma ligacao com esse produto. Quem e assinante do Gerador de Propostas e gerenciado
  // exclusivamente pela aba "Gerador de Propostas" (tenant_config.proposta_plano so e
  // preenchido por la, e listarTenants() ja exclui esses tenants desta lista de Clientes).

  // ---- Login e senha ----
  // a senha nunca fica visivel de novo depois de criada (guardada como hash irreversivel) -
  // o usuario e visivel/copiavel aqui, redefinir senha e o equivalente seguro de "trocar a senha"
  const loginLabel = document.createElement('label'); loginLabel.className = 'auto-label'; loginLabel.textContent = 'Login';
  clienteIntegracoesPainel.appendChild(loginLabel);
  const loginInfo = document.createElement('p');
  loginInfo.className = 'agenda-vazia';
  loginInfo.textContent = `usuário: ${username}`;
  loginInfo.appendChild(criarBotaoCopiarUsuario(username));
  clienteIntegracoesPainel.appendChild(loginInfo);

  const senhaLabel = document.createElement('label'); senhaLabel.className = 'auto-label'; senhaLabel.textContent = 'Redefinir senha de acesso';
  clienteIntegracoesPainel.appendChild(senhaLabel);
  const senhaForm = document.createElement('div');
  senhaForm.className = 'cliente-form';
  const novaSenhaInput = document.createElement('input'); novaSenhaInput.placeholder = 'Nova senha'; novaSenhaInput.type = 'password';
  const senhaSalvar = document.createElement('button'); senhaSalvar.type = 'button'; senhaSalvar.textContent = 'Redefinir senha';
  senhaSalvar.addEventListener('click', async () => {
    if (!novaSenhaInput.value) return;
    try {
      const res = await fetch(`/api/admin/tenants/${id}/senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ novaSenha: novaSenhaInput.value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
      novaSenhaInput.value = '';
      addBubble(`Senha de "${nome}" redefinida.`, 'system');
    } catch (err) {
      addBubble(`Erro redefinindo senha: ${err.message}`, 'system');
    }
  });
  senhaForm.appendChild(adicionarOlhinho(novaSenhaInput));
  senhaForm.append(senhaSalvar, criarBotaoVerSenha(id, nome));
  clienteIntegracoesPainel.appendChild(senhaForm);

  // ---- Periodo de Acesso (contratacao) ----
  const acessoLabel = document.createElement('label'); acessoLabel.className = 'auto-label'; acessoLabel.textContent = 'Período de Acesso (contratação)';
  clienteIntegracoesPainel.appendChild(acessoLabel);
  const acessoStatus = document.createElement('p');
  acessoStatus.className = 'agenda-vazia';
  acessoStatus.textContent = 'Carregando...';
  clienteIntegracoesPainel.appendChild(acessoStatus);

  const acessoForm = document.createElement('div');
  acessoForm.className = 'cliente-form';
  const acessoSelect = document.createElement('select');
  const optVital = document.createElement('option'); optVital.value = ''; optVital.textContent = 'Vitalício';
  acessoSelect.appendChild(optVital);
  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement('option');
    opt.value = String(m);
    opt.textContent = m === 1 ? '1 mês' : `${m} meses`;
    acessoSelect.appendChild(opt);
  }
  const acessoSalvar = document.createElement('button'); acessoSalvar.type = 'button'; acessoSalvar.textContent = 'Renovar/Definir acesso';
  acessoSalvar.addEventListener('click', async () => {
    try {
      const r = await fetch(`/api/admin/tenants/${id}/acesso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ meses: acessoSelect.value || null }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      carregarClientes();
      selecionarCliente(id, nome);
    } catch (err) {
      addBubble(`Erro definindo acesso: ${err.message}`, 'system');
    }
  });
  acessoForm.append(acessoSelect, acessoSalvar);
  clienteIntegracoesPainel.appendChild(acessoForm);

  (async () => {
    try {
      const r = await fetch('/api/admin/tenants', { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      const t = (d.tenants || []).find((x) => x.id === id);
      if (!t) return;
      if (!t.acesso_expira_em) {
        acessoStatus.textContent = 'Acesso atual: Vitalício';
      } else {
        const dataExpira = new Date(t.acesso_expira_em);
        acessoStatus.textContent = dataExpira.getTime() < Date.now()
          ? `Acesso expirado em ${dataExpira.toLocaleDateString('pt-BR')} - bloqueado`
          : `Acesso atual: até ${dataExpira.toLocaleDateString('pt-BR')}`;
      }
    } catch (e) {}
  })();

  // ---- Abas/recursos liberados pra esse cliente ----
  const tabsLabel = document.createElement('label'); tabsLabel.className = 'auto-label'; tabsLabel.textContent = 'Abas/recursos liberados';
  clienteIntegracoesPainel.appendChild(tabsLabel);
  const tabsAviso = document.createElement('p');
  tabsAviso.className = 'agenda-vazia';
  tabsAviso.textContent = 'Nenhuma marcada = tudo liberado (padrão). Marque só pra restringir.';
  clienteIntegracoesPainel.appendChild(tabsAviso);

  const TABS_LABELS = { painel: 'Painel (Lumia/Chat)', agenda: 'Agenda', whatsapp: 'WhatsApp', crm: 'CRM', auto: 'Auto Atendimento', followUp: 'Follow Up', aniversariantes: 'Aniversariantes', gestaoGeral: 'Lumia Gestão Geral (app de gestão)', followUpInteligente: 'Follow Up Inteligente', funilFollowUp: 'Funil Follow Up', indicacoes: 'Indicações', resgateOrcamentos: 'Resgate de orçamentos', escalaDentistas: 'Escala dos Dentistas', conciencia: 'ConciencIA (pessoal)', disparos: 'Disparos', relatorios: 'Relatórios', geradorRelatorios: 'Gerador de Relatórios', integracoes: 'Integrações', instagram: 'Instagram' };
  const tabsForm = document.createElement('div');
  tabsForm.className = 'cliente-form';
  const tabsCheckboxes = {};
  for (const chave of Object.keys(TABS_LABELS)) {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text);';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = chave;
    tabsCheckboxes[chave] = cb;
    wrap.appendChild(cb);
    wrap.appendChild(document.createTextNode(TABS_LABELS[chave]));
    tabsForm.appendChild(wrap);
  }
  const tabsSalvar = document.createElement('button'); tabsSalvar.type = 'button'; tabsSalvar.textContent = 'Salvar Abas Liberadas';
  tabsSalvar.addEventListener('click', async () => {
    const marcadas = Object.keys(tabsCheckboxes).filter((k) => tabsCheckboxes[k].checked);
    try {
      const r = await fetch(`/api/admin/tenants/${id}/tabs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ tabs: marcadas }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      addBubble(`Abas de "${nome}" atualizadas.`, 'system');
    } catch (err) {
      addBubble(`Erro salvando abas: ${err.message}`, 'system');
    }
  });
  tabsForm.appendChild(tabsSalvar);
  clienteIntegracoesPainel.appendChild(tabsForm);

  (async () => {
    try {
      const r = await fetch(`/api/admin/tenants/${id}/tabs`, { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      const habilitadas = Array.isArray(d.tabsHabilitadas) && d.tabsHabilitadas.length ? d.tabsHabilitadas : null;
      for (const chave of Object.keys(tabsCheckboxes)) {
        tabsCheckboxes[chave].checked = habilitadas ? habilitadas.includes(chave) : true;
      }
    } catch (e) {}
  })();

  // ---- Beneficio: cliente pode criar logins de colaborador pra propria equipe ----
  const colabLabel = document.createElement('label'); colabLabel.className = 'auto-label'; colabLabel.textContent = 'Colaboradores (login extra pra equipe do cliente)';
  clienteIntegracoesPainel.appendChild(colabLabel);
  const colabAviso = document.createElement('p');
  colabAviso.className = 'agenda-vazia';
  colabAviso.textContent = 'Quando ligado, o proprio cliente pode criar logins extras (ex: recepcionista) com acesso completo a conta dele, na aba Integracoes.';
  clienteIntegracoesPainel.appendChild(colabAviso);
  const colabToggleWrap = document.createElement('label');
  colabToggleWrap.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text);margin:6px 0;';
  const colabToggle = document.createElement('input');
  colabToggle.type = 'checkbox';
  colabToggle.disabled = true;
  const colabToggleTexto = document.createElement('span');
  colabToggleTexto.textContent = 'Carregando...';
  colabToggleTexto.textContent = colabToggle.checked ? 'Permitido' : 'Nao permitido';
  colabToggle.addEventListener('change', async () => {
    colabToggle.disabled = true;
    try {
      const r = await fetch(`/api/admin/tenants/${id}/permite-colaboradores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ permitido: colabToggle.checked }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      colabToggleTexto.textContent = colabToggle.checked ? 'Permitido' : 'Nao permitido';
      addBubble(`Colaboradores ${colabToggle.checked ? 'liberados' : 'bloqueados'} pra "${nome}".`, 'system');
    } catch (err) {
      colabToggle.checked = !colabToggle.checked;
      addBubble(`Erro: ${err.message}`, 'system');
    } finally {
      colabToggle.disabled = false;
    }
  });
  colabToggleWrap.appendChild(colabToggle);
  colabToggleWrap.appendChild(colabToggleTexto);
  clienteIntegracoesPainel.appendChild(colabToggleWrap);

  (async () => {
    try {
      const r = await fetch('/api/admin/tenants', { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      const t = (d.tenants || []).find((x) => x.id === id);
      colabToggle.checked = !!t?.permite_colaboradores;
      colabToggleTexto.textContent = colabToggle.checked ? 'Permitido' : 'Nao permitido';
    } catch (e) {
      colabToggleTexto.textContent = 'Erro ao carregar';
    } finally {
      colabToggle.disabled = false;
    }
  })();

  // ---- Cerebro de IA (recurso pago a parte - desligado ate liberar aqui) ----
  const cerebroLabel = document.createElement('label'); cerebroLabel.className = 'auto-label'; cerebroLabel.textContent = 'Cérebro de IA (recurso pago)';
  clienteIntegracoesPainel.appendChild(cerebroLabel);
  const cerebroWrap = document.createElement('label');
  cerebroWrap.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text);margin-bottom:10px;cursor:pointer;';
  const cerebroCb = document.createElement('input');
  cerebroCb.type = 'checkbox';
  cerebroCb.disabled = true;
  cerebroWrap.appendChild(cerebroCb);
  cerebroWrap.appendChild(document.createTextNode('Liberar a aba Cérebro (memória compartilhada entre IAs) pra esse cliente'));
  clienteIntegracoesPainel.appendChild(cerebroWrap);
  cerebroCb.addEventListener('change', async () => {
    const liberado = cerebroCb.checked;
    try {
      const r = await fetch(`/api/admin/tenants/${id}/cerebro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ liberado }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      addBubble(`Cérebro ${liberado ? 'liberado' : 'bloqueado'} pra "${nome}".`, 'system');
    } catch (err) {
      cerebroCb.checked = !liberado;
      addBubble(`Erro alterando o Cérebro: ${err.message}`, 'system');
    }
  });
  (async () => {
    try {
      const r = await fetch(`/api/admin/tenants/${id}/cerebro`, { headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      cerebroCb.checked = !!d.liberado;
      cerebroCb.disabled = false;
    } catch (e) {}
  })();

  // ---- Apagar cliente (marca pra exclusao - so apaga de verdade depois de 30 dias, da pra
  // restaurar ate la na propria lista) ----
  const apagarLabel = document.createElement('label'); apagarLabel.className = 'auto-label'; apagarLabel.textContent = 'Zona de risco';
  clienteIntegracoesPainel.appendChild(apagarLabel);
  const apagarBtn = document.createElement('button');
  apagarBtn.type = 'button';
  apagarBtn.textContent = `Apagar "${nome}"`;
  apagarBtn.style.cssText = 'background:rgba(220,38,38,0.16);border:1px solid rgba(220,38,38,0.5);color:#f87171;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:600;cursor:pointer;';
  apagarBtn.addEventListener('click', async () => {
    const confirmado = confirm(`Apagar "${nome}"? O acesso dele e desativado na hora, e os dados ficam guardados por 30 dias (da pra restaurar na lista) antes de serem apagados de vez.`);
    if (!confirmado) return;
    try {
      const r = await fetch(`/api/admin/tenants/${id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      clienteSelecionadoId = null;
      clienteIntegracoesPainel.textContent = '';
      const msg = document.createElement('p');
      msg.className = 'agenda-vazia';
      msg.textContent = 'Selecione um cliente na lista pra ver/configurar as integrações dele.';
      clienteIntegracoesPainel.appendChild(msg);
      carregarClientes();
    } catch (err) {
      addBubble(`Erro apagando cliente: ${err.message}`, 'system');
    }
  });
  clienteIntegracoesPainel.appendChild(apagarBtn);

  clienteIntegracoesPainel.appendChild(criarBotaoApagarDefinitivo(id, nome, () => {
    clienteSelecionadoId = null;
    clienteIntegracoesPainel.textContent = '';
    const msg = document.createElement('p');
    msg.className = 'agenda-vazia';
    msg.textContent = 'Selecione um cliente na lista pra ver/configurar as integrações dele.';
    clienteIntegracoesPainel.appendChild(msg);
    carregarClientes();
  }));
}

// ---------- Follow Up Inteligente (cards de follow-up por etapa do funil) ----------

const fuiAtivo = document.getElementById('fuiAtivo');
const fuiAtivoLabel = document.getElementById('fuiAtivoLabel');
const fuiHoraInicio = document.getElementById('fuiHoraInicio');
const fuiHoraFim = document.getElementById('fuiHoraFim');
const fuiPromptGeral = document.getElementById('fuiPromptGeral');
const fuiSalvar = document.getElementById('fuiSalvar');
const fuiErro = document.getElementById('fuiErro');
const fuiLista = document.getElementById('fuiLista');
const fuiReforcoAtivo = document.getElementById('fuiReforcoAtivo');
const fuiHoraManha = document.getElementById('fuiHoraManha');
const fuiHoraTarde = document.getElementById('fuiHoraTarde');
const fuiCriar = document.getElementById('fuiCriar');
let fuiEtapas = []; // etapas do funil que aceitam follow-up (vem da API)

fuiAtivo.addEventListener('change', () => { fuiAtivoLabel.textContent = fuiAtivo.checked ? 'Ativado' : 'Desativado'; });

async function carregarFollowUpInteligente() {
  fuiErro.hidden = true;
  try {
    const res = await fetch('/api/fu-inteligente/config', { headers: { 'x-app-password': appPassword } });
    const c = await res.json();
    if (!res.ok) throw new Error(c.erro || 'erro desconhecido');
    fuiAtivo.checked = !!c.ativo;
    fuiAtivoLabel.textContent = c.ativo ? 'Ativado' : 'Desativado';
    fuiHoraInicio.value = c.horaInicio || '08:00';
    fuiHoraFim.value = c.horaFim || '20:00';
    fuiReforcoAtivo.checked = c.reforcoAtivo !== false;
    fuiHoraManha.value = c.horaManha || '09:00';
    fuiHoraTarde.value = c.horaTarde || '14:00';
    fuiPromptGeral.value = c.promptGeral || '';
    fuiModeloFaltosos = c.modeloFaltosos || null;
    limparPendente(fuiSalvar);
  } catch (err) {
    fuiErro.textContent = `Nao consegui carregar a configuracao: ${err.message}`;
    fuiErro.hidden = false;
  }
  carregarCardsFollowUpInteligente();
  if (window.lcCarregar) window.lcCarregar();
}

rastrearAlteracoes(fuiSalvar, [fuiAtivo, fuiHoraInicio, fuiHoraFim, fuiPromptGeral, fuiReforcoAtivo, fuiHoraManha, fuiHoraTarde]);
fuiSalvar.addEventListener('click', async () => {
  fuiErro.hidden = true;
  fuiSalvar.disabled = true;
  try {
    const res = await fetch('/api/fu-inteligente/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ ativo: fuiAtivo.checked, horaInicio: fuiHoraInicio.value, horaFim: fuiHoraFim.value, promptGeral: fuiPromptGeral.value.trim(), reforcoAtivo: fuiReforcoAtivo.checked, horaManha: fuiHoraManha.value, horaTarde: fuiHoraTarde.value }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    marcarSalvo(fuiSalvar, 'Configurações do Follow Up Inteligente salvas');
  } catch (err) {
    fuiErro.textContent = err.message;
    fuiErro.hidden = false;
  } finally {
    fuiSalvar.disabled = false;
  }
});

// reparte N mensagens ao longo de D dias (ex: 5 msgs em 5 dias = dias 1,2,3,4,5)
function fuiDistribuirDias(qtd, duracao) {
  const dias = [];
  for (let k = 1; k <= qtd; k++) dias.push(Math.max(0, Math.round((k * duracao) / qtd)));
  return dias;
}

async function carregarCardsFollowUpInteligente() {
  fuiLista.textContent = '';
  try {
    const res = await fetch('/api/fu-inteligente/cards', { headers: { 'x-app-password': appPassword } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
    fuiEtapas = data.etapas || [];
    if (!data.cards.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.id = 'fuiVazio';
      vazio.textContent = 'Nenhum follow-up criado ainda. Clique em "+ Criar" pra começar.';
      fuiLista.appendChild(vazio);
    }
    for (const card of data.cards) fuiLista.appendChild(criarCardFollowUpInteligente(card));
  } catch (err) {
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os follow-ups: ${err.message}`;
    fuiLista.appendChild(erro);
  }
}

let fuiModeloFaltosos = null;
// cartao pronto para leads que faltaram: etapa "Nao compareceu", 1 tentativa por dia por 10 dias e a instrucao recomendada
document.getElementById('fuiCriarFaltosos').addEventListener('click', () => {
  if (!fuiModeloFaltosos) { mostrarAviso('Não consegui carregar o modelo agora. Atualize a aba e tente de novo.', 'erro'); return; }
  document.getElementById('fuiVazio')?.remove();
  const m = fuiModeloFaltosos;
  const novo = { id: null, etapas: [...m.etapas], diasEnvio: fuiDistribuirDias(m.quantidade, m.duracaoDias), duracaoDias: m.duracaoDias, instrucoes: m.instrucoes, pararSeResponder: true, inicioImediato: false, ativo: true, emAndamento: 0, enviadas: 0 };
  const card = criarCardFollowUpInteligente(novo);
  fuiLista.prepend(card);
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  mostrarAviso('Modelo para faltosos carregado: confira e clique em Salvar no cartão', 'ok');
});

fuiCriar.addEventListener('click', () => {
  document.getElementById('fuiVazio')?.remove();
  const novo = { id: null, etapas: [], diasEnvio: fuiDistribuirDias(5, 5), duracaoDias: 5, instrucoes: '', pararSeResponder: true, inicioImediato: false, ativo: true, emAndamento: 0, enviadas: 0 };
  const card = criarCardFollowUpInteligente(novo);
  fuiLista.prepend(card);
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

function criarCardFollowUpInteligente(dados) {
  const estado = {
    id: dados.id, etapas: [...dados.etapas], diasEnvio: [...dados.diasEnvio], duracaoDias: dados.duracaoDias,
    instrucoes: dados.instrucoes || '', pararSeResponder: dados.pararSeResponder, inicioImediato: !!dados.inicioImediato, ativo: dados.ativo,
    arquivos: [...(dados.arquivos || [])],
    intervalosHoras: [...(dados.intervalosHoras || [])],
  };
  const silencio = dados.modo === 'silencio'; // gatilho: horas sem resposta, em vez de dias na etapa
  const nomeEtapa = (id) => fuiEtapas.find((e) => e.id === id)?.nome || id;

  const card = document.createElement('div');
  card.className = 'auto-aviso relatorio-config-card fui-card';

  // ----- cabecalho: titulo (etapas escolhidas + resumo), liga/desliga e apagar -----
  const cab = document.createElement('div');
  cab.className = 'fui-cab';
  const tituloWrap = document.createElement('div');
  const titulo = document.createElement('div');
  titulo.className = 'relatorio-config-titulo';
  const resumo = document.createElement('div');
  resumo.className = 'fui-resumo';
  tituloWrap.appendChild(titulo);
  tituloWrap.appendChild(resumo);
  cab.appendChild(tituloWrap);

  const acoes = document.createElement('div');
  acoes.className = 'fui-acoes';
  const switchLabel = document.createElement('label');
  switchLabel.className = 'auto-switch';
  const ativoCb = document.createElement('input');
  ativoCb.type = 'checkbox';
  ativoCb.checked = estado.ativo;
  const track = document.createElement('span');
  track.className = 'auto-switch-track';
  const thumb = document.createElement('span');
  thumb.className = 'auto-switch-thumb';
  track.appendChild(thumb);
  switchLabel.appendChild(ativoCb);
  switchLabel.appendChild(track);
  acoes.appendChild(switchLabel);
  const lixo = document.createElement('button');
  lixo.type = 'button';
  lixo.className = 'fui-lixo';
  lixo.title = 'Apagar follow-up';
  lixo.textContent = '🗑';
  acoes.appendChild(lixo);
  cab.appendChild(acoes);
  card.appendChild(cab);

  const atualizarCabecalho = () => {
    titulo.textContent = estado.etapas.length ? estado.etapas.map(nomeEtapa).join(', ') : 'Novo follow-up';
    const partes = [silencio ? `${estado.diasEnvio.length} msgs quando o lead para de responder` : `${estado.diasEnvio.length} msgs / ${estado.duracaoDias} dias`];
    if (dados.instancias?.length) partes.push(`só ${dados.instancias.join(', ')}`);
    if (dados.id) partes.push(`${dados.emAndamento} lead(s) em andamento`, `${dados.enviadas} enviada(s)`);
    resumo.textContent = partes.join(' · ');
  };

  // ----- etapas do funil alvo -----
  const rotEtapas = document.createElement('label');
  rotEtapas.className = 'auto-label';
  rotEtapas.textContent = 'Etapas do funil alvo';
  card.appendChild(rotEtapas);
  const grade = document.createElement('div');
  grade.className = 'fui-etapas';
  for (const etapa of fuiEtapas) {
    const item = document.createElement('label');
    item.className = 'fui-etapa-item';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = estado.etapas.includes(etapa.id);
    cb.addEventListener('change', () => {
      estado.etapas = cb.checked ? [...estado.etapas, etapa.id] : estado.etapas.filter((e) => e !== etapa.id);
      atualizarCabecalho();
    });
    item.appendChild(cb);
    item.appendChild(document.createTextNode(etapa.nome));
    grade.appendChild(item);
  }
  card.appendChild(grade);

  // ----- quantidade de mensagens + duracao -----
  const linha = document.createElement('div');
  linha.className = 'auto-upload-row fui-numeros';
  const colQtd = document.createElement('div');
  const rotQtd = document.createElement('label');
  rotQtd.className = 'auto-label';
  rotQtd.textContent = 'Quantidade de mensagens';
  const qtdInput = document.createElement('input');
  qtdInput.type = 'number';
  qtdInput.min = '1';
  qtdInput.max = '30';
  qtdInput.className = 'relatorio-config-select';
  qtdInput.value = estado.diasEnvio.length;
  colQtd.appendChild(rotQtd);
  colQtd.appendChild(qtdInput);
  const colDur = document.createElement('div');
  const rotDur = document.createElement('label');
  rotDur.className = 'auto-label';
  rotDur.textContent = 'Duração (dias)';
  const durInput = document.createElement('input');
  durInput.type = 'number';
  durInput.min = '1';
  durInput.max = '365';
  durInput.className = 'relatorio-config-select';
  durInput.value = estado.duracaoDias;
  colDur.appendChild(rotDur);
  colDur.appendChild(durInput);
  linha.appendChild(colQtd);
  linha.appendChild(colDur);
  linha.hidden = silencio;
  card.appendChild(linha);

  // ----- em que dia cada mensagem sai (editavel) -----
  const rotDias = document.createElement('label');
  rotDias.className = 'auto-label';
  rotDias.textContent = silencio
    ? `Horas de espera de cada mensagem (a 1ª conta da nossa última mensagem sem resposta; as outras, da mensagem anterior) e anexos.${dados.perdidoAposHoras ? ` Sem resposta ${dados.perdidoAposHoras} h depois da última, vai para Perdido.` : ''}`
    : 'Dia de envio de cada mensagem (contado a partir da entrada do lead na etapa) e anexos de cada uma';
  card.appendChild(rotDias);
  const diasWrap = document.createElement('div');
  diasWrap.className = 'fui-dias';
  card.appendChild(diasWrap);
  const desenharDias = () => {
    diasWrap.textContent = '';
    estado.diasEnvio.forEach((dia, i) => {
      const linhaMsg = document.createElement('div');
      linhaMsg.className = 'fui-msg';

      const chip = document.createElement('label');
      chip.className = 'fui-dia';
      chip.appendChild(document.createTextNode(`${i + 1}ª · ${silencio ? 'horas' : 'dia'} `));
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.min = silencio ? '1' : '0';
      inp.max = silencio ? '8760' : '365';
      inp.value = silencio ? estado.intervalosHoras[i] : dia;
      inp.addEventListener('input', () => { (silencio ? estado.intervalosHoras : estado.diasEnvio)[i] = Number(inp.value); });
      chip.appendChild(inp);
      linhaMsg.appendChild(chip);

      // anexos dessa mensagem (audio, imagem, PDF ou video curto) - saem logo depois do texto
      const anexos = document.createElement('div');
      anexos.className = 'fui-anexos';
      for (const arq of estado.arquivos.filter((a) => a.ordem === i)) {
        const item = document.createElement('span');
        item.className = 'fui-anexo';
        const icone = arq.tipo.startsWith('audio/') ? '🎧' : arq.tipo.startsWith('image/') ? '🖼' : arq.tipo.startsWith('video/') ? '🎬' : '📄';
        item.textContent = `${icone} ${arq.nome} (${formatarTamanho(arq.tamanho)}) `;
        const x = document.createElement('button');
        x.type = 'button';
        x.textContent = '✕';
        x.title = 'Remover anexo';
        x.addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/fu-inteligente/arquivos/${arq.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
            if (!res.ok) throw new Error((await res.json()).erro || 'erro desconhecido');
            estado.arquivos = estado.arquivos.filter((a) => a.id !== arq.id);
            desenharDias();
          } catch (err) {
            mostrarAviso(`Não consegui remover o anexo: ${err.message}`, 'erro');
          }
        });
        item.appendChild(x);
        anexos.appendChild(item);
      }
      const arquivoInput = document.createElement('input');
      arquivoInput.type = 'file';
      arquivoInput.accept = 'audio/*,image/*,video/*,application/pdf';
      arquivoInput.hidden = true;
      const anexarBtn = document.createElement('button');
      anexarBtn.type = 'button';
      anexarBtn.className = 'fui-anexar';
      anexarBtn.textContent = '📎 Anexar';
      anexarBtn.addEventListener('click', () => {
        if (!estado.id) return mostrarAviso('Salve o follow-up primeiro pra anexar arquivos nas mensagens.', 'erro');
        arquivoInput.click();
      });
      arquivoInput.addEventListener('change', async () => {
        const file = arquivoInput.files[0];
        arquivoInput.value = '';
        if (!file) return;
        if (file.size > 12 * 1024 * 1024) return mostrarAviso('Arquivo grande demais - o máximo é 12 MB.', 'erro');
        anexarBtn.disabled = true;
        anexarBtn.textContent = 'Enviando...';
        try {
          const base64 = await arquivoParaBase64(file);
          const res = await fetch(`/api/fu-inteligente/cards/${estado.id}/arquivos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
            body: JSON.stringify({ ordem: i, nomeArquivo: file.name, mediaType: file.type || 'application/octet-stream', base64 }),
          });
          const d = await res.json();
          if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
          estado.arquivos.push(d.arquivo);
          desenharDias();
        } catch (err) {
          mostrarAviso(`Não consegui anexar: ${err.message}`, 'erro');
          anexarBtn.disabled = false;
          anexarBtn.textContent = '📎 Anexar';
        }
      });
      anexos.appendChild(arquivoInput);
      anexos.appendChild(anexarBtn);
      linhaMsg.appendChild(anexos);
      diasWrap.appendChild(linhaMsg);
    });
  };
  const redistribuir = () => {
    const qtd = Math.min(30, Math.max(1, Math.round(Number(qtdInput.value) || 1)));
    const dur = Math.min(365, Math.max(1, Math.round(Number(durInput.value) || 1)));
    estado.duracaoDias = dur;
    estado.diasEnvio = fuiDistribuirDias(qtd, dur);
    desenharDias();
    atualizarCabecalho();
  };
  qtdInput.addEventListener('change', redistribuir);
  durInput.addEventListener('change', redistribuir);

  // ----- instrucoes (+ gerar sugestao) -----
  const instrCab = document.createElement('div');
  instrCab.className = 'fui-topo';
  const rotInstr = document.createElement('label');
  rotInstr.className = 'auto-label';
  rotInstr.textContent = 'Instruções de follow-up';
  const sugBtn = document.createElement('button');
  sugBtn.type = 'button';
  sugBtn.textContent = '✨ Gerar Sugestão';
  instrCab.appendChild(rotInstr);
  instrCab.appendChild(sugBtn);
  card.appendChild(instrCab);
  const instr = document.createElement('textarea');
  instr.style.minHeight = '120px';
  instr.placeholder = 'Ex: 1 mensagem curta e natural (1-3 frases). Reforce a data agendada e o endereço. Nunca use o nome do paciente.';
  instr.value = estado.instrucoes;
  instr.addEventListener('input', () => { estado.instrucoes = instr.value; });
  card.appendChild(instr);

  const pararLabel = document.createElement('label');
  pararLabel.className = 'fui-etapa-item';
  const pararCb = document.createElement('input');
  pararCb.type = 'checkbox';
  pararCb.checked = estado.pararSeResponder;
  pararCb.addEventListener('change', () => { estado.pararSeResponder = pararCb.checked; });
  pararLabel.appendChild(pararCb);
  pararLabel.appendChild(document.createTextNode('Parar os envios se o lead responder'));
  card.appendChild(pararLabel);

  const imedLabel = document.createElement('label');
  imedLabel.className = 'fui-etapa-item';
  const imedCb = document.createElement('input');
  imedCb.type = 'checkbox';
  imedCb.checked = estado.inicioImediato;
  imedCb.addEventListener('change', () => { estado.inicioImediato = imedCb.checked; });
  imedLabel.appendChild(imedCb);
  imedLabel.appendChild(document.createTextNode('Início imediato'));
  card.appendChild(imedLabel);
  const imedDica = document.createElement('p');
  imedDica.className = 'ct-info';
  imedDica.textContent = 'Todo lead que entrar nessas etapas recebe a 1ª mensagem na hora (dentro do horário de envio; fora dele, assim que abrir) e as próximas seguem os dias acima. Ao LIGAR esta opção e salvar, quem já está nas etapas e ainda não iniciou também começa agora, aos poucos (cerca de 1 minuto entre cada).';
  card.appendChild(imedDica);

  const erro = document.createElement('p');
  erro.className = 'agenda-erro';
  erro.hidden = true;
  card.appendChild(erro);
  const salvar = document.createElement('button');
  salvar.type = 'button';
  salvar.textContent = dados.id ? 'Salvar follow-up' : 'Criar follow-up';
  card.appendChild(salvar);

  const mostrarErro = (msg) => { erro.textContent = msg; erro.hidden = false; };

  ativoCb.addEventListener('change', () => { estado.ativo = ativoCb.checked; });

  sugBtn.addEventListener('click', async () => {
    erro.hidden = true;
    if (!estado.etapas.length) return mostrarErro('Escolha pelo menos uma etapa antes de gerar a sugestão.');
    sugBtn.disabled = true;
    sugBtn.textContent = 'Gerando...';
    try {
      const res = await fetch('/api/fu-inteligente/sugestao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ etapas: estado.etapas, diasEnvio: estado.diasEnvio, duracaoDias: estado.duracaoDias }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      instr.value = d.texto;
      estado.instrucoes = d.texto;
    } catch (err) {
      mostrarErro(`Não consegui gerar a sugestão: ${err.message}`);
    } finally {
      sugBtn.disabled = false;
      sugBtn.textContent = '✨ Gerar Sugestão';
    }
  });

  salvar.addEventListener('click', async () => {
    erro.hidden = true;
    salvar.disabled = true;
    try {
      const res = await fetch('/api/fu-inteligente/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({
          id: estado.id, etapas: estado.etapas, diasEnvio: estado.diasEnvio, duracaoDias: estado.duracaoDias,
          instrucoes: estado.instrucoes, pararSeResponder: estado.pararSeResponder, inicioImediato: estado.inicioImediato, ativo: estado.ativo, intervalosHoras: estado.intervalosHoras,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      mostrarAviso(dados.id ? 'Follow-up salvo' : 'Follow-up criado', 'ok');
      if (d.pendentes) {
        const q = d.pendentes === 1 ? '1 lead que já estava nas etapas e ainda não tinha iniciado' : `${d.pendentes} leads que já estavam nas etapas e ainda não tinham iniciado`;
        const extra = d.motivo === 'desligado' ? ' - mas o Follow Up Inteligente está DESATIVADO (ative nas configurações ao lado); quando ativar, eles começam sozinhos.'
          : d.motivo === 'fora_do_horario' ? ' - estamos fora do horário de envio; eles começam assim que abrir.' : ' vão receber a 1ª mensagem agora, aos poucos (cerca de 1 minuto entre cada).';
        mostrarAviso(`${q}${d.motivo ? '' : ''}${extra}`.replace('  ', ' '), d.motivo === 'desligado' ? 'erro' : 'ok');
      }
      carregarCardsFollowUpInteligente();
    } catch (err) {
      mostrarErro(err.message);
      salvar.disabled = false;
    }
  });

  lixo.addEventListener('click', async () => {
    if (!estado.id) { card.remove(); return; }
    if (!confirm('Apagar esse follow-up? As mensagens que ainda não saíram não serão mais enviadas.')) return;
    try {
      const res = await fetch(`/api/fu-inteligente/cards/${estado.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      carregarCardsFollowUpInteligente();
    } catch (err) {
      mostrarErro(err.message);
    }
  });

  atualizarCabecalho();
  desenharDias();
  return card;
}

// ---------- Operadores no CRM: quem atende cada lead + distribuicao ----------

const crmFiltroOperador = document.getElementById('crmFiltroOperador');
const crmConversaOperador = document.getElementById('crmConversaOperador');
const crmConversaAssumir = document.getElementById('crmConversaAssumir');
const crmDistribuicaoBtn = document.getElementById('crmDistribuicaoBtn');
const crmDistribuicaoModal = document.getElementById('crmDistribuicaoModal');
let crmUltimosDados = null;
let crmOperadores = { lista: [], euId: 0 };
// visao do operador (CRM e Conversas): '' todos | 'eu' | 'meuslivres' | 'livre' | 'op:ID' - guardada no navegador
let visaoOp = (() => { try { return localStorage.getItem('crmOperador') || ''; } catch { return ''; } })();
// a conta principal (dono) = visao completa (todas as conversas); cada operador filtra so o que e dele
function opcoesOperador(lista, euId) {
  const dono = lista.find((o) => o.id === 0);
  return [['', `${dono ? dono.nome : 'Principal'} (principal · todas)${euId === 0 ? ' (eu)' : ''}`], ...lista.filter((o) => o.id !== 0).map((o) => [`op:${o.id}`, o.id === euId ? `${o.nome} (eu)` : o.nome])];
}
function contatoNoOperador(c) {
  if (!visaoOp) return true;
  const sem = c.atendente_id === null || c.atendente_id === undefined;
  if (!meuEhDono && sem) return true; // colaborador: alem dos dele, a fila (leads sem operador) pra assumir
  const eu = minhaVisao.euId || crmOperadores.euId;
  if (visaoOp === 'livre') return sem;
  const id = visaoOp === 'eu' ? eu : (visaoOp === 'meuslivres' ? eu : Number(visaoOp.slice(3)));
  // lead sem operador pertence ao dono da conta (id 0, o "principal") - senao quase tudo sumia ao escolher o dono
  if (id === 0 || visaoOp === 'meuslivres') return sem || c.atendente_id === id;
  return c.atendente_id === id;
}
function aplicarVisaoOperador(v) {
  visaoOp = v;
  aplicarMenuPermitido();
  if (typeof tabFunilFu !== 'undefined' && !tabFunilFu.hidden) ffuDesenhar();
  try { localStorage.setItem('crmOperador', v); } catch { /* sem storage */ }
  crmFiltroOperador.value = v;
  if (typeof visaoOperadorSel !== 'undefined') visaoOperadorSel.value = v;
  if (crmUltimosDados) renderizarCrmBoard(crmUltimosDados.etapas || [], crmFiltrarPorOperador(crmUltimosDados.contatos || []));
  if (cvContatos.length) { renderizarListaConversas(); atualizarBadgeConversas(cvContatos.filter((c) => c.nao_lida && c.id !== cvAberto?.id && (!cvInstancia.value || c.instancia === cvInstancia.value) && contatoNoOperador(c)).length); }
}

async function carregarOperadoresCrm() {
  try {
    const res = await fetch('/api/crm/operadores', { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) return;
    const mudou = JSON.stringify(d.operadores) !== JSON.stringify(crmOperadores.lista);
    crmOperadores = { lista: d.operadores, euId: d.euId };
    if (mudou || crmFiltroOperador.options.length <= 1) preencherSeletoresOperador();
  } catch { /* segue sem a lista */ }
}

function preencherSeletoresOperador() {
  crmFiltroOperador.hidden = !meuEhDono; // so o acesso principal troca de visao entre operadores
  const filtroAtual = crmFiltroOperador.value;
  crmFiltroOperador.textContent = '';
  const opcoes = opcoesOperador(crmOperadores.lista, minhaVisao.euId || crmOperadores.euId);
  for (const [valor, texto] of opcoes) crmFiltroOperador.add(new Option(texto, valor));
  crmFiltroOperador.value = visaoOp;
  const atual = crmConversaOperador.value;
  crmConversaOperador.textContent = '';
  crmConversaOperador.add(new Option('Sem operador', ''));
  for (const o of crmOperadores.lista) crmConversaOperador.add(new Option(o.nome, String(o.id)));
  crmConversaOperador.value = atual;
}

function crmFiltrarPorOperador(contatos) {
  if (crmFiltroNumero.value) contatos = contatos.filter((c) => c.instancia === crmFiltroNumero.value);
  return visaoOp ? contatos.filter(contatoNoOperador) : contatos;
}
// ---- funil exclusivo por numero de WhatsApp (setores diferentes nao misturam leads) ----
const crmFiltroNumero = document.getElementById('crmFiltroNumero');
const crmFuiClinicorp = document.getElementById('crmFuiClinicorp');
let crmFuiEstado = null;
function numeroSalvo() { try { return localStorage.getItem('crmNumero'); } catch { return null; } }
function numeroSalvar(v) { try { localStorage.setItem('crmNumero', v); } catch { /* sem storage */ } }
// preenche um seletor de numero (CRM/Contatos/Disparos compartilham a escolha); com 2+ numeros abre num so
function numeroPreencher(select, instancias, ativa) {
  const lista = [...new Set(instancias.filter(Boolean))].sort();
  const salvo = select.dataset.iniciado ? select.value : numeroSalvo();
  select.textContent = '';
  select.add(new Option('Todos os números', ''));
  for (const i of lista) select.add(new Option(i.startsWith('ig:') ? `Instagram @${i.slice(3)}` : i, i));
  let escolha = salvo === null ? (lista.length > 1 ? (ativa || lista[0]) : '') : salvo;
  if (escolha && !lista.includes(escolha)) escolha = '';
  select.value = escolha;
  select.dataset.iniciado = '1';
  select.hidden = lista.length < 2;
}
function crmLerNumeroSalvo() { try { return localStorage.getItem('crmNumero'); } catch { return null; } }

function crmPreencherNumeros(contatos, instanciaAtiva) {
  const instancias = [...new Set([...(contatos || []).map((c) => c.instancia), instanciaAtiva].filter(Boolean))].sort();
  const salvo = crmFiltroNumero.dataset.iniciado ? crmFiltroNumero.value : crmLerNumeroSalvo();
  crmFiltroNumero.textContent = '';
  crmFiltroNumero.add(new Option('Todos os números', ''));
  for (const i of instancias) crmFiltroNumero.add(new Option(i.startsWith('ig:') ? `Instagram @${i.slice(3)}` : i, i));
  // com 2+ numeros o funil abre ja num numero so (o ultimo escolhido, ou o ativo) pra nao misturar leads
  let escolha = salvo === null ? (instancias.length > 1 ? (instanciaAtiva || instancias[0]) : '') : salvo;
  if (escolha && !instancias.includes(escolha)) escolha = '';
  crmFiltroNumero.value = escolha;
  crmFiltroNumero.dataset.iniciado = '1';
  crmFiltroNumero.hidden = instancias.length < 2;
}

crmFiltroNumero.addEventListener('change', () => {
  numeroSalvar(crmFiltroNumero.value);
  if (crmUltimosDados) renderizarCrmBoard(crmUltimosDados.etapas || [], crmFiltrarPorOperador(crmUltimosDados.contatos || []));
  crmCarregarFuiClinicorp();
});

// botao "Follow Up Inteligente": liga/desliga, por numero, a automacao Clinicorp -> coluna Follow Up
async function crmCarregarFuiClinicorp() {
  try {
    const q = crmFiltroNumero.value ? `?instancia=${encodeURIComponent(crmFiltroNumero.value)}` : '';
    const res = await fetch(`/api/crm/clinicorp-followup${q}`, { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok || !d.disponivel) { crmFuiClinicorp.hidden = true; return; }
    crmFuiEstado = d;
    crmFuiClinicorp.hidden = false;
    crmFuiClinicorp.textContent = `Follow Up Inteligente: ${d.ativo ? 'Ligado' : 'Desligado'}`;
    crmFuiClinicorp.classList.toggle('crm-btn-ligado', !!d.ativo);
    crmFuiClinicorp.title = `Automação Clinicorp → Follow Up do CRM para o número ${d.instancia}. Clique pra ${d.ativo ? 'desligar' : 'ligar'}.`;
  } catch { crmFuiClinicorp.hidden = true; }
}
crmFuiClinicorp.addEventListener('click', async () => {
  if (!crmFuiEstado) return;
  try {
    const res = await fetch('/api/crm/clinicorp-followup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ instancia: crmFuiEstado.instancia, ativo: !crmFuiEstado.ativo }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
  } catch (err) { alert(`Não consegui alterar: ${err.message}`); }
  crmCarregarFuiClinicorp();
});

crmFiltroOperador.addEventListener('change', () => aplicarVisaoOperador(crmFiltroOperador.value));

function crmAtualizarOperadorConversa() {
  if (!crmContatoAberto) return;
  const id = crmContatoAberto.atendente_id;
  crmConversaOperador.value = id === null || id === undefined ? '' : String(id);
  crmConversaAssumir.hidden = id === crmOperadores.euId && id !== null && id !== undefined;
}

async function crmDefinirOperador(operadorId) {
  if (!crmContatoAberto) return;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/atendente`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ operadorId }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    const op = crmOperadores.lista.find((o) => o.id === operadorId);
    crmContatoAberto.atendente_id = operadorId;
    crmContatoAberto.atendente_nome = op ? op.nome : null;
    crmAtualizarOperadorConversa();
    carregarCrm();
  } catch (err) {
    crmConversaErro.textContent = err.message;
    crmConversaErro.hidden = false;
  }
}
crmConversaOperador.addEventListener('change', () => crmDefinirOperador(crmConversaOperador.value === '' ? null : Number(crmConversaOperador.value)));
crmConversaAssumir.addEventListener('click', () => crmDefinirOperador(crmOperadores.euId));

// ----- painel de distribuicao automatica -----
const crmDistAtivo = document.getElementById('crmDistAtivo');
const crmDistAtivoLabel = document.getElementById('crmDistAtivoLabel');
const crmDistOperadores = document.getElementById('crmDistOperadores');
const crmDistRegras = document.getElementById('crmDistRegras');
const crmDistErro = document.getElementById('crmDistErro');
crmDistAtivo.addEventListener('change', () => { crmDistAtivoLabel.textContent = crmDistAtivo.checked ? 'Ativada' : 'Desativada'; });

function crmDistLinhaRegra(regra) {
  const linha = document.createElement('div');
  linha.className = 'crm-dist-regra';
  const campanha = document.createElement('input');
  campanha.type = 'text';
  campanha.placeholder = 'Nome (ou parte) da campanha';
  campanha.value = regra?.campanha || '';
  const operador = document.createElement('select');
  for (const o of crmOperadores.lista) operador.add(new Option(o.nome, String(o.id)));
  if (regra) operador.value = String(regra.operadorId);
  const x = document.createElement('button');
  x.type = 'button';
  x.textContent = '✕';
  x.addEventListener('click', () => linha.remove());
  linha.append(campanha, operador, x);
  return linha;
}

crmDistribuicaoBtn.addEventListener('click', async () => {
  crmDistErro.hidden = true;
  await carregarOperadoresCrm();
  try {
    const res = await fetch('/api/crm/distribuicao', { headers: { 'x-app-password': appPassword } });
    const cfg = await res.json();
    if (!res.ok) throw new Error(cfg.erro || 'erro desconhecido');
    crmDistAtivo.checked = !!cfg.ativo;
    crmDistAtivoLabel.textContent = cfg.ativo ? 'Ativada' : 'Desativada';
    crmDistOperadores.textContent = '';
    for (const o of crmOperadores.lista) {
      const item = document.createElement('label');
      item.className = 'fui-etapa-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = String(o.id);
      cb.checked = cfg.operadores.includes(o.id);
      item.append(cb, document.createTextNode(o.nome));
      crmDistOperadores.appendChild(item);
    }
    crmDistRegras.textContent = '';
    for (const r of cfg.regras) crmDistRegras.appendChild(crmDistLinhaRegra(r));
    crmDistribuicaoModal.hidden = false;
  } catch (err) {
    mostrarAviso(`Não consegui abrir a distribuição: ${err.message}`, 'erro');
  }
});
document.getElementById('crmDistAddRegra').addEventListener('click', () => crmDistRegras.appendChild(crmDistLinhaRegra(null)));
document.getElementById('crmDistribuicaoFechar').addEventListener('click', () => { crmDistribuicaoModal.hidden = true; });
document.getElementById('crmDistSalvar').addEventListener('click', async () => {
  crmDistErro.hidden = true;
  const operadores = [...crmDistOperadores.querySelectorAll('input:checked')].map((i) => Number(i.value));
  const regras = [...crmDistRegras.querySelectorAll('.crm-dist-regra')].map((l) => ({ campanha: l.querySelector('input').value.trim(), operadorId: Number(l.querySelector('select').value) })).filter((r) => r.campanha);
  try {
    const res = await fetch('/api/crm/distribuicao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ ativo: crmDistAtivo.checked, operadores, regras }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    crmDistribuicaoModal.hidden = true;
    mostrarAviso('Distribuição salva', 'ok');
  } catch (err) {
    crmDistErro.textContent = err.message;
    crmDistErro.hidden = false;
  }
});

// ---------- Origem dos leads (campanhas do Meta Ads) ----------

const origemRegras = document.getElementById('origemRegras');
const origemAddRegra = document.getElementById('origemAddRegra');
const origemSalvar = document.getElementById('origemSalvar');
const origemErro = document.getElementById('origemErro');
const origemDe = document.getElementById('origemDe');
const origemAte = document.getElementById('origemAte');
const origemAtualizar = document.getElementById('origemAtualizar');
const origemTabela = document.getElementById('origemTabela');
const ROTULO_FONTE = { meta_ads: 'Anúncio (Meta Ads)', regra: 'Texto da mensagem', organico: 'Orgânico / direto', sem_origem: 'Sem origem' };

function origemLinhaRegra(r) {
  const linha = document.createElement('div');
  linha.className = 'crm-dist-regra';
  const texto = document.createElement('input');
  texto.type = 'text';
  texto.placeholder = 'Texto da 1ª mensagem (ex: Vim pelo anúncio do implante)';
  texto.value = r?.texto || '';
  const campanha = document.createElement('input');
  campanha.type = 'text';
  campanha.placeholder = 'Nome da campanha';
  campanha.value = r?.campanha || '';
  const x = document.createElement('button');
  x.type = 'button';
  x.textContent = '✕';
  x.addEventListener('click', () => { linha.remove(); marcarPendente(origemSalvar); });
  texto.addEventListener('input', () => marcarPendente(origemSalvar));
  campanha.addEventListener('input', () => marcarPendente(origemSalvar));
  linha.append(texto, campanha, x);
  return linha;
}

async function carregarOrigem() {
  origemErro.hidden = true;
  if (!origemDe.value || !origemAte.value) {
    const hoje = new Date(Date.now() - 3 * 3600000);
    origemAte.value = hoje.toISOString().slice(0, 10);
    origemDe.value = new Date(hoje.getTime() - 29 * 86400000).toISOString().slice(0, 10);
  }
  try {
    const res = await fetch('/api/crm/origem/regras', { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    origemRegras.textContent = '';
    for (const r of d.regras) origemRegras.appendChild(origemLinhaRegra(r));
    limparPendente(origemSalvar);
  } catch (err) {
    origemErro.textContent = `Não consegui carregar as regras: ${err.message}`;
    origemErro.hidden = false;
  }
  carregarRelatorioOrigem();
}

async function carregarRelatorioOrigem() {
  origemTabela.textContent = 'Carregando...';
  try {
    const res = await fetch(`/api/crm/origem/relatorio?de=${origemDe.value}&ate=${origemAte.value}`, { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    origemTabela.textContent = '';
    if (!d.linhas.length) {
      origemTabela.textContent = 'Nenhum lead novo nesse período.';
      return;
    }
    const tabela = document.createElement('table');
    tabela.className = 'origem-tabela';
    const cab = tabela.createTHead().insertRow();
    for (const t of ['Campanha', 'Fonte', 'Leads', 'Agendaram', 'Compraram', 'Perdidos']) cab.insertCell().textContent = t;
    const corpo = tabela.createTBody();
    const soma = { leads: 0, agendados: 0, compraram: 0, perdidos: 0 };
    for (const l of d.linhas) {
      const tr = corpo.insertRow();
      tr.insertCell().textContent = l.campanha;
      tr.insertCell().textContent = ROTULO_FONTE[l.fonte] || l.fonte;
      tr.insertCell().textContent = l.leads;
      tr.insertCell().textContent = `${l.agendados} (${Math.round((l.agendados / l.leads) * 100)}%)`;
      tr.insertCell().textContent = l.compraram;
      tr.insertCell().textContent = l.perdidos;
      for (const k of Object.keys(soma)) soma[k] += l[k];
    }
    const tr = corpo.insertRow();
    tr.className = 'origem-total';
    tr.insertCell().textContent = 'Total';
    tr.insertCell().textContent = '';
    tr.insertCell().textContent = soma.leads;
    tr.insertCell().textContent = soma.agendados;
    tr.insertCell().textContent = soma.compraram;
    tr.insertCell().textContent = soma.perdidos;
    origemTabela.appendChild(tabela);
  } catch (err) {
    origemTabela.textContent = `Não consegui carregar o relatório: ${err.message}`;
  }
}

origemAddRegra.addEventListener('click', () => { origemRegras.appendChild(origemLinhaRegra(null)); marcarPendente(origemSalvar); });
origemAtualizar.addEventListener('click', carregarRelatorioOrigem);
origemSalvar.addEventListener('click', async () => {
  origemErro.hidden = true;
  const regras = [...origemRegras.querySelectorAll('.crm-dist-regra')].map((l) => { const [t, c] = l.querySelectorAll('input'); return { texto: t.value.trim(), campanha: c.value.trim() }; }).filter((r) => r.texto && r.campanha);
  origemSalvar.disabled = true;
  try {
    const res = await fetch('/api/crm/origem/regras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ regras }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    marcarSalvo(origemSalvar, 'Regras de origem salvas');
  } catch (err) {
    origemErro.textContent = err.message;
    origemErro.hidden = false;
  } finally {
    origemSalvar.disabled = false;
  }
});

// ---------- Ligações (monitoramento das chamadas do WhatsApp + registro manual) ----------

const chamadasDe = document.getElementById('chamadasDe');
const chamadasAte = document.getElementById('chamadasAte');
const chamadasResumo = document.getElementById('chamadasResumo');
const chamadasHoras = document.getElementById('chamadasHoras');
const chamadasLista = document.getElementById('chamadasLista');
const chamadasAtivarMsg = document.getElementById('chamadasAtivarMsg');
const chamadaErro = document.getElementById('chamadaErro');

function formatarDuracao(seg) {
  if (!seg) return '0s';
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return m ? `${m}min ${String(s).padStart(2, '0')}s` : `${s}s`;
}

async function carregarChamadas() {
  if (!chamadasDe.value || !chamadasAte.value) {
    const hoje = new Date(Date.now() - 3 * 3600000);
    chamadasAte.value = hoje.toISOString().slice(0, 10);
    chamadasDe.value = new Date(hoje.getTime() - 6 * 86400000).toISOString().slice(0, 10);
  }
  chamadasLista.textContent = 'Carregando...';
  try {
    const res = await fetch(`/api/chamadas?de=${chamadasDe.value}&ate=${chamadasAte.value}`, { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');

    chamadasResumo.textContent = '';
    const r = d.resumo;
    for (const [valor, rotulo] of [
      [r.total, 'ligações (tentativas)'], [r.recebidas, 'recebidas'], [r.feitas, 'feitas (registro manual)'], [r.atendidas, 'atendidas'],
      [r.perdidas, 'perdidas (recebidas)'], [formatarDuracao(r.segundos_total), 'tempo total'], [formatarDuracao(r.segundos_medio), 'duração média'],
      ...(r.sem_info ? [[r.sem_info, 'sem informação']] : []),
    ]) {
      const c = document.createElement('div');
      c.className = 'cartao';
      const forte = document.createElement('strong');
      forte.textContent = valor;
      const peq = document.createElement('span');
      peq.textContent = rotulo;
      c.append(forte, peq);
      chamadasResumo.appendChild(c);
    }

    // tentativas por numero
    const alvoNum = document.getElementById('chamadasNumeros');
    alvoNum.textContent = '';
    if (d.porNumero?.length) {
      const tit = document.createElement('label');
      tit.className = 'auto-label';
      tit.textContent = 'Tentativas por número';
      alvoNum.appendChild(tit);
      const nota = document.createElement('p');
      nota.className = 'agenda-vazia';
      nota.textContent = `${r.atendidas_sem_duracao ? `${r.atendidas_sem_duracao} ligação(ões) atendida(s) sem a duração informada pelo WhatsApp (não entram no tempo total). ` : ''}Quem mais tentou aparece primeiro.`;
      alvoNum.appendChild(nota);
      for (const g of d.porNumero) {
        const linha = document.createElement('div');
        linha.className = 'chamada-linha';
        const quem = document.createElement('div');
        quem.className = 'quem';
        const nm = document.createElement('div');
        nm.textContent = g.nome || g.numero;
        const sub = document.createElement('div');
        sub.className = 'sub';
        const ult = new Date(g.ultima).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        sub.textContent = `${g.nome ? `${g.numero} · ` : ''}última: ${ult}`;
        quem.append(nm, sub);
        const dir = document.createElement('div');
        dir.textContent = `${g.tentativas} tentativa(s) · ${g.recebidas} receb. · ${g.feitas} feita(s) · ${g.atendidas} atend. · ${g.naoAtendidas + g.semInfo} sem atender · ${formatarDuracao(g.segundos)}`;
        linha.append(quem, dir);
        alvoNum.appendChild(linha);
      }
      const tit2 = document.createElement('label');
      tit2.className = 'auto-label';
      tit2.style.marginTop = '12px';
      tit2.textContent = 'Cada ligação';
      alvoNum.appendChild(tit2);
    }

    chamadasHoras.textContent = '';
    const porHora = new Map(d.porHora.map((h) => [h.hora, h.total]));
    const max = Math.max(1, ...d.porHora.map((h) => h.total));
    for (let h = 6; h <= 22; h++) {
      const b = document.createElement('div');
      b.className = 'barra';
      b.style.height = `${Math.max(3, ((porHora.get(h) || 0) / max) * 100)}%`;
      b.title = `${h}h: ${porHora.get(h) || 0} ligação(ões)`;
      const rot = document.createElement('span');
      rot.textContent = h;
      b.appendChild(rot);
      chamadasHoras.appendChild(b);
    }

    chamadasLista.textContent = '';
    if (!d.chamadas.length) {
      chamadasLista.textContent = 'Nenhuma ligação nesse período. Se o número está conectado, clique em "Ativar monitoramento" ao lado.';
      return;
    }
    const ROT_STATUS = { atendida: 'atendida', perdida: 'perdida', recusada: 'recusada', tocando: 'tocando', sem_info: 'sem informação' };
    for (const c of d.chamadas) {
      const linha = document.createElement('div');
      linha.className = 'chamada-linha';
      const quem = document.createElement('div');
      quem.className = 'quem';
      const nome = document.createElement('div');
      nome.textContent = `${c.direcao === 'feita' ? '↗' : '↙'} ${c.nome || c.numero}${c.video ? ' 🎥' : ''}`;
      const sub = document.createElement('div');
      sub.className = 'sub';
      const quando = new Date(c.inicio).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      sub.textContent = `${quando} · ${c.origem === 'manual' ? `registro manual${c.canal === 'celular' ? ' (celular)' : ' (WhatsApp)'}` : 'WhatsApp'}${c.operador_nome ? ` · ${c.operador_nome}` : ''}${c.obs ? ` · ${c.obs}` : ''}`;
      quem.append(nome, sub);
      const direita = document.createElement('div');
      direita.textContent = c.status === 'atendida' ? `${ROT_STATUS.atendida} · ${c.duracao_seg == null ? 'duração não informada' : formatarDuracao(c.duracao_seg)}` : ROT_STATUS[c.status] || c.status;
      if (c.status === 'perdida' || c.status === 'recusada') direita.className = 'perdida';
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '✕';
      x.title = 'Apagar registro';
      x.addEventListener('click', async () => {
        if (!confirm('Apagar esse registro de ligação?')) return;
        await fetch(`/api/chamadas/${c.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
        carregarChamadas();
      });
      const fim = document.createElement('div');
      fim.style.display = 'flex';
      fim.style.gap = '8px';
      fim.append(direita, x);
      linha.append(quem, fim);
      chamadasLista.appendChild(linha);
    }
  } catch (err) {
    chamadasLista.textContent = `Não consegui carregar as ligações: ${err.message}`;
  }
}

document.getElementById('chamadasAtualizar').addEventListener('click', carregarChamadas);

document.getElementById('chamadasAtivar').addEventListener('click', async () => {
  chamadasAtivarMsg.textContent = 'Ativando...';
  try {
    const res = await fetch('/api/chamadas/ativar', { method: 'POST', headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    chamadasAtivarMsg.textContent = d.resultado.length
      ? d.resultado.map((r) => `${r.instancia}: ${r.ok ? (r.jaTinha ? 'já estava ativo' : 'ativado') : `erro (${r.erro})`}`).join(' · ')
      : 'Nenhum número conectado agora.';
  } catch (err) {
    chamadasAtivarMsg.textContent = err.message;
  }
});

// ---- botao "Ligar" do CRM: registra a tentativa na hora (feita) e depois o resultado; entra no monitor de Ligacoes ----
let crmLigarId = null;
const crmLigarPainel = document.getElementById('crmLigarPainel');
function crmLigarFechar() { crmLigarPainel.hidden = true; crmLigarId = null; }
function crmLigarAbrir() {
  if (!crmContatoAberto) return;
  document.getElementById('crmLigarEscolha').hidden = false;
  document.getElementById('crmLigarResultado').hidden = true;
  document.getElementById('crmLigarDuracao').value = '';
  crmLigarPainel.hidden = false;
}
document.getElementById('crmConversaLigar').addEventListener('click', () => { if (crmLigarPainel.hidden) crmLigarAbrir(); else crmLigarFechar(); });
document.getElementById('crmLigarCancelar').addEventListener('click', crmLigarFechar);
document.getElementById('crmLigarDepois').addEventListener('click', () => { mostrarAviso('Tentativa registrada (resultado em aberto)', 'ok'); crmLigarFechar(); });
crmLigarPainel.querySelectorAll('[data-ligar]').forEach((b) => b.addEventListener('click', async () => {
  const c = crmContatoAberto;
  if (!c) return;
  const canal = b.dataset.ligar;
  const numero = String(c.numero || '').replace(/\D/g, '');
  try {
    const res = await fetch('/api/chamadas/manual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ numero, nome: c.nome || '', direcao: 'feita', status: 'sem_info', canal, instancia: c.instancia, obs: 'Ligação iniciada pelo botão Ligar do CRM' }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    crmLigarId = d.id;
    window.open(canal === 'celular' ? `tel:+${numero.startsWith('55') ? numero : `55${numero}`}` : `https://wa.me/${numero}`, canal === 'celular' ? '_self' : '_blank', 'noopener');
    document.getElementById('crmLigarEscolha').hidden = true;
    document.getElementById('crmLigarResultado').hidden = false;
    document.getElementById('crmLigarTitulo').textContent = `Como foi a ligação para ${c.nome || c.numero}?`;
  } catch (err) {
    mostrarAviso(`Não consegui registrar a ligação: ${err.message}`, 'erro');
  }
}));
crmLigarPainel.querySelectorAll('[data-resultado]').forEach((b) => b.addEventListener('click', async () => {
  if (!crmLigarId) return;
  const t = String(document.getElementById('crmLigarDuracao').value || '').trim();
  let seg = 0;
  if (t.includes(':')) { const [m, sg] = t.split(':'); seg = (Number(m) || 0) * 60 + (Number(sg) || 0); } else seg = (Number(t.replace(',', '.')) || 0) * 60; // "3:25" = 3 min 25 s; "3" = 3 min
  try {
    const res = await fetch(`/api/chamadas/${crmLigarId}/resultado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ status: b.dataset.resultado, duracaoSeg: seg }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    mostrarAviso('Ligação registrada no monitor', 'ok');
    crmLigarFechar();
  } catch (err) {
    mostrarAviso(`Não consegui salvar o resultado: ${err.message}`, 'erro');
  }
}));

document.getElementById('chamadaSalvar').addEventListener('click', async () => {
  chamadaErro.hidden = true;
  const quando = document.getElementById('chamadaQuando').value;
  try {
    const res = await fetch('/api/chamadas/manual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({
        numero: document.getElementById('chamadaNumero').value,
        nome: document.getElementById('chamadaNome').value,
        direcao: document.getElementById('chamadaDirecao').value,
        status: document.getElementById('chamadaStatus').value,
        quando: quando ? new Date(quando).toISOString() : null,
        duracaoSeg: (() => { const t = String(document.getElementById('chamadaDuracao').value || '').trim(); if (t.includes(':')) { const [m, sg] = t.split(':'); return (Number(m) || 0) * 60 + (Number(sg) || 0); } return (Number(t.replace(',', '.')) || 0) * 60; })(), // "3:25" = 3 min 25 s; "3" = 3 min
        canal: document.getElementById('chamadaCanal').value,
        obs: document.getElementById('chamadaObs').value,
      }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    for (const id of ['chamadaNumero', 'chamadaNome', 'chamadaQuando', 'chamadaDuracao', 'chamadaObs']) document.getElementById(id).value = '';
    mostrarAviso('Ligação registrada', 'ok');
    carregarChamadas();
  } catch (err) {
    chamadaErro.textContent = err.message;
    chamadaErro.hidden = false;
  }
});


// ---------- Mover o lead de etapa de dentro da conversa (alternativa a arrastar o card) ----------

const crmConversaEtapa = document.getElementById('crmConversaEtapa');

function preencherSeletorEtapaConversa(etapas) {
  const atual = crmConversaEtapa.value;
  crmConversaEtapa.textContent = '';
  for (const e of etapas) crmConversaEtapa.add(new Option(`Etapa: ${e.nome}`, e.id));
  crmConversaEtapa.value = atual;
  crmAtualizarEtapaConversa();
}

function crmAtualizarEtapaConversa() {
  if (crmContatoAberto?.etapa) crmConversaEtapa.value = crmContatoAberto.etapa;
}

crmConversaEtapa.addEventListener('change', async () => {
  if (!crmContatoAberto) return;
  const etapa = crmConversaEtapa.value;
  if (etapa === crmContatoAberto.etapa) return;
  crmConversaErro.hidden = true;
  try {
    const res = await fetch(`/api/crm/contatos/${crmContatoAberto.id}/etapa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
      body: JSON.stringify({ etapa }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    crmContatoAberto.etapa = etapa;
    mostrarAviso(`Movido para "${crmConversaEtapa.selectedOptions[0]?.textContent.replace('Etapa: ', '') || etapa}"`, 'ok');
    carregarCrm();
  } catch (err) {
    crmConversaEtapa.value = crmContatoAberto.etapa;
    crmConversaErro.textContent = err.message;
    crmConversaErro.hidden = false;
  }
});

// ---------- Disparos (campanhas de mensagens em massa) ----------

const dispLista = document.getElementById('dispLista');
const dispDetalhe = document.getElementById('dispDetalhe');
const dispNova = document.getElementById('dispNova');
const dispNumero = document.getElementById('dispNumero');
let dispInstancias = [];
let dispAbertoId = null;
let dispPolling = null;
let dispStaged = []; // lista montada ANTES de criar a campanha (planilha/colados/CRM)
let dispStagedArq = []; // anexos escolhidos ANTES de criar a campanha: [{ nome, tipo, tamanho, base64 }]
// alguns navegadores nao informam o tipo de .opus/.m4a/.mp4... - deduz pela extensao
function dispTipoDoArquivo(f) {
  if (f.type && f.type !== 'application/octet-stream') return f.type;
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  const mapa = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
    mp3: 'audio/mpeg', ogg: 'audio/ogg', opus: 'audio/ogg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', amr: 'audio/amr', oga: 'audio/ogg',
    mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp', mkv: 'video/x-matroska' };
  return mapa[ext] || 'application/octet-stream';
}
const DISP_STATUS = { rascunho: 'Rascunho', agendada: 'Agendada', enviando: 'Enviando', pausada: 'Pausada', concluida: 'Concluída', cancelada: 'Cancelada' };
const DEST_STATUS = { pendente: 'Na fila', enviando: 'Enviando', enviado: 'Enviado', falha: 'Falhou', ignorado: 'Ignorado', optout: 'Pediu pra sair' };

function dispEl(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  for (const f of filhos) e.append(f);
  return e;
}

async function carregarDisparos() {
  try {
    const res = await fetch('/api/disparos', { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    dispInstancias = d.instancias || [];
    numeroPreencher(dispNumero, [...dispInstancias, ...d.campanhas.map((c) => c.instancia)], null);
    const campanhas = d.campanhas.filter((c) => !dispNumero.value || c.instancia === dispNumero.value);
    dispLista.textContent = '';
    if (!campanhas.length) dispLista.appendChild(dispEl('p', { className: 'agenda-vazia', textContent: 'Nenhuma campanha ainda. Clique em "+ Nova campanha".' }));
    for (const c of campanhas) {
      const card = dispEl('div', { className: `disp-card${c.id === dispAbertoId ? ' ativo' : ''}` });
      card.append(
        dispEl('div', { className: 'disp-card-topo' }, dispEl('strong', { textContent: c.nome }), dispEl('span', { className: `disp-status ${c.status}`, textContent: DISP_STATUS[c.status] || c.status })),
        dispEl('div', { className: 'disp-card-sub', textContent: `${c.enviados}/${c.total} enviadas · ${c.respostas} respostas · ${c.falhas} falhas` }),
      );
      const barra = dispEl('div', { className: 'disp-barra' }, dispEl('div', { style: `width:${c.total ? Math.round((c.enviados / c.total) * 100) : 0}%` }));
      card.appendChild(barra);
      card.addEventListener('click', () => abrirCampanhaDisparo(c.id));
      dispLista.appendChild(card);
    }
  } catch (err) {
    dispLista.textContent = `Não consegui carregar as campanhas: ${err.message}`;
  }
}

dispNumero.addEventListener('change', () => { numeroSalvar(dispNumero.value); carregarDisparos(); });
dispNova.addEventListener('click', () => { dispAbertoId = null; dispStaged = []; dispStagedArq = []; renderizarEditorDisparo(null); carregarDisparos(); });

async function abrirCampanhaDisparo(id) {
  dispAbertoId = id;
  try {
    const res = await fetch(`/api/disparos/${id}`, { headers: { 'x-app-password': appPassword } });
    const c = await res.json();
    if (!res.ok) throw new Error(c.erro || 'erro desconhecido');
    renderizarEditorDisparo(c);
    carregarDisparos();
  } catch (err) {
    mostrarAviso(`Não consegui abrir a campanha: ${err.message}`, 'erro');
  }
}

function dispCampo(rotulo, input) {
  const l = dispEl('label', { className: 'auto-label', textContent: rotulo });
  const w = dispEl('div', { className: 'disp-campo' }, l, input);
  return w;
}
const dispData = (iso) => { if (!iso) return ''; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

function renderizarEditorDisparo(c) {
  clearInterval(dispPolling);
  dispDetalhe.textContent = '';
  const editavel = !c || ['rascunho', 'pausada', 'agendada'].includes(c.status);
  const erro = dispEl('p', { className: 'agenda-erro', hidden: true });
  const mostrarErro = (m) => { erro.textContent = m; erro.hidden = false; };

  // ---------- dados da campanha ----------
  const nome = dispEl('input', { type: 'text', value: c?.nome || '', placeholder: 'Ex: Promoção de novembro', disabled: !editavel });
  const instancia = dispEl('select', { disabled: !editavel });
  for (const i of dispInstancias) instancia.add(new Option(i, i));
  if (c?.instancia) instancia.value = c.instancia;
  else if (dispNumero.value && dispInstancias.includes(dispNumero.value)) instancia.value = dispNumero.value;
  const mensagem = dispEl('textarea', { rows: 6, value: c?.mensagem || '', disabled: !editavel, placeholder: '{Oi|Olá|E aí} {nome}, tudo bem? Passando pra avisar que...' });
  mensagem.style.minHeight = '130px';
  const dica = dispEl('p', { className: 'agenda-vazia', textContent: 'Variáveis: {nome} (primeiro nome), {nome_completo} e qualquer coluna da sua planilha, ex {cidade}. Variações: {oi|olá|e aí} sorteia uma opção por mensagem. Mensagens diferentes entre si reduzem o risco de bloqueio.' });
  const usarIa = dispEl('input', { type: 'checkbox', checked: !!c?.usarIa, disabled: !editavel });
  const iaInstr = dispEl('textarea', { rows: 2, value: c?.iaInstrucoes || '', disabled: !editavel, placeholder: 'Instruções pra IA (opcional): ex. tom mais descontraído, não usar emoji...' });
  const optout = dispEl('input', { type: 'checkbox', checked: c ? c.optoutRodape : true, disabled: !editavel });
  const agendar = dispEl('input', { type: 'datetime-local', value: dispData(c?.agendarEm), disabled: !editavel });
  const hi = dispEl('input', { type: 'time', value: c?.horaInicio || '08:00', disabled: !editavel });
  const hf = dispEl('input', { type: 'time', value: c?.horaFim || '20:00', disabled: !editavel });
  const imin = dispEl('input', { type: 'number', min: 10, value: c?.intervaloMin ?? 20, disabled: !editavel });
  const imax = dispEl('input', { type: 'number', min: 10, value: c?.intervaloMax ?? 60, disabled: !editavel });
  const limite = dispEl('input', { type: 'number', min: 1, max: 1000, value: c?.limiteDiario ?? 150, disabled: !editavel });

  dispDetalhe.append(
    dispEl('div', { className: 'disp-titulo', textContent: c ? `Campanha: ${c.nome}` : 'Nova campanha' }),
    dispCampo('Nome da campanha', nome),
    dispCampo('Enviar pelo número', instancia),
    dispCampo('Mensagem', mensagem), dica,
    dispEl('label', { className: 'fui-etapa-item' }, usarIa, document.createTextNode('IA reescreve a mensagem pra cada contato (texto diferente em cada envio)')),
    iaInstr,
    dispEl('label', { className: 'fui-etapa-item' }, optout, document.createTextNode('Incluir "responda SAIR para não receber mais" no fim (recomendado)')),
    dispCampo('Começar em (vazio = ao clicar em Iniciar)', agendar),
    dispEl('div', { className: 'auto-upload-row' }, dispCampo('Envia a partir de', hi), dispCampo('Até', hf)),
    dispEl('div', { className: 'auto-upload-row' }, dispCampo('Intervalo mín. (seg)', imin), dispCampo('Intervalo máx. (seg)', imax), dispCampo('Limite por dia', limite)),
    dispEl('p', { className: 'agenda-vazia', textContent: 'Ritmo humano: a Lumia espera um tempo aleatório entre o mínimo e o máximo entre uma mensagem e outra, só envia dentro do horário e para no limite do dia. Quanto mais devagar, mais seguro pro seu número.' }),
  );

  if (c?.motivoPausa && c.status === 'pausada') dispDetalhe.appendChild(dispEl('p', { className: 'agenda-erro', textContent: c.motivoPausa }));

  const botoes = dispEl('div', { className: 'disp-botoes' });
  if (editavel) {
    const salvar = dispEl('button', { type: 'button', textContent: c ? 'Salvar alterações' : 'Criar campanha' });
    salvar.addEventListener('click', async () => {
      erro.hidden = true;
      salvar.disabled = true;
      try {
        const res = await fetch('/api/disparos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
          body: JSON.stringify({
            id: c?.id, nome: nome.value, instancia: instancia.value, mensagem: mensagem.value, usarIa: usarIa.checked, iaInstrucoes: iaInstr.value,
            optoutRodape: optout.checked, agendarEm: agendar.value ? new Date(agendar.value).toISOString() : null,
            horaInicio: hi.value, horaFim: hf.value, intervaloMin: imin.value, intervaloMax: imax.value, limiteDiario: limite.value,
          }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
        let aviso = c ? 'Campanha salva' : 'Campanha criada';
        if (!c && dispStaged.length) {
          let add = 0;
          for (const op of dispStaged) {
            const r = op.tipo === 'crm'
              ? await fetch(`/api/disparos/${d.id}/destinatarios/crm`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ etapa: op.etapa, etiqueta: op.etiqueta }) })
              : await fetch(`/api/disparos/${d.id}/destinatarios`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ lista: op.lista }) });
            const rj = await r.json().catch(() => ({}));
            add += rj.adicionados || 0;
          }
          dispStaged = [];
          aviso += ` com ${add} destinatário(s) na lista`;
        } else if (!c) aviso += ' - agora adicione os destinatários';
        if (!c && dispStagedArq.length) {
          let ok = 0;
          for (const a of dispStagedArq) {
            const r = await fetch(`/api/disparos/${d.id}/arquivos`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ nomeArquivo: a.nome, mediaType: a.tipo, base64: a.base64 }) });
            if (r.ok) ok++; else mostrarAviso(`Anexo "${a.nome}" não foi: ${(await r.json().catch(() => ({}))).erro || 'erro'}`, 'erro');
          }
          dispStagedArq = [];
          aviso += `, ${ok} anexo(s)`;
        }
        mostrarAviso(aviso, 'ok');
        abrirCampanhaDisparo(d.id);
      } catch (err) {
        mostrarErro(err.message);
        salvar.disabled = false;
      }
    });
    botoes.appendChild(salvar);
    const previa = dispEl('button', { type: 'button', className: 'crm-btn-secundario', textContent: 'Pré-visualizar' });
    previa.addEventListener('click', async () => {
      const res = await fetch('/api/disparos/previa', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ mensagem: mensagem.value, nome: 'Maria Souza' }) });
      const d = await res.json();
      alert(`Como chega pra "Maria Souza":\n\n${d.texto}${optout.checked ? '\n\nPara não receber mais mensagens, responda SAIR.' : ''}${usarIa.checked ? '\n\n(com a IA ligada o texto muda um pouco em cada envio)' : ''}`);
    });
    botoes.appendChild(previa);
  }
  if (!c) {
    dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: 'Lista de quem vai receber' }));
    montarDestinatariosDisparo(null);
    dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: 'Anexos (saem junto de cada mensagem) - imagem, áudio, PDF ou vídeo curto' }));
    montarAnexosNovaCampanha();
  }
  dispDetalhe.append(botoes, erro);
  if (!c) return;

  // ---------- destinatarios ----------
  dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: `Destinatários (${c.resumo.total})` }));
  if (editavel) montarDestinatariosDisparo(c);

  // ---------- anexos ----------
  dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: 'Anexos (saem junto de cada mensagem)' }));
  montarAnexosDisparo(c, editavel);

  // ---------- acoes ----------
  const acoes = dispEl('div', { className: 'disp-botoes' });
  const acao = (rotulo, nomeAcao, classe = '', confirmar = null) => {
    const b = dispEl('button', { type: 'button', textContent: rotulo, className: classe });
    b.addEventListener('click', async () => {
      if (confirmar && !confirm(confirmar)) return;
      try {
        const res = await fetch(`/api/disparos/${c.id}/acao`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ acao: nomeAcao }) });
        const d = await res.json();
        if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
        abrirCampanhaDisparo(nomeAcao === 'duplicar' ? d.id : c.id);
      } catch (err) {
        mostrarAviso(err.message, 'erro');
      }
    });
    acoes.appendChild(b);
  };
  if (['rascunho', 'pausada'].includes(c.status)) acao(c.status === 'pausada' ? 'Retomar envio' : 'Iniciar campanha', c.status === 'pausada' ? 'retomar' : 'iniciar', '', 'Iniciar o envio? As mensagens vão sair no ritmo e no horário configurados.');
  if (['enviando', 'agendada'].includes(c.status)) acao('Pausar', 'pausar', 'crm-btn-secundario');
  if (!['concluida', 'cancelada'].includes(c.status)) acao('Cancelar campanha', 'cancelar', 'crm-btn-perigo', 'Cancelar a campanha? O que ainda não foi enviado não será mais enviado.');
  acao('Duplicar', 'duplicar', 'crm-btn-secundario');
  if (c.status !== 'enviando') {
    const apagar = dispEl('button', { type: 'button', className: 'crm-btn-perigo', textContent: 'Apagar' });
    apagar.addEventListener('click', async () => {
      if (!confirm('Apagar essa campanha e o histórico dela?')) return;
      const res = await fetch(`/api/disparos/${c.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
      if (!res.ok) return mostrarAviso((await res.json()).erro, 'erro');
      dispAbertoId = null;
      dispDetalhe.textContent = '';
      carregarDisparos();
    });
    acoes.appendChild(apagar);
  }
  dispDetalhe.append(dispEl('div', { className: 'disp-secao', textContent: 'Ações' }), acoes);

  // ---------- relatorio ----------
  dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: 'Relatório' }));
  const r = c.resumo;
  const cartoes = dispEl('div', { className: 'chamadas-resumo' });
  for (const [v, t] of [[r.total, 'na lista'], [r.enviados, 'enviadas'], [r.pendentes, 'na fila'], [r.respostas, 'responderam'], [r.falhas, 'falhas'], [r.optouts, 'pediram pra sair'], [r.ignorados, 'ignoradas'], [r.rastreados ? `${r.entregues}/${r.rastreados}` : '-', 'entregues'], [r.rastreados ? `${r.lidos}/${r.rastreados}` : '-', 'lidas'], [r.nao_entregues, 'não entregues (possível bloqueio)']]) {
    cartoes.appendChild(dispEl('div', { className: 'cartao' }, dispEl('strong', { textContent: v }), dispEl('span', { textContent: t })));
  }
  dispDetalhe.appendChild(cartoes);
  if (r.enviados) dispDetalhe.appendChild(dispEl('p', { className: 'agenda-vazia', textContent: `Taxa de resposta: ${Math.round((r.respostas / r.enviados) * 100)}%` }));
  if (c.porHora?.length) {
    const max = Math.max(...c.porHora.map((h) => h.total));
    const grafico = dispEl('div', { className: 'chamadas-horas' });
    for (const h of c.porHora) {
      const b = dispEl('div', { className: 'barra', title: `${h.hora}: ${h.total} enviadas` });
      b.style.height = `${Math.max(4, (h.total / max) * 100)}%`;
      grafico.appendChild(b);
    }
    dispDetalhe.append(dispEl('p', { className: 'agenda-vazia', textContent: 'Envios por hora' }), grafico);
  }
  const filtro = dispEl('select');
  for (const [v, t] of [['', 'Todos'], ['enviado', 'Enviados'], ['respondeu', 'Responderam'], ['pendente', 'Na fila'], ['falha', 'Falhas'], ['optout', 'Pediram pra sair'], ['ignorado', 'Ignorados']]) filtro.add(new Option(t, v));
  const tabela = dispEl('div', { className: 'disp-dest-tabela' });
  const carregarTabela = async () => {
    const res = await fetch(`/api/disparos/${c.id}/destinatarios?status=${filtro.value}`, { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    tabela.textContent = '';
    if (!d.destinatarios?.length) tabela.textContent = 'Nada por aqui.';
    for (const x of d.destinatarios || []) {
      const quando = x.enviado_em ? new Date(x.enviado_em).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
      const linha = dispEl('div', { className: 'chamada-linha' });
      const quem = dispEl('div', { className: 'quem' }, dispEl('div', { textContent: `${x.nome || ''} ${x.numero}`.trim() }), dispEl('div', { className: 'sub', textContent: x.erro || x.texto_enviado || '' }));
      const estado = dispEl('div', { className: x.status === 'falha' ? 'perdida' : '', textContent: `${x.respondeu_em ? '💬 respondeu · ' : ''}${DEST_STATUS[x.status] || x.status}${quando ? ` · ${quando}` : ''}` });
      linha.append(quem, estado);
      if (x.status === 'pendente' && editavel) {
        const rm = dispEl('button', { type: 'button', textContent: '✕', title: 'Tirar da lista' });
        rm.addEventListener('click', async () => {
          await fetch(`/api/disparos/${c.id}/destinatarios/${x.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
          carregarTabela();
        });
        linha.appendChild(rm);
      }
      tabela.appendChild(linha);
    }
  };
  filtro.addEventListener('change', carregarTabela);
  dispDetalhe.append(dispEl('div', { className: 'auto-upload-row' }, dispEl('span', { textContent: 'Mostrar:' }), filtro), tabela);
  carregarTabela();
  if (['enviando', 'agendada'].includes(c.status)) dispPolling = setInterval(() => { if (dispAbertoId === c.id && !tabDisparos.hidden) abrirCampanhaDisparo(c.id); else clearInterval(dispPolling); }, 10000);
}

function montarDestinatariosDisparo(c) {
  const msg = dispEl('p', { className: 'agenda-vazia' });
  const previa = dispEl('div', { className: 'disp-previa' });
  const emRascunho = !c; // campanha ainda nao criada: a lista fica guardada aqui e vai junto quando criar
  const resumoStaged = dispEl('p', { className: 'agenda-vazia' });
  const atualizarStaged = () => {
    const n = dispStaged.reduce((s, op) => s + (op.tipo === 'lista' ? op.lista.length : 0), 0);
    const crmOps = dispStaged.filter((op) => op.tipo === 'crm').length;
    resumoStaged.textContent = dispStaged.length ? `Na lista pra enviar quando criar a campanha: ${n} contato(s) de arquivo/colados${crmOps ? ` + ${crmOps} seleção(ões) do CRM` : ''}.` : '';
  };

  const enviarLista = async (lista, origem) => {
    previa.textContent = '';
    if (emRascunho) {
      dispStaged.push({ tipo: 'lista', lista, origem });
      atualizarStaged();
      msg.textContent = `${origem}: ${lista.length} linha(s) guardadas - os telefones inválidos e repetidos são filtrados quando você criar a campanha.`;
      return;
    }
    msg.textContent = 'Adicionando...';
    try {
      const res = await fetch(`/api/disparos/${c.id}/destinatarios`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ lista }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      mostrarResultadoDest(d, origem);
    } catch (err) { msg.textContent = err.message; }
  };
  const mostrarResultadoDest = (d, origem) => {
    msg.textContent = `${origem}: ${d.adicionados} adicionados · ${d.duplicados} repetidos · ${d.invalidos} telefones inválidos · ${d.optout} pediram pra sair${d.limite ? ' · limite da campanha atingido' : ''}.`;
    abrirCampanhaDisparo(c.id);
  };

  // confere a lista ANTES de adicionar: mostra quantos, as colunas achadas e as primeiras linhas
  const mostrarPrevia = (lista, origem) => {
    previa.textContent = '';
    if (!lista.length) { msg.textContent = 'Não encontrei nenhum contato nesse arquivo.'; return; }
    const comNome = lista.filter((x) => x.nome).length;
    const vars = [...new Set(lista.flatMap((x) => Object.keys(x.vars || {})))];
    previa.append(dispEl('p', { textContent: `${origem}: ${lista.length} contato(s) · ${comNome} com nome${vars.length ? ` · variáveis disponíveis: ${vars.map((v) => `{${v}}`).join(' ')}` : ''}` }));
    const tab = dispEl('table', { className: 'origem-tabela' });
    const cab = tab.createTHead().insertRow();
    for (const t of ['Telefone', 'Nome', ...vars.slice(0, 3)]) cab.insertCell().textContent = t;
    const corpo = tab.createTBody();
    for (const x of lista.slice(0, 5)) {
      const tr = corpo.insertRow();
      tr.insertCell().textContent = x.numero;
      tr.insertCell().textContent = x.nome || '';
      for (const v of vars.slice(0, 3)) tr.insertCell().textContent = (x.vars || {})[v] || '';
    }
    const ok = dispEl('button', { type: 'button', textContent: `Adicionar ${lista.length} contatos` });
    ok.addEventListener('click', () => enviarLista(lista, origem));
    const cancelar = dispEl('button', { type: 'button', className: 'crm-btn-secundario', textContent: 'Cancelar' });
    cancelar.addEventListener('click', () => { previa.textContent = ''; });
    previa.append(tab, dispEl('div', { className: 'disp-botoes' }, ok, cancelar));
  };

  // planilha
  const arq = dispEl('input', { type: 'file', accept: '.csv,.xlsx,.xls,.txt', hidden: true });
  const escolher = dispEl('button', { type: 'button', className: 'crm-btn-secundario', textContent: '📄 Subir planilha (CSV/Excel)' });
  escolher.addEventListener('click', () => arq.click());
  arq.addEventListener('change', async () => {
    const f = arq.files[0];
    arq.value = '';
    if (!f) return;
    try {
      const buffer = await f.arrayBuffer();
      let linhas;
      if (/\.(xlsx|xls)$/i.test(f.name)) {
        const XLSX = await ctGarantirSheetJs();
        const livro = XLSX.read(buffer, { type: 'array' });
        linhas = XLSX.utils.sheet_to_json(livro.Sheets[livro.SheetNames[0]], { header: 1, raw: false, defval: '' });
      } else {
        linhas = ctLerCsv(ctDecodificarTexto(buffer));
      }
      linhas = linhas.map((l) => l.map((v) => String(v ?? '').trim())).filter((l) => l.some(Boolean));
      mostrarPrevia(dispLinhasParaLista(linhas), f.name);
    } catch (err) { msg.textContent = `Não consegui ler a planilha: ${err.message}`; }
  });

  // colar
  const colar = dispEl('textarea', { rows: 3, placeholder: 'Ou cole aqui, um por linha: telefone;nome   (ex: 82 99999-0000;Maria)' });
  const addColar = dispEl('button', { type: 'button', className: 'crm-btn-secundario', textContent: 'Conferir os colados' });
  addColar.addEventListener('click', () => {
    const linhas = colar.value.split('\n').map((l) => l.split(/[;\t,]/).map((v) => v.trim())).filter((l) => l.some(Boolean));
    colar.value = '';
    mostrarPrevia(dispLinhasParaLista(linhas), 'Lista colada');
  });

  // CRM
  const etapaSel = dispEl('select');
  etapaSel.add(new Option('Etapa do CRM...', ''));
  fetch('/api/crm/etapas', { headers: { 'x-app-password': appPassword } }).then((r) => r.json()).then((d) => { for (const e of d.etapas || []) if (e.id !== 'contatos_pessoais') etapaSel.add(new Option(e.nome, e.id)); }).catch(() => {});
  const etiqueta = dispEl('input', { type: 'text', placeholder: 'ou etiqueta (ex: implante)' });
  const addCrm = dispEl('button', { type: 'button', className: 'crm-btn-secundario', textContent: 'Adicionar do CRM' });
  addCrm.addEventListener('click', async () => {
    if (!etapaSel.value && !etiqueta.value.trim()) { msg.textContent = 'Escolha uma etapa ou digite uma etiqueta do CRM.'; return; }
    if (emRascunho) {
      dispStaged.push({ tipo: 'crm', etapa: etapaSel.value || null, etiqueta: etiqueta.value.trim() || null });
      atualizarStaged();
      msg.textContent = 'Seleção do CRM guardada - entra quando você criar a campanha.';
      return;
    }
    msg.textContent = 'Adicionando...';
    try {
      const res = await fetch(`/api/disparos/${c.id}/destinatarios/crm`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ etapa: etapaSel.value || null, etiqueta: etiqueta.value.trim() || null }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      mostrarResultadoDest(d, 'CRM');
    } catch (err) { msg.textContent = err.message; }
  });

  const limpar = dispEl('button', { type: 'button', className: 'crm-btn-perigo', textContent: emRascunho ? 'Descartar lista' : 'Limpar a fila' });
  limpar.addEventListener('click', async () => {
    if (emRascunho) { dispStaged = []; atualizarStaged(); msg.textContent = ''; previa.textContent = ''; return; }
    if (!confirm('Remover todos que ainda estão na fila (não enviados)?')) return;
    await fetch(`/api/disparos/${c.id}/destinatarios`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
    abrirCampanhaDisparo(c.id);
  });
  atualizarStaged();
  dispDetalhe.append(
    dispEl('div', { className: 'disp-botoes' }, arq, escolher, limpar),
    colar, addColar,
    dispEl('div', { className: 'auto-upload-row' }, etapaSel, etiqueta, addCrm),
    previa, resumoStaged, msg,
  );
}

// planilha -> [{numero, nome, vars}] - acha sozinho a coluna do telefone e a do nome; as outras viram variaveis
function dispLinhasParaLista(linhas) {
  if (!linhas.length) return [];
  const sa = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const cab = linhas[0].map(sa);
  const temCabecalho = cab.some((h) => /^(telefone|celular|whatsapp|fone|numero|phone|tel)$/.test(h) || /^(nome|name|cliente|paciente)$/.test(h));
  const iTel = temCabecalho ? Math.max(0, cab.findIndex((h) => /telefone|celular|whatsapp|fone|numero|phone|^tel$/.test(h))) : 0;
  let iNome = temCabecalho ? cab.findIndex((h) => /^(nome|name|cliente|paciente)/.test(h)) : 1;
  if (iNome === iTel) iNome = -1;
  const dados = temCabecalho ? linhas.slice(1) : linhas;
  return dados.map((l) => {
    const vars = {};
    if (temCabecalho) cab.forEach((h, i) => { if (i !== iTel && i !== iNome && h && l[i]) vars[h] = l[i]; });
    return { numero: l[iTel], nome: iNome >= 0 ? l[iNome] : '', vars };
  });
}

// anexos escolhidos na tela "Nova campanha" (so sobem depois que a campanha e criada)
function montarAnexosNovaCampanha() {
  const lista = dispEl('div', { className: 'disp-anexos' });
  const pintar = () => {
    lista.textContent = '';
    for (const a of dispStagedArq) {
      const icone = a.tipo.startsWith('audio/') ? '🎧' : a.tipo.startsWith('image/') ? '🖼' : a.tipo.startsWith('video/') ? '🎬' : '📄';
      const item = dispEl('span', { className: 'fui-anexo', textContent: `${icone} ${a.nome} (${formatarTamanho(a.tamanho)}) ` });
      const x = dispEl('button', { type: 'button', textContent: '✕', title: 'Remover' });
      x.addEventListener('click', () => { dispStagedArq = dispStagedArq.filter((y) => y !== a); pintar(); });
      item.appendChild(x);
      lista.appendChild(item);
    }
    if (!dispStagedArq.length) lista.textContent = 'Nenhum anexo.';
  };
  pintar();
  const input = dispEl('input', { type: 'file', accept: 'audio/*,image/*,video/*,application/pdf,.opus,.m4a,.pdf', multiple: true, hidden: true });
  const botao = dispEl('button', { type: 'button', className: 'fui-anexar', textContent: '📎 Anexar arquivo' });
  botao.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const arquivos = [...input.files];
    input.value = '';
    botao.disabled = true;
    for (const f of arquivos) {
      if (dispStagedArq.length >= 5) { mostrarAviso('No máximo 5 anexos por campanha.', 'erro'); break; }
      if (f.size > 12 * 1024 * 1024) { mostrarAviso(`"${f.name}" é grande demais - o máximo é 12 MB.`, 'erro'); continue; }
      const tipo = dispTipoDoArquivo(f);
      if (!/^(image|audio|video)\//.test(tipo) && tipo !== 'application/pdf') { mostrarAviso(`"${f.name}": use imagem, áudio, PDF ou vídeo.`, 'erro'); continue; }
      try { dispStagedArq.push({ nome: f.name, tipo, tamanho: f.size, base64: await arquivoParaBase64(f) }); } catch { mostrarAviso(`Não consegui ler "${f.name}".`, 'erro'); }
    }
    botao.disabled = false;
    pintar();
  });
  dispDetalhe.append(lista, input, botao);
}

function montarAnexosDisparo(c, editavel) {
  const lista = dispEl('div', { className: 'disp-anexos' });
  const pintar = () => {
    lista.textContent = '';
    for (const a of c.arquivos) {
      const icone = a.tipo.startsWith('audio/') ? '🎧' : a.tipo.startsWith('image/') ? '🖼' : a.tipo.startsWith('video/') ? '🎬' : '📄';
      const item = dispEl('span', { className: 'fui-anexo', textContent: `${icone} ${a.nome} (${formatarTamanho(a.tamanho)}) ` });
      if (editavel) {
        const x = dispEl('button', { type: 'button', textContent: '✕', title: 'Remover' });
        x.addEventListener('click', async () => {
          await fetch(`/api/disparos/arquivos/${a.id}`, { method: 'DELETE', headers: { 'x-app-password': appPassword } });
          c.arquivos = c.arquivos.filter((y) => y.id !== a.id);
          pintar();
        });
        item.appendChild(x);
      }
      lista.appendChild(item);
    }
    if (!c.arquivos.length) lista.textContent = 'Nenhum anexo.';
  };
  pintar();
  dispDetalhe.appendChild(lista);
  if (!editavel) return;
  const input = dispEl('input', { type: 'file', accept: 'audio/*,image/*,video/*,application/pdf,.opus,.m4a,.pdf', hidden: true });
  const botao = dispEl('button', { type: 'button', className: 'fui-anexar', textContent: '📎 Anexar arquivo' });
  botao.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const f = input.files[0];
    input.value = '';
    if (!f) return;
    if (f.size > 12 * 1024 * 1024) return mostrarAviso('Arquivo grande demais - o máximo é 12 MB.', 'erro');
    botao.disabled = true;
    try {
      const base64 = await arquivoParaBase64(f);
      const res = await fetch(`/api/disparos/${c.id}/arquivos`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ nomeArquivo: f.name, mediaType: dispTipoDoArquivo(f), base64 }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      c.arquivos.push(d.arquivo);
      pintar();
    } catch (err) { mostrarAviso(`Não consegui anexar: ${err.message}`, 'erro'); }
    botao.disabled = false;
  });
  dispDetalhe.append(input, botao);
}

// ---------- Painel geral dos disparos (tela personalizada: enviadas, fila, falhas, entrega, bloqueio provavel) ----------

const dispPainelBtn = document.getElementById('dispPainel');
let dispPainelPeriodo = { de: '', ate: '' };

function dispCartao(valor, rotulo, destaque = '') {
  return dispEl('div', { className: `cartao ${destaque}` }, dispEl('strong', { textContent: valor }), dispEl('span', { textContent: rotulo }));
}

async function abrirPainelDisparos() {
  dispAbertoId = null;
  clearInterval(dispPolling);
  if (!dispPainelPeriodo.de) {
    const hoje = new Date(Date.now() - 3 * 3600000);
    dispPainelPeriodo = { de: new Date(hoje.getTime() - 29 * 86400000).toISOString().slice(0, 10), ate: hoje.toISOString().slice(0, 10) };
  }
  dispDetalhe.textContent = 'Carregando...';
  try {
    const res = await fetch(`/api/disparos/painel?de=${dispPainelPeriodo.de}&ate=${dispPainelPeriodo.ate}${dispNumero.value ? `&instancia=${encodeURIComponent(dispNumero.value)}` : ''}`, { headers: { 'x-app-password': appPassword } });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    const r = d.resumo;
    dispDetalhe.textContent = '';
    const de = dispEl('input', { type: 'date', value: dispPainelPeriodo.de });
    const ate = dispEl('input', { type: 'date', value: dispPainelPeriodo.ate });
    const atualizar = dispEl('button', { type: 'button', textContent: 'Atualizar' });
    atualizar.addEventListener('click', () => { dispPainelPeriodo = { de: de.value, ate: ate.value }; abrirPainelDisparos(); });
    dispDetalhe.append(dispEl('div', { className: 'fui-topo' }, dispEl('div', { className: 'disp-titulo', textContent: 'Painel dos disparos' }), dispEl('div', { className: 'auto-upload-row' }, de, ate, atualizar)));

    const cartoes = dispEl('div', { className: 'chamadas-resumo' });
    const pct = (a, b) => (b ? ` (${Math.round((a / b) * 100)}%)` : '');
    cartoes.append(
      dispCartao(r.enviadas, 'enviadas'),
      dispCartao(r.pendentes, 'pendentes (na fila)'),
      dispCartao(r.falhas, 'falhas', r.falhas ? 'alerta' : ''),
      dispCartao(`${r.entregues}${pct(r.entregues, r.rastreadas)}`, 'entregues'),
      dispCartao(`${r.lidas}${pct(r.lidas, r.rastreadas)}`, 'lidas'),
      dispCartao(`${r.respostas}${pct(r.respostas, r.enviadas)}`, 'responderam'),
      dispCartao(r.optouts, 'pediram pra sair'),
      dispCartao(r.nao_entregues, 'não entregues (possível bloqueio)', r.nao_entregues ? 'alerta' : ''),
    );
    dispDetalhe.appendChild(cartoes);
    dispDetalhe.appendChild(dispEl('p', { className: 'agenda-vazia', textContent: 'Sobre bloqueios e denúncias: o WhatsApp NÃO avisa quando alguém bloqueia ou denuncia. O que dá pra ver é uma pista: mensagem enviada que continua sem chegar ao aparelho depois de 6 horas ("não entregues") pode ser bloqueio, mas também celular desligado ou número sem WhatsApp. Se esse número subir muito, ou se as respostas "SAIR" aumentarem, reduza o ritmo. Entregues e lidas só são contadas pra mensagens enviadas depois que o rastreio foi ativado.' }));

    if (d.porDia.length) {
      const max = Math.max(...d.porDia.map((x) => x.enviadas));
      const grafico = dispEl('div', { className: 'chamadas-horas' });
      for (const x of d.porDia) {
        const b = dispEl('div', { className: 'barra', title: `${x.dia}: ${x.enviadas} enviadas · ${x.respostas} respostas` });
        b.style.height = `${Math.max(4, (x.enviadas / max) * 100)}%`;
        grafico.appendChild(b);
      }
      dispDetalhe.append(dispEl('p', { className: 'agenda-vazia', textContent: `Envios por dia (${d.porDia[0].dia} a ${d.porDia[d.porDia.length - 1].dia})` }), grafico);
    }

    dispDetalhe.appendChild(dispEl('div', { className: 'disp-secao', textContent: 'Por campanha' }));
    if (!d.campanhas.length) dispDetalhe.appendChild(dispEl('p', { className: 'agenda-vazia', textContent: 'Nenhuma campanha ainda.' }));
    else {
      const tab = dispEl('table', { className: 'origem-tabela' });
      const cab = tab.createTHead().insertRow();
      for (const t of ['Campanha', 'Status', 'Enviadas', 'Entregues', 'Responderam', 'Falhas', 'Não entregues']) cab.insertCell().textContent = t;
      const corpo = tab.createTBody();
      for (const c of d.campanhas) {
        const tr = corpo.insertRow();
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', () => abrirCampanhaDisparo(c.id));
        for (const v of [c.nome, DISP_STATUS[c.status] || c.status, c.enviadas, c.entregues, c.respostas, c.falhas, c.nao_entregues]) tr.insertCell().textContent = v;
      }
      dispDetalhe.appendChild(tab);
    }
  } catch (err) {
    dispDetalhe.textContent = `Não consegui carregar o painel: ${err.message}`;
  }
}
dispPainelBtn.addEventListener('click', abrirPainelDisparos);


// ---------- Perfil de quem esta logado (topo da janela) + visao por numero/operador ----------
// O topo mostra quem esta logado (foto, nome, papel), deixa editar nome/foto e, em contas com mais de
// um numero de WhatsApp ou mais de um operador, escolher qual numero/operador acompanhar. A escolha
// vale pra CRM, Conversas, Contatos e Disparos (mesmo seletor de cada aba, sempre sincronizados).
const perfilBtn = document.getElementById('perfilBtn');
const perfilMenu = document.getElementById('perfilMenu');
const perfilAvatarEl = document.getElementById('perfilAvatar');
const perfilNomeEl = document.getElementById('perfilNome');
const perfilPapelEl = document.getElementById('perfilPapel');
const visaoNumeroSel = document.getElementById('visaoNumero');
const visaoOperadorSel = document.getElementById('visaoOperador');
const perfilModal = document.getElementById('perfilModal');
const PAPEIS = { admin: 'Administrador', dono: 'Dono da conta', operador: 'Operador' };
let meuPerfil = null;
let minhaVisao = { instancias: [], operadores: [], euId: 0, instanciaAtiva: null };
let perfilFotoNova; // undefined = nao mexe, null = remover, string = nova foto (data URL)

function perfilIniciais(nome) {
  const p = String(nome || '?').trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

function perfilPintarAvatar(el, foto, nome) {
  el.textContent = '';
  el.style.backgroundImage = '';
  if (foto) { el.style.backgroundImage = `url("${foto}")`; el.classList.add('com-foto'); } else { el.classList.remove('com-foto'); el.textContent = perfilIniciais(nome); }
}

function renderizarPerfilTopo() {
  if (!meuPerfil) return;
  perfilPintarAvatar(perfilAvatarEl, meuPerfil.foto, meuPerfil.nome);
  perfilNomeEl.textContent = meuPerfil.nome;
  perfilPapelEl.textContent = `${PAPEIS[meuPerfil.papel] || 'Usuário'}${meuPerfil.empresa && meuPerfil.papel !== 'dono' ? ` · ${meuPerfil.empresa}` : ''}`;
  perfilBtn.hidden = false;
}

function preencherVisaoNumero() {
  const lista = minhaVisao.instancias;
  visaoNumeroSel.textContent = '';
  visaoNumeroSel.add(new Option('Todos os números', ''));
  for (const i of lista) visaoNumeroSel.add(new Option(`Número: ${i}`, i));
  visaoNumeroSel.value = lista.includes(numeroSalvo()) ? numeroSalvo() : '';
  visaoNumeroSel.hidden = lista.length < 2;
}

function preencherVisaoOperador() {
  visaoOperadorSel.textContent = '';
  const opcoes = opcoesOperador(minhaVisao.operadores, minhaVisao.euId);
  for (const [v, t] of opcoes) visaoOperadorSel.add(new Option(t, v));
  visaoOperadorSel.value = visaoOp;
  visaoOperadorSel.hidden = minhaVisao.operadores.length < 2;
}

// chamado no login (mostrarApp) com o que /api/me devolveu
function iniciarPerfilTopo(dados) {
  meuPerfil = dados.perfil || null;
  minhaVisao = { instancias: (dados.instancias || []).filter((i) => !String(i).startsWith('ig:')), operadores: dados.operadores || [], operadoresPorNumero: dados.operadoresPorNumero || {}, euId: dados.euId || 0, instanciaAtiva: dados.instanciaAtiva || null };
  meuEhDono = dados.ehDono !== false;
  // 1o acesso com 2+ numeros: abre no numero ativo (cada setor ve so o seu)
  if (numeroSalvo() && !minhaVisao.instancias.includes(numeroSalvo())) numeroSalvar(''); // numero guardado de outra conta
  if (minhaVisao.instancias.length > 1 && (numeroSalvo() === null || numeroSalvo() === '')) numeroSalvar(minhaVisao.instancias.includes(minhaVisao.instanciaAtiva) ? minhaVisao.instanciaAtiva : minhaVisao.instancias[0]);
  // o navegador pode ter guardado a escolha de OUTRA conta: so vale operador que existe nesta conta
  let opSalvo = null;
  try { opSalvo = localStorage.getItem('crmOperador'); } catch { /* sem storage */ }
  const idsDaConta = new Set(minhaVisao.operadores.filter((o) => o.id !== 0).map((o) => `op:${o.id}`));
  if (opSalvo === 'eu' || opSalvo === 'op:0') opSalvo = minhaVisao.euId > 0 ? `op:${minhaVisao.euId}` : '';
  if (opSalvo !== null && opSalvo !== '' && !idsDaConta.has(opSalvo)) opSalvo = null;
  // operador (colaborador) comeca vendo os proprios leads; dono/admin, todos
  visaoOp = opSalvo !== null ? opSalvo : (minhaVisao.euId > 0 && idsDaConta.has(`op:${minhaVisao.euId}`) ? `op:${minhaVisao.euId}` : '');
  try { localStorage.setItem('crmOperador', visaoOp); } catch { /* sem storage */ }
  renderizarPerfilTopo();
  preencherVisaoNumero();
  preencherVisaoOperador();
}

visaoNumeroSel.addEventListener('change', () => {
  numeroSalvar(visaoNumeroSel.value);
  const opDoNumero = (minhaVisao.operadoresPorNumero || {})[visaoNumeroSel.value];
  if (!meuEhDono) { /* colaborador fica sempre no proprio funil */ }
  else if (opDoNumero !== undefined && opDoNumero !== null && opDoNumero > 0 && [...visaoOperadorSel.options].some((o) => o.value === `op:${opDoNumero}`)) aplicarVisaoOperador(`op:${opDoNumero}`);
  else if (opDoNumero === 0) aplicarVisaoOperador('');
  for (const sel of [crmFiltroNumero, ctFiltroNumero, dispNumero, cvInstancia]) {
    if (![...sel.options].some((o) => o.value === visaoNumeroSel.value)) continue;
    sel.value = visaoNumeroSel.value;
    sel.dispatchEvent(new Event('change'));
  }
});
// mexeu no seletor de uma aba: o do topo acompanha
for (const sel of [crmFiltroNumero, ctFiltroNumero, dispNumero, cvInstancia]) sel.addEventListener('change', () => { if ([...visaoNumeroSel.options].some((o) => o.value === sel.value)) visaoNumeroSel.value = sel.value; });
visaoOperadorSel.addEventListener('change', () => aplicarVisaoOperador(visaoOperadorSel.value));

// ---- menu do perfil ----
perfilBtn.addEventListener('click', (e) => { e.stopPropagation(); perfilMenu.hidden = !perfilMenu.hidden; });
document.addEventListener('click', (e) => { if (!perfilMenu.hidden && !perfilMenu.contains(e.target)) perfilMenu.hidden = true; });
document.getElementById('perfilSair').addEventListener('click', () => { perfilMenu.hidden = true; sair(); });
document.getElementById('perfilEditar').addEventListener('click', () => { perfilMenu.hidden = true; abrirPerfilModal(); });

const perfilNomeInput = document.getElementById('perfilNomeInput');
const perfilFotoPrev = document.getElementById('perfilFotoPrev');
const perfilFotoArq = document.getElementById('perfilFotoArq');
const perfilErro = document.getElementById('perfilErro');

function abrirPerfilModal() {
  if (!meuPerfil) return;
  perfilFotoNova = undefined;
  perfilNomeInput.value = meuPerfil.nome;
  perfilPintarAvatar(perfilFotoPrev, meuPerfil.foto, meuPerfil.nome);
  perfilErro.hidden = true;
  perfilFotoArq.value = '';
  perfilModal.hidden = false;
  perfilNomeInput.focus();
}
perfilModal.addEventListener('click', (e) => { if (e.target === perfilModal || e.target.closest('[data-fechar="perfilModal"]')) perfilModal.hidden = true; });

// reduz a foto pra 256x256 (recorte central) em JPEG - fica leve (~20KB) e carrega junto do login
function perfilReduzirFoto(arquivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não consegui abrir essa imagem.')); };
    img.src = url;
  });
}
perfilFotoArq.addEventListener('change', async () => {
  const arq = perfilFotoArq.files?.[0];
  if (!arq) return;
  try {
    perfilFotoNova = await perfilReduzirFoto(arq);
    perfilPintarAvatar(perfilFotoPrev, perfilFotoNova, perfilNomeInput.value);
    perfilErro.hidden = true;
  } catch (err) { perfilErro.textContent = err.message; perfilErro.hidden = false; }
});
document.getElementById('perfilFotoRemover').addEventListener('click', () => {
  perfilFotoNova = null;
  perfilFotoArq.value = '';
  perfilPintarAvatar(perfilFotoPrev, null, perfilNomeInput.value);
});
document.getElementById('perfilSalvar').addEventListener('click', async (e) => {
  const nome = perfilNomeInput.value.trim();
  if (!nome) { perfilErro.textContent = 'Informe o nome.'; perfilErro.hidden = false; return; }
  e.target.disabled = true;
  try {
    const corpo = { nome };
    if (perfilFotoNova !== undefined) corpo.foto = perfilFotoNova;
    const res = await fetch('/api/perfil', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify(corpo) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
    meuPerfil = d.perfil;
    renderizarPerfilTopo();
    perfilModal.hidden = true;
    mostrarAviso('Perfil atualizado');
    carregarOperadoresCrm().catch(() => {});
  } catch (err) { perfilErro.textContent = err.message; perfilErro.hidden = false; }
  e.target.disabled = false;
});


// ---------- Anotacoes sobre o paciente (Conversas e CRM) ----------
// historico do que a equipe esta tratando/resolvendo com cada paciente, pra consultar e lembrar depois.
// Mesmo painel nos dois lugares; as anotacoes sao do contato (aparecem igual em Conversas e no CRM).
function criarPainelNotas(raiz, aoMudarContagem, { fixo = false, urlLista = (id) => `/api/crm/contatos/${id}/notas`, urlApagar = (id) => `/api/crm/notas/${id}` } = {}) {
  let contatoId = null;
  const topo = document.createElement('div');
  topo.className = 'notas-topo';
  const titulo = document.createElement('span');
  titulo.textContent = 'Anotações sobre este paciente';
  const fechar = document.createElement('button');
  fechar.type = 'button'; fechar.className = 'crm-btn-secundario'; fechar.textContent = 'Fechar';
  fechar.addEventListener('click', () => { raiz.hidden = true; });
  if (fixo) topo.append(titulo); else topo.append(titulo, fechar);
  const form = document.createElement('div');
  form.className = 'notas-form';
  const area = document.createElement('textarea');
  area.maxLength = 4000;
  area.placeholder = 'O que está tratando/resolvendo com este paciente? (ex.: pediu orçamento de implante, aguarda retorno na sexta, prefere atendimento à tarde)';
  const acoes = document.createElement('div');
  acoes.className = 'notas-form-acoes';
  const dica = document.createElement('span');
  dica.textContent = 'Ctrl+Enter salva';
  const salvar = document.createElement('button');
  salvar.type = 'button'; salvar.className = 'relatorio-config-enviar'; salvar.textContent = 'Salvar anotação';
  acoes.append(dica, salvar);
  form.append(area, acoes);
  const lista = document.createElement('div');
  lista.className = 'notas-lista';
  raiz.append(topo, form, lista);

  const quando = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  async function carregar() {
    if (!contatoId) return;
    const pedido = contatoId;
    try {
      const res = await fetch(urlLista(pedido), { headers: { 'x-app-password': appPassword } });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro');
      if (pedido !== contatoId) return;
      lista.textContent = '';
      if (!d.notas.length) { const p = document.createElement('p'); p.className = 'notas-vazia'; p.textContent = 'Nenhuma anotação ainda.'; lista.appendChild(p); }
      for (const n of d.notas) {
        const item = document.createElement('div');
        item.className = 'nota-item';
        const cab = document.createElement('div');
        cab.className = 'nota-cab';
        const quem = document.createElement('span');
        const b = document.createElement('b');
        b.textContent = n.autor_nome || 'Equipe';
        quem.append(b, ` · ${quando(n.criado_em)}`);
        cab.appendChild(quem);
        if (d.euId === 0 || n.autor_id === d.euId) {
          const x = document.createElement('button');
          x.type = 'button'; x.textContent = '✕'; x.title = 'Apagar anotação';
          x.addEventListener('click', async () => {
            if (!confirm('Apagar esta anotação?')) return;
            await fetch(urlApagar(n.id), { method: 'DELETE', headers: { 'x-app-password': appPassword } });
            await carregar();
          });
          cab.appendChild(x);
        }
        const txt = document.createElement('div');
        txt.className = 'nota-txt';
        txt.textContent = n.texto;
        item.append(cab, txt);
        lista.appendChild(item);
      }
      aoMudarContagem?.(pedido, d.notas.length);
    } catch (err) { lista.textContent = `Não consegui carregar: ${err.message}`; }
  }
  async function enviar() {
    const texto = area.value.trim();
    if (!texto || !contatoId) return;
    salvar.disabled = true;
    try {
      const res = await fetch(urlLista(contatoId), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword }, body: JSON.stringify({ texto }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro');
      area.value = '';
      await carregar();
    } catch (err) { mostrarAviso(`Não consegui salvar: ${err.message}`, 'erro'); }
    salvar.disabled = false;
  }
  salvar.addEventListener('click', enviar);
  area.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enviar(); } });
  return {
    definirContato(id) { contatoId = id; area.value = ''; lista.textContent = ''; if (!raiz.hidden) carregar(); },
    alternar() { raiz.hidden = !raiz.hidden; if (!raiz.hidden) { carregar(); area.focus(); } },
    esconder() { raiz.hidden = true; },
  };
}

// Conversas
const cvNotasBtn = document.getElementById('cvNotasBtn');
const cvPainelNotas = criarPainelNotas(document.getElementById('cvNotas'), (id, n) => {
  const c = cvContatos.find((x) => x.id === id);
  if (c) c.qtd_notas = n;
  if (cvAberto?.id === id) { cvAberto.qtd_notas = n; cvAtualizarBotaoNotas(); }
});
function cvAtualizarBotaoNotas() {
  const n = cvAberto?.qtd_notas || 0;
  cvNotasBtn.textContent = n ? `📝 Anotações (${n})` : '📝 Anotações';
  cvNotasBtn.classList.toggle('tem-notas', n > 0);
}
cvNotasBtn.addEventListener('click', () => cvPainelNotas.alternar());
// troca de conversa: o painel acompanha o contato aberto
let cvNotasContatoAtual = null;
setInterval(() => {
  const id = cvAberto?.id ?? null;
  if (id === cvNotasContatoAtual) return;
  cvNotasContatoAtual = id;
  cvPainelNotas.definirContato(id);
  if (!id) cvPainelNotas.esconder();
  cvAtualizarBotaoNotas();
}, 300);

// CRM (modal da conversa)
const crmNotasBtn = document.getElementById('crmConversaNotasBtn');
const crmPainelNotas = criarPainelNotas(document.getElementById('crmNotas'), (id, n) => {
  if (crmContatoAberto?.id === id) { crmContatoAberto.qtd_notas = n; crmNotasBtn.textContent = n ? `📝 Anotações (${n})` : '📝 Anotações'; }
});
crmNotasBtn.addEventListener('click', () => crmPainelNotas.alternar());
let crmNotasContatoAtual = null;
setInterval(() => {
  const id = crmContatoAberto?.id ?? null;
  if (id === crmNotasContatoAtual) return;
  crmNotasContatoAtual = id;
  crmPainelNotas.definirContato(id);
  if (!id) crmPainelNotas.esconder();
  crmNotasBtn.textContent = crmContatoAberto?.qtd_notas ? `📝 Anotações (${crmContatoAberto.qtd_notas})` : '📝 Anotações';
}, 300);

// Contatos (modal do contato): painel sempre aberto quando o contato ja existe
const ctNotasEl = document.getElementById('ctNotas');
const ctPainelNotas = criarPainelNotas(ctNotasEl, (id, n) => { const c = ctContatos.find((x) => x.id === id); if (c) c.qtd_notas = n; }, { fixo: true });

// a busca de Conversas tambem acha pelo texto das anotacoes
let cvIdsComNota = new Set();
let cvBuscaNotaTimer = null;
cvBusca.addEventListener('input', () => {
  clearTimeout(cvBuscaNotaTimer);
  const q = cvBusca.value.trim();
  if (q.length < 2) { if (cvIdsComNota.size) { cvIdsComNota = new Set(); renderizarListaConversas(); } return; }
  cvBuscaNotaTimer = setTimeout(async () => {
    try {
      const res = await fetch(`/api/crm/notas/buscar?q=${encodeURIComponent(q)}`, { headers: { 'x-app-password': appPassword } });
      const d = await res.json();
      if (res.ok && cvBusca.value.trim() === q) { cvIdsComNota = new Set(d.contatoIds || []); renderizarListaConversas(); }
    } catch { /* busca normal segue valendo */ }
  }, 350);
});

// ---------- Funil Follow Up (Dia 0 a Dia 5) ----------
// Cada lead tem tarefa por dia e data/hora programada pra ir pro dia seguinte; so avanca depois de
// "Tarefa executada" (a regra e do servidor - aqui so mostra e chama)
const ffuBoard = document.getElementById('ffuBoard');
const ffuModal = document.getElementById('ffuModal');
const ffuTarefasModal = document.getElementById('ffuTarefasModal');
const ffuFiltroNumero = document.getElementById('ffuFiltroNumero');
let ffuDados = { dias: [0, 1, 2, 3, 4, 5], tarefas: {}, leads: [], instancias: [] };
let ffuTimer = null;
let ffuEditandoId = null;
let ffuContatoId = null;
let ffuContatos = [];
const ffuHeaders = () => ({ 'x-app-password': appPassword, 'Content-Type': 'application/json' });
const ffuDH = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
function ffuParaInput(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function ffuAgendaPadrao() {
  return [1, 2, 3, 4, 5].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(9, 0, 0, 0); return ffuParaInput(d); });
}

function ffuCriarCard(l) {
  const card = document.createElement('div');
  card.className = 'crm-card ffu-card' + (l.atrasado ? ' ffu-atrasado' : '') + (l.tarefaFeita ? ' ffu-feito' : '');
  const nome = document.createElement('div');
  nome.className = 'crm-card-nome';
  nome.textContent = l.nome || l.numero || 'Sem nome';
  card.appendChild(nome);
  if (l.numero) { const n = document.createElement('div'); n.className = 'crm-card-numero'; n.textContent = l.numero; card.appendChild(n); }
  const op = document.createElement('div'); op.className = 'crm-card-operador' + (l.atendenteNome ? '' : ' livre'); op.textContent = l.atendenteNome ? `Operador: ${l.atendenteNome}` : 'Sem operador'; card.appendChild(op);
  const tarefa = document.createElement('div');
  tarefa.className = 'ffu-tarefa';
  tarefa.textContent = `Tarefa do Dia ${l.dia}: ${ffuDados.tarefas[l.dia] || ''}`;
  card.appendChild(tarefa);
  const selo = document.createElement('div');
  if (l.concluidoEm) {
    selo.className = 'ffu-selo ok'; selo.textContent = '✔ Funil concluído';
  } else if (l.tarefaFeita) {
    selo.className = 'ffu-selo ok';
    selo.textContent = `✔ Tarefa executada${l.tarefaFeitaPor ? ` por ${l.tarefaFeitaPor}` : ''}`;
  } else {
    selo.className = 'ffu-selo pend';
    selo.textContent = l.atrasado ? `⚠ Pendente de execução: já passou da data do Dia ${l.proximoDia}, só avança depois de executar` : '⚠ Pendente de execução da tarefa';
  }
  card.appendChild(selo);
  if (!l.concluidoEm && l.proximoEm) {
    const q = document.createElement('div'); q.className = 'ffu-quando';
    q.textContent = `Vai pro Dia ${l.proximoDia} em ${ffuDH(l.proximoEm)}`;
    card.appendChild(q);
  }
  const acoes = document.createElement('div');
  acoes.className = 'ffu-acoes';
  if (!l.concluidoEm && !l.tarefaFeita) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ffu-exec'; b.textContent = 'Tarefa executada';
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        const res = await fetch(`/api/funil-fu/leads/${l.id}/executar`, { method: 'POST', headers: ffuHeaders() });
        const d = await res.json();
        if (!res.ok) throw new Error(d.erro || 'erro');
        mostrarAviso(l.dia === 5 ? 'Funil concluído' : 'Tarefa executada', 'ok');
        carregarFunilFu();
      } catch (err) { b.disabled = false; mostrarAviso(err.message, 'erro'); }
    });
    acoes.appendChild(b);
  }
  if (!l.concluidoEm && l.dia < 5) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Reprogramar';
    b.addEventListener('click', () => ffuAbrirModal(l));
    acoes.appendChild(b);
  }
  const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remover';
  rm.addEventListener('click', async () => {
    if (!confirm(`Remover ${l.nome || l.numero || 'este lead'} do Funil Follow Up?`)) return;
    await fetch(`/api/funil-fu/leads/${l.id}`, { method: 'DELETE', headers: ffuHeaders() });
    carregarFunilFu();
  });
  acoes.appendChild(rm);
  card.appendChild(acoes);
  return card;
}

function ffuDesenhar() {
  ffuBoard.textContent = '';
  for (const dia of ffuDados.dias) {
    const col = document.createElement('div');
    col.className = 'crm-coluna';
    const leads = ffuDados.leads.filter((l) => l.dia === dia && (!visaoOp || contatoNoOperador({ atendente_id: l.atendenteId })));
    const head = document.createElement('div');
    head.className = 'crm-coluna-header';
    const t = document.createElement('span'); t.textContent = `Dia ${dia}`;
    const c = document.createElement('span'); c.className = 'crm-coluna-contagem'; c.textContent = leads.length;
    head.append(t, c);
    col.appendChild(head);
    const cards = document.createElement('div');
    cards.className = 'crm-coluna-cards';
    if (!leads.length) { const v = document.createElement('div'); v.className = 'crm-coluna-vazia'; v.textContent = 'Nenhum lead'; cards.appendChild(v); }
    leads.sort((a, b) => (Number(b.atrasado) - Number(a.atrasado)) || (Number(b.pendente) - Number(a.pendente)));
    for (const l of leads) cards.appendChild(ffuCriarCard(l));
    col.appendChild(cards);
    ffuBoard.appendChild(col);
  }
}

async function carregarFunilFu() {
  clearInterval(ffuTimer);
  ffuTimer = setInterval(() => { if (tabFunilFu.hidden) clearInterval(ffuTimer); else carregarFunilFu(); }, 30000);
  try {
    const q = ffuFiltroNumero.value ? `?instancia=${encodeURIComponent(ffuFiltroNumero.value)}` : '';
    const res = await fetch(`/api/funil-fu${q}`, { headers: ffuHeaders() });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    ffuDados = d;
    const atual = ffuFiltroNumero.value;
    ffuFiltroNumero.length = 1;
    for (const i of d.instancias || []) ffuFiltroNumero.add(new Option(i, i));
    ffuFiltroNumero.value = atual;
    ffuFiltroNumero.hidden = (d.instancias || []).length < 2;
    ffuDesenhar();
  } catch (err) {
    ffuBoard.textContent = '';
    const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = `Não consegui carregar o funil: ${err.message}`;
    ffuBoard.appendChild(p);
  }
}
ffuFiltroNumero.addEventListener('change', carregarFunilFu);
document.getElementById('ffuRefresh').addEventListener('click', carregarFunilFu);

function ffuMontarAgenda(valores, bloquearAteDia) {
  const box = document.getElementById('ffuAgendaCampos');
  box.textContent = '';
  for (let i = 0; i < 5; i++) {
    const dia = i + 1;
    const lab = document.createElement('label');
    lab.className = 'ct-campo';
    lab.textContent = `Passa para o Dia ${dia} em`;
    const inp = document.createElement('input');
    inp.type = 'datetime-local';
    inp.dataset.dia = dia;
    inp.value = valores[i];
    if (dia <= bloquearAteDia) inp.disabled = true;
    lab.appendChild(inp);
    box.appendChild(lab);
  }
}

async function ffuAbrirModal(lead) {
  ffuEditandoId = lead ? lead.id : null;
  ffuContatoId = null;
  document.getElementById('ffuModalErro').hidden = true;
  document.getElementById('ffuModalTitulo').textContent = lead ? `Reprogramar: ${lead.nome || lead.numero}` : 'Adicionar lead ao Dia 0';
  document.getElementById('ffuCamposLead').hidden = !!lead;
  if (lead) {
    ffuMontarAgenda(lead.agenda.map((a) => ffuParaInput(new Date(a.programadoEm))), lead.dia);
  } else {
    document.getElementById('ffuBuscaContato').value = '';
    document.getElementById('ffuNome').value = '';
    document.getElementById('ffuNumero').value = '';
    const sel = document.getElementById('ffuInstancia');
    sel.textContent = '';
    for (const i of ffuDados.instancias || []) sel.add(new Option(i, i));
    if (ffuFiltroNumero.value) sel.value = ffuFiltroNumero.value;
    document.getElementById('ffuInstanciaLabel').hidden = (ffuDados.instancias || []).length < 2;
    ffuMontarAgenda(ffuAgendaPadrao(), 0);
    try {
      const res = await fetch('/api/crm/base-contatos', { headers: ffuHeaders() });
      const d = await res.json();
      ffuContatos = d.contatos || [];
      const dl = document.getElementById('ffuContatosLista');
      dl.textContent = '';
      for (const c of ffuContatos.slice(0, 2000)) dl.appendChild(new Option(`${c.nome || 'Sem nome'} - ${c.numero}`, `${c.nome || 'Sem nome'} - ${c.numero}`));
    } catch { /* sem lista: digita na mao */ }
  }
  document.getElementById('ffuSalvarBtn').classList.remove('pendente', 'salvo');
  ffuModal.hidden = false;
}
document.getElementById('ffuNovo').addEventListener('click', () => ffuAbrirModal(null));
document.getElementById('ffuBuscaContato').addEventListener('change', (e) => {
  const c = ffuContatos.find((x) => `${x.nome || 'Sem nome'} - ${x.numero}` === e.target.value);
  if (!c) return;
  ffuContatoId = c.id;
  document.getElementById('ffuNome').value = c.nome || '';
  document.getElementById('ffuNumero').value = c.numero || '';
  if (c.instancia && (ffuDados.instancias || []).includes(c.instancia)) document.getElementById('ffuInstancia').value = c.instancia;
});
ffuModal.addEventListener('click', (e) => { if (e.target === ffuModal || e.target.closest('[data-fechar="ffuModal"]')) ffuModal.hidden = true; });
document.getElementById('ffuForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('ffuModalErro');
  erro.hidden = true;
  const agenda = [...document.querySelectorAll('#ffuAgendaCampos input')].map((i) => (i.value ? new Date(i.value).toISOString() : ''));
  const btn = document.getElementById('ffuSalvarBtn');
  btn.disabled = true;
  try {
    let res;
    if (ffuEditandoId) {
      res = await fetch(`/api/funil-fu/leads/${ffuEditandoId}/agenda`, { method: 'PUT', headers: ffuHeaders(), body: JSON.stringify({ agenda }) });
    } else {
      res = await fetch('/api/funil-fu/leads', {
        method: 'POST', headers: ffuHeaders(),
        body: JSON.stringify({ contatoId: ffuContatoId, nome: document.getElementById('ffuNome').value, numero: document.getElementById('ffuNumero').value, instancia: document.getElementById('ffuInstancia').value || null, agenda }),
      });
    }
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, ffuEditandoId ? 'Alerta de retorno atualizado' : 'Lead adicionado ao Dia 0');
    setTimeout(() => { ffuModal.hidden = true; }, 600);
    carregarFunilFu();
  } catch (err) {
    erro.textContent = err.message; erro.hidden = false;
  } finally { btn.disabled = false; }
});

document.getElementById('ffuTarefasBtn').addEventListener('click', () => {
  const box = document.getElementById('ffuTarefasCampos');
  box.textContent = '';
  for (const d of ffuDados.dias) {
    const lab = document.createElement('label'); lab.className = 'ct-campo'; lab.textContent = `Tarefa do Dia ${d}`;
    const ta = document.createElement('textarea'); ta.dataset.dia = d; ta.maxLength = 500; ta.value = ffuDados.tarefas[d] || '';
    lab.appendChild(ta); box.appendChild(lab);
  }
  document.getElementById('ffuTarefasSalvar').classList.remove('pendente', 'salvo');
  document.getElementById('ffuTarefasErro').hidden = true;
  ffuTarefasModal.hidden = false;
});
ffuTarefasModal.addEventListener('click', (e) => { if (e.target === ffuTarefasModal || e.target.closest('[data-fechar="ffuTarefasModal"]')) ffuTarefasModal.hidden = true; });
document.getElementById('ffuTarefasForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const tarefas = {};
  for (const ta of document.querySelectorAll('#ffuTarefasCampos textarea')) tarefas[ta.dataset.dia] = ta.value;
  const btn = document.getElementById('ffuTarefasSalvar');
  try {
    const res = await fetch('/api/funil-fu/tarefas', { method: 'PUT', headers: ffuHeaders(), body: JSON.stringify({ tarefas }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Tarefas dos dias salvas');
    setTimeout(() => { ffuTarefasModal.hidden = true; }, 600);
    carregarFunilFu();
  } catch (err) {
    const er = document.getElementById('ffuTarefasErro'); er.textContent = err.message; er.hidden = false;
  }
});

// botao "+ Funil Follow Up" nas conversas (Conversas e CRM): coloca o lead no Dia 0 do funil
async function adicionarAoFunilFu(contato, botao) {
  if (!contato?.id) return;
  botao.disabled = true;
  try {
    const res = await fetch('/api/funil-fu/do-crm', { method: 'POST', headers: { 'x-app-password': appPassword, 'Content-Type': 'application/json' }, body: JSON.stringify({ contatoId: contato.id }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    mostrarAviso(d.jaEstava ? 'Esse lead já está no Funil Follow Up' : 'Lead adicionado ao Dia 0 do Funil Follow Up', d.jaEstava ? 'erro' : 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  finally { botao.disabled = false; }
}
const cvFunilFuBtn = document.getElementById('cvFunilFuBtn');
const crmFunilFuBtn = document.getElementById('crmConversaFunilFu');
cvFunilFuBtn.addEventListener('click', () => adicionarAoFunilFu(cvAberto, cvFunilFuBtn));
crmFunilFuBtn.addEventListener('click', () => adicionarAoFunilFu(crmContatoAberto, crmFunilFuBtn));

// botao do CRM: leva pra importacao ja no modo "Espelhar" (coluna Follow Up)
document.getElementById('crmEspelharBtn').addEventListener('click', () => {
  ctImpEspelharPendente = true;
  mudarAba('contatos');
  setTimeout(() => document.getElementById('ctImportarBtn').click(), 150);
});

// ---------- Ferramentas de cada colaborador (so o acesso principal edita) ----------
const FERRAMENTAS_COLAB = [
  ['painel', 'Painel (Lumia/Chat)'], ['agenda', 'Agenda'], ['whatsapp', 'WhatsApp'], ['crm', 'CRM, Conversas, Contatos, Resultados e Origem dos leads'],
  ['auto', 'Auto Atendimento'], ['followUp', 'Follow Up'], ['aniversariantes', 'Aniversariantes do mês'], ['gestaoGeral', 'Lumia Gestão Geral'], ['followUpInteligente', 'Follow Up Inteligente'], ['funilFollowUp', 'Funil Follow Up'], ['indicacoes', 'Indicações'], ['resgateOrcamentos', 'Resgate de orçamentos'], ['escalaDentistas', 'Escala dos Dentistas'], ['conciencia', 'ConciencIA (pessoal)'],
  ['disparos', 'Disparos'], ['relatorios', 'Relatórios automáticos'], ['geradorRelatorios', 'Gerador de Relatórios'], ['integracoes', 'Integrações'], ['instagram', 'Instagram'], ['empresa', 'Minha Empresa'],
];
function abrirFerramentasColab(c) {
  const daConta = minhasTabsHabilitadas || meusDadosMe?.tabsValidas || FERRAMENTAS_COLAB.map(([k]) => k);
  const disponiveis = FERRAMENTAS_COLAB.filter(([k]) => daConta.includes(k));
  const atuais = Array.isArray(c.tabs) ? new Set(c.tabs) : new Set(disponiveis.map(([k]) => k));
  const fundo = document.createElement('div');
  fundo.className = 'ct-modal';
  const caixa = document.createElement('div');
  caixa.className = 'ct-caixa';
  const topo = document.createElement('div');
  topo.className = 'ct-caixa-topo';
  const titulo = document.createElement('strong');
  titulo.textContent = `Ferramentas de ${c.nome}`;
  const fechar = document.createElement('button');
  fechar.type = 'button'; fechar.className = 'ct-fechar'; fechar.textContent = '✕';
  topo.append(titulo, fechar);
  const info = document.createElement('p');
  info.className = 'ct-info';
  info.textContent = 'Marque o que esse colaborador pode usar. Ele terá uma versão do app só com essas ferramentas e verá apenas os leads dele. Só você, no acesso principal, pode trocar de visão para acompanhar o trabalho dele.';
  caixa.append(topo, info);
  const caixas = [];
  for (const [chave, nome] of disponiveis) {
    const lab = document.createElement('label');
    lab.className = 'ct-campo';
    lab.style.cssText = 'flex-direction:row;align-items:center;gap:8px;';
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = atuais.has(chave); cb.dataset.chave = chave;
    cb.style.width = 'auto';
    lab.append(cb, document.createTextNode(nome));
    caixa.appendChild(lab);
    caixas.push(cb);
  }
  const erro = document.createElement('p');
  erro.className = 'crm-conversa-erro'; erro.hidden = true;
  const rodape = document.createElement('div');
  rodape.className = 'ct-rodape';
  const espaco = document.createElement('span'); espaco.className = 'ct-espaco';
  const salvar = document.createElement('button');
  salvar.type = 'button'; salvar.className = 'relatorio-config-enviar'; salvar.textContent = 'Salvar';
  rodape.append(espaco, salvar);
  caixa.append(erro, rodape);
  fundo.appendChild(caixa);
  document.body.appendChild(fundo);
  const fecharModal = () => fundo.remove();
  fechar.addEventListener('click', fecharModal);
  fundo.addEventListener('click', (e) => { if (e.target === fundo) fecharModal(); });
  salvar.addEventListener('click', async () => {
    const tabs = caixas.filter((cb) => cb.checked).map((cb) => cb.dataset.chave);
    if (!tabs.length) { erro.textContent = 'Marque pelo menos uma ferramenta.'; erro.hidden = false; return; }
    salvar.disabled = true;
    try {
      // todas marcadas = volta ao padrao (herda tudo que a conta tem, inclusive o que for liberado depois)
      const res = await fetch(`/api/colaboradores/${c.id}/tabs`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-app-password': appPassword },
        body: JSON.stringify({ tabs: tabs.length === disponiveis.length ? null : tabs }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.erro || 'erro desconhecido');
      marcarSalvo(salvar, 'Ferramentas do colaborador salvas');
      setTimeout(() => { fecharModal(); carregarColaboradores(); fetch('/api/me', { headers: { 'x-app-password': appPassword } }).then((r) => r.json()).then((m) => { minhaVisao.operadores = m.operadores || minhaVisao.operadores; aplicarMenuPermitido(); }).catch(() => {}); }, 500);
    } catch (err) { erro.textContent = err.message; erro.hidden = false; salvar.disabled = false; }
  });
}

// ---------- Aniversariantes do mes (integrado ao Clinicorp) ----------

const anivAtivo = document.getElementById('anivAtivo');
const anivAtivoLabel = document.getElementById('anivAtivoLabel');
const anivHora = document.getElementById('anivHora');
const anivMensagem = document.getElementById('anivMensagem');
const anivUsarIa = document.getElementById('anivUsarIa');
const anivUsarIaLabel = document.getElementById('anivUsarIaLabel');
const anivInstrucoesIa = document.getElementById('anivInstrucoesIa');
const anivSalvar = document.getElementById('anivSalvar');
const anivErro = document.getElementById('anivErro');
const anivArquivoInput = document.getElementById('anivArquivoInput');
const anivArquivoEscolher = document.getElementById('anivArquivoEscolher');
const anivArquivoNome = document.getElementById('anivArquivoNome');
const anivArquivoEnviar = document.getElementById('anivArquivoEnviar');
const anivArquivosLista = document.getElementById('anivArquivosLista');
const anivTesteNumero = document.getElementById('anivTesteNumero');
const anivTesteEnviar = document.getElementById('anivTesteEnviar');
const anivTesteMsg = document.getElementById('anivTesteMsg');
const anivMesAnt = document.getElementById('anivMesAnt');
const anivMesProx = document.getElementById('anivMesProx');
const anivMesLabel = document.getElementById('anivMesLabel');
const anivSincronizar = document.getElementById('anivSincronizar');
const anivBtnHoje = document.getElementById('anivHoje');
let anivUltimaSync = null;
anivBtnHoje.addEventListener('click', () => anivAtualizarHoje(false));
const anivDiag = document.getElementById('anivDiag');
const anivListaErro = document.getElementById('anivListaErro');
const anivLista = document.getElementById('anivLista');
const anivPerfisBox = document.getElementById('anivPerfis');
const anivMesesAtivo = document.getElementById('anivMesesAtivo');
const anivVer = document.getElementById('anivVer');

const ANIV_MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const ANIV_STATUS = { pendente: 'Agendado', enviando: 'Enviando...', enviado: 'Enviado ✓', falhou: 'Falhou', pulado: 'Pulado', sem_telefone: 'Sem telefone' };
const anivHoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Maceio' }));
let anivAno = anivHoje.getFullYear();
let anivMes = anivHoje.getMonth() + 1;
let anivArquivoSelecionado = null;
let anivFiltro = null; // perfis que recebem a mensagem (null = todos)
let anivItens = []; // programacao do mes mostrada na tela
const ANIV_PERFIS = [
  { id: 'agendado', rotulo: 'Agendado', descricao: 'tem consulta marcada daqui pra frente' },
  { id: 'ativo', rotulo: 'Ativo', descricao: 'veio, ou tem consulta, nos últimos meses (defina abaixo)' },
  { id: 'em_tratamento', rotulo: 'Em tratamento', descricao: 'orçamento aprovado ainda não concluído' },
  { id: 'finalizado', rotulo: 'Finalizado', descricao: 'orçamentos aprovados todos concluídos' },
  { id: 'inativo', rotulo: 'Inativo', descricao: 'sem consulta, agendamento ou tratamento recentes' },
];
const ANIV_ROTULO_PERFIL = { ...Object.fromEntries(ANIV_PERFIS.map((p) => [p.id, p.rotulo])), indefinido: 'Não identificado' };

function anivHeaders(json = true) {
  return json ? { 'Content-Type': 'application/json', 'x-app-password': appPassword } : { 'x-app-password': appPassword };
}

async function anivChamar(url, opcoes = {}) {
  const res = await fetch(url, { ...opcoes, headers: anivHeaders(!!opcoes.body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
  return data;
}

// ---- numero pelo qual os aniversarios saem + controle do envio em andamento (pausar / continuar / cancelar) ----
const anivNumero = document.getElementById('anivNumero');
const anivNumeroAviso = document.getElementById('anivNumeroAviso');
const anivEnvioBarra = document.getElementById('anivEnvioBarra');
const anivEnvioTexto = document.getElementById('anivEnvioTexto');
const anivEnvioPausar = document.getElementById('anivEnvioPausar');
const anivEnvioContinuar = document.getElementById('anivEnvioContinuar');
const anivEnvioCancelar = document.getElementById('anivEnvioCancelar');
let anivNumeroEscolhido = null;
let anivEnvioTimer = null;
let anivEnvioEstavaAtivo = false;
let anivEnvioEsconder = null;

function anivRotuloNumero() {
  const o = anivNumero.selectedOptions[0];
  return o && o.value ? o.textContent.replace(/\s+—\s+(conectado|desconectado)$/, '') : '';
}
// sem numero escolhido nada e enviado (o servidor tambem recusa)
function anivExigeNumero() {
  if (anivNumeroEscolhido) return true;
  mostrarAviso('Escolha o número de envio antes de enviar (campo "Enviar pelo número").', 'erro');
  anivNumero.focus();
  return false;
}

async function carregarNumerosAniv() {
  try {
    const d = await anivChamar('/api/aniversariantes/numeros');
    anivNumero.textContent = '';
    anivNumero.add(new Option('Escolha o número...', ''));
    for (const n of d.numeros) {
      const o = new Option(`${n.nome}${n.numero ? ` · +${n.numero}` : ''} — ${n.conectado ? 'conectado' : 'desconectado'}`, n.nome);
      o.disabled = !n.conectado && n.nome !== d.escolhido; // so da pra escolher numero conectado
      anivNumero.add(o);
    }
    anivNumeroEscolhido = d.escolhido && d.numeros.some((n) => n.nome === d.escolhido) ? d.escolhido : null;
    anivNumero.value = anivNumeroEscolhido || '';
    const atual = d.numeros.find((n) => n.nome === d.escolhido);
    anivNumeroAviso.textContent = !d.escolhido ? 'Nenhum número escolhido: nada é enviado até você escolher.'
      : !atual ? 'O número escolhido não existe mais nesta conta. Escolha outro.'
        : !atual.conectado ? 'O número escolhido está desconectado: reconecte na aba WhatsApp ou escolha outro.' : '';
    anivNumeroAviso.classList.toggle('aviso', !!anivNumeroAviso.textContent);
    if (!d.numeros.length) anivNumeroAviso.textContent = 'Nenhum WhatsApp conectado nesta conta. Conecte um número na aba WhatsApp.';
  } catch (err) { anivNumeroAviso.textContent = err.message; anivNumeroAviso.classList.add('aviso'); }
}
anivNumero.addEventListener('change', async () => {
  try {
    await anivChamar('/api/aniversariantes/numero', { method: 'POST', body: JSON.stringify({ nome: anivNumero.value }) });
    mostrarAviso(anivNumero.value ? 'Número de envio salvo' : 'Número de envio removido', 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  carregarNumerosAniv();
});

function desenharEnvioAniv(s) {
  clearTimeout(anivEnvioEsconder);
  if (!s || (!s.ativo && !s.terminouEm)) { anivEnvioBarra.hidden = true; return; }
  const rotulo = { rodando: 'Enviando', pausado: 'Envio pausado', cancelando: 'Cancelando...', concluido: 'Envio concluído', cancelado: 'Envio cancelado', interrompido: 'Envio interrompido' }[s.estado] || 'Envio';
  anivEnvioTexto.textContent = `${rotulo}: ${s.enviados} de ${s.total} enviados${s.falhas ? ` · ${s.falhas} falha(s)` : ''}${s.semWhatsapp ? ` · ${s.semWhatsapp} sem WhatsApp (pulados)` : ''}${s.instancia ? ` · número ${s.instancia}` : ''}${s.erro ? ` · ${s.erro}` : ''}`;
  anivEnvioPausar.hidden = s.estado !== 'rodando';
  anivEnvioContinuar.hidden = s.estado !== 'pausado';
  anivEnvioCancelar.hidden = !s.ativo || s.estado === 'cancelando';
  anivEnvioBarra.classList.toggle('final', !s.ativo);
  anivEnvioBarra.classList.toggle('pausado', s.estado === 'pausado');
  anivEnvioBarra.hidden = false;
  if (!s.ativo) anivEnvioEsconder = setTimeout(() => { anivEnvioBarra.hidden = true; }, 20000);
}
async function atualizarEnvioAniv() {
  clearTimeout(anivEnvioTimer);
  try {
    const s = await anivChamar('/api/aniversariantes/envio');
    desenharEnvioAniv(s);
    if (s.ativo) anivEnvioTimer = setTimeout(atualizarEnvioAniv, 3000);
    if (anivEnvioEstavaAtivo && !s.ativo) carregarListaAniv(); // terminou: atualiza a lista
    anivEnvioEstavaAtivo = !!s.ativo;
  } catch { /* sem conexao: tenta de novo na proxima abertura */ }
}
async function anivControleEnvio(acao) {
  try {
    desenharEnvioAniv(await anivChamar(`/api/aniversariantes/envio/${acao}`, { method: 'POST' }));
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  atualizarEnvioAniv();
}
anivEnvioPausar.addEventListener('click', () => anivControleEnvio('pausar'));
anivEnvioContinuar.addEventListener('click', () => anivControleEnvio('continuar'));
anivEnvioCancelar.addEventListener('click', () => {
  if (confirm('Cancelar o envio?\n\nQuem ainda não recebeu continua pendente e nada novo sai. A mensagem que já está saindo termina.')) anivControleEnvio('cancelar');
});

anivAtivo.addEventListener('change', () => { anivAtivoLabel.textContent = anivAtivo.checked ? 'Ativado' : 'Desativado'; });
anivUsarIa.addEventListener('change', () => {
  anivUsarIaLabel.textContent = anivUsarIa.checked ? 'IA reescreve a mensagem pra cada paciente' : 'IA nao reescreve (todos recebem o texto acima)';
});

async function carregarAniversariantes() {
  anivErro.hidden = true;
  carregarNumerosAniv();
  atualizarEnvioAniv();
  try {
    const config = await anivChamar('/api/aniversariantes/config');
    anivAtivo.checked = !!config.ativo;
    anivAtivoLabel.textContent = config.ativo ? 'Ativado' : 'Desativado';
    anivHora.value = config.horaEnvio || '09:00';
    anivMensagem.value = config.mensagem || '';
    anivUsarIa.checked = !!config.usarIa;
    anivUsarIaLabel.textContent = config.usarIa ? 'IA reescreve a mensagem pra cada paciente' : 'IA nao reescreve (todos recebem o texto acima)';
    anivInstrucoesIa.value = config.instrucoesIa || '';
    anivAplicarConfigPerfis(config);
    anivUltimaSync = config.ultimaSync || null;
    mostrarDiagnosticoAniv(config.ultimaSync);
  } catch (err) {
    anivErro.textContent = `Nao consegui carregar a configuracao: ${err.message}`;
    anivErro.hidden = false;
  }
  carregarArquivosAniv();
  carregarListaAniv();
  anivAtualizarHoje(true).then(anivSincronizarMesSeFaltar);
}

// Aniversariantes de hoje: 1 chamada ao Clinicorp (segundos), em vez do mes todo. Ao abrir a aba, se ainda
// nao buscou hoje, faz sozinho em segundo plano e redesenha a lista.
let anivBuscandoHoje = false;
// depois dos de hoje (rapido), completa o mes todo em segundo plano - e o que alimenta a coluna "Em atraso"
function anivSincronizarMesSeFaltar() {
  const agora = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
  const [ano, mes] = agora.split('-').map(Number);
  const ult = anivUltimaSync;
  const completoHoje = ult && !ult.soHoje && ult.ano === ano && ult.mes === mes && ult.quando && new Date(ult.quando).toLocaleDateString('en-CA', { timeZone: 'America/Maceio' }) === agora;
  if (completoHoje || anivAno !== ano || anivMes !== mes) return;
  anivSincronizarMes(true);
}

async function anivAtualizarHoje(silencioso) {
  const agora = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
  const [ano, mes] = agora.split('-').map(Number);
  if (anivBuscandoHoje) return;
  anivBuscandoHoje = true;
  anivBtnHoje.disabled = true;
  anivBtnHoje.textContent = 'Buscando hoje...';
  try {
    const { resumo } = await anivChamar('/api/aniversariantes/sincronizar', { method: 'POST', body: JSON.stringify({ ano, mes, soHoje: true }) });
    if (!resumo.soHoje || !anivUltimaSync || anivUltimaSync.soHoje) anivUltimaSync = resumo;
    if (anivAno === ano && anivMes === mes) await carregarListaAniv();
    if (!silencioso) mostrarDiagnosticoAniv(resumo);
  } catch (err) {
    if (!silencioso) { anivListaErro.textContent = err.message; anivListaErro.hidden = false; }
  } finally {
    anivBuscandoHoje = false;
    anivBtnHoje.disabled = false;
    anivBtnHoje.textContent = 'Atualizar hoje';
  }
}

function mostrarDiagnosticoAniv(sync) {
  if (!sync) { anivDiag.hidden = true; return; }
  const quando = new Date(sync.quando).toLocaleString('pt-BR', { timeZone: 'America/Maceio' });
  let txt = `Ultima sincronizacao (${sync.soHoje ? 'so hoje, ' : ''}${ANIV_MESES[sync.mes - 1]}/${sync.ano}) em ${quando}: ${sync.total} aniversariante(s)`;
  if (sync.semTelefone) txt += `, ${sync.semTelefone} sem telefone`;
  if (sync.falhas) txt += `, ${sync.falhas} dia(s) com erro no Clinicorp`;
  txt += '.';
  if (sync.perfis) {
    const partes = Object.entries(sync.perfis).filter(([, n]) => n > 0).map(([id, n]) => `${n} ${(ANIV_ROTULO_PERFIL[id] || id).toLowerCase()}`);
    if (partes.length) txt += ` Perfis: ${partes.join(', ')}.`;
  }
  if (sync.avisosPerfil?.length) txt += ` Atenção: ${sync.avisosPerfil.join(' ')}`;
  if (!sync.total && sync.camposVistos?.length === 0) txt += ' O Clinicorp nao devolveu nenhum paciente - se tem aniversariantes nesse mes, avise o suporte.';
  anivDiag.textContent = txt;
  anivDiag.hidden = false;
}

anivSalvar.addEventListener('click', async () => {
  anivErro.hidden = true;
  if (!anivMensagem.value.trim()) { anivErro.textContent = 'Escreva a mensagem de aniversario.'; anivErro.hidden = false; return; }
  anivSalvar.disabled = true;
  try {
    await anivChamar('/api/aniversariantes/config', {
      method: 'POST',
      body: JSON.stringify(anivPayloadConfig()),
    });
    anivFiltro = anivLerPerfis();
    desenharListaAniv();
    addBubble(`Configurações dos Aniversariantes salvas${anivAtivo.checked ? '' : ' (desativado)'}.`, 'system');
  } catch (err) {
    anivErro.textContent = err.message;
    anivErro.hidden = false;
  } finally {
    anivSalvar.disabled = false;
  }
});

// ----- arquivos -----

anivArquivoEscolher.addEventListener('click', () => anivArquivoInput.click());
anivArquivoInput.addEventListener('change', () => {
  anivArquivoSelecionado = anivArquivoInput.files[0] || null;
  anivArquivoNome.textContent = anivArquivoSelecionado ? anivArquivoSelecionado.name : 'Nenhum arquivo escolhido';
});

anivArquivoEnviar.addEventListener('click', async () => {
  if (!anivArquivoSelecionado) { addBubble('Escolhe um arquivo primeiro.', 'system'); return; }
  if (anivArquivoSelecionado.size > 12 * 1024 * 1024) { addBubble('Arquivo acima de 12 MB - use um video mais curto ou comprimido.', 'system'); return; }
  anivArquivoEnviar.disabled = true;
  try {
    const base64 = await arquivoParaBase64(anivArquivoSelecionado);
    await anivChamar('/api/aniversariantes/arquivos', {
      method: 'POST',
      body: JSON.stringify({ nomeArquivo: anivArquivoSelecionado.name, mediaType: anivArquivoSelecionado.type || 'application/octet-stream', base64 }),
    });
    anivArquivoSelecionado = null;
    anivArquivoInput.value = '';
    anivArquivoNome.textContent = 'Nenhum arquivo escolhido';
    carregarArquivosAniv();
  } catch (err) {
    addBubble(`Erro enviando arquivo: ${err.message}`, 'system');
  } finally {
    anivArquivoEnviar.disabled = false;
  }
});

async function carregarArquivosAniv() {
  anivArquivosLista.textContent = '';
  try {
    const { arquivos } = await anivChamar('/api/aniversariantes/arquivos');
    if (!arquivos.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum arquivo cadastrado - vai so o texto.';
      anivArquivosLista.appendChild(vazio);
      return;
    }
    for (const arq of arquivos) {
      const item = document.createElement('div');
      item.className = 'auto-arquivo-item';
      const info = document.createElement('div');
      info.className = 'auto-arquivo-info';
      const nome = document.createElement('div');
      nome.className = 'auto-arquivo-nome';
      nome.textContent = arq.nome_arquivo;
      const detalhe = document.createElement('div');
      detalhe.className = 'auto-arquivo-detalhe';
      detalhe.textContent = `${arq.media_type} · ${formatarTamanho(Number(arq.tamanho))}`;
      info.append(nome, detalhe);
      const apagar = document.createElement('button');
      apagar.type = 'button';
      apagar.className = 'agenda-evento-cancelar';
      apagar.textContent = '✕';
      apagar.title = 'Apagar arquivo';
      apagar.addEventListener('click', async () => {
        if (!confirm(`Apagar "${arq.nome_arquivo}"?`)) return;
        try { await anivChamar(`/api/aniversariantes/arquivos/${arq.id}`, { method: 'DELETE' }); carregarArquivosAniv(); } catch (err) { addBubble(`Erro apagando arquivo: ${err.message}`, 'system'); }
      });
      item.append(info, apagar);
      anivArquivosLista.appendChild(item);
    }
  } catch (err) {
    const erro = document.createElement('p');
    erro.className = 'agenda-vazia';
    erro.textContent = `Nao consegui carregar os arquivos: ${err.message}`;
    anivArquivosLista.appendChild(erro);
  }
}

anivTesteEnviar.addEventListener('click', async () => {
  anivTesteMsg.hidden = true;
  if (!anivTesteNumero.value.trim()) { anivTesteMsg.textContent = 'Informe o seu WhatsApp com DDD.'; anivTesteMsg.hidden = false; return; }
  anivTesteEnviar.disabled = true;
  try {
    // salva antes, pra o teste usar exatamente o texto/arquivos que estao na tela
    await anivChamar('/api/aniversariantes/config', {
      method: 'POST',
      body: JSON.stringify(anivPayloadConfig()),
    });
    await anivChamar('/api/aniversariantes/teste', { method: 'POST', body: JSON.stringify({ numero: anivTesteNumero.value.trim() }) });
    anivTesteMsg.textContent = 'Teste enviado! Confira o seu WhatsApp.';
  } catch (err) {
    anivTesteMsg.textContent = `Nao enviou: ${err.message}`;
  } finally {
    anivTesteMsg.hidden = false;
    anivTesteEnviar.disabled = false;
  }
});

// ----- programacao do mes -----

anivMesAnt.addEventListener('click', () => { anivMes -= 1; if (anivMes < 1) { anivMes = 12; anivAno -= 1; } carregarListaAniv(); });
anivMesProx.addEventListener('click', () => { anivMes += 1; if (anivMes > 12) { anivMes = 1; anivAno += 1; } carregarListaAniv(); });

let anivSincMesRodando = false;
async function anivSincronizarMes(silencioso) {
  if (anivSincMesRodando) return;
  anivSincMesRodando = true;
  if (!silencioso) anivListaErro.hidden = true;
  anivSincronizar.disabled = true;
  anivSincronizar.textContent = silencioso ? 'Atualizando o mês...' : 'Buscando no Clinicorp...';
  try {
    const { resumo } = await anivChamar('/api/aniversariantes/sincronizar', { method: 'POST', body: JSON.stringify({ ano: anivAno, mes: anivMes }) });
    anivUltimaSync = resumo;
    mostrarDiagnosticoAniv(resumo);
    await carregarListaAniv();
  } catch (err) {
    if (!silencioso) { anivListaErro.textContent = err.message; anivListaErro.hidden = false; }
  } finally {
    anivSincMesRodando = false;
    anivSincronizar.disabled = false;
    anivSincronizar.textContent = 'Sincronizar o mês todo';
  }
}
anivSincronizar.addEventListener('click', () => anivSincronizarMes(false));

async function carregarListaAniv() {
  anivMesLabel.textContent = `${ANIV_MESES[anivMes - 1]} ${anivAno}`;
  anivListaErro.hidden = true;
  anivLista.textContent = '';
  try {
    const { itens, totalAtraso } = await anivChamar(`/api/aniversariantes/mes?ano=${anivAno}&mes=${anivMes}`);
    anivItens = itens;
    anivTotalAtraso = totalAtraso || 0;
    if (!itens.length) {
      const vazio = document.createElement('p');
      vazio.className = 'agenda-vazia';
      vazio.textContent = 'Nenhum aniversariante programado nesse mes ainda - clique em "Sincronizar com o Clinicorp".';
      anivLista.appendChild(vazio);
      return;
    }
    desenharListaAniv();
  } catch (err) {
    anivListaErro.textContent = `Nao consegui carregar a programacao: ${err.message}`;
    anivListaErro.hidden = false;
  }
}

function criarItemAniv(it) {
  const hojeIso = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
  const card = document.createElement('div');
  const fora = it.status === 'pendente' && !anivPassa(it.perfis);
  card.className = `aniv-item${it.data_envio === hojeIso ? ' hoje' : ''}${fora ? ' fora' : ''}`;

  const dia = document.createElement('div');
  dia.className = 'aniv-dia';
  dia.textContent = it.data_envio.slice(8, 10);
  const mesPeq = document.createElement('small');
  mesPeq.textContent = ANIV_MESES[Number(it.data_envio.slice(5, 7)) - 1].slice(0, 3);
  dia.appendChild(mesPeq);

  const info = document.createElement('div');
  const nome = document.createElement('div');
  nome.className = 'aniv-nome';
  nome.textContent = it.nome;
  const chip = document.createElement('span');
  chip.className = `aniv-chip ${it.status}`;
  chip.textContent = ANIV_STATUS[it.status] || it.status;
  nome.appendChild(chip);
  const detalhe = document.createElement('div');
  detalhe.className = 'aniv-detalhe';
  const partes = [it.telefone ? `+${it.telefone}` : 'sem telefone no Clinicorp'];
  if (it.mensagem) partes.push('texto personalizado');
  if (it.enviado_em) partes.push(`enviado ${new Date(it.enviado_em).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`);
  if (it.erro) partes.push(it.erro);
  detalhe.textContent = partes.join(' · ');
  const tags = document.createElement('div');
  tags.className = 'aniv-tags';
  for (const p of it.perfis || []) {
    const t = document.createElement('span');
    t.className = 'aniv-tag';
    t.textContent = ANIV_ROTULO_PERFIL[p] || p;
    tags.appendChild(t);
  }
  if (!(it.perfis || []).length) {
    const t = document.createElement('span');
    t.className = 'aniv-tag';
    t.textContent = 'Perfil não identificado - sincronize';
    tags.appendChild(t);
  }
  if (fora) {
    const t = document.createElement('span');
    t.className = 'aniv-tag aviso';
    t.textContent = 'Fora do filtro - não será enviado';
    tags.appendChild(t);
  }
  info.append(nome, detalhe, tags);

  const acoes = document.createElement('div');
  acoes.className = 'aniv-acoes';
  const botao = (rotulo, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = rotulo;
    b.addEventListener('click', async () => {
      b.disabled = true;
      try { await fn(); } catch (err) { anivListaErro.textContent = err.message; anivListaErro.hidden = false; } finally { b.disabled = false; }
    });
    acoes.appendChild(b);
  };

  const editavel = ['pendente', 'pulado', 'falhou', 'sem_telefone'].includes(it.status);
  const editor = document.createElement('div');
  editor.className = 'aniv-editor';
  editor.hidden = true;
  const ta = document.createElement('textarea');
  ta.maxLength = 1500;
  ta.value = it.mensagem || '';
  ta.placeholder = 'Texto so desse paciente (use {nome}). Vazio = usa a mensagem padrao.';
  const salvarTexto = document.createElement('button');
  salvarTexto.type = 'button';
  salvarTexto.textContent = 'Salvar texto';
  salvarTexto.addEventListener('click', async () => {
    try {
      await anivChamar(`/api/aniversariantes/envios/${it.id}`, { method: 'PATCH', body: JSON.stringify({ mensagem: ta.value }) });
      carregarListaAniv();
    } catch (err) { anivListaErro.textContent = err.message; anivListaErro.hidden = false; }
  });
  editor.append(ta, salvarTexto);

  if (['pendente', 'falhou'].includes(it.status) && it.telefone) {
    botao('Enviar agora', async () => {
      if (!anivExigeNumero()) return;
      if (!confirm(`Enviar agora a mensagem de aniversário para ${it.nome}, pelo número ${anivRotuloNumero()}?${fora ? '\n\nAtenção: esse paciente está FORA do filtro de perfis, mas o envio manual ignora o filtro.' : ''}`)) return;
      await anivChamar(`/api/aniversariantes/envios/${it.id}/enviar`, { method: 'POST' });
      await carregarListaAniv();
    });
  }
  if (it.status === 'pendente') botao('Pular', async () => { await anivChamar(`/api/aniversariantes/envios/${it.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'pulado' }) }); await carregarListaAniv(); });
  if (it.status === 'pulado' && it.telefone) botao('Reativar', async () => { await anivChamar(`/api/aniversariantes/envios/${it.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'pendente' }) }); await carregarListaAniv(); });
  if (editavel) botao('Editar texto', async () => { editor.hidden = !editor.hidden; });

  card.append(dia, info, acoes, editor);
  return card;
}

// ----- filtro por perfil -----

function anivMontarPerfis() {
  if (anivPerfisBox.childElementCount) return;
  for (const p of ANIV_PERFIS) {
    const label = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = p.id;
    cb.checked = true;
    const texto = document.createElement('span');
    texto.textContent = p.rotulo;
    const dica = document.createElement('small');
    dica.textContent = p.descricao;
    texto.appendChild(dica);
    label.append(cb, texto);
    anivPerfisBox.appendChild(label);
  }
}

// null = todos os perfis marcados (sem filtro)
function anivLerPerfis() {
  const marcados = [...anivPerfisBox.querySelectorAll('input:checked')].map((i) => i.value);
  return marcados.length === ANIV_PERFIS.length ? null : marcados;
}

function anivAplicarConfigPerfis(config) {
  anivMontarPerfis();
  anivFiltro = Array.isArray(config.perfisFiltro) && config.perfisFiltro.length ? config.perfisFiltro : null;
  for (const cb of anivPerfisBox.querySelectorAll('input')) cb.checked = !anivFiltro || anivFiltro.includes(cb.value);
  anivMesesAtivo.value = config.mesesAtivo || 12;
}

function anivPayloadConfig() {
  return {
    ativo: anivAtivo.checked,
    horaEnvio: anivHora.value,
    mensagem: anivMensagem.value.trim(),
    usarIa: anivUsarIa.checked,
    instrucoesIa: anivInstrucoesIa.value.trim(),
    perfisFiltro: anivLerPerfis(),
    mesesAtivo: Number(anivMesesAtivo.value) || 12,
  };
}

// o paciente recebe se tiver pelo menos um dos perfis marcados (sem filtro = todos, inclusive nao identificados)
function anivPassa(perfis) {
  if (!anivFiltro) return true;
  return Array.isArray(perfis) && perfis.some((p) => anivFiltro.includes(p));
}

// Quadro estilo CRC do Clinicorp: Do dia / Em atraso / Contato realizado (+ Proximos dias)
function anivCategoria(it) {
  const hojeIso = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
  if (it.status === 'enviado') return 'realizado';
  if (it.data_envio === hojeIso) return 'hoje';
  return it.data_envio < hojeIso ? 'atraso' : 'proximos';
}

const ANIV_COLUNAS = [
  { id: 'hoje', titulo: 'Do dia', envio: 'hoje' },
  { id: 'atraso', titulo: 'Em atraso', envio: 'atrasados' },
  { id: 'realizado', titulo: 'Contato realizado', envio: null },
  { id: 'proximos', titulo: 'Próximos dias', envio: null },
];
let anivPollTimer = null;
let anivTotalAtraso = 0; // atrasados de todos os meses ja sincronizados

// o que da pra enviar de verdade: pendente/falhou, com telefone e dentro do filtro de perfis
const anivEnviavel = (it) => (it.status === 'pendente' || it.status === 'falhou') && !!it.telefone && anivPassa(it.perfis);

async function anivEnviarLote(itens, rotulo) {
  const ids = itens.filter(anivEnviavel).map((it) => it.id);
  if (!ids.length) { addBubble(`Ninguém ${rotulo} pode receber agora (sem telefone, já enviado ou fora do filtro de perfis).`, 'system'); return; }
  if (!anivExigeNumero()) return;
  if (!confirm(`Enviar a mensagem de aniversário para ${ids.length} paciente(s) (${rotulo}) pelo número ${anivRotuloNumero()}?\n\nSai em segundo plano, com 20 a 45 segundos entre cada um. Quem está fora do filtro de perfis não recebe.`)) return;
  anivListaErro.hidden = true;
  try {
    const r = await anivChamar('/api/aniversariantes/enviar-lote', { method: 'POST', body: JSON.stringify({ ids }) });
    addBubble(r.total ? `Enviando ${r.total} mensagem(ns) em segundo plano${r.ignorados ? ` (${r.ignorados} ficaram de fora)` : ''}.` : 'Nenhum paciente pôde receber agora.', 'system');
    clearInterval(anivPollTimer);
    atualizarEnvioAniv();
    let voltas = 0;
    if (r.total) anivPollTimer = setInterval(() => { carregarListaAniv(); if (++voltas >= 90) clearInterval(anivPollTimer); }, 20000);
  } catch (err) {
    anivListaErro.textContent = err.message;
    anivListaErro.hidden = false;
  }
}

function desenharListaAniv() {
  anivLista.textContent = '';
  const ver = anivVer.value;
  const filtrados = anivItens.filter((it) => {
    if (ver === 'todos') return true;
    if (ver === 'fora') return it.status === 'pendente' && !anivPassa(it.perfis);
    return (it.perfis || []).includes(ver);
  });
  const quadro = document.createElement('div');
  quadro.className = 'aniv-kanban';
  for (const col of ANIV_COLUNAS) {
    const itens = filtrados.filter((it) => anivCategoria(it) === col.id);
    const caixa = document.createElement('div');
    caixa.className = 'aniv-col';
    const titulo = document.createElement('h4');
    titulo.textContent = col.titulo;
    const qtd = document.createElement('div');
    qtd.className = 'aniv-col-qtd';
    const n = document.createElement('strong');
    n.textContent = String(itens.length);
    qtd.append('Quantidade', n);
    caixa.append(titulo, qtd);
    if (col.id === 'atraso') {
      const tot = document.createElement('p');
      tot.className = 'aniv-col-vazia';
      tot.textContent = `Total em atraso (todos os meses sincronizados): ${anivTotalAtraso}`;
      caixa.appendChild(tot);
    }
    if (col.envio) {
      const enviaveis = itens.filter(anivEnviavel);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'aniv-col-envio';
      b.textContent = enviaveis.length ? `Enviar para ${enviaveis.length === 1 ? '1 paciente' : `os ${enviaveis.length}`}` : 'Nada a enviar';
      b.disabled = !enviaveis.length;
      b.addEventListener('click', () => anivEnviarLote(itens, col.titulo.toLowerCase()));
      caixa.appendChild(b);
    }
    const lista = document.createElement('div');
    lista.className = 'aniv-col-lista';
    if (!itens.length) {
      const vazio = document.createElement('p');
      vazio.className = 'aniv-col-vazia';
      vazio.textContent = 'Ninguém aqui.';
      lista.appendChild(vazio);
    }
    for (const it of itens) lista.appendChild(criarItemAniv(it));
    caixa.appendChild(lista);
    quadro.appendChild(caixa);
  }
  anivLista.appendChild(quadro);
}

anivVer.addEventListener('change', desenharListaAniv);

// ---------- Indicações (indicador -> indicado, funil de contato da CRM de indicações) ----------
const indBoard = document.getElementById('indBoard');
const indModal = document.getElementById('indModal');
const indImpModal = document.getElementById('indImpModal');
const indLinkModal = document.getElementById('indLinkModal');
let indDados = { etapas: [], origens: {}, indicados: [], token: '' };
let indLinhasImp = [];
const indH = () => ({ 'x-app-password': appPassword, 'Content-Type': 'application/json' });
const indSemAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const indQuando = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

// ---- arrastar e soltar entre colunas (igual ao CRM) ----
let indArrastando = null; // { tipo: 'resp' | 'ind', id }
function indAtivarArraste(card, tipo, id) {
  card.draggable = true;
  card.addEventListener('dragstart', (e) => { indArrastando = { tipo, id }; card.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', String(id)); e.dataTransfer.effectAllowed = 'move'; } catch { /* sem dataTransfer */ } });
  card.addEventListener('dragend', () => { card.classList.remove('dragging'); indArrastando = null; });
}
function indAtivarSoltar(coluna, tipo, etapaId) {
  coluna.addEventListener('dragover', (e) => { if (indArrastando?.tipo !== tipo) return; e.preventDefault(); coluna.classList.add('drag-over'); });
  coluna.addEventListener('dragleave', () => coluna.classList.remove('drag-over'));
  coluna.addEventListener('drop', async (e) => {
    e.preventDefault();
    coluna.classList.remove('drag-over');
    const a = indArrastando;
    if (!a || a.tipo !== tipo) return;
    const url = tipo === 'resp' ? `/api/indicacoes/respostas/${a.id}/etapa` : `/api/indicacoes/${a.id}/etapa`;
    try {
      const r = await fetch(url, { method: 'POST', headers: indH(), body: JSON.stringify({ etapa: etapaId }) });
      if (!r.ok) mostrarAviso((await r.json().catch(() => ({}))).erro || 'Não consegui mover', 'erro');
    } catch (err) { mostrarAviso(err.message, 'erro'); }
    carregarIndicacoes();
  });
}

const IND_DIA = 86400000;
const indDH = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
function indTentativaPendente(i) {
  const m = /^tentativa(\d)$/.exec(i.etapa);
  if (!m) return null;
  const n = Number(m[1]);
  if ((i.tentativas || []).some((t) => t.n === n)) return null;
  const prevista = new Date(i[`t${n}_em`]);
  return { n, prevista, atrasada: Date.now() - prevista.getTime() > IND_DIA };
}
function indRetornoInfo(i) {
  if (!i.retorno_em) return null;
  const d = new Date(i.retorno_em);
  return { d, vencido: d.getTime() < Date.now(), hoje: d.toDateString() === new Date().toDateString() };
}
function indPainelNotasModal(tipo = 'ind') {
  if (indPainelNotasModal.tipo !== tipo) {
    const raiz = document.getElementById('indNotasPainel');
    raiz.textContent = '';
    indPainelNotasModal.p = criarPainelNotas(raiz, (id, n) => { const x = (tipo === 'resp' ? indDados.respostas : indDados.indicados).find((k) => k.id === id); if (x) x.qtd_notas = n; }, {
      fixo: true,
      urlLista: (id) => (tipo === 'resp' ? `/api/indicacoes/respostas/${id}/notas` : `/api/indicacoes/${id}/notas`),
      urlApagar: (id) => `/api/indicacoes/notas/${id}`,
    });
    indPainelNotasModal.tipo = tipo;
  }
  return indPainelNotasModal.p;
}

function indCriarCard(i) {
  const card = document.createElement('div');
  card.className = 'crm-card ind-card';
  indAtivarArraste(card, 'ind', i.id);
  const nome = document.createElement('div'); nome.className = 'crm-card-nome'; nome.textContent = i.nome; card.appendChild(nome);
  const tel = document.createElement('div'); tel.className = 'crm-card-numero'; tel.textContent = i.telefone; card.appendChild(tel);
  const por = document.createElement('div'); por.className = 'crm-card-operador'; por.textContent = `Indicado por ${i.indicador_nome || '—'}`; card.appendChild(por);
  const tags = document.createElement('div'); tags.className = 'ind-tags';
  const origem = document.createElement('span'); origem.className = 'ind-tag'; origem.textContent = indDados.origens[i.origem] || i.origem; tags.appendChild(origem);
  if (i.ja_paciente === true) { const t = document.createElement('span'); t.className = 'ind-tag ok'; t.textContent = 'Já é paciente'; tags.appendChild(t); }
  if (i.ja_paciente === false) { const t = document.createElement('span'); t.className = 'ind-tag'; t.textContent = 'Novo no Clinicorp'; tags.appendChild(t); }
  const data = document.createElement('span'); data.className = 'ind-tag'; data.textContent = indQuando(i.criado_em); tags.appendChild(data);
  card.appendChild(tags);
  // tentativas ja feitas + proxima prevista
  if ((i.tentativas || []).length) {
    const h = document.createElement('div'); h.className = 'ind-obs';
    h.textContent = i.tentativas.map((t) => `${t.n}ª: ${indDados.resultados?.[t.resultado] || t.resultado} (${indQuando(t.feita_em)})`).join(' · ');
    card.appendChild(h);
  }
  const pend = indTentativaPendente(i);
  if (pend) {
    const a = document.createElement('div'); a.className = 'ffu-selo pend' + (pend.atrasada ? ' ind-atrasada' : '');
    a.textContent = `⚠ ${pend.n}ª tentativa pendente (prevista ${indQuando(pend.prevista)})`;
    card.appendChild(a);
    if (pend.atrasada) card.classList.add('ffu-atrasado');
  } else if (['novo', 'tentativa1', 'tentativa2'].includes(i.etapa)) {
    const prox = i.etapa === 'novo' ? 1 : Number(i.etapa.slice(-1)) + 1;
    if (i[`t${prox}_em`]) { const q = document.createElement('div'); q.className = 'ffu-quando'; q.textContent = `${prox}ª tentativa prevista para ${indDH(i[`t${prox}_em`])}`; card.appendChild(q); }
  }
  const ret = indRetornoInfo(i);
  if (ret) {
    const r = document.createElement('div'); r.className = 'ind-retorno' + (ret.vencido ? ' vencido' : ret.hoje ? ' hoje' : '');
    r.textContent = `⏰ Retorno ${ret.vencido ? 'atrasado' : ret.hoje ? 'hoje' : 'em'} ${indDH(i.retorno_em)}${i.retorno_nota ? ` · ${i.retorno_nota}` : ''}`;
    card.appendChild(r);
  }
  if (i.observacao) { const o = document.createElement('div'); o.className = 'ind-obs'; o.textContent = i.observacao; card.appendChild(o); }
  const acoes = document.createElement('div'); acoes.className = 'ffu-acoes';
  const sel = document.createElement('select'); sel.className = 'ind-etapa-sel'; sel.title = 'Mover para outra etapa';
  for (const e of indDados.etapas) sel.add(new Option(e.nome, e.id));
  sel.value = i.etapa;
  sel.addEventListener('change', async () => {
    const r = await fetch(`/api/indicacoes/${i.id}/etapa`, { method: 'POST', headers: indH(), body: JSON.stringify({ etapa: sel.value }) });
    if (!r.ok) mostrarAviso((await r.json().catch(() => ({}))).erro || 'erro', 'erro');
    carregarIndicacoes();
  });
  acoes.appendChild(sel);
  if (!['agendado', 'compareceu', 'sem_sucesso'].includes(i.etapa) && (i.tentativas || []).length < 3) {
    const t = document.createElement('button'); t.type = 'button'; t.className = 'ffu-exec'; t.textContent = 'Registrar tentativa';
    t.addEventListener('click', () => indAbrirTentativa(i));
    acoes.appendChild(t);
  }
  const rb = document.createElement('button'); rb.type = 'button'; rb.textContent = ret ? 'Retorno' : 'Alerta de retorno';
  rb.addEventListener('click', () => indAbrirRetorno(i));
  acoes.appendChild(rb);
  const nb = document.createElement('button'); nb.type = 'button'; nb.textContent = i.qtd_notas ? `📝 Anotações (${i.qtd_notas})` : '📝 Anotações';
  nb.addEventListener('click', () => { document.getElementById('indNotasTitulo').textContent = `Anotações · ${i.nome}`; document.getElementById('indNotasModal').hidden = false; indPainelNotasModal().definirContato(i.id); });
  acoes.appendChild(nb);
  const ia = document.createElement('button'); ia.type = 'button'; ia.textContent = i.ia_pausada ? 'IA pausada · retomar' : 'Pausar IA';
  ia.title = 'Pausa ou retoma a IA só neste contato';
  ia.addEventListener('click', async () => { await fetch(`/api/indicacoes/${i.id}/ia-pausa`, { method: 'POST', headers: indH(), body: JSON.stringify({ pausada: !i.ia_pausada }) }); carregarIndicacoes(); });
  acoes.appendChild(ia);
  const wa = document.createElement('a'); wa.className = 'ind-btn'; wa.textContent = 'WhatsApp'; wa.target = '_blank'; wa.rel = 'noopener'; wa.href = `https://wa.me/${i.telefone}`; acoes.appendChild(wa);
  const conf = document.createElement('button'); conf.type = 'button'; conf.textContent = 'Conferir no Clinicorp';
  conf.title = 'Consulta o Clinicorp para ver se o indicado já é paciente (1 consulta)';
  conf.addEventListener('click', async () => {
    conf.disabled = true;
    try {
      const r = await fetch(`/api/indicacoes/${i.id}/conferir-clinicorp`, { method: 'POST', headers: indH() });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro');
      mostrarAviso(d.jaPaciente ? `Já é paciente${d.nomeNoClinicorp ? `: ${d.nomeNoClinicorp}` : ''}` : 'Não encontrado no Clinicorp (indicado novo)', 'ok');
      carregarIndicacoes();
    } catch (err) { mostrarAviso(err.message, 'erro'); conf.disabled = false; }
  });
  acoes.appendChild(conf);
  if (i.ja_paciente !== true) {
    const cad = document.createElement('button'); cad.type = 'button'; cad.textContent = 'Cadastrar no Clinicorp';
    cad.title = 'Cria o indicado como paciente no Clinicorp (só quando você clicar)';
    cad.addEventListener('click', async () => {
      if (!confirm(`Cadastrar ${i.nome} como paciente no Clinicorp?`)) return;
      cad.disabled = true;
      try {
        const r = await fetch(`/api/indicacoes/${i.id}/cadastrar-clinicorp`, { method: 'POST', headers: indH() });
        const d = await r.json();
        if (!r.ok) throw new Error(d.erro || 'erro');
        mostrarAviso('Cadastrado no Clinicorp', 'ok'); carregarIndicacoes();
      } catch (err) { mostrarAviso(err.message, 'erro'); cad.disabled = false; }
    });
    acoes.appendChild(cad);
  }
  const apagar = document.createElement('button'); apagar.type = 'button'; apagar.textContent = 'Apagar';
  apagar.addEventListener('click', async () => {
    if (!confirm(`Apagar a indicação de ${i.nome}?`)) return;
    await fetch(`/api/indicacoes/${i.id}`, { method: 'DELETE', headers: indH() });
    carregarIndicacoes();
  });
  acoes.appendChild(apagar);
  card.appendChild(acoes);
  return card;
}

function indDesenhar() {
  const q = indSemAcento(document.getElementById('indBusca').value.trim());
  const todos = indDados.indicados.filter((i) => !q || indSemAcento(`${i.nome} ${i.telefone} ${i.indicador_nome || ''}`).includes(q));
  indBoard.textContent = '';
  for (const e of indDados.etapas) {
    const col = document.createElement('div'); col.className = 'crm-coluna';
    indAtivarSoltar(col, 'ind', e.id);
    const lista = todos.filter((i) => i.etapa === e.id);
    const head = document.createElement('div'); head.className = 'crm-coluna-header';
    const t = document.createElement('span'); t.textContent = e.nome;
    const c = document.createElement('span'); c.className = 'crm-coluna-contagem'; c.textContent = lista.length;
    head.append(t, c); col.appendChild(head);
    const cards = document.createElement('div'); cards.className = 'crm-coluna-cards';
    if (!lista.length) { const v = document.createElement('div'); v.className = 'crm-coluna-vazia'; v.textContent = 'Ninguém aqui'; cards.appendChild(v); }
    for (const i of lista) cards.appendChild(indCriarCard(i));
    col.appendChild(cards); indBoard.appendChild(col);
  }
  const indicadores = new Set(indDados.indicados.map((i) => i.indicador_id).filter(Boolean)).size;
  const conv = indDados.indicados.filter((i) => i.etapa === 'compareceu').length;
  const pendentes = indDados.indicados.filter((i) => indTentativaPendente(i)).length;
  const retornos = indDados.indicados.filter((i) => { const r = indRetornoInfo(i); return r && (r.vencido || r.hoje); }).length;
  document.getElementById('indResumo').textContent = `${indDados.indicados.length} indicado(s) de ${indicadores} indicador(es) · ${conv} compareceram · ${pendentes} tentativa(s) pendente(s) · ${retornos} retorno(s) para hoje/atrasados`;
}

let indVista = 'pesquisa';
function indTrocarVista(v) {
  indVista = v;
  document.getElementById('indBoard').hidden = v !== 'funil';
  document.getElementById('indResumo').hidden = v !== 'funil';
  document.getElementById('indDicaIndicados').hidden = v !== 'funil';
  for (const [id, nome] of [['indPesquisa', 'pesquisa'], ['indLigacoes', 'ligacoes'], ['indIA', 'ia']]) document.getElementById(id).hidden = v !== nome;
  for (const [id, nome] of [['indVerFunil', 'funil'], ['indVerPesquisa', 'pesquisa'], ['indVerLigacoes', 'ligacoes'], ['indVerIA', 'ia']]) document.getElementById(id).classList.toggle('ativo', v === nome);
  if (v === 'ligacoes') indCarregarLigacoes();
  if (v === 'ia') indCarregarIA();
}
document.getElementById('indVerFunil').addEventListener('click', () => indTrocarVista('funil'));
document.getElementById('indVerPesquisa').addEventListener('click', () => indTrocarVista('pesquisa'));
document.getElementById('indVerLigacoes').addEventListener('click', () => indTrocarVista('ligacoes'));
document.getElementById('indVerIA').addEventListener('click', () => indTrocarVista('ia'));

// ---- funil dos PACIENTES que responderam a pesquisa: a CRM chama cada um pra pedir indicacao ----
function indCriarCardPaciente(r) {
  const card = document.createElement('div');
  card.className = 'crm-card ind-card ind-resp' + (r.nota <= 6 ? ' ruim' : '');
  indAtivarArraste(card, 'resp', r.id);
  const nome = document.createElement('div'); nome.className = 'crm-card-nome'; nome.textContent = r.nome; card.appendChild(nome);
  const tel = document.createElement('div'); tel.className = 'crm-card-numero'; tel.textContent = r.telefone; card.appendChild(tel);
  const tags = document.createElement('div'); tags.className = 'ind-tags';
  const nota = document.createElement('span'); nota.className = 'ind-nota'; nota.textContent = `★ ${r.nota}/10`; tags.appendChild(nota);
  const ind = document.createElement('span'); ind.className = 'ind-tag' + (r.indicaria ? ' ok' : ''); ind.textContent = r.indicaria ? 'Indicaria' : 'Não indicaria'; tags.appendChild(ind);
  const q = document.createElement('span'); q.className = 'ind-tag'; q.textContent = indQuando(r.criado_em); tags.appendChild(q);
  if (r.qtd_indicados) { const t = document.createElement('span'); t.className = 'ind-tag ok'; t.textContent = `${r.qtd_indicados} indicado(s)`; tags.appendChild(t); }
  card.appendChild(tags);
  if (r.comentario) { const c = document.createElement('div'); c.className = 'ind-obs ind-comentario'; c.textContent = `“${r.comentario}”`; card.appendChild(c); }
  const acoes = document.createElement('div'); acoes.className = 'ffu-acoes';
  const sel = document.createElement('select'); sel.className = 'ind-etapa-sel'; sel.title = 'Mover para outra etapa';
  for (const e of indDados.etapasResp || []) sel.add(new Option(e.nome, e.id));
  sel.value = r.etapa || 'nova';
  sel.addEventListener('change', async () => { await fetch(`/api/indicacoes/respostas/${r.id}/etapa`, { method: 'POST', headers: indH(), body: JSON.stringify({ etapa: sel.value }) }); carregarIndicacoes(); });
  acoes.appendChild(sel);
  const wa = document.createElement('a'); wa.className = 'ind-btn'; wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = 'Pedir indicação';
  const primeiro = r.nome.split(' ')[0];
  wa.title = 'Abre o WhatsApp com uma mensagem pedindo indicação';
  wa.href = `https://wa.me/${r.telefone}?text=${encodeURIComponent((indDados.mensagens?.pedido || '').split('{nome}').join(primeiro))}`;
  wa.addEventListener('click', async () => { if ((r.etapa || 'nova') === 'nova' || r.etapa === 'atencao') { await fetch(`/api/indicacoes/respostas/${r.id}/etapa`, { method: 'POST', headers: indH(), body: JSON.stringify({ etapa: 'contato' }) }); carregarIndicacoes(); } });
  acoes.appendChild(wa);
  const lig = document.createElement('button'); lig.type = 'button'; lig.textContent = 'Registrar ligação';
  lig.addEventListener('click', () => { document.getElementById('indLigNova').click(); document.getElementById('indLigNumero').value = r.telefone; document.getElementById('indLigNome').value = r.nome; });
  acoes.appendChild(lig);
  const cad = document.createElement('button'); cad.type = 'button'; cad.className = 'ffu-exec'; cad.textContent = 'Cadastrar indicados dele';
  cad.addEventListener('click', () => { document.getElementById('indNovoBtn').click(); document.getElementById('indIndicadorNome').value = r.nome; document.getElementById('indIndicadorTel').value = r.telefone; document.getElementById('indIndicadoNome').focus(); });
  acoes.appendChild(cad);
  const nb = document.createElement('button'); nb.type = 'button'; nb.textContent = r.qtd_notas ? `📝 Anotações (${r.qtd_notas})` : '📝 Anotações';
  nb.addEventListener('click', () => { document.getElementById('indNotasTitulo').textContent = `Anotações · ${r.nome}`; document.getElementById('indNotasModal').hidden = false; indPainelNotasModal('resp').definirContato(r.id); });
  acoes.appendChild(nb);
  const ap = document.createElement('button'); ap.type = 'button'; ap.textContent = 'Apagar';
  ap.addEventListener('click', async () => { if (!confirm('Apagar esta resposta?')) return; await fetch(`/api/indicacoes/respostas/${r.id}`, { method: 'DELETE', headers: indH() }); carregarIndicacoes(); });
  acoes.appendChild(ap);
  card.appendChild(acoes);
  return card;
}

function indDesenharPesquisa() {
  const board = document.getElementById('indPacBoard');
  const resp = indDados.respostas || [];
  const q = indSemAcento(document.getElementById('indBusca').value.trim());
  const lista = resp.filter((r) => !q || indSemAcento(`${r.nome} ${r.telefone} ${r.comentario || ''}`).includes(q));
  document.getElementById('indPesqQtd').textContent = resp.length ? `(${resp.length})` : '';
  const resumo = document.getElementById('indPacResumo');
  if (resp.length) {
    const media = (resp.reduce((a, r) => a + r.nota, 0) / resp.length).toFixed(1);
    const sim = resp.filter((r) => r.indicaria).length;
    const pro = resp.filter((r) => r.nota >= 9).length, det = resp.filter((r) => r.nota <= 6).length;
    resumo.textContent = `${resp.length} resposta(s) · nota média ${media} · ${sim} indicariam (${Math.round((sim / resp.length) * 100)}%) · NPS ${Math.round(((pro - det) / resp.length) * 100)} · ${resp.filter((r) => r.etapa === 'indicou').length} já indicaram`;
  } else resumo.textContent = 'Nenhuma resposta ainda. Mande o link da pesquisa aos pacientes pelo botão "Link do formulário": quem responder cai aqui, e a CRM chama para pedir indicação.';
  board.textContent = '';
  for (const e of indDados.etapasResp || []) {
    const col = document.createElement('div'); col.className = 'crm-coluna';
    indAtivarSoltar(col, 'resp', e.id);
    const itens = lista.filter((r) => (r.etapa || 'nova') === e.id);
    const head = document.createElement('div'); head.className = 'crm-coluna-header';
    const t = document.createElement('span'); t.textContent = e.nome;
    const c = document.createElement('span'); c.className = 'crm-coluna-contagem'; c.textContent = itens.length;
    head.append(t, c); col.appendChild(head);
    const cards = document.createElement('div'); cards.className = 'crm-coluna-cards';
    if (!itens.length) { const v = document.createElement('div'); v.className = 'crm-coluna-vazia'; v.textContent = 'Ninguém aqui'; cards.appendChild(v); }
    for (const r of itens) cards.appendChild(indCriarCardPaciente(r));
    col.appendChild(cards); board.appendChild(col);
  }
}

// ---- numero responsavel pelas Indicacoes (entre os numeros conectados da conta) ----
// o numero das Indicacoes so e atendido pela IA das Indicacoes: o Auto Atendimento e o Follow Up deixam de responder nele
let indAutoInstancia = null;
async function indCarregarAutoInstancia() {
  try {
    const r = await fetch('/api/auto-atendimento/config', { headers: indH() });
    const c = await r.json();
    indAutoInstancia = r.ok && c.ativo ? c.instancia || null : null;
  } catch { indAutoInstancia = null; }
}
const AVISO_NUMERO_AUTO = 'Este número atende pelo Auto Atendimento. Se você escolher ele aqui, o Auto Atendimento e o Follow Up deixam de responder nele — só a IA das Indicações responde (e, se ela não estiver configurada, ninguém responde sozinho). Para usar as duas coisas, conecte um segundo número.';
function indDesenharNumero() {
  const sel = document.getElementById('indNumero');
  const numeros = indDados.numeros || [];
  sel.textContent = '';
  sel.add(new Option('Número responsável: nenhum', ''));
  for (const n of numeros) sel.add(new Option(`${n.nome}${n.numero ? ` (${n.numero})` : ''}${n.status && n.status !== 'open' ? ' - desconectado' : ''}`, n.nome));
  sel.value = indDados.instancia || '';
  sel.disabled = !meuEhDono; // so o acesso principal troca
  sel.hidden = !numeros.length;
  const info = document.getElementById('indResponsavel');
  const atual = numeros.find((n) => n.nome === indDados.instancia);
  if (!atual) info.textContent = numeros.length ? 'Nenhum número escolhido para as Indicações: escolha acima o número da CRM responsável por esta parte.' : 'Conecte um número na aba WhatsApp para escolher o responsável pelas Indicações.';
  else info.textContent = `Número responsável: ${atual.nome}${atual.numero ? ` (${atual.numero})` : ''} · Operador: ${atual.operadorNome || 'nenhum definido (escolha na aba WhatsApp)'}`;
  const aviso = document.getElementById('indAvisoNumero');
  aviso.hidden = !(atual && indAutoInstancia && atual.nome === indAutoInstancia);
  if (!aviso.hidden) aviso.textContent = `⚠ ${AVISO_NUMERO_AUTO}`;
}
document.getElementById('indNumero').addEventListener('change', async (e) => {
  if (e.target.value && e.target.value === indAutoInstancia && !confirm(`${AVISO_NUMERO_AUTO}\n\nEscolher mesmo assim?`)) {
    e.target.value = indDados.instancia || '';
    return;
  }
  try {
    const r = await fetch('/api/indicacoes/config', { method: 'PUT', headers: indH(), body: JSON.stringify({ instancia: e.target.value || null }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    mostrarAviso(e.target.value ? 'Número responsável pelas Indicações salvo' : 'Número responsável removido', 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  carregarIndicacoes();
});

async function carregarIndicacoes() {
  try {
    const res = await fetch('/api/indicacoes', { headers: indH() });
    const d = await res.json();
    if (!res.ok) throw new Error(d.erro || 'erro');
    indDados = d;
    await indCarregarAutoInstancia();
    indDesenhar();
    indDesenharPesquisa();
    indDesenharNumero();
  } catch (err) {
    indBoard.textContent = '';
    const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = `Não consegui carregar as indicações: ${err.message}`; indBoard.appendChild(p);
  }
}
document.getElementById('indRefresh').addEventListener('click', carregarIndicacoes);
document.getElementById('indBusca').addEventListener('input', () => { indDesenhar(); indDesenharPesquisa(); });

// ---- cadastro individual ----
document.getElementById('indNovoBtn').addEventListener('click', () => {
  for (const id of ['indIndicadorNome', 'indIndicadorTel', 'indIndicadoNome', 'indIndicadoTel', 'indObs']) document.getElementById(id).value = '';
  document.getElementById('indErro').hidden = true;
  document.getElementById('indSalvarBtn').classList.remove('pendente', 'salvo');
  indModal.hidden = false;
  document.getElementById('indIndicadorNome').focus();
});
indModal.addEventListener('click', (e) => { if (e.target === indModal || e.target.closest('[data-fechar="indModal"]')) indModal.hidden = true; });
document.getElementById('indForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('indErro'); erro.hidden = true;
  const btn = document.getElementById('indSalvarBtn'); btn.disabled = true;
  try {
    const r = await fetch('/api/indicacoes', {
      method: 'POST', headers: indH(),
      body: JSON.stringify({ indicadorNome: document.getElementById('indIndicadorNome').value, indicadorTelefone: document.getElementById('indIndicadorTel').value, indicadoNome: document.getElementById('indIndicadoNome').value, indicadoTelefone: document.getElementById('indIndicadoTel').value, origem: document.getElementById('indOrigem').value, observacao: document.getElementById('indObs').value }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    if (d.duplicado) throw new Error(`Esse telefone já foi indicado${d.indicadoPor ? ` por ${d.indicadoPor}` : ''} (${d.nome}) - não foi repetido.`);
    marcarSalvo(btn, 'Indicação cadastrada');
    setTimeout(() => { indModal.hidden = true; }, 500);
    carregarIndicacoes();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});

// ---- importar lista ----
function indMapearCabecalho(cab) {
  const norm = cab.map((c) => indSemAcento(c));
  const ehTel = (c) => /tel|fone|whats|cel|contato/.test(c);
  const indicador = (c) => /indicador/.test(c);
  const indicado = (c) => /indicado(?!r)/.test(c); // "indicador" contem "indicado": nao confundir
  const m = {
    indicadoTelefone: norm.findIndex((c) => indicado(c) && ehTel(c)),
    indicadorTelefone: norm.findIndex((c) => indicador(c) && ehTel(c)),
  };
  m.indicadoNome = norm.findIndex((c, k) => indicado(c) && !ehTel(c) && k !== m.indicadoTelefone);
  m.indicadorNome = norm.findIndex((c, k) => indicador(c) && !ehTel(c) && k !== m.indicadorTelefone);
  return m;
}
document.getElementById('indImportarBtn').addEventListener('click', () => {
  indLinhasImp = [];
  document.getElementById('indImpArquivo').value = '';
  for (const id of ['indImpResumo', 'indImpResultado', 'indImpErro']) { const el = document.getElementById(id); el.textContent = ''; if (id !== 'indImpResumo') el.hidden = true; }
  document.getElementById('indImpConfirmar').hidden = true;
  indImpModal.hidden = false;
});
indImpModal.addEventListener('click', (e) => { if (e.target === indImpModal || e.target.closest('[data-fechar="indImpModal"]')) indImpModal.hidden = true; });
document.getElementById('indImpArquivo').addEventListener('change', async (e) => {
  const arq = e.target.files?.[0]; if (!arq) return;
  const erro = document.getElementById('indImpErro'); erro.hidden = true;
  try {
    const buf = await arq.arrayBuffer();
    let linhas;
    if (/\.(xlsx|xls)$/i.test(arq.name)) {
      const XLSX = await ctGarantirSheetJs();
      const livro = XLSX.read(buf, { type: 'array' });
      linhas = XLSX.utils.sheet_to_json(livro.Sheets[livro.SheetNames[0]], { header: 1, raw: false, defval: '' });
    } else linhas = ctLerCsv(ctDecodificarTexto(buf));
    linhas = linhas.map((l) => l.map((v) => String(v ?? '').trim())).filter((l) => l.some(Boolean));
    if (linhas.length < 2) throw new Error('A planilha precisa ter o cabeçalho e pelo menos uma linha.');
    const m = indMapearCabecalho(linhas[0]);
    if (m.indicadoNome < 0 || m.indicadoTelefone < 0 || m.indicadorNome < 0) throw new Error('Não achei as colunas. Use os títulos: Indicador, Telefone do indicador, Indicado, Telefone do indicado (baixe o modelo).');
    indLinhasImp = linhas.slice(1).map((l) => ({ indicadorNome: l[m.indicadorNome], indicadorTelefone: m.indicadorTelefone >= 0 ? l[m.indicadorTelefone] : '', indicadoNome: l[m.indicadoNome], indicadoTelefone: l[m.indicadoTelefone] })).filter((l) => l.indicadoNome || l.indicadoTelefone);
    document.getElementById('indImpResumo').textContent = `${indLinhasImp.length} indicação(ões) prontas para importar.`;
    const b = document.getElementById('indImpConfirmar'); b.hidden = false; b.disabled = !indLinhasImp.length; b.textContent = `Importar ${indLinhasImp.length}`;
  } catch (err) { erro.textContent = err.message; erro.hidden = false; indLinhasImp = []; document.getElementById('indImpConfirmar').hidden = true; }
});
document.getElementById('indImpModelo').addEventListener('click', () => {
  const csv = '﻿Indicador;Telefone do indicador;Indicado;Telefone do indicado\r\nMaria da Silva;82 99999-0001;João Souza;82 99999-0002\r\n';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'modelo-indicacoes.csv'; a.click(); URL.revokeObjectURL(a.href);
});
document.getElementById('indImpConfirmar').addEventListener('click', async () => {
  const b = document.getElementById('indImpConfirmar'); b.disabled = true; b.textContent = 'Importando...';
  const erro = document.getElementById('indImpErro'); erro.hidden = true;
  try {
    const tot = { novos: 0, duplicados: 0, invalidos: 0, erros: [] };
    for (let k = 0; k < indLinhasImp.length; k += 500) {
      const r = await fetch('/api/indicacoes/importar', { method: 'POST', headers: indH(), body: JSON.stringify({ linhas: indLinhasImp.slice(k, k + 500) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro');
      tot.novos += d.novos; tot.duplicados += d.duplicados; tot.invalidos += d.invalidos; tot.erros.push(...(d.erros || []));
    }
    const res = document.getElementById('indImpResultado');
    res.textContent = `Importação concluída: ${tot.novos} novos, ${tot.duplicados} já existiam (não repetidos), ${tot.invalidos} inválidos${tot.erros.length ? ` (${tot.erros.join('; ')})` : ''}.`;
    res.hidden = false; b.hidden = true; document.getElementById('indImpResumo').textContent = '';
    mostrarAviso('Lista importada'); carregarIndicacoes();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; b.disabled = false; b.textContent = 'Tentar de novo'; }
});

// ---- link do formulario ----
document.getElementById('indLinkBtn').addEventListener('click', () => {
  const link = `${location.origin}/indicacao/${indDados.token}`;
  document.getElementById('indLinkTexto').value = link;
  document.getElementById('indLinkWa').href = `https://wa.me/?text=${encodeURIComponent((indDados.mensagens?.link || '').split('{link}').join(link))}`;
  indLinkModal.hidden = false;
});
indLinkModal.addEventListener('click', (e) => { if (e.target === indLinkModal || e.target.closest('[data-fechar="indLinkModal"]')) indLinkModal.hidden = true; });
document.getElementById('indLinkCopiar').addEventListener('click', async () => {
  const t = document.getElementById('indLinkTexto');
  try { await navigator.clipboard.writeText(t.value); mostrarAviso('Link copiado'); } catch { t.select(); document.execCommand('copy'); mostrarAviso('Link copiado'); }
});

// ---- registrar tentativa ----
const indTentModal = document.getElementById('indTentModal');
const indRetModal = document.getElementById('indRetModal');
const indNotasModal = document.getElementById('indNotasModal');
let indTentId = null, indRetId = null;
indNotasModal.addEventListener('click', (e) => { if (e.target === indNotasModal || e.target.closest('[data-fechar="indNotasModal"]')) { indNotasModal.hidden = true; carregarIndicacoes(); } });
function indAtualizarCamposTentativa() {
  const r = document.getElementById('indTentResultado').value;
  document.getElementById('indTentRetornoLabel').hidden = r !== 'retornar';
  document.getElementById('indTentDuracaoLabel').hidden = !document.getElementById('indTentLigacao').checked || r === 'nao_atendeu';
}
document.getElementById('indTentResultado').addEventListener('change', indAtualizarCamposTentativa);
document.getElementById('indTentLigacao').addEventListener('change', indAtualizarCamposTentativa);
function indAbrirTentativa(i) {
  indTentId = i.id;
  const n = (i.tentativas || []).length + 1;
  document.getElementById('indTentTitulo').textContent = `${n}ª tentativa · ${i.nome}`;
  const sel = document.getElementById('indTentResultado'); sel.textContent = '';
  for (const [k, v] of Object.entries(indDados.resultados || {})) sel.add(new Option(v, k));
  document.getElementById('indTentObs').value = ''; document.getElementById('indTentRetorno').value = ''; document.getElementById('indTentDuracao').value = '0';
  document.getElementById('indTentLigacao').checked = true;
  document.getElementById('indTentErro').hidden = true;
  document.getElementById('indTentSalvar').classList.remove('pendente', 'salvo');
  indAtualizarCamposTentativa();
  indTentModal.hidden = false;
}
indTentModal.addEventListener('click', (e) => { if (e.target === indTentModal || e.target.closest('[data-fechar="indTentModal"]')) indTentModal.hidden = true; });
document.getElementById('indTentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('indTentErro'); erro.hidden = true;
  const btn = document.getElementById('indTentSalvar'); btn.disabled = true;
  try {
    const ret = document.getElementById('indTentRetorno').value;
    const r = await fetch(`/api/indicacoes/${indTentId}/tentativa`, {
      method: 'POST', headers: indH(),
      body: JSON.stringify({ resultado: document.getElementById('indTentResultado').value, obs: document.getElementById('indTentObs').value, ligacao: document.getElementById('indTentLigacao').checked, duracaoSeg: Math.round(Number(document.getElementById('indTentDuracao').value || 0) * 60), retornoEm: ret ? new Date(ret).toISOString() : null }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Tentativa registrada');
    setTimeout(() => { indTentModal.hidden = true; }, 400);
    carregarIndicacoes();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});

// ---- alerta de retorno ----
function indParaInput(d) { const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function indAbrirRetorno(i) {
  indRetId = i.id;
  document.getElementById('indRetData').value = i.retorno_em ? indParaInput(new Date(i.retorno_em)) : '';
  document.getElementById('indRetNota').value = i.retorno_nota || '';
  document.getElementById('indRetErro').hidden = true;
  document.getElementById('indRetRemover').hidden = !i.retorno_em;
  document.getElementById('indRetSalvar').classList.remove('pendente', 'salvo');
  indRetModal.hidden = false;
}
indRetModal.addEventListener('click', (e) => { if (e.target === indRetModal || e.target.closest('[data-fechar="indRetModal"]')) indRetModal.hidden = true; });
document.getElementById('indRetForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('indRetErro'); erro.hidden = true;
  const v = document.getElementById('indRetData').value;
  if (!v) { erro.textContent = 'Informe a data e a hora.'; erro.hidden = false; return; }
  const btn = document.getElementById('indRetSalvar'); btn.disabled = true;
  try {
    const r = await fetch(`/api/indicacoes/${indRetId}/retorno`, { method: 'POST', headers: indH(), body: JSON.stringify({ retornoEm: new Date(v).toISOString(), nota: document.getElementById('indRetNota').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Alerta de retorno salvo');
    setTimeout(() => { indRetModal.hidden = true; }, 400);
    carregarIndicacoes();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});
document.getElementById('indRetRemover').addEventListener('click', async () => {
  await fetch(`/api/indicacoes/${indRetId}/retorno`, { method: 'DELETE', headers: indH() });
  indRetModal.hidden = true; carregarIndicacoes();
});

// ---- Ligacoes do numero responsavel ----
const indFmtSeg = (s) => { s = Number(s) || 0; const m = Math.floor(s / 60); return m ? `${m}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
const indHoje = () => new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
async function indCarregarLigacoes() {
  const de = document.getElementById('indLigDe'), ate = document.getElementById('indLigAte');
  if (!ate.value) ate.value = indHoje();
  if (!de.value) de.value = new Date(Date.now() - 3 * 3600000 - 29 * 86400000).toISOString().slice(0, 10);
  const info = document.getElementById('indLigInfo'), cards = document.getElementById('indLigResumo'), tab = document.getElementById('indLigTabela');
  info.textContent = ''; cards.textContent = ''; tab.textContent = '';
  try {
    const r = await fetch(`/api/indicacoes/ligacoes?de=${de.value}&ate=${ate.value}`, { headers: indH() });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    info.textContent = `Ligações do número ${d.instancia} no período. O WhatsApp só avisa as chamadas que ele mesmo registra; as demais entram pelo botão "Registrar ligação" (ou ao registrar uma tentativa como ligação).`;
    const x = d.resumo;
    for (const [v, t] of [[x.total, 'ligações'], [x.feitas, 'feitas'], [x.atendidas, 'atendidas'], [x.perdidas, 'perdidas'], [indFmtSeg(x.segundos_total), 'tempo total'], [indFmtSeg(x.segundos_medio), 'média por ligação']]) {
      const c = document.createElement('div'); c.className = 'ind-card-resumo';
      const a = document.createElement('strong'); a.textContent = v; const b = document.createElement('span'); b.textContent = t; c.append(a, b); cards.appendChild(c);
    }
    const thead = document.createElement('thead'); const trh = document.createElement('tr');
    for (const h of ['Quando', 'Contato', 'Sentido', 'Resultado', 'Duração', 'Quem ligou', 'Observação', '']) { const th = document.createElement('th'); th.textContent = h; trh.appendChild(th); }
    thead.appendChild(trh); tab.appendChild(thead);
    const tb = document.createElement('tbody');
    if (!d.chamadas.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 8; td.textContent = 'Nenhuma ligação nesse período.'; tr.appendChild(td); tb.appendChild(tr); }
    const ST = { atendida: 'Atendida', perdida: 'Não atendeu', recusada: 'Recusada', tocando: 'Tocando' };
    for (const c of d.chamadas) {
      const tr = document.createElement('tr');
      const cel = (t) => { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); return td; };
      cel(new Date(c.inicio).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
      cel(`${c.nome || c.numero}${c.nome ? ` · ${c.numero}` : ''}`); cel(c.direcao === 'feita' ? 'Feita' : 'Recebida'); cel(ST[c.status] || c.status); cel(c.duracao_seg ? indFmtSeg(c.duracao_seg) : '-'); cel(c.operador_nome || '-'); cel(c.obs || '');
      const td = document.createElement('td');
      if (c.origem === 'manual') { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Apagar'; b.addEventListener('click', async () => { if (!confirm('Apagar este registro de ligação?')) return; await fetch(`/api/indicacoes/ligacoes/${c.id}`, { method: 'DELETE', headers: indH() }); indCarregarLigacoes(); }); td.appendChild(b); }
      tr.appendChild(td); tb.appendChild(tr);
    }
    tab.appendChild(tb);
  } catch (err) { info.textContent = err.message; }
}
document.getElementById('indLigAtualizar').addEventListener('click', indCarregarLigacoes);
const indLigModal = document.getElementById('indLigModal');
document.getElementById('indLigNova').addEventListener('click', () => {
  for (const id of ['indLigNumero', 'indLigNome', 'indLigObs']) document.getElementById(id).value = '';
  document.getElementById('indLigDuracao').value = '0'; document.getElementById('indLigStatus').value = 'atendida';
  const dl = document.getElementById('indLigLista'); dl.textContent = '';
  for (const i of indDados.indicados.slice(0, 1500)) dl.appendChild(new Option(`${i.nome}`, i.telefone));
  document.getElementById('indLigErro').hidden = true; document.getElementById('indLigSalvar').classList.remove('pendente', 'salvo');
  indLigModal.hidden = false;
});
document.getElementById('indLigNumero').addEventListener('change', (e) => { const i = indDados.indicados.find((x) => x.telefone === e.target.value.replace(/\D/g, '')); if (i) { document.getElementById('indLigNome').value = i.nome; e.target.value = i.telefone; } });
indLigModal.addEventListener('click', (e) => { if (e.target === indLigModal || e.target.closest('[data-fechar="indLigModal"]')) indLigModal.hidden = true; });
document.getElementById('indLigForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('indLigErro'); erro.hidden = true;
  const btn = document.getElementById('indLigSalvar'); btn.disabled = true;
  try {
    const r = await fetch('/api/indicacoes/ligacoes', { method: 'POST', headers: indH(), body: JSON.stringify({ numero: document.getElementById('indLigNumero').value, nome: document.getElementById('indLigNome').value, status: document.getElementById('indLigStatus').value, duracaoSeg: Math.round(Number(document.getElementById('indLigDuracao').value || 0) * 60), obs: document.getElementById('indLigObs').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Ligação registrada');
    setTimeout(() => { indLigModal.hidden = true; }, 400);
    indCarregarLigacoes();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});

// ---- IA exclusiva da aba ----
let indIaDados = { config: { ativo: false, prompt: '' }, arquivos: [], promptPadrao: '' };
function indIaDesenharEstado() {
  const a = indIaDados.config.ativo;
  document.getElementById('indIaAtivo').checked = a;
  document.getElementById('indIaAtivoLabel').textContent = a ? 'IA atendendo no número das Indicações' : 'IA pausada';
  document.getElementById('indIaEstado').textContent = a ? '(ligada)' : '(pausada)';
}
async function indCarregarIA() {
  try {
    const r = await fetch('/api/indicacoes/ia', { headers: indH() });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    indIaDados = d;
    document.getElementById('indIaPrompt').value = d.config.prompt || '';
    document.getElementById('indIaPrompt').placeholder = d.promptPadrao || '';
    indIaDesenharEstado();
    const box = document.getElementById('indIaArquivos'); box.textContent = '';
    if (!d.arquivos.length) { const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = 'Nenhum arquivo ainda.'; box.appendChild(p); }
    for (const a of d.arquivos) {
      const item = document.createElement('div'); item.className = 'auto-arquivo-item';
      const info = document.createElement('div'); info.className = 'auto-arquivo-info';
      const n = document.createElement('div'); n.className = 'auto-arquivo-nome'; n.textContent = a.nome_arquivo;
      const dt = document.createElement('div'); dt.className = 'auto-arquivo-detalhe'; dt.textContent = `${a.media_type} · ${(a.tamanho / 1024).toFixed(0)} KB${a.descricao ? ` · ${a.descricao}` : ''}`;
      info.append(n, dt); item.appendChild(info);
      const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Apagar'; x.style.cssText = 'font-size:11px;padding:3px 8px;margin-left:6px;color:#f87171;';
      x.addEventListener('click', async () => { if (!confirm(`Apagar "${a.nome_arquivo}"?`)) return; await fetch(`/api/indicacoes/ia/arquivos/${a.id}`, { method: 'DELETE', headers: indH() }); indCarregarIA(); });
      item.appendChild(x); box.appendChild(item);
    }
  } catch (err) { mostrarAviso(err.message, 'erro'); }
}
document.getElementById('indIaAtivo').addEventListener('change', async (e) => {
  const quer = e.target.checked;
  try {
    const r = await fetch('/api/indicacoes/ia/ativo', { method: 'POST', headers: indH(), body: JSON.stringify({ ativo: quer }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    indIaDados.config.ativo = quer; indIaDesenharEstado();
    mostrarAviso(quer ? 'IA das Indicações ligada' : 'IA das Indicações pausada', 'ok');
  } catch (err) { e.target.checked = !quer; mostrarAviso(err.message, 'erro'); }
});
document.getElementById('indIaPadrao').addEventListener('click', () => { document.getElementById('indIaPrompt').value = indIaDados.promptPadrao || ''; marcarPendente(document.getElementById('indIaSalvar')); });
document.getElementById('indIaSalvar').addEventListener('click', async () => {
  const btn = document.getElementById('indIaSalvar'); btn.disabled = true;
  try {
    const r = await fetch('/api/indicacoes/ia/config', { method: 'PUT', headers: indH(), body: JSON.stringify({ ativo: indIaDados.config.ativo, prompt: document.getElementById('indIaPrompt').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Prompt da IA salvo');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  btn.disabled = false;
});
document.getElementById('indIaEnviar').addEventListener('click', async () => {
  const erro = document.getElementById('indIaErro'); erro.hidden = true;
  const arq = document.getElementById('indIaArquivo').files?.[0];
  if (!arq) { erro.textContent = 'Escolha um arquivo.'; erro.hidden = false; return; }
  const btn = document.getElementById('indIaEnviar'); btn.disabled = true; btn.textContent = 'Enviando...';
  try {
    const b64 = await arquivoParaBase64(arq);
    const r = await fetch('/api/indicacoes/ia/arquivos', { method: 'POST', headers: indH(), body: JSON.stringify({ nomeArquivo: arq.name, mediaType: arq.type || 'application/octet-stream', base64: b64, descricao: document.getElementById('indIaDescricao').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    document.getElementById('indIaArquivo').value = ''; document.getElementById('indIaDescricao').value = '';
    mostrarAviso('Arquivo enviado', 'ok'); indCarregarIA();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false; btn.textContent = 'Enviar arquivo';
});

// ---- mensagens padrao editaveis ----
const indMsgModal = document.getElementById('indMsgModal');
document.getElementById('indMsgBtn').addEventListener('click', () => {
  document.getElementById('indMsgPedido').value = indDados.mensagens?.pedido || '';
  document.getElementById('indMsgLink').value = indDados.mensagens?.link || '';
  document.getElementById('indMsgErro').hidden = true;
  document.getElementById('indMsgSalvar').classList.remove('pendente', 'salvo');
  indMsgModal.hidden = false;
});
indMsgModal.addEventListener('click', (e) => { if (e.target === indMsgModal || e.target.closest('[data-fechar="indMsgModal"]')) indMsgModal.hidden = true; });
async function indSalvarMensagens(pedido, link, btn, aviso) {
  const erro = document.getElementById('indMsgErro'); erro.hidden = true;
  btn.disabled = true;
  try {
    const r = await fetch('/api/indicacoes/mensagens', { method: 'PUT', headers: indH(), body: JSON.stringify({ pedido, link }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, aviso);
    await carregarIndicacoes();
    return true;
  } catch (err) { erro.textContent = err.message; erro.hidden = false; return false; } finally { btn.disabled = false; }
}
document.getElementById('indMsgForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (await indSalvarMensagens(document.getElementById('indMsgPedido').value, document.getElementById('indMsgLink').value, document.getElementById('indMsgSalvar'), 'Mensagens salvas')) setTimeout(() => { indMsgModal.hidden = true; }, 500);
});
document.getElementById('indMsgPadrao').addEventListener('click', async () => {
  if (!confirm('Voltar os dois textos ao padrão?')) return;
  if (await indSalvarMensagens('', '', document.getElementById('indMsgSalvar'), 'Textos padrão restaurados')) { document.getElementById('indMsgPedido').value = indDados.mensagens.pedido; document.getElementById('indMsgLink').value = indDados.mensagens.link; }
});

// ---------- Resgate de orçamentos (inacabados / aprovados sem iniciar) ----------
const resBoard = document.getElementById('resBoard');
let resDados = { etapas: [], resultados: {}, pacientes: [], mensagem: '', operadores: [] };
let resDiasMin = 15;
// filtros do quadro (iguais aos do "Orçamentos em aberto" do Clinicorp): período da data do orçamento, especialidade e profissional
let resFiltro = { periodo: 'todos', de: '', ate: '', esp: '', prof: '' };
let resPollTimer = null;
let resArrastando = null;
const resH = () => ({ 'x-app-password': appPassword, 'Content-Type': 'application/json' });
const resMoeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const resData = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
const resDH = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const resSemAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// intervalo [início, fim] do período escolhido (null = sem filtro de data)
function resIntervalo(periodo, de, ate) {
  const agora = new Date();
  if (periodo === 'todos' || !periodo) return null;
  if (periodo === 'custom') {
    const a = de ? new Date(`${de}T00:00:00`) : null, b = ate ? new Date(`${ate}T23:59:59.999`) : null;
    return a || b ? [a || new Date(0), b || agora] : null;
  }
  if (periodo === 'mes') return [new Date(agora.getFullYear(), agora.getMonth(), 1), agora];
  if (periodo === 'mes_passado') return [new Date(agora.getFullYear(), agora.getMonth() - 1, 1), new Date(agora.getFullYear(), agora.getMonth(), 0, 23, 59, 59, 999)];
  const n = Number(periodo); if (!n) return null;
  return [new Date(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime() - n * 86400000), agora];
}
// a data do filtro é a data do orçamento (a mesma "Data de Orçamento" do Clinicorp)
function resPassaFiltro(p, f) {
  const iv = resIntervalo(f.periodo, f.de, f.ate);
  if (iv) { const d = new Date(p.orcamento_em || p.aprovado_em); if (Number.isNaN(d.getTime()) || d < iv[0] || d > iv[1]) return false; }
  if (f.prof === '__sem__') { if (p.profissional) return false; } else if (f.prof && p.profissional !== f.prof) return false;
  if (f.esp && !(p.especialidades || []).includes(f.esp)) return false;
  return true;
}
function resPreencherSelect(sel, rotuloTodos, valores, atual, extra) {
  sel.textContent = '';
  sel.add(new Option(rotuloTodos, ''));
  if (extra) sel.add(new Option(extra[1], extra[0]));
  for (const v of valores) sel.add(new Option(v, v));
  sel.value = [...sel.options].some((o) => o.value === atual) ? atual : '';
}
function resPreencherFiltros() {
  const ord = (a, b) => a.localeCompare(b, 'pt-BR');
  const esps = [...new Set(resDados.pacientes.flatMap((p) => p.especialidades || []))].sort(ord);
  const profs = [...new Set(resDados.pacientes.map((p) => p.profissional).filter(Boolean))].sort(ord);
  resPreencherSelect(document.getElementById('resEsp'), 'Todas as especialidades', esps, resFiltro.esp);
  resPreencherSelect(document.getElementById('resProf'), 'Todos os profissionais', profs, resFiltro.prof, ['__sem__', 'Sem profissional']);
  resFiltro.esp = document.getElementById('resEsp').value; resFiltro.prof = document.getElementById('resProf').value;
}

function resNomePendentes(p) {
  const nomes = (p.faltam || []).map((f) => String(f.d || '').toLowerCase()).filter(Boolean);
  const unicos = [...new Set(nomes)];
  if (!unicos.length) return 'etapas do orçamento';
  return unicos.slice(0, 2).join(' e ') + (unicos.length > 2 ? ' e outros' : '');
}

function resAtivarArraste(card, id) {
  card.draggable = true;
  card.addEventListener('dragstart', (e) => { resArrastando = id; card.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', String(id)); e.dataTransfer.effectAllowed = 'move'; } catch { /* sem dataTransfer */ } });
  card.addEventListener('dragend', () => { card.classList.remove('dragging'); resArrastando = null; });
}
function resAtivarSoltar(coluna, etapaId) {
  coluna.addEventListener('dragover', (e) => { if (!resArrastando) return; e.preventDefault(); coluna.classList.add('drag-over'); });
  coluna.addEventListener('dragleave', () => coluna.classList.remove('drag-over'));
  coluna.addEventListener('drop', async (e) => {
    e.preventDefault(); coluna.classList.remove('drag-over');
    const id = resArrastando; if (!id) return;
    try {
      const r = await fetch(`/api/resgate/${id}/etapa`, { method: 'POST', headers: resH(), body: JSON.stringify({ etapa: etapaId }) });
      if (!r.ok) mostrarAviso((await r.json().catch(() => ({}))).erro || 'Não consegui mover', 'erro');
    } catch (err) { mostrarAviso(err.message, 'erro'); }
    carregarResgate();
  });
}

function resPainelNotas() {
  if (!resPainelNotas.p) {
    resPainelNotas.p = criarPainelNotas(document.getElementById('resNotasPainel'), (id, n) => { const x = resDados.pacientes.find((k) => k.id === id); if (x) x.qtd_notas = n; }, {
      fixo: true, urlLista: (id) => `/api/resgate/${id}/notas`, urlApagar: (id) => `/api/resgate/notas/${id}`,
    });
  }
  return resPainelNotas.p;
}

function resCriarCard(p) {
  const card = document.createElement('div');
  card.className = 'crm-card ind-card res-card';
  resAtivarArraste(card, p.id);
  const nome = document.createElement('div'); nome.className = 'crm-card-nome'; nome.textContent = p.nome || 'Sem nome'; card.appendChild(nome);
  const sub = document.createElement('div'); sub.className = 'crm-card-numero'; sub.textContent = `${p.telefone || 'sem telefone'}${p.profissional ? ` · ${p.profissional}` : ''}`; card.appendChild(sub);
  const valor = document.createElement('div'); valor.className = 'res-valor'; valor.textContent = `Falta executar ${resMoeda(p.valor_pendente)}`; card.appendChild(valor);
  const tags = document.createElement('div'); tags.className = 'ind-tags';
  const parado = document.createElement('span'); parado.className = 'ind-tag' + (p.dias_parado >= 45 ? ' vermelho' : p.dias_parado >= 30 ? ' laranja' : ''); parado.textContent = p.categoria === 'sem_inicio' ? `Aprovado há ${p.dias_parado} dias` : `Parado há ${p.dias_parado} dias`; tags.appendChild(parado);
  if (p.proxima_consulta_em) { const c = document.createElement('span'); c.className = 'ind-tag ok'; c.textContent = `Consulta marcada ${resData(p.proxima_consulta_em)}`; tags.appendChild(c); }
  if (p.retomou_em) { const c = document.createElement('span'); c.className = 'ind-tag ok'; c.textContent = `Retomou em ${resData(p.retomou_em)}`; tags.appendChild(c); }
  if (p.orcamento_em) { const c = document.createElement('span'); c.className = 'ind-tag'; c.textContent = `Orçamento de ${resData(p.orcamento_em)}`; tags.appendChild(c); }
  if ((p.especialidades || []).length) { const c = document.createElement('span'); c.className = 'ind-tag'; c.textContent = p.especialidades.slice(0, 2).join(' · ') + (p.especialidades.length > 2 ? ' +' : ''); tags.appendChild(c); }
  card.appendChild(tags);
  // procedimentos (feitos x faltam)
  const det = document.createElement('details'); det.className = 'res-detalhes';
  const sum = document.createElement('summary'); sum.textContent = `${p.procs_feitos} de ${p.procs_total} feitos · ver procedimentos`; det.appendChild(sum);
  for (const f of p.feitos || []) { const li = document.createElement('div'); li.className = 'res-proc feito'; li.textContent = `✔ ${f.d}${f.data ? ` (${resData(f.data)})` : ''}`; det.appendChild(li); }
  for (const f of p.faltam || []) { const li = document.createElement('div'); li.className = 'res-proc falta'; li.textContent = `• ${f.d}${f.v ? ` — ${resMoeda(f.v)}` : ''}`; det.appendChild(li); }
  card.appendChild(det);
  if ((p.tentativas || []).length) {
    const h = document.createElement('div'); h.className = 'ind-obs';
    h.textContent = p.tentativas.map((t) => `${t.n}ª: ${resDados.resultados?.[t.resultado] || t.resultado} (${resData(t.feita_em)})`).join(' · ');
    card.appendChild(h);
  }
  if (p.retorno_em) {
    const d = new Date(p.retorno_em);
    const r = document.createElement('div'); r.className = 'ind-retorno' + (d.getTime() < Date.now() ? ' vencido' : d.toDateString() === new Date().toDateString() ? ' hoje' : '');
    r.textContent = `⏰ Retorno ${d.getTime() < Date.now() ? 'atrasado' : d.toDateString() === new Date().toDateString() ? 'hoje' : 'em'} ${resDH(p.retorno_em)}${p.retorno_nota ? ` · ${p.retorno_nota}` : ''}`;
    card.appendChild(r);
  }
  const acoes = document.createElement('div'); acoes.className = 'ffu-acoes';
  const sel = document.createElement('select'); sel.className = 'ind-etapa-sel'; sel.title = 'Mover para outra etapa';
  for (const e of resDados.etapas) sel.add(new Option(e.nome, e.id));
  sel.value = p.etapa;
  sel.addEventListener('change', async () => { await fetch(`/api/resgate/${p.id}/etapa`, { method: 'POST', headers: resH(), body: JSON.stringify({ etapa: sel.value }) }); carregarResgate(); });
  acoes.appendChild(sel);
  const reg = document.createElement('button'); reg.type = 'button'; reg.className = 'ffu-exec'; reg.textContent = 'Registrar contato';
  reg.addEventListener('click', () => resAbrirTentativa(p));
  acoes.appendChild(reg);
  if (p.telefone) {
    const wa = document.createElement('a'); wa.className = 'ind-btn'; wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = 'WhatsApp';
    const primeiro = String(p.nome || '').trim().split(/\s+/)[0] || '';
    wa.href = `https://wa.me/${p.telefone}?text=${encodeURIComponent((resDados.mensagem || '').split('{nome}').join(primeiro).split('{pendentes}').join(resNomePendentes(p)))}`;
    acoes.appendChild(wa);
  }
  const rb = document.createElement('button'); rb.type = 'button'; rb.textContent = p.retorno_em ? 'Retorno' : 'Alerta de retorno';
  rb.addEventListener('click', () => resAbrirRetorno(p));
  acoes.appendChild(rb);
  const nb = document.createElement('button'); nb.type = 'button'; nb.textContent = p.qtd_notas ? `📝 Anotações (${p.qtd_notas})` : '📝 Anotações';
  nb.addEventListener('click', () => { document.getElementById('resNotasTitulo').textContent = `Anotações · ${p.nome}`; document.getElementById('resNotasModal').hidden = false; resPainelNotas().definirContato(p.id); });
  acoes.appendChild(nb);
  card.appendChild(acoes);
  return card;
}

function resDesenhar() {
  const q = resSemAcento(document.getElementById('resBusca').value.trim());
  const ocultar = document.getElementById('resOcultarConsulta').checked;
  const ordem = document.getElementById('resOrdem').value;
  const todos = resDados.pacientes.filter((p) => resPassaFiltro(p, resFiltro) && (!q || resSemAcento(`${p.nome} ${p.telefone || ''}`).includes(q)));
  const entrada = (p) => p.etapa === 'sem_inicio' || p.etapa === 'novo';
  const passa = (p) => !entrada(p) || ((p.dias_parado >= resDiasMin) && !(ocultar && p.proxima_consulta_em));
  const cmp = { valor: (a, b) => b.valor_pendente - a.valor_pendente, parado: (a, b) => b.dias_parado - a.dias_parado, recente: (a, b) => new Date(b.aprovado_em) - new Date(a.aprovado_em) }[ordem];
  resBoard.textContent = '';
  let totalPend = 0, qtdPend = 0, escondidos = 0;
  for (const e of resDados.etapas) {
    const doEtapa = todos.filter((p) => p.etapa === e.id);
    const visiveis = doEtapa.filter(passa).sort(entrada({ etapa: e.id }) ? cmp : (a, b) => new Date(b.atualizado_em) - new Date(a.atualizado_em));
    escondidos += doEtapa.length - visiveis.length;
    if (e.id !== 'retomou' && e.id !== 'sem_sucesso') for (const p of visiveis) { totalPend += p.valor_pendente; qtdPend++; }
    const col = document.createElement('div'); col.className = 'crm-coluna' + (e.id === 'sem_inicio' ? ' res-coluna-a-parte' : '');
    resAtivarSoltar(col, e.id);
    const head = document.createElement('div'); head.className = 'crm-coluna-header';
    const t = document.createElement('span'); t.textContent = e.nome;
    const c = document.createElement('span'); c.className = 'crm-coluna-contagem'; c.textContent = visiveis.length;
    head.append(t, c); col.appendChild(head);
    const sum = document.createElement('div'); sum.className = 'res-col-total'; sum.textContent = visiveis.length ? resMoeda(visiveis.reduce((a, p) => a + p.valor_pendente, 0)) : ''; col.appendChild(sum);
    const cards = document.createElement('div'); cards.className = 'crm-coluna-cards';
    if (!visiveis.length) { const v = document.createElement('div'); v.className = 'crm-coluna-vazia'; v.textContent = 'Ninguém aqui'; cards.appendChild(v); }
    for (const p of visiveis.slice(0, 150)) cards.appendChild(resCriarCard(p));
    if (visiveis.length > 150) { const m = document.createElement('div'); m.className = 'crm-coluna-vazia'; m.textContent = `+ ${visiveis.length - 150} (use os filtros para ver)`; cards.appendChild(m); }
    col.appendChild(cards); resBoard.appendChild(col);
  }
  const quando = resDados.ultimaSync ? `Última leitura do Clinicorp: ${resDH(resDados.ultimaSync)}.` : 'Ainda não leu o Clinicorp.';
  document.getElementById('resResumo').textContent = `${qtdPend} paciente(s) em resgate somando ${resMoeda(totalPend)} ainda não executados${escondidos ? ` · ${escondidos} escondido(s) pelos filtros` : ''}. ${quando}`;
}

async function carregarResgate() {
  clearTimeout(resPollTimer);
  try {
    const res = await fetch('/api/resgate', { headers: resH() });
    const d = await res.json();
    if (!res.ok) { resBoard.textContent = ''; const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = d.erro || 'Não consegui carregar.'; resBoard.appendChild(p); return; }
    resDados = d;
    const sel = document.getElementById('resOperador');
    sel.textContent = '';
    sel.add(new Option('Operador responsável: todos com acesso', ''));
    for (const o of d.operadores) sel.add(new Option(`Operador responsável: ${o.nome}`, String(o.id)));
    sel.value = d.operadorId === null || d.operadorId === undefined ? '' : String(d.operadorId);
    sel.disabled = !d.podeEscolherOperador;
    sel.hidden = !d.operadores.length;
    resPreencherFiltros();
    resDesenhar();
    if (!document.getElementById('resRelModal').hidden) resRelDesenhar();
    // primeira carga: o servidor esta lendo o Clinicorp em segundo plano - volta a olhar sozinho
    if (d.carregando || !d.pacientes.length) {
      document.getElementById('resResumo').textContent = d.carregando ? 'Lendo os orçamentos no Clinicorp pela primeira vez... isso leva alguns minutos (o Clinicorp limita as consultas por hora). A tela atualiza sozinha.' : document.getElementById('resResumo').textContent;
      if (d.carregando && !tabResgate.hidden) resPollTimer = setTimeout(carregarResgate, 20000);
    }
  } catch (err) { resBoard.textContent = ''; const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = `Não consegui carregar: ${err.message}`; resBoard.appendChild(p); }
}
document.getElementById('resRefresh').addEventListener('click', carregarResgate);
document.getElementById('resBusca').addEventListener('input', resDesenhar);
document.getElementById('resOcultarConsulta').addEventListener('change', resDesenhar);
document.getElementById('resOrdem').addEventListener('change', resDesenhar);
for (const b of document.querySelectorAll('.res-dias')) b.addEventListener('click', () => { resDiasMin = Number(b.dataset.dias); for (const x of document.querySelectorAll('.res-dias')) x.classList.toggle('ativo', x === b); resDesenhar(); });
document.getElementById('resOperador').addEventListener('change', async (e) => {
  try {
    const r = await fetch('/api/resgate/config', { method: 'PUT', headers: resH(), body: JSON.stringify({ operadorId: e.target.value === '' ? null : Number(e.target.value) }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    mostrarAviso(e.target.value ? 'Operador responsável salvo' : 'Operador responsável removido', 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  carregarResgate();
});
document.getElementById('resAtualizarBtn').addEventListener('click', async () => {
  const b = document.getElementById('resAtualizarBtn'); b.disabled = true; b.textContent = 'Lendo o Clinicorp...';
  try {
    const r = await fetch('/api/resgate/atualizar', { method: 'POST', headers: resH() });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    mostrarAviso(d.resumo, 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  b.disabled = false; b.textContent = 'Atualizar do Clinicorp';
  carregarResgate();
});

// ---- filtros do quadro: período / especialidade / profissional ----
function resLerFiltros() {
  resFiltro = { periodo: document.getElementById('resPeriodo').value, de: document.getElementById('resDe').value, ate: document.getElementById('resAte').value, esp: document.getElementById('resEsp').value, prof: document.getElementById('resProf').value };
  document.getElementById('resCustom').hidden = resFiltro.periodo !== 'custom';
  resDesenhar();
}
for (const id of ['resPeriodo', 'resDe', 'resAte', 'resEsp', 'resProf']) document.getElementById(id).addEventListener('change', resLerFiltros);
document.getElementById('resLimparFiltros').addEventListener('click', () => {
  document.getElementById('resPeriodo').value = 'todos'; document.getElementById('resDe').value = ''; document.getElementById('resAte').value = '';
  document.getElementById('resEsp').value = ''; document.getElementById('resProf').value = '';
  resLerFiltros();
});

// ---- Relatório (tabela completa com filtros, impressão e planilha, como o relatório do Clinicorp) ----
const resRelModal = document.getElementById('resRelModal');
const resRel = { periodo: 'todos', de: '', ate: '', etapa: '', esp: '', prof: '', q: '', col: 'orcamento_em', dir: -1, pag: 1, porPag: 10 };
const resData4 = (iso) => new Date(iso).toLocaleDateString('pt-BR');
const resDataHora = (iso) => { const d = new Date(iso); return `${d.toLocaleDateString('pt-BR')} - ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
const resMoeda2 = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function resTel(t) {
  let d = String(t || '').replace(/\D/g, '');
  if (!d) return '–';
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}
const resFonte = () => (resModo === 'oa' ? oaDados : resDados);
const resNomeEtapa = (id) => (resFonte().etapas.find((e) => e.id === id) || {}).nome || id;
const resIndiceEtapa = (id) => resFonte().etapas.findIndex((e) => e.id === id);
const RES_REL_COLUNAS = [
  { k: 'orcamento_em', t: 'Data da Criação', v: (p) => (p.orcamento_em ? resData4(p.orcamento_em) : '–'), ord: (p) => new Date(p.orcamento_em || 0).getTime() },
  { k: 'ultima_interacao_em', t: 'Data Interação', v: (p) => (p.ultima_interacao_em ? resDataHora(p.ultima_interacao_em) : '–'), ord: (p) => new Date(p.ultima_interacao_em || 0).getTime() },
  { k: 'nome', t: 'Paciente', v: (p) => p.nome || 'Sem nome', ord: (p) => resSemAcento(p.nome), cls: 'res-rel-nome' },
  { k: 'telefone', t: 'Telefone', v: (p) => resTel(p.telefone), ord: (p) => p.telefone || '' },
  { k: 'etapa', t: 'Etapa', v: (p) => resNomeEtapa(p.etapa), ord: (p) => resIndiceEtapa(p.etapa), badge: true },
  { k: 'dias_na_etapa', t: 'Dias na etapa', v: (p) => String(p.dias_na_etapa ?? 0), ord: (p) => p.dias_na_etapa || 0, cls: 'num' },
  { k: 'especialidades', t: 'Especialidade', v: (p) => (p.especialidades || []).join(', ') || '–', ord: (p) => (p.especialidades || []).join(',') },
  { k: 'profissional', t: 'Profissional', v: (p) => p.profissional || '–', ord: (p) => resSemAcento(p.profissional) },
  { k: 'valor_total', t: 'Valor do orçamento', v: (p) => resMoeda2(p.valor_total), ord: (p) => p.valor_total || 0, cls: 'num' },
  { k: 'valor_pendente', t: 'Falta executar', v: (p) => resMoeda2(p.valor_pendente), ord: (p) => p.valor_pendente || 0, cls: 'num' },
];
const resRelCols = () => (resModo === 'oa' ? RES_REL_COLUNAS.filter((c) => c.k !== 'valor_pendente') : RES_REL_COLUNAS);
function resRelLinhas() {
  const q = resSemAcento(resRel.q.trim());
  const f = { periodo: resRel.periodo, de: resRel.de, ate: resRel.ate, esp: resRel.esp, prof: resRel.prof };
  const lista = resFonte().pacientes.filter((p) => resPassaFiltro(p, f) && (!resRel.etapa || p.etapa === resRel.etapa) && (!q || resSemAcento(`${p.nome} ${p.telefone || ''}`).includes(q)));
  const col = resRelCols().find((c) => c.k === resRel.col) || resRelCols()[0];
  lista.sort((a, b) => { const x = col.ord(a), y = col.ord(b); const r = typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y; return (r || a.id - b.id) * resRel.dir; });
  return lista;
}
function resRelPaginas(total, atual) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const nums = [...new Set([1, total, atual - 1, atual, atual + 1])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = []; let ant = 0;
  for (const n of nums) { if (n - ant > 1) out.push('…'); out.push(n); ant = n; }
  return out;
}
function resRelDesenhar() {
  const lista = resRelLinhas();
  const paginas = Math.max(1, Math.ceil(lista.length / resRel.porPag));
  if (resRel.pag > paginas) resRel.pag = paginas;
  const tabela = document.getElementById('resRelTabela');
  const thead = tabela.tHead; thead.textContent = '';
  const tr = thead.insertRow();
  for (const c of resRelCols()) {
    const th = document.createElement('th'); th.textContent = c.t + (resRel.col === c.k ? (resRel.dir > 0 ? ' ▲' : ' ▼') : ''); th.className = resRel.col === c.k ? 'ord' : '';
    th.addEventListener('click', () => { if (resRel.col === c.k) resRel.dir = -resRel.dir; else { resRel.col = c.k; resRel.dir = c.k === 'nome' || c.k === 'telefone' || c.k === 'profissional' || c.k === 'especialidades' ? 1 : -1; } resRel.pag = 1; resRelDesenhar(); });
    tr.appendChild(th);
  }
  const tbody = tabela.tBodies[0]; tbody.textContent = '';
  const pagina = lista.slice((resRel.pag - 1) * resRel.porPag, resRel.pag * resRel.porPag);
  if (!pagina.length) { const r = tbody.insertRow(); const td = r.insertCell(); td.colSpan = resRelCols().length; td.className = 'res-rel-vazio'; td.textContent = 'Nenhum orçamento com esses filtros.'; }
  for (const p of pagina) {
    const r = tbody.insertRow();
    for (const c of resRelCols()) {
      const td = r.insertCell(); if (c.cls) td.className = c.cls;
      if (c.badge) { const b = document.createElement('span'); b.className = `res-badge e-${p.etapa}`; b.textContent = c.v(p); td.appendChild(b); } else td.textContent = c.v(p);
    }
  }
  const pag = document.getElementById('resRelPag'); pag.textContent = '';
  const btn = (txt, alvo, { ativo, off } = {}) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (ativo) b.classList.add('ativo'); if (off) b.disabled = true; else b.addEventListener('click', () => { resRel.pag = alvo; resRelDesenhar(); }); pag.appendChild(b); };
  btn('‹', resRel.pag - 1, { off: resRel.pag <= 1 });
  for (const n of resRelPaginas(paginas, resRel.pag)) { if (n === '…') { const s = document.createElement('span'); s.textContent = '…'; pag.appendChild(s); } else btn(String(n), n, { ativo: n === resRel.pag }); }
  btn('›', resRel.pag + 1, { off: resRel.pag >= paginas });
  const somaPend = lista.reduce((a, p) => a + (p.valor_pendente || 0), 0);
  document.getElementById('resRelTotal').textContent = resModo === 'oa'
    ? `${lista.length} orçamento(s) · ${resMoeda2(lista.reduce((a, p) => a + (p.valor_total || 0), 0))} em valor`
    : `${lista.length} orçamento(s) · falta executar ${resMoeda2(somaPend)}`;
}
function resRelPreencherSelects() {
  const ord = (a, b) => a.localeCompare(b, 'pt-BR');
  const esps = [...new Set(resFonte().pacientes.flatMap((p) => p.especialidades || []))].sort(ord);
  const profs = [...new Set(resFonte().pacientes.map((p) => p.profissional).filter(Boolean))].sort(ord);
  const et = document.getElementById('resRelEtapa'); et.textContent = ''; et.add(new Option('Todas as etapas', ''));
  for (const e of resFonte().etapas) et.add(new Option(e.nome, e.id));
  et.value = resRel.etapa;
  resPreencherSelect(document.getElementById('resRelEsp'), 'Todas as especialidades', esps, resRel.esp);
  resPreencherSelect(document.getElementById('resRelProf'), 'Todos os profissionais', profs, resRel.prof, ['__sem__', 'Sem profissional']);
  resRel.esp = document.getElementById('resRelEsp').value; resRel.prof = document.getElementById('resRelProf').value;
}
function resAbrirRelatorio() {
  document.getElementById('resRelTitulo').textContent = resModo === 'oa' ? 'Relatório - CRC Orçamentos em aberto' : 'Relatório - Resgate de orçamentos';
  resRelPreencherSelects(); resRelModal.hidden = false; resRelDesenhar();
}
document.getElementById('resRelBtn').addEventListener('click', resAbrirRelatorio);
document.getElementById('oaRelBtn').addEventListener('click', resAbrirRelatorio);
resRelModal.addEventListener('click', (e) => { if (e.target === resRelModal || e.target.closest('[data-fechar="resRelModal"]')) resRelModal.hidden = true; });
function resRelLerFiltros() {
  Object.assign(resRel, { periodo: document.getElementById('resRelPeriodo').value, de: document.getElementById('resRelDe').value, ate: document.getElementById('resRelAte').value, etapa: document.getElementById('resRelEtapa').value, esp: document.getElementById('resRelEsp').value, prof: document.getElementById('resRelProf').value, pag: 1 });
  document.getElementById('resRelCustom').hidden = resRel.periodo !== 'custom';
  resRelDesenhar();
}
for (const id of ['resRelPeriodo', 'resRelDe', 'resRelAte', 'resRelEtapa', 'resRelEsp', 'resRelProf']) document.getElementById(id).addEventListener('change', resRelLerFiltros);
document.getElementById('resRelBusca').addEventListener('input', (e) => { resRel.q = e.target.value; resRel.pag = 1; resRelDesenhar(); });
document.getElementById('resRelPorPag').addEventListener('change', (e) => { resRel.porPag = Number(e.target.value) || 10; resRel.pag = 1; resRelDesenhar(); });
document.getElementById('resRelTelaCheia').addEventListener('click', (e) => { const cheia = document.getElementById('resRelCaixa').classList.toggle('res-rel-cheia'); e.currentTarget.textContent = cheia ? '⤡ Sair da tela cheia' : '⤢ Tela cheia'; });
const resEsc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
document.getElementById('resRelImprimir').addEventListener('click', () => {
  const lista = resRelLinhas();
  const w = window.open('', '_blank');
  if (!w) { mostrarAviso('O navegador bloqueou a janela de impressão. Libere pop-ups para esta página.', 'erro'); return; }
  const cab = resRelCols().map((c) => `<th>${resEsc(c.t)}</th>`).join('');
  const linhas = lista.map((p) => `<tr>${resRelCols().map((c) => `<td>${resEsc(c.v(p))}</td>`).join('')}</tr>`).join('');
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${resEsc(document.getElementById('resRelTitulo').textContent)}</title><style>body{font-family:Arial,sans-serif;font-size:11px;margin:16px}h1{font-size:15px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left}th{background:#eee}@page{size:landscape}</style></head><body><h1>${resEsc(document.getElementById('resRelTitulo').textContent)}</h1><p>${lista.length} orçamento(s) · ${resEsc(new Date().toLocaleString('pt-BR'))}</p><table><thead><tr>${cab}</tr></thead><tbody>${linhas}</tbody></table></body></html>`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
});
document.getElementById('resRelBaixar').addEventListener('click', () => {
  const lista = resRelLinhas();
  const cel = (t) => { let s = String(t); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; }; // aspas simples antes de = + - @ evita formula no Excel
  const csv = '﻿' + [resRelCols().map((c) => cel(c.t)).join(';'), ...lista.map((p) => resRelCols().map((c) => cel(c.v(p))).join(';'))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `relatorio-${resModo === 'oa' ? 'orcamentos-em-aberto' : 'resgate'}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

// ---------- Modo 2: Orçamentos em aberto (quadro igual ao CRC > Orçamentos em aberto do Clinicorp) ----------
let resModo = 'res';
try { const salvo = localStorage.getItem('resModo'); if (salvo === 'oa' || salvo === 'ret') resModo = salvo; } catch { /* sem localStorage */ }
let oaDados = { etapas: [], pacientes: [] };
let oaFiltro = { periodo: '30', de: '', ate: '', esp: '', prof: '' };
let oaArrastando = null;
const oaBoard = document.getElementById('oaBoard');
const oaMsgPadrao = 'Olá, {nome}! Aqui é da clínica. Seu orçamento está disponível e queremos ajudar você a começar o tratamento com todo o cuidado. Posso te passar os horários disponíveis?';

function resAplicarModo() {
  document.getElementById('resModo1').hidden = resModo !== 'res';
  document.getElementById('resModo2').hidden = resModo !== 'oa';
  document.getElementById('resModo3').hidden = resModo !== 'ret';
  for (const b of document.querySelectorAll('#resModos [data-modo]')) b.classList.toggle('ativo', b.dataset.modo === resModo);
}
function resCarregarModo() { resAplicarModo(); if (resModo === 'oa') oaCarregar(); else if (resModo === 'ret') retCarregar(); else carregarResgate(); }
for (const b of document.querySelectorAll('#resModos [data-modo]')) b.addEventListener('click', () => {
  resModo = b.dataset.modo === 'oa' || b.dataset.modo === 'ret' ? b.dataset.modo : 'res';
  try { localStorage.setItem('resModo', resModo); } catch { /* sem localStorage */ }
  resCarregarModo();
});

function oaPreencherFiltros() {
  const ord = (a, b) => a.localeCompare(b, 'pt-BR');
  const esps = [...new Set(oaDados.pacientes.flatMap((p) => p.especialidades || []))].sort(ord);
  const profs = [...new Set(oaDados.pacientes.map((p) => p.profissional).filter(Boolean))].sort(ord);
  resPreencherSelect(document.getElementById('oaEsp'), 'Todas as especialidades', esps, oaFiltro.esp);
  resPreencherSelect(document.getElementById('oaProf'), 'Todos os profissionais', profs, oaFiltro.prof, ['__sem__', 'Sem profissional']);
  oaFiltro.esp = document.getElementById('oaEsp').value; oaFiltro.prof = document.getElementById('oaProf').value;
}

function oaAtivarSoltar(coluna, etapaId) {
  coluna.addEventListener('dragover', (e) => { if (!oaArrastando) return; e.preventDefault(); coluna.classList.add('drag-over'); });
  coluna.addEventListener('dragleave', () => coluna.classList.remove('drag-over'));
  coluna.addEventListener('drop', async (e) => {
    e.preventDefault(); coluna.classList.remove('drag-over');
    const id = oaArrastando; if (!id) return;
    await oaMover(id, etapaId);
  });
}
async function oaMover(id, etapa) {
  try {
    const r = await fetch(`/api/resgate/aberto/${id}/etapa`, { method: 'POST', headers: resH(), body: JSON.stringify({ etapa }) });
    if (!r.ok) mostrarAviso((await r.json().catch(() => ({}))).erro || 'Não consegui mover', 'erro');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  oaCarregar();
}

function oaCriarCard(p) {
  const card = document.createElement('div');
  card.className = 'crm-card ind-card oa-card';
  card.draggable = true;
  card.addEventListener('dragstart', (e) => { oaArrastando = p.id; card.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', String(p.id)); e.dataTransfer.effectAllowed = 'move'; } catch { /* sem dataTransfer */ } });
  card.addEventListener('dragend', () => { card.classList.remove('dragging'); oaArrastando = null; });
  const nome = document.createElement('div'); nome.className = 'crm-card-nome'; nome.textContent = p.nome || 'Sem nome'; card.appendChild(nome);
  const par = (rot, val, forte) => { const d = document.createElement('div'); const r = document.createElement('span'); r.className = 'oa-rot'; r.textContent = rot; const v = document.createElement(forte ? 'b' : 'span'); v.textContent = val; d.append(r, v); return d; };
  const linha1 = par('Data de Orçamento', p.orcamento_em ? resData4(p.orcamento_em) : '–'); linha1.className = 'oa-linha'; card.appendChild(linha1);
  const duas = document.createElement('div'); duas.className = 'oa-duas';
  duas.append(par('Valor', resMoeda2(p.valor), true), par('Profissional', p.profissional || '–'));
  card.appendChild(duas);
  if ((p.especialidades || []).length) { const t = document.createElement('div'); t.className = 'ind-tags'; const c = document.createElement('span'); c.className = 'ind-tag'; c.textContent = p.especialidades.slice(0, 2).join(' · ') + (p.especialidades.length > 2 ? ' +' : ''); t.appendChild(c); card.appendChild(t); }
  const rodape = document.createElement('div'); rodape.className = 'oa-rodape';
  const idade = document.createElement('span'); idade.className = 'oa-idade'; idade.title = 'Tempo nesta coluna'; idade.textContent = `⏱ ${p.dias_na_etapa ? p.dias_na_etapa + 'd' : 'Hoje'}`; rodape.appendChild(idade);
  const sel = document.createElement('select'); sel.className = 'ind-etapa-sel'; sel.title = 'Mover para outra coluna';
  for (const e of oaDados.etapas) sel.add(new Option(e.nome, e.id));
  sel.value = p.etapa;
  sel.addEventListener('change', () => oaMover(p.id, sel.value));
  rodape.appendChild(sel);
  if (p.telefone) {
    const wa = document.createElement('a'); wa.className = 'ind-btn'; wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = 'WhatsApp';
    const primeiro = String(p.nome || '').trim().split(/\s+/)[0] || '';
    wa.href = `https://wa.me/${p.telefone}?text=${encodeURIComponent(oaMsgPadrao.split('{nome}').join(primeiro))}`;
    rodape.appendChild(wa);
  }
  card.appendChild(rodape);
  return card;
}

function oaDesenhar() {
  const q = resSemAcento(document.getElementById('oaBusca').value.trim());
  const ordem = document.getElementById('oaOrdem').value;
  const cmp = { recentes: (a, b) => new Date(b.orcamento_em || 0) - new Date(a.orcamento_em || 0), antigos: (a, b) => new Date(a.orcamento_em || 0) - new Date(b.orcamento_em || 0), valor: (a, b) => b.valor - a.valor }[ordem];
  const visiveis = oaDados.pacientes.filter((p) => resPassaFiltro(p, oaFiltro) && (!q || resSemAcento(`${p.nome} ${p.telefone || ''}`).includes(q)));
  oaBoard.textContent = '';
  let abertos = 0, valorAbertos = 0, aprov = 0, valorAprov = 0;
  for (const e of oaDados.etapas) {
    const doEtapa = visiveis.filter((p) => p.etapa === e.id).sort(cmp);
    const total = doEtapa.reduce((a, p) => a + p.valor, 0);
    if (e.id === 'aprovado') { aprov += doEtapa.length; valorAprov += total; } else { abertos += doEtapa.length; valorAbertos += total; }
    const col = document.createElement('div'); col.className = 'crm-coluna';
    oaAtivarSoltar(col, e.id);
    const head = document.createElement('div'); head.className = 'crm-coluna-header';
    const t = document.createElement('span'); t.textContent = e.nome;
    const dir = document.createElement('span'); dir.className = 'oa-head-dir';
    const val = document.createElement('span'); val.className = 'oa-pilula' + (e.id === 'aprovado' ? ' verde' : ''); val.textContent = resMoeda2(total);
    const c = document.createElement('span'); c.className = 'crm-coluna-contagem'; c.textContent = doEtapa.length;
    dir.append(val, c); head.append(t, dir); col.appendChild(head);
    const cards = document.createElement('div'); cards.className = 'crm-coluna-cards';
    if (!doEtapa.length) { const v = document.createElement('div'); v.className = 'crm-coluna-vazia'; v.textContent = e.id === 'contato_realizado' ? 'Orçamentos já contatados aparecem aqui.' : e.id === 'retornar_contato' ? 'Orçamentos para retornar aparecem aqui.' : 'Ninguém aqui'; cards.appendChild(v); }
    for (const p of doEtapa.slice(0, 150)) cards.appendChild(oaCriarCard(p));
    if (doEtapa.length > 150) { const m = document.createElement('div'); m.className = 'crm-coluna-vazia'; m.textContent = `+ ${doEtapa.length - 150} (use os filtros para ver)`; cards.appendChild(m); }
    col.appendChild(cards); oaBoard.appendChild(col);
  }
  const quando = oaDados.ultimaSync ? `Última leitura do Clinicorp: ${resDH(oaDados.ultimaSync)}.` : 'Ainda não leu o Clinicorp.';
  document.getElementById('oaResumo').textContent = `${abertos} orçamento(s) em aberto somando ${resMoeda2(valorAbertos)} · ${aprov} aprovado(s) somando ${resMoeda2(valorAprov)}. ${quando}`;
}

async function oaCarregar() {
  try {
    const res = await fetch('/api/resgate/aberto', { headers: resH() });
    const d = await res.json();
    if (!res.ok) { oaBoard.textContent = ''; const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = d.erro || 'Não consegui carregar.'; oaBoard.appendChild(p); return; }
    // mesmo formato do relatório do Resgate (as colunas do relatório leem estes nomes)
    oaDados = { etapas: d.etapas, ultimaSync: d.ultimaSync, pacientes: d.pacientes.map((p) => ({ ...p, ultima_interacao_em: p.interacao_em, valor_total: p.valor, aprovado_em: p.orcamento_em })) };
    oaPreencherFiltros();
    oaDesenhar();
    if (!document.getElementById('resRelModal').hidden) resRelDesenhar();
    if (!d.pacientes.length) document.getElementById('oaResumo').textContent = 'Nenhum orçamento ainda. A Lumia vai lendo o Clinicorp aos poucos (a cada 30 minutos); clique em "Atualizar do Clinicorp" para adiantar.';
  } catch (err) { oaBoard.textContent = ''; const p = document.createElement('p'); p.className = 'agenda-vazia'; p.textContent = `Não consegui carregar: ${err.message}`; oaBoard.appendChild(p); }
}
function oaLerFiltros() {
  oaFiltro = { periodo: document.getElementById('oaPeriodo').value, de: document.getElementById('oaDe').value, ate: document.getElementById('oaAte').value, esp: document.getElementById('oaEsp').value, prof: document.getElementById('oaProf').value };
  document.getElementById('oaCustom').hidden = oaFiltro.periodo !== 'custom';
  oaDesenhar();
}
for (const id of ['oaPeriodo', 'oaDe', 'oaAte', 'oaEsp', 'oaProf']) document.getElementById(id).addEventListener('change', oaLerFiltros);
document.getElementById('oaOrdem').addEventListener('change', oaDesenhar);
document.getElementById('oaBusca').addEventListener('input', oaDesenhar);
document.getElementById('oaLimpar').addEventListener('click', () => {
  document.getElementById('oaPeriodo').value = '30'; document.getElementById('oaDe').value = ''; document.getElementById('oaAte').value = '';
  document.getElementById('oaEsp').value = ''; document.getElementById('oaProf').value = '';
  oaLerFiltros();
});
document.getElementById('oaRefresh').addEventListener('click', oaCarregar);
document.getElementById('oaAtualizarBtn').addEventListener('click', async () => {
  const b = document.getElementById('oaAtualizarBtn'); b.disabled = true; b.textContent = 'Lendo o Clinicorp...';
  try {
    const r = await fetch('/api/resgate/atualizar', { method: 'POST', headers: resH() });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    mostrarAviso(d.resumo, 'ok');
  } catch (err) { mostrarAviso(err.message, 'erro'); }
  b.disabled = false; b.textContent = 'Atualizar do Clinicorp';
  oaCarregar();
});
resAplicarModo();

// ---- registrar contato ----
const resTentModal = document.getElementById('resTentModal');
const resRetModal = document.getElementById('resRetModal');
const resNotasModal = document.getElementById('resNotasModal');
const resMsgModal = document.getElementById('resMsgModal');
let resTentId = null, resRetId = null;
resNotasModal.addEventListener('click', (e) => { if (e.target === resNotasModal || e.target.closest('[data-fechar="resNotasModal"]')) { resNotasModal.hidden = true; carregarResgate(); } });
document.getElementById('resTentResultado').addEventListener('change', (e) => { document.getElementById('resTentRetornoLabel').hidden = e.target.value !== 'retornar'; });
function resAbrirTentativa(p) {
  resTentId = p.id;
  document.getElementById('resTentTitulo').textContent = `${(p.tentativas || []).length + 1}º contato · ${p.nome}`;
  const sel = document.getElementById('resTentResultado'); sel.textContent = '';
  for (const [k, v] of Object.entries(resDados.resultados || {})) sel.add(new Option(v, k));
  document.getElementById('resTentObs').value = ''; document.getElementById('resTentRetorno').value = ''; document.getElementById('resTentLigacao').checked = true;
  document.getElementById('resTentRetornoLabel').hidden = true; document.getElementById('resTentErro').hidden = true;
  document.getElementById('resTentSalvar').classList.remove('pendente', 'salvo');
  resTentModal.hidden = false;
}
resTentModal.addEventListener('click', (e) => { if (e.target === resTentModal || e.target.closest('[data-fechar="resTentModal"]')) resTentModal.hidden = true; });
document.getElementById('resTentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('resTentErro'); erro.hidden = true;
  const btn = document.getElementById('resTentSalvar'); btn.disabled = true;
  try {
    const ret = document.getElementById('resTentRetorno').value;
    const r = await fetch(`/api/resgate/${resTentId}/tentativa`, { method: 'POST', headers: resH(), body: JSON.stringify({ resultado: document.getElementById('resTentResultado').value, obs: document.getElementById('resTentObs').value, ligacao: document.getElementById('resTentLigacao').checked, retornoEm: ret ? new Date(ret).toISOString() : null }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Contato registrado');
    setTimeout(() => { resTentModal.hidden = true; }, 400);
    carregarResgate();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});

// ---- alerta de retorno ----
function resParaInput(d) { const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function resAbrirRetorno(p) {
  resRetId = p.id;
  document.getElementById('resRetData').value = p.retorno_em ? resParaInput(new Date(p.retorno_em)) : '';
  document.getElementById('resRetNota').value = p.retorno_nota || '';
  document.getElementById('resRetErro').hidden = true; document.getElementById('resRetRemover').hidden = !p.retorno_em;
  document.getElementById('resRetSalvar').classList.remove('pendente', 'salvo');
  resRetModal.hidden = false;
}
resRetModal.addEventListener('click', (e) => { if (e.target === resRetModal || e.target.closest('[data-fechar="resRetModal"]')) resRetModal.hidden = true; });
document.getElementById('resRetForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = document.getElementById('resRetErro'); erro.hidden = true;
  const v = document.getElementById('resRetData').value;
  if (!v) { erro.textContent = 'Informe a data e a hora.'; erro.hidden = false; return; }
  const btn = document.getElementById('resRetSalvar'); btn.disabled = true;
  try {
    const r = await fetch(`/api/resgate/${resRetId}/retorno`, { method: 'POST', headers: resH(), body: JSON.stringify({ retornoEm: new Date(v).toISOString(), nota: document.getElementById('resRetNota').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, 'Alerta de retorno salvo');
    setTimeout(() => { resRetModal.hidden = true; }, 400);
    carregarResgate();
  } catch (err) { erro.textContent = err.message; erro.hidden = false; }
  btn.disabled = false;
});
document.getElementById('resRetRemover').addEventListener('click', async () => { await fetch(`/api/resgate/${resRetId}/retorno`, { method: 'DELETE', headers: resH() }); resRetModal.hidden = true; carregarResgate(); });

// ---- mensagem de WhatsApp editavel ----
document.getElementById('resMsgBtn').addEventListener('click', () => {
  document.getElementById('resMsgTexto').value = resDados.mensagem || '';
  document.getElementById('resMsgErro').hidden = true; document.getElementById('resMsgSalvar').classList.remove('pendente', 'salvo');
  resMsgModal.hidden = false;
});
resMsgModal.addEventListener('click', (e) => { if (e.target === resMsgModal || e.target.closest('[data-fechar="resMsgModal"]')) resMsgModal.hidden = true; });
async function resSalvarMensagem(texto, btn, aviso) {
  const erro = document.getElementById('resMsgErro'); erro.hidden = true; btn.disabled = true;
  try {
    const r = await fetch('/api/resgate/mensagem', { method: 'PUT', headers: resH(), body: JSON.stringify({ mensagem: texto }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro');
    marcarSalvo(btn, aviso); await carregarResgate(); return true;
  } catch (err) { erro.textContent = err.message; erro.hidden = false; return false; } finally { btn.disabled = false; }
}
document.getElementById('resMsgForm').addEventListener('submit', async (e) => { e.preventDefault(); if (await resSalvarMensagem(document.getElementById('resMsgTexto').value, document.getElementById('resMsgSalvar'), 'Mensagem salva')) setTimeout(() => { resMsgModal.hidden = true; }, 500); });
document.getElementById('resMsgPadrao').addEventListener('click', async () => { if (!confirm('Voltar ao texto padrão?')) return; if (await resSalvarMensagem('', document.getElementById('resMsgSalvar'), 'Texto padrão restaurado')) document.getElementById('resMsgTexto').value = resDados.mensagem; });


// ---------- Escala dos Dentistas (planilha Google com as vagas de cada dentista, atualizada 12h/18h) ----------
const edEls = Object.fromEntries(['edGoogleAviso', 'edSemPlanilha', 'edComPlanilha', 'edCriar', 'edLink', 'edVincular', 'edAbrir', 'edAtivo', 'edAtivoLabel', 'edAtualizar', 'edUltima', 'edAvisos', 'edTrocar', 'edErro'].map((id) => [id, document.getElementById(id)]));
async function edChamar(url, corpo) {
  const res = await fetch(url, corpo === undefined ? { headers: anivHeaders(false) } : { method: 'POST', headers: anivHeaders(true), body: JSON.stringify(corpo) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erro || 'erro desconhecido');
  return data;
}
function edErro(msg) { edEls.edErro.textContent = msg || ''; edEls.edErro.hidden = !msg; }
function edDataHora(isoTxt) {
  if (!isoTxt) return '-';
  return new Date(isoTxt).toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
let edTrocando = false;
async function edCarregar() {
  edErro('');
  try {
    const s = await edChamar('/api/escala-dentistas/status');
    edEls.edGoogleAviso.hidden = !!s.googleConectado;
    edPainelMostrar(s);
    const tem = !!s.planilhaId && !edTrocando && !s.fonteId;
    edEls.edSemPlanilha.hidden = tem || !s.googleConectado || !!s.fonteId;
    edEls.edComPlanilha.hidden = !tem;
    if (s.planilhaUrl) edEls.edAbrir.href = s.planilhaUrl;
    edEls.edAtivo.checked = s.ativo !== false;
    edEls.edAtivoLabel.textContent = s.ativo !== false ? 'Atualização automática às 12h e 18h: ligada' : 'Atualização automática: desligada';
    const u = s.ultimaSync;
    edEls.edUltima.textContent = s.emAndamento ? 'Atualizando agora...' : !u ? 'Ainda não atualizou' : u.ok ? `${edDataHora(u.quando)} · ${u.dentistas} dentista(s), ${u.meses} mês(es)` : `${edDataHora(u.quando)} · falhou: ${u.erro}`;
    edEls.edAvisos.innerHTML = '';
    for (const a of (u && u.avisos) || []) { const li = document.createElement('li'); li.textContent = a; edEls.edAvisos.appendChild(li); }
  } catch (err) { edErro(`Não consegui carregar: ${err.message}`); }
}
let edPainelDados = null;
function edPainelMostrar(s) {
  const g = (id) => document.getElementById(id);
  g('edFonteBox').hidden = !!s.fonteId || (!s.googleConectado && !s.contaEscala);
  g('edContaConectar').textContent = s.contaEscala ? 'Trocar a conta Google da planilha de escala' : 'Conectar a conta Google da planilha de escala';
  g('edContaInfo').textContent = s.contaEscala ? 'Conta da planilha de escala: conectada.' : 'Use quando a planilha é de outro e-mail. A conexão da Agenda continua como está.';
  g('edPainelBox').hidden = !s.fonteId && !s.painel;
  if (s.fonteUrl) g('edFonteAbrir').href = s.fonteUrl;
  g('edFonteAbrir').hidden = !s.fonteUrl;
  g('edPainelAtualizar').hidden = !s.fonteId;
  edPainelDados = s.painel || null;
  const u = s.ultimaSync;
  g('edPainelQuando').textContent = u && !u.ok ? `Última tentativa falhou: ${u.erro}` : edPainelDados ? `Calculado em ${edDataHora(edPainelDados.quando)}` : 'Ainda não calculou';
  const sel = g('edMes');
  const meses = edPainelDados?.meses || [];
  const antes = sel.value;
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' }).slice(0, 7);
  sel.innerHTML = '';
  for (const m of meses) sel.add(new Option(m.nome, m.chave));
  sel.value = meses.some((m) => m.chave === antes) ? antes : (meses.find((m) => m.chave >= hoje) || meses[meses.length - 1])?.chave || '';
  sel.hidden = !meses.length;
  edPainelDesenhar();
}
function edPainelDesenhar() {
  const alvo = document.getElementById('edPainel');
  alvo.innerHTML = '';
  const m = (edPainelDados?.meses || []).find((x) => x.chave === document.getElementById('edMes').value);
  if (!m) return;
  const el = (tag, texto, pai, css) => { const e = document.createElement(tag); if (texto !== null) e.textContent = texto; if (css) e.style.cssText = css; pai.appendChild(e); return e; };
  const tabela = (titulo, cab, linhas) => {
    el('h4', titulo, alvo, 'margin:18px 0 6px');
    const wrap = el('div', null, alvo, 'overflow-x:auto');
    const t = el('table', null, wrap, 'width:100%;border-collapse:collapse;font-size:13px');
    const tr = el('tr', null, t);
    cab.forEach((c, i) => el('th', c, tr, `padding:5px;text-align:${i ? 'center' : 'left'};border-bottom:1px solid currentColor`));
    for (const l of linhas) { const r = el('tr', null, t); l.forEach((c, i) => el('td', String(c), r, `padding:5px;text-align:${i ? 'center' : 'left'};border-bottom:1px solid rgba(128,128,128,.25)`)); }
  };
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');
  const t = m.total;
  const cards = el('div', null, alvo, 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px');
  for (const [rotulo, valor] of [['Vagas livres no mês', t.livres], ['Vagas preenchidas', t.preenchidas], ['Total de vagas', t.vagas], ['Ocupação das vagas', pct(t.preenchidas, t.vagas)], ['Horas de cadeira cheias', t.cheias], ['Horas de cadeira ociosas', t.ociosas]]) {
    const c = el('div', null, cards, 'flex:1 1 120px;border:1px solid rgba(128,128,128,.35);border-radius:10px;padding:10px');
    el('div', String(valor), c, 'font-size:22px;font-weight:700');
    el('div', rotulo, c, 'font-size:12px;opacity:.75');
  }
  el('p', `${m.cadeiras} cadeiras · vaga = 1 hora (08h-12h e 14h-18h), segunda a sexta. Das ${t.ociosas} horas de cadeira ociosas, ${t.semDentista} são sem dentista na escala.`, alvo, 'font-size:12px;opacity:.75');
  const dd = (n) => String(n).padStart(2, '0');
  tabela('Por semana', ['Semana', 'Vagas livres', 'Preenchidas', 'Cadeiras cheias (h)', 'Cadeiras ociosas (h)'], m.semanas.map((s) => [`${dd(s.de)} a ${dd(s.ate)}`, s.livres, s.preenchidas, s.cheias, s.ociosas]));
  tabela('Por dentista no mês', ['Dentista', 'Vagas', 'Preenchidas', 'Livres', 'Ocupação'], m.dentistas.map((d) => [d.nome, d.vagas, d.preenchidas, d.livres, pct(d.preenchidas, d.vagas)]));
  tabela('Por dia', ['Dia', 'Dentistas', 'Vagas', 'Preenchidas', 'Livres', 'Cadeiras cheias (h)', 'Ociosas (h)'], m.dias.map((d) => [`${dd(d.dia)} ${d.sem}`, d.escalados, d.vagas, d.preenchidas, d.livres, d.cheias, d.ociosas]));
  el('h4', 'Cada dentista em cada dia (preenchidas/vagas)', alvo, 'margin:18px 0 6px');
  for (const d of m.dias) el('p', `${dd(d.dia)} ${d.sem}: ${d.dentistas.map((x) => `${x.nome} ${x.preenchidas}/${x.vagas}`).join(' · ') || 'ninguém escalado'}`, alvo, 'font-size:12px;margin:3px 0');
  if (m.foraDaEscala.length || m.avisos.length) {
    el('h4', 'Conferir: agenda e escala não batem', alvo, 'margin:18px 0 6px');
    for (const f of m.foraDaEscala) el('p', `${dd(f.dia)}: ${f.nome} tem ${f.agendamentos} agendamento(s) no Clinicorp sem estar na escala.`, alvo, 'font-size:12px;margin:3px 0');
    for (const a of m.avisos) el('p', a, alvo, 'font-size:12px;margin:3px 0');
  }
}
document.getElementById('edMes').addEventListener('change', edPainelDesenhar);
document.getElementById('edContaConectar').addEventListener('click', () => {
  window.location.href = `/api/agenda/google/conectar?para=escala&token=${encodeURIComponent(anivHeaders(false)['x-app-password'] || '')}`;
});
document.getElementById('edFonteSalvar').addEventListener('click', (e) => edAcao(e.currentTarget, 'Lendo a escala...', () => edChamar('/api/escala-dentistas/fonte', { url: document.getElementById('edFonteLink').value })));
document.getElementById('edPainelAtualizar').addEventListener('click', (e) => edAcao(e.currentTarget, 'Atualizando com o Clinicorp...', () => edChamar('/api/escala-dentistas/atualizar', {})));
async function edAcao(botao, texto, fn) {
  const antes = botao.textContent;
  botao.disabled = true; botao.textContent = texto; edErro('');
  let falha = '';
  try { await fn(); } catch (err) { falha = err.message; } finally { botao.disabled = false; botao.textContent = antes; }
  await edCarregar();
  if (falha) edErro(falha);
}
edEls.edCriar.addEventListener('click', () => edAcao(edEls.edCriar, 'Criando a planilha...', async () => {
  const r = await edChamar('/api/escala-dentistas/criar', {});
  edTrocando = false;
  if (r.planilhaUrl) window.open(r.planilhaUrl, '_blank', 'noopener');
}));
edEls.edVincular.addEventListener('click', () => edAcao(edEls.edVincular, 'Preparando a planilha...', async () => {
  await edChamar('/api/escala-dentistas/vincular', { url: edEls.edLink.value });
  edTrocando = false;
}));
edEls.edAtualizar.addEventListener('click', () => edAcao(edEls.edAtualizar, 'Atualizando com o Clinicorp...', () => edChamar('/api/escala-dentistas/atualizar', {})));
edEls.edAtivo.addEventListener('change', () => edAcao(edEls.edAtualizar, edEls.edAtualizar.textContent, () => edChamar('/api/escala-dentistas/ativo', { ativo: edEls.edAtivo.checked })));
edEls.edTrocar.addEventListener('click', () => { edTrocando = true; edCarregar(); });
