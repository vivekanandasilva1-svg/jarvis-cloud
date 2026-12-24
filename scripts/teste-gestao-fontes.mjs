// node scripts/teste-gestao-fontes.mjs - testa os calculos das fontes do app de gestao com dados INVENTADOS
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { resumirMes, semProximoAgendamento, juntarPlanilha, planilhaDoMes } from '../src/gestaoFontes.js';
import { lerPlanilha, mesDoTexto } from '../src/gestaoPlanilha.js';
import { criarRotina } from '../src/gestaoRotina.js';

const status = [{ id: '1', Type: 'CONFIRMED' }, { id: '4', Type: 'CHECKOUT' }, { id: '8', Type: 'MISSED' }];
const ag = (p, dia, st, extra = {}) => ({ Patient_PersonId: p, date: `${dia}T05:00:00.000Z`, StatusId: st, CategoryDescription: 'AVALIAÇÃO', CreateDate: '2026-12-02T15:00:00Z', CreateUserName: 'CAMILA', ...extra });
const agenda = [
  ag(1, '2026-12-03', 4), ag(2, '2026-12-03', 8), ag(3, '2026-12-03', 4, { CategoryDescription: 'Tratamento' }),
  ag(3, '2026-12-20', 1, { CategoryDescription: 'Tratamento' }), ag(4, '2026-12-04', 4, { Deleted: 'X' }),
  ag(5, '2026-12-04', undefined, { CreateDate: '2026-12-03T02:30:00Z', CreateUserName: 'Camila' }), // 23h30 do dia 2 em Maceio
  { date: '2026-12-03T05:00:00Z', ItemType: 'BLOQUEIO' },
];
const fin = [
  { AtomicDate: 20261203, PostType: 'REVENUE', Amount: 100.1, TreatmentId: 9 }, { AtomicDate: 20261203, PostType: 'REVENUE', Amount: 50.2, TreatmentId: 9 },
  { AtomicDate: 20261203, PostType: 'RECEIVED', Amount: 80 }, { AtomicDate: 20261204, PostType: 'EXPENSES', Amount: 30, Category: 'LABORATORIO PROTESE' }, { AtomicDate: 20261130, PostType: 'REVENUE', Amount: 999 },
];
const m = resumirMes({ mes: '2026-12', ate: '2026-12-05', agenda, financeiro: fin, status });
assert.deepEqual(m.dias['2026-12-03'], { agendados: 3, atendidos: 2, faltas: 1, avaliacoes: 0, avCompareceram: 1, avFaltaram: 1, contratos: 1, vendas: 150.3, recebido: 80, despesas: 0 });
assert.equal(m.dias['2026-12-02'].avaliacoes, 3);
assert.deepEqual(m.porPessoa['2026-12-02'], { camila: 3 });
assert.deepEqual(m.categorias, { '2026-12-04': { 'LABORATORIO PROTESE': 30 } });
assert.equal(Object.keys(m.dias).length, 5);
assert.deepEqual(semProximoAgendamento({ agenda, status, hoje: '2026-12-08' }), { atendidos: 2, semProximo: 1 });

