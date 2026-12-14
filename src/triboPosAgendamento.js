// Motor do agente 2 da Tribo: FOLLOW UP PÓS-AGENDAMENTO.
// Cuida de quem esta na etapa "Agendado": manda os PASSOS da cadencia que o dono configurou (dia a dia, com a abordagem e os anexos
// de cada dia) ate o grande dia, e (opcional) move o card sozinho pelo Clinicorp quando a consulta passa (compareceu / nao compareceu).
//
// Regras de seguranca (todas no codigo, nao so no prompt):
// - so manda DENTRO do horario do agente; sem horario proprio vale 08:00-20:00 (nunca de madrugada);
// - um passo so sai UMA vez por lead e por "ciclo" (entrada na etapa Agendado); remarcou/voltou = ciclo novo;
// - no maximo 1 passo por lead por rodada e pelo menos 2h entre dois passos; passo atrasado mais de 24h e descartado (nunca manda velho);
// - conversa pausada, card oculto, lead que escreveu ha menos de 3h (conversa ao vivo) ou ja respondeu (se "parar ao responder"): nao manda;
// - ritmo seguro entre envios (esperarVez) e para a rodada se os creditos da IA acabarem.
import { pool } from './db.js';
import { anthropic } from './anthropicClient.js';
import * as evolutionApi from './evolutionApi.js';
import * as crm from './crm.js';
import * as tribo from './tribo.js';
import * as autoAtendimento from './autoAtendimento.js';
import { esperarVez } from './ritmoEnvio.js';
import { ehErroDeCredito, registrarFalhaCredito } from './alertaCreditos.js';

const MODEL = 'claude-sonnet-5';
const H = 60 * 60 * 1000;
const FUSO = 'America/Maceio'; // UTC-3 fixo (sem horario de verao)
const ESPACO_MINIMO_MS = 2 * H;
const ATRASO_MAXIMO_MS = 24 * H;
const CONVERSA_VIVA_MS = 3 * H;
const JANELA_PADRAO = { horaInicio: '08:00', horaFim: '20:00', diasSemana: [0, 1, 2, 3, 4, 5, 6] };

async function garantirTabelas() {
  if (!pool) return;
  await tribo.tabelasProntas;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tribo_envios (
      id SERIAL PRIMARY KEY,
      tenant_id INT NOT NULL REFERENCES tenants(id),
      agente TEXT NOT NULL,
      passo_id INT NOT NULL REFERENCES tribo_passos(id) ON DELETE CASCADE,
      contato_id INT NOT NULL REFERENCES crm_contatos(id) ON DELETE CASCADE,
      ciclo TIMESTAMPTZ NOT NULL,
      status TEXT NOT NULL DEFAULT 'enviado',
      texto TEXT,
      detalhe TEXT,
      enviado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (passo_id, contato_id, ciclo)
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS tribo_envios_contato_idx ON tribo_envios (tenant_id, contato_id, ciclo)`);
}
const tabelasProntas = garantirTabelas().catch((err) => console.error('Erro criando tabela de envios da Tribo:', err.message));

// ---------- datas no fuso de Maceio ----------
export const dataLocal = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const horaLocal = (d) => d.toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit', hour12: false });
export function somaDias(dia, n) { const d = new Date(`${dia}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export const alvoLocal = (dia, hhmm) => new Date(`${dia}T${hhmm}:00-03:00`);
const diaDaSemana = (d) => new Date(new Date(d).toLocaleString('en-US', { timeZone: FUSO })).getDay();

export function janelaDoAgente(cfg) {
  return cfg.horarioAtivo ? { horaInicio: cfg.horaInicio, horaFim: cfg.horaFim, diasSemana: cfg.diasSemana } : JANELA_PADRAO;
}
export function dentroDaJanela(janela, agora) {
  if (!janela.diasSemana.includes(diaDaSemana(agora))) return false;
  const h = horaLocal(agora);
  return h >= janela.horaInicio && h < janela.horaFim;
}

// instante em que o passo "vence" pra esse lead. null = o passo nao se aplica a ele (ex.: "5 dias antes" de uma consulta que foi marcada pra daqui 2 dias)
export function alvoDoPasso(passo, { entrada, consultaInicio }, janela) {
  const hora = passo.hora || janela.horaInicio;
  if (passo.ref === 'antes_consulta') {
    if (!consultaInicio) return null; // sem data da consulta nao tem como contar "dias antes"
    const alvo = alvoLocal(somaDias(dataLocal(consultaInicio), -Number(passo.dia)), hora);
    if (alvo < entrada || alvo >= consultaInicio) return null; // antes de ele agendar, ou depois da hora da consulta
    return alvo;
  }
  if (Number(passo.dia) === 0 && !passo.hora) return entrada; // "logo ao entrar na etapa"
  return alvoLocal(somaDias(dataLocal(entrada), Number(passo.dia)), hora);
}

const primeiroNome = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';
const nomeBonito = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '');

function fatosDaConsulta(consulta) {
  if (!consulta) return {};
  const inicio = new Date(consulta.inicio);
  return {
    data: new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, weekday: 'long', day: '2-digit', month: '2-digit' }).format(inicio),
    hora: horaLocal(inicio),
    profissional: consulta.medico || '',
  };
}

