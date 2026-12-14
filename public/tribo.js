// Aba "Tribo de Agentes": o time de IA do funil (CRC -> Pós-Agendamento -> Pós-Venda / Não Fechou).
// Cada agente tem a sua sub-aba: ligar/desligar, nome, objetivo, tom, instruções que o dono ensina e os números reais.
(() => {
  const subnav = document.getElementById('triboSubnav');
  const painel = document.getElementById('triboPainel');
  const funilEl = document.getElementById('triboFunil');
  if (!subnav || !painel || !funilEl) return;

  let dados = null; // { agentes, objetivos, tons }
  let atual = 'crc';
  let timer = null;

  const senha = () => sessionStorage.getItem('jarvis_password') || '';
  async function api(metodo, caminho, corpo) {
    const res = await fetch(caminho, { method: metodo, headers: { 'Content-Type': 'application/json', 'x-app-password': senha() }, body: corpo ? JSON.stringify(corpo) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.erro || `Erro ${res.status}`);
    return json;
  }
  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
  const NOMES_ETAPA = { novo_lead: 'Novo Lead', em_atendimento: 'Em Atendimento', em_negociacao: 'Em negociação', pre_agendado: 'Pré-agendamento', agendado: 'Agendado', nao_compareceu: 'Não compareceu', comprou: 'Comprou', nao_comprou: 'Não comprou' };

  function quando(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    const dia = (x) => x.toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
    const hora = d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false });
    return dia(d) === dia(new Date()) ? `Hoje ${hora}` : `${d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' })} ${hora}`;
  }

  function desenharFunil() {
    funilEl.textContent = '';
    dados.agentes.forEach((a, i) => {
      const cartao = el('button', `tribo-funil-item${a.id === atual ? ' ativo' : ''}${a.ativo ? ' ligado' : ''}`);
      cartao.type = 'button';
      cartao.appendChild(el('span', 'tribo-funil-emoji', a.emoji));
      const corpo = el('span', 'tribo-funil-corpo');
      corpo.appendChild(el('strong', '', `${a.ordem}. ${a.nome}`));
      corpo.appendChild(el('small', '', `${a.metricas.leadsAgora} lead(s) agora`));
      cartao.appendChild(corpo);
      cartao.appendChild(el('span', `tribo-estado ${a.ativo ? 'on' : 'off'}`, a.ativo ? 'ligado' : a.disponivel ? 'desligado' : `fase ${a.fase}`));
      cartao.addEventListener('click', () => { atual = a.id; desenhar(); });
      funilEl.appendChild(cartao);
      if (i < dados.agentes.length - 1) funilEl.appendChild(el('span', 'tribo-seta', '➜'));
    });
  }

  function desenharSubnav() {
    subnav.textContent = '';
    for (const a of dados.agentes) {
      const b = el('button', `tribo-sub${a.id === atual ? ' ativa' : ''}`, `${a.emoji} ${a.nome}`);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => { atual = a.id; desenhar(); });
      subnav.appendChild(b);
    }
  }

  function numero(rotulo, valor) {
    const c = el('div', 'tribo-numero');
    c.appendChild(el('strong', '', String(valor)));
    c.appendChild(el('span', '', rotulo));
    return c;
  }

  function pintarNumeros(a, nums) {
    nums.textContent = '';
    nums.appendChild(numero('leads com ele agora', a.metricas.leadsAgora));
    nums.appendChild(numero('mensagens da IA hoje', a.metricas.mensagensHoje));
    nums.appendChild(numero('leads que entraram hoje', a.metricas.entradasHoje));
    if (a.id === 'crc') nums.appendChild(numero('agendamentos hoje', a.metricas.agendamentosHoje));
    nums.appendChild(numero('última ação', quando(a.metricas.ultimaEm)));
  }

  function campo(rotulo, controle, dica) {
    const w = el('div', 'tribo-campo');
    w.appendChild(el('label', '', rotulo));
    w.appendChild(controle);
    if (dica) w.appendChild(el('small', '', dica));
    return w;
  }

  async function desenharAgente() {
    const a = dados.agentes.find((x) => x.id === atual);
    painel.textContent = '';

    const topo = el('div', 'tribo-topo');
    const id = el('div', 'tribo-id');
    id.appendChild(el('span', 'tribo-avatar', a.emoji));
    const txt = el('div');
    txt.appendChild(el('h3', '', a.nome === a.setor ? a.nome : `${a.nome} · ${a.setor}`));
    txt.appendChild(el('p', '', a.funcao));
    id.appendChild(txt);
    topo.appendChild(id);

    const sw = el('label', 'auto-switch');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = a.ativo;
    chk.disabled = !a.disponivel;
    const trilha = el('span', 'auto-switch-track');
    trilha.appendChild(el('span', 'auto-switch-thumb'));
    sw.appendChild(chk);
    sw.appendChild(trilha);
    const ligar = el('div', 'tribo-ligar');
    ligar.appendChild(sw);
    ligar.appendChild(el('span', '', a.disponivel ? (a.ativo ? 'Ligado' : 'Desligado') : `Entra na fase ${a.fase}`));
    topo.appendChild(ligar);
    painel.appendChild(topo);

    const faixa = el('div', 'tribo-etapas');
    faixa.appendChild(el('span', '', 'Cuida das etapas:'));
    for (const e of a.etapas) faixa.appendChild(el('b', '', NOMES_ETAPA[e] || e));
    faixa.appendChild(el('span', '', `· entrega para: ${a.proxima}`));
    painel.appendChild(faixa);

    const nums = el('div', 'tribo-numeros');
    pintarNumeros(a, nums);
    painel.appendChild(nums);

    if (!a.disponivel) painel.appendChild(el('div', 'tribo-aviso-fase', `Este agente entra na fase ${a.fase}. Você já pode deixar tudo configurado aqui; ele só começa a falar com leads quando for liberado.`));

    // configuracao
    const form = el('div', 'tribo-form');
    const nome = el('input'); nome.type = 'text'; nome.maxLength = 60; nome.value = a.nome;
    form.appendChild(campo('Nome do agente', nome));
    let objetivo = null;
    if (a.id === 'crc') {
      objetivo = el('select');
      for (const o of dados.objetivos) { const op = el('option', '', o.nome); op.value = o.id; if (o.id === a.objetivo) op.selected = true; objetivo.appendChild(op); }
      form.appendChild(campo('O que ele tenta agendar', objetivo, 'Clínica: avaliação. Venda de serviço ou do app Lumia: reunião.'));
    }
    const tom = el('select');
    for (const t of dados.tons) { const op = el('option', '', t.nome); op.value = t.id; if (t.id === a.tom) op.selected = true; tom.appendChild(op); }
    form.appendChild(campo('Tom de voz', tom));
    const instr = el('textarea'); instr.rows = 9; instr.value = a.instrucoes;
    instr.placeholder = a.id === 'crc'
      ? 'Ensine o agente. Ex.: quem somos, o que vendemos, preços que pode falar, diferenciais, objeções comuns e como responder, o que NUNCA prometer, quando chamar a equipe…'
      : 'Ensine o agente: o que ele deve fazer, dizer e evitar, ofertas e limites (ex.: desconto máximo), provas sociais que pode usar…';
    form.appendChild(campo('Instruções do dono (você ensina o agente)', instr, 'O agente segue isto à risca. Quanto mais específico, melhor. Nunca coloque senhas nem dados de pacientes aqui.'));
    const rodape = el('div', 'tribo-rodape');
    const salvarBtn = el('button', 'tribo-salvar', 'Salvar configuração');
    salvarBtn.type = 'button';
    const status = el('span', 'tribo-status');
    rodape.appendChild(salvarBtn);
    rodape.appendChild(status);
    form.appendChild(rodape);
    painel.appendChild(form);

    async function salvar(extra = {}) {
      status.textContent = 'Salvando…';
      try {
        await api('PUT', `/api/tribo/${a.id}`, { nome: nome.value, tom: tom.value, instrucoes: instr.value, ...(objetivo ? { objetivo: objetivo.value } : {}), ...extra });
        status.textContent = '✓ Salvo';
        await carregar(false);
      } catch (err) {
        status.textContent = `Erro: ${err.message}`;
        chk.checked = a.ativo;
      }
    }
    salvarBtn.addEventListener('click', () => salvar());
    chk.addEventListener('change', () => salvar({ ativo: chk.checked }));

    // o que ele esta fazendo agora
    const vitrine = el('div', 'tribo-vitrine');
    vitrine.appendChild(el('h4', '', 'O que ele fez por último'));
    const lista = el('div', 'tribo-lista');
    lista.appendChild(el('p', 'agenda-vazia', 'Carregando…'));
    vitrine.appendChild(lista);
    painel.appendChild(vitrine);
    try {
      const { itens } = await api('GET', `/api/tribo/${a.id}/atividade`);
      lista.textContent = '';
      if (!itens.length) lista.appendChild(el('p', 'agenda-vazia', 'Ainda não mandou nenhuma mensagem nesta função.'));
      for (const i of itens) {
        const linha = el('div', 'tribo-linha');
        const cab = el('div', 'tribo-linha-cab');
        cab.appendChild(el('strong', '', i.nome));
        cab.appendChild(el('small', '', `${NOMES_ETAPA[i.etapa] || i.etapa} · ${quando(i.em)}`));
        linha.appendChild(cab);
        linha.appendChild(el('p', '', i.texto));
        lista.appendChild(linha);
      }
    } catch (err) {
      lista.textContent = '';
      lista.appendChild(el('p', 'agenda-vazia', `Não consegui carregar: ${err.message}`));
    }
  }

  function desenhar() {
    desenharFunil();
    desenharSubnav();
    desenharAgente();
  }

  async function carregar(redesenhar = true) {
    try {
      dados = await api('GET', '/api/tribo');
      if (redesenhar) desenhar();
      else {
        desenharFunil(); desenharSubnav();
        const a = dados.agentes.find((x) => x.id === atual);
        const nums = painel.querySelector('.tribo-numeros');
        if (a && nums) pintarNumeros(a, nums);
      }
    } catch (err) {
      painel.textContent = '';
      painel.appendChild(el('p', 'agenda-vazia', `Não consegui carregar a Tribo de Agentes: ${err.message}`));
    }
  }

  window.triboAoAbrir = () => {
    carregar(true);
    clearInterval(timer);
    // os numeros se atualizam sozinhos enquanto a aba esta aberta (sem redesenhar o formulario que voce esta digitando)
    timer = setInterval(() => { if (document.getElementById('tabTribo').hidden) { clearInterval(timer); return; } carregar(false); }, 20000);
  };
})();
