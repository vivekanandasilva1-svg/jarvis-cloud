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
const emAndamento = new Map(); // tenant -> promessa (duas telas abertas nao gastam consulta em dobro)
async function sincronizarAgora(t) {
  const hoje = hojeMaceio(); const mes = hoje.slice(0, 7);
  const estado = (await store.obterConfig(t, 'fonte_clinicorp', {})) || {};
  try {
    const status = estado.status?.length ? estado.status : (await clinicorp.getAppointmentStatusList(t)).map((s) => ({ id: String(s.id), Type: s.Type }));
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
      const [ag, fi] = [await clinicorp.listAppointments(t, { from: `${mesAnt}-01`, to: somarDias(ult, 60) }), await clinicorp.getFinancialSummary(t, { from: `${mesAnt}-01`, to: ult })];
      if (!Array.isArray(ag) || !Array.isArray(fi?.values)) throw new Error('O Clinicorp respondeu num formato inesperado (mês anterior).');
      await store.salvarConfig(t, chaveMes(mesAnt), resumirMes({ mes: mesAnt, ate: ult, agenda: ag, financeiro: fi.values, status }));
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
export async function atualizarAgora(t) {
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
  return { ...soma, categorias };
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
export async function importarPlanilha(t, { nome, base64 }) {
  if (typeof base64 !== 'string' || base64.length < 100) throw new Error('Escolha o arquivo da planilha (.xlsx).');
  if (base64.length > 11_000_000) throw new Error('Arquivo grande demais (máximo 8 MB).');
  const p = await lerPlanilha(Buffer.from(base64, 'base64'));
  const antes = (await store.obterConfig(t, 'fonte_planilha', null)) || {};
  const mesmoAno = antes.ano === p.ano;
  const vendas = { ...(mesmoAno ? antes.vendas : {}), [p.mes]: p.vendas };
  // planilha de um mes antigo so completa as vendas daquele mes; nao volta o previsto x realizado para tras
  const antiga = antes.ano > p.ano || (mesmoAno && antes.mes > p.mes);
  if (antes.ano > p.ano) throw new Error(`Já existe uma planilha de ${antes.ano} importada; esta é de ${p.ano}.`);
  const base = antiga ? { ...antes } : { ano: p.ano, mes: p.mes, meses: p.meses, caixa: p.caixa, cac: p.cac, arquivo: String(nome || 'planilha.xlsx').slice(0, 120), importadoEm: new Date().toISOString() };
  await store.salvarConfig(t, 'fonte_planilha', { ...base, vendas });
  return { ok: true, mes: p.mes, ano: p.ano, contratos: p.vendas.qtd, valor: p.vendas.valor, ultimoDia: p.vendas.ultimoDia };
}

// ---------- resumo para o painel do gestor ----------
export async function resumo(t, { metricasMeta }) {
  const hoje = hojeMaceio(); const mes = hoje.slice(0, 7); const inicio = `${mes}-01`;
  const planilha = await store.obterConfig(t, 'fonte_planilha', null);
  const e = await garantir(t);
  const [m, h] = await Promise.all([somaPeriodo(t, inicio, hoje), somaPeriodo(t, hoje, hoje)]);
  const fimAnt = somarDias(inicio, -1); const iniAnt = `${fimAnt.slice(0, 7)}-01`;
  const mesmoDia = `${fimAnt.slice(0, 8)}${hoje.slice(8)}`;
  const anterior = await somaPeriodo(t, iniAnt, mesmoDia < fimAnt ? mesmoDia : fimAnt);
  let meta;
  try { meta = await comCache(t, `meta|${hoje}`, async () => {
      const r = await metricasMeta(inicio, hoje);
      if (!r.contas.length && r.avisos.length) throw new Error(r.avisos.join(' ')); // falha nao fica guardada
      return r;
    }); } catch (err) { meta = { contas: [], avisos: [err.message] }; }
  const metaMes = planilha ? planilha.vendas?.[planilha.mes]?.metaMes ?? null : null;
  return {
    hoje, clinicorp: { atualizadoEm: e.atualizadoEm || null, erro: e.erro || null, mes: m, hoje: h, anterior, semana: e.semana || null },
    meta: { contas: meta.contas.map((c) => ({ nome: c.nome, gasto: c.metricas.gasto, conversas: c.metricas.conversas, custo: c.metricas.custoPorConversa })), avisos: meta.avisos },
    planilha, metaFaturamento: metaMes,
  };
}
