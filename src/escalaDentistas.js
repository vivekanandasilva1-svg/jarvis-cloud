// Escala dos Dentistas: planilha do Google Sheets (na conta Google conectada pela clinica na aba Agenda)
// com uma aba por mes (dez/2026 a dez/2027). O dono preenche, todo mes, os horarios de atendimento de cada
// dentista (bloco ESCALA); as 12h e as 18h (horario de Maceio) a Lumia le essa escala, puxa a agenda do
// Clinicorp e escreve, no mesmo mes, quantas vagas restam por dentista/dia e quantos agendamentos existem.
// Vaga = horario livre do tamanho da consulta do dentista (aba "Dentistas", coluna Duracao) dentro da escala.
// Tudo por tenant: config numa linha por clinica, Google e Clinicorp sempre os da propria clinica.
import { Router } from 'express';
import { AsyncLocalStorage } from 'node:async_hooks';
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import * as clinicorp from './clinicorp.js';
import * as sheets from './googleSheets.js';
import { estaConectado as googleConectado, conexoes } from './googleAuth.js';
import { lerAbaEscala, calcularMes, mesDaAba } from './escalaClinica.js';

// ---------- periodo e layout da planilha ----------
const MES_INICIO = { ano: 2026, mes: 12 };
const QTD_MESES = 13; // dez/2026 a dez/2027
const MAX_DENT = 15; // linhas reservadas por bloco
const HORARIOS_ATUALIZACAO = ['07:00', '12:00', '18:00'];
const DUR_PADRAO = 30;

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MES_CURTO = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const DIA_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

// linhas (1-based) de cada bloco da aba do mes
const L = {
  titulo: 1, atualizado: 2,
  escTitulo: 4, escCab: 5, escIni: 6,
  vagTitulo: 22, vagCab: 23, vagIni: 24,
  agTitulo: 40, agCab: 41, agIni: 42,
};
const COL_DIA1 = 1; // coluna B (0-based 1) = dia 1 ... AF = dia 31
const COL_TOT = 32; // AG
const ULTIMA_COL = 34; // AI

const CORES = {
  grafite: { red: 0.169, green: 0.169, blue: 0.176 },
  ouro: { red: 0.902, green: 0.722, blue: 0.306 },
  ouroEscuro: { red: 0.784, green: 0.627, blue: 0.29 },
  marfim: { red: 0.961, green: 0.945, blue: 0.902 },
  creme: { red: 0.953, green: 0.925, blue: 0.851 },
  bordo: { red: 0.49, green: 0.122, blue: 0.18 },
  bordoClaro: { red: 0.949, green: 0.839, blue: 0.855 },
  ouroClaro: { red: 0.957, green: 0.906, blue: 0.769 },
  azulClaro: { red: 0.81, green: 0.89, blue: 0.98 },
  cinza: { red: 0.9, green: 0.9, blue: 0.9 },
  branco: { red: 1, green: 1, blue: 1 },
};

function meses() {
  const out = [];
  for (let i = 0; i < QTD_MESES; i++) {
    const idx = MES_INICIO.mes - 1 + i;
    const ano = MES_INICIO.ano + Math.floor(idx / 12);
    const mes = (idx % 12) + 1;
    out.push({ ano, mes, aba: `${MES_CURTO[mes - 1]} ${ano}`, nome: `${MESES[mes - 1]} ${ano}`, dias: new Date(Date.UTC(ano, mes, 0)).getUTCDate() });
  }
  return out;
}

function letra(c) { // 0-based -> A, B, ..., AA
  let s = ''; c += 1;
  while (c > 0) { const r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); }
  return s;
}
const dois = (n) => String(n).padStart(2, '0');
const iso = (ano, mes, dia) => `${ano}-${dois(mes)}-${dois(dia)}`;
const q = (aba) => `'${aba.replace(/'/g, "''")}'`;
function diaSemana(ano, mes, dia) { return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay(); }

function agoraMaceio() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Maceio', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}`, ano: +p.year, mes: +p.month, dia: +p.day };
}

function normalizar(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^(dra?|dr\(a\))\.?\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

// "08-12 14-18", "8h às 12h / 14:00-18:00", "08:30-12" -> [[480,720],[840,1080]] (minutos do dia)
export function lerHorarios(texto) {
  const t = String(texto || '').toLowerCase();
  if (!t.trim() || /folga|^\s*x\s*$|^\s*-\s*$/.test(t)) return [];
  const re = /(\d{1,2})(?:\s*[:h]\s*(\d{2}))?\s*h?\s*(?:-|–|—|às|as|a|ate|até)\s*(\d{1,2})(?:\s*[:h]\s*(\d{2}))?/g;
  const out = [];
  let m;
  while ((m = re.exec(t))) {
    const ini = +m[1] * 60 + (+m[2] || 0);
    const fim = +m[3] * 60 + (+m[4] || 0);
    if (ini >= 0 && fim <= 24 * 60 && fim > ini) out.push([ini, fim]);
  }
  return out;
}

function hhmmParaMin(s) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(s || ''));
  return m ? +m[1] * 60 + +m[2] : null;
}

// vagas de um dia: fatia cada intervalo da escala em blocos do tamanho da consulta; bloco livre = nenhum
// agendamento encostando nele
export function calcularDia(intervalos, agendamentos, duracao) {
  let total = 0;
  let livres = 0;
  for (const [ini, fim] of intervalos) {
    for (let s = ini; s + duracao <= fim; s += duracao) {
      total++;
      const ocupado = agendamentos.some(([a, b]) => a < s + duracao && b > s);
      if (!ocupado) livres++;
    }
  }
  return { total, livres };
}

// ---------- banco ----------
async function garantirTabela() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS escala_dentistas_config (
      tenant_id INT PRIMARY KEY REFERENCES tenants(id),
      planilha_id TEXT,
      planilha_url TEXT,
      ativo BOOLEAN NOT NULL DEFAULT true,
      ultima_sync JSONB,
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  // planilha de escala da propria clinica (so leitura) e o ultimo painel de vagas calculado
  await pool.query('ALTER TABLE escala_dentistas_config ADD COLUMN IF NOT EXISTS fonte_id TEXT, ADD COLUMN IF NOT EXISTS fonte_url TEXT, ADD COLUMN IF NOT EXISTS painel JSONB, ADD COLUMN IF NOT EXISTS pacientes_por_hora JSONB');
}
const tabelaPronta = garantirTabela().catch((err) => console.error('Erro criando tabela escala_dentistas_config:', err.message));

