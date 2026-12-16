// Blog publico da Lumia (lumia-marketing.com/blog): perguntas dos visitantes e respostas do dono.
// E conteudo de marketing da propria Lumia, nao dado de cliente: por isso nao tem tenant_id; so o
// super_admin (dono) le e responde, pelo painel /blog-admin.html. Nada de dado pessoal na resposta
// publica: o visitante aparece so pelo primeiro nome (ou "Visitante"), e o contato opcional nunca
// sai do painel do dono.
import crypto from 'node:crypto';
import { pool } from './db.js';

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
    `INSERT INTO blog_perguntas (nome, contato, pergunta, artigo, ip_hash) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [nome || null, contato || null, pergunta, artigo, ipHash]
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
    `SELECT id, nome, contato, pergunta, artigo, status, resposta, publicada, criado_em, respondida_em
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
    `UPDATE blog_perguntas SET resposta=$2, publicada=$3, status='respondida', respondida_em=now() WHERE id=$1 RETURNING id`,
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