function preencherVariaveis(texto, { contato, consulta }) {
  const f = fatosDaConsulta(consulta);
  return String(texto)
    .replace(/\{nome\}/gi, nomeBonito(primeiroNome(contato.nome)))
    .replace(/\{data\}/gi, f.data || '')
    .replace(/\{hora\}/gi, f.hora || '')
    .replace(/\{profissional\}/gi, f.profissional || '');
}

const TOOL_MENSAGEM = {
  name: 'entregar_mensagem',
  description: 'Entrega o texto da mensagem a ser enviada agora pro lead.',
  input_schema: { type: 'object', properties: { mensagem: { type: 'string', description: 'Texto pronto pra mandar por WhatsApp - direto, sem markdown/asterisco' } }, required: ['mensagem'] },
};

const TEXTO_TOM = {
  acolhedor: 'acolhedor e próximo',
  consultivo: 'consultivo e especialista, que passa segurança sem jargão',
  direto: 'direto e objetivo',
  descontraido: 'descontraído e leve, sem perder o profissionalismo',
};

// escreve a mensagem do passo a partir da instrucao do dono. "gerar" pode ser trocado nos testes.
export async function gerarMensagemDoPasso({ tenantId, cfg, passo, contato, consulta, anteriores, conversa }) {
  const f = fatosDaConsulta(consulta);
  const linhasConsulta = consulta ? `Consulta/reunião marcada: ${f.data} às ${f.hora}${f.profissional ? ` com ${f.profissional}` : ''}.` : 'A data exata do agendamento não está registrada: NUNCA cite dia ou hora.';
  const texto =
    `Você é ${cfg.nome}, do setor de Follow Up Pós-Agendamento. Está mandando UMA mensagem automática por WhatsApp para um lead que JÁ AGENDOU, para mantê-lo interessado e preparado até o grande dia.\n` +
    `Tom de voz: ${TEXTO_TOM[cfg.tom] || TEXTO_TOM.acolhedor}.\n` +
    (cfg.instrucoes.trim() ? `\nInstruções gerais do dono (valem sempre):\n${cfg.instrucoes.trim()}\n` : '') +
    `\nEste é o contato "${passo.rotulo || 'do dia'}" da cadência. O que fazer neste contato:\n${passo.instrucao}\n` +
    `\nNome do lead: ${primeiroNome(contato.nome) || 'não informado'}\n${linhasConsulta}\n` +
    (anteriores.length ? `\nMensagens que VOCÊ já mandou nesta cadência (não repita abertura, argumento nem pergunta):\n${anteriores.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n` : '') +
    (conversa ? `\nÚltimas mensagens da conversa:\n${conversa}\n` : '') +
    `\nRegras fixas: 1 mensagem curta e natural (1 a 3 frases), pronta para envio, só o texto final; sem markdown nem asterisco; no máximo 1 emoji leve; use só fatos que estão acima ou nas instruções - nunca invente horário, vaga, preço, promoção, prazo ou resultado; sem diagnóstico e sem prometer resultado; se o lead pediu para parar, não insista.`;
  const resp = await anthropic.messages.create({
    model: MODEL, max_tokens: 500,
    tools: [TOOL_MENSAGEM], tool_choice: { type: 'tool', name: 'entregar_mensagem' },
    messages: [{ role: 'user', content: texto }],
    _uso: { tenantId, modulo: 'tribo-pos-agendamento' },
  });
  const uso = resp.content.find((b) => b.type === 'tool_use');
  const mensagem = String(uso?.input?.mensagem || '').trim();
  if (!mensagem) throw new Error('a IA nao conseguiu gerar a mensagem do passo');
  return mensagem;
}

