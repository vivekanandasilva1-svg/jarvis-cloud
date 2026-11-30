// Lembretes da consulta agendada (dentro da aba "Follow Up Inteligente"): depois que a IA agenda um lead
// (Clinicorp direto, pre-agendamento ou agenda interna), este motor acompanha o paciente ATE o dia da
// consulta, contando de TRAS PRA FRENTE a partir da data/hora marcada (o Follow Up Inteligente comum conta
// a partir da entrada na etapa, o que nao serve pra isso):
//   - na hora de agendar: confirmacao com data, hora e nome da doutora
//   - 4 dias antes: depoimento / antes e depois (anexos configurados pela clinica)
//   - 3 dias antes: historia de transformacao (versao feminina ou masculina conforme o paciente)
//   - 2 dias antes: lembrete caloroso com ajuda para duvidas e caminho
//   - 1 dia antes: pedido caloroso de confirmacao de presenca
//   - no dia: lembrete + audio da doutora (gravado POR ELA e anexado pela clinica) + endereco/localizacao;
//     marcada para o MESMO dia, sai logo depois da confirmacao
//   - nos outros dias (consulta marcada para mais de 4 dias): mensagem leve diaria (a IA varia o texto), se ligada
// Os marcos sao por DIA DO CALENDARIO (saem na hora configurada) e cada profissional pode ter texto e anexos proprios
// (lc_profissionais + lc_arquivos.profissional_chave): vale o do profissional do agendamento, senao o padrao da clinica.
// Para sozinho se a consulta for cancelada/remarcada. Tudo isolado por tenant; textos e anexos editaveis na tela.
import { anthropic } from './anthropicClient.js';
import { pool } from './db.js';
import * as evolutionApi from './evolutionApi.js';
import * as crm from './crm.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';

const MODEL = 'claude-sonnet-5';
const FUSO = 'America/Maceio'; // UTC-3 fixo (sem horario de verao)
const H = 60 * 60 * 1000;

