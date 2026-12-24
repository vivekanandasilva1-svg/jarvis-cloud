// Lembretes do gestor (Lumia Gestao Geral): tarefas com dia e hora que a Lumia manda no WhatsApp do
// proprio gestor (nunca para paciente). Tudo por tenant. Regras:
// - so envia entre 07:00 e 21:00 (horario de Maceio) - nada de madrugada;
// - cada lembrete sai no maximo uma vez por dia (a linha e "reservada" no banco antes de enviar);
// - se o servidor reiniciar depois do horario, ainda envia no mesmo dia (ate as 21h);
// - lembrete mensal que cair num domingo vai na segunda.
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import * as gestaoStore from './gestaoStore.js';
import * as whatsappInstances from './whatsappInstances.js';
import { enviarMensagemTexto } from './evolutionApi.js';
import { CHECAGEM_PADRAO, CHECKLIST_PADRAO, SETORES_ROTINA, textoChecagem } from './gestaoRotina.js';

const FUSO = 'America/Maceio';
const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;
export const HORA_MIN = '07:00';
export const HORA_MAX = '21:00';
export const TIPOS = ['semanal', 'mensal', 'unico'];
export const ESPECIAIS = ['', 'setor_do_dia', 'checagem'];
const DIAS_NOME = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SETORES_NOME = { vendas: 'Comercial', recepcao: 'Recepção', asbs: 'ASBs', laboratorio: 'Laboratório protético', financeiro: 'Financeiro' };
const SETORES_DIA_PADRAO = Object.fromEntries(SETORES_ROTINA.map((s) => [s.id, s.diaPadrao])); // mesma regra do app
const LINK_APP = 'https://gestao.lumia-marketing.com';

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS gestao_lembretes (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      titulo TEXT NOT NULL,
      texto TEXT NOT NULL DEFAULT '',
      setor TEXT NOT NULL DEFAULT '',
      tipo TEXT NOT NULL,
      dias INT[] NOT NULL DEFAULT '{}',
      dia_mes INT,
      data DATE,
      hora TEXT NOT NULL,
      especial TEXT NOT NULL DEFAULT '',
      ativo BOOLEAN NOT NULL DEFAULT true,
      ultimo_envio DATE,
      ultimo_erro TEXT,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS gestao_lembretes_tenant ON gestao_lembretes (tenant_id);
  `);
}
const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabela de lembretes da gestao:', err.message));

const agora = () => {
  const d = new Date();
  return {
    dia: d.toLocaleDateString('en-CA', { timeZone: FUSO }),
    hora: d.toLocaleTimeString('en-GB', { timeZone: FUSO, hour: '2-digit', minute: '2-digit', hour12: false }),
  };
};
const diaSemana = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const somarDias = (iso, n) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
const ultimoDiaDoMes = (iso) => { const d = new Date(`${iso.slice(0, 8)}01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return d.toISOString().slice(0, 10); };

// dia em que um lembrete mensal cai no mes de `iso`. dia_mes 1..31 (se o mes for menor, vale o ultimo dia);
// dia_mes negativo = contando do fim (-1 = ultimo dia, -7 = sete dias antes do fim). Domingo vai pra segunda.
export function diaDoMensal(iso, diaMes) {
  const fim = ultimoDiaDoMes(iso);
  const ultimo = Number(fim.slice(8));
  let n = diaMes > 0 ? Math.min(diaMes, ultimo) : Math.max(1, ultimo + 1 + diaMes);
  let alvo = `${iso.slice(0, 8)}${String(n).padStart(2, '0')}`;
  if (diaSemana(alvo) === 0) alvo = somarDias(alvo, 1);
  return alvo;
}

// o lembrete deve sair no dia `iso`?
export function caiNoDia(l, iso) {
  if (l.tipo === 'unico') return l.data === iso;
  if (l.tipo === 'semanal') return (l.dias || []).includes(diaSemana(iso));
  if (l.tipo === 'mensal') {
    if (diaDoMensal(iso, l.dia_mes) === iso) return true;
    // mensal que caiu no domingo do ultimo dia do mes anterior e foi empurrado pra hoje (dia 1, segunda)
    const anterior = somarDias(`${iso.slice(0, 8)}01`, -1);
    return iso.slice(8) === '01' && diaDoMensal(anterior, l.dia_mes) === iso;
  }
  return false;
}