async function obterConfig(tenantId) {
  await tabelaPronta;
  const { rows } = await pool.query('SELECT planilha_id, planilha_url, ativo, ultima_sync, fonte_id, fonte_url, painel, pacientes_por_hora FROM escala_dentistas_config WHERE tenant_id = $1', [tenantId]);
  const r = rows[0];
  return r ? { porHoraDentista: r.pacientes_por_hora || {}, fonteId: r.fonte_id, fonteUrl: r.fonte_url, painel: r.painel, planilhaId: r.planilha_id, planilhaUrl: r.planilha_url, ativo: r.ativo, ultimaSync: r.ultima_sync } : { planilhaId: null, planilhaUrl: null, ativo: true, ultimaSync: null };
}

async function salvarPlanilha(tenantId, id, url) {
  await tabelaPronta;
  await pool.query(
    `INSERT INTO escala_dentistas_config (tenant_id, planilha_id, planilha_url, ultima_sync, atualizado_em) VALUES ($1,$2,$3,NULL,now())
     ON CONFLICT (tenant_id) DO UPDATE SET planilha_id = $2, planilha_url = $3, ultima_sync = NULL, atualizado_em = now()`,
    [tenantId, id, url],
  );
}

async function salvarSync(tenantId, info) {
  await pool.query('UPDATE escala_dentistas_config SET ultima_sync = $2, atualizado_em = now() WHERE tenant_id = $1', [tenantId, JSON.stringify(info)]);
}

// ---------- montagem da planilha ----------
const fmtTexto = (bold, tamanho, cor) => ({ textFormat: { bold, fontSize: tamanho, foregroundColor: cor, fontFamily: 'Montserrat' } });

function reqRepetir(sheetId, r0, r1, c0, c1, formato, campos) {
  return { repeatCell: { range: { sheetId, startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 }, cell: { userEnteredFormat: formato }, fields: `userEnteredFormat(${campos})` } };
}
function reqLargura(sheetId, c0, c1, px) {
  return { updateDimensionProperties: { range: { sheetId, dimension: 'COLUMNS', startIndex: c0, endIndex: c1 }, properties: { pixelSize: px }, fields: 'pixelSize' } };
}

function cabecalhoMes(m) {
  const linha = ['Dentista'];
  for (let d = 1; d <= 31; d++) linha.push(d <= m.dias ? `${dois(d)} ${DIA_SEM[diaSemana(m.ano, m.mes, d)]}` : '');
  return linha;
}

function estruturaMes(sheetId, m) {
  const r = [];
  const fimCol = ULTIMA_COL + 1;
  // fundo geral e fonte
  r.push(reqRepetir(sheetId, 0, 60, 0, fimCol, { ...fmtTexto(false, 10, CORES.grafite), verticalAlignment: 'MIDDLE' }, 'textFormat,verticalAlignment'));
  // titulo
  r.push(reqRepetir(sheetId, L.titulo - 1, L.titulo, 0, fimCol, { backgroundColor: CORES.grafite, ...fmtTexto(true, 16, CORES.ouro), padding: { left: 12, top: 8, bottom: 8 } }, 'backgroundColor,textFormat,padding'));
  r.push(reqRepetir(sheetId, L.atualizado - 1, L.atualizado, 0, fimCol, { backgroundColor: CORES.grafite, ...fmtTexto(false, 9, CORES.creme), padding: { left: 12 } }, 'backgroundColor,textFormat,padding'));
  for (const [tit, cab, ini, corFundo] of [[L.escTitulo, L.escCab, L.escIni, CORES.marfim], [L.vagTitulo, L.vagCab, L.vagIni, CORES.branco], [L.agTitulo, L.agCab, L.agIni, CORES.branco]]) {
    r.push(reqRepetir(sheetId, tit - 1, tit, 0, fimCol, { ...fmtTexto(true, 11, CORES.ouroEscuro) }, 'textFormat'));
    r.push(reqRepetir(sheetId, cab - 1, cab, 0, fimCol, { backgroundColor: CORES.grafite, ...fmtTexto(true, 9, CORES.ouro), horizontalAlignment: 'CENTER', wrapStrategy: 'WRAP' }, 'backgroundColor,textFormat,horizontalAlignment,wrapStrategy'));
    r.push(reqRepetir(sheetId, ini - 1, ini - 1 + MAX_DENT, COL_DIA1, fimCol, { backgroundColor: corFundo, horizontalAlignment: 'CENTER', ...fmtTexto(false, 9, CORES.grafite) }, 'backgroundColor,horizontalAlignment,textFormat'));
    r.push(reqRepetir(sheetId, ini - 1, ini - 1 + MAX_DENT, 0, 1, { backgroundColor: CORES.creme, ...fmtTexto(true, 10, CORES.grafite) }, 'backgroundColor,textFormat'));
    r.push({ updateBorders: { range: { sheetId, startRowIndex: cab - 1, endRowIndex: ini - 1 + MAX_DENT, startColumnIndex: 0, endColumnIndex: fimCol }, innerHorizontal: { style: 'SOLID', color: { red: 0.88, green: 0.85, blue: 0.78 } }, innerVertical: { style: 'SOLID', color: { red: 0.88, green: 0.85, blue: 0.78 } }, bottom: { style: 'SOLID', color: CORES.ouroEscuro } } });
    // domingos com cabecalho bordo; colunas alem do ultimo dia do mes em cinza
    for (let d = 1; d <= 31; d++) {
      if (d > m.dias) r.push(reqRepetir(sheetId, cab - 1, ini - 1 + MAX_DENT, COL_DIA1 + d - 1, COL_DIA1 + d, { backgroundColor: CORES.cinza }, 'backgroundColor'));
      else if (diaSemana(m.ano, m.mes, d) === 0) r.push(reqRepetir(sheetId, cab - 1, cab, COL_DIA1 + d - 1, COL_DIA1 + d, { backgroundColor: CORES.bordo }, 'backgroundColor'));
    }
  }
  // vagas restantes: 0 bordo, 1-3 dourado, 4+ verde
  const rangeVagas = { sheetId, startRowIndex: L.vagIni - 1, endRowIndex: L.vagIni - 1 + MAX_DENT, startColumnIndex: COL_DIA1, endColumnIndex: COL_DIA1 + 31 };
  const regra = (tipo, valores, fundo, texto) => ({ addConditionalFormatRule: { index: 0, rule: { ranges: [rangeVagas], booleanRule: { condition: { type: tipo, values: valores.map((v) => ({ userEnteredValue: v })) }, format: { backgroundColor: fundo, textFormat: { bold: true, foregroundColor: texto } } } } } });
  r.push(regra('NUMBER_GREATER_THAN_EQ', ['1'], CORES.azulClaro, { red: 0.06, green: 0.27, blue: 0.55 }));
  r.push(regra('NUMBER_EQ', ['0'], CORES.bordoClaro, CORES.bordo));
  r.push(reqRepetir(sheetId, L.vagIni - 1, L.vagIni - 1 + MAX_DENT, COL_TOT + 2, COL_TOT + 3, { numberFormat: { type: 'PERCENT', pattern: '0%' } }, 'numberFormat'));
  // larguras e congelamento
  r.push(reqLargura(sheetId, 0, 1, 190));
  r.push(reqLargura(sheetId, COL_DIA1, COL_DIA1 + 31, 66));
  r.push(reqLargura(sheetId, COL_TOT, fimCol, 96));
  r.push({ updateDimensionProperties: { range: { sheetId, dimension: 'ROWS', startIndex: L.titulo - 1, endIndex: L.titulo }, properties: { pixelSize: 40 }, fields: 'pixelSize' } });
  r.push({ updateSheetProperties: { properties: { sheetId, gridProperties: { frozenColumnCount: 1, frozenRowCount: 2 } }, fields: 'gridProperties(frozenColumnCount,frozenRowCount)' } });
  // os blocos que a Lumia escreve ficam protegidos com aviso (da pra editar, mas o Google pergunta antes)
  r.push({ addProtectedRange: { protectedRange: { range: { sheetId, startRowIndex: L.vagTitulo - 1, endRowIndex: L.agIni - 1 + MAX_DENT, startColumnIndex: 0, endColumnIndex: fimCol }, description: 'Preenchido pela Lumia às 12h e 18h', warningOnly: true } } });
  return r;
}

