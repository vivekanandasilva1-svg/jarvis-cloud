// cliente do Evolution API (WhatsApp via Baileys) - ja roda na mesma VPS pra outras automacoes
// (clinica/n8n). Suporta multiplas instancias (numeros) - qual delas esta "ativa" pra Lumia usar
// no dia a dia fica guardado em whatsappInstances.js, trocavel pela aba WhatsApp do app.
import { obterConfig } from './whatsappInstances.js';
import { resolverTenantPorInstancia, estaAtivo } from './tenants.js';

const WEBHOOK_URL = 'https://lumia-marketing.com/api/whatsapp-evolution/webhook';

function baseUrl() {
  const url = process.env.EVOLUTION_API_URL;
  if (!url) throw new Error('EVOLUTION_API_URL nao configurado');
  return url.replace(/\/$/, '');
}

function apiKey() {
  const key = process.env.EVOLUTION_API_KEY;
  if (!key) throw new Error('EVOLUTION_API_KEY nao configurado');
  return key;
}

async function chamar(method, path, body) {
  // sem timeout, uma chamada travada no Evolution API (rede instavel, instancia com problema
  // etc) deixava o fetch pendurado pra sempre - e como varias operacoes (mandar mensagem,
  // consultar midia) acontecem no meio do processamento de uma mensagem do auto-atendimento,
  // isso "travava" a conversa inteira sem o contato nunca receber resposta nem erro nenhum
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  let res;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', apikey: apiKey() },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new Error(`Evolution API demorou demais pra responder (mais de 25s) em ${path}`);
    throw err;
  } finally {
    clearTimeout(timeout);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // as vezes a mensagem de erro vem como array/objeto (varia por endpoint) em vez de string -
    // sem isso, "new Error(objeto)" virava a mensagem inutil "[object Object]" nos logs
    const bruto = data?.message ?? data?.response?.message;
    // cada item do array pode ser string OU objeto (varia por endpoint/tipo de erro) - sem o
    // JSON.stringify por item, um array de objetos virava "[object Object]" no join (Array.join
    // chama toString() em cada item, que pra objeto plano nao serializa nada util)
    const mensagem = Array.isArray(bruto)
      ? bruto.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join('; ')
      : typeof bruto === 'string' ? bruto : JSON.stringify(bruto);
    throw new Error(mensagem && mensagem !== '{}' ? mensagem : `Evolution API erro ${res.status}`);
  }
  return data;
}

// Trava central: NADA sai pelo WhatsApp de uma instancia cujo cliente foi desativado (lembretes, retornos,
// follow up, relatorios, auto atendimento... todos passam por aqui). Cache curto instancia -> cliente.
const donoDaInstancia = new Map();
async function exigirContaAtiva(instancia) {
  let c = donoDaInstancia.get(instancia);
  if (!c || c.ate < Date.now()) {
    c = { tenantId: await resolverTenantPorInstancia(instancia).catch(() => null), ate: Date.now() + 30000 };
    donoDaInstancia.set(instancia, c);
  }
  if (c.tenantId && !(await estaAtivo(c.tenantId))) {
    const err = new Error('conta desativada - envio de WhatsApp bloqueado');
    err.codigo = 'CONTA_INATIVA';
    throw err;
  }
}

// ---------- gestao de instancias (varios numeros possiveis) ----------

export async function listarInstancias() {
  const data = await chamar('GET', '/instance/fetchInstances');
  return (Array.isArray(data) ? data : []).map((i) => ({
    nome: i.name,
    numero: i.number || i.ownerJid?.split('@')[0] || null,
    status: i.connectionStatus,
  }));
}

// soEnvio: numero que so manda (ex.: Financeiro Digital). Sem webhook, as conversas dele nao entram no CRM nem acionam a IA
export async function criarInstancia(nome, { soEnvio = false } = {}) {
  if (soEnvio) return chamar('POST', '/instance/create', { instanceName: nome, integration: 'WHATSAPP-BAILEYS', qrcode: true, groupsIgnore: true, syncFullHistory: false });
  return chamar('POST', '/instance/create', {
    instanceName: nome,
    integration: 'WHATSAPP-BAILEYS',
    qrcode: true,
    webhook: { url: WEBHOOK_URL, byEvents: false, base64: false, events: ['MESSAGES_UPSERT', 'MESSAGES_UPDATE', 'CALL'] },
  });
}

export async function obterQrCode(nome) {
  return chamar('GET', `/instance/connect/${encodeURIComponent(nome)}`);
}

export async function statusConexaoInstancia(nome) {
  return chamar('GET', `/instance/connectionState/${nome}`);
}

// historico que o WhatsApp mandou no pareamento (a Evolution guarda) - so leitura, usado pra importar conversas pro CRM
export async function listarChats(instancia) {
  return chamar('POST', `/chat/findChats/${encodeURIComponent(instancia)}`, {});
}

// as mensagens MAIS RECENTES de uma conversa (ordem: da mais nova pra mais antiga)
export async function mensagensDoChat(instancia, remoteJid, limite = 50) {
  const d = await chamar('POST', `/chat/findMessages/${encodeURIComponent(instancia)}`, { where: { key: { remoteJid } }, page: 1, offset: limite });
  return d?.messages?.records || [];
}

// desconecta a sessao do WhatsApp sem apagar a instancia - deixa ela pronta pra gerar um QR
// novo (reconectar o mesmo numero, ou usar um numero diferente no mesmo "slot")
export async function desconectarInstancia(nome) {
  return chamar('DELETE', `/instance/logout/${nome}`);
}

