// identidade de tenant (cliente pagante da Lumia como SaaS) - cada tenant tem seu proprio
// usuario/senha, isolado dos dados dos outros tenants em todas as tabelas do sistema. Fase 1
// da conversao multi-tenant (ver plano salvo em .claude/plans na epoca dessa mudanca).
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import { pool } from './db.js';
import { encrypt, decrypt } from './crypto.js';

const SCRYPT_KEYLEN = 64;

async function garantirTabelas() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tenants (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      ativo BOOLEAN NOT NULL DEFAULT true,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  // super_admin = enxerga a aba "Clientes" (criar/gerenciar outros tenants) - so o dono da
  // Lumia (tenant 1) tem isso; nenhum cliente que comprar o produto deve ver essa aba
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS super_admin BOOLEAN NOT NULL DEFAULT false;`);
  // conta (ex: a conta de cliente do proprio dono) que tambem ve o botao de saldo da IA e o atalho de recarga - so o administrador liga, direto no banco
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS ver_saldo_ia BOOLEAN NOT NULL DEFAULT false;`);
  await pool.query(`UPDATE tenants SET super_admin = true WHERE id = 1 AND super_admin = false;`);
  // periodo de contratacao do cliente (acesso geral a Lumia) - NULL = vitalicio. Mesmo modelo
  // do proposta_acesso_expira_em do Gerador de Propostas, so que pro produto principal.
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS acesso_expira_em TIMESTAMPTZ;`);
  // sessoes do DONO emitidas antes dessa data deixam de valer (troca de credenciais / do dono da conta)
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS dono_sessoes_desde TIMESTAMPTZ;`);
  // quando o DONO ativou/desativou a conta na mao (aba Clientes) - o sweep de vencimento nunca
  // pode desfazer uma decisao manual mais nova que a data de vencimento (foi o que reverteu uma
  // reativacao a cada deploy: o vencimento antigo continuava no passado e o sweep do boot
  // desativava de novo)
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS ativo_alterado_em TIMESTAMPTZ;`);
  // exclusao suave - "apagar" na UI so MARCA o tenant (desativa + agenda a exclusao real pra
  // daqui DIAS_ANTES_DE_APAGAR_DE_VERDADE dias), nunca apaga dado nenhum na hora. So o sweep
  // purgarTenantsMarcados() (chamado 1x por dia no boot do server.js) apaga de verdade, e so
  // depois que essa data passar - da tempo de perceber e restaurar (ver restaurarTenant) um
  // clique errado ou um teste feito sem querer contra producao antes da perda virar definitiva.
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS apagar_em TIMESTAMPTZ;`);
  // copia CIFRADA (reversivel, diferente do password_hash que e um hash de verdade e nunca
  // volta a virar texto) da senha, pra o super_admin poder consultar depois - pedido explicito
  // do usuario. So existe pra senha criada/redefinida a PARTIR de agora (criarTenant/
  // redefinirSenha abaixo); conta antiga nunca teve a senha original guardada em lugar nenhum,
  // entao nao tem como "aparecer" retroativamente - so redefinindo de novo.
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS senha_visivel_enc BYTEA;`);
  // qual tenant e dono de cada instancia do Evolution API - usado pra rotear mensagem
  // recebida no webhook (que so identifica a instancia, nao tem conceito de tenant) pro
  // tenant certo. 1 instancia so pode pertencer a 1 tenant.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS whatsapp_instance_tenant (
      instancia TEXT PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id)
    );
  `);
  // operador responsavel pelo numero: leads novos desse numero ja entram com ele (um lugar so pra escolher)
  await pool.query(`ALTER TABLE whatsapp_instance_tenant ADD COLUMN IF NOT EXISTS operador_id INT`);
  // beneficio que so o super_admin liga/desliga por cliente (aba Clientes) - quando true, o
  // PROPRIO cliente pode criar logins extras (colaboradores) pra equipe dele, sem precisar
  // compartilhar a senha principal da conta. Default false (nao muda nada pra quem ja usa,
  // precisa ser liberado explicitamente).
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS permite_colaboradores BOOLEAN NOT NULL DEFAULT false;`);
  // logins extras dentro da conta de um tenant (ex: recepcionista, atendente) - resolvem pro
  // MESMO tenant_id do dono na hora de autenticar (ver autenticar abaixo), acesso completo
  // identico ao login principal, so pra nao precisar compartilhar a senha da conta com a
  // equipe toda. username e global (mesma unicidade do username em "tenants" - checada na
  // aplicacao em vez de UNIQUE composto, ja que sao tabelas diferentes).
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tenant_colaboradores (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      nome TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      senha_visivel_enc BYTEA,
      ativo BOOLEAN NOT NULL DEFAULT true,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS tenant_colaboradores_tenant_idx ON tenant_colaboradores (tenant_id);`);
  // perfil de quem esta logado (nome de exibicao + foto, ate ~200KB em data URL): o dono usa nome_perfil (o "nome" do
  // tenant e o da empresa), o colaborador usa o proprio nome
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS nome_perfil TEXT;`);
  await pool.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS foto_perfil TEXT;`);
  await pool.query(`ALTER TABLE tenant_colaboradores ADD COLUMN IF NOT EXISTS foto_perfil TEXT;`);
  // ferramentas (abas) que o dono liberou pra esse colaborador; NULL = todas as que a conta tem (comportamento de sempre)
  await pool.query(`ALTER TABLE tenant_colaboradores ADD COLUMN IF NOT EXISTS tabs TEXT[];`);
}
// exportado pra outros modulos poderem esperar a tabela "tenants" existir antes de criar as
// PROPRIAS tabelas (que tem REFERENCES tenants(id)) - sem isso, como cada modulo cria sua
// tabela de forma assincrona e independente no momento do import, um modulo importado ANTES
// de tenants.js (ou so mais rapido no race) podia tentar criar sua tabela com a FK apontando
// pra "tenants" antes dela existir de verdade, e quebrar com "relation tenants does not exist"
export const tabelasProntas = garantirTabelas().catch((err) => {
  console.error('Erro criando tabela de tenants:', err.message);
});

