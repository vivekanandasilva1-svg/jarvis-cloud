// motor de auto-atendimento - COMPLETAMENTE isolado do "modo normal" da Lumia (cloudAgent.js):
// prompt proprio, historico proprio (por numero de contato), conjunto de ferramentas proprio e
// bem menor (agenda + envio de arquivo de referencia). Existe pra atender contatos que mandam
// mensagem pro numero de WhatsApp escolhido - nunca mistura com a conversa pessoal do dono nem
// com a sessao do app web.
import { anthropic } from './anthropicClient.js';
import { pool } from './db.js';
import * as agenda from './agenda.js';
import * as evolutionApi from './evolutionApi.js';
import * as arquivos from './autoAtendimentoArquivos.js';
import * as clinicorp from './clinicorp.js';
import * as crm from './crm.js';
import * as tribo from './tribo.js';
import * as followUp from './followUp.js';
import { blocoConversaAnterior, blocoConversaDesdeUltimaVez } from './conversaAnterior.js';
import { contatoEhFaltoso, blocoPosturaFaltoso, AVISO_AGENDAMENTO_FALTOSO } from './faltosos.js';
import { transcrever } from './whisper.js';
import { synthesizeSpeechKokoro } from './kokoro.js';
import { synthesizeSpeechLumia } from './vozLumia.js';
import * as lembretesConsulta from './lembretesConsulta.js';
import * as avisoLeads from './avisoLeads.js';
import { moedaPorExtenso } from './numeroPorExtenso.js';
import { creditoRestabelecido } from './alertaCreditos.js';
import { tabelasProntas as tenantsProntos } from './tenants.js';


