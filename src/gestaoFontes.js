// Fontes reais do app Lumia Gestao: Clinicorp (de hora em hora), Meta Ads e a planilha do financeiro.
// O Clinicorp aceita 25 consultas por hora por clinica, entao os numeros sao sincronizados e guardados em gestao_config
// (SO TOTAIS por dia: nada de nome, telefone ou dado de paciente). Tudo por tenant. Nunca escreve nada no Clinicorp/Meta.
import * as clinicorp from './clinicorp.js';
import * as store from './gestaoStore.js';
import { pool } from './db.js';
import { lerPlanilha } from './gestaoPlanilha.js';

const FUSO = 'America/Maceio';
const hojeMaceio = () => new Date().toLocaleDateString('en-CA', { timeZone: FUSO });
const horaMaceio = () => Number(new Date().toLocaleString('en-US', { timeZone: FUSO, hour: '2-digit', hourCycle: 'h23' }));
const somarDias = (iso, n) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const r2 = (n) => Math.round(n * 100) / 100;
const diaDeCriacao = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { timeZone: FUSO }); };
const ultimoDia = (mes) => new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).toISOString().slice(0, 10);
const MES_RE = /^20\d\d-(0[1-9]|1[0-2])$/;
const chaveMes = (mes) => `fonte_clinicorp_${mes}`;
const VALIDADE_MIN = 60;

// ---------- calculo (puro, testado em scripts/teste-gestao-fontes.mjs) ----------
const novoDia = () => ({ agendados: 0, atendidos: 0, faltas: 0, avaliacoes: 0, avCompareceram: 0, avFaltaram: 0, contratos: 0, vendas: 0, recebido: 0, despesas: 0 });

export function resumirMes({ mes, ate, agenda, financeiro, status }) {
  const tipo = new Map(status.map((s) => [String(s.id), s.Type]));
  const PRESENTE = new Set(['ARRIVED', 'IN_SESSION', 'CHECKOUT']);
  const dias = {}; const porPessoa = {}; const categorias = {};
  for (let d = `${mes}-01`; d <= ate && d.startsWith(mes); d = somarDias(d, 1)) dias[d] = novoDia();
  for (const a of agenda) {
    if (a.Deleted === 'X' || a.Canceled === 'X' || !a.Patient_PersonId) continue;
    const dia = String(a.date || '').slice(0, 10);
    const t = tipo.get(String(a.StatusId));
    const avaliacao = /avaliac/.test(norm(a.CategoryDescription));
    const x = dias[dia];
    if (x) {
      x.agendados += 1;
      if (t === 'CHECKOUT') x.atendidos += 1;
      if (t === 'MISSED') x.faltas += 1;
      if (avaliacao && PRESENTE.has(t)) x.avCompareceram += 1;
      if (avaliacao && t === 'MISSED') x.avFaltaram += 1;
    }
    const criado = diaDeCriacao(a.CreateDate || a.z_Inserted_Date);
    if (avaliacao && dias[criado]) {
      dias[criado].avaliacoes += 1;
      const quem = norm(a.CreateUserName);
      if (quem) { const p = (porPessoa[criado] ||= {}); p[quem] = (p[quem] || 0) + 1; }
    }
  }
  const tratamentos = {};
  for (const v of financeiro) {
    const n = String(v.AtomicDate || ''); const dia = `${n.slice(0, 4)}-${n.slice(4, 6)}-${n.slice(6, 8)}`;
    const x = dias[dia]; const valor = Number(v.Amount) || 0;
    if (!x) continue;
    if (v.PostType === 'REVENUE') {
      x.vendas = r2(x.vendas + valor);
      if (v.TreatmentId) (tratamentos[dia] ||= new Set()).add(v.TreatmentId);
    } else if (v.PostType === 'RECEIVED') x.recebido = r2(x.recebido + valor);
    else if (v.PostType === 'EXPENSES') {
      x.despesas = r2(x.despesas + valor);
      const c = String(v.Category || 'Sem categoria').trim(); const k = (categorias[dia] ||= {}); k[c] = r2((k[c] || 0) + valor);
    }
  }
  for (const [d, s] of Object.entries(tratamentos)) dias[d].contratos = s.size;
  return { mes, ate, dias, porPessoa, categorias };
}