// ---------- senha (scrypt - sem dependencia nova, node:crypto ja tem tudo) ----------

function hashSenha(senha) {
  const salt = crypto.randomBytes(16);
  const derivado = crypto.scryptSync(senha, salt, SCRYPT_KEYLEN);
  return `${salt.toString('hex')}:${derivado.toString('hex')}`;
}

function senhaConfere(senha, hash) {
  const [saltHex, derivadoHex] = (hash || '').split(':');
  if (!saltHex || !derivadoHex) return false;
  const salt = Buffer.from(saltHex, 'hex');
  const esperado = Buffer.from(derivadoHex, 'hex');
  const calculado = crypto.scryptSync(senha, salt, SCRYPT_KEYLEN);
  // tamanho tem que bater antes do timingSafeEqual, senao ele lanca excecao em vez de false
  if (calculado.length !== esperado.length) return false;
  return crypto.timingSafeEqual(calculado, esperado);
}

// ---------- token de sessao (HMAC assinado - mesmo estilo ja usado na verificacao da
// assinatura do webhook do WhatsApp, sem precisar de jsonwebtoken como dependencia nova) ----------

const TOKEN_VALIDADE_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

function segredoSessao() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error('SESSION_SECRET nao configurado');
  return s;
}

// colaboradorId (opcional): quando quem entrou foi um colaborador, o token carrega quem e - e o que
// permite o CRM mostrar "quem esta atendendo" cada lead. Token antigo (sem isso) segue valendo e
// conta como o proprio dono da conta.
export function firmarToken(tenantId, colaboradorId = null) {
  const payload = JSON.stringify({ tenantId, ...(colaboradorId ? { colaboradorId } : {}), exp: Date.now() + TOKEN_VALIDADE_MS });
  const payloadB64 = Buffer.from(payload, 'utf8').toString('base64url');
  const assinatura = crypto.createHmac('sha256', segredoSessao()).update(payloadB64).digest('base64url');
  return `${payloadB64}.${assinatura}`;
}

// devolve o tenantId se o token for valido e nao tiver expirado, ou null
export function verificarToken(token) {
  return verificarTokenInfo(token)?.tenantId || null;
}

