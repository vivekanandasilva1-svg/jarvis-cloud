// node --test scripts/teste-cerebro-mae.mjs  (sem banco: o Cerebro de mentira corta etiquetas como o de verdade)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { casarEntradas, sincronizarTenant, tagDaChave } from '../src/cerebroMae.js';

const cortar = (tags) => [...new Set(tags.map((t) => String(t).trim().toLowerCase()))].slice(0, 12).map((t) => t.slice(0, 40));
function cerebroFalso(inicial = []) {
  const linhas = inicial.map((m) => ({ arquivada: false, ...m }));
  return {
    linhas, criadas: 0, atualizadas: 0,
    consultar: async function (sql, p) {
      if (sql.startsWith('SELECT conteudo')) return { rows: linhas.filter((m) => m.id === p[0] && !m.arquivada) };
      return { rows: linhas.flatMap((m) => m.tags.filter((t) => t.startsWith('mae:')).map((tag) => ({ ...m, tag }))) };
    },
    get memoria() {
      return {
        salvarMemoria: async (_t, m) => { const nova = { id: linhas.length + 1, titulo: m.titulo, conteudo: m.conteudo, tags: cortar(m.tags), arquivada: false }; linhas.push(nova); this.criadas += 1; return nova; },
        atualizarMemoria: async (_t, id, c) => { const m = linhas.find((x) => x.id === id); assert.ok(m && !m.arquivada, 'atualizou memoria arquivada'); if (c.tags) m.tags = cortar(c.tags); if (c.titulo) { m.titulo = c.titulo; m.conteudo = c.conteudo; this.atualizadas += 1; } },
      };
    },
  };
}
const longa = 'oca:uma-chave-bem-comprida-que-passa-do-limite-de-quarenta';
const irma = 'oca:uma-chave-bem-comprida-que-passa-do-limite-DIFERENTE';
const entradas = [
  { chave: 'raiz', modulo: 'raiz', titulo: 'Raiz', conteudo: 'r' },
  { chave: longa, modulo: 'oca', data: '2026-12-25', titulo: 'Longa', conteudo: 'a' },
  { chave: irma, modulo: 'oca', data: '2026-12-25', titulo: 'Irma', conteudo: 'b' },
];
const rodar = (c) => sincronizarTenant(1, entradas, { consultar: c.consultar.bind(c), memoria: c.memoria, retrato: async () => 'x' });

test('etiqueta sempre cabe no limite e nao mistura chaves parecidas', () => {
  for (const e of entradas) assert.ok(tagDaChave(e.chave).length <= 40);
  assert.equal(tagDaChave('raiz'), 'mae:raiz');
  assert.notEqual(tagDaChave(longa), tagDaChave(irma));
});

test('sincronizar de novo nao cria nada, mesmo com chave longa', async () => {
  const c = cerebroFalso();
  assert.equal((await rodar(c)).criadas, 3);
  assert.equal((await rodar(c)).criadas, 0);
  assert.equal((await rodar(c)).criadas, 0);
  assert.equal(c.linhas.length, 3);
});

test('copias antigas (etiqueta cortada): reaproveita a mais antiga, troca a etiqueta e nao cria outra', async () => {
  const cortada = `mae:${longa}`.slice(0, 40);
  const c = cerebroFalso([
    { id: 1, titulo: 'Raiz', conteudo: 'r', tags: ['mae:raiz'] },
    { id: 2, titulo: '[2026-12-25] Longa', conteudo: 'a', tags: ['oca', cortada] },
    { id: 3, titulo: '[2026-12-25] Longa', conteudo: 'a', tags: ['oca', cortada] },
    { id: 4, titulo: '[2026-12-25] Irma', conteudo: 'b', tags: ['oca', cortada] },
  ]);
  assert.equal((await rodar(c)).criadas, 0);
  assert.ok(c.linhas[1].tags.includes(tagDaChave(longa)));
  assert.ok(c.linhas[3].tags.includes(tagDaChave(irma)));
  const linhas = (await c.consultar('SELECT m.id', [])).rows;
  const casadas = casarEntradas(entradas, linhas);
  assert.deepEqual(casadas.get(longa).copias.map((x) => x.id), [3]); // so a copia; a irma nao entra
  assert.deepEqual(casadas.get(irma).copias, []);
});

test('memoria arquivada pelo dono nao e recriada nem atualizada', async () => {
  const c = cerebroFalso();
  await rodar(c);
  c.linhas[1].arquivada = true; c.linhas[1].conteudo = 'antigo';
  const r = await rodar(c);
  assert.equal(r.criadas, 0); assert.equal(r.atualizadas, 0); assert.equal(c.linhas.length, 3);
});
