// Testes da porta de leitura do Oca Digital Lumia (src/oca.js) com Meta e IA FALSOS - nao toca em conta real nem gasta credito.
// Rodar: node --test scripts/teste-oca.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { criarRouter, baixarCapa, criativos as montarCriativos, obterCapa, TOP_CRIATIVOS, METRICAS_PERMITIDAS, periodoDoMes, analisar } from '../src/oca.js';
import { linkDeVideo } from '../src/ocaYumi.js';
import { normalizarLinha, ACAO_CONVERSA } from '../src/metaMetricas.js';

const CHAVE = 'chave-de-teste-bem-longa-0123456789';
let servidor; let base; let chamadas; let ultimoPrompt; let ultimaIa = null; let metaFalha; let iaFalha; let baixou;

// linha de insights do Meta (formato real da API)
const linha = (o) => ({
  spend: String(o.gasto), impressions: String(o.imp), reach: String(o.alc), frequency: String((o.imp / o.alc).toFixed(2)), clicks: String(o.cliques),
  actions: o.conv ? [{ action_type: ACAO_CONVERSA, value: String(o.conv) }] : [],
  video_p50_watched_actions: [{ value: String(o.v50 || 0) }], video_p75_watched_actions: [{ value: String(o.v75 || 0) }], video_p100_watched_actions: [{ value: String(o.v100 || 0) }],
  ...(o.ad ? { ad_id: o.ad } : {}),
});
const CONTAS = [
  { id: 'act_111', name: 'Conta Secreta A', empresa: 'BM A', account_status: 1 },
  { id: 'act_222', name: 'Conta Secreta B', empresa: 'BM B', account_status: 1 },
];
const INSIGHTS_CONTA = {
  act_111: linha({ gasto: 600, imp: 40000, alc: 20000, cliques: 900, conv: 60, v50: 700, v75: 500, v100: 300 }),
  act_222: linha({ gasto: 400, imp: 30000, alc: 15000, cliques: 600, conv: 20, v50: 400, v75: 300, v100: 100 }),
};
const ANUNCIOS = { // anuncios ATIVOS por conta (com criativo)
  act_111: [
    { id: 'ad1', name: 'Anuncio 1', creative: { id: 'c1', name: 'Criativo Implante', thumbnail_url: 'https://scontent.fbcdn.net/c1.jpg', video_id: 'v1' } },
    // mesmo VIDEO em outro anuncio, mas com id de criativo diferente (acontece ao duplicar o anuncio): tem que juntar
    { id: 'ad2', name: 'Anuncio 2', creative: { id: 'c1b', name: 'Criativo Implante', thumbnail_url: 'https://scontent.fbcdn.net/c1.jpg', object_story_spec: { video_data: { video_id: 'v1' } } } },
    { id: 'ad3', name: 'Anuncio 3', creative: { id: 'c2', name: 'Criativo Lentes', thumbnail_url: 'https://scontent.fbcdn.net/c2.jpg' } },
    { id: 'ad4', name: 'Anuncio 4', creative: { id: 'c3', name: 'Criativo Sem Conversa', thumbnail_url: 'https://evil.example.com/x.jpg' } },
  ],
  act_222: [{ id: 'ad5', name: 'Anuncio 5', creative: { id: 'c4', name: 'Criativo Macae', image_url: 'https://scontent.fbcdn.net/c4.jpg' } }],
};
const INSIGHTS_AD = {
  act_111: [
    linha({ ad: 'ad1', gasto: 100, imp: 10000, alc: 5000, cliques: 200, conv: 20, v50: 300, v75: 200, v100: 100 }),
    linha({ ad: 'ad2', gasto: 100, imp: 8000, alc: 4000, cliques: 150, conv: 10, v50: 200, v75: 150, v100: 80 }),
    linha({ ad: 'ad3', gasto: 90, imp: 9000, alc: 6000, cliques: 160, conv: 25, v50: 100, v75: 50, v100: 20 }),
    linha({ ad: 'ad4', gasto: 50, imp: 4000, alc: 3000, cliques: 40, conv: 0 }),
    linha({ ad: 'adPAUSADO', gasto: 500, imp: 50000, alc: 30000, cliques: 900, conv: 99 }), // nao esta mais ativo: tem que ficar de fora
  ],
  act_222: [linha({ ad: 'ad5', gasto: 80, imp: 7000, alc: 5000, cliques: 120, conv: 5 })],
};
const deps = {
  normalizar: normalizarLinha,
  meta: {
    listAdAccounts: async () => CONTAS,
    getInsights: async (_t, { objectId, level, adIds }) => {
      chamadas++; if (metaFalha) throw new Error(metaFalha);
      if (adIds) { // conjunto de anuncios: alcance SEM repeticao (aqui 80% da soma, como o Meta faria)
        const rs = INSIGHTS_AD[objectId].filter((r) => adIds.includes(r.ad_id));
        const s = (f) => rs.reduce((t, r) => t + Number(r[f]), 0);
        const imp = s('impressions'); const alc = Math.round(s('reach') * 0.8);
        return [linha({ gasto: s('spend'), imp, alc, cliques: s('clicks'), conv: rs.reduce((t, r) => t + Number(r.actions[0]?.value || 0), 0) })];
      }
      return level === 'ad' ? INSIGHTS_AD[objectId] : [INSIGHTS_CONTA[objectId]];
    },
    listarAnunciosAtivosDaConta: async (_t, id) => ANUNCIOS[id],
  },
  baixarCapa: async (url) => { baixou.push(url); return url.includes('evil') ? null : `data:image/jpeg;base64,AAAA`; },
  ia: { messages: { create: async (p) => { if (iaFalha) throw new Error('ia fora'); ultimoPrompt = p.messages[0].content; ultimaIa = p; return { content: [{ type: 'text', text: '**Bom ritmo.** Aposte no primeiro criativo.' }] }; } } },
};

