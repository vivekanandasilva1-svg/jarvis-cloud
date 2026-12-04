// Clientes (contas de anuncio do Meta) que o dono escolheu MONITORAR na sala de Trafego do escritorio. Cada um vira um avatar
// proprio na sala, com o nome da unidade (conta de anuncios, BM e pagina de anuncios) e os dados basicos da campanha. A escolha
// tambem vale pro monitor de saude das campanhas (metaSaude.js): com clientes escolhidos, so eles geram alerta; sem nenhum
// escolhido, tudo continua como antes (todas as contas). Tudo isolado por tenant; so aceita contas que o proprio tenant tem.
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';
import * as metaAds from './metaads.js';

export const MAX_MONITORADOS = 8;
const NUM_AVATARES = 12;
const norm = (id) => String(id || '').replace(/^act_/, '');
const SETE_DIAS = 7 * 24 * 3600 * 1000;

let pronto = null;
async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS kyan_monitorados (
      tenant_id INT NOT NULL REFERENCES tenants(id),
      conta_id TEXT NOT NULL,
      avatar INT NOT NULL,
      pagina TEXT,
      pagina_em TIMESTAMPTZ,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (tenant_id, conta_id)
    );
  `);
}
export const tabelasProntas = () => (pronto ||= garantirTabelas().catch((err) => { pronto = null; throw err; }));

// ids (sem "act_") das contas escolhidas; vazio = monitorar todas
export async function idsMonitorados(tenantId) {
  if (!pool) return new Set();
  await tabelasProntas();
  const { rows } = await pool.query('SELECT conta_id FROM kyan_monitorados WHERE tenant_id = $1', [tenantId]);
  return new Set(rows.map((r) => norm(r.conta_id)));
}

// contasMeta: lista do tenant ({ id, nome, grupo, ativa }) - so entra o que o tenant realmente tem
export async function listar(tenantId, contasMeta) {
  await tabelasProntas();
  const { rows } = await pool.query('SELECT conta_id, avatar, pagina, pagina_em FROM kyan_monitorados WHERE tenant_id = $1 ORDER BY criado_em, conta_id', [tenantId]);
  const porId = new Map((contasMeta || []).map((c) => [norm(c.id), c]));
  const saida = [];
  for (const r of rows) {
    const c = porId.get(norm(r.conta_id));
    if (!c) continue;
    let pagina = r.pagina;
    // pagina de anuncios da conta: busca no Meta e guarda por 7 dias (falha nao derruba a lista)
    if (!r.pagina_em || Date.now() - new Date(r.pagina_em).getTime() > SETE_DIAS) {
      try { pagina = (await metaAds.paginasDaConta(tenantId, c.id))[0] || ''; } catch { pagina = r.pagina || ''; }
      await pool.query('UPDATE kyan_monitorados SET pagina = $3, pagina_em = now() WHERE tenant_id = $1 AND conta_id = $2', [tenantId, r.conta_id, pagina]);
    }
    saida.push({ id: c.id, nome: c.nome, bm: c.grupo, pagina: pagina || '', avatar: r.avatar, ativa: !!c.ativa });
  }
  return saida;
}

export async function definir(tenantId, ids, contasMeta) {
  await tabelasProntas();
  const validos = new Map((contasMeta || []).map((c) => [norm(c.id), c]));
  const escolhidos = [...new Set((Array.isArray(ids) ? ids : []).map(norm))].filter((id) => validos.has(id)).slice(0, MAX_MONITORADOS);
  const { rows } = await pool.query('SELECT conta_id, avatar FROM kyan_monitorados WHERE tenant_id = $1', [tenantId]);
  const atuais = new Map(rows.map((r) => [norm(r.conta_id), r.avatar]));
  // sai quem foi desmarcado
  await pool.query('DELETE FROM kyan_monitorados WHERE tenant_id = $1 AND NOT (replace(conta_id, \'act_\', \'\') = ANY($2::text[]))', [tenantId, escolhidos]);
  // entra quem foi marcado, com o primeiro avatar livre (cada cliente com um visual diferente)
  const usados = new Set([...atuais.entries()].filter(([id]) => escolhidos.includes(id)).map(([, av]) => av));
  for (const id of escolhidos) {
    if (atuais.has(id)) continue;
    let av = 0;
    while (usados.has(av) && av < NUM_AVATARES - 1) av++;
    usados.add(av);
    await pool.query('INSERT INTO kyan_monitorados (tenant_id, conta_id, avatar) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [tenantId, id, av]);
  }
  // alertas abertos de contas que deixaram de ser monitoradas nao ficam "pendurados"
  if (escolhidos.length) {
    await pool.query(`UPDATE meta_saude_alertas SET resolvido_em = now() WHERE tenant_id = $1 AND resolvido_em IS NULL AND NOT (replace(conta_id, 'act_', '') = ANY($2::text[]))`, [tenantId, escolhidos]).catch(() => {});
  }
  return listar(tenantId, contasMeta);
}
