// Le a planilha mensal do financeiro ("RESUMO FAT. <MES>.xlsx") e devolve SO TOTAIS (nunca nome de paciente, divisao de
// lucro dos socios ou aplicacoes). Usada pelo app Lumia Gestao: previsto x realizado, vendas por origem, caixa e CAC.
import ExcelJS from 'exceljs';

const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const norm = (s) => semAcento(s).toLowerCase();
const r2 = (n) => Math.round(n * 100) / 100;
// aceita erro de digitacao no nome do mes (ex: "OUTOBRO"): mesmo comeco, mesma letra final e tamanho parecido
export const mesDoTexto = (s) => {
  const n = norm(s);
  const exato = MESES.findIndex((m) => new RegExp(`\\b${m}\\b`).test(n)) + 1;
  return exato || MESES.findIndex((m) => n.split(/[^a-z]+/).some((p) => p.slice(0, 3) === m.slice(0, 3) && p.at(-1) === m.at(-1) && Math.abs(p.length - m.length) <= 1)) + 1;
};

function valor(cel) {
  let v = cel?.value;
  if (v && typeof v === 'object' && !(v instanceof Date)) v = v.richText ? v.richText.map((x) => x.text).join('') : v.result ?? v.text ?? null;
  return v && typeof v === 'object' && !(v instanceof Date) ? null : v; // erro de formula (#REF!) vira vazio
}
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? r2(v) : null);
const texto = (v) => (typeof v === 'string' ? v.trim() : '');

function previstoRealizado(aba) {
  const cel = (l, c) => valor(aba.getRow(l).getCell(c));
  const colunas = []; // [{ mes, col }]: previsto em col, realizado em col+1
  for (let c = 2; c <= 40; c += 1) if (norm(cel(3, c)) === 'previsto') { const mes = mesDoTexto(cel(2, c)); if (mes) colunas.push({ mes, col: c }); }
  if (!colunas.length) return null;
  const blocos = { entradas: [], pagamentos: [], lucro: [], categorias: [] };
  let bloco = null;
  const total = {};
  for (let l = 2; l <= Math.min(aba.rowCount, 200); l += 1) {
    const rot = texto(cel(l, 1));
    const n = norm(rot);
    if (!n) continue;
    if (n === 'entradas') bloco = 'entradas';
    else if (n === 'pagamentos') bloco = 'pagamentos';
    else if (n === 'lucro') bloco = 'lucro';
    else if (n.startsWith('pagtos por categ')) bloco = 'categorias';
    else if (bloco && n === 'total') { total[bloco] ||= l; if (bloco === 'categorias') break; } else if (bloco) blocos[bloco].push({ rot: semAcento(rot) === rot ? rot : rot.replace(/\s+/g, ' '), l });
  }
  if (!total.entradas || !total.pagamentos) return null;
  const par = (l, { col }) => ({ previsto: num(cel(l, col)), realizado: num(cel(l, col + 1)) });
  const meses = {};
  for (const c of colunas) {
    const e = par(total.entradas, c); const p = par(total.pagamentos, c);
    // mes ainda nao fechado: a coluna "realizado" fica zerada; isso e' "nao preenchido", nao R$ 0
    if (!e.realizado) e.realizado = null;
    if (!p.realizado) p.realizado = null;
    meses[c.mes] = {
      entradas: e, pagamentos: p,
      lucro: { previsto: e.previsto !== null && p.previsto !== null ? r2(e.previsto - p.previsto) : null, realizado: e.realizado !== null && p.realizado !== null ? r2(e.realizado - p.realizado) : null },
      formas: blocos.entradas.map((x) => ({ nome: x.rot, ...par(x.l, c) })),
      categorias: blocos.categorias.map((x) => ({ nome: x.rot, ...par(x.l, c) })).filter((x) => x.previsto || x.realizado),
    };
  }
  return meses;
}

function origemPadrao(s) {
  const n = norm(s);
  if (!n) return 'Sem origem';
  if (/meta|facebook|instagram/.test(n)) return 'Meta Ads';
  if (/alerta/.test(n)) return 'Alerta de retorno';
  if (/indica/.test(n)) return 'Indicação';
  if (/follow/.test(n)) return 'Follow-up';
  if (/resgate/.test(n)) return 'Resgate';
  if (/antigo/.test(n)) return 'Paciente antigo';
  if (/google/.test(n)) return 'Google';
  if (/placa|fachada/.test(n)) return 'Placa / fachada';
  return 'Outras';
}

