// Aba "Tribo de Agentes": o time de IA do funil (CRC -> Pós-Agendamento -> Pós-Venda / Não Fechou).
// Cada agente tem a sua sub-aba: ligar/desligar, nome, objetivo, tom, instruções que o dono ensina, horário de
// funcionamento, biblioteca de arquivos e (nos dois follow-ups) a cadência passo a passo, dia a dia, com anexos.
(() => {
  const subnav = document.getElementById('triboSubnav');
  const painel = document.getElementById('triboPainel');
  const funilEl = document.getElementById('triboFunil');
  if (!subnav || !painel || !funilEl) return;

  let dados = null; // { agentes, objetivos, tons }
  let modelos = null; // { modelos, rotulos }
  let atual = 'crc';
  let timer = null;
  const rascunhoPassos = {}; // agente -> passos em edicao (sobrevive a repintar a tela enquanto nao salva)
  const MAX_BYTES = 50 * 1024 * 1024;

  const senha = () => sessionStorage.getItem('jarvis_password') || '';
  async function api(metodo, caminho, corpo) {
    const res = await fetch(caminho, { method: metodo, headers: { 'Content-Type': 'application/json', 'x-app-password': senha() }, body: corpo ? JSON.stringify(corpo) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.erro || `Erro ${res.status}`);
    return json;
  }
  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
  const NOMES_ETAPA = { novo_lead: 'Novo Lead', em_atendimento: 'Em Atendimento', em_negociacao: 'Em negociação', pre_agendado: 'Pré-agendamento', agendado: 'Agendado', nao_compareceu: 'Não compareceu', comprou: 'Comprou', nao_comprou: 'Não comprou' };
  const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const EXT_TIPO = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4', wav: 'audio/wav', opus: 'audio/ogg', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

  function quando(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    const dia = (x) => x.toLocaleDateString('en-CA', { timeZone: 'America/Maceio' });
    const hora = d.toLocaleTimeString('pt-BR', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false });
    return dia(d) === dia(new Date()) ? `Hoje ${hora}` : `${d.toLocaleDateString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit' })} ${hora}`;
  }
  const tamanhoTexto = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  const iconeArquivo = (tipo) => (tipo.startsWith('image/') ? '🖼️' : tipo.startsWith('video/') ? '🎬' : tipo.startsWith('audio/') ? '🎧' : tipo === 'application/pdf' ? '📄' : '📝');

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
  function secao(titulo, subtitulo) {
    const s = el('section', 'tribo-secao');
    const cab = el('div', 'tribo-secao-cab');
    cab.appendChild(el('h4', '', titulo));
    if (subtitulo) cab.appendChild(el('p', '', subtitulo));
    s.appendChild(cab);
    return s;
  }
  function opcao(select, valor, texto, marcado) { const o = el('option', '', texto); o.value = valor; if (marcado) o.selected = true; select.appendChild(o); }

  // ---------- arquivos (biblioteca do agente e anexos de cada passo) ----------
  function enviar(arquivo, agente, passoId, descricao, aoProgresso) {
    return new Promise((resolve, reject) => {
      if (arquivo.size > MAX_BYTES) return reject(new Error('Arquivo grande demais — o máximo é 50 MB.'));
      const ext = (arquivo.name.split('.').pop() || '').toLowerCase();
      const tipo = arquivo.type || EXT_TIPO[ext] || 'application/octet-stream';
      const qs = new URLSearchParams({ nome: arquivo.name, tipo, descricao: descricao || '' });
      if (passoId) qs.set('passo', String(passoId));
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `/api/tribo/${agente}/arquivos?${qs}`);
      xhr.setRequestHeader('x-app-password', senha());
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = (ev) => { if (ev.lengthComputable && aoProgresso) aoProgresso(Math.round((ev.loaded / ev.total) * 100)); };
      xhr.onload = () => {
        let json = {};
        try { json = JSON.parse(xhr.responseText); } catch { /* resposta nao-JSON */ }
        if (xhr.status >= 200 && xhr.status < 300) resolve(json.arquivo); else reject(new Error(json.erro || `Erro ${xhr.status}`));
      };
      xhr.onerror = () => reject(new Error('Falha de conexão ao enviar o arquivo.'));
      xhr.send(arquivo);
    });
  }

  // lista de arquivos + botao de anexar. `lista` e o array do proprio agente/passo (mutado ao anexar/apagar).
  function blocoArquivos({ agente, passoId, lista, pedirDescricao, dicaDescricao }) {
    const raiz = el('div', 'tribo-arquivos');
    const itens = el('div', 'tribo-arq-lista');
    const status = el('span', 'tribo-status');

    function pintar() {
      itens.textContent = '';
      if (!lista.length) itens.appendChild(el('p', 'agenda-vazia', 'Nenhum arquivo ainda.'));
      for (const f of lista) {
        const linha = el('div', 'tribo-arq');
        linha.appendChild(el('span', 'tribo-arq-icone', iconeArquivo(f.tipo)));
        const meio = el('div', 'tribo-arq-meio');
        meio.appendChild(el('strong', '', f.nome));
        meio.appendChild(el('small', '', `${tamanhoTexto(f.tamanho)} · ${f.tipo.split('/').pop().slice(0, 28)}`));
        if (pedirDescricao) {
          const d = el('input'); d.type = 'text'; d.maxLength = 400; d.value = f.descricao || '';
          d.placeholder = dicaDescricao || 'Quando a IA deve usar este arquivo?';
          d.addEventListener('change', async () => {
            try { await api('PUT', `/api/tribo/arquivos/${f.id}`, { descricao: d.value }); f.descricao = d.value; status.textContent = '✓ Descrição salva'; } catch (err) { status.textContent = `Erro: ${err.message}`; }
          });
          meio.appendChild(d);
        }
        linha.appendChild(meio);
        const apagar = el('button', 'tribo-mini', '🗑');
        apagar.type = 'button'; apagar.title = 'Apagar arquivo';
        apagar.addEventListener('click', async () => {
          if (!confirm(`Apagar "${f.nome}"?`)) return;
          try { await api('DELETE', `/api/tribo/arquivos/${f.id}`); lista.splice(lista.indexOf(f), 1); pintar(); } catch (err) { status.textContent = `Erro: ${err.message}`; }
        });
        linha.appendChild(apagar);
        itens.appendChild(linha);
      }
    }

    const barra = el('div', 'tribo-arq-barra');
    let descricaoNova = null;
    if (pedirDescricao) {
      descricaoNova = el('input'); descricaoNova.type = 'text'; descricaoNova.maxLength = 400;
      descricaoNova.placeholder = dicaDescricao || 'Quando a IA deve usar? (ex.: catálogo de preços — mande quando perguntarem valores)';
      barra.appendChild(descricaoNova);
    }
    const escolher = el('input'); escolher.type = 'file'; escolher.hidden = true; escolher.multiple = true;
    escolher.accept = 'image/*,audio/*,video/*,.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const botao = el('button', 'tribo-anexar', '📎 Anexar arquivo');
    botao.type = 'button';
    botao.addEventListener('click', () => escolher.click());
    escolher.addEventListener('change', async () => {
      const arquivos = [...escolher.files];
      escolher.value = '';
      botao.disabled = true;
      for (const arq of arquivos) {
        try {
          status.textContent = `Enviando ${arq.name}… 0%`;
          const novo = await enviar(arq, agente, passoId, descricaoNova?.value || '', (p) => { status.textContent = `Enviando ${arq.name}… ${p}%`; });
          lista.push({ id: novo.id, nome: novo.nome, tipo: novo.tipo, tamanho: novo.tamanho, descricao: descricaoNova?.value || '' });
          status.textContent = `✓ ${arq.name} anexado`;
        } catch (err) {
          status.textContent = `Erro em ${arq.name}: ${err.message}`;
        }
      }
      if (descricaoNova) descricaoNova.value = '';
      botao.disabled = false;
      pintar();
    });
    barra.appendChild(botao);
    barra.appendChild(escolher);
    barra.appendChild(status);
    raiz.appendChild(itens);
    raiz.appendChild(barra);
    raiz.appendChild(el('small', 'tribo-dica', 'Imagem, PDF, Word, vídeo ou áudio, até 50 MB cada. Vídeo acima de 16 MB vai como documento (o WhatsApp não aceita maior como vídeo).'));
    pintar();
    return raiz;
  }

  // ---------- cadencia (follow-ups) ----------
  function cartaoPasso(a, passos, p, indice, repintar) {
    const c = el('div', `tribo-passo${p.ativo === false ? ' inativo' : ''}`);
    const cab = el('div', 'tribo-passo-cab');
    const titulo = el('strong', '', `Passo ${indice + 1}`);
    const resumo = el('span', 'tribo-passo-resumo');
    const textoQuando = () => (p.ref === 'antes_consulta' ? (Number(p.dia) === 0 ? 'no dia da consulta' : `${p.dia} dia(s) antes da consulta`) : (Number(p.dia) === 0 ? 'logo ao entrar na etapa' : `${p.dia} dia(s) após entrar na etapa`));
    const atualizarResumo = () => { resumo.textContent = `${textoQuando()}${p.hora ? ` às ${p.hora}` : ''}${p.rotulo ? ` · ${p.rotulo}` : ''}`; };
    atualizarResumo();
    cab.appendChild(titulo); cab.appendChild(resumo);
    const direita = el('div', 'tribo-passo-acoes');
    const ativoLbl = el('label', 'tribo-check');
    const ativoChk = document.createElement('input'); ativoChk.type = 'checkbox'; ativoChk.checked = p.ativo !== false;
    ativoChk.addEventListener('change', () => { p.ativo = ativoChk.checked; c.classList.toggle('inativo', !p.ativo); });
    ativoLbl.appendChild(ativoChk); ativoLbl.appendChild(document.createTextNode(' ativo'));
    const apagar = el('button', 'tribo-mini', '🗑'); apagar.type = 'button'; apagar.title = 'Remover passo';
    apagar.addEventListener('click', () => {
      if (p.id && p.arquivos?.length && !confirm('Remover este passo também apaga os anexos dele (depois de salvar). Continuar?')) return;
      passos.splice(passos.indexOf(p), 1); repintar();
    });
    direita.appendChild(ativoLbl); direita.appendChild(apagar);
    cab.appendChild(direita);
    c.appendChild(cab);

    const grade = el('div', 'tribo-passo-grade');
    if (a.id === 'pos_agendamento') {
      const ref = el('select');
      opcao(ref, 'apos_entrada', 'dias DEPOIS de agendar', p.ref !== 'antes_consulta');
      opcao(ref, 'antes_consulta', 'dias ANTES da consulta', p.ref === 'antes_consulta');
      ref.addEventListener('change', () => { p.ref = ref.value; atualizarResumo(); });
      grade.appendChild(campo('Contar a partir de', ref));
    } else p.ref = 'apos_entrada';
    const dia = el('input'); dia.type = 'number'; dia.min = 0; dia.max = 365; dia.value = p.dia ?? 0;
    dia.addEventListener('input', () => { p.dia = Number(dia.value) || 0; atualizarResumo(); });
    grade.appendChild(campo('Dia', dia, '0 = no próprio dia'));
    const hora = el('input'); hora.type = 'time'; hora.value = p.hora || '';
    hora.addEventListener('input', () => { p.hora = hora.value; atualizarResumo(); });
    grade.appendChild(campo('Hora (opcional)', hora, 'Vazio = qualquer hora do horário do agente'));
    const rot = el('select');
    opcao(rot, '', '— tipo do contato —', !p.rotulo);
    for (const r of modelos.rotulos) opcao(rot, r, r, p.rotulo === r);
    if (p.rotulo && !modelos.rotulos.includes(p.rotulo)) opcao(rot, p.rotulo, p.rotulo, true);
    rot.addEventListener('change', () => { p.rotulo = rot.value; atualizarResumo(); });
    grade.appendChild(campo('Tipo do contato', rot));
    const modo = el('select');
    opcao(modo, 'ia', 'IA escreve a partir da instrução', p.modo !== 'fixo');
    opcao(modo, 'fixo', 'Texto fixo (você escreve)', p.modo === 'fixo');
    grade.appendChild(campo('Como a mensagem sai', modo));
    const cond = el('select');
    opcao(cond, '', 'Sempre (no dia)', !p.condicao);
    opcao(cond, 'respondeu', 'Só se o lead já respondeu algo', p.condicao === 'respondeu');
    cond.addEventListener('change', () => { p.condicao = cond.value; });
    grade.appendChild(campo('Quando enviar', cond, 'Sem resposta em 24h depois do dia, o passo é descartado.'));
    if (a.id === 'pos_venda') {
      const prod = el('input'); prod.type = 'text'; prod.maxLength = 160; prod.value = p.produto || '';
      prod.placeholder = 'ex.: implante, clareamento (vazio = todos)';
      prod.addEventListener('input', () => { p.produto = prod.value; });
      grade.appendChild(campo('Só para quem fechou', prod, 'Palavras-chave (separe por vírgula) que precisam estar numa etiqueta do card, como "Fechou: Implante". Vazio = vale para todos.'));
    }
    c.appendChild(grade);

    const texto = el('textarea'); texto.rows = 4;
    const rotuloTexto = el('label', '');
    const dicaTexto = el('small', '');
    const pintarTexto = () => {
      const fixo = p.modo === 'fixo';
      rotuloTexto.textContent = fixo ? 'Texto da mensagem' : 'O que a IA deve fazer neste passo';
      texto.value = fixo ? (p.textoFixo || '') : (p.instrucao || '');
      texto.placeholder = fixo ? 'Escreva a mensagem exatamente como deve sair. Use {nome} para o primeiro nome do lead.' : 'Descreva a abordagem do dia: o que dizer, que pergunta fazer, que prova social usar… A IA escreve a mensagem natural, sem repetir os dias anteriores.';
      dicaTexto.textContent = fixo ? 'Sai igual para todos, com {nome} trocado pelo primeiro nome.' : 'A IA segue esta instrução, o tom do agente e as instruções gerais dele.';
    };
    modo.addEventListener('change', () => { p.modo = modo.value; pintarTexto(); });
    texto.addEventListener('input', () => { if (p.modo === 'fixo') p.textoFixo = texto.value; else p.instrucao = texto.value; });
    pintarTexto();
    const wTexto = el('div', 'tribo-campo');
    wTexto.appendChild(rotuloTexto); wTexto.appendChild(texto); wTexto.appendChild(dicaTexto);
    c.appendChild(wTexto);

    const anexos = el('div', 'tribo-campo');
    anexos.appendChild(el('label', '', 'Anexos deste passo (saem logo depois do texto)'));
    if (p.id) {
      if (!p.arquivos) p.arquivos = [];
      anexos.appendChild(blocoArquivos({ agente: a.id, passoId: p.id, lista: p.arquivos, pedirDescricao: false }));
    } else {
      anexos.appendChild(el('small', 'tribo-dica', '💾 Salve a cadência primeiro — depois de salvo, este passo aceita anexos.'));
    }
    c.appendChild(anexos);
    return c;
  }

  function secaoCadencia(a) {
    const s = secao('Cadência: o que é enviado em cada dia', a.id === 'pos_agendamento'
      ? 'Um passo por contato. Conte a partir do agendamento ou da consulta, e configure o que a IA faz e anexa em cada dia, até o grande dia.'
      : a.id === 'pos_venda'
        ? 'Um passo por contato depois da compra, dia a dia: agradecimento, informação útil, acompanhamento, pedido de indicação (use {link_indicacao} para o formulário da aba Indicações) e novos serviços. Passos podem valer só para um produto fechado.'
        : 'Um passo por tentativa de recuperar o lead, dia a dia, com a abordagem e os anexos de cada uma, até virar Lead Frio.');
    if (!rascunhoPassos[a.id]) rascunhoPassos[a.id] = JSON.parse(JSON.stringify(a.passos));
    const passos = rascunhoPassos[a.id];
    const lista = el('div', 'tribo-passos');
    const status = el('span', 'tribo-status');

    function repintar() {
      lista.textContent = '';
      if (!passos.length) lista.appendChild(el('p', 'agenda-vazia', 'Nenhum passo ainda. Use o modelo sugerido ou adicione o primeiro passo.'));
      passos.forEach((p, i) => lista.appendChild(cartaoPasso(a, passos, p, i, repintar)));
    }
    repintar();
    s.appendChild(lista);

    const barra = el('div', 'tribo-rodape');
    const novo = el('button', 'tribo-anexar', '＋ Adicionar passo'); novo.type = 'button';
    novo.addEventListener('click', () => {
      const ultimo = passos[passos.length - 1];
      passos.push({ ref: a.id === 'pos_agendamento' ? 'antes_consulta' : 'apos_entrada', dia: ultimo ? Number(ultimo.dia) + (a.id === 'pos_agendamento' ? 0 : 1) : 0, hora: '', rotulo: '', modo: 'ia', instrucao: '', textoFixo: '', ativo: true, produto: '', condicao: '', arquivos: [] });
      repintar();
    });
    const modelo = el('button', 'tribo-anexar', '✨ Usar modelo sugerido'); modelo.type = 'button';
    modelo.addEventListener('click', () => {
      if (passos.length && !confirm('Substituir a cadência atual pelo modelo? Os passos de hoje (e os anexos deles) serão removidos quando você salvar.')) return;
      passos.length = 0;
      for (const m of modelos.modelos[a.id] || []) passos.push({ ...m, textoFixo: '', ativo: true, arquivos: [] });
      repintar();
    });
    const salvar = el('button', 'tribo-salvar', 'Salvar cadência'); salvar.type = 'button';
    salvar.addEventListener('click', async () => {
      status.textContent = 'Salvando…';
      try {
        await api('PUT', `/api/tribo/${a.id}/passos`, { passos: passos.map((p) => ({ id: p.id, ref: p.ref, dia: p.dia, hora: p.hora, rotulo: p.rotulo, modo: p.modo, instrucao: p.instrucao, textoFixo: p.textoFixo, ativo: p.ativo, produto: p.produto || '', condicao: p.condicao || '' })) });
        delete rascunhoPassos[a.id];
        await carregar(true);
        const msg = painel.querySelector('.tribo-status-cadencia');
        if (msg) msg.textContent = '✓ Cadência salva';
      } catch (err) { status.textContent = `Erro: ${err.message}`; }
    });
    status.classList.add('tribo-status-cadencia');
    barra.appendChild(novo); barra.appendChild(modelo); barra.appendChild(salvar); barra.appendChild(status);
    s.appendChild(barra);
    return s;
  }

  // ---------- tela do agente ----------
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
    chk.type = 'checkbox'; chk.checked = a.ativo; chk.disabled = !a.disponivel;
    const trilha = el('span', 'auto-switch-track');
    trilha.appendChild(el('span', 'auto-switch-thumb'));
    sw.appendChild(chk); sw.appendChild(trilha);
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

    if (!a.disponivel) painel.appendChild(el('div', 'tribo-aviso-fase', `Este agente entra na fase ${a.fase}. Você já pode deixar tudo configurado aqui (cadência, anexos e horário); ele só começa a falar com leads quando for liberado.`));

    // --- identidade e instrucoes
    const form = secao('Identidade e instruções');
    const grade = el('div', 'tribo-form');
    const nome = el('input'); nome.type = 'text'; nome.maxLength = 60; nome.value = a.nome;
    grade.appendChild(campo('Nome do agente', nome));
    let objetivo = null;
    if (a.id === 'crc') {
      objetivo = el('select');
      for (const o of dados.objetivos) opcao(objetivo, o.id, o.nome, o.id === a.objetivo);
      grade.appendChild(campo('O que ele tenta agendar', objetivo, 'Clínica: avaliação. Venda de serviço ou do app Lumia: reunião.'));
    }
    const tom = el('select');
    for (const t of dados.tons) opcao(tom, t.id, t.nome, t.id === a.tom);
    grade.appendChild(campo('Tom de voz', tom));
    const instr = el('textarea'); instr.rows = 8; instr.value = a.instrucoes;
    instr.placeholder = a.id === 'crc'
      ? 'Ensine o agente. Ex.: quem somos, o que vendemos, preços que pode falar, diferenciais, objeções comuns e como responder, o que NUNCA prometer, quando chamar a equipe…'
      : 'Ensine o agente: o que ele deve fazer, dizer e evitar, ofertas e limites (ex.: desconto máximo), provas sociais que pode usar…';
    grade.appendChild(campo('Instruções do dono (você ensina o agente)', instr, 'O agente segue isto à risca em todos os passos. Nunca coloque senhas nem dados de pacientes aqui.'));
    form.appendChild(grade);
    painel.appendChild(form);

    // --- horario de funcionamento
    const horario = secao('Horário de funcionamento', a.id === 'crc'
      ? 'Fora do horário o CRC não responde: as mensagens ficam guardadas e ele responde quando abrir. Enquanto o CRC estiver ligado com horário próprio, este horário vale no lugar do definido na aba Auto Atendimento.'
      : 'O agente só envia mensagens dentro deste horário e destes dias.');
    const hGrade = el('div', 'tribo-form');
    const hLbl = el('label', 'tribo-check');
    const hChk = document.createElement('input'); hChk.type = 'checkbox'; hChk.checked = a.horarioAtivo;
    hLbl.appendChild(hChk); hLbl.appendChild(document.createTextNode(' Definir horário de funcionamento deste agente'));
    hGrade.appendChild(hLbl);
    const hLinha = el('div', 'tribo-passo-grade');
    const hi = el('input'); hi.type = 'time'; hi.value = a.horaInicio;
    const hf = el('input'); hf.type = 'time'; hf.value = a.horaFim;
    hLinha.appendChild(campo('Abre às', hi));
    hLinha.appendChild(campo('Fecha às', hf));
    hGrade.appendChild(hLinha);
    const diasEl = el('div', 'tribo-dias');
    const diasChk = DIAS.map((nomeDia, i) => {
      const l = el('label', 'tribo-dia');
      const c = document.createElement('input'); c.type = 'checkbox'; c.checked = a.diasSemana.includes(i);
      l.appendChild(c); l.appendChild(el('span', '', nomeDia));
      diasEl.appendChild(l);
      return c;
    });
    hGrade.appendChild(diasEl);
    const alternarHorario = () => { for (const x of [hi, hf, ...diasChk]) x.disabled = !hChk.checked; hLinha.classList.toggle('apagado', !hChk.checked); diasEl.classList.toggle('apagado', !hChk.checked); };
    hChk.addEventListener('change', alternarHorario);
    alternarHorario();
    let parar = null;
    if (a.temCadencia) {
      const pLbl = el('label', 'tribo-check');
      parar = document.createElement('input'); parar.type = 'checkbox'; parar.checked = a.pararSeResponder;
      pLbl.appendChild(parar); pLbl.appendChild(document.createTextNode(' Parar a cadência quando o lead responder (quem responde é o atendimento normal)'));
      hGrade.appendChild(pLbl);
    }
    let clinicorpAuto = null;
    if (a.id === 'pos_agendamento') {
      const cLbl = el('label', 'tribo-check');
      clinicorpAuto = document.createElement('input'); clinicorpAuto.type = 'checkbox'; clinicorpAuto.checked = a.clinicorpAuto;
      cLbl.appendChild(clinicorpAuto); cLbl.appendChild(document.createTextNode(' Mover o card sozinho pelo Clinicorp quando a consulta passar (Compareceu / Não compareceu)'));
      hGrade.appendChild(cLbl);
      hGrade.appendChild(el('small', 'tribo-dica', 'Desligado: você arrasta o card na mão. Só age com o Clinicorp conectado e o agente ligado; consulta cancelada ou sem status claro não mexe no card. "Comprou" e "Não comprou" entram com o agente Não Fechou.'));
    }
    horario.appendChild(hGrade);
    painel.appendChild(horario);

    // --- Nao Fechou: oferta programada, teto de desconto, decisao pelo Clinicorp e fim do funil (Lead Frio)
    let oferta = null; let teto = null; let diasDecisao = null; let diasFrio = null; let clinicorpNF = null;
    if (a.id === 'nao_fechou') {
      const sec = secao('Oferta, decisão e fim do funil', 'A IA só apresenta a oferta que você programar aqui e nunca passa do teto de desconto. O texto que ela escrever é conferido pelo sistema antes de sair.');
      const g = el('div', 'tribo-form');
      oferta = el('textarea'); oferta.rows = 4; oferta.value = a.ofertaTexto;
      oferta.placeholder = 'Ex.: avaliação de retorno gratuita + 10% no pagamento à vista, válido por 7 dias. (Deixe vazio para a IA não oferecer nada.)';
      g.appendChild(campo('Oferta programada', oferta, 'Usada no contato do tipo "Oferta programada" da cadência.'));
      teto = el('input'); teto.type = 'number'; teto.min = 0; teto.max = 100; teto.value = a.descontoMax ?? '';
      teto.placeholder = 'vazio = nenhum desconto';
      g.appendChild(campo('Teto de desconto (%)', teto, 'Vazio ou 0 = a IA não pode citar desconto. Se ela escrever um percentual acima do teto, a mensagem NÃO sai.'));
      const linhaN = el('div', 'tribo-passo-grade');
      diasDecisao = el('input'); diasDecisao.type = 'number'; diasDecisao.min = 0; diasDecisao.max = 30; diasDecisao.value = a.diasDecisao;
      linhaN.appendChild(campo('Dias para decidir "não comprou"', diasDecisao, 'Quem compareceu e não aprovou o orçamento nesse prazo vai para Não comprou.'));
      diasFrio = el('input'); diasFrio.type = 'number'; diasFrio.min = 1; diasFrio.max = 60; diasFrio.value = a.diasLeadFrio;
      linhaN.appendChild(campo('Dias até virar Lead Frio', diasFrio, 'Depois do último passo, sem resposta, o lead vai para Perdido / Lead Frio.'));
      g.appendChild(linhaN);
      const cLbl = el('label', 'tribo-check');
      clinicorpNF = document.createElement('input'); clinicorpNF.type = 'checkbox'; clinicorpNF.checked = a.clinicorpAuto;
      cLbl.appendChild(clinicorpNF); cLbl.appendChild(document.createTextNode(' Decidir Comprou / Não comprou sozinho pelo orçamento do Clinicorp'));
      g.appendChild(cLbl);
      g.appendChild(el('small', 'tribo-dica', 'Orçamento aprovado = Comprou (também tira da cadência quem aprovar depois). Reprovado, ou sem aprovar no prazo = Não comprou. Desligado: você arrasta o card na mão.'));
      sec.appendChild(g);
      painel.appendChild(sec);
    }

    // --- cadencia (so os follow-ups)
    if (a.temCadencia) painel.appendChild(secaoCadencia(a));

    // --- biblioteca de arquivos
    const lib = secao('Arquivos do agente', a.id === 'crc'
      ? 'A IA escolhe e envia estes arquivos durante a conversa quando o assunto pedir. Descreva bem QUANDO usar cada um.'
      : 'Biblioteca geral do agente (catálogos, vídeos, depoimentos, PDFs, áudios). Os anexos que saem em um dia específico ficam dentro do passo da cadência.');
    lib.appendChild(blocoArquivos({ agente: a.id, passoId: null, lista: a.arquivos, pedirDescricao: true }));
    painel.appendChild(lib);

    // --- salvar tudo da configuracao
    const rodape = el('div', 'tribo-rodape');
    const salvarBtn = el('button', 'tribo-salvar', 'Salvar configuração');
    salvarBtn.type = 'button';
    const status = el('span', 'tribo-status');
    rodape.appendChild(salvarBtn); rodape.appendChild(status);
    painel.appendChild(rodape);

    async function salvar(extra = {}) {
      status.textContent = 'Salvando…';
      try {
        const resp = await api('PUT', `/api/tribo/${a.id}`, {
          nome: nome.value, tom: tom.value, instrucoes: instr.value,
          horarioAtivo: hChk.checked, horaInicio: hi.value, horaFim: hf.value, diasSemana: diasChk.map((c, i) => (c.checked ? i : -1)).filter((i) => i >= 0),
          ...(objetivo ? { objetivo: objetivo.value } : {}), ...(parar ? { pararSeResponder: parar.checked } : {}), ...(clinicorpAuto ? { clinicorpAuto: clinicorpAuto.checked } : {}),
          ...(clinicorpNF ? { clinicorpAuto: clinicorpNF.checked, ofertaTexto: oferta.value, descontoMax: teto.value === '' ? null : Number(teto.value), diasDecisao: Number(diasDecisao.value), diasLeadFrio: Number(diasFrio.value) } : {}), ...extra,
        });
        status.textContent = '✓ Salvo';
        if (resp.avisos?.length) { status.textContent = ''; alert(`Agente ligado. Atenção:\n\n• ${resp.avisos.join('\n\n• ')}`); }
        await carregar(false);
      } catch (err) {
        status.textContent = `Erro: ${err.message}`;
        chk.checked = a.ativo;
      }
    }
    salvarBtn.addEventListener('click', () => salvar());
    chk.addEventListener('change', () => salvar({ ativo: chk.checked }));

    // --- o que ele fez por ultimo
    const vitrine = secao('O que ele fez por último');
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
      if (!modelos) modelos = await api('GET', '/api/tribo/modelos');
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
