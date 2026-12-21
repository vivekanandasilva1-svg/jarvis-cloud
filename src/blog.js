// Blog publico da Lumia (lumia-marketing.com/blog): perguntas dos visitantes e respostas do dono.
// E conteudo de marketing da propria Lumia, nao dado de cliente: por isso nao tem tenant_id; so o
// super_admin (dono) le e responde, pelo painel /blog-admin.html. Nada de dado pessoal na resposta
// publica: o visitante aparece so pelo primeiro nome (ou "Visitante"), e o contato opcional nunca
// sai do painel do dono.
import crypto from 'node:crypto';
import { pool } from './db.js';
import { anthropic } from './anthropicClient.js';

async function garantirTabelas() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS blog_perguntas (
      id SERIAL PRIMARY KEY,
      nome TEXT,
      contato TEXT,
      pergunta TEXT NOT NULL,
      artigo TEXT,
      status TEXT NOT NULL DEFAULT 'nova',
      resposta TEXT,
      publicada BOOLEAN NOT NULL DEFAULT false,
      ip_hash TEXT,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      respondida_em TIMESTAMPTZ
    );
  `);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS consentiu BOOLEAN NOT NULL DEFAULT false;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS aviso_whats TEXT;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS aviso_tentativas INT NOT NULL DEFAULT 0;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS aviso_em TIMESTAMPTZ;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS rascunho TEXT;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS rascunho_em TIMESTAMPTZ;`);
  await pool.query(`ALTER TABLE blog_perguntas ADD COLUMN IF NOT EXISTS crm_contato_id INTEGER;`);
  await pool.query(`CREATE INDEX IF NOT EXISTS blog_perguntas_status_idx ON blog_perguntas (status, criado_em DESC);`);
}
export const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabela do blog:', err.message));

const limitePorIp = new Map(); // hash do ip -> [timestamps]
function passouDoLimite(ipHash) {
  const agora = Date.now();
  const lista = (limitePorIp.get(ipHash) || []).filter((t) => agora - t < 3600000);
  if (lista.length >= 5) { limitePorIp.set(ipHash, lista); return true; }
  lista.push(agora);
  limitePorIp.set(ipHash, lista);
  if (limitePorIp.size > 5000) limitePorIp.clear();
  return false;
}