// pacientes atendidos nos ultimos 7 dias (sem contar hoje) que nao tem nenhuma consulta marcada depois
export function semProximoAgendamento({ agenda, status, hoje }) {
  const checkout = new Set(status.filter((s) => s.Type === 'CHECKOUT').map((s) => String(s.id)));
  const ultima = new Map(); const maior = new Map();
  for (const a of agenda) {
    if (a.Deleted === 'X' || a.Canceled === 'X' || !a.Patient_PersonId) continue;
    const p = a.Patient_PersonId; const dia = String(a.date || '').slice(0, 10);
    if (!maior.has(p) || dia > maior.get(p)) maior.set(p, dia);
    if (checkout.has(String(a.StatusId)) && dia >= somarDias(hoje, -7) && dia < hoje && (!ultima.has(p) || dia > ultima.get(p))) ultima.set(p, dia);
  }
  return { atendidos: ultima.size, semProximo: [...ultima].filter(([p, d]) => maior.get(p) <= d).length };
}

// ---------- sincronizacao ----------
const listaStatus = async (t, estado) => (estado.status?.length ? estado.status : (await clinicorp.getAppointmentStatusList(t)).map((s) => ({ id: String(s.id), Type: s.Type })));

// mes ja encerrado (2 consultas): fica guardado; so busca de novo se alguem pedir
async function sincronizarMesFechado(t, mes, status) {
  const ult = ultimoDia(mes);
  const agenda = await clinicorp.listAppointments(t, { from: `${mes}-01`, to: somarDias(ult, 60) });
  const fin = await clinicorp.getFinancialSummary(t, { from: `${mes}-01`, to: ult });
  if (!Array.isArray(agenda) || !Array.isArray(fin?.values)) throw new Error('O Clinicorp respondeu num formato inesperado (mês fechado).');
  await store.salvarConfig(t, chaveMes(mes), { ...resumirMes({ mes, ate: ult, agenda, financeiro: fin.values, status }), em: new Date().toISOString() });
}
const buscandoMes = new Map();
function buscarMes(t, mes, automatico = false) {
  const k = `${t}|${mes}`;
  if (!buscandoMes.has(k)) {
    const fn = async () => sincronizarMesFechado(t, mes, await listaStatus(t, (await store.obterConfig(t, 'fonte_clinicorp', {})) || {}));
    buscandoMes.set(k, (automatico ? clinicorp.comoAutomatico(fn) : fn()).finally(() => buscandoMes.delete(k)));
  }
  return buscandoMes.get(k);
}
const emAndamento = new Map(); // tenant -> promessa (duas telas abertas nao gastam consulta em dobro)
async function sincronizarAgora(t) {
  const hoje = hojeMaceio(); const mes = hoje.slice(0, 7);
  const estado = (await store.obterConfig(t, 'fonte_clinicorp', {})) || {};
  try {
    const status = await listaStatus(t, estado);
    const inicio = `${mes}-01`; const de = somarDias(hoje, -7) < inicio ? somarDias(hoje, -7) : inicio;
    const agenda = await clinicorp.listAppointments(t, { from: de, to: somarDias(hoje, 60) });
    const fin = await clinicorp.getFinancialSummary(t, { from: inicio, to: hoje });
    if (!Array.isArray(agenda) || !Array.isArray(fin?.values)) throw new Error('O Clinicorp respondeu num formato inesperado.');
    await store.salvarConfig(t, chaveMes(mes), resumirMes({ mes, ate: hoje, agenda, financeiro: fin.values, status }));
    const semana = semProximoAgendamento({ agenda, status, hoje });
    // mes anterior: uma vez, e de novo 1x por dia nos primeiros 5 dias do mes (lancamentos que chegam atrasados)
    const ult = somarDias(inicio, -1); const mesAnt = ult.slice(0, 7);
    let anteriorEm = estado.anteriorEm || {};
    if (anteriorEm.mes !== mesAnt || (Number(hoje.slice(8)) <= 5 && anteriorEm.dia !== hoje)) {
      await sincronizarMesFechado(t, mesAnt, status);
      anteriorEm = { mes: mesAnt, dia: hoje };
    }
    const novo = { ativo: true, atualizadoEm: new Date().toISOString(), tentativaEm: new Date().toISOString(), erro: null, status, semana, anteriorEm };
    await store.salvarConfig(t, 'fonte_clinicorp', novo);
    return novo;
  } catch (err) {
    // 'ativo' so depois de funcionar uma vez: clinica sem Clinicorp nao entra na fila automatica
    const novo = { ...estado, tentativaEm: new Date().toISOString(), erro: String(err.message).slice(0, 200) };
    await store.salvarConfig(t, 'fonte_clinicorp', novo);
    return novo;
  }
}
export function sincronizar(t, { automatico = false } = {}) {
  if (!emAndamento.has(t)) {
    const p = (automatico ? clinicorp.comoAutomatico(() => sincronizarAgora(t)) : sincronizarAgora(t)).finally(() => emAndamento.delete(t));
    emAndamento.set(t, p);
  }
  return emAndamento.get(t);
}
const minutosDesde = (iso) => (iso ? (Date.now() - new Date(iso).getTime()) / 60000 : Infinity);