// proxima data (a partir de hoje) em que o lembrete sai - so para mostrar na tela
export function proximoEnvio(l, hojeIso = agora().dia, horaAgora = agora().hora) {
  if (!l.ativo) return null;
  for (let i = 0; i < 400; i += 1) {
    const d = somarDias(hojeIso, i);
    if (!caiNoDia(l, d)) continue;
    if (i === 0 && (l.ultimo_envio === d || horaAgora >= HORA_MAX)) continue;
    return { dia: d, hora: l.hora };
  }
  return null;
}

function validar(dados, parcial = false) {
  const out = {};
  const tem = (k) => dados[k] !== undefined;
  if (!parcial || tem('titulo')) {
    const t = String(dados.titulo || '').trim().replace(/\s+/g, ' ');
    if (!t) throw new Error('Dê um título ao lembrete.');
    if (t.length > 120) throw new Error('Título com mais de 120 caracteres.');
    out.titulo = t;
  }
  if (!parcial || tem('texto')) {
    const t = String(dados.texto || '').trim();
    if (t.length > 1000) throw new Error('Texto com mais de 1000 caracteres.');
    out.texto = t;
  }
  if (!parcial || tem('setor')) {
    const s = String(dados.setor || '');
    if (s && !gestaoStore.SETORES_IDS.includes(s)) throw new Error('Setor inválido.');
    out.setor = s;
  }
  if (!parcial || tem('hora')) {
    const h = String(dados.hora || '');
    if (!HORA_RE.test(h)) throw new Error('Hora inválida (use HH:MM).');
    if (h < HORA_MIN || h >= HORA_MAX) throw new Error('Os lembretes só saem entre 07:00 e 20:59, para não mandar mensagem de madrugada.');
    out.hora = h;
  }
  if (!parcial || tem('tipo')) {
    if (!TIPOS.includes(dados.tipo)) throw new Error('Repetição inválida.');
    out.tipo = dados.tipo;
    out.dias = [];
    out.dia_mes = null;
    out.data = null;
    if (dados.tipo === 'semanal') {
      const dias = [...new Set((Array.isArray(dados.dias) ? dados.dias : []).map(Number))].filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).sort();
      if (!dias.length) throw new Error('Escolha pelo menos um dia da semana.');
      out.dias = dias;
    } else if (dados.tipo === 'mensal') {
      const n = Number(dados.dia_mes);
      if (!Number.isInteger(n) || n === 0 || n < -15 || n > 31) throw new Error('Dia do mês inválido.');
      out.dia_mes = n;
    } else {
      const d = String(dados.data || '');
      if (!DATA_RE.test(d)) throw new Error('Data inválida.');
      if (d < agora().dia) throw new Error('Essa data já passou.');
      out.data = d;
    }
  }
  if (!parcial || tem('especial')) {
    const e = String(dados.especial || '');
    if (!ESPECIAIS.includes(e)) throw new Error('Tipo especial inválido.');
    out.especial = e;
  }
  if (tem('ativo')) out.ativo = !!dados.ativo;
  return out;
}

const COLUNAS = 'id, titulo, texto, setor, tipo, dias, dia_mes, to_char(data,\'YYYY-MM-DD\') AS data, hora, especial, ativo, to_char(ultimo_envio,\'YYYY-MM-DD\') AS ultimo_envio, ultimo_erro';
const comProximo = (l) => ({ ...l, proximo: proximoEnvio(l) });

