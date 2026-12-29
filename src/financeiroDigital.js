// "Porta" do app Financeiro Digital Lumia (app separado). Regras aplicadas AQUI, nao no outro app:
//   - chave propria (FINANCEIRO_DIGITAL_API_KEY); sem ela a porta fica desligada
//   - so os clientes (tenants) liberados em FINANCEIRO_DIGITAL_TENANTS (ex.: "10"); qualquer outro e recusado, mesmo com a chave certa
//   - Clinicorp SO LEITURA, com cache: cada busca nova gasta no maximo 4 das 25 consultas por hora
//   - WhatsApp: so PDF, com limite por hora, desligado ate FINANCEIRO_DIGITAL_WHATSAPP=1, e SEMPRE pelo numero que o dono escolheu no app:
//     o numero de teste do administrador (FINANCEIRO_DIGITAL_INSTANCIA_TESTE) so entrega para FINANCEIRO_DIGITAL_DESTINOS_TESTE
//     nunca cai no numero ativo da conta (foi a causa do envio errado de 24/11). Numero de outra conta ou desconectado = nao envia
//   GET  /api/financeiro-digital/radar?tenant=10&de=AAAA-MM-DD&ate=AAAA-MM-DD  - procedimentos aprovados no periodo e ainda nao executados + agenda
//   GET  /api/financeiro-digital/lancamentos?tenant=10&de=AAAA-MM-DD&ate=AAAA-MM-DD  - recebimentos e despesas um a um, para a conciliacao bancaria (1 consulta por mes)
//   GET  /api/financeiro-digital/financeiro?tenant=10&mes=AAAA-MM  - recebidos por forma, despesas por categoria e contratos do mes (no maximo 3 consultas)
//   POST /api/financeiro-digital/whatsapp  { tenant, instancia, numero, nome, legenda, base64 }
//   GET  /api/financeiro-digital/numeros?tenant=10  - numeros de WhatsApp da conta, para o dono escolher
//   POST /api/financeiro-digital/numeros/conectar  { tenant, nome } ou { tenant, instancia }  - cria um numero SO DE ENVIO e devolve o QR Code; repetir a chamada acompanha a conexao
//     so mexe nos numeros criados por aqui ("Financeiro <cliente> - <nome>"): os da Lumia se reconectam na Lumia, porque la podem religar CRM e IA
import express from 'express';
import crypto from 'node:crypto';

const CACHE_RADAR_MS = 10 * 60000; const CACHE_CATALOGO_MS = 6 * 3600000; const DIAS_FUTURO = 400; const ENVIOS_HORA = 40; const MAX_NUMEROS = 5;
const dataOk = (d) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d))) return false; const x = new Date(`${d}T12:00:00Z`); return !Number.isNaN(x.getTime()) && x.toISOString().slice(0, 10) === d; };
const mais = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diaLocal = (v) => { const d = new Date(v || NaN); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }); };
const hora = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
const sim = (v) => v === 'X' || v === true;