async function garantirTabelas() {
  if (!pool) return;
  await tenantsProntos; // tenants precisa existir antes (REFERENCES tenants(id) abaixo)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auto_atendimento_config (
      tenant_id INT PRIMARY KEY REFERENCES tenants(id),
      ativo BOOLEAN NOT NULL DEFAULT false,
      instancia TEXT,
      prompt TEXT,
      atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  // colunas novas (cadencia de resposta em audio) - IF NOT EXISTS pra nao quebrar instalacoes
  // que ja tinham essa tabela antes dessa funcionalidade existir
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS frequencia_audio INT NOT NULL DEFAULT 0;`);
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS audio_se_receber_audio BOOLEAN NOT NULL DEFAULT false;`);
  // onde o agendamento feito pelo auto-atendimento deve ser criado - pode ligar os dois ao
  // mesmo tempo (cria nos dois lugares)
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS agendar_clinicorp BOOLEAN NOT NULL DEFAULT false;`);
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS agendar_agenda_interna BOOLEAN NOT NULL DEFAULT true;`);
  // liga/desliga se o agendamento no Clinicorp e criado de verdade (true, comportamento de
  // sempre) ou so um PRE-agendamento que uma atendente humana confirma depois por
  // ligacao/WhatsApp (false) - nao afeta a agenda interna, so o Clinicorp. Default true pra nao
  // mudar o comportamento de quem ja usa isso.
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS agendamento_direto_clinicorp BOOLEAN NOT NULL DEFAULT true;`);
  // espera minima (em segundos) entre receber a mensagem do lead e mandar a resposta - o
  // "digitando..."/"gravando audio..." do WhatsApp fica ligado o tempo todo (ver server.js), pra
  // parecer uma pessoa de verdade escrevendo, nao uma IA respondendo instantaneo. 0 = manda assim
  // que a resposta ficar pronta (comportamento de sempre, sem espera artificial).
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS resposta_espera_segundos INT NOT NULL DEFAULT 0;`);
  // horario de funcionamento (HH:MM, fuso Maceio) - fora dele a IA nao responde (a mensagem
  // fica guardada no historico e no CRM). NULL nos dois = sem limite, 24h (comportamento de
  // sempre, nao muda nada pra quem ja usava).
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS hora_inicio TEXT;`);
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS hora_fim TEXT;`);
  // depois de um lead ficar esse tanto de horas SEM RESPONDER (updated_at da sessao dele
  // parado), o sweep resetarSessoesInativas() (chamado periodicamente no boot do server.js)
  // apaga a sessao - a proxima mensagem dele comeca do zero, como se fosse a primeira vez.
  // NULL = nunca reinicia sozinho (comportamento de sempre, nao quebra quem ja usava).
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS reiniciar_apos_horas INT;`);
  // iniciado_em: quando essa "rodada" de conversa com o lead comecou (nunca sobrescrito depois
  // do insert - ver salvarSessao) - da pra IA a nocao de "faz quanto tempo que comecei a falar
  // com essa pessoa". fatos_agendamento/fatos_agendamento_em: cache do ultimo agendamento
  // PASSADO encontrado pra esse contato (Clinicorp e/ou agenda interna), populado por
  // buscarUltimoAgendamentoPassado() - evita bater na API do Clinicorp a cada mensagem.
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS iniciado_em TIMESTAMPTZ NOT NULL DEFAULT now();`);
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS fatos_agendamento JSONB;`);
  // quando o lead escreveu pela 1a vez fora do horario de funcionamento e ainda NAO foi
  // respondido - o verificador (ver listarTenantsComPendentes/server.js) responde quando o
  // horario abre. NULL = nada pendente.
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS pendente_desde TIMESTAMPTZ;`);
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS fatos_agendamento_em TIMESTAMPTZ;`);
  // instalacao que ja tinha essa tabela ANTES da conversao multi-tenant (schema antigo: "id
  // INT PK DEFAULT 1") - o CREATE TABLE acima e no-op nesse caso. Indice unico exigido pelo
  // ON CONFLICT (tenant_id) em salvarConfig.
  await pool.query(`ALTER TABLE auto_atendimento_config ADD COLUMN IF NOT EXISTS tenant_id INT REFERENCES tenants(id);`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS auto_atendimento_config_tenant_idx ON auto_atendimento_config (tenant_id);`);
  // a coluna "id" antiga (schema pre-multi-tenant: PRIMARY KEY DEFAULT 1, CHECK id=1 - so
  // existia uma linha global) ficou pra tras depois da conversao acima e nunca foi removida.
  // Como ela nunca foi passada no INSERT do salvarConfig, todo INSERT (1a vez que um tenant
  // NOVO salva a config) tentava "id=1" de novo por causa do DEFAULT, colidindo com a linha do
  // primeiro tenant que ja existia - "duplicate key value violates unique constraint
  // auto_atendimento_config_pkey" pra qualquer tenant que nao fosse o primeiro a usar essa
  // tabela. tenant_id (com o indice unico acima) e a identidade real de cada linha agora - "id"
  // e essas duas constraints antigas nao servem mais pra nada, so causam esse bug.
  await pool.query(`ALTER TABLE auto_atendimento_config DROP CONSTRAINT IF EXISTS auto_atendimento_config_pkey;`);
  await pool.query(`ALTER TABLE auto_atendimento_config DROP CONSTRAINT IF EXISTS auto_atendimento_config_id_check;`);
  await pool.query(`ALTER TABLE auto_atendimento_config DROP COLUMN IF EXISTS id;`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS auto_atendimento_sessions (
      tenant_id INT NOT NULL REFERENCES tenants(id),
      numero TEXT NOT NULL,
      history JSONB NOT NULL DEFAULT '[]'::jsonb,
      contagem_mensagens INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (tenant_id, numero)
    );
  `);
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS contagem_mensagens INT NOT NULL DEFAULT 0;`);
  // instalacao antiga: PK era so "numero" - adiciona tenant_id (nullable ate o backfill) e um
  // indice unico composto, exigido pelo ON CONFLICT (tenant_id, numero) em salvarSessao
  await pool.query(`ALTER TABLE auto_atendimento_sessions ADD COLUMN IF NOT EXISTS tenant_id INT REFERENCES tenants(id);`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS auto_atendimento_sessions_tenant_numero_idx ON auto_atendimento_sessions (tenant_id, numero);`);
  // mesma classe de bug do auto_atendimento_config acima: a PK antiga era so "numero" (schema
  // pre-multi-tenant, 1 sessao por numero no sistema inteiro). Se dois tenants DIFERENTES
  // recebessem mensagem do mesmo numero de telefone, o INSERT do segundo colidia nessa PK
  // antiga mesmo com ON CONFLICT (tenant_id, numero) certo no salvarSessao (que so enxerga o
  // indice novo, nao a PK antiga). O indice unico (tenant_id, numero) acima e quem garante
  // unicidade de verdade agora.
  await pool.query(`ALTER TABLE auto_atendimento_sessions DROP CONSTRAINT IF EXISTS auto_atendimento_sessions_pkey;`);
}
const tabelasProntas = garantirTabelas().catch((err) => {
  console.error('Erro criando tabelas de auto-atendimento:', err.message);
});

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// true quando nao ha limite configurado (24h) ou o horario ATUAL (fuso Maceio, igual ao Follow
// Up) esta dentro de [horaInicio, horaFim)
export function dentroDoHorario(config) {
  // diasSemana (0 = domingo ... 6 = sabado) so vem preenchido pelo horario proprio de um agente da Tribo
  if (Array.isArray(config.diasSemana) && config.diasSemana.length) {
    const dia = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Maceio' })).getDay();
    if (!config.diasSemana.includes(dia)) return false;
  }
  if (!config.horaInicio || !config.horaFim) return true;
  const agora = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false });
  return agora >= config.horaInicio && agora < config.horaFim;
}

// config que vale na HORA DE ATENDER: igual a da aba Auto Atendimento, mas com o horario proprio do CRC (Tribo de Agentes)
// quando ele esta ligado e definiu um. A tela do Auto Atendimento continua lendo/salvando obterConfig (sem essa mistura).
export async function obterConfigEfetiva(tenantId) {
  const config = await obterConfig(tenantId);
  const horario = await tribo.horarioDoCRC(tenantId).catch(() => null);
  return horario ? { ...config, ...horario } : config;
}

export async function obterConfig(tenantId) {
  const vazio = {
    ativo: false, instancia: null, prompt: '', frequenciaAudio: 0, audioSeReceberAudio: false,
    agendarClinicorp: false, agendarAgendaInterna: true, reiniciarAposHoras: null, agendamentoDiretoClinicorp: true,
    respostaEsperaSegundos: 0, horaInicio: null, horaFim: null,
  };
  if (!pool) return vazio;
  await tabelasProntas;
  const { rows } = await pool.query(
    'SELECT ativo, instancia, prompt, frequencia_audio, audio_se_receber_audio, agendar_clinicorp, agendar_agenda_interna, reiniciar_apos_horas, agendamento_direto_clinicorp, resposta_espera_segundos, hora_inicio, hora_fim FROM auto_atendimento_config WHERE tenant_id = $1',
    [tenantId],
  );
  if (!rows.length) return vazio;
  return {
    ativo: rows[0].ativo,
    instancia: rows[0].instancia,
    prompt: rows[0].prompt || '',
    frequenciaAudio: rows[0].frequencia_audio || 0,
    audioSeReceberAudio: !!rows[0].audio_se_receber_audio,
    agendarClinicorp: !!rows[0].agendar_clinicorp,
    agendarAgendaInterna: !!rows[0].agendar_agenda_interna,
    reiniciarAposHoras: rows[0].reiniciar_apos_horas ?? null,
    agendamentoDiretoClinicorp: rows[0].agendamento_direto_clinicorp !== false,
    respostaEsperaSegundos: rows[0].resposta_espera_segundos || 0,
    horaInicio: rows[0].hora_inicio || null,
    horaFim: rows[0].hora_fim || null,
    avisoLeads: await avisoLeads.obterConfig(tenantId).catch(() => ({ ativo: false })), // avisos de lead ao dono por WhatsApp (ver avisoLeads.js)
  };
}

export async function salvarConfig(tenantId, { ativo, instancia, prompt, frequenciaAudio, audioSeReceberAudio, agendarClinicorp, agendarAgendaInterna, reiniciarAposHoras, agendamentoDiretoClinicorp, respostaEsperaSegundos, horaInicio, horaFim }) {
  if (!pool) throw new Error('Precisa do Postgres configurado (DATABASE_URL) pra guardar essa configuracao.');
  await tabelasProntas;

  const horas = Number(reiniciarAposHoras) > 0 ? Math.round(Number(reiniciarAposHoras)) : null;
  // limite de 3 minutos - espera maior que isso vira suspeito (e pode ate expirar o webhook em
  // alguma integracao), nao ajuda em nada o objetivo de "parecer natural"
  const espera = Math.max(0, Math.min(180, Math.round(Number(respostaEsperaSegundos) || 0)));
  const hi = horaInicio || null;
  const hf = horaFim || null;
  if ((hi && !hf) || (!hi && hf)) throw new Error('Preencha o horario de inicio E o de fim (ou deixe os dois em branco pra atender 24h).');
  if (hi && (!HORA_RE.test(hi) || !HORA_RE.test(hf))) throw new Error('Horario invalido (use o formato HH:MM).');
  if (hi && hi >= hf) throw new Error('O horario de inicio precisa ser antes do horario de fim.');
  await pool.query(
    `INSERT INTO auto_atendimento_config (tenant_id, ativo, instancia, prompt, frequencia_audio, audio_se_receber_audio, agendar_clinicorp, agendar_agenda_interna, reiniciar_apos_horas, agendamento_direto_clinicorp, resposta_espera_segundos, hora_inicio, hora_fim, atualizado_em)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now())
     ON CONFLICT (tenant_id) DO UPDATE SET
       ativo = $2, instancia = $3, prompt = $4, frequencia_audio = $5, audio_se_receber_audio = $6,
       agendar_clinicorp = $7, agendar_agenda_interna = $8, reiniciar_apos_horas = $9, agendamento_direto_clinicorp = $10,
       resposta_espera_segundos = $11, hora_inicio = $12, hora_fim = $13, atualizado_em = now()`,
    [tenantId, !!ativo, instancia || null, prompt || '', Number(frequenciaAudio) || 0, !!audioSeReceberAudio, !!agendarClinicorp, !!agendarAgendaInterna, horas, agendamentoDiretoClinicorp !== false, espera, hi, hf],
  );
  // NAO chama mais /settings/set aqui - ver nota grande em evolutionApi.js sobre o porque
  // (causou pelo menos uma desconexao real por "conflict/device_removed" logo depois de
  // chamado). Estabilidade da sessao do WhatsApp vale muito mais que o indicador "online".
}

// ---------- ferramentas: agenda interna e/ou Clinicorp (conforme configurado) + mandar um
// arquivo de referencia (contexto injetado por closure, pra tool_use conseguir mandar midia
// sem precisar de parametros extras vindos da IA) ----------

const TOOL_AGENDA_LISTAR_INTERNA = {
  name: 'agenda_listar_eventos',
  description: 'Lista os horarios ja ocupados na agenda interna num periodo, pra saber o que esta livre antes de sugerir um horario.',
  input_schema: {
    type: 'object',
    properties: {
      from: { type: 'string', description: 'Inicio do periodo, ISO 8601 (opcional)' },
      to: { type: 'string', description: 'Fim do periodo, ISO 8601 (opcional)' },
    },
  },
};

// categoria que a IA grava nos agendamentos que ELA cria no Clinicorp - e o que permite saber depois quais ela pode cancelar
const CATEGORIA_IA = 'Auto atendimento WhatsApp';

const TOOL_CLINICORP_DISPONIBILIDADE = {
  name: 'clinicorp_dias_e_horarios_disponiveis',
  description: 'Consulta no Clinicorp os DIAS e HORARIOS realmente ABERTOS pra agendar num periodo (ja descontando dias bloqueados, feriados, dias fechados e horarios ocupados). E a fonte OFICIAL do que pode ser oferecido: use SEMPRE antes de oferecer dia/horario ou marcar, e ofereca SO o que aparecer aqui. Um dia que NAO aparece na lista esta bloqueado/fechado - nunca ofereca nem marque nele. Se devolver configurado:false, nao ha como conferir a disponibilidade: nao ofereca horarios especificos, anote a preferencia do contato e diga que uma atendente confirma.',
  input_schema: {
    type: 'object',
    properties: {
      from: { type: 'string', description: 'Inicio do periodo, formato AAAA-MM-DD' },
      to: { type: 'string', description: 'Fim do periodo, formato AAAA-MM-DD (de preferencia no maximo 14 dias depois do inicio)' },
    },
    required: ['from', 'to'],
  },
};

const TOOL_CLINICORP_CONSULTAR_AGENDA = {
  name: 'clinicorp_consultar_agenda_medico',
  description: 'Lista os horarios JA OCUPADOS de um dentista especifico da clinica (Clinicorp) num periodo. ATENCAO: isso mostra so o que esta OCUPADO - NAO mostra dias bloqueados nem feriados; pra saber o que pode ser oferecido use clinicorp_dias_e_horarios_disponiveis. Passe o nome do medico como o contato falou (ex: "Dr. Thales", "Dra. Vanessa") - o sistema encontra o profissional certo pelo nome.',
  input_schema: {
    type: 'object',
    properties: {
      medico: { type: 'string', description: 'Nome (completo ou parcial) do dentista' },
      from: { type: 'string', description: 'Inicio do periodo, formato AAAA-MM-DD' },
      to: { type: 'string', description: 'Fim do periodo, formato AAAA-MM-DD' },
    },
    required: ['medico', 'from', 'to'],
  },
};

const TOOL_VERIFICAR_COMPARECIMENTO = {
  name: 'verificar_comparecimento',
  description: 'Lista os agendamentos do contato num periodo (agenda interna e/ou Clinicorp, conforme o que estiver ativo) - passados OU futuros, dependendo do periodo pedido. Cada agendamento vem com "id" (necessario pra cancelar_agendamento) e status de cancelamento quando disponivel no Clinicorp. Use pra: (1) checar comparecimento quando o contato mencionar uma data/agendamento que ja passou - se nao ficar claro se ele foi ou faltou, pergunte diretamente em vez de supor; (2) achar o id de um agendamento FUTURO que o contato quer cancelar ou remarcar (passe um periodo que cubra a data futura em from/to).',
  input_schema: {
    type: 'object',
    properties: {
      from: { type: 'string', description: 'Inicio do periodo a checar, formato AAAA-MM-DD (opcional, padrao 60 dias atras)' },
      to: { type: 'string', description: 'Fim do periodo a checar, formato AAAA-MM-DD (opcional, padrao hoje - informe uma data futura aqui se estiver procurando um agendamento marcado pra frente)' },
    },
  },
};

const TOOL_CRIAR_ALERTA_RETORNO = {
  name: 'criar_alerta_retorno',
  description: 'Cria um ALERTA DE RETORNO pra esse contato: na data/hora combinada o sistema te acorda e voce retoma a conversa sozinha, e enquanto isso o contato fica na coluna "Em negociacao" do CRM. Use quando o contato disser que precisa de um tempo / vai pensar / pede pra falar de novo outro dia ou outra hora. NUNCA invente a data: se ele nao disse um dia e horario especificos, pergunte qual dia e que horas prefere ser procurado, e so entao chame essa ferramenta. Calcule "quando" como data/hora absoluta ISO 8601 (com fuso -03:00) a partir do "agora" informado - tem que ser no futuro. So diga pro contato que combinou o retorno DEPOIS de ver ok:true.',
  input_schema: {
    type: 'object',
    properties: {
      quando: { type: 'string', description: 'Data/hora do retorno, ISO 8601 com fuso (ex: 2026-10-15T14:00:00-03:00)' },
      motivo: { type: 'string', description: 'Resumo curto do que ficou combinado/pendente (ex: "vai conversar com a esposa sobre o valor do implante")' },
    },
    required: ['quando'],
  },
};

const TOOL_CANCELAR_AGENDAMENTO = {
  name: 'cancelar_agendamento',
  description: 'Cancela um agendamento DE VERDADE (chamada real na API - Clinicorp e/ou agenda interna, conforme configurado), removendo-o de vez da agenda. Use os ids que vieram de verificar_comparecimento (campo "id" de cada agendamento) - ache o agendamento certo primeiro com verificar_comparecimento antes de cancelar. Se o contato tiver mais de um agendamento proximo, confirme qual exatamente antes de cancelar. So diga pro contato que foi cancelado DEPOIS de ver ok:true no resultado - nunca diga "vou sinalizar pra equipe" ou finja que cancelou, voce tem essa ferramenta de verdade.',
  input_schema: {
    type: 'object',
    properties: {
      clinicorpId: { type: 'string', description: 'Id do agendamento no Clinicorp (campo "id" retornado por verificar_comparecimento), se aplicavel' },
      agendaInternaId: { type: 'integer', description: 'Id do evento na agenda interna (campo "id" retornado por verificar_comparecimento), se aplicavel' },
    },
  },
};

const TOOL_CLINICORP_BUSCAR_PACIENTE = {
  name: 'clinicorp_buscar_paciente',
  description: 'Busca se o contato ja tem cadastro de paciente no Clinicorp, pelo telefone (padrao: o proprio numero de WhatsApp da conversa) e/ou nome. IMPORTANTE: a busca por nome exige o nome EXATO como esta cadastrado - um nome parecido mas nao identico nao aparece, entao "nao encontrado" nao prova que e paciente novo. Use SEMPRE antes de cadastrar (clinicorp_cadastrar_paciente), mas se nao achar nada, pergunte ao contato se ele ja e paciente antes de assumir que e novo - nunca cadastre de novo sem essa confirmacao, pra nao duplicar. O sistema tenta sozinho as variacoes do telefone (com/sem 55, com/sem o 9). Se a resposta vier com erro (Clinicorp indisponivel ou limite), NAO conclua que o contato e novo - tente de novo mais tarde ou avise que uma atendente vai conferir. Quando achar so pelo nome, devolve poucos dados: confirme a identidade com o contato (data de nascimento) antes de usar.',
  input_schema: {
    type: 'object',
    properties: {
      telefone: { type: 'string', description: 'Telefone a buscar (padrao: o numero do proprio contato dessa conversa)' },
      nome: { type: 'string', description: 'Nome a buscar - use se a busca por telefone nao achar nada' },
    },
  },
};

const TOOL_CLINICORP_CADASTRAR_PACIENTE = {
  name: 'clinicorp_cadastrar_paciente',
  description: 'Cadastra um paciente novo de verdade no Clinicorp - use SOMENTE depois de confirmar com clinicorp_buscar_paciente que ele ainda nao tem cadastro. O Clinicorp exige pelo menos nome completo e data de nascimento - pergunte isso ao contato antes de chamar essa ferramenta, nunca invente ou deixe em branco. Depois de cadastrar, use o id do paciente devolvido (patientId) na ferramenta criar_agendamento, pra vincular o agendamento a esse cadastro de verdade.',
  input_schema: {
    type: 'object',
    properties: {
      nome: { type: 'string', description: 'Nome completo do paciente' },
      nascimento: { type: 'string', description: 'Data de nascimento, formato AAAA-MM-DD - obrigatorio, pergunte ao contato' },
      telefone: { type: 'string', description: 'Telefone (padrao: o proprio numero da conversa)' },
      email: { type: 'string', description: 'Email, se o contato informar (opcional)' },
      confirmadoPacienteNovo: { type: 'boolean', description: 'So use true se o sistema avisou que existe cadastro com esse nome e o contato confirmou que e OUTRA pessoa (primeiro cadastro dele). Nunca use pra contornar o aviso de telefone ja cadastrado.' },
    },
    required: ['nome', 'nascimento'],
  },
};

const TOOL_CLINICORP_SITUACAO_PACIENTE = {
  name: 'clinicorp_situacao_do_paciente',
  description: 'Mostra a situacao do contato no Clinicorp: se ja e paciente cadastrado e quais agendamentos ele tem (futuros e dos ultimos 30 dias, com dia, horario, profissional e status). Use SEMPRE que o contato falar de agendar, confirmar, remarcar ou "minha consulta", ANTES de oferecer horario ou cadastrar - se ja houver agendamento, traga essa informacao pro contato (dia, horario e profissional) em vez de marcar outro. Busca pelo telefone da conversa (tenta variacoes com/sem 55 e 9). Se so achar por nome, nao revela agendamentos ate o contato informar a data de nascimento (passe em nascimento). Se vier erro, nao conclua que nao existe agendamento.',
  input_schema: {
    type: 'object',
    properties: {
      telefone: { type: 'string', description: 'Telefone a buscar (padrao: o numero do proprio contato dessa conversa)' },
      nome: { type: 'string', description: 'Nome exato, se a busca por telefone nao achar' },
      nascimento: { type: 'string', description: 'Data de nascimento AAAA-MM-DD informada pelo contato - confirma a identidade quando o cadastro so foi achado pelo nome' },
    },
  },
};

function toolCriarAgendamento({ agendarClinicorp, agendarAgendaInterna, agendamentoDiretoClinicorp, faltoso }) {
  const clinicorpDireto = agendarClinicorp && agendamentoDiretoClinicorp !== false;
  const clinicorpPreAgendamento = agendarClinicorp && agendamentoDiretoClinicorp === false;
  const destinos = [];
  if (clinicorpDireto) destinos.push('na agenda do Clinicorp (precisa informar o medico)');
  if (clinicorpPreAgendamento) destinos.push('como PRE-agendamento pro Clinicorp (precisa informar o medico) - NAO cria o compromisso de verdade la, so registra a intencao combinada com o contato');
  if (agendarAgendaInterna) destinos.push('na agenda interna');
  return {
    name: 'criar_agendamento',
    description: `Marca um agendamento/consulta ${destinos.join(' e ')}${clinicorpDireto || agendarAgendaInterna ? ' DE VERDADE (chamada real na API, nao e so um texto de confirmacao)' : ''} - ${clinicorpDireto || agendarAgendaInterna ? 'so diga pro contato que esta confirmado DEPOIS de ver no resultado desta ferramenta que deu certo (ok: true no destino configurado)' : ''}${clinicorpDireto || agendarAgendaInterna ? '; se vier erro, NUNCA finja que deu certo, explique o problema pro contato ou tente resolver (ex: escolher outro horario).' : ''} ${clinicorpPreAgendamento ? 'IMPORTANTE sobre o Clinicorp: o agendamento direto esta DESLIGADO pra essa clinica - essa ferramenta so registra um PRE-agendamento (confere a disponibilidade real e evita sugerir horario ocupado/duplicado, mas nao cria o compromisso de verdade no Clinicorp). Depois de ver preAgendamento:true no resultado, ' + (faltoso ? 'diga: "Ficou agendado para [dia] as [hora] ✅ Em breve uma das nossas atendentes vai te enviar a confirmacao por aqui no WhatsApp" (sem as palavras confirmado ou garantido: a confirmacao final e da atendente).' : 'diga pro contato que foi feito um PRE-agendamento pra data/horario combinado e que uma atendente humana vai confirmar em breve por ligacao ou WhatsApp - NUNCA diga que esta confirmado, marcado ou garantido.') + '' : ''} ${agendarClinicorp ? 'Pro Clinicorp: se o contato for paciente novo (sem cadastro), use clinicorp_buscar_paciente e, se nao achar, clinicorp_cadastrar_paciente ANTES de chamar essa ferramenta, e passe o patientId encontrado/criado aqui - nao deixe so pro campo pacienteNome tentar criar um cadastro incompleto sozinho.' : ''} Sempre inclua um resumo do que foi conversado com o contato nas observacoes. Calcule inicio/fim como data/hora absoluta ISO 8601 usando o "agora" informado - NUNCA um horario que ja passou (o sistema rejeita e devolve erro se tentar). Antes de chamar essa ferramenta, SEMPRE consulte a disponibilidade primeiro (agenda_listar_eventos e/ou clinicorp_consultar_agenda_medico) pra nao sugerir um horario ocupado. Regras que o sistema aplica automaticamente: nunca duplica o mesmo paciente no mesmo horario, e no Clinicorp um mesmo horario aceita no maximo 2 pacientes diferentes com o mesmo medico (a partir do 3º, rejeita).`,
    input_schema: {
      type: 'object',
      properties: {
        pacienteNome: { type: 'string', description: 'Nome do contato/paciente' },
        pacienteTelefone: { type: 'string', description: 'Telefone do contato, se souber' },
        patientId: { type: 'string', description: 'Id do paciente no Clinicorp (de clinicorp_buscar_paciente ou clinicorp_cadastrar_paciente), se ja tiver - vincula o agendamento ao cadastro de verdade em vez de so passar o nome' },
        permitirOutroAgendamento: { type: 'boolean', description: 'So use true se o sistema avisou que o paciente JA tem agendamento futuro e o contato confirmou que quer um agendamento ADICIONAL (ex: outra especialidade). Pra mudar o horario do que ja existe, cancele o antigo (cancelar_agendamento) e crie o novo.' },
        medico: { type: 'string', description: agendarClinicorp ? 'Nome do dentista escolhido (obrigatorio pro Clinicorp)' : 'Nome do profissional, se houver' },
        inicio: { type: 'string', description: 'Data/hora de inicio, ISO 8601' },
        fim: { type: 'string', description: 'Data/hora de fim, ISO 8601' },
        resumo: { type: 'string', description: 'Resumo do que foi tratado/conversado com o contato - vai nas observacoes do agendamento' },
      },
      required: agendarClinicorp ? ['pacienteNome', 'medico', 'inicio', 'fim', 'resumo'] : ['pacienteNome', 'inicio', 'fim', 'resumo'],
    },
  };
}

// so existe para contas que ligaram os avisos de lead (avisoLeads.js): a IA avisa o dono por WhatsApp, 1x por motivo, com um resumo curto
const TOOL_AVISAR_DONO = {
  name: 'avisar_dono_do_lead',
  description: 'Avisa o dono por WhatsApp, com um resumo curto, que este lead merece atencao. Use UMA vez por motivo: "quer_agendar" assim que o lead demonstrar vontade de marcar a reuniao (mesmo antes de marcar de fato); "interesse" quando demonstrar interesse genuino (pediu o video, perguntou como contratar, passou numeros da clinica, disse que faz sentido, quer saber valores para fechar). NAO use para curioso sem clinica, pergunta solta, fornecedor ou cliente atual. O aviso do agendamento ja sai sozinho quando voce marca. Esta ferramenta nao envia nada ao lead.',
  input_schema: {
    type: 'object',
    properties: {
      motivo: { type: 'string', enum: ['quer_agendar', 'interesse'], description: 'Por que esta avisando o dono' },
      resumo: { type: 'string', description: 'Resumo de 2 a 3 frases: nome, clinica/cidade, principal dor, numeros que o lead passou e o proximo passo combinado' },
    },
    required: ['motivo', 'resumo'],
  },
};

function toolEnviarArquivo(listaDisponiveis) {
  return {
    name: 'enviar_arquivo_referencia',
    description: `Manda pro contato um dos arquivos de referencia cadastrados (PDF, imagem, video ou audio) - use quando o assunto pedir (ex: catalogo, tabela de precos, video institucional). Arquivos disponiveis:\n${
      listaDisponiveis.length
        ? listaDisponiveis.map((a) => `- id ${a.id}: "${a.nome_arquivo}" - ${a.descricao}`).join('\n')
        : '(nenhum arquivo cadastrado ainda)'
    }`,
    input_schema: {
      type: 'object',
      properties: { id: { type: 'number', description: 'id do arquivo a enviar' } },
      required: ['id'],
    },
  };
}

// lista de ferramentas que o Auto Atendimento oferece a IA, conforme o que esta ligado no painel.
// Exportada pra o teste de qualidade (scripts/eval-atendimento.mjs) usar exatamente as mesmas
// ferramentas da producao - a ordem e o conteudo precisam ser estaveis (fazem parte do prefixo em cache)
export function montarTools(config, listaArquivos) {
  const TOOLS = [];
  if (config.agendarAgendaInterna) TOOLS.push(TOOL_AGENDA_LISTAR_INTERNA);
  if (config.agendarClinicorp) {
    TOOLS.push(TOOL_CLINICORP_DISPONIBILIDADE);
    TOOLS.push(TOOL_CLINICORP_CONSULTAR_AGENDA);
    TOOLS.push(TOOL_CLINICORP_BUSCAR_PACIENTE);
    TOOLS.push(TOOL_CLINICORP_CADASTRAR_PACIENTE);
    TOOLS.push(TOOL_CLINICORP_SITUACAO_PACIENTE);
  }
  if (config.agendarClinicorp || config.agendarAgendaInterna) {
    TOOLS.push(toolCriarAgendamento(config));
    TOOLS.push(TOOL_VERIFICAR_COMPARECIMENTO);
    TOOLS.push(TOOL_CANCELAR_AGENDAMENTO);
  }
  TOOLS.push(TOOL_CRIAR_ALERTA_RETORNO);
  TOOLS.push(toolEnviarArquivo(listaArquivos));
  if (config.avisoLeads?.ativo && (config.avisoLeads.querAgendar || config.avisoLeads.interesse)) TOOLS.push(TOOL_AVISAR_DONO);
  return TOOLS;
}

// acha o profissional certo pelo nome que o contato falou (aceita nome parcial, sem
// acento/maiusculas - "Thales", "dr thales" ou o nome completo todos acham o mesmo)
function normalizarNome(s) {
  return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/^dr\.?a?\.?\s+/, '').trim();
}
// true so se o agendamento (id do Clinicorp) e do paciente dessa conversa E foi criado pela propria IA (categoria CATEGORIA_IA)
async function agendamentoCriadoPelaIA(tenantId, numero, idAgendamento) {
  const paciente = await clinicorp.findPatient(tenantId, { phone: numero });
  const patientId = paciente?.Id ?? paciente?.PersonId ?? paciente?.PatientId ?? paciente?.id;
  if (!patientId) return false;
  const dia = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const lista = await clinicorp.listAppointments(tenantId, { patientId, from: dia(-120), to: dia(400), includeCanceled: 'X' });
  const ag = lista.find((x) => String(x.id) === String(idAgendamento));
  return !!ag && ag.CategoryDescription === CATEGORIA_IA;
}

async function resolverMedico(tenantId, nomeFalado) {
  const profissionais = await clinicorp.listProfessionals(tenantId);
  const alvo = normalizarNome(nomeFalado);
  const achado = profissionais.find((p) => normalizarNome(p.name).includes(alvo) || alvo.includes(normalizarNome(p.name)));
  if (!achado) throw new Error(`Nao encontrei nenhum dentista chamado "${nomeFalado}" no Clinicorp.`);
  return achado;
}

// cache leve do catalogo de status de agendamento (Confirmado, Faltou, Protese pendente etc) -
// raramente muda, evita bater na API do Clinicorp de novo a cada checagem de comparecimento.
// 1 entrada por tenant (Map), nunca compartilhado entre clinicas diferentes.
const statusAgendamentoCache = new Map();
async function obterStatusAgendamento(tenantId) {
  const cache = statusAgendamentoCache.get(tenantId);
  if (cache && Date.now() - cache.em < 10 * 60 * 1000) return cache.lista;
  const lista = await clinicorp.getAppointmentStatusList(tenantId);
  statusAgendamentoCache.set(tenantId, { lista, em: Date.now() });
  return lista;
}

// ---- paciente no Clinicorp: busca tolerante (variacoes do telefone) que distingue "nao existe" de "falhou" ----
const idPaciente = (p) => { const x = Array.isArray(p) ? p[0] : p; return x?.Id ?? x?.PersonId ?? x?.PatientId ?? x?.id ?? null; };
const dadosPaciente = (p) => (Array.isArray(p) ? p[0] : p) || {};
const ERRO_NAO_ENCONTRADO = /404|nao encontrad|não encontrad|not found|n[aã]o existe/i;
function variantesTelefone(tel) {
  const d = String(tel || '').replace(/\D/g, '');
  if (d.length < 8) return [];
  const nac = d.startsWith('55') && d.length >= 12 ? d.slice(2) : d;
  const v = [d, nac];
  if (nac.length === 11 && nac[2] === '9') v.push(nac.slice(0, 2) + nac.slice(3)); // sem o 9 extra
  if (nac.length === 10) v.push(`${nac.slice(0, 2)}9${nac.slice(2)}`); // com o 9 extra
  return [...new Set(v)];
}
// -> { status: 'encontrado' | 'nao_encontrado' | 'erro', via, candidatos: [{ patientId, paciente }], patientId, paciente (1o), erro }
// A API do Clinicorp casa telefone de forma frouxa (devolveu ate cadastro EXCLUIDO com telefone zerado) e pode trazer varios
// cadastros no mesmo numero (familia) - por isso cada candidato e conferido aqui: ativo, telefone/nome realmente iguais.
const soDigitos = (x) => String(x || '').replace(/\D/g, '');
const ativo = (p) => !/^(deleted|inactive|excluido)/i.test(String(p?.Status || ''));
function telefoneCombina(consulta, cadastro) {
  const a = soDigitos(consulta), b = soDigitos(cadastro);
  if (a.length < 8 || b.length < 8 || /^0+$/.test(b)) return false;
  if (a.slice(-8) !== b.slice(-8)) return false;
  const na = a.startsWith('55') && a.length >= 12 ? a.slice(2) : a, nb = b.startsWith('55') && b.length >= 12 ? b.slice(2) : b;
  return na.length < 10 || nb.length < 10 || na.slice(0, 2) === nb.slice(0, 2); // com DDD dos dois lados: precisa ser o mesmo
}
function nomesCombinam(a, b) {
  const x = normalizarNome(a), y = normalizarNome(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) >= 5 && (x.includes(y) || y.includes(x))) return true;
  const tx = x.split(/\s+/), ty = y.split(/\s+/);
  return tx.length > 1 && ty.length > 1 && tx[0] === ty[0] && tx[tx.length - 1] === ty[ty.length - 1];
}
async function acharPacienteClinicorp(tenantId, { telefone, nome } = {}) {
  const tentar = async (query, valido) => {
    try {
      const r = await clinicorp.findPatient(tenantId, query);
      const lista = (Array.isArray(r) ? r : r ? [r] : []).filter((x) => idPaciente(x) && ativo(x) && valido(x));
      return { candidatos: lista.map((x) => ({ patientId: idPaciente(x), paciente: x })) };
    } catch (err) {
      return ERRO_NAO_ENCONTRADO.test(err.message) ? { candidatos: [] } : { erro: err.message };
    }
  };
  const pronto = (via, candidatos) => ({ status: 'encontrado', via, candidatos, patientId: candidatos[0].patientId, paciente: candidatos[0].paciente });
  for (const v of variantesTelefone(telefone)) {
    const r = await tentar({ phone: v }, (x) => telefoneCombina(v, x.Phone || x.MobilePhone || x.phone));
    if (r.erro) return { status: 'erro', erro: r.erro };
    if (r.candidatos.length) return pronto('telefone', r.candidatos);
  }
  if (nome && String(nome).trim().length >= 3) {
    const r = await tentar({ name: String(nome).trim() }, (x) => normalizarNome(x.Name || x.name) === normalizarNome(nome));
    if (r.erro) return { status: 'erro', erro: r.erro };
    if (r.candidatos.length) return pronto('nome', r.candidatos);
  }
  return { status: 'nao_encontrado' };
}
const nomeCadastro = (p) => p?.Name || p?.name || undefined;
const nascimentoDe = (paciente) => {
  const t = String(paciente?.BirthDate || paciente?.Birthdate || paciente?.birthDate || '').trim();
  const br = t.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : t.slice(0, 10);
};
const hojeMaceioISO = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
const somaDiasISO = (iso, n) => new Date(new Date(`${iso}T12:00:00Z`).getTime() + n * 864e5).toISOString().slice(0, 10);
const nomesProfissionais = new Map(); // tenant -> { em, mapa }
async function nomeDoProfissional(tenantId, id) {
  let c = nomesProfissionais.get(tenantId);
  if (!c || Date.now() - c.em > 60 * 60 * 1000) {
    const mapa = new Map((await clinicorp.listProfessionals(tenantId)).map((p) => [String(p.id), p.name]));
    c = { em: Date.now(), mapa };
    nomesProfissionais.set(tenantId, c);
  }
  return c.mapa.get(String(id)) || null;
}
async function agendamentosDoPaciente(tenantId, patientId, { diasAtras = 30, diasFrente = 180 } = {}) {
  const hoje = hojeMaceioISO();
  const lista = await clinicorp.listAppointments(tenantId, { patientId, from: somaDiasISO(hoje, -diasAtras), to: somaDiasISO(hoje, diasFrente), includeCanceled: 'X' });
  const statusList = await obterStatusAgendamento(tenantId).catch(() => []);
  const statusPorId = new Map(statusList.map((s) => [String(s.id), s.Description]));
  const out = [];
  for (const a of lista) {
    if (patientId && a.Patient_PersonId && String(a.Patient_PersonId) !== String(patientId)) continue;
    const data = String(a.date || '').slice(0, 10);
    out.push({
      id: a.id, data, de: a.fromTime, ate: a.toTime,
      profissional: await nomeDoProfissional(tenantId, a.Dentist_PersonId).catch(() => null),
      status: statusPorId.get(String(a.StatusId)) || null,
      cancelado: a.Canceled === 'X',
      categoria: a.CategoryDescription || undefined,
      futuro: data >= hoje,
    });
  }
  return out.sort((x, y) => `${x.data} ${x.de}`.localeCompare(`${y.data} ${y.de}`));
}
const resumoAg = (a) => `${a.data.split('-').reverse().join('/')} as ${a.de}${a.profissional ? ` com ${a.profissional}` : ''}`;

// resposta da IA que AFIRMA que o agendamento/pre-agendamento foi feito (usada pela rede de seguranca em processarMensagem)
const AFIRMA_AGENDAMENTO = /(deixei|registrei|anotei|reservei|fiz|fechei)\b[^.!?\n]{0,40}(pr[eé]-?agend|agend|hor[aá]rio)|(ficou|est[aá]|foi|ficam|fica)\s+(pr[eé]-?)?agendad|(pr[eé]-?agendamento|agendamento)\s+(est[aá]\s+|foi\s+|ficou\s+)?(feito|confirmad|marcad|registrad|realizad)|seu\s+(pr[eé]-?)?agendamento\s+(para|de|em)/i;

async function nomeDoContato(tenantId, contexto) {
  const { rows } = await pool.query('SELECT nome FROM crm_contatos WHERE tenant_id = $1 AND numero = $2 AND instancia = $3', [tenantId, contexto.numero, contexto.instancia]);
  return rows[0]?.nome || null;
}

export async function runTool(name, input, contexto) {
  const tenantId = contexto.tenantId;
  try {
    if (name === 'agenda_listar_eventos') return await agenda.listarEventos(tenantId, input.from, input.to);

    if (name === 'clinicorp_dias_e_horarios_disponiveis') {
      try {
        const disp = await clinicorp.disponibilidade(tenantId, { from: input.from, to: input.to });
        if (!disp.configurado) return { configurado: false, aviso: 'O codigo de acesso do Agendamento Online do Clinicorp nao esta configurado: NAO da pra conferir os dias abertos/bloqueados. Nao ofereca dia/horario especifico como disponivel - anote a preferencia do contato (dia/periodo) e diga que uma atendente vai confirmar a disponibilidade.' };
        return {
          configurado: true,
          diasAbertos: disp.dias.map((d) => ({ data: d.data, horariosLivres: d.horarios || 'horarios nao informados - confira o horario na agenda do medico' })),
          aviso: 'SO esses dias estao abertos. Qualquer outro dia do periodo esta bloqueado/fechado/feriado ou sem horario - nao ofereca nem marque.',
        };
      } catch (err) {
        return { erro: `Nao consegui conferir a disponibilidade no Clinicorp agora: ${err.message}`, aviso: 'NAO ofereca nem marque horario sem conferir - diga que uma atendente confirma a disponibilidade.' };
      }
    }

    if (name === 'clinicorp_consultar_agenda_medico') {
      const medico = await resolverMedico(tenantId, input.medico);
      const todos = await clinicorp.listAppointments(tenantId, { from: input.from, to: input.to });
      const doMedico = todos
        .filter((a) => String(a.Dentist_PersonId) === String(medico.id))
        .map((a) => ({ paciente: a.PatientName, data: a.date?.slice(0, 10), de: a.fromTime, ate: a.toTime }));
      return { medico: medico.name, horariosOcupados: doMedico };
    }

    if (name === 'clinicorp_buscar_paciente') {
      const r = await acharPacienteClinicorp(tenantId, { telefone: input.telefone || contexto.numero, nome: input.nome });
      if (r.status === 'erro') return { encontrado: null, erro: r.erro, aviso: 'Nao deu pra conferir agora - NAO conclua que o contato e paciente novo e NAO cadastre; tente de novo mais tarde ou avise que uma atendente vai conferir.' };
      if (r.status === 'nao_encontrado') return { encontrado: false };
      if (r.via === 'nome') {
        // so o nome bate (pode ser homonimo): nao entrega os dados do cadastro, so pede a confirmacao
        return { encontrado: true, via: 'nome', patientId: r.patientId, nomeCadastro: nomeCadastro(r.paciente), aviso: 'Achei um cadastro com esse nome exato, mas pode ser outra pessoa. Confirme com o contato (data de nascimento) antes de usar; pra ver os agendamentos use clinicorp_situacao_do_paciente com nascimento.' };
      }
      if (r.candidatos.length > 1) {
        return { encontrado: true, via: 'telefone', varios: true, cadastros: r.candidatos.map((c) => ({ patientId: c.patientId, nome: nomeCadastro(c.paciente) })), aviso: 'Mais de um cadastro usa esse telefone (ex: familia). Pergunte ao contato quem e o paciente (nome completo) e use o patientId certo.' };
      }
      return { encontrado: true, via: 'telefone', patientId: r.patientId, paciente: r.paciente };
    }

    if (name === 'clinicorp_situacao_do_paciente') {
      contexto.mexeuNaAgenda = true;
      const r = await acharPacienteClinicorp(tenantId, { telefone: input.telefone || contexto.numero, nome: input.nome });
      if (r.status === 'erro') return { erro: r.erro, aviso: 'Nao deu pra consultar o Clinicorp agora - NAO diga que ele nao tem agendamento; tente de novo mais tarde ou avise que uma atendente vai conferir.' };
      if (r.status === 'nao_encontrado') return { cadastrado: false, aviso: 'Nenhum cadastro com esse telefone/nome. Se o contato disser que ja e paciente, peca o nome completo exato e consulte de novo.' };
      let alvo = r.candidatos[0];
      if (r.via === 'nome') {
        if (!input.nascimento) return { cadastrado: 'possivel', nomeCadastro: nomeCadastro(alvo.paciente), aviso: 'Existe um cadastro com esse nome, mas o telefone e outro. Pergunte a data de nascimento ao contato e chame de novo com nascimento. Nao revele agendamentos antes disso.' };
        if (nascimentoDe(alvo.paciente) !== String(input.nascimento).slice(0, 10)) return { cadastrado: false, aviso: 'O nome existe, mas a data de nascimento nao confere - provavelmente e outra pessoa. Nao revele nada do outro cadastro.' };
      } else if (r.candidatos.length > 1) {
        const escolhido = input.nome ? r.candidatos.find((c) => nomesCombinam(nomeCadastro(c.paciente), input.nome)) : null;
        if (!escolhido) return { cadastrado: true, varios: true, cadastros: r.candidatos.map((c) => ({ patientId: c.patientId, nome: nomeCadastro(c.paciente) })), aviso: 'Mais de um cadastro usa esse telefone. Pergunte pra quem e a consulta e chame de novo com o nome completo da pessoa.' };
        alvo = escolhido;
      }
      try {
        const todos = await agendamentosDoPaciente(tenantId, alvo.patientId);
        const ativos = todos.filter((a) => !a.cancelado);
        return {
          cadastrado: true, patientId: alvo.patientId, nomeCadastro: nomeCadastro(alvo.paciente),
          agendamentosFuturos: ativos.filter((a) => a.futuro).map(({ futuro, cancelado, ...a }) => a),
          agendamentosRecentes: ativos.filter((a) => !a.futuro).map(({ futuro, cancelado, ...a }) => a),
          canceladosFuturos: todos.filter((a) => a.cancelado && a.futuro).length,
        };
      } catch (err) {
        return { cadastrado: true, patientId: alvo.patientId, erro: `Nao consegui listar os agendamentos: ${err.message}`, aviso: 'Nao diga que ele nao tem agendamento - essa parte falhou.' };
      }
    }

    if (name === 'clinicorp_cadastrar_paciente') {
      // trava anti-duplicidade: confere de novo AQUI (nao confia so na IA ter buscado antes)
      const conf = await acharPacienteClinicorp(tenantId, { telefone: input.telefone || contexto.numero, nome: input.confirmadoPacienteNovo ? undefined : input.nome });
      if (conf.status === 'erro') return { ok: false, erro: `Nao consegui conferir se ja existe cadastro (${conf.erro}). NAO cadastre agora pra nao duplicar - avise o contato que uma atendente conclui o cadastro, ou tente de novo mais tarde.` };
      if (conf.status === 'encontrado') {
        const mesmoNasc = (c) => nascimentoDe(c.paciente) && nascimentoDe(c.paciente) === String(input.nascimento || '').slice(0, 10);
        // achado pelo TELEFONE: mesmo nome ou mesmo nascimento = mesma pessoa; achado so pelo NOME (telefone diferente): so o nascimento confirma
        const mesmo = conf.candidatos.find((c) => (conf.via === 'telefone' && nomesCombinam(nomeCadastro(c.paciente), input.nome)) || mesmoNasc(c));
        if (mesmo) return { ok: false, jaCadastrado: true, patientId: mesmo.patientId, erro: 'Esse paciente JA tem cadastro no Clinicorp - nao foi criado outro. Use este patientId e siga pro agendamento (confira com clinicorp_situacao_do_paciente se ja tem agendamento).' };
        if (!input.confirmadoPacienteNovo) {
          const nomes = conf.candidatos.map((c) => nomeCadastro(c.paciente)).filter(Boolean).join(', ');
          return { ok: false, possivelDuplicado: true, erro: `Ja existe cadastro ${conf.via === 'telefone' ? `neste telefone (${nomes || 'outro nome'}) - pode ser familiar usando o mesmo numero ou a mesma pessoa com outro nome` : 'com esse nome exato (outro telefone e outro nascimento)'}. Nada foi criado. Confirme com o contato se e a mesma pessoa (use o patientId existente); se for OUTRA pessoa, chame de novo com confirmadoPacienteNovo: true.` };
        }
      }
      try {
        const paciente = await clinicorp.createPatient(tenantId, {
          name: input.nome,
          birthDate: input.nascimento,
          mobilePhone: input.telefone || contexto.numero,
          email: input.email,
        });
        const patientId = paciente?.Id ?? paciente?.PersonId ?? paciente?.PatientId ?? paciente?.id;
        return { ok: true, patientId, paciente };
      } catch (err) {
        return { ok: false, erro: err.message };
      }
    }

    if (name === 'verificar_comparecimento') {
      contexto.mexeuNaAgenda = true;
      const hoje = new Date();
      const from = input.from || new Date(hoje.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const to = input.to || hoje.toISOString().slice(0, 10);
      const resultado = {};

      if (contexto.config.agendarAgendaInterna) {
        try {
          const eventos = await agenda.listarEventos(tenantId, from, to);
          // id incluido de proposito - e o que cancelar_agendamento precisa pra cancelar esse
          // evento especifico depois
          resultado.agendaInterna = eventos.map((e) => ({ id: e.id, titulo: e.titulo, inicio: e.inicio, fim: e.fim }));
        } catch (err) {
          resultado.agendaInterna = { erro: err.message };
        }
      }

      if (contexto.config.agendarClinicorp) {
        try {
          const paciente = await clinicorp.findPatient(tenantId, { phone: contexto.numero });
          // o campo do id do paciente varia (Id/PersonId/PatientId, conforme a config da
          // clinica) - tenta os nomes conhecidos em vez de travar num so
          const patientId = paciente?.Id ?? paciente?.PersonId ?? paciente?.PatientId ?? paciente?.id;
          if (!patientId) {
            resultado.clinicorp = { mensagem: 'Nenhum paciente encontrado no Clinicorp com esse telefone - nao da pra checar historico la.' };
          } else {
            const [agendamentos, statusList] = await Promise.all([
              clinicorp.listAppointments(tenantId, { patientId, from, to, includeCanceled: 'X' }),
              obterStatusAgendamento(tenantId),
            ]);
            const statusPorId = new Map(statusList.map((s) => [String(s.id), s.Description]));
            resultado.clinicorp = agendamentos.map((a) => ({
              // id incluido de proposito - e o que cancelar_agendamento precisa pra cancelar
              // esse agendamento especifico depois, sem confundir com outro do mesmo contato
              id: a.id,
              data: a.date?.slice(0, 10),
              de: a.fromTime,
              ate: a.toTime,
              // status resolvido (ex: "8-Faltou", "4-Atendido") - mais confiavel que so olhar
              // cancelado, que so cobre cancelamento explicito, nao falta registrada depois
              status: statusPorId.get(String(a.StatusId)) || null,
              cancelado: a.Canceled === 'X',
              motivoCancelamento: a.Canceled === 'X' ? a.CancelReason : undefined,
              categoria: a.CategoryDescription,
              // so os agendamentos criados pela PROPRIA IA podem ser cancelados por ela; os da equipe nao
              criadoPelaIA: a.CategoryDescription === CATEGORIA_IA,
            }));
          }
        } catch (err) {
          resultado.clinicorp = { erro: err.message };
        }
      }

      return resultado;
    }

    if (name === 'cancelar_agendamento') {
      if (!input.clinicorpId && !input.agendaInternaId) {
        return { erro: 'Nao foi informado nenhum id de agendamento pra cancelar - use verificar_comparecimento primeiro pra achar o id certo.' };
      }
      const resultado = {};
      if (input.clinicorpId) {
        try {
          // TRAVA: a IA nunca cancela agendamento feito pela equipe humana - so os que ela mesma criou
          if (!(await agendamentoCriadoPelaIA(tenantId, contexto.numero, input.clinicorpId))) {
            resultado.clinicorp = { ok: false, bloqueado: true, erro: 'Esse agendamento foi feito pela EQUIPE (atendente), nao pela IA - NAO posso cancelar nem alterar. Diga ao contato que uma atendente vai cuidar disso e NAO afirme que foi cancelado.' };
            return resultado;
          }
          await clinicorp.cancelAppointment(tenantId, { id: input.clinicorpId });
          resultado.clinicorp = { ok: true };
        } catch (err) {
          resultado.clinicorp = { ok: false, erro: err.message };
        }
      }
      if (input.agendaInternaId) {
        try {
          await agenda.cancelarEvento(tenantId, input.agendaInternaId);
          resultado.agendaInterna = { ok: true };
        } catch (err) {
          resultado.agendaInterna = { ok: false, erro: err.message };
        }
      }
      // cancelou: os lembretes da consulta desse contato param
      if (resultado.clinicorp?.ok || resultado.agendaInterna?.ok) lembretesConsulta.cancelarConsultasDoContato(tenantId, contexto.numero, contexto.instancia).catch(() => {});
      return resultado;
    }

    if (name === 'criar_agendamento') {
      const config = contexto.config;
      contexto.mexeuNaAgenda = true;

      // regra de negocio que vale pros dois destinos: nunca marcar no passado - checa server
      // side, nao confia so na IA calcular certo a partir do "agora" do prompt
      const inicioData = new Date(input.inicio);
      if (Number.isNaN(inicioData.getTime())) return { erro: `Data/hora de inicio invalida: "${input.inicio}"` };
      if (inicioData.getTime() <= Date.now()) {
        return { erro: 'Esse horario ja passou (ou e agora mesmo) - so da pra marcar pra um horario no futuro.' };
      }

      const resultado = {};

      if (config.agendarClinicorp) {
        try {
          let medico;
          try {
            medico = await resolverMedico(tenantId, input.medico);
          } catch (err) {
            // modo PRE-agendamento: o profissional e so uma anotacao pra atendente confirmar - nome que nao existe no Clinicorp
            // (ex: equipe do laboratorio) nao pode impedir o registro nem a ida do card pra Pre-agendamento
            if (config.agendamentoDiretoClinicorp !== false || !String(input.medico || '').trim()) throw err;
            medico = { id: null, name: String(input.medico).trim() };
          }
          const data = input.inicio.slice(0, 10);
          const de = input.inicio.slice(11, 16);
          const ate = input.fim.slice(11, 16);

          // DISPONIBILIDADE REAL no Clinicorp (trava no codigo, nao so no prompt): nunca marca em dia bloqueado/fechado/feriado nem em horario fora da agenda aberta
          let disp;
          try {
            disp = await clinicorp.disponibilidade(tenantId, { from: data, to: data });
          } catch (err) {
            throw new Error(`Nao consegui conferir a disponibilidade no Clinicorp agora (${err.message}) - NAO marquei. Avise o contato que uma atendente confirma o horario.`);
          }
          if (disp.configurado) {
            const dia = disp.dias.find((d) => d.data === data);
            if (!dia) throw new Error(`O dia ${data.split('-').reverse().join('/')} NAO esta disponivel no Clinicorp (bloqueado, fechado ou feriado) - NAO marquei. Consulte clinicorp_dias_e_horarios_disponiveis e ofereca outro dia.`);
            if (dia.horarios && !dia.horarios.includes(de)) throw new Error(`O horario ${de} NAO esta livre no dia ${data.split('-').reverse().join('/')} (horarios livres: ${dia.horarios.join(', ')}) - NAO marquei. Ofereca um desses horarios.`);
          } else if (config.agendamentoDiretoClinicorp !== false) {
            throw new Error('Nao da pra marcar direto no Clinicorp: o codigo de acesso do Agendamento Online nao esta configurado, entao nao ha como conferir dias bloqueados. NAO marquei - registre so como pre-agendamento/preferencia e diga que uma atendente confirma.');
          }

          // olha quem ja esta marcado com esse medico nesse dia, pra checar duplicidade e o
          // limite de 2 pessoas diferentes no mesmo horario antes de tentar criar de verdade
          // trava anti-duplicidade: acha o cadastro pelo telefone (vincula o agendamento a ele em vez de criar outro
          // cadastro pelo nome) e nao marca de novo quem ja tem consulta futura
          let patientIdFinal = input.patientId || undefined;
          let guardaFalhou = null;
          if (!input.permitirOutroAgendamento) {
            let conf = patientIdFinal ? { status: 'encontrado', patientId: patientIdFinal } : await acharPacienteClinicorp(tenantId, { telefone: input.pacienteTelefone || contexto.numero });
            if (conf.status === 'erro') guardaFalhou = conf.erro;
            if (conf.status === 'encontrado' && !patientIdFinal) {
              // telefone compartilhado (mae agendando pro filho): so vincula/confere o cadastro do MESMO nome de quem esta sendo agendado
              const mesmo = conf.candidatos.find((c) => nomesCombinam(nomeCadastro(c.paciente), input.pacienteNome));
              conf = mesmo ? { status: 'encontrado', patientId: mesmo.patientId } : { status: 'nao_encontrado' };
            }
            if (conf.status === 'encontrado') {
              patientIdFinal = conf.patientId;
              try {
                const futuros = (await agendamentosDoPaciente(tenantId, conf.patientId, { diasAtras: 0 })).filter((a) => !a.cancelado && a.futuro);
                if (futuros.length) {
                  contexto.mexeuNaAgenda = true;
                  // ja existe consulta real no Clinicorp: o card tem que estar em Agendado (senao ficava em outra coluna)
                  const cardAtual = await crm.obterContato(tenantId, contexto.numero, contexto.instancia).catch(() => null);
                  if (cardAtual && !['agendado', 'compareceu', 'comprou'].includes(cardAtual.etapa)) crm.marcarAgendado(tenantId, contexto.numero, contexto.instancia).catch((err) => console.error('Erro movendo card no CRM:', err.message));
                  resultado.clinicorp = { erro: `Esse paciente JA tem agendamento: ${futuros.map(resumoAg).join('; ')}. Nao criei outro. Avise o contato desse agendamento; se ele quiser mudar o horario, cancele o antigo (cancelar_agendamento, id ${futuros.map((a) => a.id).join('/')}) e crie o novo; se quiser um agendamento ADICIONAL de verdade, chame de novo com permitirOutroAgendamento: true.`, agendamentosExistentes: futuros };
                }
              } catch (err) { guardaFalhou = err.message; }
            }
            if (guardaFalhou && config.agendamentoDiretoClinicorp !== false) {
              resultado.clinicorp = { erro: `Nao consegui conferir se o paciente ja tem agendamento (${guardaFalhou}). Por seguranca nao criei nada - tente de novo em instantes ou avise que uma atendente conclui o agendamento.` };
            }
          }

          const doDia = resultado.clinicorp ? [] : await clinicorp.listAppointments(tenantId, { from: data, to: data });
          const domedico = medico.id == null ? [] : doDia.filter((a) => String(a.Dentist_PersonId) === String(medico.id));
          const mesmoHorario = domedico.filter((a) => a.fromTime === de);
          const nomeNovoPaciente = normalizarNome(input.pacienteNome);

          const jaTemEsseMesmoPaciente = mesmoHorario.some((a) => normalizarNome(a.PatientName) === nomeNovoPaciente);
          if (resultado.clinicorp) {
            // a trava acima ja respondeu (agendamento existente ou conferencia falhou)
          } else if (jaTemEsseMesmoPaciente) {
            resultado.clinicorp = { erro: `${input.pacienteNome} ja tem um agendamento marcado com ${medico.name} nesse mesmo horario - nao duplica.` };
          } else {
            const pacientesDiferentes = new Set(mesmoHorario.map((a) => normalizarNome(a.PatientName)));
            if (pacientesDiferentes.size >= 2) {
              resultado.clinicorp = { erro: `Esse horario com ${medico.name} ja tem 2 pessoas diferentes marcadas - escolha outro horario.` };
            } else if (config.agendamentoDiretoClinicorp === false) {
              // agendamento direto desligado - ja conferiu disponibilidade/duplicidade real
              // acima, mas nao cria o compromisso de verdade no Clinicorp; so devolve os dados
              // pra IA anunciar o PRE-agendamento e uma atendente humana confirmar depois
              resultado.clinicorp = { preAgendamento: true, medico: medico.name, data, de, ate, paciente: input.pacienteNome, telefone: input.pacienteTelefone || contexto.numero, resumo: input.resumo };
            } else {
              await clinicorp.createAppointment(tenantId, {
                patientId: patientIdFinal,
                patientName: input.pacienteNome,
                mobilePhone: input.pacienteTelefone || contexto.numero,
                date: data,
                fromTime: de,
                toTime: ate,
                dentistId: medico.id,
                categoryDescription: CATEGORIA_IA,
                notes: input.resumo,
              });
              resultado.clinicorp = { ok: true, medico: medico.name };
            }
          }
        } catch (err) {
          resultado.clinicorp = { erro: err.message };
        }
      }

      // modo so pre-agendar (Clinicorp com agendamento direto desligado): quem confirma e agenda de
      // verdade e a atendente humana - nao cria nada confirmado na agenda interna por cima disso
      const modoPreAgendar = config.agendarClinicorp && config.agendamentoDiretoClinicorp === false;
      if (config.agendarAgendaInterna && !modoPreAgendar) {
        try {
          // agenda interna e de uso pessoal (1 coisa de cada vez) - nunca sobrepoe outro
          // compromisso ja marcado, ao contrario do Clinicorp que aceita ate 2 pessoas
          const existentes = await agenda.listarEventos(tenantId, input.inicio, input.fim);
          const fimData = new Date(input.fim);
          const sobrepoe = existentes.some((e) => new Date(e.inicio) < fimData && new Date(e.fim) > inicioData);
          if (sobrepoe) {
            resultado.agendaInterna = { erro: 'Ja existe outro compromisso nesse horario na agenda interna - escolha outro horario.' };
          } else {
            // marcador no fim da descricao (nao aparece pro paciente, e so interno) - e o que
            // permite depois buscarUltimoAgendamentoPassado() achar de volta esse evento pelo
            // numero de WhatsApp, ja que a agenda interna nao tem campo proprio de contato
            const r = await agenda.criarEvento(tenantId, {
              titulo: `${input.pacienteNome}${input.medico ? ` - ${input.medico}` : ''}`,
              descricao: `${input.resumo}\n\n[contato:${contexto.numero}]`,
              inicio: input.inicio,
              fim: input.fim,
            });
            resultado.agendaInterna = { ok: true, id: r.id };
          }
        } catch (err) {
          resultado.agendaInterna = { erro: err.message };
        }
      }

      // acompanhamento ate o dia da consulta (Follow Up Inteligente > Lembretes da consulta) - confirmacao na hora
      // + lembretes por contagem regressiva. Best-effort e so se a clinica ligou; nunca quebra a resposta.
      if (resultado.clinicorp?.preAgendamento || resultado.clinicorp?.ok || resultado.agendaInterna?.ok) {
        lembretesConsulta.registrarConsulta(tenantId, {
          numero: contexto.numero, instancia: contexto.instancia, nome: input.pacienteNome, inicio: input.inicio, fim: input.fim,
          medico: resultado.clinicorp?.medico || input.medico, origem: resultado.clinicorp?.preAgendamento ? 'ia_pre' : 'ia',
        }).catch((err) => console.error('Erro registrando lembretes da consulta:', err.message));
      }

      // pula o card do contato no CRM - "Agendado" se algum dos destinos criou o compromisso DE
      // VERDADE, ou "Pre-agendado" se so ficou o pre-agendamento do Clinicorp (agendamento
      // direto desligado) sem nenhum agendamento real em paralelo. Best-effort, nunca deve
      // quebrar a resposta pro contato se o CRM falhar.
      if (resultado.clinicorp?.preAgendamento || resultado.clinicorp?.ok || resultado.agendaInterna?.ok) {
        nomeDoContato(tenantId, contexto).then((nome) => avisoLeads.avisar(tenantId, 'agendamento', { nome: nome || input.pacienteNome, numero: contexto.numero, instancia: contexto.instancia, quando: input.inicio, resumo: input.resumo }))
          .catch((err) => console.error('Erro avisando agendamento ao dono:', err.message));
      }
      if (resultado.clinicorp?.preAgendamento) {
        const { medico, data, de, ate, paciente, telefone, resumo } = resultado.clinicorp;
        crm.marcarPreAgendado(tenantId, contexto.numero, contexto.instancia, { medico, data, de, ate, paciente, telefone, resumo }).catch((err) => console.error('Erro movendo card no CRM:', err.message));
      } else if (resultado.clinicorp?.ok || resultado.agendaInterna?.ok) {
        crm.marcarAgendado(tenantId, contexto.numero, contexto.instancia).catch((err) => console.error('Erro movendo card no CRM:', err.message));
      }

      return resultado;
    }

    if (name === 'avisar_dono_do_lead') {
      if (!['quer_agendar', 'interesse'].includes(input.motivo)) return { erro: 'motivo invalido' };
      const nome = await nomeDoContato(tenantId, contexto);
      const r = await avisoLeads.avisar(tenantId, input.motivo, { nome, numero: contexto.numero, instancia: contexto.instancia, resumo: input.resumo });
      return { ok: true, avisado: r.enviado, observacao: r.enviado ? 'Dono avisado.' : 'Nao precisou avisar de novo (ja avisado ou aviso desligado). Siga a conversa normalmente.' };
    }

    if (name === 'criar_alerta_retorno') {
      await crm.definirRetorno(tenantId, { numero: contexto.numero, instancia: contexto.instancia }, { quando: input.quando, nota: input.motivo, origem: 'ia' });
      return { ok: true, retornoEm: input.quando };
    }

    if (name === 'enviar_arquivo_referencia') {
      const arq = Number(input.id) < 0 ? await tribo.obterArquivo(tenantId, -Number(input.id)) : await arquivos.obterArquivo(tenantId, input.id);
      if (!arq) return { erro: `arquivo com id ${input.id} nao encontrado` };
      await enviarArquivoParaContato(contexto.instancia, contexto.numero, arq);
      return { ok: true, mensagem: `Arquivo "${arq.nome_arquivo}" enviado.` };
    }
    return { erro: `ferramenta desconhecida: ${name}` };
  } catch (err) {
    return { erro: err.message };
  }
}

export async function enviarArquivoParaContato(instancia, numero, arquivo) {
  const base64 = arquivo.conteudo.toString('base64');
  if (arquivo.media_type.startsWith('audio/')) {
    await evolutionApi.enviarAudio(instancia, numero, base64);
    return;
  }
  const LIMITE_VIDEO_WHATSAPP = 16 * 1024 * 1024; // acima disso o WhatsApp recusa como video: vai como documento (o contato baixa e assiste)
  const mediatype = arquivo.media_type.startsWith('image/') ? 'image' : (arquivo.media_type.startsWith('video/') && arquivo.conteudo.length <= LIMITE_VIDEO_WHATSAPP) ? 'video' : 'document';
  await evolutionApi.enviarMidia(instancia, numero, {
    mediatype,
    mimetype: arquivo.media_type,
    media: base64,
    fileName: arquivo.nome_arquivo,
  });
}

// ---------- entendimento de midia recebida do contato (imagem/audio/video) ----------

async function entenderMidiaRecebida(instancia, mensagemBruta, tipo) {
  const { base64, mimetype } = await evolutionApi.baixarMidiaMensagem(instancia, mensagemBruta);
  const buffer = Buffer.from(base64, 'base64');

  if (tipo === 'image') {
    return { imagem: { data: base64, mediaType: mimetype || 'image/jpeg' } };
  }
  if (tipo === 'audio') {
    const texto = await transcrever(buffer, mimetype || 'audio/ogg');
    return { textoExtra: `\n\n[Audio do contato - transcricao]: "${texto || '(sem fala reconhecida)'}"` };
  }
  // video: sem extracao de quadro por enquanto - avisa a IA da limitacao em vez de fingir que viu
  return { textoExtra: '\n\n[O contato mandou um video - voce ainda nao consegue assistir video, so pode reconhecer que recebeu um]' };
}

// ---------- historico + contador de mensagens por contato ----------

// a API da Anthropic exige que todo tool_result tenha o tool_use correspondente na mensagem
// anterior - o corte por tamanho abaixo (slice por contagem) podia cortar bem no meio de um
// par tool_use/tool_result (mensagens adjacentes mas separadas: uma 'assistant', outra
// 'user'), deixando um tool_result orfao. A proxima chamada pra API entao quebrava com 400
// pra sempre nesse contato (mesmo bug ja corrigido no chat pessoal, ver cloudAgent.js). Essa
// funcao descarta qualquer tool_result cujo tool_use correspondente nao esteja mais no
// historico; se a mensagem ficar sem nenhum bloco depois disso, ela e descartada inteira.
function repararHistorico(history) {
  const abertos = new Set();
  const reparado = [];
  for (const msg of history) {
    if (msg.role === 'assistant') {
      reparado.push(msg);
      if (Array.isArray(msg.content)) {
        for (const b of msg.content) {
          if (b.type === 'tool_use') abertos.add(b.id);
        }
      }
      continue;
    }
    if (msg.role === 'user' && Array.isArray(msg.content)) {
      const blocosValidos = msg.content.filter((b) => {
        if (b.type !== 'tool_result') return true;
        const valido = abertos.has(b.tool_use_id);
        if (valido) abertos.delete(b.tool_use_id);
        return valido;
      });
      if (!blocosValidos.length) continue;
      reparado.push(blocosValidos.length === msg.content.length ? msg : { ...msg, content: blocosValidos });
      continue;
    }
    reparado.push(msg);
  }
  return reparado;
}

async function obterSessao(tenantId, numero) {
  if (!pool) return { history: [], contagem: 0, iniciadoEm: null, fatosAgendamento: null, fatosAgendamentoEm: null };
  await tabelasProntas;
  const { rows } = await pool.query(
    'SELECT history, contagem_mensagens, iniciado_em, updated_at, fatos_agendamento, fatos_agendamento_em FROM auto_atendimento_sessions WHERE tenant_id = $1 AND numero = $2',
    [tenantId, numero],
  );
  if (!rows.length) return { history: [], contagem: 0, iniciadoEm: null, fatosAgendamento: null, fatosAgendamentoEm: null };
  // repara aqui tambem: contatos que ja ficaram com um tool_result orfao salvo no banco (de
  // antes desse fix, ou de uma interrupcao a meio do loop) precisam disso pra sair do estado
  // quebrado, senao toda mensagem seguinte volta a falhar do mesmo jeito, pra sempre.
  return {
    history: repararHistorico(rows[0].history || []),
    contagem: rows[0].contagem_mensagens || 0,
    iniciadoEm: rows[0].iniciado_em,
    atualizadoEm: rows[0].updated_at,
    fatosAgendamento: rows[0].fatos_agendamento,
    fatosAgendamentoEm: rows[0].fatos_agendamento_em,
  };
}

const MAX_HISTORICO = 30;
async function salvarSessao(tenantId, numero, history, contagem) {
  if (!pool) return;
  const cortado = repararHistorico(history.length > MAX_HISTORICO ? history.slice(history.length - MAX_HISTORICO) : history);
  // NAO mexe em fatos_agendamento/fatos_agendamento_em aqui de proposito - quem atualiza esse
  // cache e salvarFatosAgendamento (so quando buscarUltimoAgendamentoPassado roda de verdade),
  // senao reescrever com o mesmo valor a cada mensagem enganaria o TTL do cache
  await pool.query(
    `INSERT INTO auto_atendimento_sessions (tenant_id, numero, history, contagem_mensagens, updated_at) VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (tenant_id, numero) DO UPDATE SET history = $3, contagem_mensagens = $4, updated_at = now()`,
    [tenantId, numero, JSON.stringify(cortado), contagem],
  );
}

async function salvarFatosAgendamento(tenantId, numero, fatos) {
  if (!pool) return;
  await pool.query(
    'UPDATE auto_atendimento_sessions SET fatos_agendamento = $3, fatos_agendamento_em = now() WHERE tenant_id = $1 AND numero = $2',
    [tenantId, numero, JSON.stringify(fatos)],
  );
}

// fora do horario de funcionamento: nao responde, mas guarda a mensagem no historico da IA (como
// turno do contato, sem contar como resposta) pra ela ver quando o horario abrir e o lead
// escrever de novo - igual ao Follow Up. Midia vira so um marcador de texto.
export async function guardarMensagemForaDoHorario(tenantId, numero, { texto, tipo }) {
  const conteudo = (texto || '').trim()
    || (tipo === 'image' ? '[o contato mandou uma imagem]' : tipo === 'audio' ? '[o contato mandou um audio]' : tipo === 'video' ? '[o contato mandou um video]' : '');
  if (!conteudo) return;
  const { history, contagem } = await obterSessao(tenantId, numero);
  history.push({ role: 'user', content: `${conteudo}