const chamar = (caminho, { metodo = 'GET', corpo, chave = CHAVE } = {}) => fetch(base + caminho, {
  method: metodo, headers: { 'Content-Type': 'application/json', ...(chave ? { Authorization: `Bearer ${chave}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined,
}).then(async (r) => ({ status: r.status, corpo: await r.json() }));
const consulta = (tipo, contas) => chamar('/api/oca/consulta', { metodo: 'POST', corpo: { tipo, contas, unidade: 'Méier' } });

before(async () => {
  const app = express(); app.use(express.json());
  app.use(criarRouter(deps, { chave: CHAVE, tenantId: 1, agora: () => new Date('2026-12-10T15:00:00Z') }));
  await new Promise((ok) => { servidor = app.listen(0, '127.0.0.1', ok); });
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(() => servidor.close());
const zerar = () => { chamadas = 0; ultimoPrompt = ''; metaFalha = ''; iaFalha = false; baixou = []; };

test('autenticacao: sem chave configurada 503; sem chave ou errada 401', async () => {
  zerar();
  const app = express(); app.use(criarRouter(deps, { chave: '' }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/oca/contas`); assert.equal(r.status, 503); s.close();
  assert.equal((await chamar('/api/oca/contas', { chave: '' })).status, 401);
  assert.equal((await chamar('/api/oca/contas', { chave: 'errada' })).status, 401);
  assert.equal((await chamar('/api/oca/contas')).status, 200);
});

test('lista so as contas do tenant, sem token', async () => {
  const r = await chamar('/api/oca/contas');
  assert.deepEqual(r.corpo.contas.map((c) => c.id), ['act_111', 'act_222']);
  assert.ok(!JSON.stringify(r.corpo).toLowerCase().includes('token'));
});

test('valida o pedido e recusa conta de outro cliente', async () => {
  zerar();
  assert.equal((await consulta('xyz', ['act_111'])).status, 400);
  assert.equal((await consulta('relatorio', [])).status, 400);
  assert.equal((await consulta('relatorio', ['111'])).status, 400);
  assert.equal((await consulta('relatorio', ['act_111; DROP'])).status, 400);
  assert.equal((await consulta('relatorio', Array.from({ length: 11 }, (_, i) => `act_${100 + i}`))).status, 400);
  const alheia = await consulta('relatorio', ['act_111', 'act_999999']);
  assert.equal(alheia.status, 403);
  assert.equal(chamadas, 0); // nem chegou a chamar o Meta
});

test('relatorio de uma conta: so as metricas liberadas (sem valor gasto) e a IA recebe so numeros', async () => {
  zerar();
  const r = await consulta('relatorio', ['act_111']);
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.corpo.total).sort(), [...METRICAS_PERMITIDAS].sort());
  assert.equal(r.corpo.total.conversas, 60); assert.equal(r.corpo.total.impressoes, 40000); assert.equal(r.corpo.total.alcance, 20000);
  assert.equal(r.corpo.total.custoPorConversa, 10); assert.equal(r.corpo.total.video100, 300);
  assert.ok(!JSON.stringify(r.corpo).includes('gasto')); // valor gasto so existe na consulta "gasto"
  assert.equal(r.corpo.porConta.length, 0);
  assert.equal(r.corpo.analise, 'Bom ritmo. Aposte no primeiro criativo.'); // markdown removido
  assert.ok(!ultimoPrompt.includes('Conta Secreta')); // nome de conta/anuncio nunca vai para a IA
  assert.match(ultimoPrompt, /Conversas iniciadas: 60/);
  assert.equal(r.corpo.periodo.de, '2026-12-01'); assert.equal(r.corpo.periodo.ate, '2026-12-10');
});

test('relatorio de varias contas: soma o somavel e deixa alcance/frequencia por conta', async () => {
  zerar();
  const r = (await consulta('relatorio', ['act_111', 'act_222'])).corpo;
  assert.equal(r.total.conversas, 80); assert.equal(r.total.impressoes, 70000); assert.equal(r.total.cliques, 1500);
  assert.equal(r.total.custoPorConversa, 12.5); // (600+400)/80
  assert.equal(r.total.alcance, null); assert.equal(r.total.frequencia, null);
  assert.equal(r.alcanceFrequenciaPorConta, true);
  assert.deepEqual(r.porConta.map((c) => [c.nome, c.alcance]), [['Conta Secreta A', 20000], ['Conta Secreta B', 15000]]);
});

test('gasto do mes e media por dia (dia 10 do mes)', async () => {
  zerar();
  const r = (await consulta('gasto', ['act_111', 'act_222'])).corpo;
  assert.equal(r.gasto, 1000); assert.equal(r.dias, 10); assert.equal(r.mediaPorDia, 100);
  assert.equal(r.analise, undefined); assert.equal(ultimoPrompt, ''); // gasto nao usa IA
});

test('criativos: so ativos, agrupa por criativo, ranking por conversas, sem valor gasto', async () => {
  zerar();
  const r = (await consulta('criativos', ['act_111', 'act_222'])).corpo;
  // adPAUSADO (99 conversas) nao esta ativo e fica de fora; c1 junta ad1+ad2; ranking por conversas: 30, 25, 5, 0
  assert.deepEqual(r.criativos.map((c) => c.nome), ['Criativo Implante', 'Criativo Lentes', 'Criativo Macae', 'Criativo Sem Conversa']);
  assert.deepEqual(r.criativos.map((c) => c.posicao), [1, 2, 3, 4]);
  const c1 = r.criativos[0];
  assert.equal(c1.anuncios, 2); assert.equal(c1.alcanceSomado, false); assert.equal(c1.conversas, 30); assert.equal(c1.impressoes, 18000);
  assert.equal(c1.alcance, 7200); assert.equal(c1.frequencia, 2.5); // alcance sem repeticao do conjunto (80% de 9000), nao a soma
  assert.equal(c1.custoPorConversa, 6.67); assert.equal(c1.tipo, 'video'); assert.equal(r.criativos[1].tipo, 'imagem');
  assert.equal(c1.capa, 'data:image/jpeg;base64,AAAA'); assert.equal(r.criativos[3].capa, null); // host nao permitido: sem capa
  assert.ok(baixou.includes('https://scontent.fbcdn.net/c4.jpg')); // sem thumbnail usa a image_url
  for (const c of r.criativos) assert.ok(METRICAS_PERMITIDAS.every((k) => k in c)); // metricas liberadas presentes
  assert.ok(!JSON.stringify(r).includes('"gasto"')); // e nada de valor gasto
  assert.ok(!ultimoPrompt.includes('Criativo Implante')); // nome do criativo nao vai para a IA
  assert.match(ultimoPrompt, /1º \(vídeo\)/);
});

