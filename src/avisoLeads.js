// Avisos de lead por WhatsApp para o dono: lead novo entrando no funil, lead que quer agendar, reuniao/consulta agendada e
// interesse genuino. Sai pelo MESMO canal dos relatorios diarios de campanha (instancia do relatorio "ads_metricas", senao a
// instancia ativa) para os MESMOS destinatarios cadastrados em Relatorios. Isolado por tenant e DESLIGADO por padrao
// (cada conta liga o que quiser). Nunca derruba o atendimento: tudo aqui e best-effort e com protecao contra repeticao.
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import { enviarMensagemTextoPor } from './evolutionApi.js';
import { obterConfig as obterConfigWhats } from './whatsappInstances.js';

export const TIPOS = {
  novo_lead: { campo: 'novo_lead', titulo: '🆕 *Novo lead no funil*', janelaH: 24 * 365 },
  quer_agendar: { campo: 'quer_agendar', titulo: '📅 *Lead quer agendar*', janelaH: 12 },
  agendamento: { campo: 'agendamento', titulo: '✅ *Agendamento feito*', janelaH: 0 },
  interesse: { campo: 'interesse', titulo: '🔥 *Lead com interesse genuíno*', janelaH: 24 },
  proposta: { campo: 'proposta', titulo: '🤝 *Lead respondeu: avaliar proposta*', janelaH: 12 },
};
const PADRAO = { ativo: false, novoLead: true, querAgendar: true, agendamento: true, interesse: true, instancia: null };

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`CREATE TABLE IF NOT EXISTS aviso_leads_config (
    tenant_id INT PRIMARY KEY REFERENCES tenants(id), ativo BOOLEAN NOT NULL DEFAULT false,
    novo_lead BOOLEAN NOT NULL DEFAULT true, quer_agendar BOOLEAN NOT NULL DEFAULT true, agendamento BOOLEAN NOT NULL DEFAULT true, interesse BOOLEAN NOT NULL DEFAULT true,
    instancia TEXT, atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS aviso_leads_log (
    id SERIAL PRIMARY KEY, tenant_id INT NOT NULL REFERENCES tenants(id), tipo TEXT NOT NULL, numero TEXT NOT NULL, enviado BOOLEAN NOT NULL DEFAULT true, criado_em TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query('CREATE INDEX IF NOT EXISTS ix_aviso_leads_log ON aviso_leads_log (tenant_id, numero, tipo, criado_em)');
}
const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabelas de aviso de leads:', err.message));

export async function obterConfig(tenantId) {
  if (!pool) return { ...PADRAO };
  await tabelasProntas;
  const { rows } = await pool.query('SELECT ativo, novo_lead, quer_agendar, agendamento, interesse, instancia FROM aviso_leads_config WHERE tenant_id = $1', [tenantId]);
  if (!rows.length) return { ...PADRAO };
  const r = rows[0]; return { ativo: !!r.ativo, novoLead: r.novo_lead !== false, querAgendar: r.quer_agendar !== false, agendamento: r.agendamento !== false, interesse: r.interesse !== false, instancia: r.instancia || null };
}
export async function salvarConfig(tenantId, c) {
  if (!pool) throw new Error('Precisa do Postgres configurado.'); await tabelasProntas;
  await pool.query(
    `INSERT INTO aviso_leads_config (tenant_id, ativo, novo_lead, quer_agendar, agendamento, interesse, instancia, atualizado_em) VALUES ($1,$2,$3,$4,$5,$6,$7, now())
     ON CONFLICT (tenant_id) DO UPDATE SET ativo = $2, novo_lead = $3, quer_agendar = $4, agendamento = $5, interesse = $6, instancia = $7, atualizado_em = now()`,
    [tenantId, !!c.ativo, c.novoLead !== false, c.querAgendar !== false, c.agendamento !== false, c.interesse !== false, c.instancia || null]);
}

// o canal e o mesmo dos relatorios de campanha: instancia do "ads_metricas" (se definida) ou a instancia ativa da conta
async function instanciaDeEnvio(tenantId, cfg) {
  if (cfg.instancia) return cfg.instancia;
  try { const rp = await import('./relatoriosProgramados.js'); const c = (await rp.obterConfigs(tenantId)).find((x) => x.tipo === 'ads_metricas'); if (c?.instancia) return c.instancia; } catch { /* cai na ativa */ }
  return (await obterConfigWhats(tenantId)).instanciaAtiva;
}

const dataHoraBR = (iso) => { const d = new Date(iso); if (Number.isNaN(d.getTime())) return ''; const p = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Maceio', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value])); return `${p.weekday}, ${p.day}/${p.month} às ${p.hour}:${p.minute}`; };
const foneBR = (n) => { const d = String(n || '').replace(/\D/g, ''); const l = d.startsWith('55') ? d.slice(2) : d; return l.length === 11 ? `(${l.slice(0, 2)}) ${l.slice(2, 7)}-${l.slice(7)}` : l.length === 10 ? `(${l.slice(0, 2)}) ${l.slice(2, 6)}-${l.slice(6)}` : d; };
const corta = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

export function montarTexto(tipo, { nome, numero, resumo, quando, primeiraMensagem, instancia }) {
  const l = [TIPOS[tipo].titulo, `${nome ? `${corta(nome, 60)} · ` : ''}${foneBR(numero)}`];
  if (quando) l.push(`Quando: ${dataHoraBR(quando)}`);
  if (primeiraMensagem) l.push(`Primeira mensagem: "${corta(primeiraMensagem, 220)}"`);
  if (resumo) l.push(`Resumo: ${corta(resumo, 600)}`);
  if (instancia && String(instancia).startsWith('ig:')) l.push('Origem: Instagram');
  return l.join('\n');
}

// devolve { enviado, motivo }. Nunca lanca.
export async function avisar(tenantId, tipo, dados) {
  try {
    if (!pool || !TIPOS[tipo]) return { enviado: false, motivo: 'tipo invalido' };
    await tabelasProntas; const cfg = await obterConfig(tenantId);
    if (!cfg.ativo) return { enviado: false, motivo: 'desligado' };
    const flag = { novo_lead: cfg.novoLead, quer_agendar: cfg.querAgendar, agendamento: cfg.agendamento, interesse: cfg.interesse, proposta: true }[tipo]; if (!flag) return { enviado: false, motivo: 'tipo desligado' };
    const numero = String(dados.numero || ''); if (!numero) return { enviado: false, motivo: 'sem numero' };
    // nao repete: o mesmo aviso para o mesmo lead dentro da janela; "interesse" tambem nao repete se ja avisou que quer agendar/agendou
    const jan = TIPOS[tipo].janelaH;
    if (jan) {
      const tipos = tipo === 'interesse' ? ['interesse', 'quer_agendar', 'agendamento'] : tipo === 'quer_agendar' ? ['quer_agendar', 'agendamento'] : [tipo];
      const { rows } = await pool.query(`SELECT 1 FROM aviso_leads_log WHERE tenant_id = $1 AND numero = $2 AND tipo = ANY($3::text[]) AND enviado AND criado_em > now() - make_interval(hours => $4) LIMIT 1`, [tenantId, numero, tipos, jan]);
      if (rows.length) return { enviado: false, motivo: 'ja avisado' };
    }
    const rp = await import('./relatoriosProgramados.js'); const dest = await rp.listarDestinatarios(tenantId);
    if (!dest.length) return { enviado: false, motivo: 'sem destinatario' };
    const instancia = await instanciaDeEnvio(tenantId, cfg); if (!instancia) return { enviado: false, motivo: 'sem instancia' };
    const texto = montarTexto(tipo, dados); let algum = false;
    for (const d of dest) {
      for (let t = 1; t <= 2; t++) { try { await enviarMensagemTextoPor(instancia, d.numero, texto); algum = true; break; } catch (err) { if (t === 2) console.error(`Erro avisando lead (${tipo}) tenant ${tenantId}:`, err.message); else await new Promise((r) => setTimeout(r, 3000)); } }
    }
    await pool.query('INSERT INTO aviso_leads_log (tenant_id, tipo, numero, enviado) VALUES ($1,$2,$3,$4)', [tenantId, tipo, numero, algum]);
    return { enviado: algum };
  } catch (err) { console.error('Erro no aviso de lead:', err.message); return { enviado: false, motivo: 'erro' }; }
}