// numero no formato so-digitos com DDI (ex: 5582991184771) - a propria API aceita nesse
// formato e resolve pro jid do WhatsApp internamente
// o WhatsApp respondeu {"exists":false}: o telefone nao tem conta no WhatsApp - tentar de novo nunca vai funcionar
export const ehNumeroSemWhatsapp = (err) => /"exists"\s*:\s*false/.test(String(err?.message || err || ''));

export async function enviarMensagemTextoPor(instancia, numero, texto) {
  await exigirContaAtiva(instancia);
  return chamar('POST', `/message/sendText/${instancia}`, {
    number: numero,
    text: texto,
  });
}

// mediatype: 'image' | 'video' | 'document'. media: base64 puro (sem "data:...;base64,")
export async function enviarMidia(instancia, numero, { mediatype, mimetype, media, fileName, caption }) {
  await exigirContaAtiva(instancia);
  return chamar('POST', `/message/sendMedia/${instancia}`, {
    number: numero,
    mediatype,
    mimetype,
    media,
    fileName,
    caption,
  });
}

// audio como nota de voz (PTT) - o proprio Evolution API converte o formato recebido (ex: WAV
// do Kokoro) pro ogg/opus que o WhatsApp espera, via ffmpeg internamente
export async function enviarAudio(instancia, numero, mediaBase64) {
  await exigirContaAtiva(instancia);
  return chamar('POST', `/message/sendWhatsAppAudio/${instancia}`, {
    number: numero,
    audio: mediaBase64,
  });
}

// baixa o conteudo (base64) de uma midia recebida numa mensagem - usado pra "ver"/"ouvir" o
// que um contato mandou (imagem, audio, video)
export async function baixarMidiaMensagem(instancia, mensagemBruta) {
  return chamar('POST', `/chat/getBase64FromMediaMessage/${instancia}`, {
    message: { key: mensagemBruta.key, message: mensagemBruta.message },
  });
}

// mostra "digitando..." ou "gravando audio..." pro contato enquanto a resposta e preparada -
// puramente cosmetico (nunca deve derrubar o fluxo se falhar, so um "melhor esforco").
// delayMs maior que o intervalo do heartbeat que renova essa chamada (ver server.js) - sem
// essa folga, o indicador podia sumir por uma fracao de segundo entre uma renovacao e outra.
export async function enviarPresenca(instancia, numero, presence, delayMs = 6000) {
  await exigirContaAtiva(instancia);
  return chamar('POST', `/chat/sendPresence/${instancia}`, {
    number: numero,
    delay: delayMs,
    presence, // 'composing' | 'recording' | 'paused' | 'available'
  });
}

// ---------- grupos de WhatsApp (so leitura da lista; o envio para grupo usa o mesmo sendText com o id @g.us) ----------
// Lista os grupos em que o numero da instancia ESTA. Sem participantes (leve e sem expor telefone de ninguem).
export async function listarGrupos(instancia) {
  await exigirContaAtiva(instancia);
  const g = await chamar('GET', `/group/fetchAllGroups/${instancia}?getParticipants=false`);
  return (Array.isArray(g) ? g : [])
    .filter((x) => typeof x?.id === 'string' && x.id.endsWith('@g.us'))
    .map((x) => ({ id: x.id, nome: String(x.subject || '').slice(0, 100), participantes: Number(x.size ?? x.participants?.length ?? 0) || 0 }));
}

// ---------- operacoes na instancia ATIVA (a que a Lumia usa no dia a dia) ----------

export async function listarGruposDoTenant(tenantId) {
  const { instanciaAtiva } = await obterConfig(tenantId);
  return listarGrupos(instanciaAtiva);
}

export async function enviarMensagemTexto(tenantId, numero, texto) {
  const { instanciaAtiva } = await obterConfig(tenantId);
  return enviarMensagemTextoPor(instanciaAtiva, numero, texto);
}

// arquivo para um numero ou grupo: audio vai como mensagem de voz (sem legenda); PDF/imagem/video como midia, com a legenda. `base64` puro.
export async function enviarAnexoPor(instancia, numero, { tipo, mimetype, nome, legenda, base64 }) {
  if (tipo === 'audio') return enviarAudio(instancia, numero, base64);
  return enviarMidia(instancia, numero, { mediatype: tipo, mimetype, media: base64, fileName: nome, caption: legenda || undefined });
}
export async function enviarAnexoDoTenant(tenantId, numero, anexo) {
  const { instanciaAtiva } = await obterConfig(tenantId);
  return enviarAnexoPor(instanciaAtiva, numero, anexo);
}

// liga o evento CALL (ligacoes) no webhook de uma instancia JA existente, mantendo a url e os outros
// eventos - so mexe no webhook (NUNCA em /settings: isso ja derrubou uma sessao de WhatsApp)
export async function habilitarEventoChamada(instancia) {
  const atual = await chamar('GET', `/webhook/find/${instancia}`);
  const eventos = Array.isArray(atual?.events) ? atual.events : ['MESSAGES_UPSERT'];
  // CALL = ligacoes; MESSAGES_UPDATE = status de entrega/leitura (usado pelo relatorio dos Disparos)
  const faltam = ['CALL', 'MESSAGES_UPDATE'].filter((x) => !eventos.includes(x));
  if (!faltam.length) return { jaTinha: true };
  await chamar('POST', `/webhook/set/${instancia}`, {
    webhook: { enabled: true, url: atual?.url || WEBHOOK_URL, webhookByEvents: false, webhookBase64: false, events: [...eventos, ...faltam] },
  });
  return { jaTinha: false };
}
