// integracao com Google Sheets - usa a MESMA conexao Google da Agenda (googleAuth.js), entao
// so funciona se o usuario ja tiver conectado o Google na aba Agenda do app (com o escopo de
// planilhas incluso). Cada funcao aceita tanto o ID puro da planilha quanto a URL inteira que o
// usuario costuma colar (ex: "https://docs.google.com/spreadsheets/d/ABC123/edit#gid=0").
import { tokenValido, conexoes } from './googleAuth.js';

const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';

function idDaPlanilha(urlOuId) {
  const match = String(urlOuId).match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : urlOuId;
}

// tenta cada conta Google conectada ate achar uma com acesso a planilha
async function chamarApi(tenantId, method, path, body) {
  const contas = await conexoes(tenantId);
  if (!contas.length) return chamarComConta(tenantId, undefined, method, path, body);
  let ultimo;
  for (const conta of contas) {
    try { return await chamarComConta(tenantId, conta, method, path, body); } catch (err) {
      if (err.status !== 403 && err.status !== 404) throw err;
      ultimo = err;
    }
  }
  throw ultimo;
}

async function chamarComConta(tenantId, conta, method, path, body) {
  const token = await tokenValido(tenantId, conta);
  const res = await fetch(`${SHEETS_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error?.message || `Google Sheets API erro ${res.status}`), { status: res.status });
  return data;
}

// lista as abas (paginas/planilhas dentro do arquivo) - util pra descobrir o nome certo antes
// de ler/escrever um intervalo especifico (ex: "Laboratorio!A1:F50")
export async function listarAbas(tenantId, planilha) {
  const id = idDaPlanilha(planilha);
  const data = await chamarApi(tenantId, 'GET', `/${id}?fields=properties.title,sheets.properties(sheetId,title,gridProperties)`);
  return {
    nomeArquivo: data.properties?.title,
    abas: (data.sheets || []).map((s) => ({
      id: s.properties.sheetId,
      nome: s.properties.title,
      linhas: s.properties.gridProperties?.rowCount,
      colunas: s.properties.gridProperties?.columnCount,
    })),
  };
}

// intervalo no formato do Google Sheets, ex: "Laboratorio!A1:F50" ou so "A1:F50" (usa a
// primeira aba). Devolve uma matriz (array de linhas, cada linha um array de celulas) - linhas/
// colunas vazias no final simplesmente nao vem, do jeito que a API do Google ja devolve.
export async function lerIntervalo(tenantId, { planilha, intervalo }) {
  const id = idDaPlanilha(planilha);
  const data = await chamarApi(tenantId, 'GET', `/${id}/values/${encodeURIComponent(intervalo)}`);
  return data.values || [];
}

// sobrescreve um intervalo especifico com os valores passados (matriz: array de linhas, cada
// linha um array de celulas, na mesma ordem/tamanho das colunas do intervalo)
export async function escreverIntervalo(tenantId, { planilha, intervalo, valores }) {
  const id = idDaPlanilha(planilha);
  await chamarApi(tenantId, 'PUT', `/${id}/values/${encodeURIComponent(intervalo)}?valueInputOption=USER_ENTERED`, {
    values: valores,
  });
  return { ok: true };
}

// adiciona uma linha nova no FIM da tabela de dados de uma aba - nao precisa saber em qual
// linha exata cai, o Google Sheets acha o fim da tabela sozinho (API de "append")
export async function adicionarLinha(tenantId, { planilha, aba, valores }) {
  const id = idDaPlanilha(planilha);
  await chamarApi(tenantId, 'POST', `/${id}/values/${encodeURIComponent(aba)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`, {
    values: [valores],
  });
  return { ok: true };
}

// ---- usados pela Escala dos Dentistas (escalaDentistas.js): criar a planilha e ler/escrever
// varios intervalos numa chamada so (menos idas ao Google a cada atualizacao das 12h/18h) ----

// cria uma planilha nova no Drive da conta Google conectada. corpo = recurso Spreadsheet da API.
export async function criarPlanilha(tenantId, corpo) {
  return chamarApi(tenantId, 'POST', '', corpo);
}

// formatacao/estrutura (cores, congelar linhas, formatacao condicional, abas novas...)
export async function atualizarEstrutura(tenantId, planilha, requests) {
  if (!requests.length) return null;
  return chamarApi(tenantId, 'POST', `/${idDaPlanilha(planilha)}:batchUpdate`, { requests });
}

// le varios intervalos de uma vez - devolve uma matriz por intervalo, na mesma ordem
export async function lerVarios(tenantId, planilha, intervalos) {
  const q = intervalos.map((r) => `ranges=${encodeURIComponent(r)}`).join('&');
  const data = await chamarApi(tenantId, 'GET', `/${idDaPlanilha(planilha)}/values:batchGet?${q}`);
  return (data.valueRanges || []).map((v) => v.values || []);
}

// escreve varios intervalos de uma vez. dados = [{ range, values }]
export async function escreverVarios(tenantId, planilha, dados) {
  if (!dados.length) return null;
  return chamarApi(tenantId, 'POST', `/${idDaPlanilha(planilha)}/values:batchUpdate`, { valueInputOption: 'USER_ENTERED', data: dados });
}

export async function metadados(tenantId, planilha) {
  return chamarApi(tenantId, 'GET', `/${idDaPlanilha(planilha)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)`);
}

export { idDaPlanilha };