function formatarConversa(msgs) {
  return (msgs || []).map((m) => `${m.direcao === 'entrada' ? 'Lead' : 'Nós'}: ${String(m.texto || '').slice(0, 220)}`).join('\n');
}

// ---------- uma rodada pra um cliente ----------
async function processarContato(tenantId, cfg, janela, passos, c, agora, opcoes) {
  const ciclo = new Date(c.etapa_em || c.criado_em);
  const consultaInicio = c.consulta_inicio ? new Date(c.consulta_inicio) : null;
  if (consultaInicio && consultaInicio <= agora) return null; // a hora da consulta ja passou: a cadencia acabou

  // conversa ao vivo / lead ja respondeu
  if (c.ultima_entrada_em) {
    const ultimaEntrada = new Date(c.ultima_entrada_em);
    if (agora - ultimaEntrada < CONVERSA_VIVA_MS) return null; // nao interrompe uma conversa em andamento (tenta de novo na proxima rodada)
    if (cfg.pararSeResponder && ultimaEntrada > ciclo) return null; // o dono pediu pra parar quando o lead responde
  }

  const { rows: feitos } = await pool.query('SELECT passo_id, enviado_em, status, texto FROM tribo_envios WHERE tenant_id = $1 AND contato_id = $2 AND ciclo = $3', [tenantId, c.id, ciclo]);
  const feitosIds = new Set(feitos.map((f) => f.passo_id));
  const ultimoEnvio = feitos.filter((f) => f.status === 'enviado').reduce((m, f) => (!m || new Date(f.enviado_em) > m ? new Date(f.enviado_em) : m), null);
  if (ultimoEnvio && agora - ultimoEnvio < ESPACO_MINIMO_MS) return null;

  // passos vencidos e ainda nao feitos, do mais antigo pro mais novo
  const vencidos = [];
  for (const p of passos) {
    if (feitosIds.has(p.id)) continue;
    const alvo = alvoDoPasso(p, { entrada: ciclo, consultaInicio }, janela);
    if (!alvo || alvo > agora) continue;
    vencidos.push({ passo: p, alvo });
  }
  vencidos.sort((a, b) => a.alvo - b.alvo);
  // muito atrasado (servidor parado, fora do horario por dias...): descarta registrando, nunca manda mensagem velha
  for (const v of vencidos.filter((x) => agora - x.alvo > ATRASO_MAXIMO_MS)) {
    await pool.query(`INSERT INTO tribo_envios (tenant_id, agente, passo_id, contato_id, ciclo, status, detalhe) VALUES ($1, 'pos_agendamento', $2, $3, $4, 'descartado', 'atrasado demais') ON CONFLICT DO NOTHING`, [tenantId, v.passo.id, c.id, ciclo]);
  }
  // se mais de um venceu junto, manda so o MAIS RECENTE e descarta os anteriores (o lead nao recebe 3 mensagens de uma vez)
  const validos = vencidos.filter((x) => agora - x.alvo <= ATRASO_MAXIMO_MS);
  if (!validos.length) return null;
  const escolhido = validos[validos.length - 1];
  for (const v of validos.slice(0, -1)) {
    await pool.query(`INSERT INTO tribo_envios (tenant_id, agente, passo_id, contato_id, ciclo, status, detalhe) VALUES ($1, 'pos_agendamento', $2, $3, $4, 'descartado', 'substituido por um passo mais novo') ON CONFLICT DO NOTHING`, [tenantId, v.passo.id, c.id, ciclo]);
  }
  const passo = escolhido.passo;

  // reserva ANTES de gerar/enviar: se duas rodadas se cruzarem, so uma ganha (o UNIQUE barra a outra)
  const { rows: reserva } = await pool.query(
    `INSERT INTO tribo_envios (tenant_id, agente, passo_id, contato_id, ciclo, status) VALUES ($1, 'pos_agendamento', $2, $3, $4, 'reservado') ON CONFLICT DO NOTHING RETURNING id`,
    [tenantId, passo.id, c.id, ciclo],
  );
  if (!reserva.length) return null;
  const reservaId = reserva[0].id;
  const liberar = () => pool.query(`DELETE FROM tribo_envios WHERE id = $1 AND status = 'reservado'`, [reservaId]).catch(() => {}).then(() => null); // devolve a vaga: tenta de novo na proxima rodada

  try {
    const consulta = consultaInicio ? { inicio: consultaInicio, medico: c.consulta_medico } : null;
    let texto;
    if (passo.modo === 'fixo') {
      // texto fixo que cita {data}/{hora}/{profissional} sem esses dados registrados sairia quebrado ("consulta com  as "): nao manda
      const f = fatosDaConsulta(consulta);
      const faltando = ['data', 'hora', 'profissional'].filter((k) => new RegExp(`\\{${k}\\}`, 'i').test(passo.textoFixo) && !f[k]);
      if (faltando.length) {
        await pool.query(`UPDATE tribo_envios SET status = 'descartado', detalhe = $2 WHERE id = $1`, [reservaId, `texto fixo usa {${faltando.join('}, {')}} mas a consulta nao tem esse dado registrado`]);
        return null;
      }
      texto = preencherVariaveis(passo.textoFixo, { contato: c, consulta }).trim();
    } else {
      const anteriores = feitos.filter((f) => f.status === 'enviado' && f.texto).map((f) => f.texto);
      const conversa = formatarConversa(await crm.ultimasMensagensRecentes(tenantId, c.numero, c.instancia, 10).catch(() => []));
      texto = (await (opcoes.gerar || gerarMensagemDoPasso)({ tenantId, cfg, passo, contato: c, consulta, anteriores, conversa })).trim();
    }
    if (!texto) throw new Error('mensagem vazia');

    await esperarVez(c.instancia); // ritmo seguro entre envios do mesmo numero
    // o horario pode ter fechado, ou o lead pode ter respondido/pausado enquanto esperava a vez
    if (!dentroDaJanela(janela, (opcoes.relogio || (() => new Date()))())) return liberar();
    const { rows: [fresco] } = await pool.query(`SELECT (auto_pausado OR oculto OR etapa <> 'agendado') AS bloqueado FROM crm_contatos WHERE id = $1 AND tenant_id = $2`, [c.id, tenantId]);
    if (!fresco || fresco.bloqueado) return liberar();

    const resposta = await evolutionApi.enviarMensagemTextoPor(c.instancia, c.numero, texto);
    await crm.registrarMensagem(tenantId, {
      numero: c.numero, instancia: c.instancia, direcao: 'saida', tipo: 'text', texto,
      autor: 'followup', agente: 'anne', waId: resposta?.key?.id || null, manterEtapa: true,
    });
    await pool.query(`UPDATE tribo_envios SET status = 'enviado', texto = $2, enviado_em = now() WHERE id = $1`, [reservaId, texto]);

    for (const anexo of await tribo.arquivosDoPasso(tenantId, passo.id)) {
      try {
        await (opcoes.enviarArquivo || autoAtendimento.enviarArquivoParaContato)(c.instancia, c.numero, anexo);
        await crm.registrarAnexoEnviado(tenantId, { numero: c.numero, instancia: c.instancia, nome: anexo.nome_arquivo, mediaType: anexo.media_type }).catch(() => {});
      } catch (err) {
        console.error(`[tribo] erro mandando anexo do passo ${passo.id} (tenant ${tenantId}):`, err.message);
      }
    }
    return { contatoId: c.id, passoId: passo.id };
  } catch (err) {
    if (evolutionApi.ehNumeroSemWhatsapp?.(err)) {
      await pool.query(`UPDATE tribo_envios SET status = 'falhou', detalhe = 'numero sem WhatsApp' WHERE id = $1`, [reservaId]).catch(() => {});
      await crm.marcarSemWhatsapp(tenantId, c.numero, c.instancia).catch(() => {});
      return null;
    }
    await liberar(); // erro passageiro: tenta de novo na proxima rodada
    throw err;
  }
}