test('conversa do Sonar do dono: exige a chave, modelo fixo (nao escolhido por quem chama), valida tamanho e ferramentas', async () => {
  zerar();
  const corpo = { sistema: 'Voce e o Sonar.', mensagens: [{ role: 'user', content: 'oi' }], tools: [{ name: 'listar_clinicas', description: 'lista', input_schema: { type: 'object', properties: {} } }] };
  assert.equal((await chamar('/api/oca/ia', { metodo: 'POST', corpo, chave: '' })).status, 401);
  const ok = await chamar('/api/oca/ia', { metodo: 'POST', corpo: { ...corpo, model: 'claude-opus-gigante', max_tokens: 99999 } });
  assert.equal(ok.status, 200); assert.ok(Array.isArray(ok.corpo.content));
  assert.equal(ultimaIa.model, 'claude-sonnet-5-5'); assert.equal(ultimaIa.max_tokens, 1200); // quem chama nao escolhe modelo nem teto
  assert.equal(ultimaIa.tools[0].name, 'listar_clinicas'); assert.equal(ultimaIa._uso.modulo, 'oca');
  const ruins = [{ ...corpo, sistema: '' }, { ...corpo, mensagens: [] }, { ...corpo, mensagens: [{ role: 'system', content: 'x' }] },
    { ...corpo, tools: [{ name: 'Nome Ruim!', description: 'x', input_schema: {} }] }, { ...corpo, mensagens: [{ role: 'user', content: 'x'.repeat(60001) }] }];
  for (const b of ruins) assert.equal((await chamar('/api/oca/ia', { metodo: 'POST', corpo: b })).status, 400);
  const blocos = await chamar('/api/oca/ia', { metodo: 'POST', corpo: { ...corpo, mensagens: [{ role: 'user', content: 'oi' }, { role: 'assistant', content: [{ type: 'tool_use', id: 't1', name: 'listar_clinicas', input: {} }] }, { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '[]' }] }] } });
  assert.equal(blocos.status, 200);
});

test('relatorio do dia: periodo de hoje, mostra o valor gasto (total e por conta); o do mes continua sem gasto', async () => {
  zerar();
  const um = (await consulta('relatorio_dia', ['act_111'])).corpo;
  assert.equal(um.tipo, 'relatorio_dia'); assert.deepEqual(um.periodo, { de: '2026-12-10', ate: '2026-12-10', dias: 1, rotulo: 'Hoje (10/12)' });
  assert.equal(um.total.gasto, 600); assert.equal(um.total.conversas, 60); assert.equal(um.total.custoPorConversa, 10);
  const dois = (await consulta('relatorio_dia', ['act_111', 'act_222'])).corpo;
  assert.equal(dois.total.gasto, 1000); assert.equal(dois.total.alcance, null);
  assert.deepEqual(dois.porConta.map((c) => c.gasto), [600, 400]);
  assert.match(ultimoPrompt, /Dados parciais/); assert.match(ultimoPrompt, /Valor gasto hoje: R\$ 1000/);
  assert.ok(!ultimoPrompt.includes('Conta Secreta')); // IA so recebe numeros
  const mes = (await consulta('relatorio', ['act_111'])).corpo;
  assert.equal(mes.total.gasto, undefined); assert.equal(mes.periodo.de, '2026-12-01');
});

test('criativos: duplicatas do mesmo post do Instagram juntam mesmo com video_id e criativo diferentes', async () => {
  zerar();
  const mk = (id, vid) => ({ id, name: 'X', creative: { id: `c${id}`, name: 'Implante', video_id: vid, source_instagram_media_id: 'IG1', thumbnail_url: 'https://scontent.fbcdn.net/z.jpg' } });
  const ads = [mk('p1', 'V1'), mk('p2', 'V2'), mk('p3', 'V3'), { id: 'p4', name: 'Y', creative: { id: 'cp4', name: 'Outro', video_id: 'V9', source_instagram_media_id: 'IG2', thumbnail_url: 'https://scontent.fbcdn.net/w.jpg' } }];
  const rows = [linha({ ad: 'p1', gasto: 10, imp: 1000, alc: 800, cliques: 20, conv: 15 }), linha({ ad: 'p2', gasto: 10, imp: 1000, alc: 700, cliques: 10, conv: 7 }), linha({ ad: 'p3', gasto: 10, imp: 500, alc: 400, cliques: 5, conv: 7 }), linha({ ad: 'p4', gasto: 10, imp: 500, alc: 400, cliques: 5, conv: 2 })];
  const d2 = { ...deps, meta: { ...deps.meta, listarAnunciosAtivosDaConta: async () => ads, getInsights: async (_t, o) => (o.adIds ? [linha({ gasto: 30, imp: 2500, alc: 1500, cliques: 35, conv: 29 })] : rows) } };
  const app = express(); app.use(express.json()); app.use(criarRouter(d2, { chave: CHAVE, tenantId: 1 }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/oca/consulta`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CHAVE}` }, body: JSON.stringify({ tipo: 'criativos', contas: ['act_111'] }) }).then((x) => x.json());
  s.close();
  assert.equal(r.criativos.length, 2);
  assert.equal(r.criativos[0].anuncios, 3); assert.equal(r.criativos[0].conversas, 29); assert.equal(r.criativos[0].impressoes, 2500); assert.equal(r.criativos[0].alcance, 1500);
  assert.equal(r.criativos[1].anuncios, 1);
});

test('criativos: imagens com o mesmo arquivo juntam; se o alcance exato falhar, cai na soma marcada', async () => {
  zerar();
  const ads = [
    { id: 'i1', name: 'A', creative: { id: 'x1', name: 'Foto', image_hash: 'h1', thumbnail_url: 'https://scontent.fbcdn.net/x.jpg' } },
    { id: 'i2', name: 'B', creative: { id: 'x2', name: 'Foto', asset_feed_spec: { images: [{ hash: 'h1' }] }, thumbnail_url: 'https://scontent.fbcdn.net/x.jpg' } },
    { id: 'i3', name: 'C', creative: { id: 'x3', name: 'Outra', image_hash: 'h2', thumbnail_url: 'https://scontent.fbcdn.net/y.jpg' } },
  ];
  const rows = [linha({ ad: 'i1', gasto: 10, imp: 1000, alc: 800, cliques: 20, conv: 3 }), linha({ ad: 'i2', gasto: 10, imp: 1000, alc: 700, cliques: 10, conv: 2 }), linha({ ad: 'i3', gasto: 10, imp: 500, alc: 400, cliques: 5, conv: 1 })];
  const d2 = { ...deps, meta: { ...deps.meta, listarAnunciosAtivosDaConta: async () => ads, getInsights: async (_t, o) => { if (o.adIds) throw new Error('falhou'); return rows; } } };
  const app = express(); app.use(express.json()); app.use(criarRouter(d2, { chave: CHAVE, tenantId: 1 }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/oca/consulta`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CHAVE}` }, body: JSON.stringify({ tipo: 'criativos', contas: ['act_111'] }) }).then((x) => x.json());
  s.close();
  assert.equal(r.criativos.length, 2);
  assert.equal(r.criativos[0].tipo, 'imagem'); assert.equal(r.criativos[0].anuncios, 2); assert.equal(r.criativos[0].conversas, 5);
  assert.equal(r.criativos[0].alcance, 1500); assert.equal(r.criativos[0].alcanceSomado, true);
});