// mesma regra do relatorio "Procedimentos Nao Executados" do Clinicorp: orcamento APROVADO no periodo, procedimento "Aprovado" e nao executado
// (conferido em dezembro/2026: 162 itens, iguais por profissional). Telefone e documentos nunca saem daqui.
// O que cada consulta foi: a observacao da agenda e lida so aqui e nunca sai; vao apenas os sinais (avaliacao, etapa, temas).
//   avaliacao = categoria de avaliacao/conversa, observacao de avaliacao sem categoria, primeira visita sem categoria de tratamento, ou dentista que so avalia (70% ou mais das consultas do periodo)
//   etapa = moldagem, prova, ajuste e afins: o procedimento ainda nao terminou. registrado = o paciente teve alguma execucao lancada naquele dia ou ate 2 dias depois
const TEMAS = [['restauracao', /restaura|amalgama/], ['faceta', /faceta|lente/], ['canal', /canal|endodon/], ['extracao', /exodon|extrac|extrai|siso/], ['coroa', /coroa|cimenta|pino/], ['manutencao', /manuten/], ['limpeza', /raspag|profila|limpeza/], ['clareamento', /claream/], ['orto', /\borto|aparelho|conten/], ['protese', /protes|protet|protocolo|dentadura/], ['cirurgia', /cirurg|implante/], ['placa', /\bplaca|bruxi/], ['escova', /escova/]];
const plano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); const temasDe = (t) => { const x = plano(t); return TEMAS.filter(([, r]) => r.test(x)).map(([k]) => k); };
const ETAPA = /\bmold|escane|\bprova\b|ajust|retorno|sutura|\brevis/; const FIM_ETAPA = /entreg|instala|cimenta|finaliz/; const EH_AVAL = /avalia|conversar/;
export function montarRadar({ orcamentos, agenda, status, profissionais, de, ate, desde = de }) {
  const nomes = new Map(profissionais.map((p) => [String(p.id ?? p.PersonId), String(p.name || p.Name || '').trim().slice(0, 80)])); const tipo = new Map(status.map((s) => [String(s.id), String(s.Type || '')]));
  const abertos = []; const vistos = new Set();
  for (const e of orcamentos) {
    if (e?.Status !== 'APPROVED') continue; const aprovado = diaLocal(e.ApprovedDate); if (!aprovado || aprovado < desde || aprovado > ate) continue;
    for (const p of e.ProcedureList || []) {
      if (sim(p.Executed) || sim(p.Deleted) || sim(p.NotApproved) || p.StatusDescription !== 'Aprovado' || vistos.has(String(p.id))) continue; vistos.add(String(p.id));
      abertos.push({ p: String(p.Patient_PersonId ?? e.PatientId ?? ''), paciente: String(e.PatientName || '').trim().slice(0, 100), dentista: nomes.get(String(p.Dentist_PersonId)) || String(p.DentistName || '').trim().slice(0, 80), procedimento: String(p.OperationDescription || '').trim().slice(0, 200), regiao: String(p.Tooth || '').trim().slice(0, 40), valor: Number(p.FinalAmount) || 0, aprovado, temas: temasDe(p.OperationDescription) });
    }
  }
  const comAberto = new Set(abertos.map((a) => a.p)); const visitas = []; const feitos = new Set();
  for (const e of orcamentos) for (const p of e?.ProcedureList || []) { const d = sim(p.Executed) && !sim(p.Deleted) && !/avaliac/.test(plano(p.OperationDescription)) && diaLocal(p.ExecutedDate); if (d) for (const n of [0, 1, 2]) feitos.add(`${p.Patient_PersonId}|${mais(d, -n)}`); }
  const ehAval = (a) => { const c = plano(a.CategoryDescription); return EH_AVAL.test(c) || (!c.trim() && EH_AVAL.test(plano(a.Notes))) || (!!a.FirstAppointment && !/tratamento|cirurg|manuten/.test(c)); };
  const conta = new Map(); for (const a of agenda) if (tipo.get(String(a?.StatusId)) === 'CHECKOUT' && String(a.date).slice(0, 10) <= ate) { const k = String(a.Dentist_PersonId); const c = conta.get(k) || [0, 0]; c[0]++; if (ehAval(a)) c[1]++; conta.set(k, c); }
  const soAvalia = new Set([...conta].filter(([, [n, av]]) => n >= 5 && av / n >= 0.7).map(([k]) => k));
  for (const a of agenda) {
    const p = String(a?.Patient_PersonId ?? a?.PatientId ?? ''); const data = String(a?.date || '').slice(0, 10); if (!p || !data || sim(a.Canceled) || sim(a.Deleted)) continue;
    const t = tipo.get(String(a.StatusId)) || ''; const atendido = t === 'CHECKOUT'; if (!comAberto.has(p) && !(atendido && data <= ate)) continue;
    const nota = plano(a.Notes); const cat = plano(a.CategoryDescription);
    visitas.push({ avaliacao: ehAval(a) || soAvalia.has(String(a.Dentist_PersonId)), incerta: !cat.trim() && !nota.trim(), etapa: ETAPA.test(nota) && !FIM_ETAPA.test(nota), registrado: feitos.has(`${p}|${data}`), temas: temasDe(`${nota} ${cat} ${a.Procedures || ''}`), p, paciente: String(a.PatientName || a.Name || '').trim().slice(0, 100), dentista: nomes.get(String(a.Dentist_PersonId)) || '', data, inicio: hora(a.fromTime), atendido, faltou: /MISS|NO_?SHOW|CANCEL|FALT/i.test(t) || /falt|cancel|desmarc/i.test(String(status.find((s) => String(s.id) === String(a.StatusId))?.Description || '')), categoria: String(a.CategoryDescription || '').trim().slice(0, 60) });
  }
  return { de, ate, abertos, visitas, coletadoEm: new Date().toISOString() };
}