export async function rodarPosAgendamento(agora = new Date(), opcoes = {}) {
  if (!pool) return { enviados: 0 };
  await tabelasProntas;
  const resumo = { enviados: 0, tenants: 0 };
  for (const tenantId of await tribo.tenantsComAgenteLigado('pos_agendamento')) {
    try {
      const cfg = await tribo.configDoAgente(tenantId, 'pos_agendamento');
      const janela = janelaDoAgente(cfg);
      if (!dentroDaJanela(janela, agora)) continue;
      const passos = await tribo.passosAtivos(tenantId, 'pos_agendamento');
      if (!passos.length) continue;
      resumo.tenants++;
      const { rows: contatos } = await pool.query(
        `SELECT c.id, c.numero, c.instancia, c.nome, c.criado_em, c.ultima_entrada_em,
                (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = 'agendado') AS etapa_em,
                l.inicio AS consulta_inicio, l.medico AS consulta_medico
           FROM crm_contatos c
           LEFT JOIN LATERAL (SELECT inicio, medico FROM lc_consultas x WHERE x.tenant_id = c.tenant_id AND x.numero = c.numero AND x.instancia = c.instancia AND x.status = 'ativa' ORDER BY x.id DESC LIMIT 1) l ON true
          WHERE c.tenant_id = $1 AND c.etapa = 'agendado' AND c.oculto = false AND c.auto_pausado = false AND c.instancia NOT LIKE 'ig:%'
            AND NOT (c.importado_em IS NOT NULL AND COALESCE(c.ultima_entrada_em, 'epoch'::timestamptz) <= c.importado_em)
          ORDER BY c.id LIMIT 200`,
        [tenantId],
      ).catch(async () => (await pool.query( // banco sem a tabela de consultas ainda: segue sem data da consulta
        `SELECT c.id, c.numero, c.instancia, c.nome, c.criado_em, c.ultima_entrada_em,
                (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = 'agendado') AS etapa_em, NULL::timestamptz AS consulta_inicio, NULL::text AS consulta_medico
           FROM crm_contatos c WHERE c.tenant_id = $1 AND c.etapa = 'agendado' AND c.oculto = false AND c.auto_pausado = false AND c.instancia NOT LIKE 'ig:%' ORDER BY c.id LIMIT 200`, [tenantId])));
      for (const c of contatos) {
        if (!dentroDaJanela(janela, (opcoes.relogio || (() => new Date()))())) break;
        try {
          const feito = await processarContato(tenantId, cfg, janela, passos, c, agora, opcoes);
          if (feito) resumo.enviados++;
        } catch (err) {
          if (ehErroDeCredito(err)) { registrarFalhaCredito().catch(() => {}); console.error('[tribo] creditos da IA acabaram - rodada do Pos-Agendamento interrompida.'); return resumo; }
          console.error(`[tribo] erro no Pos-Agendamento (tenant ${tenantId}, contato ${c.id}):`, err.message);
        }
      }
    } catch (err) {
      console.error(`[tribo] erro no tenant ${tenantId}:`, err.message);
    }
  }
  return resumo;
}