function valoresMes(m, nomes) {
  const cab = cabecalhoMes(m);
  const vazio = Array.from({ length: MAX_DENT }, (_, i) => [nomes[i] || '']);
  return [
    { range: `${q(m.aba)}!A${L.titulo}`, values: [[`Escala dos Dentistas · ${m.nome}`]] },
    { range: `${q(m.aba)}!A${L.atualizado}`, values: [['Aguardando a primeira atualização da Lumia (12h e 18h)']] },
    { range: `${q(m.aba)}!A${L.escTitulo}`, values: [['ESCALA · preencha os horários de atendimento de cada dia (ex.: 08-12 14-18). Dia em branco = não atende.']] },
    { range: `${q(m.aba)}!A${L.escCab}:${letra(ULTIMA_COL)}${L.escCab}`, values: [[...cab, 'Dias na escala', '', '']] },
    { range: `${q(m.aba)}!A${L.escIni}:A${L.escIni + MAX_DENT - 1}`, values: vazio },
    { range: `${q(m.aba)}!A${L.vagTitulo}`, values: [['VAGAS RESTANTES · a Lumia atualiza às 12h e às 18h com a agenda do Clinicorp (não editar)']] },
    { range: `${q(m.aba)}!A${L.vagCab}:${letra(ULTIMA_COL)}${L.vagCab}`, values: [[...cab, 'Restantes (de hoje em diante)', 'Vagas no mês', 'Ocupação']] },
    { range: `${q(m.aba)}!A${L.agTitulo}`, values: [['AGENDADOS NO CLINICORP · quantidade de agendamentos de cada dentista por dia (não editar)']] },
    { range: `${q(m.aba)}!A${L.agCab}:${letra(ULTIMA_COL)}${L.agCab}`, values: [[...cab, 'Total no mês', '', '']] },
  ];
}

const ABA_DENT = 'Dentistas';
const ABA_RESUMO = 'Resumo';
const ABA_USO = 'Como usar';

function estruturaFixas(idUso, idDent, idResumo) {
  const r = [];
  r.push(reqRepetir(idUso, 0, 30, 0, 1, { ...fmtTexto(false, 11, CORES.grafite), wrapStrategy: 'WRAP', verticalAlignment: 'TOP', padding: { left: 10, top: 4, bottom: 4 } }, 'textFormat,wrapStrategy,verticalAlignment,padding'));
  r.push(reqRepetir(idUso, 0, 1, 0, 1, { backgroundColor: CORES.grafite, ...fmtTexto(true, 16, CORES.ouro), padding: { left: 12, top: 10, bottom: 10 } }, 'backgroundColor,textFormat,padding'));
  r.push(reqLargura(idUso, 0, 1, 900));
  r.push(reqRepetir(idDent, 0, 1, 0, 4, { backgroundColor: CORES.grafite, ...fmtTexto(true, 10, CORES.ouro), wrapStrategy: 'WRAP', verticalAlignment: 'MIDDLE' }, 'backgroundColor,textFormat,wrapStrategy,verticalAlignment'));
  r.push(reqRepetir(idDent, 1, 60, 0, 3, { backgroundColor: CORES.marfim, ...fmtTexto(false, 10, CORES.grafite) }, 'backgroundColor,textFormat'));
  r.push(reqRepetir(idDent, 1, 60, 3, 4, { ...fmtTexto(false, 9, { red: 0.55, green: 0.51, blue: 0.43 }), numberFormat: { type: 'TEXT' } }, 'textFormat,numberFormat'));
  r.push(reqLargura(idDent, 0, 1, 260));
  r.push(reqLargura(idDent, 1, 3, 170));
  r.push(reqLargura(idDent, 3, 4, 150));
  r.push({ updateSheetProperties: { properties: { sheetId: idDent, gridProperties: { frozenRowCount: 1 } }, fields: 'gridProperties.frozenRowCount' } });
  r.push({ setDataValidation: { range: { sheetId: idDent, startRowIndex: 1, endRowIndex: 60, startColumnIndex: 2, endColumnIndex: 3 }, rule: { condition: { type: 'ONE_OF_LIST', values: [{ userEnteredValue: 'SIM' }, { userEnteredValue: 'NÃO' }] }, showCustomUi: true, strict: true } } });
  r.push({ setDataValidation: { range: { sheetId: idDent, startRowIndex: 1, endRowIndex: 60, startColumnIndex: 1, endColumnIndex: 2 }, rule: { condition: { type: 'NUMBER_BETWEEN', values: [{ userEnteredValue: '5' }, { userEnteredValue: '480' }] }, inputMessage: 'Minutos de cada consulta (ex.: 30)', strict: true } } });
  r.push(reqRepetir(idResumo, 0, 1, 0, QTD_MESES + 1, { backgroundColor: CORES.grafite, ...fmtTexto(true, 14, CORES.ouro) }, 'backgroundColor,textFormat'));
  r.push(reqRepetir(idResumo, 1, 2, 0, QTD_MESES + 1, { backgroundColor: CORES.grafite, ...fmtTexto(false, 9, CORES.creme) }, 'backgroundColor,textFormat'));
  for (const ini of [3, 3 + MAX_DENT + 3]) {
    r.push(reqRepetir(idResumo, ini, ini + 1, 0, QTD_MESES + 1, { ...fmtTexto(true, 11, CORES.ouroEscuro) }, 'textFormat'));
    r.push(reqRepetir(idResumo, ini + 1, ini + 2, 0, QTD_MESES + 1, { backgroundColor: CORES.grafite, ...fmtTexto(true, 9, CORES.ouro), horizontalAlignment: 'CENTER' }, 'backgroundColor,textFormat,horizontalAlignment'));
    r.push(reqRepetir(idResumo, ini + 2, ini + 2 + MAX_DENT, 1, QTD_MESES + 1, { horizontalAlignment: 'CENTER', backgroundColor: CORES.branco }, 'horizontalAlignment,backgroundColor'));
    r.push(reqRepetir(idResumo, ini + 2, ini + 2 + MAX_DENT, 0, 1, { backgroundColor: CORES.creme, ...fmtTexto(true, 10, CORES.grafite) }, 'backgroundColor,textFormat'));
  }
  r.push(reqLargura(idResumo, 0, 1, 200));
  r.push(reqLargura(idResumo, 1, QTD_MESES + 1, 80));
  r.push({ addProtectedRange: { protectedRange: { range: { sheetId: idResumo }, description: 'Preenchido pela Lumia às 12h e 18h', warningOnly: true } } });
  return r;
}