// igual, mas devolve tambem quem esta logado: { tenantId, colaboradorId } (colaboradorId 0 = o dono)
export function verificarTokenInfo(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, assinatura] = token.split('.');
  const esperada = crypto.createHmac('sha256', segredoSessao()).update(payloadB64).digest('base64url');
  const bufAssinatura = Buffer.from(assinatura || '');
  const bufEsperada = Buffer.from(esperada);
  if (bufAssinatura.length !== bufEsperada.length || !crypto.timingSafeEqual(bufAssinatura, bufEsperada)) return null;
  try {
    const { tenantId, colaboradorId, exp } = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!tenantId || !exp || Date.now() > exp) return null;
    return { tenantId, colaboradorId: Number(colaboradorId) || 0, emitidoEm: exp - TOKEN_VALIDADE_MS };
  } catch {
    return null;
  }
}

// sessao do DONO emitida antes da ultima troca de credenciais/dono nao vale mais (colaborador nao e afetado)
const _cacheDonoDesde = new Map();
export async function sessaoValida(info) {
  if (!info || !pool || info.colaboradorId > 0) return true;
  const c = _cacheDonoDesde.get(info.tenantId);
  let desde;
  if (c && c.ate > Date.now()) desde = c.desde;
  else {
    try {
      await tabelasProntas;
      const { rows } = await pool.query('SELECT dono_sessoes_desde FROM tenants WHERE id = $1', [info.tenantId]);
      desde = rows[0]?.dono_sessoes_desde ? new Date(rows[0].dono_sessoes_desde).getTime() : 0;
      _cacheDonoDesde.set(info.tenantId, { desde, ate: Date.now() + 15000 });
    } catch { return true; }
  }
  return !desde || info.emitidoEm >= desde;
}

// ---------- CRUD de tenant ----------

// versao do login que diz QUEM entrou (dono ou colaborador) - o login chama essa
export async function autenticarOperador(username, senha) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT id, password_hash, ativo FROM tenants WHERE username = $1', [username]);
  const tenant = rows[0];
  if (tenant && tenant.ativo && senhaConfere(senha, tenant.password_hash)) return { tenantId: tenant.id, colaboradorId: 0 };
  const { rows: colabRows } = await pool.query(
    `SELECT c.id, c.password_hash, c.ativo AS colaborador_ativo, c.tenant_id, t.ativo AS tenant_ativo
     FROM tenant_colaboradores c JOIN tenants t ON t.id = c.tenant_id WHERE c.username = $1`,
    [username],
  );
  const c = colabRows[0];
  if (c && c.colaborador_ativo && c.tenant_ativo && senhaConfere(senha, c.password_hash)) return { tenantId: c.tenant_id, colaboradorId: c.id };
  return null;
}

// quem pode atender leads nessa conta: o dono (id 0) + colaboradores ativos
export async function listarOperadores(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows: [t] } = await pool.query('SELECT COALESCE(nome_perfil, nome) AS nome FROM tenants WHERE id = $1', [tenantId]);
  const { rows } = await pool.query('SELECT id, nome FROM tenant_colaboradores WHERE tenant_id = $1 AND ativo = true ORDER BY nome ASC', [tenantId]);
  return [{ id: 0, nome: t?.nome || 'Dono' }, ...rows.map((r) => ({ id: r.id, nome: r.nome }))];
}

export async function autenticar(username, senha) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT id, password_hash, ativo FROM tenants WHERE username = $1', [username]);
  const tenant = rows[0];
  if (tenant && tenant.ativo && senhaConfere(senha, tenant.password_hash)) return tenant.id;

  // login de colaborador (criado pelo proprio cliente, se o super_admin liberou esse
  // beneficio pra ele) - resolve pro MESMO tenant_id do dono, acesso completo identico ao
  // login principal, so um jeito de nao precisar compartilhar a senha da conta com a equipe
  const { rows: colabRows } = await pool.query(
    `SELECT c.password_hash, c.ativo AS colaborador_ativo, c.tenant_id, t.ativo AS tenant_ativo
     FROM tenant_colaboradores c JOIN tenants t ON t.id = c.tenant_id
     WHERE c.username = $1`,
    [username],
  );
  const colaborador = colabRows[0];
  if (colaborador && colaborador.colaborador_ativo && colaborador.tenant_ativo && senhaConfere(senha, colaborador.password_hash)) {
    return colaborador.tenant_id;
  }
  return null;
}

export async function obterPorId(id) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT id, slug, nome, username, ativo, super_admin, permite_colaboradores, ver_saldo_ia FROM tenants WHERE id = $1', [id]);
  return rows[0] || null;
}

