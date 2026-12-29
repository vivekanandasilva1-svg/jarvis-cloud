// node scripts/teste-financeiro-numeros.mjs  (sem banco e sem WhatsApp: tudo simulado)
import assert from 'node:assert/strict'; import express from 'express'; import { criarRouter } from '../src/financeiroDigital.js';
const L = [{ daConta: true, nome: 'Lu LabArts', numero: '1', conectado: true }, { daConta: true, nome: 'MARIA CLARA', numero: '2', conectado: false }, { daConta: false, nome: 'dono', numero: '3', conectado: true }]; const feito = []; let cai = false;
const deps = { numeros: async () => L, criarNumero: async (t, nome) => { if (cai) throw new Error('fora'); feito.push([t, nome]); L.push({ daConta: true, nome, numero: null, conectado: false }); return { qrcode: { base64: 'data:image/png;base64,AAAA' } }; }, qrDoNumero: async (n) => { feito.push(['qr', n]); return { base64: 'data:image/png;base64,BBBB' }; } };
const sobe = async (op) => { const s = express().use(criarRouter(deps, { chave: 'k', tenants: '10', instanciaTeste: 'dono', ...op })).listen(0); await new Promise((r) => s.once('listening', r)); return s; };
const s = await sobe({ whatsapp: true }); const off = await sobe({ whatsapp: false }); const post = async (corpo, chave = 'k', srv = s) => { const r = await fetch(`http://127.0.0.1:${srv.address().port}/api/financeiro-digital/numeros/conectar`, { method: 'POST', headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' }, body: JSON.stringify({ tenant: 10, ...corpo }) }); return { s: r.status, d: await r.json() }; };
try {
  assert.equal((await post({ nome: 'Recepção' }, 'errada')).s, 401); assert.equal((await post({ nome: 'Recepção', tenant: 1 })).s, 403); assert.equal((await post({ nome: 'Recepção' }, 'k', off)).s, 503);
  for (const nome of ['', 'a', '../x', 'a?b', 'x'.repeat(31)]) assert.equal((await post({ nome })).s, 400, nome);
  for (const instancia of ['Lu LabArts', 'MARIA CLARA', 'dono', 'Financeiro 1 - X']) assert.equal((await post({ instancia })).s, 403, instancia);
  assert.equal((await post({ instancia: 'Financeiro 10 - Nada' })).s, 404); assert.equal(feito.length, 0);
  cai = true; assert.equal((await post({ nome: 'Recepção' })).s, 502); cai = false; const I = 'Financeiro 10 - Recepção';
  assert.deepEqual((await post({ nome: ' Recepção ' })).d, { instancia: I, conectado: false, numero: null, qrcode: 'data:image/png;base64,AAAA' }); assert.match((await post({ nome: 'Recepção' })).d.qrcode, /BBBB/); assert.equal(feito.filter((x) => x[0] === 10).length, 1);
  const n = feito.length; Object.assign(L.at(-1), { conectado: true, numero: '5582900000009' }); assert.deepEqual((await post({ instancia: I })).d, { instancia: I, conectado: true, numero: '5582900000009', qrcode: null }); assert.equal((await post({ nome: 'Recepção' })).s, 409); assert.equal(feito.length, n, 'numero conectado nunca pede QR');
  for (let i = 2; i <= 5; i++) assert.equal((await post({ nome: `N${i}` })).s, 200); assert.equal((await post({ nome: 'N6' })).s, 409); console.log('Tudo certo.');
} finally { s.close(); off.close(); }
