// "Porta" do app Recepcao Lumia (painel da recepcao) para o Clinicorp. SO LEITURA. Regras (aplicadas AQUI, nao no outro app):
//   - chave propria (RECEPCAO_DIGITAL_API_KEY); sem ela a porta fica desligada
//   - so os clientes (tenants) liberados em RECEPCAO_DIGITAL_TENANTS (ex.: "10,12"); qualquer outro e recusado, mesmo com a chave certa
//   - o Clinicorp aceita 25 consultas por hora por assinatura (e a Lumia ja usa parte): tudo aqui tem CACHE e roda "como automatico"
//     (a reserva de consultas para uso manual continua protegida); uma unica consulta traz o dia e os agendamentos futuros, guardada por 2 min
//   - nada sai alem do necessario: id/nome/telefone do paciente, horario, profissional, status. Nenhum dado financeiro
//   GET /api/recepcao-digital/agenda?tenant=10&data=AAAA-MM-DD   - agenda do dia + catalogo de status
//     (a resposta tambem traz "futuros": quem tem consulta marcada de amanha em diante, so ids e datas)
//   GET /api/recepcao-digital/historico?tenant=10&de=AAAA-MM-DD&ate=AAAA-MM-DD - atendimentos de um periodo passado (ate 31 dias)
import express from 'express';
import crypto from 'node:crypto';

const CACHE_AGENDA_MS = 2 * 60 * 1000; const CACHE_CATALOGO_MS = 6 * 3600 * 1000; const DIAS_FUTURO = 400;
const dataOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)) && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d;
const mais = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const hojeSP = (agora = new Date()) => agora.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const hora = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };

// agendamento do Clinicorp -> so o necessario. Itens sem paciente (bloqueios de agenda) e cancelados/excluidos ficam de fora.
export function normalizarAgendamento(a, nomesProf = new Map()) {
  const pacienteId = String(a?.Patient_PersonId ?? a?.PatientId ?? ''); if (!pacienteId || a?.Canceled === 'X' || a?.Deleted === 'X' || a?.Deleted === true) return null;
  return { id: String(a.id ?? ''), pacienteId, paciente: String(a.PatientName || a.Name || '').slice(0, 80), telefone: String(a.MobilePhone || '').replace(/\D/g, '').slice(0, 15), data: String(a.date || '').slice(0, 10), inicio: hora(a.fromTime), fim: hora(a.toTime),
    dentista: nomesProf.get(String(a.Dentist_PersonId)) || '', statusId: String(a.StatusId ?? ''), categoria: String(a.CategoryDescription || '').slice(0, 60) };
}