export const MARCOS_COM_ANEXO = ['conf', 'd4', 'd3', 'd2', 'd1', 'dia'];
// textos que cada profissional pode personalizar (o que ficar vazio usa o texto padrao da clinica)
export const TEXTOS_POR_PROFISSIONAL = ['conf', 'd4', 'd3f', 'd3m', 'd2', 'd1', 'dia'];
const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const TEXTOS_PADRAO = {
  conf: 'Tudo certo, [NOME]! Sua Consulta de Avaliação Estratégica está confirmada 😊\n\n📅 [DATA]\n🕐 [HORA]\n👩‍⚕️ Com [MEDICA]\n\n[MEDICA] já está te esperando. Qualquer dúvida, é só me chamar aqui.',
  d4: '[NOME], separei um depoimento de uma paciente da [CLINICA] para você conhecer um pouquinho do que fazemos aqui. Cada caso é único, mas é bonito ver o primeiro passo virando sorriso. 💛',
  d3f: '[NOME], quero te contar uma história que se repete muito por aqui.\n\nMuitas pacientes chegam até nós escondendo o sorriso, evitando fotos e deixando de comer o que gostam. Algumas dizem que perderam a vontade de sair com as amigas.\n\nDepois do cuidado certo, o que mais ouvimos é: "Eu voltei a comer de tudo e a sorrir sem pensar duas vezes". É uma mudança de vida de verdade.\n\nO primeiro passo é o que você já deu. Estamos muito felizes por você.',
  d3m: '[NOME], quero te contar uma história que se repete muito por aqui.\n\nMuitos pacientes chegam até nós evitando comer o que gostam e com receio de sorrir. Alguns deixavam de ir a eventos e de conversar de perto por vergonha.\n\nDepois do cuidado certo, o que mais ouvimos é: "Eu voltei a comer de tudo e a sorrir sem pensar duas vezes". É uma mudança de vida de verdade.\n\nO primeiro passo é o que você já deu. Estamos muito felizes por você.',
  d2: 'Olá, [NOME]! Faltam só 2 dias para a sua avaliação com [MEDICA]: [DATA], às [HORA]. Se ficou alguma dúvida, ou se quiser ajuda para chegar até a clínica, é só me chamar por aqui. 💛',
  diaria: 'Mensagem curta, calorosa e diferente das anteriores, lembrando a data e a hora da avaliação com [MEDICA]. Sem pressão e sem falar de preço.',
  d1: 'Olá, [NOME]! Sua consulta é amanhã, [DATA], às [HORA], com [MEDICA]. Estamos muito animados para te receber.\n\nPosso confirmar a sua presença? Se precisar mudar o horário, me avise com carinho que eu ajudo a encontrar outro. 💛',
  dia: 'Olá, [NOME]! Hoje é o grande dia: sua avaliação é às [HORA]. [MEDICA] já está te esperando e muito feliz por você ter dado esse primeiro passo. 🦷✨',
};
const CONFIG_PADRAO = {
  ativo: false, clinica: '', medica: '', endereco: '', pontoReferencia: '', linkMapa: '',
  horaInicio: '08:00', horaFim: '20:00', horaDia: '08:00', horaDiaria: '10:00', diariaAtiva: true,
  textos: TEXTOS_PADRAO,
};

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lc_config (
      tenant_id INT PRIMARY KEY REFERENCES tenants(id),
      ativo BOOLEAN NOT NULL DEFAULT false,
      clinica TEXT, medica TEXT, endereco TEXT, ponto_referencia TEXT, link_mapa TEXT,
      hora_inicio TEXT NOT NULL DEFAULT '08:00', hora_fim TEXT NOT NULL DEFAULT '20:00',
      hora_dia TEXT NOT NULL DEFAULT '08:00', hora_diaria TEXT NOT NULL DEFAULT '10:00',
      diaria_ativa BOOLEAN NOT NULL DEFAULT true,
      textos JSONB NOT NULL DEFAULT '{}'::jsonb,
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lc_arquivos (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      marco TEXT NOT NULL,
      nome_arquivo TEXT NOT NULL,
      media_type TEXT NOT NULL,
      conteudo BYTEA NOT NULL,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS lc_arquivos_idx ON lc_arquivos (tenant_id, marco);`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lc_consultas (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      numero TEXT NOT NULL,
      instancia TEXT NOT NULL,
      nome TEXT,
      medico TEXT,
      inicio TIMESTAMPTZ NOT NULL,
      fim TIMESTAMPTZ,
      origem TEXT,
      genero TEXT,
      status TEXT NOT NULL DEFAULT 'ativa',
      enviados JSONB NOT NULL DEFAULT '{}'::jsonb,
      ultima_em TIMESTAMPTZ,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS lc_consultas_idx ON lc_consultas (tenant_id, status, inicio);`);
  // confirmacao/lembretes por profissional: textos proprios + anexos proprios (lc_arquivos.profissional_chave)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lc_profissionais (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      chave TEXT NOT NULL,
      nome TEXT NOT NULL,
      textos JSONB NOT NULL DEFAULT '{}'::jsonb,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (tenant_id, chave)
    );
  `);
  await pool.query(`ALTER TABLE lc_arquivos ADD COLUMN IF NOT EXISTS profissional_chave TEXT;`);
  await migrarMarcosPorDia();
}

// 96h/72h/24h viraram 4/3/1 dia(s) antes (dia do calendario): renomeia textos, anexos e o que ja foi enviado,
// pra ninguem receber de novo uma mensagem que ja recebeu. Idempotente.
export async function migrarMarcosPorDia() {
  await pool.query(`UPDATE lc_config SET textos = (textos - 'd96' - 'd72f' - 'd72m' - 'd24')
      || jsonb_strip_nulls(jsonb_build_object('d4', textos->'d96', 'd3f', textos->'d72f', 'd3m', textos->'d72m', 'd1', textos->'d24'))
    WHERE textos ?| array['d96','d72f','d72m','d24']`);
  await pool.query(`UPDATE lc_arquivos SET marco = CASE marco WHEN 'd96' THEN 'd4' WHEN 'd72' THEN 'd3' WHEN 'd24' THEN 'd1' ELSE marco END WHERE marco IN ('d96','d72','d24')`);
  await pool.query(`UPDATE lc_consultas SET enviados = (enviados - 'd96' - 'd72' - 'd24')
      || jsonb_strip_nulls(jsonb_build_object('d4', enviados->'d96', 'd3', enviados->'d72', 'd1', enviados->'d24'))
    WHERE enviados ?| array['d96','d72','d24']`);
}
const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabelas dos lembretes da consulta:', err.message));

// ---------------------------------------------------------------- configuracao

function lerConfig(r) {
  if (!r) return { ...CONFIG_PADRAO, textos: { ...TEXTOS_PADRAO } };
  return {
    ativo: !!r.ativo, clinica: r.clinica || '', medica: r.medica || '', endereco: r.endereco || '', pontoReferencia: r.ponto_referencia || '', linkMapa: r.link_mapa || '',
    horaInicio: r.hora_inicio, horaFim: r.hora_fim, horaDia: r.hora_dia, horaDiaria: r.hora_diaria, diariaAtiva: r.diaria_ativa !== false,
    textos: { ...TEXTOS_PADRAO, ...(r.textos || {}) },
  };
}

export async function obterConfig(tenantId) {
  if (!pool) return lerConfig(null);
  await tabelasProntas;
  const { rows } = await pool.query('SELECT * FROM lc_config WHERE tenant_id = $1', [tenantId]);
  return lerConfig(rows[0]);
}

export async function salvarConfig(tenantId, d) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const horas = { horaInicio: d.horaInicio || '08:00', horaFim: d.horaFim || '20:00', horaDia: d.horaDia || '08:00', horaDiaria: d.horaDiaria || '10:00' };
  for (const v of Object.values(horas)) if (!HORA_RE.test(v)) throw new Error('Horario invalido (use o formato HH:MM).');
  if (horas.horaInicio >= horas.horaFim) throw new Error('O horario de inicio precisa ser antes do horario de fim.');
  const cortar = (t, n) => String(t || '').trim().slice(0, n);
  const textos = {};
  for (const k of Object.keys(TEXTOS_PADRAO)) textos[k] = cortar(d.textos?.[k] ?? TEXTOS_PADRAO[k], 3000) || TEXTOS_PADRAO[k];
  await pool.query(
    `INSERT INTO lc_config (tenant_id, ativo, clinica, medica, endereco, ponto_referencia, link_mapa, hora_inicio, hora_fim, hora_dia, hora_diaria, diaria_ativa, textos, atualizado_em)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,now())
     ON CONFLICT (tenant_id) DO UPDATE SET ativo=$2, clinica=$3, medica=$4, endereco=$5, ponto_referencia=$6, link_mapa=$7, hora_inicio=$8, hora_fim=$9, hora_dia=$10, hora_diaria=$11, diaria_ativa=$12, textos=$13, atualizado_em=now()`,
    [tenantId, !!d.ativo, cortar(d.clinica, 120), cortar(d.medica, 120), cortar(d.endereco, 300), cortar(d.pontoReferencia, 200), cortar(d.linkMapa, 300),
      horas.horaInicio, horas.horaFim, horas.horaDia, horas.horaDiaria, d.diariaAtiva !== false, JSON.stringify(textos)],
  );
}

// ---------------------------------------------------------------- anexos por momento

const MAX_ARQUIVO_BYTES = 12 * 1024 * 1024;
const MAX_ARQUIVOS_POR_MARCO = 6;
const TIPOS_ARQUIVO = [/^image\//, /^audio\//, /^video\//, /^application\/pdf$/];

export async function listarArquivos(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query('SELECT id, marco, profissional_chave, nome_arquivo, media_type, octet_length(conteudo) AS tamanho FROM lc_arquivos WHERE tenant_id = $1 ORDER BY id', [tenantId]);
  return rows.map((r) => ({ id: r.id, marco: r.marco, profissional: r.profissional_chave || null, nome: r.nome_arquivo, tipo: r.media_type, tamanho: Number(r.tamanho) }));
}

export async function salvarArquivo(tenantId, marco, nomeArquivo, buffer, mediaType, profissionalChave = null) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  if (!MARCOS_COM_ANEXO.includes(marco)) throw new Error('Momento invalido.');
  if (!TIPOS_ARQUIVO.some((re) => re.test(String(mediaType)))) throw new Error('Tipo de arquivo nao aceito - use audio, imagem, PDF ou video curto.');
  if (!buffer?.length) throw new Error('Arquivo vazio.');
  if (buffer.length > MAX_ARQUIVO_BYTES) throw new Error('Arquivo grande demais - o maximo e 12 MB.');
  const chave = profissionalChave ? String(profissionalChave) : null;
  if (chave) {
    const { rows: ok } = await pool.query('SELECT 1 FROM lc_profissionais WHERE tenant_id = $1 AND chave = $2', [tenantId, chave]);
    if (!ok.length) throw new Error('Profissional nao encontrado - salve o profissional antes de anexar.');
  }
  const { rows: [{ n }] } = await pool.query('SELECT count(*)::int AS n FROM lc_arquivos WHERE tenant_id = $1 AND marco = $2 AND profissional_chave IS NOT DISTINCT FROM $3', [tenantId, marco, chave]);
  if (n >= MAX_ARQUIVOS_POR_MARCO) throw new Error(`No maximo ${MAX_ARQUIVOS_POR_MARCO} anexos por momento.`);
  const nome = String(nomeArquivo).slice(0, 200);
  const { rows } = await pool.query('INSERT INTO lc_arquivos (tenant_id, marco, profissional_chave, nome_arquivo, media_type, conteudo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', [tenantId, marco, chave, nome, mediaType, buffer]);
  return { id: rows[0].id, marco, profissional: chave, nome, tipo: mediaType, tamanho: buffer.length };
}

// ---------------------------------------------------------------- profissionais (confirmacao e lembretes proprios)

// "Dra. Luanny Calheiros" e "luanny" caem na mesma chave "luanny calheiros"/"luanny" (sem acento, sem titulo)
export const chaveProfissional = (nome) => String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^dr\.?a?\.?\s+/, '').replace(/\s+/g, ' ').trim();

export async function listarProfissionais(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query('SELECT chave, nome, textos FROM lc_profissionais WHERE tenant_id = $1 ORDER BY nome', [tenantId]);
  return rows.map((r) => ({ chave: r.chave, nome: r.nome, textos: r.textos || {} }));
}

export async function salvarProfissional(tenantId, { nome, textos }) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const n = String(nome || '').trim().slice(0, 120);
  const chave = chaveProfissional(n);
  if (!chave) throw new Error('Informe o nome do profissional.');
  const limpos = {};
  for (const k of TEXTOS_POR_PROFISSIONAL) {
    const t = String(textos?.[k] ?? '').trim().slice(0, 3000);
    if (t) limpos[k] = t; // vazio = usa o texto padrao da clinica
  }
  await pool.query(
    `INSERT INTO lc_profissionais (tenant_id, chave, nome, textos) VALUES ($1,$2,$3,$4)
     ON CONFLICT (tenant_id, chave) DO UPDATE SET nome = $3, textos = $4`,
    [tenantId, chave, n, JSON.stringify(limpos)],
  );
  return { chave, nome: n, textos: limpos };
}

export async function apagarProfissional(tenantId, chave) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('DELETE FROM lc_arquivos WHERE tenant_id = $1 AND profissional_chave = $2', [tenantId, String(chave)]);
  await pool.query('DELETE FROM lc_profissionais WHERE tenant_id = $1 AND chave = $2', [tenantId, String(chave)]);
}

// o profissional do agendamento (guardado em lc_consultas.medico, vem do proprio agendamento) -> perfil configurado, se houver
export async function perfilDoProfissional(tenantId, medico) {
  const k = chaveProfissional(medico);
  if (!k) return null;
  const { rows } = await pool.query('SELECT chave, nome, textos FROM lc_profissionais WHERE tenant_id = $1', [tenantId]);
  const achados = rows.filter((p) => p.chave && (k.includes(p.chave) || p.chave.includes(k))).sort((a, b) => b.chave.length - a.chave.length);
  return achados[0] ? { chave: achados[0].chave, nome: achados[0].nome, textos: achados[0].textos || {} } : null;
}

export async function apagarArquivo(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('DELETE FROM lc_arquivos WHERE id = $1 AND tenant_id = $2', [Number(id), tenantId]);
}

// ---------------------------------------------------------------- datas e textos

// "2026-12-03T14:00:00" (sem fuso) e horario de Maceio; com Z ou +/-HH:MM vale como veio
export function paraData(valor) {
  const s = String(valor || '').trim();
  if (!s) return null;
  const d = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(s) ? s : `${s.length === 10 ? `${s}T00:00:00` : s}-03:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
