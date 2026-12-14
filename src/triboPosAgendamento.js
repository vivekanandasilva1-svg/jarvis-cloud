// Motores dos agentes de FOLLOW UP da Tribo (mesma cadencia por passos, regras de seguranca iguais):
//  - agente 2, FOLLOW UP PÓS-AGENDAMENTO: cuida de quem esta em "Agendado" ate o grande dia e (opcional) move o card pelo Clinicorp
//    quando a consulta passa (Compareceu / Nao compareceu);
//  - agente 3, PÓS-VENDA: cuida de quem esta em "Comprou" (agradecimento, informacao util, acompanhamento, pedido de indicacao com o link do
//    formulario de Indicacoes, novos servicos) - passos podem valer so para um produto/servico fechado e/ou so se o lead ja respondeu;
//  - agente 4, FOLLOW UP NÃO FECHOU: cuida de quem esta em "Não comprou" (como foi a experiencia, motivo, objecao, oferta programada...),
//    decide Comprou / Nao comprou pelo orcamento do Clinicorp (opcional) e leva ao LEAD FRIO quem nao responde ate o fim da cadencia.
//
// Regras de seguranca (todas no codigo, nao so no prompt):
// - so manda DENTRO do horario do agente; sem horario proprio vale 08:00-20:00 (nunca de madrugada);
// - um passo so sai UMA vez por lead e por "ciclo" (entrada na etapa); remarcou/voltou = ciclo novo;
// - no maximo 1 passo por lead por rodada e pelo menos 2h entre dois passos; passo atrasado mais de 24h e descartado (nunca manda velho);
// - conversa pausada, card oculto, lead que escreveu ha menos de 3h (conversa ao vivo) ou ja respondeu (se "parar ao responder"): nao manda;
// - o Nao Fechou nunca passa do TETO DE DESCONTO que o dono definiu (checado no texto que a IA escreveu);
// - ritmo seguro entre envios (esperarVez) e para a rodada se os creditos da IA acabarem.
import { pool } from './db.js';
import { anthropic } from './anthropicClient.js';
import * as evolutionApi from './evolutionApi.js';
import * as crm from './crm.js';
import * as clinicorp from './clinicorp.js';
import * as indicacoes from './indicacoes.js';
import * as tribo from './tribo.js';
import * as autoAtendimento from './autoAtendimento.js';
import { esperarVez } from './ritmoEnvio.js';
import { ehErroDeCredito, registrarFalhaCredito } from './alertaCreditos.js';

const MODEL = 'claude-sonnet-5';
const H = 60 * 60 * 1000;
const DIA = 24 * H;
const FUSO = 'America/Maceio'; // UTC-3 fixo (sem horario de verao)
const ESPACO_MINIMO_MS = 2 * H;
const ATRASO_MAXIMO_MS = 24 * H;
const CONVERSA_VIVA_MS = 3 * H;
const JANELA_PADRAO = { horaInicio: '08:00', horaFim: '20:00', diasSemana: [0, 1, 2, 3, 4, 5, 6] };

// o que cada agente de cadencia cuida
const AGENTES_CADENCIA = {
  pos_agendamento: { id: 'pos_agendamento', etapa: 'agendado', usaConsulta: true },
  nao_fechou: { id: 'nao_fechou', etapa: 'nao_comprou', usaConsulta: false },
  pos_venda: { id: 'pos_venda', etapa: 'comprou', usaConsulta: false },
};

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

function preencherVariaveis(texto, { contato, consulta, linkIndicacao = '' }) {
  const f = fatosDaConsulta(consulta);
  return String(texto)
    .replace(/\{link_indicacao\}/gi, linkIndicacao)
    .replace(/\{nome\}/gi, nomeBonito(primeiroNome(contato.nome)))
    .replace(/\{data\}/gi, f.data || '')
    .replace(/\{hora\}/gi, f.hora || '')
    .replace(/\{profissional\}/gi, f.profissional || '');
}

