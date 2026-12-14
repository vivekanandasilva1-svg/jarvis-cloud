// Criacao de campanha PAUSADA para o app Sonar Digital Lumia (fase 3b). E o unico lugar onde o Sonar ESCREVE no Meta, e so com TRAVAS:
//   - so em contas liberadas de proposito (SONAR_DIGITAL_ESCRITA_CONTAS); qualquer outra conta e recusada
//   - TUDO nasce com status PAUSED (campanha, conjunto e anuncios): este modulo nunca envia ACTIVE e nunca ativa nada
//   - orcamento diario limitado (SONAR_DIGITAL_ESCRITA_MAX, padrao R$ 300) e conferido aqui de novo (nao so no app)
//   - se qualquer etapa falhar, a campanha criada ate ali e APAGADA (nada fica pela metade)
//   - mesma chave de idempotencia = mesmo resultado (um clique duplo nao cria duas campanhas)
// Criativos aceitos (fase 3c): video que ja esta na conta, VIDEO NOVO (o Meta baixa de um link temporario do Sonar), IMAGEM NOVA (bytes) e POST DO INSTAGRAM.
// Midia nova so entra na conta aqui, DEPOIS da aprovacao do dono: o upload faz parte da criacao pausada.
// Os dados ja chegam decididos e aprovados pelo dono no Sonar Digital; aqui so se valida de novo e se executa.

const TIPOS_LOCAL = ['city', 'subcity', 'neighborhood', 'region'];
const GENEROS = { todos: undefined, mulheres: [2], homens: [1] };
export const MAX_DIARIO_PADRAO = 300;
export const MAX_IMAGEM_BYTES = 10 * 1024 * 1024;
const HOSTS_MIDIA_PADRAO = ['sonardigital.lumia-marketing.com'];
const IMAGENS = ['image/jpeg', 'image/png'];
const erro = (m, status = 400) => { const e = new Error(m); e.status = status; return e; };
const txt = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// criativo escolhido: { tipo: 'video_conta' | 'video_novo' | 'imagem_nova' | 'instagram', ... } (aceita o formato antigo { videoId })
export function validarCriativo(b = {}, { hostsMidia = HOSTS_MIDIA_PADRAO } = {}) {
  const c = b.criativo || (b.videoId ? { tipo: 'video_conta', videoId: b.videoId } : null);
  if (!c) throw erro('Escolha o criativo do anúncio (vídeo, imagem ou post do Instagram).');
  const ids = (v) => String(v || '').replace(/\D/g, '');
  if (c.tipo === 'video_conta') { const videoId = ids(c.videoId); if (!videoId) throw erro('Escolha o vídeo do anúncio.'); return { tipo: 'video_conta', videoId }; }
  if (c.tipo === 'video_novo') {
    let u; try { u = new URL(String(c.fileUrl || '')); } catch { throw erro('Link do vídeo inválido.'); }
    if (u.protocol !== 'https:' || !hostsMidia.includes(u.hostname) || !u.pathname.startsWith('/m/')) throw erro('O vídeo precisa vir do endereço do Sonar Digital.');
    return { tipo: 'video_novo', fileUrl: u.toString(), nome: txt(c.nome, 80) || 'Vídeo Sonar' };
  }
  if (c.tipo === 'imagem_nova') {
    const mime = String(c.mime || ''); const base64 = String(c.base64 || '');
    if (!IMAGENS.includes(mime) || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length < 100) throw erro('Imagem inválida (use JPG ou PNG).');
    if (Math.floor(base64.length * 0.75) > MAX_IMAGEM_BYTES) throw erro('Imagem acima de 10 MB.');
    return { tipo: 'imagem_nova', mime, base64, nome: txt(c.nome, 80) || 'Imagem Sonar' };
  }
  if (c.tipo === 'instagram') {
    const mediaId = ids(c.mediaId); const instagramId = ids(c.instagramId); if (!mediaId || !instagramId) throw erro('Post do Instagram inválido.');
    return { tipo: 'instagram', mediaId, instagramId };
  }
  throw erro('Tipo de criativo inválido.');
}

