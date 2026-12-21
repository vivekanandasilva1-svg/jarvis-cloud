import { alinharTextoComAudio } from './audioAlign.js';
import { registrarUsoGemini } from './saldoVideos.js';

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODELO_TTS = 'gemini-2.5-flash-preview-tts';
const MODELO_TRANSCRICAO = 'gemini-flash-latest';
// unico ponto do app que gera imagem por IA de verdade (foto/arte, nao grafico) - tem custo
// real por chamada, ao contrario do resto (PDF/Word/Excel/grafico sao so bibliotecas locais)
const MODELO_IMAGEM = 'gemini-2.5-flash-image';
// "Leda" e descrita pela propria Google como uma voz jovem ("Youthful") - a mais proxima do
// que foi pedido (jovem, humana, natural) entre as vozes prontas do Gemini.
const VOZ = 'Leda';

function chaveApi() {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) throw new Error('GEMINI_API_KEY nao configurado');
  return chave;
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// sem limite de tempo por tentativa, uma unica chamada travada (comum quando o Gemini esta
// respondendo devagar, nao so quando devolve erro) podia prender o pedido inteiro por dezenas
// de segundos - e com retry em cima disso, MULTIPLICAVA essa espera por tentativa. No modo
// conversa isso e o pior caso possivel: parece que "nao funciona" quando na verdade so esta
// preso esperando. Cortando cada tentativa individualmente, o total fica previsivel.
async function fetchComLimite(chamarFetch, timeoutMs) {
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), timeoutMs);
  try {
    return await chamarFetch(controlador.signal);
  } finally {
    clearTimeout(timer);
  }
}

// o Gemini (principalmente no tier gratis) devolve 503 "high demand" com frequencia mesmo
// em uso normal - isso e transitorio e quase sempre passa numa segunda tentativa. Sem retry,
// qualquer pico momentaneo derrubava a transcricao/voz inteira (o usuario via "nao consegui
// transcrever o audio" ou ficava sem ouvir a Lumia) mesmo quando o problema durava so 1-2s.
// 429 NAO entra no retry: quando e cota diaria estourada (o caso mais comum no tier gratis),
// as tentativas vao falhar do mesmo jeito e so gastam tempo/mais chamadas a toa - so vale
// retry pra estouro momentaneo de taxa, que o proprio 503 ja cobre na pratica.
async function comRetry(chamarFetch, { tentativas = 3, timeoutMs = 20000 } = {}) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i++) {
    let res;
    try {
      res = await fetchComLimite(chamarFetch, timeoutMs);
    } catch (err) {
      // AbortError (timeout) ou falha de rede - trata como transitorio, mesma logica do 503
      if (i === tentativas - 1) throw new Error(`Gemini demorou demais pra responder (mais de ${timeoutMs / 1000}s)`);
      await esperar(400 * (i + 1));
      continue;
    }
    if (res.ok || res.status !== 503 || i === tentativas - 1) return res;
    ultimoErro = res;
    await esperar(400 * (i + 1));
  }
  return ultimoErro;
}

// transforma o erro cru da API do Gemini numa mensagem que diz a causa de verdade - "cota
// esgotada" (429, precisa esperar o reset diario ou ativar faturamento) e bem diferente de
// "sobrecarregado" (503, tenta de novo em instantes), e o usuario precisa saber qual e qual
// pra nao ficar achando que e um bug quando na verdade e limite de uso da API gratuita.
async function erroGemini(res, contexto) {
  const errText = await res.text().catch(() => '');
  if (res.status === 429) {
    return new Error(`${contexto}: cota da API do Gemini esgotada (429) - espera o reset diario ou ativa faturamento em aistudio.google.com`);
  }
  if (res.status === 503) {
    return new Error(`${contexto}: Gemini sobrecarregado no momento (503) - tenta de novo em alguns segundos`);
  }
  return new Error(`${contexto} ${res.status}: ${errText.slice(0, 300)}`);
}

// monta um cabecalho WAV na frente do audio PCM cru que o Gemini devolve - o <audio> do
// navegador nao toca PCM sem container, precisa de um arquivo de verdade (mesmo que simples)
function pcmParaWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

export async function synthesizeSpeechWithTimestamps(text) {
  const res = await comRetry((signal) => fetch(`${API_URL}/${MODELO_TTS}:generateContent?key=${chaveApi()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Fale de forma natural, calma e humana, com voz jovem: ${text}` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ } } },
      },
    }),
  }), { tentativas: 3, timeoutMs: 20000 });

  if (!res.ok) throw await erroGemini(res, 'Gemini TTS erro');

  const data = await res.json();
  registrarUsoGemini(MODELO_TTS, data.usageMetadata, { modulo: 'voz' });
  const part = data.candidates?.[0]?.content?.parts?.[0];
  const base64Pcm = part?.inlineData?.data;
  if (!base64Pcm) throw new Error('Gemini TTS nao devolveu audio');

  const pcmBuffer = Buffer.from(base64Pcm, 'base64');
  const wavBuffer = pcmParaWav(pcmBuffer);
  const audioBase64 = wavBuffer.toString('base64');

  const sampleRate = 24000;
  const alignment = alinharTextoComAudio(text, pcmBuffer, sampleRate);

  return { audioBase64, alignment };
}