// lembretes sugeridos: criados uma unica vez, na primeira vez que a clinica abre a tela de lembretes
const SUGERIDOS = [
  { titulo: 'Setor do dia', texto: 'Abra o app e siga o checklist do setor.', tipo: 'semanal', dias: [1, 2, 3, 4, 5], hora: '07:30', especial: 'setor_do_dia' },
  { titulo: 'Vídeos de confirmação do avaliador', texto: 'Conferir se os vídeos da véspera foram postados no grupo comercial até as 14h e se as CRCs vão enviar a todos até as 16h30.', setor: 'vendas', tipo: 'semanal', dias: [1, 2, 3, 4, 5], hora: '14:05' },
  { titulo: 'Cobrança da semana', texto: '30 maiores devedores + régua de cobrança; caixa das próximas 13 semanas e ticket por avaliador.', setor: 'financeiro', tipo: 'semanal', dias: [1], hora: '08:30' },
  { titulo: 'Fechar a semana', texto: 'Metas × realizado, o que travou e as 3 prioridades da próxima semana. Cobrar o relatório semanal da CRC de follow-up 2 (faturamento e atividade por frente × meta da semana).', tipo: 'semanal', dias: [5], hora: '16:00' },
  { titulo: 'Laboratório externo do mês', texto: 'Conferir o gasto do mês anterior com o laboratório externo × produção do laboratório próprio, e os trabalhos que foram para fora sem necessidade.', setor: 'laboratorio', tipo: 'mensal', dia_mes: 2, hora: '09:00' },
  { titulo: 'Fechamento Mensal Financeiro', texto: 'Receber o formulário do Fechamento Mensal e levantar os indicadores do gerente (prazo: dia 5).', setor: 'financeiro', tipo: 'mensal', dia_mes: 5, hora: '09:00' },
  { titulo: 'Painel dos 25 indicadores', texto: 'Preencher com a supervisora financeira o painel com semáforo (prazo: dia 8).', setor: 'financeiro', tipo: 'mensal', dia_mes: 8, hora: '09:00' },
  { titulo: 'Reunião mensal do financeiro', texto: 'Marcar/realizar até o dia 12 (60 min). Cada vermelho sai com dono e prazo.', setor: 'financeiro', tipo: 'mensal', dia_mes: 10, hora: '09:00' },
  { titulo: 'Campanha de resgate do próximo mês', texto: 'Conferir com a CRC de follow-up 2 a lista da campanha do mês que vem, a condição e os horários livres do avaliador.', setor: 'vendas', tipo: 'mensal', dia_mes: -7, hora: '10:00' },
];

async function semear(tenantId) {
  if (await gestaoStore.obterConfig(tenantId, 'lembretes_semeados', false)) return;
  await gestaoStore.salvarConfig(tenantId, 'lembretes_semeados', true);
  for (const s of SUGERIDOS) await criar(tenantId, { setor: '', especial: '', ...s });
}

export async function listar(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  await semear(tenantId);
  const { rows } = await pool.query(`SELECT ${COLUNAS} FROM gestao_lembretes WHERE tenant_id = $1 ORDER BY ativo DESC, tipo, hora, id`, [tenantId]);
  return rows.map(comProximo);
}

export async function criar(tenantId, dados) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const v = validar(dados);
  const { rows: [{ n }] } = await pool.query('SELECT count(*)::int AS n FROM gestao_lembretes WHERE tenant_id = $1', [tenantId]);
  if (n >= 100) throw new Error('No máximo 100 lembretes.');
  const { rows } = await pool.query(
    `INSERT INTO gestao_lembretes (tenant_id, titulo, texto, setor, tipo, dias, dia_mes, data, hora, especial, ativo)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING ${COLUNAS}`,
    [tenantId, v.titulo, v.texto, v.setor, v.tipo, v.dias, v.dia_mes, v.data, v.hora, v.especial, v.ativo !== false],
  );
  return comProximo(rows[0]);
}

export async function atualizar(tenantId, id, dados) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const v = validar(dados, true);
  const campos = Object.keys(v);
  if (!campos.length) throw new Error('Nada para atualizar.');
  const sets = campos.map((c, i) => `${c} = $${i + 3}`);
  const { rows } = await pool.query(
    `UPDATE gestao_lembretes SET ${sets.join(', ')}, atualizado_em = now() WHERE tenant_id = $1 AND id = $2 RETURNING ${COLUNAS}`,
    [tenantId, id, ...campos.map((c) => v[c])],
  );
  if (!rows.length) throw new Error('Lembrete não encontrado.');
  return comProximo(rows[0]);
}

export async function apagar(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const r = await pool.query('DELETE FROM gestao_lembretes WHERE tenant_id = $1 AND id = $2', [tenantId, id]);
  if (!r.rowCount) throw new Error('Lembrete não encontrado.');
}