// painel "Clientes" (aba nova, so super_admin ve) - lista todo mundo, do jeito mais simples
// exclui quem e assinante do Gerador de Propostas (tenant_config.proposta_plano preenchido) -
// esses aparecem so na aba "Gerador de Propostas" (ver tenantConfig.listarTenantsComPlano), a
// aba "Clientes" e so pros clientes de verdade da Lumia, sem nenhuma mistura entre os dois.
// Referencia a tabela tenant_config direto por nome (sem importar o modulo, pra nao criar
// import circular - tenantConfig.js ja importa daqui) - ela sempre existe nesse ponto, ja que
// isso so roda depois do boot completo da aplicacao.
export async function listarTenants() {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(`
    SELECT t.id, t.slug, t.nome, t.username, t.ativo, t.acesso_expira_em, t.apagar_em, t.criado_em, t.permite_colaboradores
    FROM tenants t
    LEFT JOIN tenant_config tc ON tc.tenant_id = t.id
    WHERE tc.proposta_plano IS NULL
    ORDER BY t.criado_em ASC
  `);
  return rows;
}

function gerarSlug(nome) {
  return (nome || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // tira acento
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `cliente-${Date.now()}`;
}

export async function criarTenant({ slug, nome, username, senha }) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!nome || !username || !senha) throw new Error('nome, username e senha sao obrigatorios');
  await tabelasProntas;
  // slug precisa ser unico (mesmo pra um tenant marcado pra exclusao mas ainda nao apagado de
  // verdade - ele continua ocupando o slug ate os 30 dias passarem ou ser apagado
  // definitivamente). Sem isso, criar um cliente novo com o MESMO nome de um que ja foi
  // "apagado" (marcado) dava um erro cru de constraint do Postgres direto na tela - agora so
  // acrescenta um sufixo numerico ate achar um slug livre.
  const base = slug || gerarSlug(nome);
  let slugFinal = base;
  let tentativa = 2;
  while (true) {
    const { rows: existentes } = await pool.query('SELECT 1 FROM tenants WHERE slug = $1', [slugFinal]);
    if (!existentes.length) break;
    slugFinal = `${base}-${tentativa}`;
    tentativa += 1;
  }
  const { rows } = await pool.query(
    'INSERT INTO tenants (slug, nome, username, password_hash, senha_visivel_enc) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [slugFinal, nome, username, hashSenha(senha), encrypt(senha)],
  );
  return rows[0].id;
}

// manual = true quando e uma decisao do dono (botao ativar/desativar, novo periodo, restaurar):
// grava o momento, e o sweep de vencimento passa a respeitar essa decisao. O proprio sweep chama
// sem manual.
export async function definirAtivo(tenantId, ativo, { manual = false } = {}) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query(`UPDATE tenants SET ativo = $1${manual ? ', ativo_alterado_em = now()' : ''} WHERE id = $2`, [!!ativo, tenantId]);
  avisarMudancaDeAtivo(tenantId, !!ativo);
}

// ---------- conta desativada = corte imediato em TUDO ----------
// O token de login (30 dias) continua "valido" mesmo depois de a conta ser desativada, entao quem ja
// estava logado seguia usando o app e a IA seguia atendendo. Agora TODO ponto de entrada/saida
// consulta estaAtivo(): a API (middleware), a conexao ao vivo do CRM, o webhook do WhatsApp, o envio
// de mensagens, as chamadas de IA e os agendadores. super_admin nunca e bloqueado (evita o dono se
// trancar fora sem querer). O cache e curto (5s) e e invalidado na hora quando a mudanca acontece
// neste processo; se alguem mexer direto no banco, vale em ate 5s. Em caso de erro no banco devolve
// true (falha aberta) - uma falha momentanea do Postgres nao pode derrubar todos os clientes.
export const eventosTenant = new EventEmitter(); // 'desativado' (tenantId)
eventosTenant.setMaxListeners(0);
const cacheAtivo = new Map();
const TTL_CACHE_ATIVO_MS = 5000;

function avisarMudancaDeAtivo(tenantId, ativo) {
  cacheAtivo.delete(Number(tenantId));
  if (!ativo) eventosTenant.emit('desativado', Number(tenantId));
}