export function criarRouter(deps, { chave = process.env.RECEPCAO_DIGITAL_API_KEY, tenants = process.env.RECEPCAO_DIGITAL_TENANTS || '', agora = () => new Date() } = {}) {
  const liberados = new Set(String(tenants).split(',').map((x) => Number(x.trim())).filter((n) => Number.isInteger(n) && n > 0));
  const r = express.Router(); const hash = (s) => crypto.createHash('sha256').update(String(s)).digest(); const hashChave = chave ? hash(chave) : null; const janela = [];
  r.use('/api/recepcao-digital', (req, res, next) => {
    if (!hashChave) return res.status(503).json({ erro: 'Integração com a Recepção Lumia desativada (sem RECEPCAO_DIGITAL_API_KEY).' });
    const recebida = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!recebida || !crypto.timingSafeEqual(hash(recebida), hashChave)) return res.status(401).json({ erro: 'Chave inválida.' });
    const t = Date.now(); while (janela.length && t - janela[0] > 60000) janela.shift(); if (janela.length >= 60) return res.status(429).json({ erro: 'Muitas consultas. Tente em instantes.' }); janela.push(t); next();
  });
  const tenantDoPedido = (req, res) => { const t = Number(req.query.tenant); if (!liberados.has(t)) { res.status(403).json({ erro: 'Esse cliente não está liberado para a Recepção Lumia.' }); return null; } return t; };
  const cache = new Map();
  const comCache = (chaveC, ttl, fn) => { const a = cache.get(chaveC); if (a && Date.now() - a.em < ttl) return a.promessa; const p = fn(); cache.set(chaveC, { em: Date.now(), promessa: p }); p.catch(() => cache.delete(chaveC)); if (cache.size > 100) for (const k of [...cache.keys()].slice(0, 50)) cache.delete(k); return p; };
  const falha = (res, err, msg) => { console.error(`[recepcao-digital] ${msg}: ${String(err.message).slice(0, 160)}`); res.status(err.status === 429 ? 429 : 502).json({ erro: err.status === 429 ? String(err.message).slice(0, 200) : msg }); };

  // UMA consulta ao Clinicorp traz o dia E os agendamentos futuros (de hoje ate +400 dias): o dia fica em "agenda" e o resto, so com ids e datas, em "futuros"
  r.get('/api/recepcao-digital/agenda', async (req, res) => {
    const t = tenantDoPedido(req, res); if (t === null) return; const data = String(req.query.data || hojeSP(agora())); if (!dataOk(data)) return res.status(400).json({ erro: 'Data inválida.' });
    try {
      const clin = req.query.manual === '1' && deps.clinicorpManual ? deps.clinicorpManual : deps.clinicorp; // clique de uma pessoa usa a reserva de consultas; a rotina automatica nao
      const catalogo = await comCache(`cat|${t}`, CACHE_CATALOGO_MS, async () => {
        const [status, profs] = await Promise.all([clin.getAppointmentStatusList(t), clin.listProfessionals(t)]);
        return { status: status.map((s) => ({ id: String(s.id), nome: String(s.Description || '').slice(0, 40) })), profs: new Map((Array.isArray(profs) ? profs : profs?.list || []).map((p) => [String(p.id ?? p.PersonId), String(p.name || p.Name || '').slice(0, 60)])) };
      });
      const lista = await comCache(`ag|${t}|${data}`, CACHE_AGENDA_MS, () => clin.listAppointments(t, { from: data, to: mais(data, DIAS_FUTURO) }));
      const todos = lista.map((a) => normalizarAgendamento(a, catalogo.profs)).filter(Boolean);
      res.json({ data, status: catalogo.status, agenda: todos.filter((a) => a.data === data), futuros: todos.filter((a) => a.data > data).map((a) => ({ p: a.pacienteId, d: a.data })), geradoEm: new Date().toISOString() });
    } catch (err) { falha(res, err, 'Não consegui ler a agenda do Clinicorp agora.'); }
  });
  // HISTORICO (so leitura): atendimentos de um periodo passado (ate 31 dias por chamada), para a lista de "pacientes para resgatar" da Recepcao.
  // Uma consulta ao Clinicorp por chamada (cache de 30 min). So o necessario: paciente, telefone, data, dentista, status, categoria.
  r.get('/api/recepcao-digital/historico', async (req, res) => {
    const t = tenantDoPedido(req, res); if (t === null) return; const de = String(req.query.de || ''); const ate = String(req.query.ate || '');
    if (!dataOk(de) || !dataOk(ate) || de > ate || (Date.parse(ate) - Date.parse(de)) / 86400000 > 31 || ate > hojeSP(agora())) return res.status(400).json({ erro: 'Período inválido (máximo 31 dias, sem datas futuras).' });
    try {
      const catalogo = await comCache(`prof|${t}`, CACHE_CATALOGO_MS, async () => ({ profs: new Map((await (async () => { const p = await deps.clinicorp.listProfessionals(t); return Array.isArray(p) ? p : p?.list || []; })()).map((p) => [String(p.id ?? p.PersonId), String(p.name || p.Name || '').slice(0, 60)])) }));
      const lista = await comCache(`hist|${t}|${de}|${ate}`, 30 * 60000, () => deps.clinicorp.listAppointments(t, { from: de, to: ate }));
      res.json({ de, ate, agenda: lista.map((a) => normalizarAgendamento(a, catalogo.profs)).filter(Boolean), geradoEm: new Date().toISOString() });
    } catch (err) { falha(res, err, 'Não consegui ler o histórico do Clinicorp agora.'); }
  });
  return r;
}

// roteador "de verdade" (usado pelo server.js): carrega o Clinicorp so na primeira chamada; tudo roda como rotina automatica (protege a reserva manual)
let roteadorReal = null;
const interno = express.Router();
interno.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/recepcao-digital')) return next();
  try {
    if (!roteadorReal) { const clin = await import('./clinicorp.js'); roteadorReal = criarRouter({ clinicorpManual: { getAppointmentStatusList: (t) => clin.getAppointmentStatusList(t), listProfessionals: (t) => clin.listProfessionals(t), listAppointments: (t, o) => clin.listAppointments(t, o) }, clinicorp: { getAppointmentStatusList: (t) => clin.comoAutomatico(() => clin.getAppointmentStatusList(t)), listProfessionals: (t) => clin.comoAutomatico(() => clin.listProfessionals(t)), listAppointments: (t, o) => clin.comoAutomatico(() => clin.listAppointments(t, o)) } }); }
    roteadorReal(req, res, next);
  } catch (err) { console.error(`[recepcao-digital] falha ao iniciar: ${err.message}`); res.status(500).json({ erro: 'Integração indisponível.' }); }
});
export const router = interno;