// ---------- mover o card sozinho pelo Clinicorp (compareceu / nao compareceu) ----------
// So age em quem esta em "Agendado" ha mais de 1h e cuja consulta (a mais recente que JA passou) tem status claro no Clinicorp.
// "Cancelado" e status incerto nao mexem no card (a atendente decide). Comprou / Nao comprou entram com o agente Nao Fechou (precisa do orcamento).
export async function sincronizarComClinicorp(tenantId, agora = new Date(), opcoes = {}) {
  const cfg = await tribo.configDoAgente(tenantId, 'pos_agendamento');
  if (!cfg.ativo || !cfg.clinicorpAuto) return { movidos: 0, ligado: false };
  const config = await autoAtendimento.obterConfig(tenantId);
  if (!config.agendarClinicorp) return { movidos: 0, ligado: false };
  const { rows: contatos } = await pool.query(
    `SELECT c.id, c.numero, (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = 'agendado') AS etapa_em
       FROM crm_contatos c
      WHERE c.tenant_id = $1 AND c.etapa = 'agendado' AND c.oculto = false AND c.instancia NOT LIKE 'ig:%'
        AND COALESCE((SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = 'agendado'), c.criado_em) < $2
      ORDER BY c.id LIMIT 40`,
    [tenantId, new Date(agora.getTime() - H)],
  );
  const buscar = opcoes.buscar || autoAtendimento.buscarUltimoAgendamentoPassado;
  let movidos = 0;
  for (const c of contatos) {
    // consulta futura ainda ativa: o lead continua aguardando
    const { rows: futura } = await pool.query(`SELECT 1 FROM lc_consultas WHERE tenant_id = $1 AND numero = $2 AND status = 'ativa' AND inicio > $3 LIMIT 1`, [tenantId, c.numero, agora]).catch(() => ({ rows: [] }));
    if (futura.length) continue;
    const fatos = await buscar(tenantId, c.numero, config).catch(() => null);
    if (!fatos?.encontrado) continue;
    // a consulta precisa ser DESTE agendamento (nao uma antiga de meses atras)
    const diaEntrada = dataLocal(new Date(c.etapa_em || agora));
    if (!fatos.data || fatos.data < somaDias(diaEntrada, -1)) continue;
    const destino = fatos.status === 'compareceu' ? 'compareceu' : fatos.status === 'faltou' ? 'nao_compareceu' : null;
    if (!destino) continue;
    await crm.moverEtapa(tenantId, c.id, destino);
    movidos++;
  }
  return { movidos, ligado: true };
}