test('criativos: devolve no maximo 10', async () => {
  zerar();
  const muitos = Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, name: `A${i}`, creative: { id: `cm${i}`, name: `C${i}`, thumbnail_url: 'https://scontent.fbcdn.net/x.jpg' } }));
  const d2 = { ...deps, meta: { ...deps.meta, listarAnunciosAtivosDaConta: async () => muitos, getInsights: async () => muitos.map((a, i) => linha({ ad: a.id, gasto: 10, imp: 1000, alc: 800, cliques: 20, conv: i })) } };
  const app = express(); app.use(express.json()); app.use(criarRouter(d2, { chave: CHAVE, tenantId: 1 }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/oca/consulta`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CHAVE}` }, body: JSON.stringify({ tipo: 'criativos', contas: ['act_111'] }) }).then((x) => x.json());
  s.close();
  assert.equal(r.criativos.length, 10); assert.deepEqual(r.criativos.map((c) => c.conversas), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
});

test('baixarCapa: so https de host do Meta, so imagem, com limite de tamanho', async () => {
  const ok = (tipo, tam = 10) => async () => ({ ok: true, headers: { get: () => tipo }, arrayBuffer: async () => new Uint8Array(tam).buffer });
  assert.match(await baixarCapa('https://scontent.fbcdn.net/a.jpg', ok('image/jpeg')), /^data:image\/jpeg;base64,/);
  assert.equal(await baixarCapa('http://scontent.fbcdn.net/a.jpg', ok('image/jpeg')), null); // sem https
  assert.equal(await baixarCapa('https://evil.example.com/a.jpg', ok('image/jpeg')), null); // host de fora (SSRF)
  assert.equal(await baixarCapa('https://fbcdn.net.evil.com/a.jpg', ok('image/jpeg')), null); // truque de dominio parecido
  assert.equal(await baixarCapa('https://scontent.fbcdn.net/a.html', ok('text/html')), null); // nao e imagem
  assert.equal(await baixarCapa('https://scontent.fbcdn.net/a.jpg', ok('image/jpeg', 2_000_000)), null); // grande demais
  assert.equal(await baixarCapa('lixo', ok('image/jpeg')), null);
  assert.equal(await baixarCapa('https://scontent.fbcdn.net/a.jpg', async () => { throw new Error('rede'); }), null);
});

test('IA fora do ar: a consulta continua valendo, so sem a analise', async () => {
  zerar(); iaFalha = true;
  const r = await consulta('relatorio', ['act_222']);
  assert.equal(r.status, 200); assert.equal(r.corpo.analise, null); assert.equal(r.corpo.total.conversas, 20);
});

test('falha do Meta: erro amigavel, sem vazar detalhe/token, e nao fica em cache', async () => {
  zerar(); metaFalha = 'Invalid OAuth access token EAAB-SEGREDO-123';
  const r = await consulta('criativos', ['act_222']);
  assert.equal(r.status, 502);
  assert.ok(!JSON.stringify(r.corpo).includes('SEGREDO')); assert.match(r.corpo.erro, /Não consegui consultar o Meta/);
  metaFalha = '';
  assert.equal((await consulta('criativos', ['act_222'])).status, 200); // a falha nao foi guardada
});

test('cache de 10 min: a mesma consulta nao chama o Meta de novo', async () => {
  zerar();
  const a = await consulta('gasto', ['act_111']); const c1 = chamadas;
  const b = await consulta('gasto', ['act_111']);
  assert.equal(c1, 1); assert.equal(chamadas, 1); assert.deepEqual(a.corpo, b.corpo);
  await consulta('gasto', ['act_222']); assert.equal(chamadas, 2); // outra conta: consulta nova
});

test('periodo do mes', () => {
  assert.deepEqual(periodoDoMes('2026-12-10'), { de: '2026-12-01', ate: '2026-12-10', dias: 10, rotulo: 'Este mês (de 01/12 até hoje)' });
  assert.equal(periodoDoMes('2027-03-31').dias, 31);
});


// ---------- envio de WhatsApp ----------
async function comZap(enviar, extra = {}) {
  const app = express(); app.use(express.json());
  app.use(criarRouter({ ...deps, enviarWhatsapp: enviar, ehSemWhatsapp: (e) => /exists/.test(e.message), ...extra }, { chave: CHAVE, tenantId: 7, agora: () => new Date('2026-12-10T15:00:00Z') }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const enviar2 = (corpo, chave = CHAVE) => fetch(`http://127.0.0.1:${s.address().port}/api/oca/whatsapp`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(chave ? { Authorization: `Bearer ${chave}` } : {}) }, body: JSON.stringify(corpo) }).then(async (r) => ({ status: r.status, corpo: await r.json() }));
  return { enviar: enviar2, base: `http://127.0.0.1:${s.address().port}`, fechar: () => s.close() };
}

test('whatsapp: exige a chave, valida numero e texto, e manda pelo tenant dono', async () => {
  const mandados = [];
  const z = await comZap(async (tenant, numero, texto) => { mandados.push({ tenant, numero, texto }); });
  assert.equal((await z.enviar({ numero: '5521988887777', mensagem: 'oi' }, '')).status, 401);
  assert.equal((await z.enviar({ numero: '5521988887777', mensagem: 'oi' }, 'errada')).status, 401);
  assert.equal((await z.enviar({ numero: '21988887777', mensagem: 'oi' })).status, 400); // sem DDI
  assert.equal((await z.enviar({ numero: '5521', mensagem: 'oi' })).status, 400);
  assert.equal((await z.enviar({ numero: '5521988887777', mensagem: '' })).status, 400);
  assert.equal((await z.enviar({ numero: '5521988887777', mensagem: 'x'.repeat(1501) })).status, 400);
  assert.equal(mandados.length, 0);
  const ok = await z.enviar({ numero: '+55 (21) 98888-7777', mensagem: '  Olá!  ' });
  assert.equal(ok.status, 200); assert.deepEqual(mandados, [{ tenant: 7, numero: '5521988887777', texto: 'Olá!' }]);
  z.fechar();
});

