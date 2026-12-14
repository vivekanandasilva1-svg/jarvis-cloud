// Testes da porta do Sonar Digital Lumia (src/sonarDigital.js) com Meta e WhatsApp FALSOS - nao toca em conta real.
// Rodar: node --test scripts/teste-sonar-digital.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { criarRouter, validarPeriodo, resumirConta, hojeSP, somarDias } from '../src/sonarDigital.js';
import { normalizarLinha, ACAO_CONVERSA } from '../src/metaMetricas.js';

const CHAVE = 'chave-de-teste-bem-longa-0123456789';
const HOJE = '2026-12-13';
let servidor; let base; let envios; let chamadasMeta; let semMeta; let chamadasIa = []; let iaFalha = false;
const linha = (o) => ({ spend: String(o.gasto), impressions: String(o.imp), reach: String(o.alc), frequency: '1.5', clicks: String(o.cl), actions: o.conv ? [{ action_type: ACAO_CONVERSA, value: String(o.conv) }] : [], ...(o.camp ? { campaign_id: o.camp } : {}) });
const CONTAS = [
  { id: 'act_111', name: 'Conta A', empresa: 'BM A', account_status: 1, currency: 'BRL', amountSpentReais: 1000, tipoConta: 'prepago', saldoDisponivel: 50 },
  { id: 'act_222', name: 'Conta B', empresa: 'BM B', account_status: 3, currency: 'BRL', amountSpentReais: 200, tipoConta: 'pos-pago (fatura)', valorEmAberto: 80 },
  { id: 'act_333', name: 'Conta C', empresa: 'BM A', account_status: 1, currency: 'BRL', amountSpentReais: 5 },
];
const deps = {
  meta: {
    listAdAccountsDetalhado: async () => ({ contas: CONTAS, falhas: [{ label: 'Token velho', erro: 'expirou' }] }),
    getInsights: async (_t, { objectId, level }) => {
      chamadasMeta++; if (semMeta) throw new Error('Meta fora do ar');
      if (level === 'campaign') return [linha({ gasto: 30, imp: 3000, alc: 1500, cl: 50, conv: 3, camp: 'c1' })];
      return objectId === 'act_111' ? [linha({ gasto: 100, imp: 10000, alc: 5000, cl: 200, conv: 10 })] : [linha({ gasto: 50, imp: 4000, alc: 2000, cl: 80, conv: 0 })];
    },
    listCampaigns: async () => [{ id: 'c1', name: 'Camp 1', objective: 'OUTCOME_ENGAGEMENT', status: 'ACTIVE', effective_status: 'ACTIVE', daily_budget: '5000' }, { id: 'c2', name: 'Camp 2', status: 'PAUSED', effective_status: 'PAUSED' }],
    paginasDetalhadoDaConta: async () => [{ id: '555', nome: 'Pagina Teste' }],
    lerDaConta: async (_t, _c, path) => (path === '/me/accounts' ? { data: [{ id: '555', name: 'Pagina Teste', tasks: ['ADVERTISE'] }] } : { data: [] }),
    buscarLocalizacoes: async (_t, q) => [{ chave: '1', nome: q, tipo: 'city', regiao: 'RJ', pais: 'BR' }],
    extractResultsAndCPA: (l) => ({ tipo: 'lead', resultados: Number(l.actions?.[0]?.value || 0), custoPorResultado: 10 }),
  },
  ia: { messages: { create: async (p) => { chamadasIa.push(p); if (iaFalha) throw new Error('credito'); return { content: [{ type: 'text', text: '{"ok":true}' }], stop_reason: 'end_turn' }; } } },
  normalizar: normalizarLinha,
  listarInstancias: async () => [{ nome: 'minha', numero: '5582999990000', status: 'open' }, { nome: 'alheia', numero: '5511900000000', status: 'open' }],
  instanciaPertence: async (_t, nome) => nome === 'minha',
  configPadrao: async () => ({ instanciaAtiva: 'minha', numeroAdmin: '5582999990000' }),
  enviarWhatsapp: async (instancia, numero, texto) => { envios.push({ instancia, numero, texto }); },
};
const chamar = (caminho, { chave = CHAVE, metodo = 'GET', corpo } = {}) => fetch(`${base}${caminho}`, {
  method: metodo, headers: { ...(chave ? { Authorization: `Bearer ${chave}` } : {}), 'Content-Type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined,
});

before(async () => {
  const app = express(); app.use(criarRouter(deps, { chave: CHAVE, tenantId: 1, agora: () => new Date(`${HOJE}T15:00:00Z`) }));
  await new Promise((ok) => { servidor = app.listen(0, '127.0.0.1', ok); });
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(() => servidor.close());
const zerar = () => { envios = []; chamadasMeta = 0; semMeta = false; };

test('sem chave configurada responde 503; chave errada ou ausente, 401', async () => {
  const app = express(); app.use(criarRouter(deps, { chave: '' }));
  const s = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/sonar-digital/contas`); assert.equal(r.status, 503); s.close();
  assert.equal((await chamar('/api/sonar-digital/contas', { chave: 'errada' })).status, 401);
  assert.equal((await chamar('/api/sonar-digital/contas', { chave: '' })).status, 401);
});

test('validarPeriodo aceita periodos normais e recusa futuro, ordem errada, formato e mais de 93 dias', () => {
  assert.deepEqual(validarPeriodo('2026-12-01', '2026-12-13', HOJE), { de: '2026-12-01', ate: '2026-12-13', dias: 13 });
  assert.equal(validarPeriodo('2026-12-13', '2026-12-14', HOJE), null);
  assert.equal(validarPeriodo('2026-12-13', '2026-12-01', HOJE), null);
  assert.equal(validarPeriodo('13/12/2026', '2026-12-13', HOJE), null);
  assert.equal(validarPeriodo('2026-01-01', '2026-12-13', HOJE), null);
  assert.equal(validarPeriodo('2026-02-31', '2026-03-02', HOJE), null); // data que nao existe
  assert.equal(somarDias('2026-12-31', 1), '2027-01-01');
  assert.match(hojeSP(new Date('2026-12-13T02:00:00Z')), /^2026-12-12$/); // 23h em Brasilia ainda e o dia 12
});

test('contas: devolve status em portugues, saldo e as falhas de conexao, sem token', async () => {
  zerar(); const r = await chamar('/api/sonar-digital/contas'); assert.equal(r.status, 200);
  const d = await r.json(); assert.equal(d.contas.length, 3);
  const b = d.contas.find((c) => c.id === 'act_222');
  assert.equal(b.status, 'Pagamento pendente'); assert.equal(b.ativa, false); assert.equal(b.valorEmAberto, 80);
  assert.equal(d.contas.find((c) => c.id === 'act_111').saldoDisponivel, 50);
  assert.equal(d.falhas.length, 1);
  assert.ok(!JSON.stringify(d).toLowerCase().includes('token":'));
  assert.equal(resumirConta({ id: 'x', account_status: 999 }).ativa, false);
});

test('resumo: soma so o que se soma, calcula custo por conversa e cacheia', async () => {
  zerar(); const corpo = { contas: ['act_111', 'act_222'], de: '2026-12-13', ate: '2026-12-13' };
  const r = await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo }); assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.total.gasto, 150); assert.equal(d.total.conversas, 10); assert.equal(d.total.custoPorConversa, 15);
  assert.equal(d.porConta[0].alcance, 5000); assert.equal(d.total.alcance, undefined); // alcance nao e somado entre contas
  const antes = chamadasMeta;
  await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo });
  assert.equal(chamadasMeta, antes, 'a segunda consulta igual vem do cache');
});

test('resumo sem lista de contas usa so as ativas; conta alheia e periodo ruim sao recusados', async () => {
  zerar();
  const r = await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo: { de: '2026-12-13', ate: '2026-12-13' } });
  assert.equal((await r.json()).porConta.length, 2); // act_222 esta com pagamento pendente: fora
  assert.equal((await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo: { contas: ['act_999'], de: '2026-12-13', ate: '2026-12-13' } })).status, 403);
  assert.equal((await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo: { contas: ['abc'], de: '2026-12-13', ate: '2026-12-13' } })).status, 400);
  assert.equal((await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo: { de: '2030-01-01', ate: '2030-01-02' } })).status, 400);
});

test('Meta fora do ar: o resumo avisa e nao quebra; outra conta continua', async () => {
  zerar(); semMeta = true;
  const r = await chamar('/api/sonar-digital/resumo', { metodo: 'POST', corpo: { contas: ['act_333'], de: '2026-12-12', ate: '2026-12-13' } });
  assert.equal(r.status, 200); const d = await r.json();
  assert.equal(d.porConta.length, 0); assert.equal(d.avisos.length, 1);
});

test('campanhas: junta status, orcamento e metricas; recusa conta alheia', async () => {
  zerar(); const r = await chamar('/api/sonar-digital/campanhas?conta=act_111&de=2026-12-13&ate=2026-12-13'); assert.equal(r.status, 200);
  const d = await r.json(); assert.equal(d.campanhas[0].id, 'c1'); assert.equal(d.campanhas[0].orcamentoDiario, 50); assert.equal(d.campanhas[0].gasto, 30);
  assert.equal(d.campanhas[1].gasto, 0); assert.equal(d.campanhas[1].status, 'PAUSED');
  assert.equal((await chamar('/api/sonar-digital/campanhas?conta=act_999')).status, 403);
  assert.equal((await chamar('/api/sonar-digital/campanhas?conta=x')).status, 400);
});

test('instancias: lista so as do dono e informa o padrao', async () => {
  const d = await (await chamar('/api/sonar-digital/instancias')).json();
  assert.deepEqual(d.instancias.map((i) => i.nome), ['minha']); assert.equal(d.instancias[0].conectada, true);
  assert.equal(d.padrao.instancia, 'minha');
});

test('whatsapp: so numero de pessoa, so instancia do dono, com validacoes e limite', async () => {
  zerar(); const ok = { instancia: 'minha', numero: '(82) 99999-0000'.replace(/\D/g, '').replace(/^/, '55'), mensagem: 'Teste' };
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: ok })).status, 200);
  assert.equal(envios.length, 1); assert.equal(envios[0].instancia, 'minha');
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: { ...ok, instancia: 'alheia' } })).status, 403);
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: { ...ok, numero: '123' } })).status, 400);
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: { ...ok, numero: '120363000000000001@g.us' } })).status, 400); // grupo nao
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: { ...ok, mensagem: ' ' } })).status, 400);
  assert.equal((await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: { ...ok, mensagem: 'x'.repeat(1501) } })).status, 400);
  assert.equal(envios.length, 1, 'nenhuma recusa envia mensagem');
  let limitou = false;
  for (let i = 0; i < 25; i++) { const r = await chamar('/api/sonar-digital/whatsapp', { metodo: 'POST', corpo: ok }); if (r.status === 429) limitou = true; }
  assert.ok(limitou, 'passou de 20 por minuto: tem que limitar');
});

test('paginas e localizacoes: so leitura, com validacao e conta alheia recusada', async () => {
  const p = await (await chamar('/api/sonar-digital/paginas?conta=act_111')).json(); assert.deepEqual(p.paginas, [{ id: '555', nome: 'Pagina Teste' }]); assert.equal(p.aviso, null);
  assert.equal((await chamar('/api/sonar-digital/paginas?conta=act_999')).status, 403);
  assert.equal((await chamar('/api/sonar-digital/paginas?conta=x')).status, 400);
  const l = await (await chamar('/api/sonar-digital/localizacoes?q=Meier')).json(); assert.equal(l.locais[0].nome, 'Meier');
  assert.equal((await chamar('/api/sonar-digital/localizacoes?q=a')).status, 400);
});

test('ia: modelo fixo na Lumia, so texto, valida o pedido e limita por minuto', async () => {
  chamadasIa = []; iaFalha = false;
  const ok = { sistema: 'Voce e um planejador.', mensagens: [{ role: 'user', content: 'Planeje.' }], model: 'claude-opus-hacker', tools: [{ name: 'x' }] };
  const r = await chamar('/api/sonar-digital/ia', { metodo: 'POST', corpo: ok }); assert.equal(r.status, 200);
  assert.equal((await r.json()).texto, '{"ok":true}');
  assert.equal(chamadasIa[0].model, 'claude-sonnet-5-5', 'o modelo vem da Lumia, nao do pedido'); assert.equal(chamadasIa[0].tools, undefined, 'sem ferramentas');
  assert.equal(chamadasIa[0]._uso.modulo, 'sonar-digital');
  for (const ruim of [{}, { sistema: 'x', mensagens: [] }, { sistema: 'x', mensagens: [{ role: 'system', content: 'a' }] }, { sistema: 'x', mensagens: [{ role: 'user', content: 5 }] }, { sistema: '', mensagens: [{ role: 'user', content: 'a' }] }]) {
    assert.equal((await chamar('/api/sonar-digital/ia', { metodo: 'POST', corpo: ruim })).status, 400);
  }
  let limitou = false; for (let i = 0; i < 8; i++) { if ((await chamar('/api/sonar-digital/ia', { metodo: 'POST', corpo: ok })).status === 429) limitou = true; }
  assert.ok(limitou, 'mais de 6 por minuto e barrado');
});

// ======================= criacao de campanha PAUSADA (fase 3b) =======================
import { validarCriacao, geoLocations, criarCampanhaPausada } from '../src/sonarDigitalCriar.js';
let baseC; let servC; let escritas; let falharEm; let apagados;
const PED = { objetivo: 'mensagens', conta: 'act_111', nome: 'Sonar | Teste de campanha', orcamentoDiario: 40, local: { chave: '259929', tipo: 'city', raioKm: 20 }, publico: { idadeMin: 25, idadeMax: 55, genero: 'mulheres' }, paginaId: '555', videoId: '777', whatsapp: '5582999990000',
  anuncios: [{ titulo: 'A', textoPrincipal: 'Texto A', descricao: 'Desc A' }, { titulo: 'B', textoPrincipal: 'Texto B', descricao: '' }] };
const depsC = {
  ...deps,
  meta: {
    ...deps.meta,
    lerDaConta: async (_t, _c, path, q) => { if (path === '/me/accounts') return { data: [{ id: '555', name: 'Pagina Teste', tasks: ['ADVERTISE', 'MANAGE'] }, { id: '556', name: 'So leitura', tasks: ['ANALYZE'] }] }; if (/\/advideos$/.test(path)) return { data: [{ id: '888', title: 'Video da biblioteca', picture: 'https://x/b.jpg', length: 40 }] }; if (/\/ads$/.test(path)) return { data: [{ id: 'ad1', name: 'Video 1', effective_status: 'PAUSED', creative: { id: 'c1', video_id: '777', thumbnail_url: 'https://x/t.jpg', object_story_spec: { page_id: '555', video_data: { video_id: '777', message: 'Mensagem original', call_to_action: { type: 'WHATSAPP_MESSAGE' } } } } }, { id: 'ad2', name: 'Video 1 copia', effective_status: 'ACTIVE', creative: { id: 'c2', video_id: '777' } }, { id: 'ad3', name: 'Imagem', creative: { id: 'c3' } }, { id: 'ad4', name: 'Video de outra pagina', effective_status: 'PAUSED', creative: { id: 'c4', video_id: '999', object_story_spec: { page_id: '777', video_data: { video_id: '999' } } } }] }; return { picture: q.fields === 'picture' ? 'https://x/capa.jpg' : null }; },
    escreverNaConta: async (_t, _c, path, body) => {
      escritas.push({ path, body });
      if (falharEm && path.endsWith(falharEm)) { const e = new Error(falharEm === '/adsets' && falharEm.includes('numero') ? 'x' : (falharEm === 'numero' ? 'Invalid WhatsApp phone number' : 'Param inválido')); throw e; }
      return { id: `id${escritas.length}` };
    },
    apagarDaConta: async (_t, _c, id) => { apagados.push(id); return { success: true }; },
  },
};
const chamarC = (caminho, { chave = CHAVE, metodo = 'GET', corpo, idem } = {}) => fetch(`${baseC}${caminho}`, { method: metodo, headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json', ...(idem ? { 'X-Idempotencia': idem } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
const iniciarC = async (opts) => { const app = express(); app.use(criarRouter(depsC, { chave: CHAVE, tenantId: 1, agora: () => new Date(`${HOJE}T15:00:00Z`), ...opts })); return new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok([s, `http://127.0.0.1:${s.address().port}`])); }); };
const zerarC = () => { escritas = []; apagados = []; falharEm = null; };
before(async () => { [servC, baseC] = await iniciarC({ escritaContas: 'act_111', maxDiario: 300, maxCriacoesHora: 50 }); });
after(() => servC.close());

test('criar: valida tudo de novo na Lumia (objetivo, nome, orcamento, local, idade, pagina, video, textos)', () => {
  const ok = validarCriacao(PED); assert.equal(ok.orcamento, 40); assert.equal(ok.whatsapp, '5582999990000');
  const quebra = (mudanca, re) => assert.throws(() => validarCriacao({ ...PED, ...mudanca }), (e) => e.status === 400 && re.test(e.message));
  quebra({ objetivo: 'leads' }, /mensagens/); quebra({ nome: 'Minha campanha' }, /Nome/); quebra({ orcamentoDiario: 5 }, /mínimo/); quebra({ orcamentoDiario: 301 }, /limite/);
  quebra({ local: { chave: '', tipo: 'city', raioKm: 5 } }, /Local/); quebra({ local: { chave: '1', tipo: 'city', raioKm: 81 } }, /Raio/); quebra({ local: { chave: '1', tipo: 'city', raioKm: 15 } }, /17 a 80/); quebra({ publico: { idadeMin: 17, idadeMax: 40, genero: 'todos' } }, /Idade/);
  quebra({ paginaId: '' }, /Página/); quebra({ videoId: '' }, /vídeo/); quebra({ whatsapp: '123' }, /WhatsApp/); quebra({ anuncios: [] }, /textos/); quebra({ conta: 'x' }, /Conta/);
  assert.equal(validarCriacao({ ...PED, local: { chave: '1', tipo: 'neighborhood', raioKm: 99 } }).local.raioKm, null);
  assert.deepEqual(geoLocations({ chave: '9', tipo: 'city', raioKm: 7 }).cities, [{ key: '9', radius: 7, distance_unit: 'kilometer' }]);
  assert.deepEqual(geoLocations({ chave: '9', tipo: 'region' }).regions, [{ key: '9' }]); assert.ok(geoLocations({ chave: '9', tipo: 'neighborhood' }).neighborhoods);
});

test('criar: TUDO e enviado PAUSED, na estrutura certa, e nunca ha ACTIVE', async () => {
  zerarC(); const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0001' }); assert.equal(r.status, 200);
  const d = await r.json(); assert.equal(d.status, 'PAUSED'); assert.ok(d.campanhaId); assert.equal(d.anuncios.length, 2);
  const caminhos = escritas.map((e) => e.path); assert.deepEqual(caminhos, ['/act_111/campaigns', '/act_111/adsets', '/act_111/adcreatives', '/act_111/ads', '/act_111/adcreatives', '/act_111/ads']);
  for (const e of escritas) { assert.notEqual(e.body.status, 'ACTIVE', 'nunca ativa'); if (/campaigns|adsets|\/ads$/.test(e.path)) assert.equal(e.body.status, 'PAUSED'); }
  const camp = escritas[0].body; assert.equal(camp.objective, 'OUTCOME_ENGAGEMENT'); assert.deepEqual(camp.special_ad_categories, []);
  const conj = escritas[1].body; assert.equal(conj.daily_budget, '4000'); assert.equal(conj.optimization_goal, 'CONVERSATIONS'); assert.equal(conj.destination_type, 'WHATSAPP');
  assert.equal(conj.promoted_object.page_id, '555'); assert.equal(conj.promoted_object.whatsapp_phone_number, '+5582999990000');
  assert.deepEqual(conj.targeting.genders, [2]); assert.equal(conj.targeting.age_min, 25); assert.equal(conj.targeting.age_max, 65, 'Advantage+ exige maxima 65'); assert.deepEqual(conj.targeting.age_range, [25, 55], 'a faixa pedida vai como sugestao'); assert.equal(conj.targeting.targeting_automation.advantage_audience, 1); assert.match(d.avisos[0], /SUGESTÃO/); assert.equal(conj.targeting.geo_locations.cities[0].radius, 20);
  const cr = escritas[2].body.object_story_spec; assert.equal(cr.video_data.video_id, '777'); assert.equal(cr.video_data.image_url, 'https://x/capa.jpg'); assert.equal(cr.video_data.call_to_action.type, 'WHATSAPP_MESSAGE'); assert.equal(cr.video_data.message, 'Texto A');
  assert.equal(escritas[3].body.creative.creative_id, 'id3');
});

test('criar: so em conta LIBERADA; sem nenhuma liberada a criacao fica desligada; chave errada e recusada', async () => {
  zerarC();
  assert.equal((await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: { ...PED, conta: 'act_222' }, idem: 'chave-teste-0002' })).status, 403, 'conta nao liberada');
  assert.equal((await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: { ...PED, conta: 'act_999' }, idem: 'chave-teste-0003' })).status, 403, 'conta alheia');
  assert.equal((await chamarC('/api/sonar-digital/criar-campanha', { chave: 'errada', metodo: 'POST', corpo: PED, idem: 'chave-teste-0004' })).status, 401);
  assert.equal((await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED })).status, 400, 'sem chave de idempotencia');
  assert.equal(escritas.length, 0, 'nada foi escrito em nenhuma recusa');
  const [s0, b0] = await iniciarC({ escritaContas: '' });
  const r0 = await fetch(`${b0}/api/sonar-digital/criar-campanha`, { method: 'POST', headers: { Authorization: `Bearer ${CHAVE}`, 'Content-Type': 'application/json', 'X-Idempotencia': 'chave-teste-0005' }, body: JSON.stringify(PED) });
  assert.equal(r0.status, 403); s0.close(); assert.equal(escritas.length, 0);
});

