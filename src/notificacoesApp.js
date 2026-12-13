// Central de notificacoes do app (o sino): guarda, por cliente e por usuario, a DATA em que cada aviso chegou,
// se ja foi VISTO e se foi APAGADO. Os avisos em si continuam nascendo das fontes de sempre (mensagens novas,
// retornos, pre-agendamentos, faltas, creditos da IA, saude do Meta Ads) - aqui eles ganham identidade estavel
// (chave) e estado. Aviso GRAVE ou IMPORTANTE ainda nao visto abre uma telinha de alerta no app (avisada_em evita
// repetir). A chave carrega o que identifica o aviso (ex: mensagem + horario dela), entao uma mensagem NOVA do mesmo
// contato e um aviso novo, mesmo que o anterior tenha sido apagado.
import { pool } from './db.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';

async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_notificacoes (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      usuario_id INT NOT NULL DEFAULT 0,
      chave TEXT NOT NULL,
      tipo TEXT NOT NULL,
      gravidade TEXT NOT NULL DEFAULT 'normal',
      titulo TEXT NOT NULL,
      detalhe TEXT,
      acao JSONB,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      lida_em TIMESTAMPTZ,
      apagada_em TIMESTAMPTZ,
      avisada_em TIMESTAMPTZ,
      visto_na_lista_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (tenant_id, usuario_id, chave)
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS app_notificacoes_tenant_idx ON app_notificacoes (tenant_id, usuario_id, criado_em DESC);`);
}
export const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabela de notificacoes:', err.message));

export const GRAVIDADES = ['normal', 'importante', 'grave'];

// aviso que sumiu da lista de pendencias (resolvido) e que ninguem viu/apagou mais ha tempos: limpa
const GUARDAR_DIAS = 14;

// itens: [{ chave, tipo, gravidade, titulo, detalhe, acao, quando }] -> lista pra mostrar (so os nao apagados), mais nova primeiro
export async function sincronizar(tenantId, usuarioId, itens) {
  const lista = (itens || []).filter((i) => i && i.chave);
  if (!pool) {
    return lista.map((i, idx) => ({ id: -(idx + 1), ...i, criado_em: i.quando || new Date().toISOString(), lida: false, avisada: false }));
  }
  await tabelasProntas;
  const chaves = lista.map((i) => i.chave);
  for (const i of lista) {
    await pool.query(
      `INSERT INTO app_notificacoes (tenant_id, usuario_id, chave, tipo, gravidade, titulo, detalhe, acao, criado_em)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9::timestamptz, now()))
       ON CONFLICT (tenant_id, usuario_id, chave) DO UPDATE
         SET titulo = EXCLUDED.titulo, detalhe = EXCLUDED.detalhe, acao = EXCLUDED.acao, gravidade = EXCLUDED.gravidade, visto_na_lista_em = now()`,
      [tenantId, usuarioId, i.chave, i.tipo, GRAVIDADES.includes(i.gravidade) ? i.gravidade : 'normal', String(i.titulo || '').slice(0, 300), i.detalhe ? String(i.detalhe).slice(0, 1200) : null, i.acao ? JSON.stringify(i.acao) : null, i.quando || null],
    );
  }
  await pool.query(`DELETE FROM app_notificacoes WHERE tenant_id = $1 AND usuario_id = $2 AND visto_na_lista_em < now() - ($3 || ' days')::interval`, [tenantId, usuarioId, String(GUARDAR_DIAS)]);
  if (!chaves.length) return [];
  const { rows } = await pool.query(
    `SELECT id, chave, tipo, gravidade, titulo, detalhe, acao, criado_em, lida_em, avisada_em
       FROM app_notificacoes WHERE tenant_id = $1 AND usuario_id = $2 AND chave = ANY($3::text[]) AND apagada_em IS NULL
      ORDER BY criado_em DESC, id DESC LIMIT 200`,
    [tenantId, usuarioId, chaves],
  );
  return rows.map((r) => ({ id: r.id, chave: r.chave, tipo: r.tipo, gravidade: r.gravidade, titulo: r.titulo, detalhe: r.detalhe, acao: r.acao, criado_em: r.criado_em, lida: !!r.lida_em, avisada: !!r.avisada_em }));
}

export async function marcarVista(tenantId, usuarioId, id, vista = true) {
  if (!pool) return;
  await tabelasProntas;
  await pool.query(`UPDATE app_notificacoes SET lida_em = ${vista ? 'COALESCE(lida_em, now())' : 'NULL'}, avisada_em = COALESCE(avisada_em, now()) WHERE id = $1 AND tenant_id = $2 AND usuario_id = $3`, [id, tenantId, usuarioId]);
}

export async function marcarTodasVistas(tenantId, usuarioId) {
  if (!pool) return;
  await tabelasProntas;
  await pool.query(`UPDATE app_notificacoes SET lida_em = COALESCE(lida_em, now()), avisada_em = COALESCE(avisada_em, now()) WHERE tenant_id = $1 AND usuario_id = $2 AND apagada_em IS NULL`, [tenantId, usuarioId]);
}

export async function apagar(tenantId, usuarioId, id) {
  if (!pool) return;
  await tabelasProntas;
  await pool.query(`UPDATE app_notificacoes SET apagada_em = now(), lida_em = COALESCE(lida_em, now()), avisada_em = COALESCE(avisada_em, now()) WHERE id = $1 AND tenant_id = $2 AND usuario_id = $3`, [id, tenantId, usuarioId]);
}

export async function apagarVistas(tenantId, usuarioId) {
  if (!pool) return 0;
  await tabelasProntas;
  const { rowCount } = await pool.query(`UPDATE app_notificacoes SET apagada_em = now() WHERE tenant_id = $1 AND usuario_id = $2 AND lida_em IS NOT NULL AND apagada_em IS NULL`, [tenantId, usuarioId]);
  return rowCount;
}

// a telinha de alerta ja foi mostrada (nao repete a cada atualizacao do sino)
export async function marcarAvisada(tenantId, usuarioId, id) {
  if (!pool) return;
  await tabelasProntas;
  await pool.query(`UPDATE app_notificacoes SET avisada_em = COALESCE(avisada_em, now()) WHERE id = $1 AND tenant_id = $2 AND usuario_id = $3`, [id, tenantId, usuarioId]);
}
