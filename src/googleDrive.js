// Google Drive das contas Google que a clinica conectou (ver googleAuth.js). Sem "conta" informada, a
// Lumia procura em todas elas. Tudo por tenant.
import { tokenValido, listarContas } from './googleAuth.js';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const CAMPOS = 'id,name,mimeType,modifiedTime,size,webViewLink,parents,owners(emailAddress)';
const LIMITE_TEXTO = 40000;

async function contasDrive(tenantId, conta) {
  const todas = (await listarContas(tenantId)).map((c) => c.email);
  if (!todas.length) throw new Error('Nenhuma conta Google com acesso ao Drive. Conecte na aba Agenda, em "Contas Google".');
  if (!conta) return todas;
  if (!todas.includes(String(conta).toLowerCase())) throw new Error(`A conta ${conta} não está conectada. Conectadas: ${todas.join(', ')}`);
  return [String(conta).toLowerCase()];
}

async function chamar(tenantId, conta, url, opcoes = {}) {
  const token = await tokenValido(tenantId, conta);
  const res = await fetch(url, { ...opcoes, headers: { Authorization: `Bearer ${token}`, ...(opcoes.headers || {}) } });
  if (!res.ok) {
    const d = await res.json().catch(() => null);
    const err = new Error(d?.error?.message || `Google Drive erro ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res;
}

// roda fn na primeira conta que enxerga o arquivo
async function naConta(tenantId, conta, fn) {
  let ultimo;
  for (const email of await contasDrive(tenantId, conta)) {
    try { return await fn(email); } catch (err) {
      if (err.status !== 403 && err.status !== 404) throw err;
      ultimo = err;
    }
  }
  throw ultimo;
}

export async function contas(tenantId) {
  return { contas: (await listarContas(tenantId)).map((c) => c.email) };
}

export async function buscar(tenantId, { termo, conta } = {}) {
  const t = String(termo || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").trim();
  const q = t ? `(name contains '${t}' or fullText contains '${t}') and trashed = false` : 'trashed = false';
  const params = new URLSearchParams({ q, pageSize: '20', fields: `files(${CAMPOS})`, includeItemsFromAllDrives: 'true', supportsAllDrives: 'true' });
  if (!t) params.set('orderBy', 'modifiedTime desc');
  const arquivos = [];
  const falhas = [];
  for (const email of await contasDrive(tenantId, conta)) {
    try {
      const d = await (await chamar(tenantId, email, `${API}/files?${params}`)).json();
      for (const f of d.files || []) arquivos.push({ conta: email, id: f.id, nome: f.name, tipo: f.mimeType, alterado: f.modifiedTime, link: f.webViewLink, pasta: f.parents?.[0] });
    } catch (err) { falhas.push(`${email}: ${err.message}`); }
  }
  return { arquivos, ...(falhas.length ? { falhas } : {}) };
}

export async function ler(tenantId, { arquivoId, conta } = {}) {
  const id = encodeURIComponent(arquivoId);
  return naConta(tenantId, conta, async (email) => {
    const meta = await (await chamar(tenantId, email, `${API}/files/${id}?fields=${CAMPOS}&supportsAllDrives=true`)).json();
    const base = { conta: email, id: meta.id, nome: meta.name, tipo: meta.mimeType, link: meta.webViewLink };
    const exportar = { 'application/vnd.google-apps.document': 'text/plain', 'application/vnd.google-apps.presentation': 'text/plain', 'application/vnd.google-apps.spreadsheet': 'text/csv' }[meta.mimeType];
    const texto = /^text\/|json|xml|csv/.test(meta.mimeType);
    if (!exportar && !texto) return { ...base, aviso: 'Esse formato não dá para ler como texto por aqui; use o link.' };
    if (texto && Number(meta.size) > 2_000_000) return { ...base, aviso: 'Arquivo de texto grande demais; use o link.' };
    const url = exportar ? `${API}/files/${id}/export?mimeType=${encodeURIComponent(exportar)}` : `${API}/files/${id}?alt=media&supportsAllDrives=true`;
    const conteudo = await (await chamar(tenantId, email, url)).text();
    return { ...base, conteudo: conteudo.slice(0, LIMITE_TEXTO), ...(conteudo.length > LIMITE_TEXTO ? { cortado: true } : {}), ...(meta.mimeType.endsWith('spreadsheet') ? { aviso: 'Só a primeira aba. Para outras abas use as ferramentas sheets_*.' } : {}) };
  });
}

function multipart(metadados, conteudo, tipo) {
  const b = `lumia${Date.now()}`;
  return {
    headers: { 'Content-Type': `multipart/related; boundary=${b}` },
    body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadados)}\r\n--${b}\r\nContent-Type: ${tipo}; charset=UTF-8\r\n\r\n${conteudo}\r\n--${b}--`,
  };
}

const TIPOS = { documento: 'application/vnd.google-apps.document', planilha: 'application/vnd.google-apps.spreadsheet', pasta: 'application/vnd.google-apps.folder', texto: 'text/plain' };

export async function criar(tenantId, { nome, tipo = 'documento', conteudo = '', pastaId, conta } = {}) {
  const [email] = await contasDrive(tenantId, conta);
  const meta = { name: nome, mimeType: TIPOS[tipo] || TIPOS.documento, ...(pastaId ? { parents: [pastaId] } : {}) };
  const url = `?fields=${CAMPOS}&supportsAllDrives=true`;
  const res = tipo === 'pasta'
    ? await chamar(tenantId, email, `${API}/files${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) })
    : await chamar(tenantId, email, `${UPLOAD}${url}&uploadType=multipart`, { method: 'POST', ...multipart(meta, conteudo, tipo === 'planilha' ? 'text/csv' : 'text/plain') });
  const f = await res.json();
  return { conta: email, id: f.id, nome: f.name, link: f.webViewLink };
}

export async function renomearOuMover(tenantId, { arquivoId, novoNome, pastaId, conta } = {}) {
  const id = encodeURIComponent(arquivoId);
  return naConta(tenantId, conta, async (email) => {
    const params = new URLSearchParams({ fields: CAMPOS, supportsAllDrives: 'true' });
    if (pastaId) {
      const atual = await (await chamar(tenantId, email, `${API}/files/${id}?fields=parents&supportsAllDrives=true`)).json();
      params.set('addParents', pastaId);
      if (atual.parents?.length) params.set('removeParents', atual.parents.join(','));
    }
    const f = await (await chamar(tenantId, email, `${API}/files/${id}?${params}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(novoNome ? { name: novoNome } : {}) })).json();
    return { conta: email, id: f.id, nome: f.name, link: f.webViewLink };
  });
}