export async function estaAtivo(tenantId) {
  const id = Number(tenantId);
  if (!id || !pool) return true;
  const c = cacheAtivo.get(id);
  if (c && c.ate > Date.now()) return c.ativo;
  try {
    await tabelasProntas;
    const { rows } = await pool.query('SELECT ativo, super_admin FROM tenants WHERE id = $1', [id]);
    const ativo = rows[0] ? !!(rows[0].ativo || rows[0].super_admin) : false; // tenant que nao existe mais tambem nao pode nada
    cacheAtivo.set(id, { ativo, ate: Date.now() + TTL_CACHE_ATIVO_MS });
    return ativo;
  } catch {
    return true;
  }
}

// usado so na tela de login: as credenciais estao certas mas a conta esta desativada - sem isso o
// usuario via "usuario ou senha incorretos" e perdia tempo mexendo na senha
export async function contaDesativadaComCredenciaisValidas(username, senha) {
  if (!pool || !username) return false;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT password_hash, ativo, super_admin FROM tenants WHERE username = $1', [username]);
  const t = rows[0];
  return !!(t && !t.ativo && !t.super_admin && senhaConfere(senha, t.password_hash));
}

// periodo de contratacao (acesso geral a Lumia) - mesmo modelo do Gerador de Propostas
// (ver tenantConfig.definirAcessoProposta): NULL = vitalicio, senao expira em N meses e um
// sweep (bloquearClientesExpirados abaixo) desativa sozinho quando passa da data
export async function definirAcessoCliente(tenantId, meses) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;

  let expiraEm = null;
  if (meses !== null && meses !== undefined && meses !== '') {
    const n = Number(meses);
    if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('periodo invalido - use de 1 a 12 meses, ou vitalicio');
    expiraEm = new Date();
    expiraEm.setMonth(expiraEm.getMonth() + n);
  }

  await pool.query('UPDATE tenants SET acesso_expira_em = $1 WHERE id = $2', [expiraEm, tenantId]);
  await definirAtivo(tenantId, true, { manual: true });
}

// sweep periodico (chamado pelo server.js) - bloqueia cliente cujo periodo contratado venceu.
// Vitalicio (acesso_expira_em NULL) nunca cai aqui.
export async function bloquearClientesExpirados() {
  if (!pool) return 0;
  await tabelasProntas;
  const { rows } = await pool.query(`
    SELECT id FROM tenants WHERE acesso_expira_em IS NOT NULL AND acesso_expira_em < now() AND ativo = true
      AND (ativo_alterado_em IS NULL OR ativo_alterado_em < acesso_expira_em)
  `);
  for (const r of rows) {
    await definirAtivo(r.id, false);
  }
  return rows.length;
}

// quantos dias de "carencia" entre marcar um tenant pra exclusao e ele ser apagado de
// verdade - da tempo real de perceber um clique errado (ou um teste feito sem querer contra
// producao) e restaurar antes da perda virar definitiva. Existe por causa de um incidente real:
// 14 tenants foram apagados de vez sem ninguem perceber a tempo, sem nenhum jeito de recuperar
// porque a exclusao era imediata e nao existia backup do banco.
const DIAS_ANTES_DE_APAGAR_DE_VERDADE = 30;

// "apagar" na UI so MARCA o tenant - desativa login na hora e agenda a exclusao de verdade pra
// daqui DIAS_ANTES_DE_APAGAR_DE_VERDADE dias (ver purgarTenantsMarcados). NENHUM dado e
// removido aqui. Reversivel via restaurarTenant ate a data marcada passar.
export async function marcarParaExclusao(tenantId) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;

  const tenant = await obterPorId(tenantId);
  if (!tenant) throw new Error('tenant nao encontrado');
  if (tenant.super_admin) throw new Error('nao e possivel apagar um super_admin');

  const apagarEm = new Date(Date.now() + DIAS_ANTES_DE_APAGAR_DE_VERDADE * 24 * 60 * 60 * 1000);
  await pool.query('UPDATE tenants SET apagar_em = $1, ativo = false, ativo_alterado_em = now() WHERE id = $2', [apagarEm, tenantId]);
  avisarMudancaDeAtivo(tenantId, false);
  return apagarEm;
}