[mensagem recebida enquanto o atendimento estava indisponivel - ainda nao respondida]` });
  await salvarSessao(tenantId, numero, history, contagem);
  await pool.query('UPDATE auto_atendimento_sessions SET pendente_desde = COALESCE(pendente_desde, now()) WHERE tenant_id = $1 AND numero = $2', [tenantId, numero]);
}

// ---------- fila de quem escreveu fora do horario (respondido quando o horario abre) ----------

// pendentes mais velhos que isso sao descartados sem resposta - responder uma mensagem de 3
// dias atras como se fosse recente soaria estranho (ex: clinica fechada o fim de semana todo)
const PENDENTE_VALIDADE_HORAS = 48;

export async function listarTenantsComPendentes() {
  if (!pool) return [];
  await tabelasProntas;
  const { rows } = await pool.query('SELECT DISTINCT s.tenant_id FROM auto_atendimento_sessions s JOIN tenants t ON t.id = s.tenant_id WHERE s.pendente_desde IS NOT NULL AND (t.ativo OR t.super_admin)');
  return rows.map((r) => r.tenant_id);
}

export async function listarPendentes(tenantId) {
  const { rows } = await pool.query('SELECT numero, pendente_desde FROM auto_atendimento_sessions WHERE tenant_id = $1 AND pendente_desde IS NOT NULL ORDER BY pendente_desde ASC', [tenantId]);
  return rows;
}

export async function limparPendente(tenantId, numero) {
  await pool.query('UPDATE auto_atendimento_sessions SET pendente_desde = NULL WHERE tenant_id = $1 AND numero = $2', [tenantId, numero]);
}

// true se alguem (atendente humana pelo WhatsApp/CRM) ja mandou mensagem pra esse contato
// depois que ele ficou pendente - nesse caso a IA nao deve responder por cima
export async function pendenteJaRespondido(tenantId, numero, instancia, desde) {
  const nums = [numero, crm.varianteNonoDigito(numero)].filter(Boolean); // a resposta da equipe pode estar gravada no numero do card (outro formato)
  const { rows } = await pool.query("SELECT 1 FROM crm_mensagens WHERE tenant_id = $1 AND numero = ANY($2::text[]) AND instancia = $3 AND direcao = 'saida' AND criado_em > $4 LIMIT 1", [tenantId, nums, instancia, desde]);
  return rows.length > 0;
}

export function pendenteExpirado(desde) {
  return Date.now() - new Date(desde).getTime() > PENDENTE_VALIDADE_HORAS * 60 * 60 * 1000;
}

// botao "resetar historico" do painel: apaga a sessao de TODOS os leads do tenant de uma vez,
// entao a proxima mensagem de qualquer contato comeca do zero, como se fosse a primeira vez.
export async function resetarTodasSessoes(tenantId) {
  if (!pool) return { apagadas: 0 };
  await tabelasProntas;
  const { rowCount } = await pool.query('DELETE FROM auto_atendimento_sessions WHERE tenant_id = $1', [tenantId]);
  return { apagadas: rowCount };
}

// sweep periodico (chamado no boot do server.js, igual checarAcessosExpirados/checarTenantsParaPurgar):
// para tenants com reiniciar_apos_horas configurado, apaga a sessao de qualquer lead cuja
// ultima mensagem (updated_at) ja passou desse tanto de horas sem novidade - a proxima mensagem
// dele reinicia o atendimento do zero, sem precisar de acao manual.
export async function resetarSessoesInativas() {
  if (!pool) return { apagadas: 0 };
  await tabelasProntas;
  const { rows } = await pool.query(
    `SELECT tenant_id FROM auto_atendimento_config WHERE reiniciar_apos_horas IS NOT NULL AND reiniciar_apos_horas > 0`,
  );
  let apagadas = 0;
  for (const { tenant_id: tenantId } of rows) {
    const { rowCount } = await pool.query(
      `DELETE FROM auto_atendimento_sessions s USING auto_atendimento_config c
       WHERE s.tenant_id = $1 AND c.tenant_id = s.tenant_id
         AND s.updated_at < now() - (c.reiniciar_apos_horas || ' hours')::interval`,
      [tenantId],
    );
    apagadas += rowCount;
  }
  return { apagadas };
}

// classifica a descricao de status do Clinicorp (ex: "8-Faltou", "4-Atendido") num dos 4 baldes
// que o prompt sabe reagir - qualquer coisa que nao bater em nenhuma palavra-chave conhecida
// fica "incerto" de proposito (melhor perguntar pro contato do que a IA supor errado)
function classificarStatusAgendamento(statusDesc, cancelado) {
  if (cancelado) return 'cancelado';
  const s = (statusDesc || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (s.includes('falt')) return 'faltou';
  if (s.includes('atend') || s.includes('compare') || s.includes('realizad') || s.includes('concluid')) return 'compareceu';
  if (s.includes('cancel')) return 'cancelado';
  return 'incerto';
}

// varre os ultimos 60 dias (Clinicorp e/ou agenda interna, conforme o que estiver configurado)
// procurando o agendamento mais recente desse contato que JA PASSOU, pra alimentar o contexto
// automatico injetado no prompt (ver montarContextoTemporal) - e o mesmo dado que a ferramenta
// verificar_comparecimento devolve pra IA sob demanda, so que aqui roda sozinho, sem depender
// da IA lembrar de perguntar. Na agenda interna so da pra achar o evento certo porque
// criar_agendamento grava um marcador "[contato:NUMERO]" na descricao (ver runTool) - eventos
// criados antes desse marcador existir, ou criados manualmente sem o marcador, nao aparecem
// aqui (a agenda interna tambem nunca tem status de comparecimento, so o Clinicorp tem isso).
export async function buscarUltimoAgendamentoPassado(tenantId, numero, config) {
  const agora = new Date();
  const from = new Date(agora.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const to = agora.toISOString().slice(0, 10);
  const candidatos = [];

  if (config.agendarClinicorp) {
    try {
      const paciente = await clinicorp.findPatient(tenantId, { phone: numero });
      const patientId = paciente?.Id ?? paciente?.PersonId ?? paciente?.PatientId ?? paciente?.id;
      if (patientId) {
        const [agendamentosPaciente, statusList] = await Promise.all([
          clinicorp.listAppointments(tenantId, { patientId, from, to, includeCanceled: 'X' }),
          obterStatusAgendamento(tenantId),
        ]);
        const statusPorId = new Map(statusList.map((s) => [String(s.id), s.Description]));
        for (const a of agendamentosPaciente) {
          const dataStr = a.date?.slice(0, 10);
          const quando = new Date(`${dataStr}T${a.toTime || a.fromTime || '00:00'}:00`);
          if (!dataStr || Number.isNaN(quando.getTime()) || quando >= agora) continue;
          const statusDesc = statusPorId.get(String(a.StatusId)) || '';
          candidatos.push({
            origem: 'Clinicorp',
            data: dataStr,
            hora: a.fromTime,
            quando,
            statusTexto: a.Canceled === 'X' ? `Cancelado${a.CancelReason ? ` (${a.CancelReason})` : ''}` : (statusDesc || 'sem status registrado no Clinicorp'),
            status: classificarStatusAgendamento(statusDesc, a.Canceled === 'X'),
          });
        }
      }
    } catch { /* Clinicorp instavel/indisponivel - segue sem esse dado, nao quebra a resposta */ }
  }

  if (config.agendarAgendaInterna) {
    try {
      const marcador = `[contato:${numero}]`;
      const eventos = await agenda.listarEventos(tenantId, from, to);
      for (const e of eventos) {
        if (!e.descricao || !e.descricao.includes(marcador)) continue;
        const quando = new Date(e.fim || e.inicio);
        if (Number.isNaN(quando.getTime()) || quando >= agora) continue;
        candidatos.push({
          origem: 'agenda interna',
          data: (e.inicio || '').slice(0, 10),
          hora: (e.inicio || '').slice(11, 16),
          quando,
          statusTexto: 'sem confirmacao de comparecimento registrada no sistema',
          status: 'incerto',
        });
      }
    } catch { /* idem */ }
  }

  if (!candidatos.length) return { encontrado: false };
  candidatos.sort((a, b) => b.quando - a.quando);
  const { origem, data, hora, statusTexto, status } = candidatos[0];
  return { encontrado: true, origem, data, hora, statusTexto, status };
}

function instrucaoConformeStatusAgendamento(status) {
  if (status === 'faltou') {
    return 'Ele FALTOU nessa consulta (nao compareceu). Antes de qualquer outro assunto, pergunte com empatia (sem cobranca) o motivo da falta e direcione a conversa pra remarcar - priorize resgatar esse agendamento.';
  }
  if (status === 'compareceu') {
    return 'Ele COMPARECEU nessa consulta. Pergunte como foi a experiencia dele. Se ele ja fechou o tratamento, comemore e veja se precisa de mais alguma coisa. Se NAO fechou, descubra com cuidado o motivo (preco, duvida, indecisao, precisa pensar etc), quebre as objecoes com empatia e tente reengajar pra fechar.';
  }
  if (status === 'cancelado') {
    return 'Esse agendamento foi cancelado antes da data (nao trate como falta) - verifique se ele ainda tem interesse e, se sim, ofereça remarcar.';
  }
  return 'O sistema NAO tem confirmacao clara se ele compareceu ou faltou nessa consulta - NUNCA presuma nenhum dos dois. Antes de qualquer outro assunto, pergunte diretamente pro contato se ele compareceu, e so depois direcione a conversa (se faltou: busque remarcar com empatia; se compareceu: pergunte como foi e se fechou o tratamento).';
}

// monta o bloco de fatos que vai no FIM do prompt (fora do texto configuravel pelo usuario) -
// diferente do AVISO_DATAS_PASSADAS (que so instrui a IA a checar quando ELA perceber sozinha),
// isso aqui entrega o dado ja verificado de antemao, pra ela nunca depender de "lembrar" de
// checar nem de adivinhar a partir do historico da conversa. Reaproveita o cache salvo na
// sessao (TTL de 4h) pra nao bater na API do Clinicorp em toda mensagem - so busca de novo
// quando o cache expira ou ainda nao existe.
const TTL_CACHE_AGENDAMENTO_MS = 4 * 60 * 60 * 1000;
async function montarContextoTemporal(tenantId, numero, config, sessao, temConversaAnterior = false) {
  const temAgenda = config.agendarAgendaInterna || config.agendarClinicorp;
  if (!temAgenda) return { texto: '', fatosFrescos: undefined };

  const cacheValido = sessao.fatosAgendamento != null && sessao.fatosAgendamentoEm
    && (Date.now() - new Date(sessao.fatosAgendamentoEm).getTime()) < TTL_CACHE_AGENDAMENTO_MS;

  let fatos = cacheValido ? sessao.fatosAgendamento : undefined;
  let fatosFrescos;
  if (!cacheValido) {
    fatos = await buscarUltimoAgendamentoPassado(tenantId, numero, config).catch(() => undefined);
    // so grava no cache o que realmente conseguiu buscar - se deu erro/instabilidade, deixa
    // undefined pra tentar de novo na proxima mensagem em vez de "travar" um cache vazio
    if (fatos !== undefined) fatosFrescos = fatos;
  }

  let texto = '\n\nFATOS REAIS DESSA CONVERSA (ja conferidos no sistema - nunca invente nada diferente disso, e nunca diga que "nao tem acesso" a essa informacao, porque voce tem):';
  if (sessao.contagem === 0) {
    texto += temConversaAnterior
      ? '\n- Esse contato JA conversou com a clinica antes (veja a CONVERSA ANTERIOR abaixo): essa NAO e a primeira vez, continue de onde parou.'
      : '\n- Essa e a PRIMEIRA mensagem dessa conversa com esse contato.';
  } else if (sessao.iniciadoEm) {
    const dias = Math.floor((Date.now() - new Date(sessao.iniciadoEm).getTime()) / (24 * 60 * 60 * 1000));
    texto += dias >= 1 ? `\n- Essa conversa com esse contato comecou ha ${dias} dia(s).` : '\n- Essa conversa com esse contato comecou hoje mesmo.';
  }

  if (fatos?.encontrado) {
    texto += `\n- Agendamento anterior mais recente encontrado: ${fatos.data} as ${fatos.hora} (${fatos.origem}). Status no sistema: ${fatos.statusTexto}.`;
    texto += `\n- ${instrucaoConformeStatusAgendamento(fatos.status)}`;
  } else if (fatos && fatos.encontrado === false) {
    texto += '\n- Nao foi encontrado nenhum agendamento anterior desse contato nos ultimos 60 dias.';
  }

  return { texto, fatosFrescos };
}

// so entra no prompt quando o Clinicorp esta ativo E o agendamento direto foi DESLIGADO no
// painel - reforca a regra crucial de nunca prometer confirmacao, mesmo que o prompt
// customizado do usuario (editavel livremente) diga algo tipo "sempre confirme o horario"
function avisoAgendamentoClinicorp(config) {
  if (!config.agendarClinicorp || config.agendamentoDiretoClinicorp !== false) return '';
  if (config.faltoso) return AVISO_AGENDAMENTO_FALTOSO; // lead que faltou: mesmo pre-agendamento, mas com a formulacao combinada pro paciente
  return '\n\nIMPORTANTE sobre agendar no Clinicorp: o agendamento direto esta DESLIGADO pra essa clinica. Voce pode consultar disponibilidade normalmente (clinicorp_dias_e_horarios_disponiveis e clinicorp_consultar_agenda_medico) e combinar data/horario com o contato, mas criar_agendamento so registra um PRE-agendamento - NAO cria o compromisso de verdade no Clinicorp. Depois de chamar a ferramenta e ver preAgendamento:true no resultado, diga pro contato algo como "Show, deixei pré-agendado pra [data] às [hora] - uma de nossas atendentes vai te confirmar em breve por ligação ou WhatsApp." NUNCA diga que esta confirmado, marcado ou garantido - use sempre a palavra "pré-agendamento" e deixe claro que falta a confirmacao humana. Fluxo: quando o contato demonstrar que quer agendar, consulte os horarios livres reais, ofereca 2 ou 3 opcoes de dia/horario, e assim que ele escolher uma (e voce tiver o nome completo dele), chame criar_agendamento NA HORA - e isso que coloca o contato na coluna "Pré-agendamento" do CRM com dia/horario/medico anotados pra atendente confirmar. Nao deixe de chamar a ferramenta so porque nao vai ser confirmado agora.';
}

// aviso dinamico, colocado no FIM do prompt (maior prioridade/recencia) - o prompt customizado
// do usuario pode ter instrucoes gerais tipo "use uns emojis" (pensando em texto) que colidem
// com a regra de audio; como aqui a gente ja sabe ANTES de gerar se essa resposta especifica
// vai ser falada ou lida, da pra avisar a IA de forma inequivoca em vez de deixar ela adivinhar
const AVISO_RESPOSTA_EM_AUDIO = `\n\nATENCAO - ESTA RESPOSTA ESPECIFICA VAI SER CONVERTIDA EM AUDIO E OUVIDA EM VOZ ALTA (nao lida como texto). Isso PREVALECE sobre qualquer instrucao anterior sobre emoji/formatacao: NUNCA use emoji (nem um so, mesmo que o prompt acima peca), NUNCA use asterisco, #, _, markdown ou qualquer simbolo de formatacao - escreva so texto corrido, como se estivesse falando naturalmente em voz alta. Pode escrever hora ("14h", "14:30h") e valores em dinheiro ("R$ 1.500,00", "US$ 30,50") do jeito normal - o sistema ja converte tudo pra fala por extenso sozinho (ex: "14 horas e 30 minutos", "mil e quinhentos reais"), com "R$" sempre virando "reais" (nunca "real dolar") e "US$"/"$" sozinho virando "dolares".`;