// ---------- numero que recebe ----------
const soDigitos = (s) => String(s || '').replace(/\D/g, '');
export async function numeroDestino(tenantId) {
  const proprio = soDigitos(await gestaoStore.obterConfig(tenantId, 'lembretes_numero', ''));
  if (proprio) return { numero: proprio, origem: 'gestao' };
  const { numeroAdmin } = await whatsappInstances.obterConfig(tenantId).catch(() => ({}));
  const adm = soDigitos(numeroAdmin);
  return adm ? { numero: adm, origem: 'admin' } : { numero: '', origem: null };
}
const mascarar = (n) => (n ? `${n.slice(0, 4)} •••• ${n.slice(-4)}` : '');
export async function configNumero(tenantId) {
  const d = await numeroDestino(tenantId);
  const proprio = soDigitos(await gestaoStore.obterConfig(tenantId, 'lembretes_numero', ''));
  return { configurado: !!d.numero, origem: d.origem, numeroMascarado: mascarar(d.numero), numeroProprio: proprio };
}
export async function salvarNumero(tenantId, numero) {
  let n = soDigitos(numero);
  if (n.length === 10 || n.length === 11) n = '55' + n; // so DDD + numero: Brasil
  if (n && (n.length < 10 || n.length > 15)) throw new Error('Número inválido. Use DDI + DDD + número, ex: 5582999999999.');
  await gestaoStore.salvarConfig(tenantId, 'lembretes_numero', n);
  return configNumero(tenantId);
}

// ---------- montagem do texto ----------
async function textoDoSetorDoDia(tenantId, iso) {
  const salvos = (await gestaoStore.obterConfig(tenantId, 'rotina_dias', {})) || {};
  const dow = diaSemana(iso);
  const setores = SETORES_ROTINA.map((s) => s.id).filter((s) => (Number.isInteger(salvos[s]) ? salvos[s] : SETORES_DIA_PADRAO[s]) === dow);
  if (!setores.length) return null;
  const linhas = [];
  for (const s of setores) {
    const itens = await gestaoStore.obterConfig(tenantId, `checklist_itens_${s}`, null);
    const qtd = (Array.isArray(itens) ? itens : CHECKLIST_PADRAO[s] || []).length;
    linhas.push(`• ${SETORES_NOME[s]}${qtd ? ` (${qtd} itens no checklist)` : ''}`);
  }
  return `Hoje é ${DIAS_NOME[dow]}, dia de:\n${linhas.join('\n')}`;
}

async function montarTexto(tenantId, l, iso) {
  let corpo = l.texto || '';
  if (l.especial === 'setor_do_dia') {
    const s = await textoDoSetorDoDia(tenantId, iso);
    if (!s) return null; // nenhum setor nesse dia: nao manda nada
    corpo = `${s}${corpo ? `\n\n${corpo}` : ''}`;
  }
  if (l.especial === 'checagem') {
    // rotina diaria obrigatoria: os itens vem da aba do app (gestao_config checagem_itens)
    const g = await gestaoStore.obterConfig(tenantId, 'checagem_itens', null);
    const lista = textoChecagem(Array.isArray(g) && g.length ? g : CHECAGEM_PADRAO);
    corpo = `☀️ Bom dia! Sua rotina diária obrigatória:\n\n${lista}\n\n✅ Marque cada ponto na aba *Rotina diária* do app.${corpo ? `\n\n${corpo}` : ''}`;
  }
  const setor = l.setor && SETORES_NOME[l.setor] ? ` · ${SETORES_NOME[l.setor]}` : '';
  return `⏰ *Lembrete da Gestão*${setor}\n*${l.titulo}*${corpo ? `\n\n${corpo}` : ''}\n\n${LINK_APP}`;
}

async function enviar(tenantId, l, iso) {
  const { numero } = await numeroDestino(tenantId);
  if (!numero) throw new Error('Sem número para receber os lembretes. Cadastre o número na tela de Lembretes.');
  const texto = await montarTexto(tenantId, l, iso);
  if (!texto) return false;
  await enviarMensagemTexto(tenantId, numero, texto);
  return true;
}