// Financeiro do mes para as planilhas. Regras conferidas em dezembro/2026: a soma dos recebidos por forma e igual ao TotalIncome do Clinicorp.
//   contrato = receita ligada a um tratamento; entrada = o que foi pago no proprio dia (PIX, dinheiro ou debito). Receita sem tratamento (orto) fica so no total.
const FORMAS = [['Transferência', 'PIX'], ['Dinheiro', 'ESPÉCIE'], ['Cartão de Débito', 'CARTÃO DE DÉBITO'], ['Cartão de Crédito', 'CARTÃO DE CRÉDITO'], ['Boleto', 'BOLETOS']];
const ORIGENS = { Instagram: 'META ADS(FACEBOOK+INSTAGRAM)', Facebook: 'META ADS(FACEBOOK+INSTAGRAM)', 'Indicado por': 'INDICAÇÃO', 'Controle de Indicação': 'INDICAÇÃO', Placa: 'PLACA' };
const c2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const formaRecebida = (x) => { const d = String(x.Description || ''); if (x.EntryType === 'INTEREST_RECEIVED') return 'juros'; if (x.EntryType === 'BUSINES_MANUAL_POST') return 'manual'; if (x.EntryType === 'PATIENT_PAYMENT') return 'dinheiro'; if (/boleto/i.test(d)) return 'boleto'; if (/cr[eé]dito/i.test(d)) return 'credito'; if (/d[eé]bito/i.test(d)) return 'debito'; if (/transfer|pix/i.test(d)) return 'pix'; return 'outros'; };
// previsao do Clinicorp ate o fim do mes: o que falta entrar (boletos e cartoes juntos, ele nao separa) e o que falta pagar
export function montarPrevisao(f) { const l = Array.isArray(f) ? f : f?.list || f?.values; if (!Array.isArray(l) || !l.length || l.some((x) => typeof x?.in_forecast !== 'number' || typeof x?.out_forecast !== 'number')) return null; const s = (k) => c2(l.reduce((a, x) => a + x[k], 0)); return { receber: s('in_forecast'), pagar: s('out_forecast') }; }
// cada recebimento e cada despesa paga do periodo, para conferir com o extrato do banco. extrato = o Clinicorp ja ligou este lancamento a uma linha do extrato
export function montarLancamentos(values) {
  const l = (Array.isArray(values) ? values : []).filter((v) => ['RECEIVED', 'EXPENSES'].includes(v?.PostType) && Number(v.Amount)); const especie = new Set(l.filter((v) => v.PostType === 'RECEIVED' && formaRecebida(v) === 'dinheiro' && v.PaymentForm_CharacteristicId > 0).map((v) => String(v.PaymentForm_CharacteristicId)));
  const limpo = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n); const d = (n) => { const x = String(n); return `${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6, 8)}`; };
  return l.map((v) => { const sai = v.PostType === 'EXPENSES'; return { id: String(v.id), dia: d(v.AtomicDate), tipo: sai ? 'saida' : 'entrada', forma: sai ? (especie.has(String(v.PaymentFormId)) ? 'dinheiro' : 'conta') : formaRecebida(v), valor: c2(Number(v.Amount)), quem: limpo(sai ? v.PaidBookEntryDescription || v.Description : v.PatientName || (formaRecebida(v) === 'manual' ? v.Description : ''), 100), meio: sai && v.PaymentFormId ? String(v.PaymentFormId) : '', categoria: limpo(v.Category, 60), extrato: v.StatementPostId ? String(v.StatementPostId) : null, conciliado: !!(v.StatementPostId || v.ReconcileDateAtomic) }; });
}
export function montarFinanceiro({ resumo, pagamentos, agenda, mes, fluxo }) {
  const rec = { boleto: 0, credito: 0, debito: 0, pix: 0, dinheiro: 0, juros: 0, manual: 0, outros: 0 }; const desp = new Map(); const contratos = []; let semTratamento = 0; const origem = new Map(); const pagos = new Map();
  for (const a of agenda) if (a?.HowDidMeet && !origem.has(String(a.Patient_PersonId))) origem.set(String(a.Patient_PersonId), ORIGENS[a.HowDidMeet] || '');
  for (const p of pagamentos) if (p?.TreatmentId && !sim(p.Canceled) && !sim(p.CancelInstallment)) { const k = String(p.TreatmentId); if (!pagos.has(k)) pagos.set(k, []); pagos.get(k).push(p); }
  for (const v of Array.isArray(resumo?.values) ? resumo.values : []) {
    const valor = Number(v.Amount) || 0;
    if (v.PostType === 'RECEIVED') rec[formaRecebida(v)] += valor;
    else if (v.PostType === 'EXPENSES') { const k = String(v.Category || '').trim().slice(0, 80) || 'SEM CATEGORIA'; desp.set(k, (desp.get(k) || 0) + valor); } else if (v.PostType === 'REVENUE') {
      if (!v.TreatmentId) { semTratamento += valor; continue; } if (!valor) continue; const dia = v.AtomicDate; const l = pagos.get(String(v.TreatmentId)) || []; const usadas = new Map(); let entrada = 0;
      for (const p of l) { usadas.set(p.PaymentForm, (usadas.get(p.PaymentForm) || 0) + 1); if (p.PaymentForm === 'Cartão de Débito' ? p.PostDateAtomic === dia : ['Transferência', 'Dinheiro'].includes(p.PaymentForm) && sim(p.PaymentReceived) && p.ReceivedDateAtomic === dia) entrada += Number(p.Amount) || 0; }
      const nomes = FORMAS.filter(([f]) => usadas.get(f)).map(([f, t]) => (f === 'Boleto' && usadas.get(f) === 1 ? 'BOLETO' : t)); const d = String(dia);
      contratos.push({ id: String(v.id), data: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, paciente: String(v.PatientName || '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 100), valor: c2(valor), entrada: c2(entrada), forma: nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} E ${nomes.at(-1)}` : nomes[0] || '', origem: origem.get(String(v.PersonId)) || '', em: String(v.Date || '') });
    }
  }
  const rendimento = c2((resumo?.values || []).reduce((s, v) => s + (v.PostType === 'RECEIVED' && formaRecebida(v) === 'manual' && /^rend/i.test(String(v.Description || '').trim()) ? Number(v.Amount) || 0 : 0), 0)); // parte de "manual": rendimento da conta
  for (const k of Object.keys(rec)) rec[k] = c2(rec[k]); const total = c2(Object.values(rec).reduce((a, b) => a + b, 0));
  contratos.sort((a, b) => a.data.localeCompare(b.data) || a.em.localeCompare(b.em)); for (const c of contratos) delete c.em;
  return { mes, recebidos: { ...rec, total }, rendimento, previsao: montarPrevisao(fluxo), confere: Math.abs(total - (Number(resumo?.TotalIncome) || 0)) < 0.05, despesas: [...desp].map(([categoria, valor]) => ({ categoria, valor: c2(valor) })).sort((a, b) => a.categoria.localeCompare(b.categoria)), totalDespesas: c2([...desp.values()].reduce((a, b) => a + b, 0)), contratos, semTratamento: c2(semTratamento), coletadoEm: new Date().toISOString() };
}

export function criarRouter(deps, { chave = process.env.FINANCEIRO_DIGITAL_API_KEY, tenants = process.env.FINANCEIRO_DIGITAL_TENANTS || '', whatsapp = process.env.FINANCEIRO_DIGITAL_WHATSAPP === '1', instanciaTeste = process.env.FINANCEIRO_DIGITAL_INSTANCIA_TESTE || '', destinosTeste = process.env.FINANCEIRO_DIGITAL_DESTINOS_TESTE || '', hoje = () => diaLocal(new Date()) } = {}) {
  const liberados = new Set(String(tenants).split(',').map((x) => Number(x.trim())).filter((n) => Number.isInteger(n) && n > 0)); const r = express.Router();
  const hash = (s) => crypto.createHash('sha256').update(String(s)).digest(); const hashChave = chave ? hash(chave) : null; const janela = []; const envios = [];
  r.use('/api/financeiro-digital', (req, res, next) => {
    if (!hashChave) return res.status(503).json({ erro: 'Integração com o Financeiro Digital desativada.' });
    const recebida = String(req.get('authorization') || '').replace(/^Bearer\s+/i, ''); if (!recebida || !crypto.timingSafeEqual(hash(recebida), hashChave)) return res.status(401).json({ erro: 'Chave inválida.' });
    const t = Date.now(); while (janela.length && t - janela[0] > 60000) janela.shift(); if (janela.length >= 60) return res.status(429).json({ erro: 'Muitas consultas. Tente em instantes.' }); janela.push(t); return next();
  });
  const tenantOk = (v, res) => { const t = Number(v); if (!liberados.has(t)) { res.status(403).json({ erro: 'Esse cliente não está liberado para o Financeiro Digital.' }); return null; } return t; };
  const soPara = new Set(String(destinosTeste).split(',').map((x) => x.trim()).filter(Boolean));
  const numerosDe = async (t) => (await deps.numeros(t, instanciaTeste)).map((n) => (n.daConta ? { nome: n.nome, numero: n.numero, conectado: n.conectado } : { nome: n.nome, numero: n.numero, conectado: n.conectado, soTeste: true }));
  const cache = new Map(); const comCache = (k, ttl, fn) => { const a = cache.get(k); if (a && Date.now() - a.em < ttl) return a.v; const v = fn(); cache.set(k, { em: Date.now(), v }); v.catch(() => cache.delete(k)); if (cache.size > 60) cache.delete(cache.keys().next().value); return v; };
  r.get('/api/financeiro-digital/radar', async (req, res) => {
    const t = tenantOk(req.query.tenant, res); if (t === null) return undefined; const de = String(req.query.de || ''); const ate = String(req.query.ate || '');
    const antes = Math.min(62, Math.max(0, Number.parseInt(req.query.antes, 10) || 0)); // dias para tras em que o orcamento pode ter sido aprovado
    if (!dataOk(de) || !dataOk(ate) || de > ate || ate > hoje() || (Date.parse(ate) - Date.parse(de)) / 86400000 > 31) return res.status(400).json({ erro: 'Período inválido (máximo de um mês, sem datas futuras).' });
    try {
      const cat = await comCache(`cat|${t}`, CACHE_CATALOGO_MS, async () => { const [status, p] = await Promise.all([deps.getAppointmentStatusList(t), deps.listProfessionals(t)]); return { status, profissionais: Array.isArray(p) ? p : p?.list || [] }; });
      return res.json(await comCache(`radar|${t}|${de}|${ate}|${antes}`, CACHE_RADAR_MS, async () => { const janelas = [[de, ate]]; const desde = mais(de, -antes); for (let f = mais(de, -1); f >= desde; f = mais(f, -31)) janelas.push([mais(f, -30) > desde ? mais(f, -30) : desde, f]);
        const [listas, agenda] = await Promise.all([Promise.all(janelas.map(([from, to]) => deps.listEstimates(t, { from, to }))), deps.listAppointments(t, { from: de, to: mais(hoje(), DIAS_FUTURO) })]); const ids = new Set(); const orcamentos = listas.flat().filter((e) => e && !ids.has(e.id) && (e.id === undefined || ids.add(e.id))); return montarRadar({ orcamentos, agenda, ...cat, de, ate, desde }); }));
    } catch (err) { console.error(`[financeiro-digital] radar: ${String(err.message).slice(0, 160)}`); return res.status(err.status === 429 ? 429 : 502).json({ erro: err.status === 429 ? String(err.message).slice(0, 200) : 'Não consegui ler o Clinicorp agora.' }); }
  });
  r.get('/api/financeiro-digital/financeiro', async (req, res) => {
    const t = tenantOk(req.query.tenant, res); if (t === null) return undefined; const mes = String(req.query.mes || ''); const h = hoje(); if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(mes) || mes > h.slice(0, 7)) return res.status(400).json({ erro: 'Mês inválido.' });
    const from = `${mes}-01`; const ultimo = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).toISOString().slice(0, 10); const to = ultimo > h ? h : ultimo; const comFluxo = req.query.fluxo === '1'; const rodar = req.query.auto === '1' ? (f) => deps.comoAutomatico(f, { prioridade: true }) : (f) => f();
    try { return res.json(await comCache(`fin|${t}|${mes}|${to}|${comFluxo ? 1 : 0}`, CACHE_RADAR_MS, () => rodar(async () => { const [resumo, pagamentos, agenda, fluxo] = await Promise.all([deps.getFinancialSummary(t, { from, to }), deps.listPayments(t, { from, to, dateType: 'postDate' }), deps.listAppointments(t, { from, to }), comFluxo ? deps.listCashFlow(t, { from, to: ultimo }).catch((e) => { console.error(`[financeiro-digital] previsao: ${String(e.message).slice(0, 120)}`); return null; }) : null]); if (!Array.isArray(resumo?.values)) throw new Error('resumo financeiro sem lista'); return { ...montarFinanceiro({ resumo, pagamentos, agenda, mes, fluxo }), ate: to }; }))); }
    catch (err) { console.error(`[financeiro-digital] financeiro: ${String(err.message).slice(0, 160)}`); return res.status(err.status === 429 ? 429 : 502).json({ erro: err.status === 429 ? String(err.message).slice(0, 200) : 'Não consegui ler o financeiro do Clinicorp agora.' }); }
  });
  r.get('/api/financeiro-digital/lancamentos', async (req, res) => {
    const t = tenantOk(req.query.tenant, res); if (t === null) return undefined; const de = String(req.query.de || ''); const ate = String(req.query.ate || ''); if (!dataOk(de) || !dataOk(ate) || de > ate || ate > hoje() || (Date.parse(ate) - Date.parse(de)) / 86400000 > 75) return res.status(400).json({ erro: 'Período inválido (máximo de dois meses, sem datas futuras).' });
    try { return res.json(await comCache(`lanc|${t}|${de}|${ate}`, CACHE_RADAR_MS, async () => { const janelas = []; for (let i = de; i <= ate; i = mais(i, 31)) janelas.push([i, mais(i, 30) < ate ? mais(i, 30) : ate]); const l = await Promise.all(janelas.map(([from, to]) => deps.getFinancialSummary(t, { from, to }))); if (l.some((x) => !Array.isArray(x?.values))) throw new Error('resumo financeiro sem lista'); const vistos = new Set(); return { de, ate, lancamentos: montarLancamentos(l.flatMap((x) => x.values)).filter((x) => !vistos.has(x.id) && vistos.add(x.id)), coletadoEm: new Date().toISOString() }; })); }
    catch (err) { console.error(`[financeiro-digital] lancamentos: ${String(err.message).slice(0, 160)}`); return res.status(err.status === 429 ? 429 : 502).json({ erro: err.status === 429 ? String(err.message).slice(0, 200) : 'Não consegui ler os lançamentos do Clinicorp agora.' }); }
  });
  r.get('/api/financeiro-digital/numeros', async (req, res) => {
    const t = tenantOk(req.query.tenant, res); if (t === null) return undefined; try { return res.json({ ligado: !!whatsapp, numeros: await numerosDe(t) }); } catch (err) { console.error(`[financeiro-digital] numeros: ${String(err.message).slice(0, 160)}`); return res.status(502).json({ erro: 'Não consegui ler os números de WhatsApp agora.' }); }
  });
  const criando = new Set();
  r.post('/api/financeiro-digital/numeros/conectar', express.json({ limit: '5kb' }), async (req, res) => {
    const b = req.body || {}; const t = tenantOk(b.tenant, res); if (t === null) return undefined; if (!whatsapp) return res.status(503).json({ erro: 'O envio pelo WhatsApp ainda não foi ligado na Lumia.' });
    const prefixo = `Financeiro ${t} - `; const nome = String(b.nome || '').replace(/\s+/g, ' ').trim(); const nova = !b.instancia;
    if (nova && !/^[\p{L}\d][\p{L}\d -]{1,29}$/u.test(nome)) return res.status(400).json({ erro: 'Dê um nome de 2 a 30 letras ou números.' }); const instancia = nova ? prefixo + nome : String(b.instancia);
    if (!instancia.startsWith(prefixo)) return res.status(403).json({ erro: 'Este número é reconectado pela Lumia, na aba WhatsApp.' }); if (criando.has(instancia)) return res.status(409).json({ erro: 'Este número já está sendo criado. Aguarde um instante.' }); criando.add(instancia);
    try {
      const meus = (await numerosDe(t)).filter((n) => !n.soTeste && n.nome.startsWith(prefixo)); const atual = meus.find((n) => n.nome === instancia); let qr;
      if (atual?.conectado) return nova ? res.status(409).json({ erro: 'Já existe um número conectado com esse nome. Escolha outro nome.' }) : res.json({ instancia, conectado: true, numero: atual.numero, qrcode: null });
      if (!atual) {
        if (!nova) return res.status(404).json({ erro: 'Esse número não foi encontrado.' }); if (meus.length >= MAX_NUMEROS) return res.status(409).json({ erro: `Limite de ${MAX_NUMEROS} números criados por aqui. Reconecte um dos que já existem.` });
        qr = (await deps.criarNumero(t, instancia))?.qrcode?.base64;
      } else qr = (await deps.qrDoNumero(instancia))?.base64;
      return res.json({ instancia, conectado: false, numero: atual?.numero || null, qrcode: /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(qr || '')) ? qr : null });
    } catch (err) { console.error(`[financeiro-digital] conectar: ${String(err.message).slice(0, 160)}`); return res.status(502).json({ erro: 'Não consegui falar com o WhatsApp agora. Tente de novo em instantes.' }); } finally { criando.delete(instancia); }
  });
  r.post('/api/financeiro-digital/whatsapp', express.json({ limit: '9mb' }), async (req, res) => {
    const b = req.body || {}; const t = tenantOk(b.tenant, res); if (t === null) return undefined; if (!whatsapp) return res.status(503).json({ erro: 'O envio pelo WhatsApp ainda não foi ligado na Lumia.' });
    const numero = String(b.numero || ''); const base64 = String(b.base64 || ''); if (!/^55\d{10,11}$/.test(numero)) return res.status(400).json({ erro: 'Número de WhatsApp inválido.' });
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || Buffer.from(base64.slice(0, 12), 'base64').subarray(0, 5).toString('latin1') !== '%PDF-') return res.status(400).json({ erro: 'Só é possível enviar PDF.' });
    const instancia = String(b.instancia || ''); if (!instancia) return res.status(400).json({ erro: 'Escolha por qual número o PDF será enviado.' });
    let de; try { de = (await numerosDe(t)).find((n) => n.nome === instancia); } catch { return res.status(502).json({ erro: 'Não consegui conferir o número de envio agora.' }); }
    if (!de) return res.status(400).json({ erro: 'O número escolhido não pertence a esta conta. Escolha outro.' }); if (!de.conectado) return res.status(409).json({ erro: 'O número escolhido não está conectado no WhatsApp. Reconecte ou escolha outro.' });
    if (de.soTeste && !soPara.has(numero)) return res.status(403).json({ erro: 'Este número é só para teste e não envia para esse destino.' });
    const agora = Date.now(); while (envios.length && agora - envios[0] > 3600000) envios.shift(); if (envios.length >= ENVIOS_HORA) return res.status(429).json({ erro: 'Limite de envios por hora atingido.' }); envios.push(agora);
    const nome = `${String(b.nome || 'radar').replace(/\.pdf$/i, '').replace(/[^\w .-]+/g, '-').slice(0, 80)}.pdf`;
    try { const d = await deps.enviarPdf(instancia, numero, { nome, legenda: String(b.legenda || '').slice(0, 900), base64 }); return res.json({ ok: true, id: d?.key?.id || '' }); } catch (err) { console.error(`[financeiro-digital] whatsapp: ${String(err.message).slice(0, 160)}`); return res.status(502).json({ erro: /"exists"\s*:\s*false/.test(String(err.message)) ? 'Esse número não tem WhatsApp.' : 'O WhatsApp da clínica não conseguiu enviar agora.' }); }
  });
  return r;
}