const TEXTO_USO = [
  'Escala dos Dentistas · como usar',
  '1. Aba "Dentistas": confira a lista (vem do Clinicorp), coloque a DURAÇÃO de cada consulta em minutos e marque SIM ou NÃO em "Entra na escala". O nome precisa ser igual ao do Clinicorp.',
  '2. Todo mês, quando os dentistas mandarem as datas, abra a aba do mês (ex.: "Jan 2027") e preencha o bloco ESCALA: em cada dia, os horários de atendimento. Exemplos: "08-12 14-18", "8h às 12h", "13:30-18". Dia em branco ou "folga" = não atende.',
  '3. Às 12h e às 18h a Lumia lê a escala, confere a agenda de cada dentista no Clinicorp e preenche VAGAS RESTANTES e AGENDADOS do mês. Na tela da Lumia (aba Escala Dentistas) também há o botão "Atualizar agora".',
  '4. Vaga = um horário livre do tamanho da consulta dentro da escala. Cores: verde = 4 ou mais vagas, dourado = 1 a 3, bordô = agenda cheia.',
  '5. Dias que já passaram aparecem com "–" nas vagas restantes; a coluna "Ocupação" mostra quanto da escala do mês já está agendado.',
  '6. Não edite os blocos VAGAS RESTANTES, AGENDADOS nem a aba Resumo: a Lumia sobrescreve a cada atualização.',
];

// cria as abas que faltarem numa planilha (nova ou ja existente) e formata tudo
async function estruturarPlanilha(tenantId, planilhaId, nomesIniciais, { apagarAbaPadrao = false } = {}) {
  const meta = await sheets.metadados(tenantId, planilhaId);
  const existentes = new Map((meta.sheets || []).map((s) => [s.properties.title, s.properties.sheetId]));
  const ms = meses();
  const desejadas = [ABA_USO, ABA_DENT, ABA_RESUMO, ...ms.map((m) => m.aba)];
  const novas = desejadas.filter((t) => !existentes.has(t));
  if (novas.length) {
    const resp = await sheets.atualizarEstrutura(tenantId, planilhaId, novas.map((title) => ({
      addSheet: { properties: { title, gridProperties: { rowCount: title === ABA_USO ? 30 : 60, columnCount: title === ABA_USO ? 1 : (title === ABA_DENT ? 4 : (title === ABA_RESUMO ? QTD_MESES + 1 : ULTIMA_COL + 1)) }, tabColor: title === ABA_USO || title === ABA_RESUMO ? CORES.ouroEscuro : CORES.grafite } },
    })));
    for (const rep of resp.replies || []) if (rep.addSheet) existentes.set(rep.addSheet.properties.title, rep.addSheet.properties.sheetId);
  }
  const reqs = [];
  if (novas.some((t) => [ABA_USO, ABA_DENT, ABA_RESUMO].includes(t))) reqs.push(...estruturaFixas(existentes.get(ABA_USO), existentes.get(ABA_DENT), existentes.get(ABA_RESUMO)));
  for (const m of ms) if (novas.includes(m.aba)) reqs.push(...estruturaMes(existentes.get(m.aba), m));
  // ordem das abas: Como usar, Dentistas, Resumo, meses
  desejadas.forEach((t, i) => reqs.push({ updateSheetProperties: { properties: { sheetId: existentes.get(t), index: i }, fields: 'index' } }));
  // planilha recem-criada vem com uma aba vazia padrao ("Página1"/"Sheet1") - some com ela
  if (apagarAbaPadrao) for (const [titulo, id] of existentes) if (!desejadas.includes(titulo) && /^(p[aá]gina|sheet|planilha)\s*1$/i.test(titulo) ) reqs.push({ deleteSheet: { sheetId: id } });
  for (let i = 0; i < reqs.length; i += 400) await sheets.atualizarEstrutura(tenantId, planilhaId, reqs.slice(i, i + 400));

  const valores = [];
  if (novas.includes(ABA_USO)) valores.push({ range: `${q(ABA_USO)}!A1:A${TEXTO_USO.length}`, values: TEXTO_USO.map((t) => [t]) });
  if (novas.includes(ABA_DENT)) {
    valores.push({ range: `${q(ABA_DENT)}!A1:D1`, values: [['Dentista (nome igual ao do Clinicorp)', 'Duração da consulta (min)', 'Entra na escala? (SIM/NÃO)', 'ID no Clinicorp (a Lumia preenche)']] });
    if (nomesIniciais.length) valores.push({ range: `${q(ABA_DENT)}!A2:D${1 + nomesIniciais.length}`, values: nomesIniciais.map((p) => [p.nome, DUR_PADRAO, p.atende === false ? 'NÃO' : 'SIM', `'${p.id}`]) });
  }
  if (novas.includes(ABA_RESUMO)) {
    const cabMeses = ms.map((m) => `'${MES_CURTO[m.mes - 1]}/${String(m.ano).slice(2)}`); // apostrofo: o Sheets nao transforma em data
    valores.push({ range: `${q(ABA_RESUMO)}!A1:A2`, values: [['Resumo da escala · dez/2026 a dez/2027'], ['Aguardando a primeira atualização da Lumia']] });
    valores.push({ range: `${q(ABA_RESUMO)}!A4:${letra(QTD_MESES)}5`, values: [['VAGAS RESTANTES POR MÊS (de hoje em diante)', ...cabMeses.map(() => '')], ['Dentista', ...cabMeses]] });
    const i2 = 4 + MAX_DENT + 3;
    valores.push({ range: `${q(ABA_RESUMO)}!A${i2}:${letra(QTD_MESES)}${i2 + 1}`, values: [['AGENDADOS POR MÊS', ...cabMeses.map(() => '')], ['Dentista', ...cabMeses]] });
  }
  const nomesAtivos = nomesIniciais.filter((p) => p.atende !== false).map((p) => p.nome).slice(0, MAX_DENT);
  for (const m of ms) if (novas.includes(m.aba)) valores.push(...valoresMes(m, nomesAtivos));
  await sheets.escreverVarios(tenantId, planilhaId, valores);
  return novas.length;
}