test('criar: orcamento acima do teto da Lumia e recusado mesmo que o app aceite', async () => {
  zerarC(); const [s2, b2] = await iniciarC({ escritaContas: 'act_111', maxDiario: 60 });
  const r = await fetch(`${b2}/api/sonar-digital/criar-campanha`, { method: 'POST', headers: { Authorization: `Bearer ${CHAVE}`, 'Content-Type': 'application/json', 'X-Idempotencia': 'chave-teste-0006' }, body: JSON.stringify({ ...PED, orcamentoDiario: 100 }) });
  assert.equal(r.status, 400); s2.close(); assert.equal(escritas.length, 0);
});

test('criar: se uma etapa falha, a campanha criada ate ali e APAGADA e nada fica pela metade', async () => {
  zerarC(); falharEm = '/ads';
  const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0007' }); assert.equal(r.status, 422);
  const d = await r.json(); assert.equal(d.desfeito, true); assert.match(d.erro, /Meta recusou/);
  assert.deepEqual(apagados, ['id1'], 'apagou a campanha criada (id1)');
  zerarC(); falharEm = '/campaigns'; const r2 = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0008' });
  assert.equal(r2.status, 422); assert.equal((await r2.json()).desfeito, false); assert.deepEqual(apagados, [], 'nada para apagar se a campanha nem nasceu');
});

