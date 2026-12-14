// Criacao de campanha PAUSADA para o app Sonar Digital Lumia (fase 3b). E o unico lugar onde o Sonar ESCREVE no Meta, e so com TRAVAS:
//   - so em contas liberadas de proposito (SONAR_DIGITAL_ESCRITA_CONTAS); qualquer outra conta e recusada
//   - TUDO nasce com status PAUSED (campanha, conjunto e anuncios): este modulo nunca envia ACTIVE e nunca ativa nada
//   - orcamento diario limitado (SONAR_DIGITAL_ESCRITA_MAX, padrao R$ 300) e conferido aqui de novo (nao so no app)
//   - se qualquer etapa falhar, a campanha criada ate ali e APAGADA (nada fica pela metade)
//   - mesma chave de idempotencia = mesmo resultado (um clique duplo nao cria duas campanhas)
// Os dados ja chegam decididos e aprovados pelo dono no Sonar Digital; aqui so se valida de novo e se executa.

const TIPOS_LOCAL = ['city', 'subcity', 'neighborhood', 'region'];
const GENEROS = { todos: undefined, mulheres: [2], homens: [1] };
export const MAX_DIARIO_PADRAO = 300;
const erro = (m, status = 400) => { const e = new Error(m); e.status = status; return e; };
const txt = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function validarCriacao(b = {}, { maxDiario = MAX_DIARIO_PADRAO } = {}) {
  if (b.objetivo !== 'mensagens') throw erro('Por enquanto só dá para criar campanhas de mensagens no WhatsApp.');
  const conta = String(b.conta || ''); if (!/^act_\d{3,20}$/.test(conta)) throw erro('Conta inválida.');
  const nome = txt(b.nome, 120); if (nome.length < 8 || !nome.startsWith('Sonar | ')) throw erro('Nome inválido: campanhas do Sonar começam com "Sonar | ".');
  const orcamento = Number(b.orcamentoDiario);
  if (!Number.isFinite(orcamento) || orcamento < 10) throw erro('Orçamento diário mínimo: R$ 10,00.');
  if (orcamento > maxDiario) throw erro(`Orçamento diário acima do limite de segurança da Lumia (R$ ${maxDiario},00).`);
  const l = b.local || {}; const chave = String(l.chave || '').replace(/\D/g, '');
  if (!chave || !TIPOS_LOCAL.includes(l.tipo)) throw erro('Local inválido.');
  let raioKm = null;
  if (l.tipo === 'city') { raioKm = Math.round(Number(l.raioKm)); if (!(raioKm >= 17 && raioKm <= 80)) throw erro('Raio inválido: para cidade o Meta aceita de 17 a 80 km.'); }
  const p = b.publico || {}; const idadeMin = Math.round(Number(p.idadeMin)); const idadeMax = Math.round(Number(p.idadeMax));
  if (!(idadeMin >= 18 && idadeMax <= 65 && idadeMin < idadeMax)) throw erro('Idade inválida.');
  if (!(p.genero in GENEROS)) throw erro('Gênero inválido.');
  const advantage = p.advantage !== false; // padrao: publico Advantage+ (idade vira sugestao); false = controle rigido de idade
  const paginaId = String(b.paginaId || '').replace(/\D/g, ''); if (!paginaId) throw erro('Página inválida.');
  const videoId = String(b.videoId || '').replace(/\D/g, ''); if (!videoId) throw erro('Escolha o vídeo do anúncio.');
  const whatsapp = String(b.whatsapp || '').replace(/\D/g, ''); if (whatsapp && !/^55\d{10,11}$/.test(whatsapp)) throw erro('WhatsApp inválido.');
  const anuncios = (Array.isArray(b.anuncios) ? b.anuncios : []).slice(0, 4).map((a) => ({ titulo: txt(a?.titulo, 40), textoPrincipal: txt(a?.textoPrincipal, 300), descricao: txt(a?.descricao, 60) })).filter((a) => a.titulo && a.textoPrincipal);
  if (!anuncios.length) throw erro('Faltam os textos dos anúncios.');
  return { conta, nome, orcamento: Math.round(orcamento * 100) / 100, local: { chave, tipo: l.tipo, raioKm }, publico: { idadeMin, idadeMax, genero: p.genero, advantage }, paginaId, videoId, whatsapp: whatsapp || null, anuncios };
}