// so a atualizacao das 12h/18h conta como automatica (e passa na frente das rotinas que consultam o tempo todo);
// o que o usuario clica usa a cota reservada pro uso manual do Clinicorp
const agendada = new AsyncLocalStorage();
const consulta = (fn) => (agendada.getStore() ? clinicorp.comoAutomatico(fn, { prioridade: true }) : fn());

async function profissionaisClinicorp(tenantId) {
  const lista = await consulta(() => clinicorp.listProfessionals(tenantId));
  return (Array.isArray(lista) ? lista : lista?.list || [])
    .map((p) => ({ id: p.id ?? p.PersonId, nome: String(p.name || p.Name || '').trim() }))
    .filter((p) => p.id != null && p.nome);
}

// lista inicial da aba Dentistas: todos os profissionais do Clinicorp; SIM so para quem tem agenda nos
// proximos 30 dias (os demais - ASB, recepcao, quem saiu - ja vem como NAO e o dono ajusta)
async function profissionaisComAgenda(tenantId) {
  const profs = await profissionaisClinicorp(tenantId).catch(() => []);
  if (!profs.length) return profs;
  const hoje = agoraMaceio().data;
  const ate = new Date(new Date(`${hoje}T12:00:00Z`).getTime() + 30 * 86400000).toISOString().slice(0, 10);
  try {
    const apps = await consulta(() => clinicorp.listAppointments(tenantId, { from: hoje, to: ate }));
    const comAgenda = new Set(apps.map((a) => String(a.Dentist_PersonId)));
    if (comAgenda.size) for (const p of profs) p.atende = comAgenda.has(String(p.id));
  } catch { /* sem agenda: todos SIM */ }
  return profs.sort((a, b) => (b.atende !== false) - (a.atende !== false) || a.nome.localeCompare(b.nome));
}

export async function criarPlanilha(tenantId) {
  if (!(await googleConectado(tenantId))) throw new Error('Conecte a conta Google na aba Agenda primeiro.');
  const profs = await profissionaisComAgenda(tenantId);
  const nova = await sheets.criarPlanilha(tenantId, { properties: { title: 'Escala dos Dentistas · Lumia', locale: 'pt_BR', timeZone: 'America/Maceio' } });
  await salvarPlanilha(tenantId, nova.spreadsheetId, nova.spreadsheetUrl);
  await estruturarPlanilha(tenantId, nova.spreadsheetId, profs, { apagarAbaPadrao: true });
  return { planilhaId: nova.spreadsheetId, planilhaUrl: nova.spreadsheetUrl };
}

export async function vincularPlanilha(tenantId, url) {
  if (!(await googleConectado(tenantId))) throw new Error('Conecte a conta Google na aba Agenda primeiro.');
  const id = sheets.idDaPlanilha(String(url || '').trim());
  if (!id) throw new Error('Cole o link da planilha do Google.');
  let meta;
  try { meta = await sheets.metadados(tenantId, id); } catch (err) {
    throw new Error(`Não consegui abrir essa planilha com a conta Google conectada (${err.message}). Compartilhe a planilha com essa conta como Editor.`);
  }
  const profs = await profissionaisComAgenda(tenantId);
  await estruturarPlanilha(tenantId, id, profs);
  await salvarPlanilha(tenantId, id, meta.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${id}/edit`);
  return { planilhaId: id, planilhaUrl: meta.spreadsheetUrl };
}

// ---------- painel de vagas a partir da planilha da clinica ----------
export async function definirFonte(tenantId, url) {
  if (!(await conexoes(tenantId)).length) throw new Error('Conecte a conta Google da planilha primeiro.');
  const id = sheets.idDaPlanilha(String(url || '').trim());
  if (!id) throw new Error('Cole o link da planilha de escala.');
  try { await sheets.metadados(tenantId, id); } catch (err) {
    throw new Error(`Não consegui abrir essa planilha: conecte aqui a conta Google dona dela, ou compartilhe-a com a conta já conectada. (${err.message})`);
  }
  await tabelaPronta;
  await pool.query(
    `INSERT INTO escala_dentistas_config (tenant_id, fonte_id, fonte_url) VALUES ($1,$2,$3)
     ON CONFLICT (tenant_id) DO UPDATE SET fonte_id = $2, fonte_url = $3, painel = NULL, ultima_sync = NULL, atualizado_em = now()`,
    [tenantId, id, `https://docs.google.com/spreadsheets/d/${id}/edit`],
  );
}

// repete na planilha "da Lumia" (se a clinica tiver uma) exatamente os numeros do painel
const HORARIO_TURNO = { T: '08-12 14-18', A: '08-12 14-18', ORT: '08-12 14-18', M: '08-12', M2: '14-18' };
export async function espelharNaPlanilha(tenantId, planilha, painelMeses) {
  const meta = await sheets.metadados(tenantId, planilha);
  const abas = new Set((meta.sheets || []).map((s) => s.properties.title));
  const agora = agoraMaceio();
  const quando = `${agora.data.split('-').reverse().join('/')} às ${agora.hora}`;
  const col = letra(ULTIMA_COL);
  const completar = (linhas, largura) => Array.from({ length: MAX_DENT }, (_, i) => linhas[i] || Array(largura).fill(''));
  const resumo = new Map(); // nome -> { aba: { livres, preenchidas } }
  const escrever = [];
  for (const m of meses()) {
    const p = painelMeses.find((x) => x.ano === m.ano && x.mes === m.mes);
    if (!p || !abas.has(m.aba)) continue;
    const dentistas = [...p.dentistas].sort((a, b) => (a.nomeClinicorp || a.nome).localeCompare(b.nomeClinicorp || b.nome)).slice(0, MAX_DENT);
    const escala = [], livres = [], cheias = [];
    for (const d of dentistas) {
      const nome = d.nomeClinicorp || d.nome;
      const porDia = Array.from({ length: 31 }, (_, i) => p.dias.find((x) => x.dia === i + 1)?.dentistas.find((x) => x.nome === d.nome));
      escala.push([nome, ...porDia.map((x) => (x ? HORARIO_TURNO[x.turno] || '' : ''))]);
      livres.push([nome, ...porDia.map((x) => (x ? x.vagas - x.preenchidas : '')), d.livres, d.vagas, d.vagas ? d.preenchidas / d.vagas : '']);
      cheias.push([nome, ...porDia.map((x) => (x ? x.preenchidas : '')), d.preenchidas, '', '']);
      resumo.set(nome, { ...(resumo.get(nome) || {}), [m.aba]: d });
    }
    escrever.push(
      { range: `${q(m.aba)}!A${L.atualizado}`, values: [[`Atualizado pela Lumia em ${quando} com a escala da clínica e a agenda do Clinicorp (mesmos números do painel)`]] },
      { range: `${q(m.aba)}!A${L.escTitulo}`, values: [['ESCALA · copiada da planilha da clínica (não editar aqui)']] },
      { range: `${q(m.aba)}!A${L.escIni}:${letra(COL_DIA1 + 30)}${L.escIni + MAX_DENT - 1}`, values: completar(escala, 32) },
      { range: `${q(m.aba)}!A${L.vagTitulo}`, values: [['VAGAS LIVRES · 1 vaga por hora de atendimento (quem atende mais de um paciente por hora tem mais)']] },
      { range: `${q(m.aba)}!A${L.vagCab}:${col}${L.vagCab}`, values: [[...cabecalhoMes(m), 'Livres no mês', 'Vagas no mês', 'Ocupação']] },
      { range: `${q(m.aba)}!A${L.vagIni}:${col}${L.vagIni + MAX_DENT - 1}`, values: completar(livres, ULTIMA_COL + 1) },
      { range: `${q(m.aba)}!A${L.agTitulo}`, values: [['VAGAS PREENCHIDAS · pela agenda do Clinicorp']] },
      { range: `${q(m.aba)}!A${L.agIni}:${col}${L.agIni + MAX_DENT - 1}`, values: completar(cheias, ULTIMA_COL + 1) },
    );
  }
  if (!escrever.length) return;
  const nomes = [...resumo.keys()].slice(0, MAX_DENT);
  const linhas = (campo) => completar(nomes.map((n) => [n, ...meses().map((m) => resumo.get(n)[m.aba]?.[campo] ?? '')]), QTD_MESES + 1);
  const i2 = 4 + MAX_DENT + 3;
  escrever.push(
    { range: `${q(ABA_RESUMO)}!A2`, values: [[`Atualizado pela Lumia em ${quando}`]] },
    { range: `${q(ABA_RESUMO)}!A4`, values: [['VAGAS LIVRES POR MÊS']] },
    { range: `${q(ABA_RESUMO)}!A6:${letra(QTD_MESES)}${5 + MAX_DENT}`, values: linhas('livres') },
    { range: `${q(ABA_RESUMO)}!A${i2}`, values: [['VAGAS PREENCHIDAS POR MÊS']] },
    { range: `${q(ABA_RESUMO)}!A${i2 + 2}:${letra(QTD_MESES)}${i2 + 1 + MAX_DENT}`, values: linhas('preenchidas') },
  );
  await sheets.escreverVarios(tenantId, planilha, escrever);
}