// regra fixa no codigo (nao no prompt customizado do painel, que o usuario edita livremente) -
// garante objetividade mesmo que o prompt configurado nao mencione isso, ou peca o contrario.
// Contato de WhatsApp espera resposta rapida de ler/ouvir, nao um textao - especialmente em
// audio, onde cada segundo a mais cansa muito mais que na leitura.
const AVISO_OBJETIVIDADE = `\n\nSeja sempre objetiva e curta - va direto ao ponto na primeira frase, sem introducao nem enrolacao. Mantenha toda informacao util e necessaria, mas resuma de forma dinamica: entregue a conclusao/resposta direta primeiro, sem listar tudo em detalhe se nao for pedido. Respostas longas cansam quem esta lendo ou ouvindo no WhatsApp - poucas frases bem resolvidas valem mais que um paragrafo longo. So se estenda se o contato pedir mais detalhe explicitamente.`;

// regra fixa tambem (nao no prompt customizado) - so entra quando alguma agenda esta ativa
// (senao mencionaria uma ferramenta que nem existe nesse turno). O sistema ja rejeita no
// codigo qualquer NOVO agendamento numa data/hora que ja passou (ver criar_agendamento) - isso
// aqui cobre o outro lado: perceber quando o contato fala de algo que JA ACONTECEU (marcado
// antes) e investigar comparecimento em vez de so seguir a conversa como se nada tivesse
// passado, ou pior, tratar aquela data velha como se ainda fosse marcavel.
const AVISO_DATAS_PASSADAS = `\n\nSobre datas/agendamentos: nunca confirme ou trate como valido um agendamento numa data/hora que ja passou - o sistema rejeita automaticamente qualquer tentativa de marcar no passado, entao se o contato pedir isso, explique que precisa ser uma data futura e ja sugira alternativas. Alem disso, sempre que o contato mencionar uma data ou agendamento que ja passou, ou quando voce perceber (pelo contexto da conversa ou ao consultar a agenda) que ele tinha algo marcado numa data que ja passou, use a ferramenta verificar_comparecimento pra checar a agenda interna e o Clinicorp antes de continuar. Se dessa checagem nao ficar claro se ele compareceu ou faltou, pergunte diretamente pro contato ("voce chegou a comparecer nessa consulta?"). Se ele confirmar que faltou, ou se a falta parecer provavel, direcione a conversa pra oferecer um novo horario - nunca deixe barato nem ignore uma falta.

REGRA CRITICA sobre confirmar agendamento: so diga pro contato que o agendamento esta confirmado/marcado DEPOIS de chamar criar_agendamento e ver no resultado que o destino configurado voltou com "ok: true" - nunca diga "confirmado" ou "marcado" so porque decidiu marcar ou porque a conversa chegou nesse ponto, isso seria inventar um agendamento que nao existe de verdade. Se o resultado vier com erro, NUNCA finja sucesso pro contato - explique o problema (outro horario, tente de novo) ou avise que precisa verificar manualmente. Se o contato ainda nao tem cadastro de paciente no Clinicorp (confira com clinicorp_buscar_paciente antes de marcar pela primeira vez), pergunte nome completo e data de nascimento e cadastre de verdade com clinicorp_cadastrar_paciente antes de criar o agendamento - nunca deixe o cadastro incompleto ou pule essa etapa.

REGRA CRITICA sobre cancelar agendamento: voce SO pode cancelar agendamentos que VOCE MESMA criou (verificar_comparecimento mostra criadoPelaIA:true). Agendamento feito pela EQUIPE/atendente humana (criadoPelaIA:false) voce NUNCA cancela, remove nem altera - diga com educacao que uma atendente vai cuidar disso e nao afirme que foi cancelado. Para os que voce criou, voce TEM a ferramenta cancelar_agendamento. Fluxo: use verificar_comparecimento (com o periodo cobrindo a data do agendamento, que pode ser futura) pra achar o id certo, confirme com o contato qual agendamento exatamente se houver mais de um, chame cancelar_agendamento com esse id, e so confirme o cancelamento pro contato depois de ver ok:true no resultado.

REGRA CRITICA sobre evitar cadastro de paciente duplicado: a busca do Clinicorp por nome (clinicorp_buscar_paciente) exige o nome EXATO como esta cadastrado - um nome parecido mas nao identico (ex: contato diz "Vivekananda Silva" mas o cadastro real e "Vivekananda Francisco da Silva Filho") NAO aparece na busca, entao "nao encontrado" nao significa necessariamente que o contato e paciente novo. Por isso, antes de cadastrar um paciente novo (clinicorp_cadastrar_paciente), SEMPRE pergunte diretamente pro contato "voce ja e paciente da clinica ou seria seu primeiro cadastro?" - se ele disser que ja e paciente, peça o nome completo EXATO (ou telefone que costuma usar) e tente a busca de novo antes de criar um cadastro novo. So cadastre quando o contato confirmar que e cliente/paciente novo.

REGRA CRITICA sobre agendar e confirmar (Clinicorp): assim que o contato demonstrar interesse em agendar, ou falar de confirmar, remarcar ou "minha consulta", va direto ao agendamento sem enrolar e, ANTES de oferecer horario, chame clinicorp_situacao_do_paciente. Se ele ja tiver agendamento futuro, traga essa informacao (dia, horario e profissional) e pergunte se quer confirmar, remarcar ou marcar outro - nunca ofereca horario novo como se nao houvesse nada marcado e nunca crie um segundo agendamento por conta propria. Se ja for paciente, use o patientId encontrado - nunca cadastre de novo. O sistema tambem barra no codigo cadastro duplicado e agendamento duplicado: se uma ferramenta devolver aviso de duplicidade ou erro de conferencia, siga o que o aviso diz, nao tente contornar e nunca afirme que "nao tem agendamento" quando a consulta ao Clinicorp falhou. Ao falar de agendamentos, mostre so os do proprio contato; se o cadastro so foi achado pelo nome (telefone diferente), confirme a data de nascimento antes de revelar qualquer dado.

REGRA CRITICA sobre disponibilidade (Clinicorp): ANTES de oferecer qualquer dia ou horario, e antes de marcar, chame clinicorp_dias_e_horarios_disponiveis e ofereca SOMENTE dias e horarios que aparecerem la. Dia que nao aparece esta bloqueado, fechado ou feriado: nunca ofereca nem marque nele, mesmo que o paciente peca - explique com educacao e ofereca outro dia. Se a ferramenta falhar ou devolver configurado:false, nao ofereca horario especifico como disponivel: anote a preferencia do contato e diga que uma atendente confirma a disponibilidade. O sistema tambem barra no codigo qualquer agendamento em dia bloqueado.`;