const wb = new ExcelJS.Workbook();
const f = wb.addWorksheet('FATURAMENTO');
f.addRow(['CONTRATADOS - DEZEMBRO 2026', null, null, null, null, null, null, null, null, 'META DIÁRIA  (R$ 450.000,00)']);
f.addRow(['DATA CONTRAÇÃO', 'PACIENTE', 'ORIGEM', 'VALOR CONTRATADO', 'ENTRADA']);
f.addRow([new Date('2026-12-01'), 'FULANO INVENTADO', 'FOLLOW UP', 1000, 200]);
f.addRow([new Date('2026-12-02'), 'BELTRANO INVENTADO', 'ALERTA DE RETONO', { formula: '250*2', result: 500 }]);
f.addRow(['03/12/2026', 'CICLANO INVENTADO', 'PLACA', 40]); // data digitada como texto
f.addRow([new Date('2025-12-04'), 'OUTRANO INVENTADO', 'PLACA', 60]); // ano trocado
f.addRow(['TOTAL', null, null, 1600]);
const p = wb.addWorksheet('PREVISTOxREALIZADO (2)');
p.getCell('A2').value = 'ENTRADAS'; p.mergeCells('B2:C2'); p.getCell('B2').value = 'NOVEMBRO'; p.mergeCells('D2:E2'); p.getCell('D2').value = 'DEZEMBRO';
p.getRow(3).values = [null, 'PREVISTO', 'REALIZADO', 'PREVISTO', 'REALIZADO'];
p.getRow(4).values = ['PIX', 10, 12, 20, 0]; p.getRow(5).values = ['TOTAL ', 10, 12, 20, 0];
p.getRow(7).values = ['PAGAMENTOS ', 'NOVEMBRO']; p.getRow(9).values = ['TOTAL ', 5, 4, 8, { error: '#REF!' }];
p.getRow(11).values = ['PAGTOS POR CATEGORIAS']; p.getRow(13).values = ['AGUA', 1, 2, 3, 0]; p.getRow(14).values = ['TOTAL', 5, 4, 8, 0];
const cx = wb.addWorksheet('FLUXO DE CAIXA ');
cx.getCell('A3').value = 'SALDO 11/12/2023'; cx.getCell('B3').value = 999; cx.getCell('A5').value = 'SALDO 07/12/2023'; cx.getCell('A6').value = 'SALDO DO BANCO + RECEBIDO DA REDE'; cx.getCell('B6').value = 111;
cx.mergeCells('D12:E12'); cx.getCell('D12').value = { richText: [{ text: 'SALDO ' }, { text: '15/12/2026' }] }; cx.getCell('D13').value = 'SALDO DO BANCO + RECEB.REDE'; cx.getCell('E13').value = 222.5;
const lido = await lerPlanilha(Buffer.from(await wb.xlsx.writeBuffer()));
assert.deepEqual([lido.ano, lido.mes, lido.vendas.valor, lido.vendas.qtd, lido.vendas.metaMes, lido.vendas.ultimoDia], [2026, 12, 1600, 4, 450000, '2026-12-03']);
assert.deepEqual(lido.vendas.origens, { 'Follow-up': { qtd: 1, valor: 1000 }, 'Alerta de retorno': { qtd: 1, valor: 500 }, 'Placa / fachada': { qtd: 2, valor: 100 } });
assert.deepEqual(lido.meses[11].lucro, { previsto: 5, realizado: 8 });
assert.deepEqual(lido.meses[12].entradas, { previsto: 20, realizado: null });
assert.deepEqual(lido.meses[11].categorias, [{ nome: 'AGUA', previsto: 1, realizado: 2 }]);
assert.ok(!/INVENTADO/.test(JSON.stringify(lido)), 'nome de paciente nunca sai da planilha');
assert.deepEqual(lido.caixa, { data: '2026-12-15', saldo: 222.5 });
await assert.rejects(lerPlanilha(Buffer.from('nao sou planilha')), /xlsx/);

assert.deepEqual(['CONTRATADOS - OUTOBRO 2026', 'MARÇO', 'MARKETING', 'MAIO/2026', 'nada'].map(mesDoTexto), [10, 3, 0, 5, 0]);

// cada mes usa a planilha dele, em qualquer ordem de envio
const pl = (mes, valores) => ({ ano: 2026, mes, vendas: { valor: mes }, caixa: null, cac: { mes: 10, custo: mes }, meses: Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, { entradas: { realizado: v } }])) });
for (const ordem of [[10, 11, 12], [12, 11, 10], [11, 12, 10]]) {
  const doc = ordem.reduce((d, m) => juntarPlanilha(d, pl(m, { 9: m * 100, 10: m * 10, 11: m * 10 + 1, 12: m * 10 + 2 }), `${m}.xlsx`, 'x'), null);
  assert.deepEqual([9, 10, 11, 12].map((m) => doc.meses[m].entradas.realizado), [1200, 100, 111, 122], ordem.join());
  assert.equal(doc.cacs[10].custo, 12);
  assert.equal(planilhaDoMes(doc, '2026-11').arquivo, '11.xlsx');
  assert.equal(planilhaDoMes(doc, '2026-09'), null); // sem planilha propria: nunca empresta a de outro mes
  assert.equal(planilhaDoMes(doc, '2025-11'), null);
}

// rotina: automatico entra, lancamento manual vale mais, e sem fonte nada muda
const cfg = { comercial_crcs: [{ id: 'c1', nome: 'Camila', ativo: true }] };
const repo = (linhas, auto) => ({ obterConfig: async (_, k, pd) => cfg[k] ?? pd, diarioDoPeriodo: async () => linhas, ...(auto && { autoDiario: async () => auto }) });
const auto = { '2026-12-02': { geral: { agendamentos: 7, comparecimentos: 3, fechamentos: 2 }, pessoas: { camila: 4, 'camila souza': 1, paula: 2 } } };
const ver = (l, a) => criarRotina(repo(l, a), { hoje: () => '2026-12-02' }).comercial(1);
let c = await ver([], auto);
assert.deepEqual([c.geral.agendamentos.valor, c.geral.agendamentos.origem, c.mes.geral.fechamentos.valor, c.porCrc[0].valores.agendamentos.valor, c.porCrc[0].mes.agendamentos], [7, 'clinicorp', 2, 5, 5]);
assert.equal(c.porCrc[0].valores.ligacoes.valor, null);
c = await ver([{ dia: '2026-12-02', crc: '', indicador: 'agendamentos', valor: 9 }, { dia: '2026-12-02', crc: 'c1', indicador: 'agendamentos', valor: 1 }], auto);
assert.deepEqual([c.geral.agendamentos.valor, c.geral.agendamentos.origem, c.porCrc[0].valores.agendamentos.valor], [9, 'lancado', 1]);
c = await ver([], null);
assert.equal(c.geral.agendamentos.valor, null);
console.log('fontes da gestao: todos os testes passaram');
process.exit(0);