export async function rodarSincronizacaoClinicorp() {
  for (const tenantId of await tribo.tenantsComAgenteLigado('pos_agendamento')) {
    try {
      const r = await sincronizarComClinicorp(tenantId);
      if (r.movidos) console.log(`[tribo] Clinicorp moveu ${r.movidos} card(s) (tenant ${tenantId})`);
    } catch (err) {
      if (!/limite de consultas|adiada|n[aã]o configurad|credenciais/i.test(err.message)) console.error(`[tribo] erro na sincronizacao com o Clinicorp (tenant ${tenantId}):`, err.message);
    }
  }
}

// roda a cada 10 min (o passo vence por horario, nao precisa de mais fino); a sincronizacao com o Clinicorp a cada 30 min
let rodando = false;
let rodadas = 0;
export function iniciarSchedulerTribo() {
  const tick = async () => {
    if (rodando) return;
    rodando = true;
    try {
      await rodarPosAgendamento();
      rodadas += 1;
      if (rodadas % 3 === 1) await rodarSincronizacaoClinicorp();
    } catch (err) {
      console.error('[tribo] erro no agendador:', err.message);
    } finally {
      rodando = false;
    }
  };
  setInterval(tick, 10 * 60 * 1000).unref();
  setTimeout(tick, 90 * 1000).unref(); // primeira rodada logo depois do boot
}