// garante dados razoavelmente novos: velho atualiza por tras; primeira vez espera
async function garantir(t) {
  const e = (await store.obterConfig(t, 'fonte_clinicorp', null)) || {};
  if (minutosDesde(e.atualizadoEm) < VALIDADE_MIN || minutosDesde(e.tentativaEm) < 10) return e;
  // primeira vez, ou primeira abertura do dia: espera, senao o dia de hoje apareceria vazio
  if (!e.atualizadoEm || diaDeCriacao(e.atualizadoEm) !== hojeMaceio()) return sincronizar(t);
  sincronizar(t, { automatico: true }).catch(() => {});
  return e;
}
export async function atualizarAgora(t, mes) {
  // mes fechado: busca de novo so aquele mes (no maximo 1x a cada 10 min)
  if (MES_RE.test(mes || '') && mes < hojeMaceio().slice(0, 7)) {
    const x = await store.obterConfig(t, chaveMes(mes), null);
    if (minutosDesde(x?.em) >= 10) await buscarMes(t, mes);
    return;
  }
  const e = (await store.obterConfig(t, 'fonte_clinicorp', null)) || {};
  if (minutosDesde(e.tentativaEm) >= 3) await sincronizar(t);
  cacheVivo.forEach((_, k) => { if (k.startsWith(`${t}|`)) cacheVivo.delete(k); });
}

export function iniciarScheduler() {
  if (!pool) return;
  const rodar = async () => {
    const h = horaMaceio();
    if (h < 7 || h > 20) return;
    const { rows } = await pool.query("SELECT tenant_id FROM gestao_config WHERE chave = 'fonte_clinicorp'");
    for (const { tenant_id: t } of rows) {
      const e = (await store.obterConfig(t, 'fonte_clinicorp', {})) || {};
      if (e.ativo && minutosDesde(e.atualizadoEm) >= VALIDADE_MIN && minutosDesde(e.tentativaEm) >= 10) await sincronizar(t, { automatico: true });
    }
  };
  // completa aos poucos (1 mes a cada 20 min) os meses fechados que tem planilha e ainda nao tem Clinicorp guardado
  const completar = async () => {
    const h = horaMaceio(); const atual = hojeMaceio().slice(0, 7);
    if (h < 7 || h > 20) return;
    const { rows } = await pool.query("SELECT tenant_id, chave, valor->'arquivos' AS arquivos FROM gestao_config WHERE chave LIKE 'fonte\\_planilha\\_20%' ORDER BY chave DESC");
    const feitos = new Set();
    for (const { tenant_id: t, chave, arquivos } of rows) {
      const e = (await store.obterConfig(t, 'fonte_clinicorp', null)) || {};
      if (feitos.has(t) || !e.ativo) continue;
      for (const n of Object.keys(arquivos || {}).map(Number).sort((a, b) => b - a)) {
        const mes = `${chave.slice(-4)}-${String(n).padStart(2, '0')}`;
        if (mes >= atual || await store.obterConfig(t, chaveMes(mes), null)) continue;
        feitos.add(t);
        await buscarMes(t, mes, true).catch((err) => console.error(`[gestaoFontes] mes ${mes}:`, err.message));
        break;
      }
    }
  };
  setInterval(() => completar().catch((err) => console.error('[gestaoFontes]', err.message)), 20 * 60000).unref?.();
  setInterval(() => rodar().catch((err) => console.error('[gestaoFontes]', err.message)), 5 * 60000).unref?.();
}

// ---------- leitura ----------
// soma dos dias do periodo; null se algum dia nao esta guardado (nunca devolve soma pela metade)
export async function somaPeriodo(t, de, ate) {
  await garantir(t);
  const soma = novoDia(); const categorias = {}; const meses = {};
  for (let d = de; d <= ate; d = somarDias(d, 1)) {
    const m = d.slice(0, 7);
    if (!(m in meses)) meses[m] = await store.obterConfig(t, chaveMes(m), null);
    const x = meses[m]?.dias?.[d];
    if (!x) return null;
    for (const k of Object.keys(soma)) soma[k] = r2(soma[k] + (x[k] || 0));
    for (const [c, v] of Object.entries(meses[m].categorias?.[d] || {})) categorias[c] = r2((categorias[c] || 0) + v);
  }
  // o Clinicorp lanca a divisao de lucro dos socios como despesa: e' retirada, nao custo (fica fora da conta do lucro)
  const retiradas = r2(Object.entries(categorias).filter(([c]) => /(divisao|distribuicao) de lucro/.test(norm(c))).reduce((x, [, v]) => x + v, 0));
  return { ...soma, categorias, retiradas };
}
export const semanaClinicorp = async (t) => (await garantir(t)).semana || null;