// as tres abaixo so rodam depois do "sim" do usuario (ver CONFIRM_TOOLS em cloudAgent.js)
export async function substituirConteudo(tenantId, { arquivoId, conteudo, conta } = {}) {
  return naConta(tenantId, conta, async (email) => {
    await chamar(tenantId, email, `${UPLOAD}/${encodeURIComponent(arquivoId)}?uploadType=media&supportsAllDrives=true`, { method: 'PATCH', headers: { 'Content-Type': 'text/plain; charset=UTF-8' }, body: String(conteudo ?? '') });
    return { ok: true, conta: email };
  });
}

export async function lixeira(tenantId, { arquivoId, conta } = {}) {
  return naConta(tenantId, conta, async (email) => {
    await chamar(tenantId, email, `${API}/files/${encodeURIComponent(arquivoId)}?supportsAllDrives=true`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
    return { ok: true, conta: email, aviso: 'Foi para a lixeira do Drive (recuperável por 30 dias).' };
  });
}

export async function compartilhar(tenantId, { arquivoId, email: destino, papel = 'reader', conta } = {}) {
  return naConta(tenantId, conta, async (email) => {
    await chamar(tenantId, email, `${API}/files/${encodeURIComponent(arquivoId)}/permissions?supportsAllDrives=true`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'user', role: papel === 'writer' ? 'writer' : 'reader', emailAddress: destino }) });
    return { ok: true, conta: email, compartilhadoCom: destino };
  });
}