function contratos(aba) {
  const cel = (l, c) => valor(aba.getRow(l).getCell(c));
  const tit = texto(cel(1, 1));
  const mes = mesDoTexto(tit); const ano = Number(tit.match(/20\d\d/)?.[0]) || null;
  if (!mes || !ano) return null;
  const col = {};
  for (let c = 1; c <= 8; c += 1) { const n = norm(cel(2, c)); if (n.startsWith('data')) col.data = c; else if (n === 'origem') col.origem = c; else if (n.startsWith('valor contr')) col.valor = c; else if (n === 'entrada') col.entrada = c; }
  if (!col.data || !col.origem || !col.valor) return null;
  const origens = {}; let ultimoDia = null; let qtd = 0; let soma = 0; let entrada = 0;
  // toda linha acima do TOTAL e' do mes da planilha, mesmo com a data digitada como texto ou com ano/mes trocado
  let totalPlanilha = null;
  for (let l = 3; l <= Math.min(aba.rowCount, 1500); l += 1) {
    const d = cel(l, col.data);
    if (typeof d === 'string' && norm(d).startsWith('total')) { totalPlanilha = num(cel(l, col.valor)); break; }
    const v = num(cel(l, col.valor));
    if (!v) continue;
    const o = (origens[origemPadrao(cel(l, col.origem))] ||= { qtd: 0, valor: 0 });
    o.qtd += 1; o.valor = r2(o.valor + v); qtd += 1; soma = r2(soma + v); entrada = r2(entrada + (num(cel(l, col.entrada)) || 0));
    const br = typeof d === 'string' ? d.match(/^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/) : null;
    const iso = d instanceof Date ? d.toISOString().slice(0, 10) : br ? `${br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}` : '';
    if (iso.startsWith(`${ano}-${String(mes).padStart(2, '0')}`) && (!ultimoDia || iso > ultimoDia)) ultimoDia = iso;
  }
  let metaMes = null;
  for (let c = 9; c <= 16 && !metaMes; c += 1) { const m = texto(cel(1, c)).match(/meta.*R\$\s*([\d.]+),\d\d/i); if (m) metaMes = Number(m[1].replace(/\./g, '')); }
  return { ano, mes, qtd, valor: soma, entrada, ultimoDia, origens, metaMes, totalPlanilha };
}

// a aba tem blocos antigos (2023, 2024) na mesma folha: vale o par "SALDO dd/mm/aaaa" + "SALDO DO BANCO..." logo abaixo,
// e fica o de data mais nova
function caixa(aba) {
  let melhor = null;
  for (let l = 1; l <= 60; l += 1) for (let c = 1; c <= 14; c += 1) {
    const m = semAcento(valor(aba.getRow(l).getCell(c))).match(/^saldo ?(\d\d)\/(\d\d)\/(\d{4})$/i);
    if (!m || !norm(valor(aba.getRow(l + 1).getCell(c))).startsWith('saldo do banco')) continue;
    const v = num(valor(aba.getRow(l + 1).getCell(c + 1)));
    const data = `${m[3]}-${m[2]}-${m[1]}`;
    if (v !== null && (!melhor || data > melhor.data)) melhor = { data, saldo: v };
  }
  return melhor;
}

function cac(aba) {
  const mes = mesDoTexto(valor(aba.getRow(1).getCell(1)));
  const achar = (ini) => { for (let l = 2; l <= 25; l += 1) if (norm(valor(aba.getRow(l).getCell(1))).startsWith(ini) && num(valor(aba.getRow(l).getCell(2))) !== null) return num(valor(aba.getRow(l).getCell(2))); return null; };
  const custo = achar('inv / pac');
  return mes && custo !== null ? { mes, investido: achar('total investido'), novos: achar('pacientes novos'), custo } : null;
}

export async function lerPlanilha(buffer) {
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buffer); } catch { throw new Error('Não consegui abrir o arquivo. Envie a planilha em .xlsx.'); }
  const abas = wb.worksheets;
  const acha = (re, ok) => abas.filter((a) => re.test(norm(a.name).replace(/\s/g, ''))).map(ok).find(Boolean) || null;
  const vendas = acha(/^faturamento$/, contratos);
  const meses = acha(/^previstoxrealizado/, previstoRealizado);
  if (!vendas || !meses) throw new Error('Esta não parece ser a planilha "Resumo de Faturamento": faltam as abas FATURAMENTO ou PREVISTOxREALIZADO.');
  return { ano: vendas.ano, mes: vendas.mes, meses, vendas, caixa: acha(/^fluxodecaixa$/, caixa), cac: acha(/^cac$/, cac) };
}