// numeros do Comercial por dia, no formato que a rotina entende (o lancamento manual sempre vale mais)
export async function autoDiario(t, de, ate) {
  await garantir(t);
  const out = {}; const meses = {};
  for (let d = de; d <= ate; d = somarDias(d, 1)) {
    const m = d.slice(0, 7);
    if (!(m in meses)) meses[m] = await store.obterConfig(t, chaveMes(m), null);
    const x = meses[m]?.dias?.[d];
    if (x) out[d] = { geral: { agendamentos: x.avaliacoes, comparecimentos: x.avCompareceram, fechamentos: x.contratos }, pessoas: meses[m].porPessoa?.[d] || {} };
  }
  return out;
}

// consulta ao vivo com memoria de 30 min; se o Clinicorp recusar (limite por hora), usa a ultima resposta
const cacheVivo = new Map();
export async function comCache(t, chave, fn, minutos = 30) {
  const k = `${t}|${chave}`; const c = cacheVivo.get(k);
  if (c && Date.now() - c.em < minutos * 60000) return c.valor;
  try {
    const valor = await fn();
    cacheVivo.set(k, { em: Date.now(), valor });
    if (cacheVivo.size > 300) cacheVivo.delete(cacheVivo.keys().next().value);
    return valor;
  } catch (err) { if (c) return c.valor; throw err; }
}

// ---------- planilha do financeiro ----------
// Um documento por ano (fonte_planilha_2026). Cada mes vale o que esta na planilha DAQUELE mes; as planilhas de outros
// meses, que repetem o ano inteiro na aba previsto x realizado, so preenchem mes que ainda nao tem planilha propria.
const chaveAno = (ano) => `fonte_planilha_${ano}`;
export function juntarPlanilha(antes, p, arquivo, em) {
  const doc = { ano: p.ano, meses: { ...antes?.meses }, vendas: { ...antes?.vendas }, caixas: { ...antes?.caixas }, cacs: { ...antes?.cacs }, arquivos: { ...antes?.arquivos } };
  doc.arquivos[p.mes] = { arquivo, em };
  doc.vendas[p.mes] = p.vendas;
  if (p.caixa) doc.caixas[p.mes] = p.caixa; else delete doc.caixas[p.mes];
  if (p.cac && p.cac.mes <= p.mes && !(doc.cacs[p.cac.mes]?.de > p.mes)) doc.cacs[p.cac.mes] = { ...p.cac, de: p.mes };
  for (const [n, v] of Object.entries(p.meses)) {
    const m = Number(n);
    if (m === p.mes || (!doc.arquivos[m] && !(doc.meses[m]?.de > p.mes))) doc.meses[m] = { ...v, de: p.mes };
  }
  return doc;
}
export async function importarPlanilha(t, { nome, base64 }) {
  if (typeof base64 !== 'string' || base64.length < 100) throw new Error('Escolha o arquivo da planilha (.xlsx).');
  if (base64.length > 11_000_000) throw new Error('Arquivo grande demais (máximo 8 MB).');
  const p = await lerPlanilha(Buffer.from(base64, 'base64'));
  if (`${p.ano}-${String(p.mes).padStart(2, '0')}` > hojeMaceio().slice(0, 7)) throw new Error('Esta planilha é de um mês que ainda não começou. Confira o título da aba FATURAMENTO.');
  const antes = await store.obterConfig(t, chaveAno(p.ano), null);
  await store.salvarConfig(t, chaveAno(p.ano), juntarPlanilha(antes, p, String(nome || 'planilha.xlsx').slice(0, 120), new Date().toISOString()));
  return { ok: true, mes: p.mes, ano: p.ano, contratos: p.vendas.qtd, valor: p.vendas.valor, ultimoDia: p.vendas.ultimoDia };
}

