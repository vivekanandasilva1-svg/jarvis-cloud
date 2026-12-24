// "Porta" do app Financeiro Digital Lumia (app separado). Regras aplicadas AQUI, nao no outro app:
//   - chave propria (FINANCEIRO_DIGITAL_API_KEY); sem ela a porta fica desligada
//   - so os clientes (tenants) liberados em FINANCEIRO_DIGITAL_TENANTS (ex.: "10"); qualquer outro e recusado, mesmo com a chave certa
//   - Clinicorp SO LEITURA, com cache: cada busca nova gasta no maximo 4 das 25 consultas por hora
//   - WhatsApp: so PDF, com limite por hora, desligado ate FINANCEIRO_DIGITAL_WHATSAPP=1, e SEMPRE pelo numero que o dono escolheu no app:
//     o numero de teste do administrador (FINANCEIRO_DIGITAL_INSTANCIA_TESTE) so entrega para FINANCEIRO_DIGITAL_DESTINOS_TESTE
//     nunca cai no numero ativo da conta (foi a causa do envio errado de 24/11). Numero de outra conta ou desconectado = nao envia
//   GET  /api/financeiro-digital/radar?tenant=10&de=AAAA-MM-DD&ate=AAAA-MM-DD  - procedimentos aprovados no periodo e ainda nao executados + agenda
//   POST /api/financeiro-digital/whatsapp  { tenant, instancia, numero, nome, legenda, base64 }
//   GET  /api/financeiro-digital/numeros?tenant=10  - numeros de WhatsApp da conta, para o dono escolher
import express from 'express';
import crypto from 'node:crypto';

const CACHE_RADAR_MS = 10 * 60000; const CACHE_CATALOGO_MS = 6 * 3600000; const DIAS_FUTURO = 400; const ENVIOS_HORA = 40;
const dataOk = (d) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d))) return false; const x = new Date(`${d}T12:00:00Z`); return !Number.isNaN(x.getTime()) && x.toISOString().slice(0, 10) === d; };
const mais = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diaLocal = (v) => { const d = new Date(v || NaN); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }); };
const hora = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
const sim = (v) => v === 'X' || v === true;

// mesma regra do relatorio "Procedimentos Nao Executados" do Clinicorp: orcamento APROVADO no periodo, procedimento "Aprovado" e nao executado
// (conferido em dezembro/2026: 162 itens, iguais por profissional). Telefone e documentos nunca saem daqui.
export function montarRadar({ orcamentos, agenda, status, profissionais, de, ate }) {
  const nomes = new Map(profissionais.map((p) => [String(p.id ?? p.PersonId), String(p.name || p.Name || '').trim().slice(0, 80)])); const tipo = new Map(status.map((s) => [String(s.id), String(s.Type || '')]));
  const abertos = []; const vistos = new Set();
  for (const e of orcamentos) {
    if (e?.Status !== 'APPROVED') continue; const aprovado = diaLocal(e.ApprovedDate); if (!aprovado || aprovado < de || aprovado > ate) continue;
    for (const p of e.ProcedureList || []) {
      if (sim(p.Executed) || sim(p.Deleted) || sim(p.NotApproved) || p.StatusDescription !== 'Aprovado' || vistos.has(String(p.id))) continue; vistos.add(String(p.id));
      abertos.push({ p: String(p.Patient_PersonId ?? e.PatientId ?? ''), paciente: String(e.PatientName || '').trim().slice(0, 100), dentista: nomes.get(String(p.Dentist_PersonId)) || String(p.DentistName || '').trim().slice(0, 80), procedimento: String(p.OperationDescription || '').trim().slice(0, 200), regiao: String(p.Tooth || '').trim().slice(0, 40), valor: Number(p.FinalAmount) || 0, aprovado });
    }
  }
  const comAberto = new Set(abertos.map((a) => a.p)); const visitas = [];
  for (const a of agenda) {
    const p = String(a?.Patient_PersonId ?? a?.PatientId ?? ''); const data = String(a?.date || '').slice(0, 10); if (!p || !data || sim(a.Canceled) || sim(a.Deleted)) continue;
    const t = tipo.get(String(a.StatusId)) || ''; const atendido = t === 'CHECKOUT'; if (!comAberto.has(p) && !(atendido && data <= ate)) continue;
    visitas.push({ p, paciente: String(a.PatientName || a.Name || '').trim().slice(0, 100), dentista: nomes.get(String(a.Dentist_PersonId)) || '', data, inicio: hora(a.fromTime), atendido, faltou: /MISS|NO_?SHOW|CANCEL|FALT/i.test(t) || /falt|cancel|desmarc/i.test(String(status.find((s) => String(s.id) === String(a.StatusId))?.Description || '')), categoria: String(a.CategoryDescription || '').trim().slice(0, 60) });
  }
  return { de, ate, abertos, visitas, coletadoEm: new Date().toISOString() };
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
    if (!dataOk(de) || !dataOk(ate) || de > ate || ate > hoje() || (Date.parse(ate) - Date.parse(de)) / 86400000 > 31) return res.status(400).json({ erro: 'Período inválido (máximo de um mês, sem datas futuras).' });
    try {
      const cat = await comCache(`cat|${t}`, CACHE_CATALOGO_MS, async () => { const [status, p] = await Promise.all([deps.getAppointmentStatusList(t), deps.listProfessionals(t)]); return { status, profissionais: Array.isArray(p) ? p : p?.list || [] }; });
      return res.json(await comCache(`radar|${t}|${de}|${ate}`, CACHE_RADAR_MS, async () => { const [orcamentos, agenda] = await Promise.all([deps.listEstimates(t, { from: de, to: ate }), deps.listAppointments(t, { from: de, to: mais(hoje(), DIAS_FUTURO) })]); return montarRadar({ orcamentos, agenda, ...cat, de, ate }); }));
    } catch (err) { console.error(`[financeiro-digital] radar: ${String(err.message).slice(0, 160)}`); return res.status(err.status === 429 ? 429 : 502).json({ erro: err.status === 429 ? String(err.message).slice(0, 200) : 'Não consegui ler o Clinicorp agora.' }); }
  });
  r.get('/api/financeiro-digital/numeros', async (req, res) => {
    const t = tenantOk(req.query.tenant, res); if (t === null) return undefined; try { return res.json({ ligado: !!whatsapp, numeros: await numerosDe(t) }); } catch (err) { console.error(`[financeiro-digital] numeros: ${String(err.message).slice(0, 160)}`); return res.status(502).json({ erro: 'Não consegui ler os números de WhatsApp agora.' }); }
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
  try { if (!real) { const [c, w, t] = await Promise.all([import('./clinicorp.js'), import('./evolutionApi.js'), import('./tenants.js')]); real = criarRouter({ getAppointmentStatusList: c.getAppointmentStatusList, listProfessionals: c.listProfessionals, listEstimates: c.listEstimates, listAppointments: c.listAppointments, numeros: async (id, extra) => { const da = new Set(await t.listarInstanciasDoTenant(id)); return (await w.listarInstancias()).filter((i) => da.has(i.nome) || (extra && i.nome === extra)).map((i) => ({ daConta: da.has(i.nome), nome: i.nome, numero: i.numero, conectado: i.status === 'open' })); }, enviarPdf: (instancia, n, a) => w.enviarAnexoPor(instancia, n, { tipo: 'document', mimetype: 'application/pdf', ...a }) }); } return real(req, res, next); } catch (err) { console.error(`[financeiro-digital] falha ao iniciar: ${err.message}`); return res.status(500).json({ erro: 'Integração indisponível.' }); }
});