// O system prompt sai em DOIS blocos pra dar pra usar prompt caching (ver docs da Anthropic: o
// cache e um casamento de prefixo - qualquer byte diferente no inicio invalida tudo que vem
// depois). O bloco 1 so tem o que NAO muda de uma mensagem pra outra (prompt do painel + regras
// fixas) e leva cache_control: as ferramentas + esse bloco (~maior parte do que se reenvia a cada
// chamada) passam a ser lidos a ~10% do preco normal, e o prefixo e compartilhado entre TODOS os
// contatos do mesmo tenant. TTL de 1h porque o intervalo medio entre mensagens de contatos
// diferentes (~6 min) passa dos 5 min do cache padrao. O bloco 2 guarda tudo que varia por
// chamada (hora de agora, fatos da conversa, avisos de audio/retomada) - NUNCA colocar conteudo
// dinamico no bloco 1, senao o cache quebra em silencio e a conta volta ao normal.
export function systemBlocos(config, { vaiSerAudio, temAgenda, contextoTemporalTexto = '', retomarPendente = false, retomadaRetorno = null, agora = new Date() }) {
  const hoje = agora.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', year: 'numeric', month: '2-digit', day: '2-digit' });
  const agoraHora = agora.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit' });
  let fixo = `${config.prompt}\n\nVoce pode receber do contato texto, audio (chega ja transcrito), imagem (voce ve de verdade) ou video (voce so sabe que recebeu, ainda nao consegue assistir).`;
  fixo += AVISO_OBJETIVIDADE;
  if (temAgenda) fixo += AVISO_DATAS_PASSADAS;
  fixo += avisoAgendamentoClinicorp(config);
  fixo += AVISO_ALERTA_RETORNO;

  const diaSemana = agora.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', weekday: 'long' });
  let dinamico = `Agora sao ${agoraHora} de ${diaSemana}, ${hoje} (fuso horario de Maceio/Brasil, UTC-03:00). Use isso pra calcular qualquer data/hora de agendamento - nunca chute.`;
  dinamico += contextoTemporalTexto;
  if (retomarPendente) dinamico += AVISO_RETOMADA;
  if (retomadaRetorno) dinamico += AVISO_RETORNO;
  // o aviso de audio fica por ultimo de proposito (maior prioridade/recencia, ver comentario dele)
  if (vaiSerAudio) dinamico += AVISO_RESPOSTA_EM_AUDIO;

  return [
    { type: 'text', text: fixo, cache_control: { type: 'ephemeral', ttl: '1h' } },
    { type: 'text', text: dinamico },
  ];
}

