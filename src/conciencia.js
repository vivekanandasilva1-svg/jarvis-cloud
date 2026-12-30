// Aba "ConciencIA": o canal pessoal do dono com a IA e a "planilha" financeira alimentada por ela.
// Os dados sao os da secretaria (sec_*), sempre filtrados por tenant. Acesso: so o dono da conta,
// e so quando a aba foi liberada (super admin ou 'conciencia' marcada no pacote do cliente).
import express from 'express';
import ExcelJS from 'exceljs';
import { pool } from './db.js';
import * as secretaria from './secretaria.js';
import * as tenants from './tenants.js';
import * as tenantConfig from './tenantConfig.js';

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const centavos = (n) => Math.round(n * 100) / 100;

async function liberado(req) {
  if (req.operadorId) return false; // financas pessoais: colaborador nunca ve
  const tenant = await tenants.obterPorId(req.tenantId);
  if (!tenant) return false;
  if (tenant.super_admin) return true;
  return !!(await tenantConfig.obterTabsHabilitadas(tenant.id))?.includes('conciencia');
}

export async function planilha(tenantId, ano) {
  const [lanc, previstos, contas, lembretes, cfg] = await Promise.all([
    secretaria.lancamentosDoAno(tenantId, ano),
    secretaria.listarPrevistos(tenantId, ano),
    secretaria.listarContas(tenantId, { status: 'pendente' }),
    pool.query('SELECT id, mensagem, quando, repetir FROM lembretes WHERE tenant_id = $1 AND enviado = false ORDER BY quando LIMIT 60', [tenantId]),
    secretaria.obterConfigAvisos(tenantId),
  ]);
  return {
    ano,
    hoje: secretaria.hojeMaceio(),
    categorias: secretaria.CATEGORIAS,
    lancamentos: lanc,
    previstos,
    contas,
    lembretes: lembretes.rows,
    config: cfg,
    alertas: await secretaria.riscos(tenantId),
  };
}

async function gerarExcel(tenantId, ano) {
  const d = await planilha(tenantId, ano);
  const wb = new ExcelJS.Workbook();
  const dinheiro = '"R$" #,##0.00;[Red]-"R$" #,##0.00';
  const cabecalho = (ws) => { ws.getRow(1).font = { bold: true, color: { argb: 'FF111111' } }; ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD4AF37' } }; };
  const soma = (mes, tipo, cat) => centavos(d.lancamentos.filter((l) => Number(l.data.slice(5, 7)) === mes && l.tipo === tipo && (!cat || l.categoria === cat)).reduce((s, l) => s + l.valor, 0));

  const resumo = wb.addWorksheet('Resumo');
  resumo.addRow(['Conta', ...MESES, 'TOTAL']);
  const linha = (nome, valores) => resumo.addRow([nome, ...valores, centavos(valores.reduce((a, b) => a + b, 0))]);
  const entradas = MESES.map((_, i) => soma(i + 1, 'entrada'));
  const saidas = MESES.map((_, i) => soma(i + 1, 'saida'));
  linha('RENDA TOTAL', entradas);
  linha('DESPESA TOTAL', saidas);
  for (const c of d.categorias) linha(c, MESES.map((_, i) => soma(i + 1, 'saida', c)));
  linha('SALDO', entradas.map((v, i) => centavos(v - saidas[i])));
  cabecalho(resumo);
  resumo.columns.forEach((col, i) => { col.width = i ? 14 : 24; if (i) col.numFmt = dinheiro; });

  MESES.forEach((nome, i) => {
    const ws = wb.addWorksheet(nome);
    ws.addRow(['Data', 'Descrição', 'Entrada', 'Saída', 'Área', 'Tipo']);
    for (const l of d.lancamentos.filter((x) => Number(x.data.slice(5, 7)) === i + 1)) {
      ws.addRow([l.data.split('-').reverse().join('/'), l.descricao, l.tipo === 'entrada' ? l.valor : null, l.tipo === 'saida' ? l.valor : null, l.categoria || '', l.grupo || '']);
    }
    ws.addRow([]);
    ws.addRow(['Área', 'Previsto', 'Real', 'Diferença']).font = { bold: true };
    for (const c of d.categorias) {
      const prev = d.previstos.find((p) => p.mes === `${ano}-${String(i + 1).padStart(2, '0')}` && p.categoria === c)?.valor || 0;
      const real = soma(i + 1, 'saida', c);
      const r = ws.addRow([c, prev, real, centavos(prev - real)]);
      [2, 3, 4].forEach((n) => { r.getCell(n).numFmt = dinheiro; });
    }
    cabecalho(ws);
    [14, 36, 16, 16, 22, 14].forEach((w, n) => { ws.getColumn(n + 1).width = w; });
    ws.eachRow((r, n) => { if (n > 1 && typeof r.getCell(1).value === 'string' && /^\d\d\//.test(r.getCell(1).value)) [3, 4].forEach((c) => { r.getCell(c).numFmt = dinheiro; }); });
  });
  return wb.xlsx.writeBuffer();
}

export const router = express.Router();

router.use('/api/conciencia', async (req, res, next) => {
  try {
    if (!pool) return res.status(503).json({ erro: 'Precisa do banco de dados configurado.' });
    if (!(await liberado(req))) return res.status(403).json({ erro: 'A ConciencIA não está liberada para este acesso.' });
    next();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const rota = (fn) => async (req, res) => {
  try {
    const r = await fn(req, res);
    if (r !== undefined) res.json(r);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};
const anoDe = (q) => (/^20\d\d$/.test(q) ? q : secretaria.hojeMaceio().slice(0, 4));

router.get('/api/conciencia', rota((req) => planilha(req.tenantId, anoDe(req.query.ano))));
router.get('/api/conciencia/excel', rota(async (req, res) => {
  const ano = anoDe(req.query.ano);
  const buf = await gerarExcel(req.tenantId, ano);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="financeiro-${ano}.xlsx"`);
  res.send(Buffer.from(buf));
}));
router.post('/api/conciencia/entrada', rota((req) => secretaria.registrarEntrada(req.tenantId, req.body || {})));
router.post('/api/conciencia/gasto', rota((req) => secretaria.registrarGasto(req.tenantId, req.body || {})));
router.post('/api/conciencia/previsto', rota((req) => secretaria.definirPrevisto(req.tenantId, req.body || {})));
router.post('/api/conciencia/config', rota((req) => secretaria.salvarConfigAvisos(req.tenantId, req.body || {})));
router.delete('/api/conciencia/:tipo/:id', rota(async (req) => {
  const id = Number(req.params.id);
  if (req.params.tipo === 'entrada') await secretaria.apagarEntrada(req.tenantId, id);
  else if (req.params.tipo === 'gasto') await secretaria.apagarGasto(req.tenantId, id);
  else if (req.params.tipo === 'lembrete') await pool.query('DELETE FROM lembretes WHERE id = $1 AND tenant_id = $2', [id, req.tenantId]);
  else throw new Error('Tipo inválido.');
  return { ok: true };
}));