// regiao -> bloco de geo_locations do Meta
export function geoLocations(local) {
  const alvo = { key: local.chave };
  if (local.tipo === 'city') return { cities: [{ key: local.chave, radius: local.raioKm, distance_unit: 'kilometer' }], location_types: ['home', 'recent'] };
  if (local.tipo === 'subcity') return { subcities: [alvo], location_types: ['home', 'recent'] };
  if (local.tipo === 'neighborhood') return { neighborhoods: [alvo], location_types: ['home', 'recent'] };
  return { regions: [alvo], location_types: ['home', 'recent'] };
}

const NUMERO_RECUSADO = /whatsapp|phone number|n[uú]mero/i;
const SEM_PERMISSAO = /\(#(10|200|3|278|294)\)|does not have permission|permiss[aã]o|not authorized|capability/i;
// diz ao dono o que fazer quando o Meta recusa por falta de permissao do acesso conectado
export function dicaDePermissao(mensagem, etapa) {
  if (!SEM_PERMISSAO.test(String(mensagem))) return '';
  return etapa === 'campanha' || etapa === 'conjunto'
    ? ' → O acesso conectado à Lumia para esta conta não tem permissão de CRIAR campanhas. No Gerenciador de Negócios (Configurações > Usuários > Usuários do sistema), dê ao usuário do sistema controle total / "Gerenciar campanhas" desta conta de anúncio.'
    : ' → O acesso conectado não tem permissão sobre a PÁGINA do anúncio. No Gerenciador de Negócios, atribua a página ao usuário do sistema com a tarefa "Criar anúncios".';
}

// deps: { ler(conta, path, query), escrever(conta, path, body), apagar(conta, id) } - ligados ao token da conta (so a conta liberada)
export async function criarCampanhaPausada(deps, v) {
  const avisos = []; const criados = { campanha: null, conjunto: null, anuncios: [] }; let etapa = 'preparo';
  const desfazer = async () => { if (criados.campanha) { try { await deps.apagar(v.conta, criados.campanha); } catch (e) { console.error(`[sonar-digital] nao consegui apagar a campanha ${criados.campanha} apos falha: ${String(e.message).slice(0, 120)}`); } } };
  try {
    // capa do video (o anuncio com video precisa de uma imagem de capa)
    etapa = 'video';
    const video = await deps.ler(v.conta, `/${v.videoId}`, { fields: 'picture' });
    if (!video?.picture) throw erro('Não consegui a capa desse vídeo. Escolha outro vídeo.', 422);
    etapa = 'campanha';
    const campanha = await deps.escrever(v.conta, `/${v.conta}/campaigns`, { name: v.nome, objective: 'OUTCOME_ENGAGEMENT', status: 'PAUSED', special_ad_categories: [], is_adset_budget_sharing_enabled: false });
    criados.campanha = campanha.id;
    // Advantage+ audience: o Meta so aceita controle de idade MINIMA ate 25 e MAXIMA 65; a faixa pedida entra como SUGESTAO (age_range).
    const adv = v.publico.advantage;
    const targeting = { geo_locations: geoLocations(v.local), targeting_automation: { advantage_audience: adv ? 1 : 0 } };
    if (adv) {
      targeting.age_min = Math.min(v.publico.idadeMin, 25); targeting.age_max = 65;
      if (v.publico.idadeMin !== targeting.age_min || v.publico.idadeMax !== 65) { targeting.age_range = [v.publico.idadeMin, v.publico.idadeMax]; avisos.push(`Com o público Advantage+ a idade de ${v.publico.idadeMin} a ${v.publico.idadeMax} anos vai como SUGESTÃO ao Meta (ele pode mostrar para fora dessa faixa). Para controle rígido de idade, desligue o Advantage+.`); }
    } else { targeting.age_min = v.publico.idadeMin; targeting.age_max = v.publico.idadeMax; }
    if (GENEROS[v.publico.genero]) targeting.genders = GENEROS[v.publico.genero];
    const corpoConjunto = (comNumero) => ({
      name: `${v.nome} | Conjunto`, campaign_id: campanha.id, daily_budget: String(Math.round(v.orcamento * 100)), billing_event: 'IMPRESSIONS', optimization_goal: 'CONVERSATIONS',
      bid_strategy: 'LOWEST_COST_WITHOUT_CAP', destination_type: 'WHATSAPP', status: 'PAUSED', targeting,
      promoted_object: { page_id: v.paginaId, ...(comNumero ? { whatsapp_phone_number: `+${v.whatsapp}` } : {}) },
    });
    etapa = 'conjunto';
    let conjunto;
    try { conjunto = await deps.escrever(v.conta, `/${v.conta}/adsets`, corpoConjunto(!!v.whatsapp)); }
    catch (e) {
      if (!v.whatsapp || !(NUMERO_RECUSADO.test(`${e.message} ${e.meta?.mensagemUsuario || ''}`) || e.meta?.subcodigo === 1487246)) throw e; // numero nao ligado a pagina: tenta com o WhatsApp da propria pagina
      avisos.push('O Meta não aceitou esse número de WhatsApp (ele precisa estar ligado à página). Usei o WhatsApp que já está ligado à página.');
      conjunto = await deps.escrever(v.conta, `/${v.conta}/adsets`, corpoConjunto(false));
    }
    criados.conjunto = conjunto.id;
    for (let i = 0; i < v.anuncios.length; i++) {
      const a = v.anuncios[i];
      etapa = `criativo ${i + 1}`;
      const criativo = await deps.escrever(v.conta, `/${v.conta}/adcreatives`, {
        name: `${v.nome} | Criativo ${i + 1}`,
        object_story_spec: { page_id: v.paginaId, video_data: { video_id: v.videoId, image_url: video.picture, message: a.textoPrincipal, title: a.titulo, ...(a.descricao ? { link_description: a.descricao } : {}), call_to_action: { type: 'WHATSAPP_MESSAGE', value: { app_destination: 'WHATSAPP' } } } },
      });
      etapa = `anuncio ${i + 1}`;
      const anuncio = await deps.escrever(v.conta, `/${v.conta}/ads`, { name: `${v.nome} | Anúncio ${i + 1}`, adset_id: conjunto.id, creative: { creative_id: criativo.id }, status: 'PAUSED' });
      criados.anuncios.push({ id: anuncio.id, nome: `${v.nome} | Anúncio ${i + 1}` });
    }
    return { campanhaId: criados.campanha, conjuntoId: criados.conjunto, anuncios: criados.anuncios, status: 'PAUSED', avisos };
  } catch (err) {
    await desfazer(); // nada fica pela metade
    const detalhe = err.meta ? [err.meta.tituloUsuario, err.meta.mensagemUsuario].filter(Boolean).join(' — ') + (err.meta.subcodigo ? ` [subcódigo ${err.meta.subcodigo}]` : '') : '';
    if (!err.status) { const e = new Error(`O Meta recusou a criação (etapa: ${etapa}): ${String(err.message).slice(0, 300)}${detalhe ? ` | ${detalhe.slice(0, 400)}` : ''}${dicaDePermissao(err.message, etapa)}`); e.status = 422; e.desfeito = !!criados.campanha; throw e; }
    err.desfeito = !!criados.campanha; throw err;
  }
}
