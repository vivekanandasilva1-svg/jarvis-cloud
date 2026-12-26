// Portas da Yumi (roteirista do dono no Oca Digital Lumia), no mesmo roteador /api/oca e com a MESMA chave (OCA_API_KEY) do resto:
//   POST /api/oca/yumi       conversa com respostas longas e anexos (imagem/PDF); modelo FIXO, teto de tokens, tamanho e uso
//   POST /api/oca/pesquisar  pesquisa na web (redes sociais, bibliotecas de anuncios da Meta e do Google) e devolve achados COM LINK REAL
//   POST /api/oca/imagem     criativo de imagem em alta resolucao (ate 4K) pelo Gemini
// Uma chave vazada nunca vira torneira aberta: modelo e ferramentas de busca sao escolhidos AQUI, com limites por minuto e por dia.
const MODELO = 'claude-sonnet-5-5';
const FUSO = 'America/Sao_Paulo';
const DOMINIOS = {
  redes: ['instagram.com', 'tiktok.com', 'youtube.com', 'facebook.com'],
  bibliotecas: ['facebook.com', 'adstransparency.google.com'],
};
// so_videos: a busca e a escolha ficam restritas a UM video ou anuncio por link (nunca perfil, pagina, hashtag ou lista)
const DOMINIOS_VIDEO = ['instagram.com/reel', 'tiktok.com', 'youtube.com/shorts', 'youtube.com/watch', 'facebook.com/reel', 'facebook.com/watch', 'facebook.com/ads/library'];
export function linkDeVideo(u) {
  let x; try { x = new URL(String(u)); } catch { return false; }
  const h = x.hostname.toLowerCase().replace(/^(www|m|web)\./, ''); const p = x.pathname;
  if (h === 'instagram.com') return /^\/(?:[\w.]+\/)?(reel|reels|tv)\/[\w-]{5,}/.test(p);
  if (h === 'tiktok.com') return /^\/@[\w.-]+\/video\/\d+/.test(p);
  if (h === 'youtube.com') return /^\/shorts\/[\w-]{6,}/.test(p) || (p === '/watch' && /^[\w-]{6,}$/.test(x.searchParams.get('v') || ''));
  if (h === 'youtu.be') return /^\/[\w-]{6,}$/.test(p);
  if (h === 'fb.watch') return p.length > 2;
  if (h === 'facebook.com') return /^\/reel\/\d+/.test(p) || /\/videos\/(?:[^/]+\/)?\d+/.test(p) || (/^\/watch\/?$/.test(p) && /^\d+$/.test(x.searchParams.get('v') || '')) || (/^\/ads\/library\/?$/.test(p) && /^\d+$/.test(x.searchParams.get('id') || ''));
  return false;
}
const PROPORCOES = ['1:1', '4:5', '9:16', '16:9'];
const TAMANHOS = { '1k': '1K', '2k': '2K', '4k': '4K' };
const MIMES_IMG = ['image/jpeg', 'image/png', 'image/webp'];

const hoje = (d) => d.toLocaleDateString('en-CA', { timeZone: FUSO });
// janela de uso: N por minuto e M por dia
function limite(porMin, porDia, agora) {
  const recentes = []; const dia = { d: '', n: 0 };
  return () => {
    const t = Date.now(); while (recentes.length && t - recentes[0] > 60000) recentes.shift();
    const h = hoje(agora()); if (dia.d !== h) { dia.d = h; dia.n = 0; }
    if (recentes.length >= porMin || dia.n >= porDia) return false;
    recentes.push(t); dia.n++; return true;
  };
}
const limpar = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const linkOk = (u) => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
function extrairJson(t) { const m = /\{[\s\S]*\}/.exec(String(t || '')); if (!m) throw new Error('sem json'); return JSON.parse(m[0]); }

const blocoOk = (b) => {
  if (!b || typeof b !== 'object') return false;
  if (['text', 'tool_use', 'tool_result'].includes(b.type)) return true;
  if (b.type === 'image') return b.source?.type === 'base64' && MIMES_IMG.includes(b.source.media_type) && typeof b.source.data === 'string' && b.source.data.length <= 3000000;
  if (b.type === 'document') return b.source?.type === 'base64' && b.source.media_type === 'application/pdf' && typeof b.source.data === 'string' && b.source.data.length <= 9000000;
  return false;
};