test('criar: numero de WhatsApp recusado pelo Meta cai para o WhatsApp da pagina, com aviso', async () => {
  zerarC(); let n = 0; const base2 = depsC.meta.escreverNaConta;
  depsC.meta.escreverNaConta = async (t, c, p, b) => { if (p.endsWith('/adsets') && b.promoted_object.whatsapp_phone_number) { escritas.push({ path: p, body: b }); n++; throw new Error('Invalid WhatsApp phone number'); } return base2(t, c, p, b); };
  const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0009' }); const d = await r.json();
  depsC.meta.escreverNaConta = base2; assert.equal(r.status, 200); assert.equal(n, 1); assert.ok(d.avisos.some((a) => /ligado à página/.test(a)));
  const final = escritas.filter((e) => e.path.endsWith('/adsets')).at(-1); assert.equal(final.body.promoted_object.whatsapp_phone_number, undefined);
});

test('criar: mesma chave nao cria duas vezes (clique duplo) e anuncios-video lista so videos, sem repetir', async () => {
  zerarC(); const a = await (await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0010' })).json(); const total = escritas.length;
  const b = await (await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0010' })).json();
  assert.equal(b.repetido, true); assert.equal(b.campanhaId, a.campanhaId); assert.equal(escritas.length, total, 'nao escreveu de novo');
  const v = await (await chamarC('/api/sonar-digital/anuncios-video?conta=act_111')).json();
  const usaveis = v.videos.filter((x) => x.usavel).map((x) => x.videoId).sort(); assert.deepEqual(usaveis, ['777', '888'], 'so videos da biblioteca e de paginas que o acesso alcanca; imagem fora, repetido junto');
  assert.equal(v.videos.find((x) => x.videoId === '999').usavel, false, 'video de pagina SEM acesso e marcado como nao usavel'); assert.equal(v.ocultos, 1);
  assert.equal(v.videos.find((x) => x.videoId === '777').paginaId, '555'); assert.equal(v.videos.find((x) => x.videoId === '888').origem, 'biblioteca'); assert.deepEqual(v.paginas, [{ id: '555', nome: 'Pagina Teste' }], 'so paginas com tarefa de anunciar'); assert.equal(v.escrita, true);
  assert.equal((await chamarC('/api/sonar-digital/anuncios-video?conta=act_999')).status, 403);
  const c = await (await chamarC('/api/sonar-digital/contas')).json(); assert.equal(c.contas.find((x) => x.id === 'act_111').escrita, true); assert.equal(c.contas.find((x) => x.id === 'act_222').escrita, false);
});

test('criar: erro de permissao do Meta vira orientacao clara, com a etapa que falhou', async () => {
  zerarC(); const base2 = depsC.meta.escreverNaConta;
  depsC.meta.escreverNaConta = async () => { throw new Error('(#10) Application does not have permission for this action'); };
  const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0020' }); const d = await r.json();
  assert.equal(r.status, 422); assert.match(d.erro, /etapa: campanha/); assert.match(d.erro, /Gerenciar campanhas/); assert.equal(d.desfeito, false);
  depsC.meta.escreverNaConta = async (t2, c, p, b) => { if (p.endsWith('/adcreatives')) throw new Error('(#200) Requires pages permission'); return base2(t2, c, p, b); };
  const r2 = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0021' }); const d2 = await r2.json();
  depsC.meta.escreverNaConta = base2; assert.match(String(d2.erro), /etapa: criativo 1/, JSON.stringify([r2.status, d2])); assert.match(d2.erro, /PÁGINA/); assert.equal(d2.desfeito, true, 'a campanha criada antes foi apagada');
});

test('criar: numero recusado com mensagem generica ("Invalid parameter") mas subcodigo de WhatsApp tambem cai para o WhatsApp da pagina', async () => {
  zerarC(); const base2 = depsC.meta.escreverNaConta; let n = 0;
  depsC.meta.escreverNaConta = async (t2, c, p, b) => { if (p.endsWith('/adsets') && b.promoted_object.whatsapp_phone_number) { n++; const e = new Error('Invalid parameter'); e.meta = { subcodigo: 1487246, mensagemUsuario: 'This WhatsApp phone number is not linked to your account' }; throw e; } return base2(t2, c, p, b); };
  const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: PED, idem: 'chave-teste-0030' }); depsC.meta.escreverNaConta = base2;
  assert.equal(r.status, 200); assert.equal(n, 1); assert.ok((await r.json()).avisos.some((a) => /ligado à página/.test(a)));
});

test('criar: com controle rigido de idade (Advantage+ desligado) a idade vai exata', async () => {
  zerarC(); const r = await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: { ...PED, publico: { ...PED.publico, idadeMin: 30, idadeMax: 50, advantage: false } }, idem: 'chave-teste-0040' }); assert.equal(r.status, 200);
  const alvo = escritas.find((e) => e.path.endsWith('/adsets')).body.targeting; assert.equal(alvo.age_min, 30); assert.equal(alvo.age_max, 50); assert.equal(alvo.age_range, undefined); assert.equal(alvo.targeting_automation.advantage_audience, 0);
  zerarC(); await chamarC('/api/sonar-digital/criar-campanha', { metodo: 'POST', corpo: { ...PED, publico: { ...PED.publico, idadeMin: 35, idadeMax: 65 } }, idem: 'chave-teste-0041' });
  const a2 = escritas.find((e) => e.path.endsWith('/adsets')).body.targeting; assert.equal(a2.age_min, 25, 'minima do controle nunca passa de 25 com Advantage+'); assert.deepEqual(a2.age_range, [35, 65]);
});