async function atualizarPainel(tenantId, config, motivo) {
  const agora = agoraMaceio();
  const atual = agora.ano * 100 + agora.mes;
  const meta = await sheets.metadados(tenantId, config.fonteId);
  const abas = (meta.sheets || []).map((s) => ({ titulo: s.properties.title, ...mesDaAba(s.properties.title) }))
    .filter((a) => a.ano && a.ano * 100 + a.mes >= atual).sort((a, b) => a.ano - b.ano || a.mes - b.mes);
  if (!abas.length) throw new Error('A planilha não tem aba de mês atual ou futuro (ex.: "Janeiro 2027").');
  const valores = await sheets.lerVarios(tenantId, config.fonteId, abas.map((a) => `${q(a.titulo)}!A1:AM60`));
  const comEscala = abas.map((a, i) => ({ ...a, escala: lerAbaEscala(valores[i] || []) }))
    .filter((a) => a.escala?.dentistas.some((d) => Object.keys(d.dias).length)).slice(0, 3);
  const profissionais = comEscala.length ? await profissionaisClinicorp(tenantId) : [];
  // meses que ja passaram ficam com o ultimo valor calculado
  const meses = (config.painel?.meses || []).filter((m) => m.ano * 100 + m.mes < atual).slice(-12);
  for (const a of comEscala) {
    const dias = new Date(Date.UTC(a.ano, a.mes, 0)).getUTCDate();
    const agendamentos = await consulta(() => clinicorp.listAppointments(tenantId, { from: iso(a.ano, a.mes, 1), to: iso(a.ano, a.mes, dias) }));
    meses.push(calcularMes({ ano: a.ano, mes: a.mes, escala: a.escala, agendamentos, profissionais, porHoraDentista: config.porHoraDentista }));
  }
  await pool.query('UPDATE escala_dentistas_config SET painel = $2 WHERE tenant_id = $1', [tenantId, JSON.stringify({ quando: new Date().toISOString(), meses })]);
  let avisoPlanilha = null;
  if (config.planilhaId && config.planilhaId !== config.fonteId) {
    try { await espelharNaPlanilha(tenantId, config.planilhaId, meses); } catch (err) { avisoPlanilha = `Não consegui copiar os números para a planilha da Lumia: ${err.message}`; }
  }
  const info = { quando: new Date().toISOString(), ok: true, motivo, meses: comEscala.length, dentistas: new Set(meses.flatMap((m) => m.dentistas.map((d) => d.nome))).size, avisos: [...(comEscala.length ? [] : ['Nenhum mês com dentista marcado na planilha.']), ...(avisoPlanilha ? [avisoPlanilha] : [])] };
  await salvarSync(tenantId, info);
  return info;
}

// ---------- atualizacao (07h / 12h / 18h / botao) ----------
const rodando = new Set();