test('grupos de WhatsApp: lista so os grupos do numero e so envia para grupo conhecido', async () => {
  const mandados = [];
  const GRUPO = '120363041234567890@g.us';
  const z = await comZap(async (tenant, numero, texto) => { mandados.push({ tenant, numero, texto }); }, { listarGrupos: async () => [{ id: GRUPO, nome: 'Vamos Sorrir Méier', participantes: 7 }, { id: '120363000000000002@g.us', nome: 'Alfa', participantes: 3 }] });
  const lista = await fetch(`${z.base}/api/oca/grupos`, { headers: { Authorization: `Bearer ${CHAVE}` } });
  assert.equal(lista.status, 200); const j = await lista.json();
  assert.deepEqual(j.grupos.map((g) => g.nome), ['Alfa', 'Vamos Sorrir Méier']); assert.deepEqual(Object.keys(j.grupos[0]).sort(), ['id', 'nome', 'participantes']); // sem telefones
  assert.equal((await fetch(`${z.base}/api/oca/grupos`)).status, 401);
  assert.equal((await z.enviar({ numero: GRUPO, mensagem: 'Roteiro pronto!' })).status, 200);
  assert.deepEqual(mandados, [{ tenant: 7, numero: GRUPO, texto: 'Roteiro pronto!' }]);
  assert.equal((await z.enviar({ numero: '120363099999999999@g.us', mensagem: 'x' })).status, 403); // grupo que o numero nao conhece
  assert.equal((await z.enviar({ numero: 'abc@g.us', mensagem: 'x' })).status, 400); // formato invalido
  assert.equal((await z.enviar({ numero: GRUPO, mensagem: '' })).status, 400);
  assert.equal(mandados.length, 1);
  z.fechar();
  const zq = await comZap(async () => {}, { listarGrupos: async () => { throw new Error('Evolution 500 apikey=SEGREDO'); } });
  const falha = await fetch(`${zq.base}/api/oca/grupos`, { headers: { Authorization: `Bearer ${CHAVE}` } });
  assert.equal(falha.status, 502); assert.ok(!(await falha.text()).includes('SEGREDO')); zq.fechar();
});

test('whatsapp: erro amigavel (sem vazar detalhe), numero sem WhatsApp e limite por minuto', async () => {
  const z = await comZap(async () => { throw new Error('Evolution 500 apikey=SEGREDO'); });
  const r = await z.enviar({ numero: '5521988887777', mensagem: 'oi' });
  assert.equal(r.status, 502); assert.ok(!JSON.stringify(r.corpo).includes('SEGREDO')); z.fechar();
  const z2 = await comZap(async () => { throw new Error('{"exists":false}'); });
  const r2 = await z2.enviar({ numero: '5521988887777', mensagem: 'oi' }); assert.equal(r2.status, 400); assert.match(r2.corpo.erro, /não tem WhatsApp/); z2.fechar();
  const z3 = await comZap(async () => {});
  let ultimo; for (let i = 0; i < 21; i++) ultimo = await z3.enviar({ numero: '5521988887777', mensagem: `m${i}` });
  assert.equal(ultimo.status, 429); z3.fechar();
  const z4 = await comZap(undefined); const sem = await z4.enviar({ numero: '5521988887777', mensagem: 'oi' }); assert.equal(sem.status, 501); z4.fechar();
});


// ---------- envio de ARQUIVO (PDF, imagem, video, audio) ----------
const PDF_B = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(400, 1)]);
const JPG_B = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400, 2)]);
const MP3_B = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(400, 3)]);
async function comAnexo(enviarAnexo, extra = {}) {
  const z = await comZap(async () => {}, { enviarAnexo, ...extra });
  const mandar = (numero, tipo, mime, corpo, cab = {}, chave = CHAVE) => fetch(`${z.base}/api/oca/whatsapp-anexo`, {
    method: 'POST', body: corpo,
    headers: { 'Content-Type': mime, 'X-Numero': numero, 'X-Tipo': tipo, 'X-Nome': encodeURIComponent('Cartilha Dezembro ç.pdf'), 'X-Legenda': encodeURIComponent('Olá, tudo bem?'), ...(chave ? { Authorization: `Bearer ${chave}` } : {}), ...cab },
  }).then(async (r) => ({ status: r.status, corpo: await r.json().catch(() => ({})) }));
  return { ...z, mandar };
}

test('arquivo: exige a chave, valida numero, tipo, tamanho e o conteudo real antes de mandar', async () => {
  const mandados = [];
  const z = await comAnexo(async (tenant, numero, a) => { mandados.push({ tenant, numero, a }); });
  const N = '5521988887777';
  assert.equal((await z.mandar(N, 'document', 'application/pdf', PDF_B, {}, '')).status, 401);
  assert.equal((await z.mandar(N, 'document', 'application/pdf', PDF_B, {}, 'errada')).status, 401);
  assert.equal((await z.mandar('21988887777', 'document', 'application/pdf', PDF_B)).status, 400); // sem DDI
  assert.equal((await z.mandar(N, 'document', 'application/x-msdownload', PDF_B)).status, 400); // tipo nao aceito
  assert.equal((await z.mandar(N, 'video', 'application/pdf', PDF_B)).status, 400); // tipo e mimetype nao combinam
  assert.equal((await z.mandar(N, 'document', 'application/pdf', JPG_B)).status, 400); // diz PDF, o conteudo e imagem
  assert.equal((await z.mandar(N, 'document', 'application/pdf', Buffer.alloc(0))).status, 400);
  assert.equal((await z.mandar(N, 'image', 'image/jpeg', Buffer.concat([JPG_B, Buffer.alloc(17 * 1024 * 1024)]))).status, 413); // imagem: ate 16 MB
  assert.equal((await z.mandar(N, 'document', 'application/pdf', PDF_B, { 'X-Legenda': encodeURIComponent('x'.repeat(1025)) })).status, 400);
  assert.equal(mandados.length, 0);
  const ok = await z.mandar(N, 'document', 'application/pdf', PDF_B);
  assert.equal(ok.status, 200);
  assert.equal(mandados.length, 1); assert.equal(mandados[0].tenant, 7); assert.equal(mandados[0].numero, N);
  assert.deepEqual({ ...mandados[0].a, base64: undefined }, { tipo: 'document', mimetype: 'application/pdf', nome: 'Cartilha Dezembro ç.pdf', legenda: 'Olá, tudo bem?', base64: undefined });
  assert.ok(Buffer.from(mandados[0].a.base64, 'base64').equals(PDF_B));
  assert.equal((await z.mandar(N, 'audio', 'audio/mpeg', MP3_B)).status, 200);
  z.fechar();
});