// rede de seguranca no CODIGO (nao so no prompt) - mesmo que a IA "esqueça" a instrucao, isso
// garante que nenhum audio saia com emoji falado por extenso, simbolo de markdown lido em voz
// alta, "14h"/"14:00h" sem converter, ou moeda ambigua ("R$"/"$" lidos junto como "real dolar")
const REGEX_EMOJI = /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}️‍]/gu;
// valor no formato BR: ate 3 digitos, grupos de milhar separados por ponto, virgula decimal
// opcional - "247.011,90", "1.500,00", "50", "5,20" etc
const REGEX_VALOR_BR = '-?\\d{1,3}(?:\\.\\d{3})*(?:,\\d{1,2})?';
export function prepararTextoParaAudio(texto) {
  return texto
    .replace(REGEX_EMOJI, '')
    .replace(/\*\*|__|##+|`+/g, '')
    // moeda: "R$ 247.011,90" -> "duzentos e quarenta e sete mil e onze reais e noventa
    // centavos" (por extenso, concordando singular/plural de real/reais e centavo/centavos) -
    // a ordem importa (R$ antes de US$ antes do $ solto), senao o "$" de "R$"/"US$" seria pego
    // pela regra generica do "$" sozinho antes de chegar na regra certa
    .replace(new RegExp(`R\\$\\s*(${REGEX_VALOR_BR})`, 'gi'), (_, valor) => moedaPorExtenso(valor, 'real', 'reais'))
    .replace(new RegExp(`US\\$\\s*(${REGEX_VALOR_BR})`, 'gi'), (_, valor) => moedaPorExtenso(valor, 'dólar', 'dólares'))
    .replace(new RegExp(`\\$\\s*(${REGEX_VALOR_BR})`, 'g'), (_, valor) => moedaPorExtenso(valor, 'dólar', 'dólares'))
    // "R$"/"US$"/"$" que sobrou sem numero valido na frente (raro) - ainda assim nunca deixa o
    // simbolo cru: vira so a palavra da moeda
    .replace(/R\$\s*/gi, 'Real ')
    .replace(/US\$\s*/gi, 'Dolar ')
    .replace(/\$\s*/g, 'Dolar ')
    // hora: "8h", "08h", "8h30", "8h:30", "08:30h" etc - qualquer numero de 1-2 digitos junto de
    // "h" (com ou sem ":") significa horas, e a segunda parte (se tiver) sao os minutos
    .replace(/(?<![:\d])\b(\d{1,2}):00h?\b/g, '$1 horas')
    .replace(/(?<![:\d])\b(\d{1,2}):(\d{2})h?\b/g, '$1 horas e $2 minutos')
    .replace(/(?<![:\d])\b(\d{1,2})h:(\d{2})\b/g, '$1 horas e $2 minutos')
    .replace(/(?<![:\d])\b(\d{1,2})h00\b/g, '$1 horas')
    .replace(/(?<![:\d])\b(\d{1,2})h(\d{2})\b/g, '$1 horas e $2 minutos')
    .replace(/(?<![:\d])\b(\d{1,2})h\b/g, '$1 horas')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const MAX_RODADAS_FERRAMENTA = 5;

function decidirSeAudio(config, novaContagem, tipo) {
  return (
    (config.audioSeReceberAudio && tipo === 'audio') ||
    (config.frequenciaAudio > 0 && novaContagem % config.frequenciaAudio === 0)
  );
}

// consulta rapida (sem gerar nada) pra saber com antecedencia se a PROXIMA resposta desse
// contato vai ser audio ou texto - usada pelo servidor pra ja mostrar o indicador de presenca
// certo ("digitando" ou "gravando audio") antes mesmo de comecar a pensar na resposta
export async function preverVaiSerAudio(tenantId, numero, tipo) {
  const config = await obterConfig(tenantId);
  if (!config.ativo) return false;
  const { contagem } = await obterSessao(tenantId, numero);
  return decidirSeAudio(config, contagem + 1, tipo);
}

const AVISO_ALERTA_RETORNO = '\n\nSe o contato disser que precisa de um tempo, vai pensar, quer conversar com alguem antes ou pedir pra falar de novo em outro dia/horario: NAO encerre a conversa. Pergunte qual dia e horario ele prefere ser procurado (se ele ainda nao disse), calcule a data/hora a partir do "agora", chame criar_alerta_retorno e confirme pra ele quando voce vai chamar. Nesse dia/horario o sistema te acorda sozinho pra retomar a conversa.';

const AVISO_RETORNO = '\n\nCONTEXTO: chegou o dia/horario de retorno combinado com esse contato (veja a mensagem de aviso do sistema no fim do historico - ela NAO foi escrita pelo contato). Escreva AGORA a primeira mensagem retomando o assunto de onde pararam, de forma natural e curta, sem soar cobranca (ex: "oi, tudo bem? voce tinha pedido pra falarmos hoje sobre..."). Nao cite o aviso do sistema.';

const AVISO_RETOMADA = '\n\nCONTEXTO: o contato escreveu enquanto o atendimento estava indisponivel (fora do horario ou fora do ar - as mensagens estao no fim do historico, marcadas como "ainda nao respondida") e so agora o horario abriu. Responda a elas de uma vez, de forma natural - pode mencionar de leve que viu a mensagem so agora (ex: "bom dia, vi sua mensagem de ontem a noite"), sem se desculpar demais nem repetir o marcador.';

// tipo: 'text' | 'image' | 'audio' | 'video' (o que o CONTATO mandou, se nao for so texto)
// semAudio: canal que nao toca nota de voz gerada (Instagram) - a resposta sai sempre em texto
export async function processarMensagem(tenantId, numero, instancia, { texto, tipo, mensagemBruta, retomarPendente = false, retomadaRetorno = null, semAudio = false }) {
  let config = await obterConfig(tenantId);
  if (!config.ativo || !config.prompt) throw new Error('Auto atendimento nao esta ativo.');
  // Tribo de Agentes: com o CRC ligado, o papel dele (e as instrucoes que o dono ensinou) entra no fim do prompt enquanto o lead esta nas etapas do CRC. Vazio = nada muda.
  const papelCRC = await tribo.blocoDoCRC(tenantId, numero, instancia).catch(() => '');
  if (papelCRC) config = { ...config, prompt: `${config.prompt}\n\n${papelCRC}` };

  let imagemRecebida = null;
  let textoFinal = texto || '';
  if (tipo && tipo !== 'text') {
    try {
      const entendido = await entenderMidiaRecebida(instancia, mensagemBruta, tipo);
      if (entendido.imagem) imagemRecebida = entendido.imagem;
      if (entendido.textoExtra) textoFinal += entendido.textoExtra;
    } catch (err) {
      textoFinal += `\n\n[Nao consegui processar a midia que o contato mandou: ${err.message}]`;
    }
  }
  if (!textoFinal.trim() && !imagemRecebida && !retomarPendente && !retomadaRetorno) return null;

  const sessao = await obterSessao(tenantId, numero);
  const { history, contagem } = sessao;
  const conteudoUsuario = imagemRecebida
    ? [
        ...(textoFinal.trim() ? [{ type: 'text', text: textoFinal.trim() }] : []),
        { type: 'image', source: { type: 'base64', media_type: imagemRecebida.mediaType, data: imagemRecebida.data } },
      ]
    : textoFinal.trim();
  // retomarPendente: a(s) mensagem(ns) do lead ja estao no historico (guardadas fora do
  // horario) - so gera a resposta, sem empilhar outro turno do usuario
  if (retomadaRetorno) {
    // turno sintetico (nao e mensagem do contato) pra IA ter o que "responder" e escrever a
    // primeira mensagem da retomada - marcado de forma explicita no historico
    history.push({ role: 'user', content: `[AVISO DO SISTEMA - nao foi o contato que escreveu] Chegou a data/hora de retorno combinada com esse contato.${retomadaRetorno.nota ? ` Anotacao do que ficou pendente: ${retomadaRetorno.nota}.` : ''} Retome a conversa agora.` });
  } else if (!retomarPendente) history.push({ role: 'user', content: conteudoUsuario });

  // decide ANTES de gerar se essa resposta vai por audio - sempre que o contato mandou audio
  // (se a opcao estiver ligada), ou a cada N mensagens (cadencia configurada). Precisa saber
  // isso agora (nao so depois) pra poder avisar a IA no proprio prompt desta chamada.
  const novaContagem = contagem + 1;
  const vaiSerAudio = semAudio ? false : decidirSeAudio(config, novaContagem, tipo);

  const listaArquivos = await arquivos.listarArquivos(tenantId);
  if (papelCRC) listaArquivos.push(...await tribo.arquivosDoCRCParaIA(tenantId).catch(() => [])); // biblioteca do agente CRC (ids negativos)
  // lead em "Nao compareceu": reaquece e fecha PRE-agendamento (a atendente confirma) - mesmo com o agendamento direto do Clinicorp ligado
  const faltoso = await contatoEhFaltoso(tenantId, numero, instancia).catch(() => false);
  const configTurno = faltoso ? { ...config, faltoso: true, ...(config.agendarClinicorp ? { agendamentoDiretoClinicorp: false } : {}) } : config;
  const TOOLS = montarTools(configTurno, listaArquivos);
  const contexto = { tenantId, instancia, numero, config: configTurno };
  // sem memoria da IA sobre esse contato (importado do WhatsApp, atendido pela equipe antes ou sessao apagada): traz o historico do CRM
  // DESLIGADO a pedido do dono (2026-12-01): a IA nao le mais o historico antigo do CRM pra "entender" conversas antigas - gerava erro
  // (respostas sobre assuntos de dias atras, mensagens fora de hora). Ela usa so a conversa desta sessao.
  const conversaAnterior = ''; // era: blocoConversaAnterior (sessao nova) / blocoConversaDesdeUltimaVez (sessao existente) - ambos desligados
  const contextoTemporal = await montarContextoTemporal(tenantId, numero, config, sessao, !!conversaAnterior);
  // anotacoes da equipe sobre o paciente entram no bloco DINAMICO (nao quebra o cache do bloco fixo)
  const notasEquipe = await crm.notasParaIA(tenantId, { numero, instancia }).catch(() => '');
  // lead reativado pelo Follow Up (modo resgate): mantem a postura de descobrir/quebrar a objecao e remarcar
  const posturaResgate = await followUp.posturaResgate(tenantId, numero, instancia).catch(() => '');
  const system = systemBlocos(configTurno, {
    vaiSerAudio,
    temAgenda: !!(config.agendarClinicorp || config.agendarAgendaInterna),
    contextoTemporalTexto: contextoTemporal.texto + notasEquipe + posturaResgate + (faltoso ? blocoPosturaFaltoso() : '') + conversaAnterior,
    retomarPendente,
    retomadaRetorno,
  });

  // thinking adaptive + effort medio: sem isso, o modelo as vezes gasta o max_tokens inteiro
  // "pensando" internamente (bloco thinking) e nao sobra nada pro texto de verdade da resposta
  // (stop_reason=max_tokens, zero texto) - mesmo bug encontrado no chat pessoal (cloudAgent.js),
  // aqui seria ainda pior: o contato do WhatsApp ficaria sem resposta nenhuma ("travado").
  const configClaude = { model: 'claude-sonnet-5-5', max_tokens: 4096, thinking: { type: 'adaptive' }, output_config: { effort: 'medium' }, system, tools: TOOLS, _uso: { tenantId, modulo: 'auto-atendimento' } };
  let response = await anthropic.messages.create({ ...configClaude, messages: history });
  creditoRestabelecido(); // chamada a IA deu certo - se os creditos tinham acabado, voltaram
  let rounds = 0;
  while (response.stop_reason === 'tool_use' && rounds < MAX_RODADAS_FERRAMENTA) {
    history.push({ role: 'assistant', content: response.content });
    const toolResults = [];
    for (const block of response.content.filter((b) => b.type === 'tool_use')) {
      const result = await runTool(block.name, block.input, contexto);
      toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(result) });
    }
    history.push({ role: 'user', content: toolResults });
    response = await anthropic.messages.create({ ...configClaude, messages: history });
    rounds += 1;
  }

  // REDE DE SEGURANCA: a resposta afirma que o (pre-)agendamento foi feito, mas neste turno a IA nao mexeu na agenda (nao chamou
  // criar_agendamento) - entao nada foi registrado e o card nao vai pra Pre-agendamento. Uma unica rodada de correcao, so se o card
  // ainda nao esta em Pre-agendado/Agendado (evita refazer o que ja existe).
  if ((configTurno.agendarClinicorp || configTurno.agendarAgendaInterna) && !contexto.mexeuNaAgenda && response.stop_reason !== 'tool_use') {
    const textoAtual = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    if (AFIRMA_AGENDAMENTO.test(textoAtual)) {
      const card = await crm.obterContato(tenantId, numero, instancia).catch(() => null);
      if (card && !['pre_agendado', 'agendado', 'compareceu', 'comprou'].includes(card.etapa)) {
        console.warn(`[auto-atendimento] tenant ${tenantId}: resposta afirmou agendamento sem chamar criar_agendamento - pedindo correcao`);
        history.push({ role: 'assistant', content: response.content });
        history.push({ role: 'user', content: '[AVISO DO SISTEMA - nao foi o contato que escreveu] Sua resposta afirmou que o agendamento/pre-agendamento foi feito, mas voce NAO chamou criar_agendamento neste turno, entao NADA foi registrado. Se ja estao definidos nome, profissional, dia e hora que o contato escolheu, chame criar_agendamento agora e so depois confirme com base no resultado. Se faltar algum dado, NAO afirme que agendou: peca o dado que falta. Se voce so estava informando uma consulta que JA existia, mantenha a resposta anterior sem chamar nada.' });
        response = await anthropic.messages.create({ ...configClaude, messages: history });
        let rodadasExtra = 0;
        while (response.stop_reason === 'tool_use' && rodadasExtra < MAX_RODADAS_FERRAMENTA) {
          history.push({ role: 'assistant', content: response.content });
          const resultados = [];
          for (const block of response.content.filter((b) => b.type === 'tool_use')) {
            const result = await runTool(block.name, block.input, contexto);
            resultados.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(result) });
          }
          history.push({ role: 'user', content: resultados });
          response = await anthropic.messages.create({ ...configClaude, messages: history });
          rodadasExtra += 1;
        }
      }
    }
  }

  const respostaTexto = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()
    || 'Desculpa, nao consegui formular uma resposta agora - pode repetir de outro jeito?';
  history.push({ role: 'assistant', content: respostaTexto });

  await salvarSessao(tenantId, numero, history, novaContagem);
  // respondido de verdade agora - nada mais pendente pra esse contato
  await pool.query('UPDATE auto_atendimento_sessions SET pendente_desde = NULL WHERE tenant_id = $1 AND numero = $2', [tenantId, numero]);
  if (contextoTemporal.fatosFrescos !== undefined) {
    await salvarFatosAgendamento(tenantId, numero, contextoTemporal.fatosFrescos);
  }

  return { texto: respostaTexto, respondeComAudio: vaiSerAudio };
}

// sintetiza e manda a resposta como nota de voz; se der qualquer erro, quem chamou deve cair
// pra texto (nunca deixar o contato sem resposta nenhuma por causa disso). Passa pelo filtro
// de seguranca (prepararTextoParaAudio) mesmo que o prompt/aviso dinamico ja tenham pedido pra
// IA nao usar emoji/markdown - garante o resultado mesmo se ela nao seguir 100%.
export async function enviarRespostaEmAudio(instancia, numero, texto) {
  // voz padrao oficial da Lumia (Azure) quando configurada; senao Kokoro - se nenhum dos dois existir
  // lanca erro e quem chamou cai pra texto
  const { audioBase64 } = await synthesizeSpeechLumia(prepararTextoParaAudio(texto), {
    kokoro: synthesizeSpeechKokoro,
    gemini: async () => { throw new Error('nenhum motor de voz configurado para o WhatsApp'); },
  });
  await evolutionApi.enviarAudio(instancia, numero, audioBase64);
}