export async function atualizar(tenantId, { motivo = 'manual' } = {}) {
  if (rodando.has(tenantId)) throw new Error('Já existe uma atualização em andamento - aguarde terminar.');
  const config = await obterConfig(tenantId);
  if (config.fonteId) {
    rodando.add(tenantId);
    try { return await atualizarPainel(tenantId, config, motivo); } catch (err) {
      await salvarSync(tenantId, { quando: new Date().toISOString(), ok: false, motivo, erro: err.message }).catch(() => {});
      throw err;
    } finally { rodando.delete(tenantId); }
  }
  if (!config.planilhaId) throw new Error('Nenhuma planilha configurada.');
  rodando.add(tenantId);
  const inicio = Date.now();
  const agora = agoraMaceio();
  try {
    const planilha = config.planilhaId;
    await estruturarPlanilha(tenantId, planilha, []); // recria aba que o usuario tenha apagado
    const ms = meses();
    const msAtivos = ms.filter((m) => m.ano > agora.ano || (m.ano === agora.ano && m.mes >= agora.mes));

    // dentistas cadastrados na aba Dentistas
    const i2 = 4 + MAX_DENT + 3;
    const [dentRows, resumoVag, resumoAg, ...escalas] = await sheets.lerVarios(tenantId, planilha, [
      `${q(ABA_DENT)}!A2:D60`,
      `${q(ABA_RESUMO)}!A6:${letra(QTD_MESES)}${5 + MAX_DENT}`,
      `${q(ABA_RESUMO)}!A${i2 + 2}:${letra(QTD_MESES)}${i2 + 1 + MAX_DENT}`,
      ...msAtivos.map((m) => `${q(m.aba)}!A${L.escIni}:${letra(COL_DIA1 + 30)}${L.escIni + MAX_DENT - 1}`),
    ]);
    // aba Dentistas vazia (a lista nao veio na criacao): preenche agora com os profissionais do Clinicorp
    if (!dentRows.some((r) => String(r[0] || '').trim())) {
      const lista = await profissionaisComAgenda(tenantId);
      if (lista.length) {
        await sheets.escreverVarios(tenantId, planilha, [{ range: `${q(ABA_DENT)}!A2:D${1 + lista.length}`, values: lista.map((p) => [p.nome, DUR_PADRAO, p.atende === false ? 'NÃO' : 'SIM', `'${p.id}`]) }]);
        dentRows.splice(0, dentRows.length, ...lista.map((p) => [p.nome, DUR_PADRAO, p.atende === false ? 'NÃO' : 'SIM', String(p.id)]));
      }
    }
    const profs = await profissionaisClinicorp(tenantId);
    const porNome = new Map(profs.map((p) => [normalizar(p.nome), p]));
    const dentistas = [];
    const idsDent = [];
    for (const [i, r] of dentRows.entries()) {
      const nome = String(r[0] || '').trim();
      if (!nome) { idsDent.push(['']); continue; }
      const prof = porNome.get(normalizar(nome)) || (r[3] ? profs.find((p) => String(p.id) === String(r[3]).trim()) : null);
      const dur = Math.max(5, Math.min(480, parseInt(r[1], 10) || DUR_PADRAO));
      const ativo = !/^n/i.test(String(r[2] || 'SIM').trim());
      idsDent.push([prof ? `'${prof.id}` : 'não achei no Clinicorp']);
      dentistas.push({ linha: i + 2, nome, dur, ativo, id: prof ? String(prof.id) : null });
    }
    const porNomeDent = new Map(dentistas.map((d) => [normalizar(d.nome), d]));
    const escrever = idsDent.length ? [{ range: `${q(ABA_DENT)}!D2:D${1 + idsDent.length}`, values: idsDent }] : [];
    const avisos = [];
    const resumoMeses = new Map(); // nomeDent -> { [aba]: {restantes, agendados} }
    // meses que ja passaram nao sao recalculados: guarda o que ja estava no Resumo
    for (const [rows, campo] of [[resumoVag, 'restantes'], [resumoAg, 'agendados']]) {
      for (const r of rows) {
        const nome = String(r[0] || '').trim();
        if (!nome) continue;
        if (!resumoMeses.has(nome)) resumoMeses.set(nome, {});
        ms.forEach((m, j) => { if (r[j + 1] !== undefined && r[j + 1] !== '') { const o = resumoMeses.get(nome); o[m.aba] = { ...(o[m.aba] || {}), [campo]: r[j + 1] }; } });
      }
    }

    for (const [k, m] of msAtivos.entries()) {
      const linhas = escalas[k] || [];
      // nomes do bloco ESCALA: o que o usuario deixou + dentistas ativos que ainda nao estao la (vao pras linhas vazias)
      const nomes = Array.from({ length: MAX_DENT }, (_, i) => String(linhas[i]?.[0] || '').trim());
      const presentes = new Set(nomes.filter(Boolean).map(normalizar));
      let mudouNomes = false;
      for (const d of dentistas.filter((x) => x.ativo)) {
        if (presentes.has(normalizar(d.nome))) continue;
        const livre = nomes.findIndex((n) => !n);
        if (livre === -1) { avisos.push(`${m.aba}: sem linha livre para ${d.nome} (máximo ${MAX_DENT})`); continue; }
        nomes[livre] = d.nome; presentes.add(normalizar(d.nome)); mudouNomes = true;
      }
      if (mudouNomes) escrever.push({ range: `${q(m.aba)}!A${L.escIni}:A${L.escIni + MAX_DENT - 1}`, values: nomes.map((n) => [n]) });

      const temEscala = linhas.some((l) => l.slice(1).some((c) => String(c || '').trim()));
      const ehAtual = m.ano === agora.ano && m.mes === agora.mes;
      let apps = [];
      if (temEscala || ehAtual) {
        apps = await consulta(() => clinicorp.listAppointments(tenantId, { from: iso(m.ano, m.mes, 1), to: iso(m.ano, m.mes, m.dias) }));
      }
      // agendamentos por dentista/dia, em minutos
      const mapa = new Map(); // `${dentId}|${dia}` -> [[ini,fim]]
      for (const a of apps) {
        if (a.Canceled === 'X' || a.Deleted === 'X' || a.Deleted === true) continue;
        const data = String(a.date || '').slice(0, 10);
        const dia = +data.slice(8, 10);
        const ini = hhmmParaMin(a.fromTime);
        if (!dia || ini == null) continue;
        let fim = hhmmParaMin(a.toTime);
        if (fim == null || fim <= ini) fim = ini + DUR_PADRAO;
        const chave = `${a.Dentist_PersonId}|${dia}`;
        if (!mapa.has(chave)) mapa.set(chave, []);
        mapa.get(chave).push([ini, fim]);
      }

      const vagas = [];
      const agend = [];
      for (let i = 0; i < MAX_DENT; i++) {
        const nome = nomes[i];
        if (!nome) { vagas.push(Array(ULTIMA_COL + 1).fill('')); agend.push(Array(ULTIMA_COL + 1).fill('')); continue; }
        const cad = porNomeDent.get(normalizar(nome));
        const prof = cad?.id ? { id: cad.id } : porNome.get(normalizar(nome));
        const dur = cad?.dur || DUR_PADRAO;
        if (!prof) avisos.push(`${m.aba}: "${nome}" não foi encontrado no Clinicorp`);
        const lv = [nome];
        const la = [nome];
        let restantes = 0, totalMes = 0, ocupadasMes = 0, agMes = 0;
        for (let d = 1; d <= 31; d++) {
          if (d > m.dias) { lv.push(''); la.push(''); continue; }
          const ags = prof ? (mapa.get(`${prof.id}|${d}`) || []) : [];
          la.push(ags.length || '');
          agMes += ags.length;
          const intervalos = lerHorarios(linhas[i]?.[d]);
          if (!intervalos.length) { lv.push(''); continue; }
          const { total, livres } = calcularDia(intervalos, ags, dur);
          totalMes += total; ocupadasMes += total - livres;
          const passado = iso(m.ano, m.mes, d) < agora.data;
          if (passado) lv.push('–');
          else { lv.push(livres); restantes += livres; }
        }
        lv.push(totalMes ? restantes : '', totalMes || '', totalMes ? ocupadasMes / totalMes : '');
        la.push(agMes || 0, '', '');
        vagas.push(lv);
        agend.push(la);
        if (!resumoMeses.has(nome)) resumoMeses.set(nome, {});
        resumoMeses.get(nome)[m.aba] = { restantes: totalMes ? restantes : '', agendados: agMes };
      }
      const col = letra(ULTIMA_COL);
      escrever.push({ range: `${q(m.aba)}!A${L.vagIni}:${col}${L.vagIni + MAX_DENT - 1}`, values: vagas });
      escrever.push({ range: `${q(m.aba)}!A${L.agIni}:${col}${L.agIni + MAX_DENT - 1}`, values: agend });
      escrever.push({ range: `${q(m.aba)}!${letra(COL_TOT)}${L.escIni}:${letra(COL_TOT)}${L.escIni + MAX_DENT - 1}`, values: Array.from({ length: MAX_DENT }, (_, i) => [nomes[i] ? `=COUNTA(B${L.escIni + i}:${letra(COL_DIA1 + m.dias - 1)}${L.escIni + i})` : '']) });
      escrever.push({ range: `${q(m.aba)}!A${L.atualizado}`, values: [[`Atualizado pela Lumia em ${agora.data.split('-').reverse().join('/')} às ${agora.hora} com a agenda do Clinicorp`]] });
    }

    // aba Resumo
    const nomesResumo = [...resumoMeses.keys()].slice(0, MAX_DENT);
    const linhaR = (campo) => nomesResumo.map((n) => [n, ...ms.map((m) => resumoMeses.get(n)?.[m.aba]?.[campo] ?? '')]);
    const pad = (rows) => [...rows, ...Array.from({ length: MAX_DENT - rows.length }, () => Array(QTD_MESES + 1).fill(''))];
    escrever.push({ range: `${q(ABA_RESUMO)}!A6:${letra(QTD_MESES)}${5 + MAX_DENT}`, values: pad(linhaR('restantes')) });
    escrever.push({ range: `${q(ABA_RESUMO)}!A${i2 + 2}:${letra(QTD_MESES)}${i2 + 1 + MAX_DENT}`, values: pad(linhaR('agendados')) });
    escrever.push({ range: `${q(ABA_RESUMO)}!A2`, values: [[`Atualizado pela Lumia em ${agora.data.split('-').reverse().join('/')} às ${agora.hora}. Meses que já passaram ficam com o último valor calculado.`]] });

    await sheets.escreverVarios(tenantId, planilha, escrever);
    const info = { quando: new Date().toISOString(), ok: true, motivo, meses: msAtivos.length, dentistas: dentistas.filter((d) => d.ativo).length, avisos: [...new Set(avisos)].slice(0, 20), duracaoMs: Date.now() - inicio };
    await salvarSync(tenantId, info);
    return info;
  } catch (err) {
    const info = { quando: new Date().toISOString(), ok: false, motivo, erro: err.message };
    await salvarSync(tenantId, info).catch(() => {});
    throw err;
  } finally {
    rodando.delete(tenantId);
  }
}