// desfaz uma marcacao pra exclusao (ou simplesmente reativa um tenant desativado por outro
// motivo) - limpa apagar_em e reativa o login
export async function restaurarTenant(tenantId) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('UPDATE tenants SET apagar_em = NULL, ativo = true, ativo_alterado_em = now() WHERE id = $1', [tenantId]);
  avisarMudancaDeAtivo(tenantId, true);
}

// apaga um tenant e TODOS os dados dele em qualquer tabela que referencie tenants(id) - usa o
// catalogo do proprio Postgres (em vez de uma lista fixa de tabelas aqui) pra nunca ficar
// desatualizado conforme novas tabelas com tenant_id forem criadas. Roda numa transacao: ou
// apaga tudo, ou nada (se uma tabela falhar no meio, reverte). NAO da pra desfazer.
// Exportada (chamada tanto pelo sweep purgarTenantsMarcados() abaixo quanto direto pela rota
// "Apagar definitivamente" da UI, pedido explicito do usuario pra nao precisar esperar os 30
// dias quando ele ja tem certeza) - a friccao contra clique errado fica no FRONTEND (exige
// digitar o nome do tenant pra confirmar), nao aqui.
export async function apagarTenantDeVerdade(tenantId) {
  const tenant = await obterPorId(tenantId);
  if (!tenant) return;
  if (tenant.super_admin) throw new Error('nao e possivel apagar um super_admin');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: referencias } = await client.query(`
      SELECT tc.table_name, kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage ccu
        ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY' AND ccu.table_name = 'tenants' AND ccu.column_name = 'id'
        AND tc.table_name <> 'tenants'
    `);

    for (const { table_name: tabela, column_name: coluna } of referencias) {
      await client.query(`DELETE FROM "${tabela}" WHERE "${coluna}" = $1`, [tenantId]);
    }

    await client.query('DELETE FROM tenants WHERE id = $1', [tenantId]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// sweep periodico (chamado 1x por dia no boot do server.js, junto dos outros sweeps) - apaga de
// verdade quem foi marcado ha mais de DIAS_ANTES_DE_APAGAR_DE_VERDADE dias e nunca foi
// restaurado. So aqui a exclusao definitiva acontece de verdade.
export async function purgarTenantsMarcados() {
  if (!pool) return 0;
  await tabelasProntas;
  const { rows } = await pool.query(`SELECT id FROM tenants WHERE apagar_em IS NOT NULL AND apagar_em < now()`);
  for (const r of rows) {
    try {
      await apagarTenantDeVerdade(r.id);
    } catch (err) {
      console.error(`Erro apagando tenant ${r.id} marcado pra exclusao:`, err.message);
    }
  }
  return rows.length;
}

export async function redefinirSenha(tenantId, novaSenha) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!novaSenha) throw new Error('Nova senha obrigatoria.');
  await tabelasProntas;
  await pool.query(
    'UPDATE tenants SET password_hash = $1, senha_visivel_enc = $2, dono_sessoes_desde = now() WHERE id = $3',
    [hashSenha(novaSenha), encrypt(novaSenha), tenantId],
  );
  _cacheDonoDesde.delete(Number(tenantId)); // trocar a senha do dono derruba as sessoes antigas dele
}

// devolve a senha em texto legivel pro super_admin consultar - so funciona pra senha
// criada/redefinida DEPOIS que essa funcionalidade foi adicionada (ver senha_visivel_enc
// acima); conta antiga (so tem o hash de sempre, que e irreversivel por design) devolve null.
export async function obterSenhaVisivel(tenantId) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT senha_visivel_enc FROM tenants WHERE id = $1', [tenantId]);
  const bruto = rows[0]?.senha_visivel_enc;
  if (!bruto) return null;
  return decrypt(bruto);
}

export { hashSenha };

// ---------- colaboradores (logins extras dentro da conta de um cliente) ----------

// so o super_admin chama isso (aba Clientes) - liga/desliga o beneficio de criar colaboradores
// pra um cliente especifico. Nao apaga colaboradores ja criados se for desligado depois (so
// impede criar NOVOS) - login de quem ja existe continua funcionando ate ser apagado a mao.
export async function definirPermiteColaboradores(tenantId, permitido) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('UPDATE tenants SET permite_colaboradores = $1 WHERE id = $2', [!!permitido, tenantId]);
}