// transcreve audio (fala -> texto) mandando o arquivo direto pro Gemini com um pedido de
// transcricao - funciona com qualquer formato de audio comum (webm, ogg, mp3, wav etc).
// timeout mais curto e so 1 retry (nao 3): isso e o passo do modo conversa que o usuario
// literalmente fica esperando em tempo real - preferimos falhar rapido e deixar ouvir de novo
// a "acertar" depois de meio minuto de espera acumulada em tentativas.
export async function transcribeAudio(buffer, mimeType = 'audio/webm') {
  const res = await comRetry((signal) => fetch(`${API_URL}/${MODELO_TRANSCRICAO}:generateContent?key=${chaveApi()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: 'Transcreva exatamente o que e falado neste audio, em portugues, sem comentarios nem formatacao extra - so o texto transcrito.' },
          { inlineData: { mimeType, data: buffer.toString('base64') } },
        ],
      }],
    }),
  }), { tentativas: 2, timeoutMs: 10000 });

  if (!res.ok) throw await erroGemini(res, 'Gemini erro');

  const data = await res.json();
  registrarUsoGemini(MODELO_TRANSCRICAO, data.usageMetadata, { modulo: 'transcricao' });
  const texto = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return texto.trim();
}

// gera uma imagem de verdade (foto/arte/ilustracao) a partir de uma descricao em texto - ao
// contrario do resto da geracao de arquivos (PDF/Word/Excel/grafico, que sao so bibliotecas
// locais sem custo nenhum), isso aqui chama a API do Gemini de verdade e tem custo por uso.
export async function generateImageGemini(description) {
  const res = await comRetry((signal) => fetch(`${API_URL}/${MODELO_IMAGEM}:generateContent?key=${chaveApi()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      contents: [{ parts: [{ text: description }] }],
    }),
  }), { tentativas: 2, timeoutMs: 30000 });

  if (!res.ok) throw await erroGemini(res, 'Gemini geracao de imagem erro');

  const data = await res.json();
  registrarUsoGemini(MODELO_IMAGEM, data.usageMetadata, { modulo: 'imagem' });
  const parts = data.candidates?.[0]?.content?.parts || [];
  const imagem = parts.find((p) => p.inlineData?.data);
  if (!imagem) throw new Error('Gemini nao devolveu nenhuma imagem');

  return {
    buffer: Buffer.from(imagem.inlineData.data, 'base64'),
    mediaType: imagem.inlineData.mimeType || 'image/png',
  };
}

// Yumi (Oca Digital Lumia): imagem em ALTA resolucao (ate 4K), com imagens de referencia opcionais. Tenta o modelo "pro" de imagem (unico que
// entrega 4K de verdade) e, se ele nao estiver disponivel nesta chave, cai para o modelo comum (1024 px - o Oca marca como "ampliada").
// Tem custo por chamada (4K custa bem mais que 1K). Devolve o modelo usado para o chamador saber o que recebeu.
const MODELOS_IMAGEM_ALTA = () => [process.env.GEMINI_MODELO_IMAGEM_4K || 'gemini-3-pro-image', 'gemini-3-pro-image-preview'];
export async function gerarImagemAlta({ prompt, proporcao = '1:1', tamanho = '4K', referencias = [] }) {
  const partes = [{ text: prompt }, ...referencias.map((r) => ({ inlineData: { mimeType: r.mimetype, data: r.base64 } }))];
  let ultimoErro;
  for (const modelo of [...MODELOS_IMAGEM_ALTA(), MODELO_IMAGEM]) {
    const alta = modelo !== MODELO_IMAGEM;
    const res = await comRetry((signal) => fetch(`${API_URL}/${modelo}:generateContent?key=${chaveApi()}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ contents: [{ parts: partes }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: alta ? { aspectRatio: proporcao, imageSize: tamanho } : { aspectRatio: proporcao } } }),
    }), { tentativas: 1, timeoutMs: 100000 });
    if (!res.ok) { ultimoErro = await erroGemini(res, 'Gemini imagem (Yumi)'); if (alta && [400, 404, 429].includes(res.status)) continue; throw ultimoErro; } // modelo 4K indisponivel (ou sem cota/faturamento nesta chave): tenta o proximo; so o comum e definitivo
    const data = await res.json();
    registrarUsoGemini(modelo, data.usageMetadata, { modulo: 'imagem-yumi' });
    const img = (data.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
    if (!img) { ultimoErro = new Error('Gemini nao devolveu nenhuma imagem'); continue; }
    return { base64: img.inlineData.data, mimetype: img.inlineData.mimeType || 'image/png', modelo };
  }
  throw ultimoErro || new Error('Gemini nao devolveu nenhuma imagem');
}