test('arquivo: grupo so se o numero da Lumia esta nele; sem WhatsApp = 400; falha = 502 sem vazar o motivo; sem suporte = 501', async () => {
  const GRUPO = '120363041234567890@g.us';
  const mandados = [];
  const z = await comAnexo(async (tenant, numero) => { mandados.push(numero); }, { listarGrupos: async () => [{ id: GRUPO, nome: 'A', participantes: 3 }] });
  assert.equal((await z.mandar('120363099999999999@g.us', 'image', 'image/jpeg', JPG_B)).status, 403);
  assert.equal(mandados.length, 0);
  assert.equal((await z.mandar(GRUPO, 'image', 'image/jpeg', JPG_B)).status, 200); assert.deepEqual(mandados, [GRUPO]);
  z.fechar();
  const semZap = await comAnexo(async () => { throw new Error('{"exists":false}'); });
  assert.equal((await semZap.mandar('5521988887777', 'image', 'image/jpeg', JPG_B)).status, 400); semZap.fechar();
  const falha = await comAnexo(async () => { throw new Error('token EAAB-SEGREDO'); });
  const r = await falha.mandar('5521988887777', 'image', 'image/jpeg', JPG_B);
  assert.equal(r.status, 502); assert.ok(!JSON.stringify(r.corpo).includes('SEGREDO')); falha.fechar();
  const sem = await comZap(async () => {}); // sem enviarAnexo nas dependencias
  const r2 = await fetch(`${sem.base}/api/oca/whatsapp-anexo`, { method: 'POST', body: JPG_B, headers: { 'Content-Type': 'image/jpeg', 'X-Numero': '5521988887777', 'X-Tipo': 'image', Authorization: `Bearer ${CHAVE}` } });
  assert.equal(r2.status, 501); sem.fechar();
});

test('arquivo: limite de 12 por minuto', async () => {
  const z = await comAnexo(async () => {});
  for (let i = 0; i < 12; i++) assert.equal((await z.mandar('5521988887777', 'image', 'image/jpeg', JPG_B)).status, 200);
  assert.equal((await z.mandar('5521988887777', 'image', 'image/jpeg', JPG_B)).status, 429);
  z.fechar();
});

test('arquivo: video de ate 50 MB; acima disso 413; arquivo grande so um por vez', async () => {
  const MP4_B = (mb) => Buffer.concat([Buffer.alloc(4), Buffer.from('ftypisom'), Buffer.alloc(mb * 1024 * 1024)]);
  let solta; const prende = new Promise((r) => { solta = r; }); let primeiro = true;
  const z = await comAnexo(async () => { if (primeiro) { primeiro = false; await prende; } });
  const N = '5521988887777';
  assert.equal((await z.mandar(N, 'video', 'video/mp4', MP4_B(51))).status, 413); // passa de 50 MB
  const grande1 = z.mandar(N, 'video', 'video/mp4', MP4_B(40)); // fica "enviando" ate soltarmos
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal((await z.mandar(N, 'video', 'video/mp4', MP4_B(20))).status, 429); // outro grande ao mesmo tempo: recusado
  assert.equal((await z.mandar(N, 'image', 'image/jpeg', JPG_B)).status, 200); // pequeno passa
  solta(); assert.equal((await grande1).status, 200);
  assert.equal((await z.mandar(N, 'video', 'video/mp4', MP4_B(20))).status, 200); // liberado de novo
  z.fechar();
});

