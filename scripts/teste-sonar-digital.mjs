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
  const p = await (await chamar('/api/sonar-digital/paginas?conta=act_111')).json(); assert.deepEqual(p.paginas, [{ id: '555', nome: 'Pagina Teste' }]);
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
