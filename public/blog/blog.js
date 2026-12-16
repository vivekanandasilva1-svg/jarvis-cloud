// Blog da Lumia: nivel/XP do leitor (so no navegador dele), calculadoras, quiz, perguntas e blocos de novidade.
(() => {
  'use strict';
  const ZAP = '5582993220377';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); filhos.forEach((f) => e.append(f)); return e; };
  const zap = (msg) => `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
  const brl = (n) => (isFinite(n) ? n : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; };
  const corpo = document.body, pagina = corpo.dataset.pagina || '', slug = corpo.dataset.slug || '';

  // ---------- nivel e insignias (localStorage) ----------
  const NIVEIS = [['Iniciante', 0], ['Aprendiz', 30], ['Praticante', 70], ['Especialista', 120]];
  const INSIGNIAS = [
    ['primeiro', '📖', 'Primeira leitura', (e) => Object.keys(e.fez).some((k) => k.startsWith('leu:'))],
    ['leitor', '📚', 'Leitor fiel (3 artigos)', (e) => Object.keys(e.fez).filter((k) => k.startsWith('leu:')).length >= 3],
    ['quiz', '🎯', 'Mandou bem no quiz', (e) => Object.keys(e.fez).some((k) => k.startsWith('quiz:'))],
    ['ferramenta', '🧮', 'Usou uma ferramenta', (e) => Object.keys(e.fez).some((k) => k.startsWith('tool:'))],
    ['diagnostico', '🩺', 'Fez o diagnóstico', (e) => !!e.fez.diag],
    ['pergunta', '💬', 'Fez uma pergunta', (e) => !!e.fez.pergunta]
  ];
  let estado = { xp: 0, fez: {} };
  try { estado = Object.assign(estado, JSON.parse(localStorage.getItem('lumia_blog') || '{}')); } catch { /* sem storage */ }
  const salvar = () => { try { localStorage.setItem('lumia_blog', JSON.stringify(estado)); } catch { /* ignora */ } };
  const nivelAtual = () => { let i = 0; NIVEIS.forEach(([, min], k) => { if (estado.xp >= min) i = k; }); return i; };
  let toastT;
  function toast(texto) {
    let t = $('.toast');
    if (!t) { t = el('div', { className: 'toast', role: 'status' }); corpo.append(t); }
    t.textContent = texto; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600);
  }
  function ganhar(chave, pontos, rotulo) {
    if (estado.fez[chave]) return false;
    const antes = nivelAtual();
    estado.fez[chave] = Date.now(); estado.xp += pontos; salvar();
    const depois = nivelAtual();
    toast(depois > antes ? `🎉 Subiu para ${NIVEIS[depois][0]}! (+${pontos} XP)` : `+${pontos} XP · ${rotulo}`);
    pintarNivel(); marcarLidos();
    return true;
  }
  const btnNivel = el('button', { className: 'nivel-btn', type: 'button', title: 'Seu nível no blog' });
  function pintarNivel() {
    const i = nivelAtual(), [nome, min] = NIVEIS[i], prox = NIVEIS[i + 1];
    const pct = prox ? Math.round(((estado.xp - min) / (prox[1] - min)) * 100) : 100;
    btnNivel.replaceChildren(el('span', { textContent: '🏅' }), el('b', { textContent: nome }), el('span', { className: 'barra' }, el('i', { style: `width:${pct}%` })), el('span', { textContent: `${estado.xp} XP` }));
  }
  function abrirPainel() {
    const i = nivelAtual(), prox = NIVEIS[i + 1];
    const bg = el('div', { className: 'painel-bg on' });
    const fechar = el('button', { className: 'fechar', type: 'button', textContent: '×', 'aria-label': 'Fechar' });
    fechar.onclick = () => bg.remove();
    bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
    const insig = el('div', { className: 'insignias' }, ...INSIGNIAS.map(([, ic, nome, ok]) => el('div', { className: 'ins' + (ok(estado) ? ' on' : '') }, el('span', { textContent: ic }), nome)));
    const livre = i >= 3;
    const desb = el('div', { className: 'desbloq' + (livre ? ' on' : '') });
    if (livre) {
      desb.append(el('b', { textContent: '🎁 Desbloqueado: diagnóstico gratuito' }), el('br'), 'Peça uma análise do atendimento da sua clínica pelo WhatsApp. ', el('br'), el('a', { className: 'btn-s', href: zap(`Olá! Sou nível Especialista no blog da Lumia e quero o diagnóstico gratuito do meu atendimento.`), target: '_blank', rel: 'noopener', textContent: 'Quero o diagnóstico', style: 'margin-top:10px' }));
    } else desb.textContent = `🔒 Chegue ao nível Especialista (120 XP) para liberar um diagnóstico gratuito do seu atendimento. Faltam ${120 - estado.xp} XP.`;
    bg.append(el('div', { className: 'painel' }, fechar, el('h3', { textContent: `Nível ${NIVEIS[i][0]} · ${estado.xp} XP` }),
      el('p', { className: 'vazio', textContent: prox ? `Faltam ${prox[1] - estado.xp} XP para ${prox[0]}. Ganhe XP lendo artigos, respondendo quizzes, usando as ferramentas e perguntando.` : 'Você chegou ao topo. Obrigado por ler!' }), insig, desb,
      el('p', { className: 'vazio', textContent: 'Seu progresso fica só neste navegador.' })));
    corpo.append(bg);
  }
  btnNivel.onclick = abrirPainel;
  const cab = $('header .wrap');
  if (cab) { const dir = el('div', { className: 'topo-dir' }); [...cab.children].slice(1).forEach((c) => dir.append(c)); dir.prepend(btnNivel); cab.append(dir); }
  pintarNivel();

  // ---------- quiz ----------
  function montarQuiz(destino, titulo, perguntas, aoTerminar, xpChave) {
    let i = 0, acertos = 0;
    const caixa = el('div', { className: 'modulo' });
    destino.append(caixa);
    function pergunta() {
      const q = perguntas[i];
      const ops = el('div', { className: 'opcoes' });
      const expl = el('div', { className: 'expl' });
      q.ops.forEach((t, k) => {
        const b = el('button', { className: 'opcao', type: 'button', textContent: t });
        b.onclick = () => {
          if (ops.dataset.fim) return; ops.dataset.fim = '1';
          const ok = k === q.certa; if (ok) acertos++;
          b.classList.add(ok ? 'certa' : 'errada'); if (!ok) ops.children[q.certa].classList.add('certa');
          expl.textContent = (ok ? '✔ Certo. ' : '✖ Quase. ') + (q.expl || '');
          const prox = el('button', { className: 'btn-l', type: 'button', textContent: i + 1 < perguntas.length ? 'Próxima' : 'Ver resultado' });
          prox.onclick = () => { i++; i < perguntas.length ? pergunta() : fim(); };
          expl.append(el('br'), prox);
        };
        ops.append(b);
      });
      caixa.replaceChildren(el('h2', { textContent: titulo }), el('p', { className: 'leg', textContent: `Pergunta ${i + 1} de ${perguntas.length}` }), el('p', { textContent: q.p }), ops, expl);
    }
    function fim() {
      const bom = acertos >= Math.ceil(perguntas.length / 2);
      if (bom) ganhar(xpChave, 10, 'Quiz');
      caixa.replaceChildren(el('h2', { textContent: titulo }), el('p', { textContent: `Você acertou ${acertos} de ${perguntas.length}.${bom ? ' Mandou bem! 🎯' : ' Releia o artigo e tente de novo.'}` }));
      if (aoTerminar) aoTerminar(acertos);
    }
    pergunta();
  }

  // ---------- ferramentas ----------
  function campo(rot, id, valor, tipo = 'number', extra = {}) {
    return el('label', {}, rot, el('input', Object.assign({ id, type: tipo, value: valor, min: 0, step: 'any', inputMode: 'decimal' }, extra)));
  }
  const res = (rot, val) => el('div', { className: 'res' }, el('small', { textContent: rot }), el('b', { textContent: val }));
  function ferramenta(destino, id) {
    const caixa = el('div', { className: 'modulo' }); destino.append(caixa);
    const saida = el('div', { className: 'saida' });
    const calc = (fn) => { fn(); ganhar('tool:' + id, 10, 'Ferramenta'); };
    const v = (n) => num($('#' + n, caixa).value);
    if (id === 'faltas') {
      caixa.append(el('h2', { textContent: '🧮 Quanto as faltas custam para a sua clínica?' }), el('p', { className: 'leg', textContent: 'Coloque os seus números. É uma estimativa com os dados que você informar.' }),
        el('div', { className: 'campos' }, campo('Consultas agendadas por mês', 'f1', ''), campo('% de faltas', 'f2', ''), campo('Valor médio da consulta (R$)', 'f3', ''), campo('Quanto você quer reduzir as faltas (%)', 'f4', '50')));
      const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Calcular' });
      b.onclick = () => calc(() => {
        const faltas = v('f1') * v('f2') / 100, perda = faltas * v('f3'), ganho = perda * Math.min(v('f4'), 100) / 100;
        saida.replaceChildren(res('Faltas por mês', Math.round(faltas) + ''), res('Receita parada por mês', brl(perda)), res('Por ano', brl(perda * 12)), res(`Recuperável reduzindo ${Math.min(v('f4'), 100)}%`, brl(ganho) + '/mês'));
      });
      caixa.append(b, saida);
    } else if (id === 'cpl') {
      caixa.append(el('h2', { textContent: '🧮 Calculadora de retorno do anúncio' }), el('p', { className: 'leg', textContent: 'Do investimento até o tratamento fechado. Use os números do seu período.' }),
        el('div', { className: 'campos' }, campo('Investido em anúncios (R$)', 'c1', ''), campo('Conversas iniciadas', 'c2', ''), campo('Agendamentos', 'c3', ''), campo('Tratamentos fechados', 'c4', ''), campo('Valor médio fechado (R$)', 'c5', '')));
      const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Calcular' });
      b.onclick = () => calc(() => {
        const inv = v('c1'), conv = v('c2'), ag = v('c3'), fe = v('c4'), rec = fe * v('c5');
        const d = (a, bb) => (bb > 0 ? brl(a / bb) : '—');
        saida.replaceChildren(res('Custo por conversa', d(inv, conv)), res('Custo por agendamento', d(inv, ag)), res('Custo por tratamento fechado', d(inv, fe)), res('Valor fechado', brl(rec)), res('Retorno por R$ 1 investido', inv > 0 ? 'R$ ' + (rec / inv).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '—'));
      });
      caixa.append(b, saida);
    } else if (id === 'horario') {
      caixa.append(el('h2', { textContent: '🧮 O que se perde fora do horário?' }), el('p', { className: 'leg', textContent: 'Estime com os seus dados. Os percentuais são palpites seus, e quanto mais próximos da realidade, melhor o resultado.' }),
        el('div', { className: 'campos' }, campo('Contatos novos por mês', 'h1', ''), campo('% que chega fora do horário', 'h2', ''), campo('% que agenda se for respondido na hora', 'h3', ''), campo('% que agenda se responder só no dia seguinte', 'h4', ''), campo('Valor médio da 1ª consulta (R$)', 'h5', '')));
      const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Calcular' });
      b.onclick = () => calc(() => {
        const fora = v('h1') * v('h2') / 100, dif = Math.max(v('h3') - v('h4'), 0) / 100, ag = fora * dif;
        saida.replaceChildren(res('Contatos fora do horário', Math.round(fora) + '/mês'), res('Agendamentos a mais respondendo na hora', Math.round(ag) + '/mês'), res('Receita potencial por mês', brl(ag * v('h5'))));
      });
      caixa.append(b, saida);
    } else if (id === 'followup') {
      caixa.append(el('h2', { textContent: '✍️ Gerador de mensagens de follow-up' }), el('p', { className: 'leg', textContent: 'Gera 3 mensagens em sequência. Revise antes de usar, respeitando as regras do seu conselho profissional.' }),
        el('div', { className: 'campos' }, campo('Nome do paciente', 'g1', '', 'text'), campo('Procedimento', 'g2', '', 'text'),
          el('label', {}, 'Tom', el('select', { id: 'g3' }, ...['leve', 'direto', 'acolhedor'].map((t) => el('option', { value: t, textContent: t }))))));
      const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Gerar mensagens' });
      b.onclick = () => {
        const nome = $('#g1', caixa).value.trim() || 'tudo bem', proc = $('#g2', caixa).value.trim() || 'o tratamento', tom = $('#g3', caixa).value;
        const oi = tom === 'direto' ? `${nome}, olá!` : tom === 'acolhedor' ? `Oi, ${nome}! Tudo bem com você?` : `Oi, ${nome}! 😊`;
        const msgs = [
          `${oi} Passando para saber se ficou alguma dúvida sobre o orçamento de ${proc}.`,
          `${oi} Separei umas informações sobre como funciona ${proc} e as formas de pagamento. Quer que eu te explique?`,
          `${oi} Ainda temos alguns horários para avaliação nos próximos dias. Se quiser, reservo um para você. Se preferir deixar para depois, tudo bem!`
        ];
        saida.replaceChildren(...msgs.map((m, k) => { const bx = el('div', { className: 'msg-copia', textContent: `Mensagem ${k + 1}: ${m}` }); return bx; }));
        const copiar = el('button', { className: 'btn-l', type: 'button', textContent: 'Copiar as 3' });
        copiar.onclick = () => { navigator.clipboard?.writeText(msgs.join('\n\n')).then(() => toast('Copiado!')).catch(() => {}); };
        saida.append(copiar);
        ganhar('tool:followup', 10, 'Ferramenta');
      };
      saida.style.display = 'block';
      caixa.append(b, saida);
    }
  }

  // ---------- perguntas ----------
  function formPergunta(destino) {
    const caixa = el('div', { className: 'modulo', id: 'pergunte' }); destino.append(caixa);
    const t = el('textarea', { rows: 3, placeholder: 'Qual é a sua dúvida sobre atendimento, CRM, anúncios ou follow-up?', maxLength: 600 });
    const nome = el('input', { type: 'text', placeholder: 'Seu nome (opcional)', maxLength: 60 });
    const contato = el('input', { type: 'text', placeholder: 'WhatsApp com DDD (opcional: avisamos quando responder)', maxLength: 120 });
    const aut = el('input', { type: 'checkbox' });
    const hp = el('input', { type: 'text', className: 'hp', tabIndex: -1, autocomplete: 'off', 'aria-hidden': 'true' });
    const msg = el('div');
    const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Enviar pergunta' });
    b.onclick = async () => {
      msg.className = ''; msg.textContent = '';
      if (contato.value.trim() && !aut.checked) { msg.className = 'erro-msg'; msg.textContent = 'Marque a autorização para deixar o contato.'; return; }
      b.disabled = true;
      try {
        const r = await fetch('/api/publico/blog/perguntas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pergunta: t.value, nome: nome.value, contato: contato.value, consentimento: aut.checked, artigo: slug || null, site: hp.value }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.erro || 'Não foi possível enviar.');
        msg.className = 'ok-msg'; msg.textContent = 'Pergunta enviada! Quando for respondida, ela aparece aqui no blog.';
        t.value = ''; ganhar('pergunta', 15, 'Pergunta enviada');
      } catch (e) { msg.className = 'erro-msg'; msg.textContent = e.message; }
      b.disabled = false;
    };
    caixa.append(el('h2', { textContent: '💬 Pergunte ao blog' }), el('p', { className: 'leg', textContent: 'Envie a sua dúvida. As respostas ficam públicas aqui (só com o seu primeiro nome) para ajudar outras pessoas.' }),
      t, el('div', { className: 'campos', style: 'margin-top:10px' }, nome, contato), hp,
      el('label', { style: 'display:block;font-size:13px;color:var(--dim);margin:6px 0 10px' }, aut, ' Autorizo a Lumia a usar este contato apenas para me avisar, uma única vez, quando esta pergunta for respondida. '), b, msg);
  }
  async function listaPerguntas(destino) {
    const caixa = el('div', { className: 'modulo' }); destino.append(caixa);
    caixa.append(el('h2', { textContent: '✅ Perguntas respondidas' }));
    try {
      const j = await (await fetch('/api/publico/blog/perguntas')).json();
      const todas = j.perguntas || [];
      const itens = slug ? [...todas.filter((p) => p.artigo === slug), ...todas.filter((p) => p.artigo !== slug)].slice(0, 8) : todas;
      if (!itens.length) { caixa.append(el('p', { className: 'vazio', textContent: 'Ainda não há perguntas respondidas. Seja a primeira pessoa a perguntar!' })); return; }
      itens.forEach((p) => caixa.append(el('div', { className: 'pq' }, el('div', { className: 'p', textContent: p.pergunta }), el('small', { textContent: `${p.nome} perguntou` }), el('div', { className: 'r', textContent: p.resposta }))));
    } catch { caixa.append(el('p', { className: 'vazio', textContent: 'Não foi possível carregar agora.' })); }
  }

  // ---------- diagnostico geral (indice) ----------
  function diagnostico(destino) {
    const itens = [['Respondo novos contatos em poucos minutos, inclusive à noite?', 'Resposta rápida'], ['Confirmo as consultas antes do dia?', 'Confirmação'], ['Faço follow-up de quem pediu orçamento e sumiu?', 'Follow-up'], ['Sei de qual anúncio vem cada paciente?', 'Origem dos leads'], ['Tenho uma lista de espera para encaixar cancelamentos?', 'Lista de espera'], ['Entro em contato com quem faltou no mesmo dia?', 'Retorno de faltas']];
    const caixa = el('div', { className: 'modulo' }); destino.append(caixa);
    const resp = new Array(itens.length).fill(null);
    const lista = el('div');
    itens.forEach(([q], i) => {
      const sim = el('button', { className: 'opcao', type: 'button', textContent: 'Sim' }), nao = el('button', { className: 'opcao', type: 'button', textContent: 'Não' });
      const marca = (v) => { resp[i] = v; sim.classList.toggle('certa', v); nao.classList.toggle('errada', !v); };
      sim.onclick = () => marca(true); nao.onclick = () => marca(false);
      lista.append(el('div', { style: 'margin:12px 0' }, el('p', { textContent: q, style: 'margin:0 0 6px' }), el('div', { style: 'display:flex;gap:8px' }, sim, nao)));
    });
    const out = el('div');
    const b = el('button', { className: 'btn-s', type: 'button', textContent: 'Ver meu resultado' });
    b.onclick = () => {
      if (resp.includes(null)) { out.replaceChildren(el('p', { className: 'erro-msg', textContent: 'Responda todas as perguntas.' })); return; }
      const pts = resp.filter(Boolean).length, faltam = itens.filter((_, i) => !resp[i]).map((x) => x[1]);
      const nivel = pts >= 5 ? 'Atendimento afiado' : pts >= 3 ? 'Bom caminho, com lacunas' : 'Muita oportunidade perdida';
      out.replaceChildren(el('h3', { textContent: `${pts} de ${itens.length}: ${nivel}` }), el('p', { textContent: faltam.length ? 'Pontos para melhorar: ' + faltam.join(', ') + '.' : 'Você já cobre os pontos principais. Dá para automatizar para ganhar tempo.' }),
        el('a', { className: 'btn-s', href: zap(`Olá! Fiz o diagnóstico do blog da Lumia (${pts}/${itens.length}) e quero melhorar: ${faltam.join(', ') || 'automatizar o atendimento'}.`), target: '_blank', rel: 'noopener', textContent: 'Falar com a Lumia sobre isso' }));
      ganhar('diag', 20, 'Diagnóstico');
    };
    caixa.append(el('h2', { textContent: '🩺 Diagnóstico: seu atendimento está afiado?' }), el('p', { className: 'leg', textContent: '6 perguntas rápidas. Responda com sinceridade e veja onde dá para melhorar.' }), lista, b, out);
  }

  // ---------- pagina de indice ----------
  let manifesto = [];
  const lidos = () => Object.keys(estado.fez).filter((k) => k.startsWith('leu:')).map((k) => k.slice(4));
  function marcarLidos() {
    document.querySelectorAll('.lista-art a[data-slug]').forEach((a) => {
      const ja = lidos().includes(a.dataset.slug);
      let tag = a.querySelector('.lido');
      if (ja && !tag) a.prepend(el('span', { className: 'lido', textContent: '✔ lido' }));
    });
  }
  function filtros() {
    const busca = $('#blog-busca'), cats = [...document.querySelectorAll('.cat')];
    if (!busca) return;
    let cat = 'todas';
    const aplicar = () => {
      const q = busca.value.trim().toLowerCase();
      document.querySelectorAll('.lista-art a[data-slug]').forEach((a) => {
        const ok = (cat === 'todas' || a.dataset.cat === cat) && (!q || a.dataset.txt.includes(q));
        a.classList.toggle('escondido', !ok);
      });
      const vis = document.querySelectorAll('.lista-art a[data-slug]:not(.escondido)').length;
      $('#blog-vazio').classList.toggle('escondido', vis > 0);
    };
    busca.addEventListener('input', aplicar);
    cats.forEach((c) => c.addEventListener('click', () => { cat = c.dataset.cat; cats.forEach((x) => x.setAttribute('aria-pressed', x === c ? 'true' : 'false')); aplicar(); }));
  }

  // ---------- montagem ----------
  const extras = $('#blog-extras');
  if (pagina === 'artigo' && extras) {
    // progresso de leitura e conclusao
    const barra = el('div', { className: 'prog' }); corpo.prepend(barra);
    addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; barra.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }, { passive: true });
    const fim = $('#fim-artigo');
    if (fim && 'IntersectionObserver' in window) { const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { o.disconnect(); ganhar('leu:' + slug, 20, 'Artigo lido'); } }, { threshold: 0.6 }); o.observe(fim); }
    const tool = extras.dataset.ferramenta;
    if (tool) ferramenta(extras, tool);
    let quiz = []; try { quiz = JSON.parse(extras.dataset.quiz || '[]'); } catch { /* sem quiz */ }
    if (quiz.length) montarQuiz(extras, '🎯 Teste o que você aprendeu', quiz, null, 'quiz:' + slug);
    const comp = el('div', { className: 'compartilhar' },
      el('a', { className: 'btn-l', href: `https://wa.me/?text=${encodeURIComponent(document.title + ' ' + location.href)}`, target: '_blank', rel: 'noopener', textContent: '📲 Compartilhar no WhatsApp' }),
      (() => { const b = el('button', { className: 'btn-l', type: 'button', textContent: '🔗 Copiar link' }); b.onclick = () => navigator.clipboard?.writeText(location.href).then(() => toast('Link copiado!')).catch(() => {}); return b; })());
    extras.append(comp);
    formPergunta(extras); listaPerguntas(extras);
    fetch('/blog/artigos.json').then((r) => r.json()).then((m) => {
      const atual = m.find((a) => a.slug === slug);
      const outros = m.filter((a) => a.slug !== slug).sort((a, b) => (b.cat === atual?.cat) - (a.cat === atual?.cat)).slice(0, 3);
      if (!outros.length) return;
      const cx = el('div', { className: 'modulo' }, el('h2', { textContent: '📚 Continue lendo (+20 XP por artigo)' }), el('div', { className: 'rel' }, ...outros.map((a) => el('a', { href: `/blog/${a.slug}` }, el('b', { textContent: a.titulo }), el('br'), el('small', { textContent: `${a.min} min de leitura` })))));
      extras.append(cx);
    }).catch(() => {});
  }
  if (pagina === 'indice') {
    filtros(); marcarLidos();
    const g = $('#blog-gamif'); if (g) { diagnostico(g); }
    const p = $('#blog-perguntas'); if (p) { formPergunta(p); listaPerguntas(p); }
  }
  const cnt = $('#blog-promo-slot'); void cnt; void manifesto;
})();
