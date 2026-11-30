// Registro dos erros do sistema + resumo diario no WhatsApp do dono.
// Os logs do Docker so guardam desde o ultimo reinicio; aqui os erros (console.error) ficam numa tabela, agrupados por
// tipo (numeros trocados por N), com contagem e ultima ocorrencia. Todo dia de manha o dono recebe um resumo curto
// (inclusive "sem erros nas ultimas 24h", que tambem confirma que o sistema esta vivo). Nunca guarda dado de paciente:
// so o texto do erro, cortado e sem sequencias longas de digitos.
import { pool } from './db.js';
import * as whatsappInstances from './whatsappInstances.js';
import { enviarMensagemTexto, listarInstancias } from './evolutionApi.js';

const FUSO = 'America/Maceio';
const HORA_RESUMO = 8; // 08:00 de Maceio
const RETENCAO_DIAS = 14;

let pronto = null;
async function garantirTabelas() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_erros (
      chave TEXT PRIMARY KEY,
      mensagem TEXT NOT NULL,
      primeira_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      ultima_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      ocorrencias INT NOT NULL DEFAULT 1,
      ocorrencias_24h INT NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS app_erros_resumo (id INT PRIMARY KEY, enviado_em TIMESTAMPTZ);
    CREATE TABLE IF NOT EXISTS app_erros_eventos (id BIGSERIAL PRIMARY KEY, chave TEXT NOT NULL, em TIMESTAMPTZ NOT NULL DEFAULT now());
    CREATE INDEX IF NOT EXISTS app_erros_eventos_em ON app_erros_eventos (em);
  `);
}
const tabelasProntas = () => (pronto ||= garantirTabelas().catch((err) => { pronto = null; throw err; }));

// texto normalizado: sem telefones/ids (digitos longos viram N, curtos viram n) e limitado
function normalizar(args) {
  const partes = args.map((a) => (a instanceof Error ? `${a.message}` : typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch { return String(a); } })()));
  return partes.join(' ').replace(/\s+/g, ' ').replace(/\d{5,}/g, 'N').replace(/\d+/g, 'n').trim().slice(0, 300);
}

const fila = new Map(); // chave -> { mensagem, n }
let gravando = false;
async function descarregar() {
  if (gravando || !fila.size || !pool) return;
  gravando = true;
  const lote = [...fila.entries()];
  fila.clear();
  try {
    await tabelasProntas();
    for (const [chave, { mensagem, n }] of lote) {
      await pool.query(
        `INSERT INTO app_erros (chave, mensagem, ocorrencias) VALUES ($1, $2, $3)
         ON CONFLICT (chave) DO UPDATE SET ultima_em = now(), ocorrencias = app_erros.ocorrencias + $3`,
        [chave, mensagem, n],
      );
      await pool.query('INSERT INTO app_erros_eventos (chave) SELECT $1 FROM generate_series(1, $2)', [chave, Math.min(n, 50)]);
    }
  } catch (err) {
    originalError('[erros] nao consegui gravar o registro de erros:', err.message); // nunca recursivo
  } finally {
    gravando = false;
  }
}

const originalError = console.error.bind(console);
let instalado = false;
export function instalarCapturaDeErros() {
  if (instalado) return;
  instalado = true;
  console.error = (...args) => {
    originalError(...args);
    try {
      const mensagem = normalizar(args);
      if (!mensagem || mensagem.startsWith('[erros]')) return;
      const chave = mensagem.slice(0, 160);
      const atual = fila.get(chave);
      if (atual) atual.n += 1; else if (fila.size < 200) fila.set(chave, { mensagem, n: 1 });
    } catch { /* registrar erro nunca pode gerar erro */ }
  };
  setInterval(() => descarregar().catch(() => {}), 30 * 1000).unref();
}

const dataLocal = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: FUSO });
const horaLocal = (d = new Date()) => Number(d.toLocaleString('en-GB', { timeZone: FUSO, hour: '2-digit', hour12: false }));

// ---- vigia das conexoes: se o WhatsApp de uma clinica com Auto Atendimento ligado cair, a IA fica muda sem ninguem saber ----
const estadoConexao = new Map(); // instancia -> { falhas, alertado, desde }
const FALHAS_PARA_ALERTAR = 3;   // 3 checagens seguidas (15 min) fora do ar
async function avisarDono(texto) {
  const { rows } = await pool.query('SELECT id FROM tenants WHERE super_admin = true AND ativo = true');
  for (const { id } of rows) {
    try {
      const { numeroAdmin } = await whatsappInstances.obterConfig(id);
      if (numeroAdmin) await enviarMensagemTexto(id, numeroAdmin, texto);
    } catch (err) { originalError('[erros] falha avisando o dono:', err.message); }
  }
}
export async function checarConexoes({ soLer = false } = {}) {
  if (!pool) return [];
  const { rows: usadas } = await pool.query(
    `SELECT a.instancia, t.nome FROM auto_atendimento_config a JOIN tenants t ON t.id = a.tenant_id WHERE a.ativo = true AND a.instancia IS NOT NULL AND t.ativo = true`,
  );
  const lista = await listarInstancias();
  const porNome = new Map((Array.isArray(lista) ? lista : []).map((i) => [i.nome, i.status]));
  const situacao = [];
  for (const { instancia, nome } of usadas) {
    const status = porNome.get(instancia) || 'inexistente';
    situacao.push({ instancia, nome, status });
    if (soLer) continue; // o resumo diario so le: nao conta falha nem avisa
    const e = estadoConexao.get(instancia) || { falhas: 0, alertado: false, desde: null };
    if (status === 'open') {
      if (e.alertado) await avisarDono(`✅ O WhatsApp de ${nome} (${instancia}) voltou a ficar conectado. A IA já está respondendo de novo.`);
      estadoConexao.set(instancia, { falhas: 0, alertado: false, desde: null });
      continue;
    }
    e.falhas += 1;
    e.desde = e.desde || Date.now();
    if (e.falhas >= FALHAS_PARA_ALERTAR && !e.alertado) {
      e.alertado = true;
      await avisarDono(`⚠️ O WhatsApp de ${nome} (${instancia}) está DESCONECTADO (${status}) há cerca de ${Math.round((Date.now() - e.desde) / 60000)} min. Enquanto isso a IA não responde nem recebe mensagens. Reconecte lendo o QR Code em Integrações.`);
    }
    estadoConexao.set(instancia, e);
  }
  return situacao;
}
export function iniciarVigiaConexoes() {
  const rodar = () => checarConexoes().catch((err) => originalError('[erros] vigia de conexoes:', err.message));
  setTimeout(rodar, 3 * 60 * 1000).unref();
  setInterval(rodar, 5 * 60 * 1000).unref();
}

export async function montarResumo() {
  await tabelasProntas();
  await descarregar();
  const { rows } = await pool.query(
    `SELECT e.chave, a.mensagem, count(*)::int n, max(e.em) ultima
       FROM app_erros_eventos e JOIN app_erros a ON a.chave = e.chave
      WHERE e.em > now() - interval '24 hours' GROUP BY e.chave, a.mensagem ORDER BY n DESC LIMIT 8`,
  );
  const { rows: [tot] } = await pool.query(`SELECT count(*)::int n FROM app_erros_eventos WHERE em > now() - interval '24 hours'`);
  let conexoes = '';
  try { conexoes = '\n\nWhatsApp das clínicas: ' + (await checarConexoes({ soLer: true })).map((c) => `${c.nome}: ${c.status === 'open' ? 'conectado ✅' : `FORA DO AR (${c.status}) ⚠️`}`).join(' | '); } catch { /* sem a linha de conexoes */ }
  if (!rows.length) return `✅ Resumo diário da Lumia: nenhum erro registrado nas últimas 24h. Sistema funcionando.${conexoes}`;
  const linhas = rows.map((r, i) => `${i + 1}. (${r.n}x) ${r.mensagem.slice(0, 140)}`);
  return `📋 Resumo diário da Lumia: ${tot.n} ocorrência(s) de erro nas últimas 24h, ${rows.length} tipo(s) principais:\n${linhas.join('\n')}${conexoes}\n\nSe algum se repetir muito, me avise para corrigir.`;
}

async function enviarResumo() {
  const texto = await montarResumo();
  const { rows } = await pool.query('SELECT id FROM tenants WHERE super_admin = true AND ativo = true');
  for (const { id } of rows) {
    try {
      const { numeroAdmin } = await whatsappInstances.obterConfig(id);
      if (numeroAdmin) await enviarMensagemTexto(id, numeroAdmin, texto);
    } catch (err) {
      originalError('[erros] falha enviando o resumo diario:', err.message);
    }
  }
}

async function limpar() {
  await pool.query(`DELETE FROM app_erros_eventos WHERE em < now() - ($1 || ' days')::interval`, [String(RETENCAO_DIAS)]);
  await pool.query(`DELETE FROM app_erros WHERE ultima_em < now() - ($1 || ' days')::interval`, [String(RETENCAO_DIAS)]);
}

export function iniciarResumoDiario() {
  const checar = async () => {
    try {
      await tabelasProntas();
      if (horaLocal() < HORA_RESUMO) return;
      const { rows: [r] } = await pool.query('SELECT enviado_em FROM app_erros_resumo WHERE id = 1');
      if (r?.enviado_em && dataLocal(new Date(r.enviado_em)) === dataLocal()) return; // ja enviou hoje
      await pool.query(`INSERT INTO app_erros_resumo (id, enviado_em) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET enviado_em = now()`); // marca antes: se falhar, nao repete em loop
      await enviarResumo();
      await limpar();
    } catch (err) {
      originalError('[erros] resumo diario:', err.message);
    }
  };
  setTimeout(checar, 2 * 60 * 1000).unref();
  setInterval(checar, 10 * 60 * 1000).unref();
}