export function validarCriacao(b = {}, { maxDiario = MAX_DIARIO_PADRAO, hostsMidia } = {}) {
  if (b.objetivo !== 'mensagens' && b.objetivo !== 'leads') throw erro('Objetivo inválido: use mensagens no WhatsApp ou cadastros (formulário).');
  const formularioId = b.objetivo === 'leads' ? String(b.formularioId || '').replace(/\D/g, '') : '';
  if (b.objetivo === 'leads' && !formularioId) throw erro('Escolha o formulário de cadastro.');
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
  const criativo = validarCriativo(b, { hostsMidia });
  const whatsapp = String(b.whatsapp || '').replace(/\D/g, ''); if (whatsapp && !/^55\d{10,11}$/.test(whatsapp)) throw erro('WhatsApp inválido.');
  const anuncios = (Array.isArray(b.anuncios) ? b.anuncios : []).slice(0, 4).map((a) => ({ titulo: txt(a?.titulo, 40), textoPrincipal: txt(a?.textoPrincipal, 300), descricao: txt(a?.descricao, 60) })).filter((a) => a.titulo && a.textoPrincipal);
  if (!anuncios.length && criativo.tipo !== 'instagram') throw erro('Faltam os textos dos anúncios.'); // post do Instagram usa o texto do proprio post
  return { conta, nome, orcamento: Math.round(orcamento * 100) / 100, local: { chave, tipo: l.tipo, raioKm }, publico: { idadeMin, idadeMax, genero: p.genero, advantage }, paginaId, criativo, objetivo: b.objetivo, formularioId, whatsapp: whatsapp || null, anuncios };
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
  const leads = v.objetivo === 'leads'; const avisos = []; const criados = { campanha: null, conjunto: null, anuncios: [], video: null }; let etapa = 'preparo';
  const dormir = deps.dormir || ((ms) => new Promise((ok) => setTimeout(ok, ms))); const esperaMaxMs = deps.esperaVideoMs ?? 240000; const c = v.criativo;
  const desfazer = async () => { if (criados.video) { try { await deps.apagar(v.conta, criados.video); } catch { /* o video enviado fica na biblioteca, sem custo */ } } if (criados.campanha) { try { await deps.apagar(v.conta, criados.campanha); } catch (e) { console.error(`[sonar-digital] nao consegui apagar a campanha ${criados.campanha} apos falha: ${String(e.message).slice(0, 120)}`); } } };
  try {
    // capa do video ja existente (o anuncio com video precisa de uma imagem de capa)
    if (leads && deps.formularios) { // o formulario precisa ser dessa pagina e estar ativo
      etapa = 'formulario'; const fs = await deps.formularios(v.conta, v.paginaId);
      const f = (fs.formularios || []).find((x) => String(x.id) === v.formularioId);
      if (!f) throw erro('Esse formulário não existe nessa página (ou o acesso conectado não alcança).', 422);
      if (f.status && f.status !== 'ACTIVE') throw erro('Esse formulário não está ativo.', 422);
    }
    let video = null;
    if (c.tipo === 'video_conta') {
      etapa = 'video';
      video = await deps.ler(v.conta, `/${c.videoId}`, { fields: 'picture' });
      if (!video?.picture) throw erro('Não consegui a capa desse vídeo. Escolha outro vídeo.', 422);
    }
    etapa = 'campanha';
    const campanha = await deps.escrever(v.conta, `/${v.conta}/campaigns`, { name: v.nome, objective: v.objetivo === 'leads' ? 'OUTCOME_LEADS' : 'OUTCOME_ENGAGEMENT', status: 'PAUSED', special_ad_categories: [], is_adset_budget_sharing_enabled: false });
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
      name: `${v.nome} | Conjunto`, campaign_id: campanha.id, daily_budget: String(Math.round(v.orcamento * 100)), billing_event: 'IMPRESSIONS', optimization_goal: leads ? 'LEAD_GENERATION' : 'CONVERSATIONS',
      bid_strategy: 'LOWEST_COST_WITHOUT_CAP', destination_type: leads ? 'ON_AD' : 'WHATSAPP', status: 'PAUSED', targeting,
      promoted_object: { page_id: v.paginaId, ...(!leads && comNumero ? { whatsapp_phone_number: `+${v.whatsapp}` } : {}) },
    });
    etapa = 'conjunto';
    let conjunto;
    try { conjunto = await deps.escrever(v.conta, `/${v.conta}/adsets`, corpoConjunto(!leads && !!v.whatsapp)); }
    catch (e) {
      if (leads || !v.whatsapp || !(NUMERO_RECUSADO.test(`${e.message} ${e.meta?.mensagemUsuario || ''}`) || e.meta?.subcodigo === 1487246)) throw e; // numero nao ligado a pagina: tenta com o WhatsApp da propria pagina
      avisos.push('O Meta não aceitou esse número de WhatsApp (ele precisa estar ligado à página). Usei o WhatsApp que já está ligado à página.');
      conjunto = await deps.escrever(v.conta, `/${v.conta}/adsets`, corpoConjunto(false));
    }
    criados.conjunto = conjunto.id;
    // midia nova entra na conta AGORA (so depois da aprovacao e depois da campanha e do conjunto terem sido aceitos)
    let imagemHash = null; let videoIdFinal = c.videoId || null;
    if (c.tipo === 'video_novo') {
      etapa = 'envio do vídeo';
      const up = await deps.escrever(v.conta, `/${v.conta}/advideos`, { file_url: c.fileUrl, name: c.nome, title: c.nome });
      criados.video = up.id; videoIdFinal = up.id;
      etapa = 'processamento do vídeo';
      let pronto = false; const limite = Date.now() + esperaMaxMs;
      while (Date.now() <= limite) {
        const st = await deps.ler(v.conta, `/${up.id}`, { fields: 'status' });
        const situacao = st?.status?.video_status;
        if (situacao === 'ready') { pronto = true; break; }
        if (situacao === 'error') throw erro('O Meta não conseguiu processar esse vídeo. Tente outro arquivo (MP4 ou MOV).', 422);
        await dormir(5000);
      }
      if (!pronto) throw erro('O Meta demorou demais para processar o vídeo. Tente de novo em alguns minutos.', 422);
      video = await deps.ler(v.conta, `/${up.id}`, { fields: 'picture' });
      if (!video?.picture) throw erro('Não consegui a capa do vídeo enviado.', 422);
    }
    if (c.tipo === 'imagem_nova') {
      etapa = 'envio da imagem';
      const up = await deps.escrever(v.conta, `/${v.conta}/adimages`, { bytes: c.base64 });
      imagemHash = Object.values(up?.images || {})[0]?.hash;
      if (!imagemHash) throw erro('O Meta não devolveu a imagem enviada.', 422);
    }
    const CTA = leads ? { type: 'SIGN_UP', value: { lead_gen_form_id: v.formularioId } } : { type: 'WHATSAPP_MESSAGE', value: { app_destination: 'WHATSAPP' } };
    const quantidade = c.tipo === 'instagram' ? 1 : v.anuncios.length;
    for (let i = 0; i < quantidade; i++) {
      const a = v.anuncios[i] || {};
      etapa = `criativo ${i + 1}`;
      let corpoCriativo;
      if (c.tipo === 'instagram') corpoCriativo = { name: `${v.nome} | Criativo ${i + 1}`, object_id: v.paginaId, instagram_user_id: c.instagramId, source_instagram_media_id: c.mediaId, call_to_action: CTA };
      else if (c.tipo === 'imagem_nova') corpoCriativo = { name: `${v.nome} | Criativo ${i + 1}`, object_story_spec: { page_id: v.paginaId, link_data: { image_hash: imagemHash, link: leads ? 'http://fb.me/' : 'https://api.whatsapp.com/send', message: a.textoPrincipal, name: a.titulo, ...(a.descricao ? { description: a.descricao } : {}), call_to_action: CTA } } };
      else corpoCriativo = { name: `${v.nome} | Criativo ${i + 1}`, object_story_spec: { page_id: v.paginaId, video_data: { video_id: videoIdFinal, image_url: video.picture, message: a.textoPrincipal, title: a.titulo, ...(a.descricao ? { link_description: a.descricao } : {}), call_to_action: CTA } } };
      const criativo = await deps.escrever(v.conta, `/${v.conta}/adcreatives`, corpoCriativo);
      etapa = `anuncio ${i + 1}`;
      const anuncio = await deps.escrever(v.conta, `/${v.conta}/ads`, { name: `${v.nome} | Anúncio ${i + 1}`, adset_id: conjunto.id, creative: { creative_id: criativo.id }, status: 'PAUSED' });
      criados.anuncios.push({ id: anuncio.id, nome: `${v.nome} | Anúncio ${i + 1}` });
    }
    return { campanhaId: criados.campanha, conjuntoId: criados.conjunto, anuncios: criados.anuncios, status: 'PAUSED', criativo: c.tipo, ...(criados.video ? { videoEnviadoId: criados.video } : {}), ...(imagemHash ? { imagemHash } : {}), avisos };
  } catch (err) {
    await desfazer(); // nada fica pela metade
    const detalhe = err.meta ? [err.meta.tituloUsuario, err.meta.mensagemUsuario].filter(Boolean).join(' — ') + (err.meta.subcodigo ? ` [subcódigo ${err.meta.subcodigo}]` : '') : '';
    if (!err.status) { const e = new Error(`O Meta recusou a criação (etapa: ${etapa}): ${String(err.message).slice(0, 300)}${detalhe ? ` | ${detalhe.slice(0, 400)}` : ''}${dicaDePermissao(err.message, etapa)}${err.meta?.subcodigo === 1815089 ? ` → O administrador da página precisa aceitar os Termos de Cadastros (uma vez): https://www.facebook.com/ads/leadgen/tos?page_id=${v.paginaId}` : ''}`); e.status = 422; e.desfeito = !!criados.campanha; throw e; }
    err.desfeito = !!criados.campanha; throw err;
  }
}