async function usernameDisponivel(username) {
  const { rows: r1 } = await pool.query('SELECT 1 FROM tenants WHERE username = $1', [username]);
  if (r1.length) return false;
  const { rows: r2 } = await pool.query('SELECT 1 FROM tenant_colaboradores WHERE username = $1', [username]);
  return !r2.length;
}

export async function listarColaboradores(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query(
    'SELECT id, nome, username, ativo, criado_em, tabs FROM tenant_colaboradores WHERE tenant_id = $1 ORDER BY criado_em ASC',
    [tenantId],
  );
  return rows;
}

// chamado pelo PROPRIO cliente (nao precisa ser super_admin) - so funciona se o super_admin ja
// liberou o beneficio permite_colaboradores pra essa conta; checado aqui de novo (nao so no
// frontend) pra nunca depender so da tela escondendo o botao.
export async function criarColaborador(tenantId, { nome, username, senha }) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!nome || !username || !senha) throw new Error('nome, usuario e senha sao obrigatorios');
  await tabelasProntas;

  const tenant = await obterPorId(tenantId);
  if (!tenant?.permite_colaboradores) throw new Error('Sua conta ainda nao tem permissao pra criar colaboradores - fale com o administrador da Lumia.');
  if (!(await usernameDisponivel(username))) throw new Error(`O usuario "${username}" ja esta em uso.`);

  const { rows } = await pool.query(
    'INSERT INTO tenant_colaboradores (tenant_id, nome, username, password_hash, senha_visivel_enc) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [tenantId, nome, username, hashSenha(senha), encrypt(senha)],
  );
  return rows[0].id;
}

// null = herda tudo que a conta tem; array = so essas ferramentas (o chamador ja validou contra as da conta)
export async function definirTabsColaborador(tenantId, colaboradorId, tabs) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const lista = Array.isArray(tabs) ? tabs.map(String) : null;
  const { rowCount } = await pool.query('UPDATE tenant_colaboradores SET tabs = $1 WHERE id = $2 AND tenant_id = $3', [lista, colaboradorId, tenantId]);
  if (!rowCount) throw new Error('Colaborador nao encontrado.');
  _cacheTabsColab.clear();
}

const _cacheTabsColab = new Map(); // "tenant:colab" -> { tabs, ate }
export async function obterTabsColaborador(tenantId, colaboradorId) {
  if (!pool || !colaboradorId) return null;
  const chave = `${tenantId}:${colaboradorId}`;
  const c = _cacheTabsColab.get(chave);
  if (c && c.ate > Date.now()) return c.tabs;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT tabs FROM tenant_colaboradores WHERE id = $1 AND tenant_id = $2', [colaboradorId, tenantId]);
  const tabs = rows[0]?.tabs || null;
  _cacheTabsColab.set(chave, { tabs, ate: Date.now() + 20000 });
  return tabs;
}

export async function alternarColaboradorAtivo(tenantId, colaboradorId, ativo) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('UPDATE tenant_colaboradores SET ativo = $1 WHERE id = $2 AND tenant_id = $3', [!!ativo, colaboradorId, tenantId]);
}

export async function apagarColaborador(tenantId, colaboradorId) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query('DELETE FROM tenant_colaboradores WHERE id = $1 AND tenant_id = $2', [colaboradorId, tenantId]);
}

export async function redefinirSenhaColaborador(tenantId, colaboradorId, novaSenha) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  if (!novaSenha) throw new Error('Nova senha obrigatoria.');
  await tabelasProntas;
  await pool.query(
    'UPDATE tenant_colaboradores SET password_hash = $1, senha_visivel_enc = $2 WHERE id = $3 AND tenant_id = $4',
    [hashSenha(novaSenha), encrypt(novaSenha), colaboradorId, tenantId],
  );
}

export async function obterSenhaVisivelColaborador(tenantId, colaboradorId) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT senha_visivel_enc FROM tenant_colaboradores WHERE id = $1 AND tenant_id = $2', [colaboradorId, tenantId]);
  const bruto = rows[0]?.senha_visivel_enc;
  if (!bruto) return null;
  return decrypt(bruto);
}

// ---------- roteamento de WhatsApp (Evolution API) por instancia -> tenant ----------

export async function resolverTenantPorInstancia(instancia) {
  if (!pool || !instancia) return null;
  await tabelasProntas;
  const { rows } = await pool.query('SELECT tenant_id FROM whatsapp_instance_tenant WHERE instancia = $1', [instancia]);
  return rows[0]?.tenant_id || null;
}