const dataLocal = (d) => d.toLocaleDateString('en-CA', { timeZone: FUSO }); // AAAA-MM-DD
const horaLocal = (d) => d.toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit', hour12: false });
const alvoLocal = (dia, hhmm) => new Date(`${dia}T${hhmm}:00-03:00`);
const somaDias = (dia, n) => dataLocal(new Date(alvoLocal(dia, '12:00').getTime() + n * 24 * H));

function textoData(d) {
  const t = d.toLocaleDateString('pt-BR', { timeZone: FUSO, weekday: 'long', day: '2-digit', month: '2-digit' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function textoHora(d) {
  const [h, m] = horaLocal(d).split(':');
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`;
}
const primeiroNome = (n) => String(n || '').trim().split(/\s+/)[0] || '';

function preencher(texto, { nome, inicio, medica, clinica }) {
  return String(texto)
    .replace(/\[NOME\]/g, primeiroNome(nome) || 'tudo bem')
    .replace(/\[DATA\]/g, textoData(inicio))
    .replace(/\[HORA\]/g, textoHora(inicio))
    .replace(/\[MEDICA\]/g, medica || 'a doutora')
    .replace(/\[CLINICA\]/g, clinica || 'nossa clinica');
}

const FEMININOS_EM_O = new Set(['socorro', 'consolacao']);
const MASCULINOS_EM_A = new Set(['luca', 'joshua', 'jose maria', 'misael']);
function generoPeloNome(nome) {
  const p = primeiroNome(nome).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (!p) return null;
  if (MASCULINOS_EM_A.has(p)) return 'M';
  if (p.endsWith('a') || p.endsWith('ane') || p.endsWith('ele') || p.endsWith('ice') || FEMININOS_EM_O.has(p)) return 'F';
  if (/(o|os|r|l|s|u|m|n|k|z|ton|son|el|er|ur)$/.test(p)) return 'M';
  return null;
}

async function descobrirGenero(tenantId, nome) {
  const quick = generoPeloNome(nome);
  if (quick) return quick;
  try {
    const resp = await anthropic.messages.create({
      model: MODEL, max_tokens: 60,
      tools: [{ name: 'genero', description: 'Informa o genero provavel de quem tem esse nome no Brasil.', input_schema: { type: 'object', properties: { genero: { type: 'string', enum: ['F', 'M'] } }, required: ['genero'] } }],
      tool_choice: { type: 'tool', name: 'genero' },
      messages: [{ role: 'user', content: `Primeiro nome: "${primeiroNome(nome)}". Qual o genero mais provavel (F ou M) de uma pessoa com esse nome no Brasil?` }],
      _uso: { tenantId, modulo: 'lembretes-consulta' },
    });
    const g = resp.content.find((b) => b.type === 'tool_use')?.input?.genero;
    return g === 'M' ? 'M' : 'F';
  } catch {
    return 'F';
  }
}

// ---------------------------------------------------------------- envio

async function enviarArquivo(instancia, numero, arq) {
  const base64 = arq.conteudo.toString('base64');
  if (arq.media_type.startsWith('audio/')) return evolutionApi.enviarAudio(instancia, numero, base64);
  const mediatype = arq.media_type.startsWith('image/') ? 'image' : arq.media_type.startsWith('video/') ? 'video' : 'document';
  return evolutionApi.enviarMidia(instancia, numero, { mediatype, mimetype: arq.media_type, media: base64, fileName: arq.nome_arquivo });
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function enviarTexto(tenantId, c, texto) {
  const resposta = await evolutionApi.enviarMensagemTextoPor(c.instancia, c.numero, texto);
  await crm.registrarMensagem(tenantId, {
    numero: c.numero, instancia: c.instancia, direcao: 'saida', tipo: 'text', texto,
    autor: 'followup', agente: 'anne', waId: resposta?.key?.id || null, manterEtapa: true,
  });
}

async function gerarMensagemDiaria(tenantId, config, c, inicio, diasFaltando) {
  const medica = c.medico || config.medica;
  const instrucao = preencher(config.textos.diaria, { nome: c.nome, inicio, medica, clinica: config.clinica });
  const conversa = await crm.ultimasMensagens(tenantId, c.numero, c.instancia, 8).catch(() => []);
  const historico = conversa.map((m) => `[${m.direcao === 'entrada' ? 'Paciente' : 'Nos'}] ${m.texto || `(${m.tipo})`}`).join('\n') || '(sem mensagens)';
  const resp = await anthropic.messages.create({
    model: MODEL, max_tokens: 400,
    tools: [{ name: 'entregar_mensagem', description: 'Entrega o texto pronto pra enviar por WhatsApp.', input_schema: { type: 'object', properties: { mensagem: { type: 'string' } }, required: ['mensagem'] } }],
    tool_choice: { type: 'tool', name: 'entregar_mensagem' },
    messages: [{
      role: 'user',
      content: `Voce escreve UMA mensagem automatica de acompanhamento por WhatsApp pra um paciente com consulta marcada (${medica ? `com ${medica}, ` : ''}${textoData(inicio)}, as ${textoHora(inicio)}; faltam ${diasFaltando} dia(s)). ` +
        `Clinica: ${config.clinica || 'nossa clinica'}. Nome do paciente: ${primeiroNome(c.nome) || 'nao informado'}.\n\nInstrucoes da clinica:\n${instrucao}\n\nUltimas mensagens:\n${historico}\n\n` +
        'Regras: 1 a 3 frases curtas, natural e acolhedora; so o texto final; sem markdown/asterisco; no maximo 1 emoji; nao repita o que ja foi mandado; nunca invente preco, desconto ou promessa de resultado.',
    }],
    _uso: { tenantId, modulo: 'lembretes-consulta' },
  });
  const m = String(resp.content.find((b) => b.type === 'tool_use')?.input?.mensagem || '').trim();
  if (!m) throw new Error('a IA nao gerou a mensagem diaria');
  return m;
}

async function textoDoMarco(tenantId, config, c, inicio, marco, perfil = null) {
  const dados = { nome: c.nome, inicio, medica: c.medico || config.medica, clinica: config.clinica };
  const doPerfil = (chave) => (perfil?.textos?.[chave] ? perfil.textos[chave] : config.textos[chave]); // texto do profissional, senao o da clinica
  if (marco === 'd3') {
    let genero = c.genero;
    if (!genero) {
      genero = await descobrirGenero(tenantId, c.nome);
      await pool.query('UPDATE lc_consultas SET genero = $2 WHERE id = $1', [c.id, genero]);
    }
    return preencher(doPerfil(genero === 'M' ? 'd3m' : 'd3f'), dados);
  }
  if (marco.startsWith('diaria')) {
    const dias = Math.max(1, Math.round((alvoLocal(dataLocal(inicio), '12:00') - alvoLocal(marco.slice(7), '12:00')) / (24 * H)));
    try {
      return await gerarMensagemDiaria(tenantId, config, c, inicio, dias);
    } catch (err) {
      console.error('[lembretes] mensagem diaria pela IA falhou, usando texto simples:', err.message);
      return preencher('Oi, [NOME]! Passando só para lembrar que sua avaliação com [MEDICA] é em [DATA], às [HORA]. Se precisar de algo antes, é só me chamar. 😊', dados);
    }
  }
  return preencher(doPerfil(marco), dados);
}

async function enviarMarco(tenantId, config, c, marco) {
  const inicio = new Date(c.inicio);
  // qual profissional ficou no agendamento? se ele tem confirmacao/anexos proprios, vale o dele; senao o padrao da clinica
  const perfil = await perfilDoProfissional(tenantId, c.medico).catch(() => null);
  const texto = await textoDoMarco(tenantId, config, c, inicio, marco, perfil);
  await enviarTexto(tenantId, c, texto);
  if (MARCOS_COM_ANEXO.includes(marco)) {
    let anexos = [];
    if (perfil) {
      anexos = (await pool.query('SELECT nome_arquivo, media_type, conteudo FROM lc_arquivos WHERE tenant_id = $1 AND marco = $2 AND profissional_chave = $3 ORDER BY id', [tenantId, marco, perfil.chave])).rows;
    }
    if (!anexos.length) {
      anexos = (await pool.query('SELECT nome_arquivo, media_type, conteudo FROM lc_arquivos WHERE tenant_id = $1 AND marco = $2 AND profissional_chave IS NULL ORDER BY id', [tenantId, marco])).rows;
    }
    for (const arq of anexos) {
      await pausa(1500);
      try { await enviarArquivo(c.instancia, c.numero, arq); } catch (err) { console.error(`[lembretes] erro mandando anexo (${marco}):`, err.message); }
    }
  }
  if (marco === 'dia') {
    const linhas = [];
    if (config.endereco) linhas.push(`📍 ${config.clinica ? `${config.clinica}\n` : ''}${config.endereco}`);
    if (config.pontoReferencia) linhas.push(`Ponto de referência: ${config.pontoReferencia}`);
    if (config.linkMapa) linhas.push(`🗺️ ${config.linkMapa}`);
    if (linhas.length) { await pausa(1500); await enviarTexto(tenantId, c, linhas.join('\n')); }
  }
}

// ---------------------------------------------------------------- registro vindo do auto-atendimento

// chamado quando a IA agenda (ou pre-agenda) um paciente. Best-effort: nunca derruba o atendimento.
export async function registrarConsulta(tenantId, { numero, instancia, nome, inicio, fim, medico, origem }) {
  if (!pool) return;
  await tabelasProntas;
  const config = await obterConfig(tenantId);
  if (!config.ativo) return;
  const ini = paraData(inicio);
  if (!ini || ini.getTime() <= Date.now()) return;
  // remarcou: as consultas anteriores ainda ativas desse contato deixam de valer
  await pool.query(`UPDATE lc_consultas SET status = 'remarcada' WHERE tenant_id = $1 AND numero = $2 AND instancia = $3 AND status = 'ativa'`, [tenantId, numero, instancia]);
  const { rows: [c] } = await pool.query(
    `INSERT INTO lc_consultas (tenant_id, numero, instancia, nome, medico, inicio, fim, origem, enviados)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'{}'::jsonb) RETURNING *`,
    [tenantId, numero, instancia, String(nome || '').slice(0, 120), String(medico || '').trim().slice(0, 120) || null, ini, paraData(fim), origem || null],
  );
  const marcar = (marco) => pool.query(`UPDATE lc_consultas SET enviados = enviados || $2::jsonb, ultima_em = now() WHERE id = $1`, [c.id, JSON.stringify({ [marco]: new Date().toISOString() })]);
  try {
    await enviarMarco(tenantId, config, c, 'conf'); // confirmacao na hora, mesmo fora do horario (e resposta ao que acabou de acontecer)
    await marcar('conf');
  } catch (err) {
    console.error('[lembretes] erro na confirmacao do agendamento:', err.message);
  }
  // marcada para o PROPRIO DIA: a mensagem "no dia da consulta" sai logo depois da confirmacao (sem esperar o horario do dia,
  // sem regra de janela e mesmo com a consulta chegando perto). Reserva antes de enviar pra o agendador nao mandar de novo.
  if (dataLocal(ini) === dataLocal(new Date())) {
    try {
      await marcar('dia');
      await pausa(3000);
      await enviarMarco(tenantId, config, c, 'dia');
    } catch (err) {
      console.error('[lembretes] erro no lembrete do dia (mesmo dia):', err.message);
      await pool.query(`UPDATE lc_consultas SET enviados = enviados - 'dia' WHERE id = $1`, [c.id]).catch(() => {}); // o agendador tenta de novo
    }
  }
}

export async function cancelarConsultasDoContato(tenantId, numero, instancia) {
  if (!pool) return;
  await tabelasProntas;
  await pool.query(`UPDATE lc_consultas SET status = 'cancelada' WHERE tenant_id = $1 AND numero = $2 AND instancia = $3 AND status = 'ativa'`, [tenantId, numero, instancia]);
}

export async function listarConsultas(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(
    `SELECT id, nome, numero, medico, inicio, status, enviados, origem FROM lc_consultas
     WHERE tenant_id = $1 AND (status = 'ativa' OR inicio > now() - interval '7 days') ORDER BY inicio DESC LIMIT 60`,
    [tenantId],
  );
  return rows.map((r) => ({ id: r.id, nome: r.nome, numero: r.numero, medico: r.medico, inicio: r.inicio, status: r.status, origem: r.origem, enviados: Object.keys(r.enviados || {}) }));
}

// ---------------------------------------------------------------- agendador

const dentroDaJanela = (config, agora) => { const h = horaLocal(agora); return h >= config.horaInicio && h < config.horaFim; };

// quais momentos (com o instante-alvo) existem pra essa consulta, na ordem do tempo.
// Marcos por DIA DO CALENDARIO: 4, 3, 2 e 1 dia antes saem na hora das "mensagens dos dias anteriores"; "no dia" na hora do dia;
// consulta marcada para o mesmo dia: o "no dia" sai logo (imediato). Os dias entre o agendamento e 5 dias antes recebem a mensagem leve diaria.
export function momentosDaConsulta(c, config) {
  const inicio = new Date(c.inicio);
  const criado = new Date(c.criado_em);
  const out = [];
  const diaConsulta = dataLocal(inicio);
  const diasMarcados = new Set([diaConsulta]);
  for (const n of [4, 3, 2, 1]) {
    const dia = somaDias(diaConsulta, -n);
    diasMarcados.add(dia);
    const alvo = alvoLocal(dia, config.horaDiaria);
    if (alvo > criado) out.push({ marco: `d${n}`, alvo, tipo: 'rel' }); // se o agendamento foi depois dessa hora, esse marco nao existe
  }
  if (dataLocal(criado) === diaConsulta) {
    out.push({ marco: 'dia', alvo: criado, tipo: 'dia', imediato: true }); // marcada no proprio dia
  } else {
    const alvoDia = alvoLocal(diaConsulta, config.horaDia);
    if (alvoDia > criado && inicio.getTime() - alvoDia.getTime() > 90 * 60 * 1000) out.push({ marco: 'dia', alvo: alvoDia, tipo: 'dia' });
  }
  if (config.diariaAtiva) {
    for (let d = somaDias(dataLocal(criado), 1); d < diaConsulta; d = somaDias(d, 1)) {
      if (diasMarcados.has(d)) continue;
      out.push({ marco: `diaria:${d}`, alvo: alvoLocal(d, config.horaDiaria), tipo: 'diaria' });
    }
  }
  return out.sort((a, b) => a.alvo - b.alvo);
}

async function processarConsulta(tenantId, config, c, agora) {
  const inicio = new Date(c.inicio);
  if (inicio <= agora) { await pool.query(`UPDATE lc_consultas SET status = 'concluida' WHERE id = $1`, [c.id]); return; }
  const { rows: [ct] } = await pool.query('SELECT oculto, etapa FROM crm_contatos WHERE tenant_id = $1 AND numero = $2 AND instancia = $3', [tenantId, c.numero, c.instancia]);
  if (ct?.oculto) return;
  if (ct && ['compareceu', 'nao_compareceu', 'comprou', 'nao_comprou', 'perdido'].includes(ct.etapa)) { await pool.query(`UPDATE lc_consultas SET status = 'concluida' WHERE id = $1`, [c.id]); return; }
  const enviados = c.enviados || {};
  const ultima = c.ultima_em ? new Date(c.ultima_em) : null;

  const devido = momentosDaConsulta(c, config).find((m) => {
    if (enviados[m.marco] !== undefined || m.alvo > agora) return false;
    if (m.tipo === 'dia') return m.imediato ? true : inicio.getTime() - agora.getTime() > 30 * 60 * 1000; // faltando menos de 30 min nao adianta mais (exceto o do mesmo dia)
    return agora.getTime() - m.alvo.getTime() < 20 * H; // perdeu a hora por muito tempo (ex: servidor fora) - pula
  });
  if (!devido) return;
  if (!devido.imediato && !dentroDaJanela(config, agora)) return; // o do mesmo dia e resposta ao agendamento: sai fora da janela tambem
  const folga = devido.imediato ? 0 : devido.tipo === 'dia' ? 1 * H : 4 * H;
  if (ultima && agora.getTime() - ultima.getTime() < folga) return;
  try {
    await enviarMarco(tenantId, config, c, devido.marco);
    await pool.query(`UPDATE lc_consultas SET enviados = enviados || $2::jsonb, ultima_em = now() WHERE id = $1`, [c.id, JSON.stringify({ [devido.marco]: new Date().toISOString() })]);
  } catch (err) {
    console.error(`[lembretes] erro no momento ${devido.marco} (consulta ${c.id}, tenant ${tenantId}):`, err.message);
  }
}

export async function rodarLembretes(agora = new Date()) {
  if (!pool) return;
  await tabelasProntas;
  const { rows: tenantsAtivos } = await pool.query(`SELECT l.tenant_id FROM lc_config l JOIN tenants t ON t.id = l.tenant_id WHERE l.ativo = true AND (t.ativo OR t.super_admin)`);
  for (const { tenant_id: tenantId } of tenantsAtivos) {
    try {
      const config = await obterConfig(tenantId);
      const { rows: consultas } = await pool.query(`SELECT * FROM lc_consultas WHERE tenant_id = $1 AND status = 'ativa'`, [tenantId]);
      for (const c of consultas) {
        await processarConsulta(tenantId, config, c, agora);
        await pausa(2000);
      }
    } catch (err) {
      console.error(`[lembretes] erro no tenant ${tenantId}:`, err.message);
    }
  }
}

export function iniciarSchedulerLembretesConsulta() {
  setInterval(() => rodarLembretes().catch((e) => console.error('[lembretes] erro:', e.message)), 5 * 60 * 1000).unref();
}