// roteador "de verdade" (usado pelo server.js): carrega o Clinicorp e o WhatsApp so na primeira chamada. Aqui sempre ha uma pessoa clicando (uso manual).
let real = null; export const router = express.Router();
router.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/financeiro-digital')) return next();
  try { if (!real) { const [c, w, t] = await Promise.all([import('./clinicorp.js'), import('./evolutionApi.js'), import('./tenants.js')]); real = criarRouter({ getAppointmentStatusList: c.getAppointmentStatusList, listProfessionals: c.listProfessionals, listEstimates: c.listEstimates, listAppointments: c.listAppointments, getFinancialSummary: c.getFinancialSummary, listPayments: c.listPayments, listCashFlow: c.listCashFlow, comoAutomatico: c.comoAutomatico, numeros: async (id, extra) => { const da = new Set(await t.listarInstanciasDoTenant(id)); return (await w.listarInstancias()).filter((i) => da.has(i.nome) || (extra && i.nome === extra)).map((i) => ({ daConta: da.has(i.nome), nome: i.nome, numero: i.numero, conectado: i.status === 'open' })); }, criarNumero: async (id, nome) => { const d = await w.criarInstancia(nome, { soEnvio: true }); await t.mapearInstanciaParaTenant(nome, id); return d; }, qrDoNumero: w.obterQrCode, enviarPdf: (instancia, n, a) => w.enviarAnexoPor(instancia, n, { tipo: 'document', mimetype: 'application/pdf', ...a }) }); } return real(req, res, next); } catch (err) { console.error(`[financeiro-digital] falha ao iniciar: ${err.message}`); return res.status(500).json({ erro: 'Integração indisponível.' }); }
});
