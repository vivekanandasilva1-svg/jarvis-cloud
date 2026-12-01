// Continuidade da conversa: quando a IA do Auto Atendimento ainda nao tem memoria de um contato (conversa
// importada do WhatsApp, atendida pela equipe antes da IA ligar, ou sessao apagada), ela recebe junto o
// historico recente que ja esta no CRM - assim entende o assunto e continua de onde parou em vez de se
// apresentar como se fosse a primeira mensagem.
import { pool } from './db.js';
import * as crm from './crm.js';

const FUSO = 'America/Maceio';
const MAX_MENSAGENS = 40;
const MAX_CARACTERES = 7000;
const MAX_POR_MENSAGEM = 400;

const quando = (d) => new Date(d).toLocaleString('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// todasEntradasFinais: tira TODAS as ultimas mensagens do contato (usado quando elas ja estao no historico da IA);
// senao tira so as que acabaram de chegar (ultimos 5 min) - essas a IA recebe como a mensagem atual
export async function blocoConversaAnterior(tenantId, numero, instancia, { todasEntradasFinais = false } = {}) {
  if (!pool) return '';
  const variante = crm.varianteNonoDigito(numero);
  const { rows } = await pool.query(
    `SELECT direcao, texto, criado_em FROM crm_mensagens
      WHERE tenant_id = $1 AND instancia = $2 AND numero = ANY($3::text[]) AND criado_em > now() - interval '90 days' AND COALESCE(texto, '') <> ''
      ORDER BY criado_em DESC LIMIT 80`,
    [tenantId, instancia, variante ? [numero, variante] : [numero]],
  );
  const msgs = rows.reverse(); // da mais antiga pra mais nova
  while (msgs.length && msgs[msgs.length - 1].direcao === 'entrada'
    && (todasEntradasFinais || Date.now() - new Date(msgs[msgs.length - 1].criado_em).getTime() < 5 * 60 * 1000)) msgs.pop();
  if (!msgs.length) return '';

  const linhas = [];
  let total = 0;
  for (const m of msgs.slice(-MAX_MENSAGENS).reverse()) { // da mais nova pra tras, ate estourar o limite
    const texto = String(m.texto).replace(/\s+/g, ' ').trim().slice(0, MAX_POR_MENSAGEM);
    const linha = `[${quando(m.criado_em)}] ${m.direcao === 'entrada' ? 'Contato' : 'Clinica'}: ${texto}`;
    if (total + linha.length > MAX_CARACTERES && linhas.length) break;
    total += linha.length;
    linhas.push(linha);
  }
  linhas.reverse();
  return '\n\nCONVERSA ANTERIOR COM ESSE CONTATO (aconteceu antes desta sessao - com a equipe ou com voce -, da mais antiga pra mais recente; "Clinica" = nossas mensagens):\n'
    + linhas.join('\n')
    + '\n\nCOMO USAR ISSO: continue a conversa de onde ela parou. NAO se apresente de novo, NAO repita o que ja foi dito ou oferecido e respeite o que a equipe ja combinou (horario, valor, orientacao). '
    + 'Se a pessoa retomou um assunto, responda a partir dele. Fotos, audios e documentos antigos aparecem so como [imagem], [audio], [documento]: voce sabe que existiram, mas nao ve o conteudo.';
}

// Sessao que JA existe (a IA tem memoria do contato), mas a equipe (humano, pelo WhatsApp do celular ou pelo CRM) conversou com
// o contato DEPOIS da ultima vez que a IA falou: essa parte nao esta na memoria da IA. Sem isso ela responde "do zero" ao que a
// equipe ja tratou (ex: horario combinado e confirmado pela recepcao). Devolve '' quando a equipe nao falou nada nesse intervalo.
export async function blocoConversaDesdeUltimaVez(tenantId, numero, instancia, desde, { todasEntradasFinais = false } = {}) {
  if (!pool || !desde) return '';
  const variante = crm.varianteNonoDigito(numero);
  const numeros = variante ? [numero, variante] : [numero];
  const { rows: equipe } = await pool.query(
    `SELECT 1 FROM crm_mensagens WHERE tenant_id = $1 AND instancia = $2 AND numero = ANY($3::text[]) AND direcao = 'saida' AND autor = 'humano' AND criado_em > $4 LIMIT 1`,
    [tenantId, instancia, numeros, desde],
  );
  if (!equipe.length) return '';
  const { rows } = await pool.query(
    `SELECT direcao, autor, texto, criado_em FROM crm_mensagens
      WHERE tenant_id = $1 AND instancia = $2 AND numero = ANY($3::text[]) AND criado_em > ($4::timestamptz - interval '2 hours') AND COALESCE(texto, '') <> ''
      ORDER BY criado_em DESC LIMIT 40`,
    [tenantId, instancia, numeros, desde],
  );
  const msgs = rows.reverse();
  while (msgs.length && msgs[msgs.length - 1].direcao === 'entrada'
    && (todasEntradasFinais || Date.now() - new Date(msgs[msgs.length - 1].criado_em).getTime() < 5 * 60 * 1000)) msgs.pop();
  if (!msgs.length) return '';
  const linhas = [];
  let total = 0;
  for (const m of msgs.reverse()) {
    const texto = String(m.texto).replace(/\s+/g, ' ').trim().slice(0, MAX_POR_MENSAGEM);
    const quem = m.direcao === 'entrada' ? 'Contato' : m.autor === 'humano' ? 'Equipe (humano)' : 'Clinica (voce/IA)';
    const linha = `[${quando(m.criado_em)}] ${quem}: ${texto}`;
    if (total + linha.length > MAX_CARACTERES && linhas.length) break;
    total += linha.length;
    linhas.push(linha);
  }
  linhas.reverse();
  return '\n\nATUALIZACAO: A EQUIPE FALOU COM ESSE CONTATO DEPOIS DA SUA ULTIMA RESPOSTA (isso NAO esta na sua memoria da conversa; da mais antiga pra mais recente):\n'
    + linhas.join('\n')
    + '\n\nCOMO USAR ISSO: o que a equipe combinou, confirmou ou respondeu vale e ja esta resolvido - NAO refaca a abordagem, NAO se apresente de novo, NAO pergunte de novo o que ja foi respondido. Respostas curtas do contato (ex: "ok", "melhor", "pode ser", "sim") respondem a ULTIMA pergunta ou proposta feita pela equipe/clinica, nao a um assunto novo. Continue a partir do ponto em que a equipe parou.';
}
