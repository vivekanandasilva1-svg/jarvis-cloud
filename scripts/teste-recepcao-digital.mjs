// node --test scripts/teste-recepcao-digital.mjs  (Clinicorp falso: nada e consultado de verdade)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { criarRouter, normalizarAgendamento } from '../src/recepcaoDigital.js';

let servidor; let base; const chamadas = { status: 0, profs: 0, lista: [] }; let falhar = null;
const AP = (id, pac, status, extra = {}) => ({ id, Patient_PersonId: pac, PatientName: `Pac ${pac}`, MobilePhone: '(82) 99999-0000', date: '2026-12-16T05:00:00.000Z', fromTime: '9:30', toTime: '10:00', StatusId: status, Dentist_PersonId: 'D1', CategoryDescription: 'Consulta', ...extra });
const deps = { clinicorp: {
  getAppointmentStatusList: async () => { chamadas.status++; return [{ id: 'S1', Description: '1-Confirmado' }, { id: 'S4', Description: '4-Atendido' }]; },
  listProfessionals: async () => { chamadas.profs++; return [{ id: 'D1', name: 'Dra. Ana' }]; },
  listAppointments: async (t, o) => { chamadas.lista.push({ t, ...o }); if (falhar) { const e = new Error('O Clinicorp atingiu o limite de consultas por hora.'); e.status = 429; throw e; } return [AP('A1', 'P1', 'S4'), AP('A2', 'P2', 'S1', { Canceled: 'X' }), { id: 'BLOQ', StatusId: undefined, fromTime: '12:00' }, AP('A3', 'P3', 'S1', { MobilePhone: '' }), AP('F1', 'P1', 'S1', { date: '2027-01-10T05:00:00.000Z' }), AP('F2', 'P9', 'S1', { date: '2027-02-01T05:00:00.000Z', Deleted: 'X' })]; },
} };
const get = (caminho, chave = 'k-teste') => fetch(`${base}${caminho}`, { headers: chave ? { Authorization: `Bearer ${chave}` } : {} });
before(async () => { const app = express(); app.use(criarRouter(deps, { chave: 'k-teste', tenants: '10,12', agora: () => new Date('2026-12-16T15:00:00Z') })); await new Promise((ok) => { servidor = app.listen(0, '127.0.0.1', ok); }); base = `http://127.0.0.1:${servidor.address().port}`; });
after(() => servidor.close());

test('agendamento: so o necessario; bloqueios, cancelados e excluidos ficam de fora', () => {
  assert.deepEqual(normalizarAgendamento(AP('A1', 'P1', 'S4'), new Map([['D1', 'Dra. Ana']])), { id: 'A1', pacienteId: 'P1', paciente: 'Pac P1', telefone: '82999990000', data: '2026-12-16', inicio: '09:30', fim: '10:00', dentista: 'Dra. Ana', statusId: 'S4', categoria: 'Consulta' });
  assert.equal(normalizarAgendamento({ id: 'x', fromTime: '10:00' }), null); assert.equal(normalizarAgendamento(AP('c', 'P', 'S1', { Canceled: 'X' })), null); assert.equal(normalizarAgendamento(AP('d', 'P', 'S1', { Deleted: 'X' })), null);
});
test('porta: chave obrigatoria, so clientes liberados, data validada', async () => {
  assert.equal((await get('/api/recepcao-digital/agenda?tenant=10', null)).status, 401); assert.equal((await get('/api/recepcao-digital/agenda?tenant=10', 'errada')).status, 401);
  assert.equal((await get('/api/recepcao-digital/agenda?tenant=1')).status, 403, 'cliente nao liberado'); assert.equal((await get('/api/recepcao-digital/agenda?tenant=abc')).status, 403); assert.equal((await get('/api/recepcao-digital/agenda?tenant=10&data=2026-02-31')).status, 400);
  assert.equal((await get('/api/recepcao-digital/agenda?tenant=7')).status, 403);
  const app = express(); app.use(criarRouter(deps, { chave: '', tenants: '10' })); const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); }); assert.equal((await fetch(`http://127.0.0.1:${s.address().port}/api/recepcao-digital/agenda?tenant=10`)).status, 503, 'sem chave: desligada'); s.close();
});
test('agenda do dia: normalizada, com catalogo de status e nomes dos profissionais; cache protege o limite do Clinicorp', async () => {
  const j = await (await get('/api/recepcao-digital/agenda?tenant=10&data=2026-12-16')).json();
  assert.equal(j.agenda.length, 2); assert.equal(j.agenda[0].dentista, 'Dra. Ana'); assert.equal(j.agenda[0].statusId, 'S4'); assert.deepEqual(j.status.map((s) => s.nome), ['1-Confirmado', '4-Atendido']); assert.ok(!('Notes' in j.agenda[0]));
  const antes = chamadas.lista.length; for (let i = 0; i < 5; i++) await get('/api/recepcao-digital/agenda?tenant=10&data=2026-12-16'); assert.equal(chamadas.lista.length, antes, 'cache: nenhuma consulta nova ao Clinicorp'); assert.equal(chamadas.status, 1); assert.equal(chamadas.profs, 1);
  assert.equal((await (await get('/api/recepcao-digital/agenda?tenant=12')).json()).agenda.length, 2, 'outro cliente liberado tem o proprio cache');
});
test('uma consulta so: o dia vai em "agenda" e quem tem consulta marcada depois vai em "futuros" (so ids e datas; excluidos fora)', async () => {
  const j = await (await get('/api/recepcao-digital/agenda?tenant=10&data=2026-12-16')).json(); assert.deepEqual(j.futuros, [{ p: 'P1', d: '2027-01-10' }]); assert.equal(j.agenda.length, 2);
  const c = chamadas.lista.at(-1); assert.equal(c.from, '2026-12-16'); assert.ok(c.to > '2027-12-01', 'pede ate +400 dias na mesma chamada');
});
test('limite do Clinicorp (429) vira aviso claro, sem derrubar nada', async () => {
  const novo = express(); novo.use(criarRouter(deps, { chave: 'k-teste', tenants: '10', agora: () => new Date('2026-12-16T15:00:00Z') })); const s = await new Promise((ok) => { const x = novo.listen(0, '127.0.0.1', () => ok(x)); });
  falhar = true; const r = await fetch(`http://127.0.0.1:${s.address().port}/api/recepcao-digital/agenda?tenant=10&data=2026-12-15`, { headers: { Authorization: 'Bearer k-teste' } }); falhar = null; assert.equal(r.status, 429); assert.match((await r.json()).erro, /limite/); s.close();
});

test('clique de uma pessoa (manual=1) usa a via manual do Clinicorp; a rotina automatica usa a via automatica', async () => {
  const usos = []; const marca = (nome) => ({ getAppointmentStatusList: async () => { usos.push(nome); return []; }, listProfessionals: async () => [], listAppointments: async () => { usos.push(nome); return []; } });
  const app = express(); app.use(criarRouter({ clinicorp: marca('auto'), clinicorpManual: marca('manual') }, { chave: 'k-teste', tenants: '10', agora: () => new Date('2026-12-16T15:00:00Z') })); const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const h = { headers: { Authorization: 'Bearer k-teste' } }; const b = `http://127.0.0.1:${s.address().port}/api/recepcao-digital/agenda?tenant=10`;
  await fetch(`${b}&data=2026-12-14`, h); await fetch(`${b}&data=2026-12-15&manual=1`, h); s.close(); assert.ok(usos.includes('auto') && usos.includes('manual'));
});