test('criativos: top 10 (nao 5), do melhor para o pior; so 3 ativos = 3; a capa tenta os outros anuncios do mesmo criativo', async () => {
  assert.equal(TOP_CRIATIVOS, 10);
  const ads = []; const linhas = [];
  for (let i = 1; i <= 12; i++) {
    ads.push({ id: `a${i}`, name: `Ad ${i}`, creative: { id: `c${i}`, name: `Criativo ${i}`, thumbnail_url: `https://scontent.fbcdn.net/${i}.jpg`, video_id: `v${i}` } });
    linhas.push(linha({ ad: `a${i}`, gasto: 10, imp: 1000, alc: 800, cliques: 10, conv: i }));
  }
  // o criativo 12 (o melhor) roda em 2 anuncios: o 1o tem a capa quebrada, o 2o tem capa boa
  ads.push({ id: 'a12b', name: 'Ad 12b', creative: { id: 'c12b', name: 'Criativo 12', thumbnail_url: 'https://scontent.fbcdn.net/12b.jpg', video_id: 'v12' } });
  linhas.push(linha({ ad: 'a12b', gasto: 10, imp: 1000, alc: 800, cliques: 10, conv: 1 }));
  const tentadas = [];
  const deps2 = {
    normalizar: normalizarLinha,
    baixarCapa: async (u) => { tentadas.push(u); return u.endsWith('/12.jpg') ? null : `data:image/jpeg;base64,${u.split('/').pop()}`; },
    meta: {
      listarAnunciosAtivosDaConta: async () => ads,
      getInsights: async (_t, o) => (o.adIds ? [linha({ gasto: 20, imp: 2000, alc: 1500, cliques: 20, conv: 13 })] : o.level === 'ad' ? linhas : []),
    },
  };
  const per = periodoDoMes('2026-12-10');
  const r = await montarCriativos(deps2, 7, ['act_1'], per, new Map([['act_1', 'Conta']]));
  assert.equal(r.criativos.length, 10); // 12 criativos ativos: so os 10 melhores
  assert.deepEqual(r.criativos.map((c) => c.posicao), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(r.criativos.map((c) => c.conversas), [13, 11, 10, 9, 8, 7, 6, 5, 4, 3]); // do melhor para o pior
  assert.equal(r.criativos[0].anuncios, 2);
  assert.equal(r.criativos[0].capa, 'data:image/jpeg;base64,12b.jpg'); // a capa quebrada nao deixou o criativo sem imagem
  assert.ok(r.criativos.every((c) => c.capa));
  // menos de 10 ativos: manda so os que existem
  deps2.meta.listarAnunciosAtivosDaConta = async () => ads.slice(0, 3);
  const poucos = await montarCriativos(deps2, 7, ['act_1'], per, new Map());
  assert.deepEqual(poucos.criativos.map((c) => c.conversas), [3, 2, 1]);
  // obterCapa: nada falha de vez; sem URL = sem capa; se todas falham, tenta a 1a mais uma vez
  assert.equal(await obterCapa([], async () => 'x'), null);
  let n = 0; assert.equal(await obterCapa(['u1', 'u2'], async () => (++n === 3 ? 'ok' : null)), 'ok'); assert.equal(n, 3);
});

// ---------------- Yumi: conversa longa, pesquisa na web e imagem (IA e Gemini FALSOS) ----------------
test('Yumi: portas exigem a chave, escolhem modelo/ferramentas no servidor, pesquisa so devolve link que a busca trouxe e imagem valida entrada', async () => {
  const chamadasIa = []; const imagens = [];
  const d3 = {
    ...deps, tenantId: 1,
    ia: { messages: { create: async (p) => {
      chamadasIa.push(p);
      if (p.tools?.some((t) => t.name === 'web_search')) {
        return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Padrão: gancho em pergunta e prova social.' }, { type: 'web_search_tool_result', content: [
          { url: 'https://www.instagram.com/reel/abcde/', title: 'Reel de exemplo' }, { url: 'javascript:alert(1)', title: 'malicioso' }, { url: 'https://www.facebook.com/ads/library/?id=1', title: 'Anúncio exemplo' }] }] };
      }
      if (!p.tools && /Páginas encontradas/.test(p.messages[0].content)) return { content: [{ type: 'text', text: '{"resumo":"Gancho forte funciona.","achados":[{"n":1,"por_que":"retenção","aprendizado":"adaptar"},{"n":99,"por_que":"inventado"},{"n":2,"por_que":"prova"}]}' }] };
      return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Oi, eu sou a Yumi.' }] };
    } } },
    gerarImagem: async (p) => { imagens.push(p); return { base64: Buffer.from('imagem').toString('base64'), mimetype: 'image/png', modelo: 'gemini-teste' }; },
  };
  const app = express(); app.use(express.json({ limit: '20mb' })); app.use(criarRouter(d3, { chave: CHAVE, tenantId: 1, agora: () => new Date('2026-12-10T15:00:00Z') }));
  const srv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); }); const b = `http://127.0.0.1:${srv.address().port}`;
  const ch = (c, corpo, chave = CHAVE) => fetch(b + c, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(chave ? { Authorization: `Bearer ${chave}` } : {}) }, body: JSON.stringify(corpo) }).then(async (r) => ({ status: r.status, corpo: await r.json() }));
  try {
    for (const c of ['/api/oca/yumi', '/api/oca/pesquisar', '/api/oca/imagem']) { assert.equal((await ch(c, {}, '')).status, 401); assert.equal((await ch(c, {}, 'errada')).status, 401); }
    // conversa: modelo e teto de tokens SAO DO SERVIDOR; ferramenta de servidor (busca/codigo) escolhida de fora e recusada; anexos so imagem/PDF de verdade
    const msg = [{ role: 'user', content: 'oi' }];
    const ok = await ch('/api/oca/yumi', { sistema: 'Você é a Yumi', mensagens: msg, model: 'modelo-caro', max_tokens: 99999 });
    assert.equal(ok.status, 200); assert.equal(chamadasIa.at(-1).model, 'claude-sonnet-5-5'); assert.equal(chamadasIa.at(-1).max_tokens, 8000); assert.equal(ok.corpo.content[0].text, 'Oi, eu sou a Yumi.');
    assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: msg, tools: [{ type: 'web_search_20260209', name: 'web_search', description: 'x', input_schema: {} }] })).status, 400);
    assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: msg, tools: [{ name: 'entregar_roteiro', description: 'salva', input_schema: { type: 'object' } }] })).status, 200);
    const img = { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } }; const pdf = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'AAAA' } };
    assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: [{ role: 'user', content: [img, pdf, { type: 'text', text: 'modele' }] }] })).status, 200);
    assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: [{ role: 'user', content: [{ type: 'image', source: { type: 'url', url: 'https://x.com/a.png' } }] }] })).status, 400); // so base64
    assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/svg+xml', data: 'AAAA' } }] }] })).status, 400);
    assert.equal((await ch('/api/oca/yumi', { sistema: '', mensagens: msg })).status, 400); assert.equal((await ch('/api/oca/yumi', { sistema: 'x', mensagens: [{ role: 'system', content: 'x' }] })).status, 400);
    // pesquisa: dominios decididos aqui; so links que a busca devolveu (sem javascript:, sem numero inventado)
    const p = await ch('/api/oca/pesquisar', { consulta: 'Reels de implante dentário', fontes: ['redes', 'bibliotecas'] });
    assert.equal(p.status, 200); assert.deepEqual(p.corpo.achados.map((a) => a.url), ['https://www.instagram.com/reel/abcde/', 'https://www.facebook.com/ads/library/?id=1']);
    assert.match(p.corpo.resumo, /Gancho forte/); assert.equal(p.corpo.achados[0].fonte, 'instagram.com');
    const busca = chamadasIa.find((c) => c.tools?.some((t) => t.name === 'web_search')).tools[0];
    assert.ok(busca.allowed_domains.includes('instagram.com') && busca.allowed_domains.includes('adstransparency.google.com')); assert.ok(busca.max_uses <= 6);
    await ch('/api/oca/pesquisar', { consulta: 'tendências de anúncios para clínicas', fontes: ['web'] });
    assert.equal(chamadasIa.filter((c) => c.tools?.some((t) => t.name === 'web_search')).at(-1).tools[0].allowed_domains, undefined);
    assert.equal((await ch('/api/oca/pesquisar', { consulta: 'ab' })).status, 400);
    // so_videos: perfil, pagina e hashtag ficam de fora antes mesmo de o modelo escolher
    const antes = chamadasIa.length;
    const v = await ch('/api/oca/pesquisar', { consulta: 'Anúncios de implante dentário', so_videos: true });
    assert.equal(v.status, 200); assert.deepEqual(v.corpo.achados.map((a) => a.url), ['https://www.instagram.com/reel/abcde/', 'https://www.facebook.com/ads/library/?id=1']);
    const buscaV = chamadasIa.slice(antes).find((c) => c.tools?.some((x) => x.name === 'web_search'));
    assert.ok(buscaV.tools[0].allowed_domains.includes('instagram.com/reel') && !buscaV.tools[0].allowed_domains.includes('instagram.com'));
    assert.match(buscaV.messages[0].content, /nunca perfil/);
    for (const u of ['https://www.instagram.com/implantes.br/', 'https://www.facebook.com/ClinicaX', 'https://www.tiktok.com/@clinica', 'https://www.tiktok.com/discover/implante', 'https://www.youtube.com/@canal', 'https://www.facebook.com/ads/library/?q=implante']) assert.equal(linkDeVideo(u), false, u);
    for (const u of ['https://www.instagram.com/clinica/reel/Cx12abc/', 'https://www.tiktok.com/@clinica/video/7300000000000000000', 'https://youtube.com/shorts/abc123XYZ', 'https://www.youtube.com/watch?v=abc123XYZ', 'https://www.facebook.com/clinica/videos/123456789', 'https://fb.watch/abc123/']) assert.equal(linkDeVideo(u), true, u);
    // imagem: valida descricao/proporcao/referencias e entrega o que o Gemini devolveu
    assert.equal((await ch('/api/oca/imagem', { prompt: 'curto' })).status, 400);
    assert.equal((await ch('/api/oca/imagem', { prompt: 'Sorriso natural em consultório claro', referencias: [{ mimetype: 'text/html', base64: 'AA' }] })).status, 400);
    const im = await ch('/api/oca/imagem', { prompt: 'Sorriso natural em consultório claro, luz suave', proporcao: '3:7', tamanho: '4k', referencias: [{ mimetype: 'image/png', base64: 'AAAA' }] });
    assert.equal(im.status, 200); assert.equal(im.corpo.modelo, 'gemini-teste'); assert.equal(imagens[0].proporcao, '1:1'); assert.equal(imagens[0].tamanho, '4K'); assert.equal(imagens[0].referencias.length, 1);
  } finally { srv.close(); }
});