export function rotasYumi(r, deps, { agora = () => new Date() } = {}) {
  const podeConversar = limite(12, 250, agora); const podePesquisar = limite(6, 80, agora); const podeImagem = limite(6, 60, agora);

  r.post('/api/oca/yumi', async (req, res) => {
    const { sistema, mensagens, tools } = req.body || {};
    if (!deps.ia) return res.status(501).json({ erro: 'IA indisponível.' });
    if (typeof sistema !== 'string' || !sistema || sistema.length > 20000) return res.status(400).json({ erro: 'Instrução inválida.' });
    if (!Array.isArray(mensagens) || !mensagens.length || mensagens.length > 40
      || mensagens.some((m) => !m || !['user', 'assistant'].includes(m.role) || !(typeof m.content === 'string' ? m.content.length <= 60000 : Array.isArray(m.content) && m.content.length <= 24 && m.content.every(blocoOk)))) {
      return res.status(400).json({ erro: 'Mensagens inválidas.' });
    }
    if (tools !== undefined && (!Array.isArray(tools) || tools.length > 10 || tools.some((t) => !t || !/^[a-z_]{1,40}$/.test(String(t.name)) || typeof t.description !== 'string' || t.description.length > 1000 || typeof t.input_schema !== 'object' || t.type))) {
      return res.status(400).json({ erro: 'Ferramentas inválidas.' }); // so ferramentas "de cliente": nada de ferramenta do servidor (busca, codigo...) escolhida de fora
    }
    if (JSON.stringify([sistema, mensagens, tools]).length > 15000000) return res.status(413).json({ erro: 'Conversa grande demais.' });
    if (!podeConversar()) return res.status(429).json({ erro: 'Limite de conversas atingido. Tente mais tarde.' });
    try {
      const resp = await deps.ia.messages.create({ model: MODELO, max_tokens: 8000, system: sistema, messages: mensagens, ...(tools?.length ? { tools } : {}), _uso: { tenantId: deps.tenantId, modulo: 'oca' } });
      res.json({ content: Array.isArray(resp?.content) ? resp.content : [], stop_reason: resp?.stop_reason || null });
    } catch (err) {
      console.error(`[oca] conversa da Yumi falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: /credit balance/i.test(String(err.message)) ? 'A IA está sem crédito no momento.' : 'Não consegui falar com a IA agora.' });
    }
  });

  r.post('/api/oca/pesquisar', async (req, res) => {
    const consulta = limpar(req.body?.consulta, 300);
    const fontes = (Array.isArray(req.body?.fontes) ? req.body.fontes : ['redes', 'bibliotecas']).filter((f) => ['redes', 'bibliotecas', 'web'].includes(f));
    if (consulta.length < 4) return res.status(400).json({ erro: 'Diga o que pesquisar.' });
    if (!deps.ia) return res.status(501).json({ erro: 'IA indisponível.' });
    if (!podePesquisar()) return res.status(429).json({ erro: 'Limite de pesquisas atingido. Tente mais tarde.' });
    const soVideos = req.body?.so_videos === true;
    const dominios = soVideos ? DOMINIOS_VIDEO : fontes.includes('web') ? null : [...new Set((fontes.length ? fontes : ['redes', 'bibliotecas']).flatMap((f) => DOMINIOS[f]))];
    const tools = [{ type: 'web_search_20260209', name: 'web_search', max_uses: 6, ...(dominios ? { allowed_domains: dominios } : {}), user_location: { type: 'approximate', country: 'BR', timezone: FUSO } }];
    try {
      const candidatos = new Map(); let notas = '';
      const pedidoVideos = `Procure VÍDEOS publicitários reais sobre: "${consulta}". Quero o link de cada vídeo ou anúncio em si (Reel, vídeo do TikTok, Short, vídeo do Facebook ou anúncio da biblioteca), nunca perfil, página, hashtag ou lista. Prefira vídeos curtos de propaganda, com oferta ou chamada para agendar, de empresas do Brasil; evite aulas, notícias e bancos de modelos. Faça buscas variadas (nomes do serviço, "agende sua avaliação", promoção, depoimento, antes e depois). Ao final, escreva em português, em tópicos curtos, os PADRÕES que você viu nos vídeos.`;
      const messages = [{ role: 'user', content: soVideos ? pedidoVideos : `Pesquise na web referências REAIS e atuais para criar conteúdo de marketing (Reels, Stories, Feed, anúncios) sobre: "${consulta}". Foque no que está engajando e dando resultado no Brasil: formatos, ganchos, estruturas de roteiro, anúncios ativos e criativos de destaque. Quando possível veja anúncios nas bibliotecas de anúncios da Meta e do Google. Ao final, escreva em português, em tópicos curtos, os PADRÕES que você encontrou (o que se repete nos melhores).` }];
      for (let passo = 0; passo < 4; passo++) {
        const r1 = await deps.ia.messages.create({ model: MODELO, max_tokens: 4000, tools, messages, _uso: { tenantId: deps.tenantId, modulo: 'oca' } });
        for (const b of r1.content || []) {
          if (b?.type === 'text') notas = `${notas}\n${b.text}`.slice(-6000);
          if (b?.type === 'web_search_tool_result' && Array.isArray(b.content)) for (const x of b.content) { const u = linkOk(x?.url); if (u && (!soVideos || linkDeVideo(u)) && !candidatos.has(u) && candidatos.size < 40) candidatos.set(u, { url: u, titulo: limpar(x.title, 160), fonte: host(u) }); }
        }
        if (r1.stop_reason !== 'pause_turn') break; // a busca ainda nao terminou: continua de onde parou
        messages.push({ role: 'assistant', content: r1.content });
      }
      const lista = [...candidatos.values()];
      if (!lista.length) return res.json({ resumo: limpar(notas, 1500) || (soVideos ? 'A pesquisa não trouxe vídeos públicos desta vez.' : 'A pesquisa não trouxe páginas públicas desta vez.'), achados: [], buscas: 0 });
      // 2a etapa: o modelo escolhe os melhores PELO NUMERO; os links saem so da lista que a busca devolveu (nada inventado)
      const r2 = await deps.ia.messages.create({
        model: MODELO, max_tokens: 3000, _uso: { tenantId: deps.tenantId, modulo: 'oca' },
        messages: [{ role: 'user', content: `Tema da pesquisa: "${consulta}".\nNotas da pesquisa:\n${notas}\n\nPáginas encontradas:\n${lista.map((c, i) => `${i + 1}. ${c.titulo} (${c.fonte})`).join('\n')}\n\n${soVideos ? 'Escolha até 8 VÍDEOS que mais parecem anúncio ou propaganda sobre o tema (deixe de fora aula, notícia e o que fugir do assunto) e explique. Não afirme que o vídeo vendeu ou foi pago: isso não dá para saber.' : 'Escolha as até 8 mais úteis para inspirar roteiros e criativos e explique.'} Use SÓ os números da lista. Responda apenas com JSON: {"resumo":"3 a 5 frases com os padrões que mais funcionam","achados":[{"n":1,"por_que":"por que funciona","aprendizado":"o que dá para aprender e adaptar (sem copiar)"}]}` }],
      });
      let d; try { d = extrairJson((r2.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n')); } catch { d = { resumo: limpar(notas, 800), achados: [] }; }
      const achados = []; const usados = new Set();
      for (const a of Array.isArray(d.achados) ? d.achados : []) { const c = lista[Number(a?.n) - 1]; if (!c || usados.has(c.url)) continue; usados.add(c.url); achados.push({ titulo: c.titulo, url: c.url, fonte: c.fonte, por_que: limpar(a.por_que, 300), aprendizado: limpar(a.aprendizado, 300) }); }
      res.json({ resumo: limpar(d.resumo, 900), achados: achados.slice(0, 8), buscas: lista.length });
    } catch (err) {
      console.error(`[oca] pesquisa da Yumi falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: 'Não consegui pesquisar agora.' });
    }
  });

  r.post('/api/oca/imagem', async (req, res) => {
    const prompt = limpar(req.body?.prompt, 1500);
    const proporcao = PROPORCOES.includes(req.body?.proporcao) ? req.body.proporcao : '1:1';
    const tamanho = TAMANHOS[String(req.body?.tamanho || '4k').toLowerCase()] || '4K';
    const refs = Array.isArray(req.body?.referencias) ? req.body.referencias.slice(0, 2) : [];
    if (prompt.length < 10) return res.status(400).json({ erro: 'Descreva melhor a imagem.' });
    if (refs.some((x) => !MIMES_IMG.includes(x?.mimetype) || typeof x.base64 !== 'string' || x.base64.length > 3000000)) return res.status(400).json({ erro: 'Imagem de referência inválida.' });
    if (!deps.gerarImagem) return res.status(501).json({ erro: 'Geração de imagem indisponível.' });
    if (!podeImagem()) return res.status(429).json({ erro: 'Limite de imagens atingido. Tente mais tarde.' });
    try {
      const out = await deps.gerarImagem({ prompt, proporcao, tamanho, referencias: refs });
      res.json({ base64: out.base64, mimetype: out.mimetype, modelo: out.modelo });
    } catch (err) {
      console.error(`[oca] imagem da Yumi falhou: ${String(err.message).slice(0, 160)}`);
      res.status(502).json({ erro: /429|cota/i.test(String(err.message)) ? 'A cota de imagens do Gemini acabou por hoje.' : 'Não consegui criar a imagem agora.' });
    }
  });
}