// a planilha equivalente ao mes pedido (null se aquele mes ainda nao foi enviado: nunca usa a de outro mes no lugar)
export function planilhaDoMes(doc, mes) {
  const n = Number(mes.slice(5, 7));
  if (!doc || doc.ano !== Number(mes.slice(0, 4)) || !doc.arquivos?.[n]) return null;
  const { entradas, pagamentos, lucro } = doc.meses[n] || {};
  return { ...doc.arquivos[n], vendas: doc.vendas[n], entradas, pagamentos, lucro, caixa: doc.caixas[n] || null };
}
const ultimo = (o) => Object.keys(o || {}).map(Number).sort((a, b) => b - a)[0];

// ---------- resumo para o painel do gestor ----------
export async function resumo(t, { metricasMeta, mes: pedido }) {
  const hoje = hojeMaceio(); const atual = hoje.slice(0, 7);
  const mes = MES_RE.test(pedido || '') && pedido <= atual ? pedido : atual;
  const corrente = mes === atual; const inicio = `${mes}-01`; const fim = corrente ? hoje : ultimoDia(mes);
  const { rows } = pool ? await pool.query("SELECT chave FROM gestao_config WHERE tenant_id = $1 AND chave LIKE 'fonte\\_planilha\\_20%' ORDER BY chave", [t]) : { rows: [] };
  const anos = rows.map((r) => Number(r.chave.slice(-4)));
  // tabela do ano: o ano do mes pedido; em janeiro, antes da primeira planilha, mostra o ano anterior (identificado na tela)
  const ano = anos.includes(Number(mes.slice(0, 4))) ? Number(mes.slice(0, 4)) : anos.at(-1);
  const doc = ano ? await store.obterConfig(t, chaveAno(ano), null) : null;
  const e = await garantir(t);
  let erroMes = null;
  if (!corrente && !(await store.obterConfig(t, chaveMes(mes), null))) await buscarMes(t, mes).catch((err) => { erroMes = String(err.message).slice(0, 200); });
  const guardado = corrente ? null : await store.obterConfig(t, chaveMes(mes), null);
  const [m, h] = await Promise.all([somaPeriodo(t, inicio, fim), corrente ? somaPeriodo(t, hoje, hoje) : null]);
  const fimAnt = somarDias(inicio, -1); const mesmoDia = `${fimAnt.slice(0, 8)}${hoje.slice(8)}`;
  const anterior = await somaPeriodo(t, `${fimAnt.slice(0, 7)}-01`, corrente && mesmoDia < fimAnt ? mesmoDia : fimAnt);
  let meta;
  try {
    meta = await comCache(t, `meta|${inicio}|${fim}`, async () => {
      const r = await metricasMeta(inicio, fim);
      if (!r.contas.length && r.avisos.length) throw new Error(r.avisos.join(' ')); // falha nao fica guardada
      return r;
    });
  } catch (err) { meta = { contas: [], avisos: [err.message] }; }
  const propria = planilhaDoMes(doc, mes); const u = ultimo(doc?.arquivos);
  const anterioresFechados = doc ? Object.keys(doc.arquivos).map(Number).filter((n) => `${ano}-${String(n).padStart(2, '0')}` < mes && doc.meses[n]?.lucro?.realizado !== null && doc.meses[n]?.entradas?.realizado).sort((a, b) => b - a) : [];
  const f = anterioresFechados[0];
  return {
    hoje, mes, corrente, ate: fim, primeiroMes: anos.length ? `${anos[0]}-01` : `${atual.slice(0, 4)}-01`,
    clinicorp: { atualizadoEm: (corrente ? e.atualizadoEm : guardado?.em) || null, erro: (corrente ? e.erro : erroMes) || null, mes: m, hoje: h, anterior, semana: corrente ? e.semana || null : null },
    meta: { contas: meta.contas.map((c) => ({ nome: c.nome, gasto: c.metricas.gasto, conversas: c.metricas.conversas, custo: c.metricas.custoPorConversa })), avisos: meta.avisos },
    planilhaMes: propria, ultimoFechado: f ? { mes: f, entradas: doc.meses[f].entradas.realizado, lucro: doc.meses[f].lucro.realizado } : null,
    planilha: doc ? { ano, meses: doc.meses, vendas: doc.vendas, arquivos: doc.arquivos, mes: u, caixa: doc.caixas[ultimo(doc.caixas)] || null, cac: doc.cacs[ultimo(doc.cacs)] || null } : null,
    // a meta do proprio mes; mes sem planilha ainda usa a ultima conhecida
    metaFaturamento: propria?.vendas.metaMes ?? (u ? doc.vendas[u].metaMes : null) ?? null,
  };
}