export async function testar(tenantId, id) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const { rows } = await pool.query(`SELECT ${COLUNAS} FROM gestao_lembretes WHERE tenant_id = $1 AND id = $2`, [tenantId, id]);
  if (!rows.length) throw new Error('Lembrete não encontrado.');
  const { dia, hora } = agora();
  if (hora < HORA_MIN || hora >= HORA_MAX) throw new Error('Fora do horário de envio (07:00 às 21:00).');
  const enviado = await enviar(tenantId, { ...rows[0], titulo: `[teste] ${rows[0].titulo}` }, dia);
  if (!enviado) throw new Error('Hoje nenhum setor está agendado, então esse lembrete não teria conteúdo.');
  return { ok: true };
}

// ---------- agendador (chamado a cada minuto pelo server.js) ----------
let rodando = false;
export async function verificarLembretes() {
  if (!pool || rodando) return;
  const { dia, hora } = agora();
  if (hora < HORA_MIN || hora >= HORA_MAX) return;
  rodando = true;
  try {
    await tabelasProntas;
    const { rows } = await pool.query(
      `SELECT l.tenant_id, l.id, l.titulo, l.texto, l.setor, l.tipo, l.dias, l.dia_mes, to_char(l.data,'YYYY-MM-DD') AS data,
              l.hora, l.especial, l.ativo, to_char(l.ultimo_envio,'YYYY-MM-DD') AS ultimo_envio
       FROM gestao_lembretes l JOIN tenants t ON t.id = l.tenant_id
       WHERE l.ativo AND t.ativo AND l.hora <= $1 AND (l.ultimo_envio IS NULL OR l.ultimo_envio < $2::date)
         -- lembrete criado depois do horario de hoje so comeca no proximo dia (evita rajada ao criar a tarde)
         AND l.criado_em <= (($2::date + l.hora::time) AT TIME ZONE 'America/Maceio')`,
      [hora, dia],
    );
    for (const l of rows) {
      if (!caiNoDia(l, dia)) continue;
      // reserva o envio de hoje antes de mandar: nunca sai duas vezes no mesmo dia
      const r = await pool.query(
        'UPDATE gestao_lembretes SET ultimo_envio = $3::date WHERE tenant_id = $1 AND id = $2 AND (ultimo_envio IS NULL OR ultimo_envio < $3::date)',
        [l.tenant_id, l.id, dia],
      );
      if (!r.rowCount) continue;
      try {
        await enviar(l.tenant_id, l, dia);
        await pool.query('UPDATE gestao_lembretes SET ultimo_erro = NULL WHERE id = $1', [l.id]);
      } catch (err) {
        console.error(`[gestao-lembretes] tenant ${l.tenant_id}, lembrete ${l.id}:`, err.message);
        await pool.query('UPDATE gestao_lembretes SET ultimo_erro = $2 WHERE id = $1', [l.id, String(err.message).slice(0, 300)]).catch(() => {});
      }
      await new Promise((r2) => setTimeout(r2, 1500));
    }
  } catch (err) {
    console.error('[gestao-lembretes] erro verificando:', err.message);
  } finally {
    rodando = false;
  }
}

// rotas: caminho sem o prefixo /api/gestao/, ex: "lembretes", "lembretes/3", "lembretes/3/testar", "lembretes/numero"
export const ROTA_LEMBRETES_RE = /^lembretes(\/(numero|\d+(\/testar)?))?$/;
export async function rotear(tenantId, metodo, caminho, corpo = {}) {
  const b = corpo || {};
  if (caminho === 'lembretes') {
    if (metodo === 'GET') return { lembretes: await listar(tenantId), numero: await configNumero(tenantId), agora: agora() };
    if (metodo === 'POST') return { lembrete: await criar(tenantId, b) };
  }
  if (caminho === 'lembretes/numero') {
    if (metodo === 'GET') return configNumero(tenantId);
    if (metodo === 'PUT') return salvarNumero(tenantId, b.numero);
  }
  let m;
  if ((m = caminho.match(/^lembretes\/(\d+)$/))) {
    if (metodo === 'PATCH') return { lembrete: await atualizar(tenantId, Number(m[1]), b) };
    if (metodo === 'DELETE') { await apagar(tenantId, Number(m[1])); return { ok: true }; }
  }
  if ((m = caminho.match(/^lembretes\/(\d+)\/testar$/)) && metodo === 'POST') return testar(tenantId, Number(m[1]));
  return undefined;
}