const limpa = (t, max) => String(t ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

export async function registrarPergunta(corpo, ip) {
  if (!pool) throw new Error('Banco indisponível.');
  await tabelasProntas;
  if (corpo.site) return { ok: true }; // honeypot: robo preencheu o campo escondido
  const pergunta = limpa(corpo.pergunta, 600);
  if (pergunta.length < 10) throw new Error('Escreva a sua pergunta com pelo menos 10 letras.');
  const contato = limpa(corpo.contato, 120);
  if (contato && corpo.consentimento !== true) throw new Error('Para deixar um contato, marque a autorização.');
  const ipHash = crypto.createHash('sha256').update(String(ip || '')).digest('hex').slice(0, 24);
  if (passouDoLimite(ipHash)) throw new Error('Você enviou várias perguntas seguidas. Tente de novo mais tarde.');
  const nome = limpa(corpo.nome, 60);
  const artigo = /^[a-z0-9-]{1,100}$/.test(String(corpo.artigo || '')) ? corpo.artigo : null;
  const dup = await pool.query(`SELECT id FROM blog_perguntas WHERE ip_hash=$1 AND pergunta=$2 LIMIT 1`, [ipHash, pergunta]);
  if (dup.rows.length) return { ok: true };
  const r = await pool.query(
    `INSERT INTO blog_perguntas (nome, contato, pergunta, artigo, ip_hash, consentiu) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [nome || null, contato || null, pergunta, artigo, ipHash, !!contato && corpo.consentimento === true]
  );
  return { ok: true, id: r.rows[0].id };
}

const primeiroNome = (n) => (n ? String(n).split(/\s+/)[0] : 'Visitante');

export async function listarPublicas() {
  if (!pool) return [];
  await tabelasProntas;
  const r = await pool.query(
    `SELECT id, nome, pergunta, resposta, artigo, respondida_em FROM blog_perguntas
      WHERE publicada = true AND status = 'respondida' ORDER BY respondida_em DESC LIMIT 30`
  );
  return r.rows.map((x) => ({ id: x.id, nome: primeiroNome(x.nome), pergunta: x.pergunta, resposta: x.resposta, artigo: x.artigo, respondida_em: x.respondida_em }));
}

export async function listarAdmin(status) {
  if (!pool) return [];
  await tabelasProntas;
  const filtro = ['nova', 'respondida', 'oculta'].includes(status) ? status : null;
  const r = await pool.query(
    `SELECT id, nome, contato, pergunta, artigo, status, resposta, publicada, criado_em, respondida_em, aviso_whats, aviso_em, rascunho, crm_contato_id
       FROM blog_perguntas ${filtro ? 'WHERE status = $1' : ''} ORDER BY criado_em DESC LIMIT 200`,
    filtro ? [filtro] : []
  );
  return r.rows;
}

export async function responder(id, resposta, publicar) {
  if (!pool) throw new Error('Banco indisponível.');
  const texto = limpa(resposta, 3000);
  if (texto.length < 3) throw new Error('Escreva a resposta.');
  const r = await pool.query(
    `UPDATE blog_perguntas SET resposta=$2, publicada=$3, status='respondida', respondida_em=now(),
            aviso_whats = CASE WHEN aviso_whats IS NULL AND consentiu AND contato IS NOT NULL THEN 'pendente' ELSE aviso_whats END
      WHERE id=$1 RETURNING id`,
    [Number(id), texto, publicar !== false]
  );
  if (!r.rows.length) throw new Error('Pergunta não encontrada.');
  return { ok: true };
}

export async function ocultar(id, oculta = true) {
  if (!pool) throw new Error('Banco indisponível.');
  await pool.query(`UPDATE blog_perguntas SET status=$2, publicada=false WHERE id=$1`, [Number(id), oculta ? 'oculta' : 'nova']);
  return { ok: true };
}

export async function pendentes() {
  if (!pool) return [];
  await tabelasProntas;
  const r = await pool.query(`SELECT id, nome, pergunta, criado_em FROM blog_perguntas WHERE status='nova' ORDER BY criado_em DESC LIMIT 20`);
  return r.rows;
}

// ---------- aviso por WhatsApp a quem deixou contato (com autorizacao) ----------
// Numero valido: so digitos, 10-11 (DDD + numero) ou 12-13 com 55. E-mail ou texto qualquer = "sem_numero"
// (o dono ve isso no painel e responde por la). Uma mensagem unica por pergunta; nunca antes das 8h nem
// depois das 20h (horario de Brasilia); ate 3 tentativas.
export function normalizarNumero(contato) {
  if (!contato || /@/.test(contato)) return null;
  const d = String(contato).replace(/\D/g, '');
  if (d.length >= 10 && d.length <= 11) return '55' + d;
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
  return null;
}
const horaBR = () => Number(new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', hour12: false, timeZone: 'America/Sao_Paulo' }).format(new Date()));
export const dentroDoHorarioDeAviso = (hora = horaBR()) => hora >= 8 && hora < 20;

export function textoDoAviso(q) {
  const nome = q.nome ? String(q.nome).split(/\s+/)[0] : '';
  return `Olá${nome ? ', ' + nome : ''}! Aqui é da Lumia 😊 A sua pergunta no nosso blog foi respondida:\n\n“${q.pergunta}”\n\n${q.resposta}\n\nVeja outros artigos e ferramentas em lumia-marketing.com/blog/ . Se quiser conversar sobre o seu caso, é só responder esta mensagem. (Esta é uma mensagem única sobre a sua pergunta.)`;
}

// enviar(numero, texto) e injetado pelo servidor (WhatsApp da conta do dono) - assim o teste nunca manda mensagem real
export async function processarAvisos(enviar, { forcarHorario = false, ehSemWhatsapp = () => false } = {}) {
  if (!pool) return { enviados: 0 };
  await tabelasProntas;
  if (!forcarHorario && !dentroDoHorarioDeAviso()) return { enviados: 0, motivo: 'fora do horario' };
  const r = await pool.query(`SELECT id, nome, contato, pergunta, resposta, aviso_tentativas FROM blog_perguntas
                               WHERE aviso_whats = 'pendente' AND status = 'respondida' AND consentiu ORDER BY respondida_em LIMIT 10`);
  let enviados = 0;
  for (const q of r.rows) {
    const numero = normalizarNumero(q.contato);
    if (!numero) { await pool.query(`UPDATE blog_perguntas SET aviso_whats='sem_numero' WHERE id=$1`, [q.id]); continue; }
    try {
      await enviar(numero, textoDoAviso(q));
      await pool.query(`UPDATE blog_perguntas SET aviso_whats='enviado', aviso_em=now() WHERE id=$1`, [q.id]);
      enviados++;
    } catch (err) {
      if (ehSemWhatsapp(err)) { await pool.query(`UPDATE blog_perguntas SET aviso_whats='sem_whatsapp' WHERE id=$1`, [q.id]); continue; }
      const t = q.aviso_tentativas + 1;
      await pool.query(`UPDATE blog_perguntas SET aviso_tentativas=$2, aviso_whats=$3 WHERE id=$1`, [q.id, t, t >= 3 ? 'falhou' : 'pendente']);
    }
    await new Promise((ok) => setTimeout(ok, 1500)); // sem rajada
  }
  return { enviados };
}

export async function reenviarAviso(id) {
  if (!pool) throw new Error('Banco indisponível.');
  const r = await pool.query(`UPDATE blog_perguntas SET aviso_whats='pendente', aviso_tentativas=0 WHERE id=$1 AND status='respondida' AND consentiu AND contato IS NOT NULL RETURNING id`, [Number(id)]);
  if (!r.rows.length) throw new Error('Esta pergunta não tem contato autorizado.');
  return { ok: true };
}


// ---------- rascunho de resposta por IA (o dono SEMPRE revisa e publica; a IA nunca responde sozinha) ----------
const SISTEMA_RASCUNHO = `Você escreve rascunhos de resposta para perguntas de visitantes no blog da Lumia (lumia-marketing.com), um sistema de gestão com IA para clínicas (odontológicas e de saúde): atendimento no WhatsApp com IA, agenda, follow-up de quem sumiu, confirmação de consultas, CRM, relatórios e acompanhamento de anúncios (Meta Ads).
Regras: português do Brasil com acentuação correta, tom acolhedor e direto, no máximo 120 palavras, sem títulos nem listas longas.
Responda a dúvida de verdade com orientação prática. NÃO invente preços, prazos, números de resultado, nem funcionalidades que não estejam descritas acima. Se a pergunta depender do caso da clínica, diga isso e convide a conversar no WhatsApp.
NÃO peça dados pessoais nem sensíveis. NÃO prometa resultado garantido. Não fale mal de concorrentes. Se a pergunta for ofensiva, sem sentido ou pedir aconselhamento médico/jurídico, escreva uma resposta curta e educada que redirecione ao assunto do blog.
Devolva APENAS o texto da resposta, pronto para publicar (sem aspas e sem explicações).`;

export async function gerarRascunho(id, { tenantId = 0 } = {}) {
  if (!pool) throw new Error('Banco indisponível.');
  await tabelasProntas;
  const r = await pool.query('SELECT id, nome, pergunta, artigo FROM blog_perguntas WHERE id=$1', [Number(id)]);
  const q = r.rows[0];
  if (!q) throw new Error('Pergunta não encontrada.');
  const resposta = await anthropic.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 500,
    system: SISTEMA_RASCUNHO,
    messages: [{ role: 'user', content: `Pergunta do visitante${q.nome ? ' (' + String(q.nome).split(/\s+/)[0] + ')' : ''}${q.artigo ? ', feita no artigo "' + q.artigo + '"' : ''}:\n\n${q.pergunta}` }],
    _uso: { tenantId, modulo: 'blog' },
  });
  const texto = resposta.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim().slice(0, 3000);
  if (texto.length < 10) throw new Error('A IA não devolveu um rascunho. Tente de novo.');
  await pool.query('UPDATE blog_perguntas SET rascunho=$2, rascunho_em=now() WHERE id=$1', [q.id, texto]);
  return { rascunho: texto };
}

// ---------- lead no CRM (so quem deixou telefone E autorizou) ----------
export async function dadosParaLead(id) {
  if (!pool) return null;
  await tabelasProntas;
  const r = await pool.query('SELECT id, nome, contato, pergunta, artigo, consentiu, crm_contato_id FROM blog_perguntas WHERE id=$1', [Number(id)]);
  const q = r.rows[0];
  if (!q || !q.consentiu || !q.contato) return null;
  const numero = normalizarNumero(q.contato);
  return numero ? { ...q, numero } : null;
}
export async function marcarLead(id, contatoId) {
  await pool.query('UPDATE blog_perguntas SET crm_contato_id=$2 WHERE id=$1', [Number(id), Number(contatoId)]);
}