test('videos: todos os ativos (nao so 10), so video, somados entre conjuntos e campanhas, do melhor para o pior, com todas as paginas', async () => {
  const ads = []; const rows = [];
  for (let i = 1; i <= 14; i++) {
    ads.push({ id: `v${i}`, name: `Video ${i}`, creative: { id: `c${i}`, source_instagram_media_id: `m${i}`, video_id: `vid${i}` } });
    rows.push({ ...linha({ gasto: 10, imp: 100, alc: 80, cliques: 2, conv: i }), ad_id: `v${i}`, adset_id: 's1', campaign_id: 'k1' });
  }
  // o video 1 repetido em outro conjunto de outra campanha: soma 40 conversas e passa para o primeiro lugar
  ads.push({ id: 'rep', name: 'Video 1 copia', creative: { id: 'cx', source_instagram_media_id: 'm1', video_id: 'outro' } });
  rows.push({ ...linha({ gasto: 10, imp: 100, alc: 80, cliques: 2, conv: 39 }), ad_id: 'rep', adset_id: 's2', campaign_id: 'k2' });
  ads.push({ id: 'img', name: 'Imagem', creative: { id: 'ci', image_hash: 'h1' } });
  rows.push({ ...linha({ gasto: 10, imp: 100, alc: 80, cliques: 2, conv: 99 }), ad_id: 'img', adset_id: 's1', campaign_id: 'k1' });
  let pediuTodas = false;
  const d2 = { ...deps, meta: { ...deps.meta, listarAnunciosAtivosDaConta: async () => ads, getInsights: async (_t, o) => { if (o.adIds) throw new Error('sem alcance exato'); pediuTodas = o.todasPaginas === true; return rows; } } };
  const r = await montarCriativos(d2, 1, ['act_111'], periodoDoMes('2026-12-10'), new Map(), { soVideos: true, limite: 60 });
  assert.ok(pediuTodas);
  assert.equal(r.tipo, 'videos'); assert.equal(r.criativos.length, 14); // a imagem fica de fora
  assert.equal(r.criativos[0].nome, 'Video 1'); assert.equal(r.criativos[0].conversas, 40);
  assert.deepEqual([r.criativos[0].anuncios, r.criativos[0].conjuntos, r.criativos[0].campanhas], [2, 2, 2]);
  assert.equal(r.criativos.at(-1).conversas, 2); // o pior por ultimo
  const top = await montarCriativos(d2, 1, ['act_111'], periodoDoMes('2026-12-10'), new Map());
  assert.equal(top.criativos.length, 10); assert.equal(top.criativos[0].nome, 'Imagem'); // o top 10 continua igual
});

test('relatorio do dia com semGasto: o valor gasto nao sai na resposta nem vai para a IA', async () => {
  const prompts = [];
  const d2 = { ...deps, ia: { messages: { create: async (p) => { prompts.push(p.messages[0].content); return { content: [{ type: 'text', text: 'ok' }] }; } } } };
  const app = express(); app.use(express.json()); app.use(criarRouter(d2, { chave: CHAVE, tenantId: 1 }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const pedir = (extra) => fetch(`http://127.0.0.1:${s.address().port}/api/oca/consulta`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CHAVE}` }, body: JSON.stringify({ tipo: 'relatorio_dia', contas: ['act_111', 'act_222'], ...extra }) }).then((x) => x.json());
  const com = await pedir({});
  const sem = await pedir({ semGasto: true }); // logo em seguida: o cache nao pode devolver a versao com gasto
  s.close();
  assert.ok(com.total.gasto > 0); assert.equal(sem.total.gasto, undefined); assert.ok(sem.porConta.every((c) => c.gasto === undefined));
  assert.match(prompts[0], /Valor gasto/); assert.doesNotMatch(prompts.at(-1), /gasto/i);
});

test('analise da IA: sem pensamento, com folga, proibida de calcular o gasto e cortada no fim de uma frase', async () => {
  let pedido;
  const d2 = { ia: { messages: { create: async (p) => { pedido = p; return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Primeira frase curta. '.repeat(40) }] }; } } } };
  const t = await analisar(d2, 1, { tipo: 'relatorio', periodo: { rotulo: 'Este mês' }, total: { conversas: 10, custoPorConversa: 5 } });
  assert.deepEqual(pedido.thinking, { type: 'between_tools' }); assert.deepEqual(pedido.output_config, { effort: 'low' });
  assert.ok(pedido.max_tokens >= 500); assert.match(pedido.system, /Nunca calcule nem cite o total investido/);
  assert.ok(t.length <= 480 && t.endsWith('curta.'));
});

test('analise da IA so descreve: o prompt proibe orientar e frase com orientacao e retirada', async () => {
  let pedido; let resposta = 'O 1º vídeo lidera com 120 conversas a R$ 5,10. Sugiro pausar o 8º. Ele também tem o maior alcance, 20.000 pessoas. Vale gravar variações dele! Concentre o investimento no primeiro.';
  const d2 = { ia: { messages: { create: async (p) => { pedido = p; return { content: [{ type: 'text', text: resposta }] }; } } } };
  const criativos = Array.from({ length: 14 }, (_, i) => ({ posicao: i + 1, tipo: 'video', conversas: 20 - i }));
  const r = { tipo: 'videos', periodo: { rotulo: 'Este mês' }, criativos };
  assert.equal(await analisar(d2, 1, r), 'O 1º vídeo lidera com 120 conversas a R$ 5,10. Ele também tem o maior alcance, 20.000 pessoas.');
  assert.match(pedido.system, /NUNCA recomende/); assert.doesNotMatch(pedido.system, /orientação prática|Referências gerais/);
  assert.match(pedido.messages[0].content, /de 14 ativos/); assert.doesNotMatch(pedido.messages[0].content, /14º/); // so os primeiros vao para a IA
  resposta = 'Recomendo trocar o criativo.';
  assert.equal(await analisar(d2, 1, r), null); // nada sobrou: fica sem analise
});
