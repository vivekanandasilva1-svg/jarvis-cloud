// Painel interativo de vagas (aba Escala dos Dentistas). Recebe o "painel" calculado por src/escalaClinica.js.
(() => {
  const HORAS = [8, 9, 10, 11, 14, 15, 16, 17];
  const SEM = { seg: 'Seg', ter: 'Ter', qua: 'Qua', qui: 'Qui', sex: 'Sex' };
  const estado = { visao: 'geral', mes: null, semana: 'tudo', dentista: '', dia: null };
  let painel = null;
  let alvo = null;
  const dd = (n) => String(n).padStart(2, '0');
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const soma = (l, k) => l.reduce((t, x) => t + (x[k] || 0), 0);

  function el(tag, cls, pai, texto) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto !== undefined) e.textContent = texto;
    if (pai) pai.appendChild(e);
    return e;
  }
  let dica = null;
  function comDica(e, texto) {
    const mostrar = (x, y) => {
      if (!dica) dica = el('div', 'ep-dica', document.body);
      dica.textContent = texto; dica.hidden = false;
      dica.style.left = `${Math.max(8, Math.min(x + 12, window.innerWidth - dica.offsetWidth - 8))}px`;
      dica.style.top = `${Math.max(8, y - dica.offsetHeight - 10)}px`;
    };
    e.addEventListener('mousemove', (ev) => mostrar(ev.clientX, ev.clientY));
    e.addEventListener('focus', () => { const r = e.getBoundingClientRect(); mostrar(r.left, r.top); });
    for (const t of ['mouseleave', 'blur', 'click']) e.addEventListener(t, () => { if (dica) dica.hidden = true; });
    e.setAttribute('aria-label', texto);
  }
  function chip(pai, rotulo, ativo, aoClicar) {
    const b = el('button', `ep-chip${ativo ? ' ativo' : ''}`, pai, rotulo);
    b.type = 'button';
    b.addEventListener('click', aoClicar);
    return b;
  }
  function cartao(pai, titulo, ajuda) {
    const c = el('section', 'ep-cartao', pai);
    el('h4', null, c, titulo);
    if (ajuda) el('p', 'ep-ajuda', c, ajuda);
    return c;
  }
  const legenda = (pai, itens) => { const l = el('div', 'ep-legenda', pai); for (const [cls, t] of itens) { const s = el('span', null, l); el('i', cls, s); el('span', null, s, t); } };

  // dias do periodo escolhido, ja recortados pelo dentista escolhido
  function diasDoPeriodo(m) {
    let dias = m.dias;
    if (estado.semana !== 'tudo') { const s = m.semanas[Number(estado.semana)]; if (s) dias = dias.filter((d) => d.dia >= s.de && d.dia <= s.ate); }
    if (!estado.dentista) return dias;
    return dias.map((d) => {
      const lista = d.dentistas.filter((x) => x.nome === estado.dentista);
      const vagas = soma(lista, 'vagas'), preenchidas = soma(lista, 'preenchidas');
      return { ...d, dentistas: lista, escalados: lista.length, vagas, preenchidas, livres: vagas - preenchidas };
    });
  }

  function redesenhar() {
    if (dica) dica.hidden = true;
    const rolagem = alvo.closest('.auto-coluna-esq');
    const posicao = rolagem?.scrollTop || 0;
    alvo.innerHTML = '';
    alvo.classList.add('ep');
    const meses = painel?.meses || [];
    const m = meses.find((x) => x.chave === estado.mes);
    if (!m) { el('p', 'ep-ajuda', alvo, 'Ainda não há escala calculada.'); return; }
    const dias = diasDoPeriodo(m);

    // filtros
    const abas = el('div', 'ep-filtros', alvo);
    chip(abas, 'Visão geral (todos)', estado.visao === 'geral', () => { estado.visao = 'geral'; estado.dentista = ''; redesenhar(); });
    chip(abas, 'Gráficos e detalhes', estado.visao === 'detalhe', () => { estado.visao = 'detalhe'; redesenhar(); });
    const f = el('div', 'ep-filtros', alvo);
    for (const x of meses) chip(f, x.nome, x.chave === m.chave, () => { estado.mes = x.chave; estado.semana = 'tudo'; estado.dia = null; redesenhar(); });
    el('span', 'ep-sep', f);
    chip(f, 'Mês todo', estado.semana === 'tudo', () => { estado.semana = 'tudo'; redesenhar(); });
    m.semanas.forEach((s, i) => chip(f, `${dd(s.de)} a ${dd(s.ate)}`, estado.semana === String(i), () => { estado.semana = String(i); estado.dia = null; redesenhar(); }));
    const sel = el('select', 'ep-select', f);
    sel.setAttribute('aria-label', 'Dentista');
    sel.add(new Option('Todos os dentistas', ''));
    for (const d of m.dentistas) sel.add(new Option(d.nome, d.nome));
    sel.value = estado.dentista;
    sel.addEventListener('change', () => { estado.dentista = sel.value; if (sel.value) estado.visao = 'detalhe'; redesenhar(); });

    // indicadores
    const vagas = soma(dias, 'vagas'), preenchidas = soma(dias, 'preenchidas'), livres = vagas - preenchidas;
    const capacidade = dias.length * HORAS.length * m.cadeiras;
    const cheias = soma(estado.dentista ? m.dias.filter((d) => dias.some((x) => x.dia === d.dia)) : dias, 'cheias');
    const kpis = el('div', 'ep-kpis', alvo);
    const kpi = (valor, rotulo, sub, taxa, cls) => {
      const c = el('div', `ep-kpi ${cls || ''}`, kpis);
      el('div', 'ep-kpi-rotulo', c, rotulo);
      el('div', 'ep-kpi-valor', c, valor.toLocaleString('pt-BR'));
      if (taxa !== undefined) el('i', null, el('div', 'ep-medidor', c)).style.width = `${taxa}%`;
      el('div', 'ep-ajuda', c, sub);
    };
    kpi(livres, 'Vagas livres', `de ${vagas} vagas no período`, undefined, 'livre');
    kpi(preenchidas, 'Vagas preenchidas', `${pct(preenchidas, vagas)}% das vagas`, pct(preenchidas, vagas));
    // cadeira e da clinica toda: nao faz sentido com um dentista filtrado
    if (!estado.dentista) {
      kpi(cheias, 'Cadeiras cheias (horas)', `${pct(cheias, capacidade)}% da capacidade da clínica`, pct(cheias, capacidade));
      kpi(capacidade - cheias, 'Cadeiras ociosas (horas)', `de ${capacidade} horas (${m.cadeiras} cadeiras)`);
    }

    if (estado.visao === 'geral') {
      geral(m, dias);
      if (rolagem) rolagem.scrollTop = posicao;
      return;
    }

    // vagas por dia
    const c1 = cartao(alvo, 'Vagas por dia', 'Clique em um dia para ver os horários de cada dentista.');
    legenda(c1, [['ep-cheia', 'Preenchidas'], ['ep-livre', 'Livres']]);
    const maximo = Math.max(1, ...dias.map((d) => d.vagas));
    const barras = el('div', 'ep-barras', c1);
    const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
    if (!dias.some((d) => d.dia === estado.dia)) estado.dia = (dias.find((d) => d.data >= hoje && d.vagas) || dias.find((d) => d.vagas) || dias[0])?.dia ?? null;
    for (const d of dias) {
      const b = el('button', `ep-barra${d.dia === estado.dia ? ' ativo' : ''}`, barras);
      b.type = 'button';
      el('span', 'ep-topo', b, d.vagas ? String(d.livres) : '–');
      const pilha = el('span', 'ep-pilha', b);
      el('i', 'ep-livre', pilha).style.height = `${(100 * d.livres) / maximo}%`;
      el('i', 'ep-cheia', pilha).style.height = `${(100 * d.preenchidas) / maximo}%`;
      el('span', 'ep-eixo', b, `${SEM[d.sem]} ${dd(d.dia)}`);
      comDica(b, `${SEM[d.sem]} ${dd(d.dia)}: ${d.preenchidas} preenchidas, ${d.livres} livres de ${d.vagas}`);
      b.addEventListener('click', () => { estado.dia = d.dia; redesenhar(); });
    }
    el('p', 'ep-ajuda', c1, 'O número acima de cada barra é a quantidade de vagas livres.');

    // horarios do dia escolhido
    const dia = dias.find((d) => d.dia === estado.dia);
    if (dia) {
      const c2 = cartao(alvo, `Horários de ${SEM[dia.sem]}, ${dd(dia.dia)}/${dd(m.mes)}`, `${dia.preenchidas} preenchidas · ${dia.livres} livres`);
      legenda(c2, [['ep-cheia', 'Com paciente'], ['ep-livre', 'Vaga livre'], ['ep-fora', 'Fora da escala']]);
      const g = el('div', 'ep-grade', el('div', 'ep-rola', c2));
      g.style.gridTemplateColumns = `minmax(110px, 1.4fr) repeat(${HORAS.length}, minmax(44px, 1fr))`;
      el('span', null, g);
      for (const h of HORAS) el('span', 'ep-eixo', g, `${h}h`);
      for (const x of dia.dentistas) {
        el('span', 'ep-nome', g, x.cap > 1 ? `${x.nome} (${x.cap}/h)` : x.nome);
        for (const h of HORAS) {
          const na = (x.horas || []).includes(h), cheia = (x.ocupadas || []).includes(h);
          const sobra = x.restam?.[h] ?? 1;
          const texto = !na ? '' : cheia ? '●' : x.cap > 1 ? `${sobra} livre${sobra > 1 ? 's' : ''}` : 'livre';
          const q = el('span', `ep-cel ${!na ? 'ep-fora' : cheia ? 'ep-cheia' : 'ep-livre'}`, g, texto);
          comDica(q, `${x.nome}, ${h}h: ${!na ? 'fora da escala' : cheia ? 'sem vaga' : x.cap > 1 ? `${sobra} de ${x.cap} vagas livres` : 'vaga livre'}`);
        }
      }
      if (!dia.dentistas.length) el('p', 'ep-ajuda', c2, 'Ninguém escalado neste dia.');
    }

    // por dentista
    const c3 = cartao(alvo, 'Vagas por dentista', 'Ordenado por quem tem mais vaga livre. Clique para filtrar o painel.');
    legenda(c3, [['ep-cheia', 'Preenchidas'], ['ep-livre', 'Livres']]);
    const semFiltro = estado.dentista;
    estado.dentista = '';
    const todos = diasDoPeriodo(m).flatMap((d) => d.dentistas);
    estado.dentista = semFiltro;
    const porDent = [...new Set(todos.map((x) => x.nome))].map((nome) => { const l = todos.filter((x) => x.nome === nome); const v = soma(l, 'vagas'), p = soma(l, 'preenchidas'); return { nome, v, p, l: v - p }; }).sort((a, b) => b.l - a.l);
    const maxD = Math.max(1, ...porDent.map((d) => d.v));
    for (const d of porDent) {
      const b = el('button', `ep-linha${estado.dentista === d.nome ? ' ativo' : ''}`, c3);
      b.type = 'button';
      el('span', 'ep-nome', b, d.nome);
      const trilho = el('span', 'ep-trilho', b);
      el('i', 'ep-cheia', trilho).style.width = `${(100 * d.p) / maxD}%`;
      el('i', 'ep-livre', trilho).style.width = `${(100 * d.l) / maxD}%`;
      el('span', 'ep-valor', b, `${d.l} livres · ${pct(d.p, d.v)}%`);
      comDica(b, `${d.nome}: ${d.p} preenchidas, ${d.l} livres de ${d.v}`);
      b.addEventListener('click', () => { estado.dentista = estado.dentista === d.nome ? '' : d.nome; redesenhar(); });
    }

    // mapa das cadeiras (clinica toda)
    const base = m.dias.filter((d) => dias.some((x) => x.dia === d.dia));
    if (base.some((d) => d.horas)) {
      const c4 = cartao(alvo, 'Mapa das cadeiras', `Cadeiras com paciente em cada horário (de ${m.cadeiras}). Quanto mais forte o vermelho, mais cheia a clínica.`);
      const g = el('div', 'ep-grade ep-mapa', el('div', 'ep-rola', c4));
      g.style.gridTemplateColumns = `44px repeat(${base.length}, minmax(34px, 1fr))`;
      el('span', null, g);
      for (const d of base) el('span', 'ep-eixo', g, dd(d.dia));
      for (const h of HORAS) {
        el('span', 'ep-eixo', g, `${h}h`);
        for (const d of base) {
          const x = d.horas[h];
          const q = el('button', 'ep-cel', g, String(x.cheias));
          q.type = 'button';
          q.style.background = `rgba(214, 69, 80, ${0.08 + 0.92 * Math.min(1, x.cheias / m.cadeiras)})`;
          comDica(q, `${SEM[d.sem]} ${dd(d.dia)} às ${h}h: ${x.cheias} com paciente, ${m.cadeiras - x.cheias} ociosas (${Math.max(0, m.cadeiras - x.escalados)} sem dentista)`);
          q.addEventListener('click', () => { estado.dia = d.dia; redesenhar(); });
        }
      }
    }

    // conferencia agenda x escala
    const nums = new Set(dias.map((d) => d.dia));
    const fora = (m.foraDaEscala || []).filter((x) => nums.has(x.dia) && (!estado.dentista || x.nome === estado.dentista));
    if (fora.length || m.avisos.length) {
      const c5 = el('details', 'ep-cartao', alvo);
      el('summary', null, c5, `⚠ Conferir: ${fora.length + m.avisos.length} ponto(s) em que agenda e escala não batem`);
      for (const x of fora) el('p', 'ep-ajuda', c5, `${dd(x.dia)}/${dd(m.mes)}: ${x.nome} tem ${x.agendamentos} agendamento(s) no Clinicorp sem estar na escala.`);
      for (const a of m.avisos) el('p', 'ep-ajuda', c5, a);
    }

    // tabela por dia
    const c6 = el('details', 'ep-cartao', alvo);
    el('summary', null, c6, 'Ver em tabela');
    const t = el('table', 'ep-tabela', el('div', 'ep-rola', c6));
    const linha = (l, tag) => { const tr = el('tr', null, t); for (const v of l) el(tag, null, tr, String(v)); };
    linha(['Dia', 'Vagas', 'Preenchidas', 'Livres', 'Dentistas (preenchidas/vagas)'], 'th');
    for (const d of dias) linha([`${SEM[d.sem]} ${dd(d.dia)}`, d.vagas, d.preenchidas, d.livres, d.dentistas.map((x) => `${x.nome} ${x.preenchidas}/${x.vagas}`).join(' · ') || 'ninguém'], 'td');

    if (rolagem) rolagem.scrollTop = posicao;
  }

  // todos os dentistas x todos os dias do periodo: cada celula = vagas livres
  function geral(m, dias) {
    const c = cartao(alvo, 'Todos os dentistas', 'Cada quadro mostra as vagas livres daquele dia. Clique no nome do dentista ou em um dia para ver os horários.');
    legenda(c, [['ep-livre', 'Tem vaga livre (o número é a quantidade)'], ['ep-cheia', 'Agenda cheia'], ['ep-fora', 'Não atende']]);
    const t = el('table', 'ep-geral', el('div', 'ep-rola', c));
    const cab = el('tr', null, t);
    el('th', 'ep-fixa', cab, 'Dentista');
    for (const d of dias) el('th', null, cab, `${SEM[d.sem]} ${dd(d.dia)}`);
    for (const x of ['Livres', 'Preench.', 'Ocup.']) el('th', 'ep-total', cab, x);
    const abrir = (dentista, dia) => { estado.visao = 'detalhe'; estado.dentista = dentista; if (dia) estado.dia = dia; redesenhar(); };
    const celula = (tr, cls, texto, dica, aoClicar) => {
      const b = el('button', `ep-cel ${cls}`, el('td', null, tr), texto);
      b.type = 'button';
      comDica(b, dica);
      b.addEventListener('click', aoClicar);
    };
    const nomes = m.dentistas.map((d) => d.nome).filter((n) => dias.some((d) => d.dentistas.some((x) => x.nome === n)));
    const linhas = nomes.map((nome) => {
      const l = dias.map((d) => d.dentistas.find((x) => x.nome === nome));
      const v = soma(l.filter(Boolean), 'vagas'), p = soma(l.filter(Boolean), 'preenchidas');
      return { nome, l, v, p };
    }).sort((a, b) => (b.v - b.p) - (a.v - a.p));
    for (const r of linhas) {
      const tr = el('tr', null, t);
      const b = el('button', 'ep-nome-botao', el('th', 'ep-fixa', tr), r.l.some((x) => x?.cap > 1) ? `${r.nome} (${r.l.find((x) => x?.cap > 1).cap}/h)` : r.nome);
      b.type = 'button';
      b.addEventListener('click', () => abrir(r.nome));
      r.l.forEach((x, i) => {
        const d = dias[i];
        const quando = `${r.nome}, ${SEM[d.sem]} ${dd(d.dia)}`;
        if (!x) { celula(tr, 'ep-fora', '', `${quando}: não atende`, () => abrir('', d.dia)); return; }
        const livres = x.vagas - x.preenchidas;
        celula(tr, livres ? 'ep-livre' : 'ep-cheia', String(livres), `${quando}: ${livres} livres, ${x.preenchidas} preenchidas`, () => abrir(r.nome, d.dia));
      });
      el('td', 'ep-total', tr, String(r.v - r.p));
      el('td', 'ep-total', tr, String(r.p));
      el('td', 'ep-total', tr, `${pct(r.p, r.v)}%`);
    }
    const fim = el('tr', 'ep-soma', t);
    el('th', 'ep-fixa', fim, 'Total livres no dia');
    for (const d of dias) el('td', null, fim, String(d.livres));
    el('td', 'ep-total', fim, String(soma(dias, 'livres')));
    el('td', 'ep-total', fim, String(soma(dias, 'preenchidas')));
    el('td', 'ep-total', fim, `${pct(soma(dias, 'preenchidas'), soma(dias, 'vagas'))}%`);
  }

  window.escalaPainel = (destino, dados) => {
    alvo = destino;
    painel = dados;
    const meses = dados?.meses || [];
    if (!meses.some((m) => m.chave === estado.mes)) {
      const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Maceio' }).slice(0, 7);
      estado.mes = (meses.find((m) => m.chave >= hoje) || meses[meses.length - 1])?.chave || null;
      estado.semana = 'tudo'; estado.dentista = ''; estado.dia = null;
    }
    redesenhar();
  };
})();