// teto de desconto: acha "20% de desconto", "desconto de 20%", "20% off" no texto e compara com o limite do dono (null = nenhum desconto permitido)
export function violaTetoDeDesconto(texto, teto) {
  const permitido = teto == null ? 0 : Number(teto);
  const re = /(\d+(?:[.,]\d+)?)\s*%\s*(?:de\s+)?(?:desconto|off|abatimento)|(?:desconto|abatimento)\s+(?:de\s+|ate\s+|até\s+|em\s+)?(?:ate\s+|até\s+)?(\d+(?:[.,]\d+)?)\s*%/gi;
  let m;
  while ((m = re.exec(String(texto || '')))) {
    const pct = Number(String(m[1] ?? m[2]).replace(',', '.'));
    if (pct > permitido) return pct;
  }
  return null;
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

function contextoDoAgente(agenteId, cfg, consulta, linkIndicacao = '') {
  const f = fatosDaConsulta(consulta);
  if (agenteId === 'nao_fechou') {
    const oferta = cfg.ofertaTexto.trim()
      ? `Oferta programada pelo dono (a ÚNICA que você pode apresentar, e só no contato de oferta): ${cfg.ofertaTexto.trim()}\nTeto de desconto: ${cfg.descontoMax == null ? 'NENHUM - você não pode prometer nem sugerir desconto' : `${cfg.descontoMax}% (nunca cite desconto maior que esse)`}.`
      : 'O dono NÃO programou nenhuma oferta: não ofereça desconto, brinde, condição especial nem prazo.';
    return {
      abertura: `Você é ${cfg.nome}, do setor de Follow Up Não Fechou. Está mandando UMA mensagem automática por WhatsApp para um lead que fez a consulta/reunião e AINDA NÃO FECHOU, para entender com educação como foi, descobrir o motivo (preço, medo, distância, insegurança, tempo), quebrar objeções e, no momento certo, apresentar a oferta programada. Nunca pressione nem culpe.`,
      fatos: `${oferta}`,
    };
  }
  if (agenteId === 'pos_venda') {
    return {
      abertura: `Você é ${cfg.nome}, do setor de Pós-Venda. Está mandando UMA mensagem automática por WhatsApp para um cliente que JÁ FECHOU, para cuidar dele depois da compra: agradecer, orientar, acompanhar, no momento certo pedir indicação e apresentar novos serviços. Nunca pareça empurrar venda.`,
      fatos: linkIndicacao ? `Link do formulário de indicação (use SOMENTE no contato de pedido de indicação): ${linkIndicacao}` : 'Não há link de indicação cadastrado: não cite link.',
    };
  }
  return {
    abertura: `Você é ${cfg.nome}, do setor de Follow Up Pós-Agendamento. Está mandando UMA mensagem automática por WhatsApp para um lead que JÁ AGENDOU, para mantê-lo interessado e preparado até o grande dia.`,
    fatos: consulta ? `Consulta/reunião marcada: ${f.data} às ${f.hora}${f.profissional ? ` com ${f.profissional}` : ''}.` : 'A data exata do agendamento não está registrada: NUNCA cite dia ou hora.',
  };
}

// escreve a mensagem do passo a partir da instrucao do dono. "gerar" pode ser trocado nos testes.
export async function gerarMensagemDoPasso({ tenantId, agenteId = 'pos_agendamento', cfg, passo, contato, consulta, anteriores, conversa, aviso = '', linkIndicacao = '' }) {
  const ctx = contextoDoAgente(agenteId, cfg, consulta, linkIndicacao);
  const texto =
    `${ctx.abertura}\nTom de voz: ${TEXTO_TOM[cfg.tom] || TEXTO_TOM.acolhedor}.\n` +
    (cfg.instrucoes.trim() ? `\nInstruções gerais do dono (valem sempre):\n${cfg.instrucoes.trim()}\n` : '') +
    `\nEste é o contato "${passo.rotulo || 'do dia'}" da cadência. O que fazer neste contato:\n${passo.instrucao}\n` +
    `\nNome do lead: ${primeiroNome(contato.nome) || 'não informado'}\n${ctx.fatos}\n` +
    (anteriores.length ? `\nMensagens que VOCÊ já mandou nesta cadência (não repita abertura, argumento nem pergunta):\n${anteriores.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n` : '') +
    (conversa ? `\nÚltimas mensagens da conversa:\n${conversa}\n` : '') +
    (aviso ? `\nATENÇÃO (a versão anterior foi recusada): ${aviso}\n` : '') +
    `\nRegras fixas: 1 mensagem curta e natural (1 a 3 frases), pronta para envio, só o texto final; sem markdown nem asterisco; no máximo 1 emoji leve; use só fatos que estão acima ou nas instruções - nunca invente horário, vaga, preço, promoção, prazo ou resultado; sem diagnóstico e sem prometer resultado; se o lead pediu para parar, não insista.`;
  const resp = await anthropic.messages.create({
    model: MODEL, max_tokens: 500,
    tools: [TOOL_MENSAGEM], tool_choice: { type: 'tool', name: 'entregar_mensagem' },
    messages: [{ role: 'user', content: texto }],
    _uso: { tenantId, modulo: `tribo-${agenteId}` },
  });
  const uso = resp.content.find((b) => b.type === 'tool_use');
  const mensagem = String(uso?.input?.mensagem || '').trim();
  if (!mensagem) throw new Error('a IA nao conseguiu gerar a mensagem do passo');
  return mensagem;
}

// link do formulario publico de indicacao do cliente (aba Indicacoes)
async function linkDeIndicacao(tenantId) {
  try { const c = await indicacoes.obterConfig(tenantId); return c?.token ? `https://lumia-marketing.com/indicacao/${c.token}` : ''; } catch { return ''; }
}

// o passo vale pra esse lead? produto vazio = todos; senao alguma palavra-chave (separada por virgula) precisa aparecer numa etiqueta do card
// (o Clinicorp poe "Fechou: <procedimento>" sozinho ao decidir Comprou; a equipe tambem pode etiquetar na mao)
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function passoServeAoLead(passo, etiquetas) {
  const palavras = semAcento(passo.produto).split(',').map((x) => x.trim()).filter(Boolean);
  if (!palavras.length) return true;
  const tags = (etiquetas || []).map(semAcento);
  return palavras.some((w) => tags.some((tag) => tag.includes(w)));
}

function formatarConversa(msgs) {
  return (msgs || []).map((m) => `${m.direcao === 'entrada' ? 'Lead' : 'Nós'}: ${String(m.texto || '').slice(0, 220)}`).join('\n');
}

// ---------- uma rodada pra um lead ----------
async function processarContato(tenantId, ag, cfg, janela, passos, c, agora, opcoes) {
  const ciclo = new Date(c.etapa_em || c.criado_em);
  const consultaInicio = ag.usaConsulta && c.consulta_inicio ? new Date(c.consulta_inicio) : null;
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
  const respondeu = !!c.ultima_entrada_em && new Date(c.ultima_entrada_em) > ciclo;
  const vencidos = [];
  for (const p of passos) {
    if (feitosIds.has(p.id)) continue;
    if (!passoServeAoLead(p, c.etiquetas)) continue; // passo de outro produto/servico
    const alvo = alvoDoPasso(p, { entrada: ciclo, consultaInicio }, janela);
    if (!alvo || alvo > agora) continue;
    // "so se o lead ja respondeu": espera a resposta; se o prazo de 24h passar sem ela, o passo e descartado (nunca pede indicacao de quem nao falou)
    if (p.condicao === 'respondeu' && !respondeu && agora - alvo <= ATRASO_MAXIMO_MS) continue;
    vencidos.push({ passo: p, alvo });
  }
  vencidos.sort((a, b) => a.alvo - b.alvo);
  const descartar = (passoId, detalhe) => pool.query(
    `INSERT INTO tribo_envios (tenant_id, agente, passo_id, contato_id, ciclo, status, detalhe) VALUES ($1, $2, $3, $4, $5, 'descartado', $6) ON CONFLICT DO NOTHING`,
    [tenantId, ag.id, passoId, c.id, ciclo, detalhe],
  );
  // muito atrasado (servidor parado, fora do horario por dias...): descarta registrando, nunca manda mensagem velha
  for (const v of vencidos.filter((x) => agora - x.alvo > ATRASO_MAXIMO_MS)) await descartar(v.passo.id, 'atrasado demais');
  // se mais de um venceu junto, manda so o MAIS RECENTE e descarta os anteriores (o lead nao recebe 3 mensagens de uma vez)
  const validos = vencidos.filter((x) => agora - x.alvo <= ATRASO_MAXIMO_MS);
  if (!validos.length) return null;
  const escolhido = validos[validos.length - 1];
  for (const v of validos.slice(0, -1)) await descartar(v.passo.id, 'substituido por um passo mais novo');
  const passo = escolhido.passo;

  // reserva ANTES de gerar/enviar: se duas rodadas se cruzarem, so uma ganha (o UNIQUE barra a outra)
  const { rows: reserva } = await pool.query(
    `INSERT INTO tribo_envios (tenant_id, agente, passo_id, contato_id, ciclo, status) VALUES ($1, $2, $3, $4, $5, 'reservado') ON CONFLICT DO NOTHING RETURNING id`,
    [tenantId, ag.id, passo.id, c.id, ciclo],
  );
  if (!reserva.length) return null;
  const reservaId = reserva[0].id;
  const liberar = () => pool.query(`DELETE FROM tribo_envios WHERE id = $1 AND status = 'reservado'`, [reservaId]).catch(() => {}).then(() => null); // devolve a vaga: tenta de novo na proxima rodada
  const descartarReserva = (detalhe) => pool.query(`UPDATE tribo_envios SET status = 'descartado', detalhe = $2 WHERE id = $1`, [reservaId, detalhe]).catch(() => {}).then(() => null);

  try {
    const consulta = consultaInicio ? { inicio: consultaInicio, medico: c.consulta_medico } : null;
    let texto;
    if (passo.modo === 'fixo') {
      // texto fixo que cita {data}/{hora}/{profissional} sem esses dados registrados sairia quebrado ("consulta com  as "): nao manda
      const f = fatosDaConsulta(consulta);
      const faltando = ['data', 'hora', 'profissional'].filter((k) => new RegExp(`\\{${k}\\}`, 'i').test(passo.textoFixo) && !f[k]);
      if (faltando.length) return await descartarReserva(`texto fixo usa {${faltando.join('}, {')}} mas a consulta nao tem esse dado registrado`);
      texto = preencherVariaveis(passo.textoFixo, { contato: c, consulta, linkIndicacao: /\{link_indicacao\}/i.test(passo.textoFixo) ? await linkDeIndicacao(tenantId) : '' }).trim();
      if (/\{link_indicacao\}/i.test(passo.textoFixo) && !/https?:\/\//.test(texto)) return await descartarReserva('texto fixo usa {link_indicacao} mas o cliente nao tem link de indicacao');
    } else {
      const anteriores = feitos.filter((f) => f.status === 'enviado' && f.texto).map((f) => f.texto);
      const conversa = formatarConversa(await crm.ultimasMensagensRecentes(tenantId, c.numero, c.instancia, 10).catch(() => []));
      const gerar = opcoes.gerar || gerarMensagemDoPasso;
      const base = { tenantId, agenteId: ag.id, cfg, passo, contato: c, consulta, anteriores, conversa, linkIndicacao: ag.id === 'pos_venda' ? await linkDeIndicacao(tenantId) : '' };
      texto = (await gerar(base)).trim();
      // Nao Fechou: a IA nunca passa do teto de desconto - uma segunda chance com aviso, e se insistir o passo e descartado (nada sai)
      if (ag.id === 'nao_fechou') {
        let pct = violaTetoDeDesconto(texto, cfg.descontoMax);
        if (pct != null) {
          texto = (await gerar({ ...base, aviso: `a versão anterior citou ${pct}% de desconto, mas o teto é ${cfg.descontoMax == null ? 'ZERO (nenhum desconto)' : `${cfg.descontoMax}%`}. Reescreva sem passar disso.` })).trim();
          pct = violaTetoDeDesconto(texto, cfg.descontoMax);
          if (pct != null) return await descartarReserva(`a IA citou ${pct}% de desconto, acima do teto`);
        }
      }
    }
    if (!texto) throw new Error('mensagem vazia');

    await esperarVez(c.instancia); // ritmo seguro entre envios do mesmo numero
    // o horario pode ter fechado, ou o lead pode ter respondido/pausado enquanto esperava a vez
    if (!dentroDaJanela(janela, (opcoes.relogio || (() => new Date()))())) return liberar();
    const { rows: [fresco] } = await pool.query(`SELECT (auto_pausado OR oculto OR etapa <> $3) AS bloqueado FROM crm_contatos WHERE id = $1 AND tenant_id = $2`, [c.id, tenantId, ag.etapa]);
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

// Lead Frio: acabou a cadencia (todos os passos feitos ou descartados), pelo menos um foi ENVIADO, o lead nao respondeu e ja passaram
// "dias ate virar Lead Frio" desde o ultimo envio. Quem nunca recebeu nada (agente ligado depois, passos todos descartados) NAO e movido:
// quem decide e a equipe.
async function levarAoLeadFrio(tenantId, cfg, passos, agora) {
  const { rows } = await pool.query(
    `SELECT c.id, c.ultima_entrada_em, (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = 'nao_comprou') AS etapa_em, c.criado_em
       FROM crm_contatos c WHERE c.tenant_id = $1 AND c.etapa = 'nao_comprou' AND c.oculto = false AND c.auto_pausado = false ORDER BY c.id LIMIT 200`, [tenantId]);
  let movidos = 0;
  for (const c of rows) {
    const ciclo = new Date(c.etapa_em || c.criado_em);
    const { rows: feitos } = await pool.query('SELECT passo_id, status, enviado_em FROM tribo_envios WHERE tenant_id = $1 AND contato_id = $2 AND ciclo = $3', [tenantId, c.id, ciclo]);
    const feitosIds = new Set(feitos.map((f) => f.passo_id));
    if (!passos.every((p) => feitosIds.has(p.id))) continue; // ainda tem passo por vir
    const enviados = feitos.filter((f) => f.status === 'enviado');
    if (!enviados.length) continue;
    const ultimo = enviados.reduce((m, f) => (new Date(f.enviado_em) > m ? new Date(f.enviado_em) : m), new Date(0));
    if (agora - ultimo < cfg.diasLeadFrio * DIA) continue;
    if (c.ultima_entrada_em && new Date(c.ultima_entrada_em) > ultimo) continue; // respondeu depois do ultimo contato: a conversa segue com o atendimento
    await crm.moverEtapa(tenantId, c.id, 'perdido');
    movidos++;
  }
  return movidos;
}

// ---------- rodada de um agente de cadencia ----------
async function rodarCadencia(agenteId, agora = new Date(), opcoes = {}) {
  const ag = AGENTES_CADENCIA[agenteId];
  if (!pool) return { enviados: 0 };
  await tabelasProntas;
  const resumo = { enviados: 0, tenants: 0, leadFrio: 0 };
  for (const tenantId of await tribo.tenantsComAgenteLigado(agenteId)) {
    try {
      const cfg = await tribo.configDoAgente(tenantId, agenteId);
      const janela = janelaDoAgente(cfg);
      if (!dentroDaJanela(janela, agora)) continue;
      const passos = await tribo.passosAtivos(tenantId, agenteId);
      if (!passos.length) continue;
      resumo.tenants++;
      const base = `SELECT c.id, c.numero, c.instancia, c.nome, c.criado_em, c.ultima_entrada_em, c.etiquetas,
                (SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = $2) AS etapa_em`;
      const filtro = `c.tenant_id = $1 AND c.etapa = $2 AND c.oculto = false AND c.auto_pausado = false AND c.instancia NOT LIKE 'ig:%'
            AND NOT (c.importado_em IS NOT NULL AND COALESCE(c.ultima_entrada_em, 'epoch'::timestamptz) <= c.importado_em)`;
      let contatos;
      if (ag.usaConsulta) {
        contatos = (await pool.query(
          `${base}, l.inicio AS consulta_inicio, l.medico AS consulta_medico
             FROM crm_contatos c
             LEFT JOIN LATERAL (SELECT inicio, medico FROM lc_consultas x WHERE x.tenant_id = c.tenant_id AND x.numero = c.numero AND x.instancia = c.instancia AND x.status = 'ativa' ORDER BY x.id DESC LIMIT 1) l ON true
            WHERE ${filtro} ORDER BY c.id LIMIT 200`,
          [tenantId, ag.etapa],
        ).catch(async () => pool.query( // banco sem a tabela de consultas ainda: segue sem data da consulta
          `${base}, NULL::timestamptz AS consulta_inicio, NULL::text AS consulta_medico FROM crm_contatos c WHERE ${filtro} ORDER BY c.id LIMIT 200`, [tenantId, ag.etapa]))).rows;
      } else {
        contatos = (await pool.query(`${base} FROM crm_contatos c WHERE ${filtro} ORDER BY c.id LIMIT 200`, [tenantId, ag.etapa])).rows;
      }
      for (const c of contatos) {
        if (!dentroDaJanela(janela, (opcoes.relogio || (() => new Date()))())) break;
        try {
          const feito = await processarContato(tenantId, ag, cfg, janela, passos, c, agora, opcoes);
          if (feito) resumo.enviados++;
        } catch (err) {
          if (ehErroDeCredito(err)) { registrarFalhaCredito().catch(() => {}); console.error(`[tribo] creditos da IA acabaram - rodada do agente ${agenteId} interrompida.`); return resumo; }
          console.error(`[tribo] erro no agente ${agenteId} (tenant ${tenantId}, contato ${c.id}):`, err.message);
        }
      }
      if (agenteId === 'nao_fechou') resumo.leadFrio += await levarAoLeadFrio(tenantId, cfg, passos, agora);
    } catch (err) {
      console.error(`[tribo] erro no tenant ${tenantId} (${agenteId}):`, err.message);
    }
  }
  return resumo;
}

export const rodarPosAgendamento = (agora, opcoes) => rodarCadencia('pos_agendamento', agora, opcoes);
export const rodarNaoFechou = (agora, opcoes) => rodarCadencia('nao_fechou', agora, opcoes);
export const rodarPosVenda = (agora, opcoes) => rodarCadencia('pos_venda', agora, opcoes);

// ---------- mover o card sozinho pelo Clinicorp (compareceu / nao compareceu) ----------
// So age em quem esta em "Agendado" ha mais de 1h e cuja consulta (a mais recente que JA passou) tem status claro no Clinicorp.
// "Cancelado" e status incerto nao mexem no card (a atendente decide).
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

// ---------- decidir Comprou / Nao comprou pelo orcamento do Clinicorp ----------
// Quem esta em "Compareceu": orcamento APROVADO -> Comprou; REPROVADO, ou "dias para decidir" sem aprovar -> Nao comprou.
// Quem esta em "Nao comprou" e aprova o orcamento depois -> Comprou (a cadencia de recuperacao para sozinha).
export function chaveFone(n) {
  let d = String(n || '').replace(/\D/g, '').replace(/^55/, '');
  if (d.length === 11 && d[2] === '9') d = d.slice(0, 2) + d.slice(3); // ignora o 9 depois do DDD
  return d.length >= 8 ? d.slice(-10) : '';
}

export async function sincronizarOrcamentos(tenantId, agora = new Date(), opcoes = {}) {
  const cfg = await tribo.configDoAgente(tenantId, 'nao_fechou');
  if (!cfg.ativo || !cfg.clinicorpAuto) return { movidos: 0, ligado: false };
  const config = await autoAtendimento.obterConfig(tenantId);
  if (!config.agendarClinicorp && !opcoes.orcamentos) return { movidos: 0, ligado: false };
  const { rows: contatos } = await pool.query(
    `SELECT c.id, c.numero, c.etapa,
            COALESCE((SELECT max(e.em) FROM crm_etapa_eventos e WHERE e.contato_id = c.id AND e.etapa = c.etapa), c.criado_em) AS desde
       FROM crm_contatos c WHERE c.tenant_id = $1 AND c.etapa IN ('compareceu', 'nao_comprou') AND c.oculto = false AND c.instancia NOT LIKE 'ig:%' ORDER BY c.id LIMIT 80`, [tenantId]);
  if (!contatos.length) return { movidos: 0, ligado: true };

  let orcamentos;
  if (opcoes.orcamentos) orcamentos = opcoes.orcamentos;
  else {
    const consumo = await clinicorp.consumoClinicorp(tenantId).catch(() => null);
    if (consumo && consumo.restantes < 12) return { movidos: 0, ligado: true, adiado: true }; // limite por hora apertado: espera
    const de = new Date(agora.getTime() - 90 * DIA).toISOString().slice(0, 10);
    const ate = agora.toISOString().slice(0, 10);
    orcamentos = (await clinicorp.comoAutomatico(() => clinicorp.getEstimatesExecutionSummary(tenantId, { from: de, to: ate }))).orcamentos;
  }
  const porFone = new Map();
  for (const o of orcamentos) {
    const k = chaveFone(o.telefone);
    if (!k) continue;
    if (!porFone.has(k)) porFone.set(k, []);
    porFone.get(k).push(o);
  }

  let movidos = 0;
  for (const c of contatos) {
    const lista = porFone.get(chaveFone(c.numero)) || [];
    const desde = new Date(c.desde);
    const diaDesde = dataLocal(desde);
    // so vale orcamento feito perto/depois da consulta (nao um antigo de outro tratamento)
    const recentes = lista.filter((o) => o.data && String(o.data).slice(0, 10) >= somaDias(diaDesde, -7));
    const aprovado = recentes.some((o) => o.status === 'APPROVED');
    let destino = null;
    if (aprovado) destino = 'comprou';
    else if (c.etapa === 'compareceu') {
      const reprovado = recentes.some((o) => o.status === 'REJECTED' || o.status === 'REJECTED_OPPORTUNITY');
      if (reprovado || agora - desde >= cfg.diasDecisao * DIA) destino = 'nao_comprou';
    }
    if (!destino || destino === c.etapa) continue;
    await crm.moverEtapa(tenantId, c.id, destino);
    if (destino === 'comprou') {
      // etiqueta com o que foi fechado (ate 3 procedimentos): o Pos-Venda usa pra escolher os passos do produto certo
      const nomes = [...new Set(recentes.filter((o) => o.status === 'APPROVED').flatMap((o) => o.procedimentos || []))].slice(0, 3);
      for (const n of nomes) await crm.adicionarEtiqueta(tenantId, c.id, `Fechou: ${String(n).slice(0, 30)}`).catch(() => {});
    }
    movidos++;
  }
  return { movidos, ligado: true };
}

export async function rodarSincronizacaoClinicorp() {
  for (const tenantId of await tribo.tenantsComAgenteLigado('pos_agendamento')) {
    try {
      const r = await sincronizarComClinicorp(tenantId);
      if (r.movidos) console.log(`[tribo] Clinicorp moveu ${r.movidos} card(s) por comparecimento (tenant ${tenantId})`);
    } catch (err) {
      if (!/limite de consultas|adiada|n[aã]o configurad|credenciais/i.test(err.message)) console.error(`[tribo] erro na sincronizacao com o Clinicorp (tenant ${tenantId}):`, err.message);
    }
  }
  for (const tenantId of await tribo.tenantsComAgenteLigado('nao_fechou')) {
    try {
      const r = await sincronizarOrcamentos(tenantId);
      if (r.movidos) console.log(`[tribo] orcamentos do Clinicorp moveram ${r.movidos} card(s) (tenant ${tenantId})`);
    } catch (err) {
      if (!/limite de consultas|adiada|n[aã]o configurad|credenciais/i.test(err.message)) console.error(`[tribo] erro lendo orcamentos do Clinicorp (tenant ${tenantId}):`, err.message);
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
      await rodarNaoFechou();
      await rodarPosVenda();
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
