// node --experimental-test-module-mocks --no-warnings scripts/teste-clinicorp-cota.mjs  (sem banco e sem Clinicorp: tudo simulado)
import assert from 'node:assert/strict'; import { mock } from 'node:test'; let n = 0; globalThis.fetch = async () => { n++; return new Response('[]', { status: 200 }); };
mock.module(new URL('../src/tenantConfig.js', import.meta.url).href, { namedExports: { obterClinicorp: async () => ({ apiUser: 'x', apiToken: 'x', subscriberId: 's', defaultBusinessId: 1 }) } });
const c = await import('../src/clinicorp.js'); const consulta = () => c.listAppointments(1, { from: '2026-12-01', to: '2026-12-02' });
const esgota = async (f) => { for (let q = 0; q < 60; q++) try { await f(); } catch (e) { assert.equal(e.status, 429, e.message); return; } assert.fail('nunca parou'); };
await esgota(() => c.comoAutomatico(consulta)); assert.equal(n, 17, 'automatico comum para em 17'); await esgota(() => c.comoAutomatico(consulta, { prioridade: true })); assert.equal(n, 21, 'prioridade usa mais 4 e deixa 4 para o uso manual');
await assert.rejects(c.comoAutomatico(consulta), /reservadas/); await consulta(); assert.equal(n, 22); console.log('Tudo certo.'); process.exit(0);