// a cada 5 min: roda para cada clinica com planilha quando passa das 12h e das 18h (uma vez por horario)
export function iniciarSchedulerEscalaDentistas() {
  let ocupado = false;
  const checar = async () => {
    if (ocupado || !pool) return;
    ocupado = true;
    try {
      await tabelaPronta;
      const agora = agoraMaceio();
      const vencido = HORARIOS_ATUALIZACAO.filter((h) => agora.hora >= h).pop();
      if (!vencido) return;
      const marco = new Date(`${agora.data}T${vencido}:00-03:00`).getTime();
      const { rows } = await pool.query(
        `SELECT c.tenant_id, c.ultima_sync FROM escala_dentistas_config c JOIN tenants t ON t.id = c.tenant_id
         WHERE c.ativo = true AND (c.planilha_id IS NOT NULL OR c.fonte_id IS NOT NULL) AND (t.ativo OR t.super_admin)`,
      );
      for (const r of rows) {
        const ultima = r.ultima_sync?.quando ? new Date(r.ultima_sync.quando).getTime() : 0;
        if (ultima >= marco) continue;
        // uma falha nao fica tentando de 5 em 5 min: espera 1h antes de tentar de novo no mesmo horario
        if (r.ultima_sync && r.ultima_sync.ok === false && Date.now() - ultima < 3600000) continue;
        try { await agendada.run(true, () => atualizar(r.tenant_id, { motivo: `automatico ${vencido}` })); } catch (err) { console.error(`Escala dentistas: tenant ${r.tenant_id} falhou:`, err.message); }
      }
    } catch (err) {
      console.error('Erro no agendador da escala dos dentistas:', err.message);
    } finally {
      ocupado = false;
    }
  };
  setTimeout(checar, 60 * 1000).unref?.();
  setInterval(checar, 5 * 60 * 1000).unref?.();
}

// ---------- rotas (montadas depois do login: usam req.tenantId) ----------
export const router = Router();
const erro = (res, err) => res.status(err.status || 400).json({ erro: err.message });

router.get('/api/escala-dentistas/status', async (req, res) => {
  try {
    const config = await obterConfig(req.tenantId);
    res.json({ ...config, temGoogle: (await conexoes(req.tenantId)).length > 0, googleConectado: await googleConectado(req.tenantId), emAndamento: rodando.has(req.tenantId), horarios: HORARIOS_ATUALIZACAO, periodo: 'dez/2026 a dez/2027' });
  } catch (err) { erro(res, err); }
});
router.post('/api/escala-dentistas/fonte', async (req, res) => {
  try {
    await definirFonte(req.tenantId, req.body?.url);
    res.json({ ok: true, ...(await atualizar(req.tenantId, { motivo: 'primeira' })) });
  } catch (err) { erro(res, err); }
});
router.post('/api/escala-dentistas/criar', async (req, res) => {
  try {
    const r = await criarPlanilha(req.tenantId);
    atualizar(req.tenantId, { motivo: 'primeira' }).catch((err) => console.error('Escala dentistas: primeira atualizacao falhou:', err.message));
    res.json({ ok: true, ...r });
  } catch (err) { erro(res, err); }
});
router.post('/api/escala-dentistas/vincular', async (req, res) => {
  try {
    const r = await vincularPlanilha(req.tenantId, req.body?.url);
    atualizar(req.tenantId, { motivo: 'primeira' }).catch((err) => console.error('Escala dentistas: primeira atualizacao falhou:', err.message));
    res.json({ ok: true, ...r });
  } catch (err) { erro(res, err); }
});
router.post('/api/escala-dentistas/atualizar', async (req, res) => {
  try { res.json({ ok: true, ...(await atualizar(req.tenantId, { motivo: 'manual' })) }); } catch (err) { erro(res, err); }
});
router.post('/api/escala-dentistas/ativo', async (req, res) => {
  try {
    await tabelaPronta;
    await pool.query('UPDATE escala_dentistas_config SET ativo = $2, atualizado_em = now() WHERE tenant_id = $1', [req.tenantId, !!req.body?.ativo]);
    res.json({ ok: true });
  } catch (err) { erro(res, err); }
});