// usado pelo painel de provisionamento manual (fase 3) e pelo script de migracao do tenant 1
export async function mapearInstanciaParaTenant(instancia, tenantId) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  await pool.query(
    `INSERT INTO whatsapp_instance_tenant (instancia, tenant_id) VALUES ($1, $2)
     ON CONFLICT (instancia) DO UPDATE SET tenant_id = $2`,
    [instancia, tenantId],
  );
}

// { instancia: operadorId } so dos numeros que tem operador definido (0 = o dono da conta)
export async function operadoresPorNumero(tenantId) {
  if (!pool) return {};
  await tabelasProntas;
  const { rows } = await pool.query('SELECT instancia, operador_id FROM whatsapp_instance_tenant WHERE tenant_id = $1 AND operador_id IS NOT NULL', [tenantId]);
  return Object.fromEntries(rows.map((r) => [r.instancia, r.operador_id]));
}

export async function gravarOperadorDoNumero(tenantId, instancia, operadorId) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const { rowCount } = await pool.query('UPDATE whatsapp_instance_tenant SET operador_id = $3 WHERE instancia = $1 AND tenant_id = $2', [instancia, tenantId, operadorId]);
  if (!rowCount) throw new Error('Esse número não é da sua conta.');
}

export async function listarInstanciasDoTenant(tenantId) {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query('SELECT instancia FROM whatsapp_instance_tenant WHERE tenant_id = $1', [tenantId]);
  return rows.map((r) => r.instancia);
}

// ---------- perfil de quem esta logado ----------

// colaboradorId 0 = o dono da conta. papel: 'admin' (super_admin), 'dono' ou 'operador'
export async function obterPerfil(tenantId, colaboradorId = 0) {
  if (!pool) return null;
  await tabelasProntas;
  const { rows: [t] } = await pool.query('SELECT nome, nome_perfil, foto_perfil, super_admin FROM tenants WHERE id = $1', [tenantId]);
  if (!t) return null;
  if (!colaboradorId) return { nome: t.nome_perfil || t.nome, foto: t.foto_perfil || null, papel: t.super_admin ? 'admin' : 'dono', empresa: t.nome };
  const { rows: [c] } = await pool.query('SELECT nome, foto_perfil FROM tenant_colaboradores WHERE id = $1 AND tenant_id = $2', [colaboradorId, tenantId]);
  if (!c) return { nome: t.nome_perfil || t.nome, foto: t.foto_perfil || null, papel: 'dono', empresa: t.nome };
  return { nome: c.nome, foto: c.foto_perfil || null, papel: 'operador', empresa: t.nome };
}

export async function salvarPerfil(tenantId, colaboradorId, { nome, foto }) {
  if (!pool) throw new Error('Precisa do Postgres configurado.');
  await tabelasProntas;
  const nomeLimpo = String(nome ?? '').trim().slice(0, 80);
  if (!nomeLimpo) throw new Error('Informe o nome.');
  let fotoFinal;
  if (foto === null || foto === '') fotoFinal = null; // remove a foto
  else if (foto === undefined) fotoFinal = undefined; // nao mexe
  else {
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(foto))) throw new Error('Foto invalida - use uma imagem JPG, PNG ou WebP.');
    if (String(foto).length > 300000) throw new Error('Foto muito grande - escolha uma imagem menor.');
    fotoFinal = String(foto);
  }
  if (!colaboradorId) {
    if (fotoFinal === undefined) await pool.query('UPDATE tenants SET nome_perfil = $1 WHERE id = $2', [nomeLimpo, tenantId]);
    else await pool.query('UPDATE tenants SET nome_perfil = $1, foto_perfil = $3 WHERE id = $2', [nomeLimpo, tenantId, fotoFinal]);
  } else if (fotoFinal === undefined) {
    await pool.query('UPDATE tenant_colaboradores SET nome = $1 WHERE id = $2 AND tenant_id = $3', [nomeLimpo, colaboradorId, tenantId]);
  } else {
    await pool.query('UPDATE tenant_colaboradores SET nome = $1, foto_perfil = $4 WHERE id = $2 AND tenant_id = $3', [nomeLimpo, colaboradorId, tenantId, fotoFinal]);
  }
}
