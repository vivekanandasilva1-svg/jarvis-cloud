// Aba ConciencIA: nucleo holografico (canvas), conversa por texto/voz e a planilha financeira alimentada pela IA.
// Usa appPassword (app.js). A animacao para sozinha quando a aba esta escondida.
(() => {
  const raiz = document.getElementById('tabConciencia');
  if (!raiz) return;
  const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const CORES = { dourado: [236, 190, 84], azul: [80, 200, 255], verde: [70, 235, 170], violeta: [180, 130, 255], prata: [215, 222, 235] };
  const prefs = Object.assign({ cor: 'dourado', brilho: 1, velocidade: 1, leve: false }, lerPrefs());
  const H = () => ({ 'x-app-password': appPassword, 'Content-Type': 'application/json' });
  const brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const num = (n) => (n ? Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
  let dados = null, vista = 'mes', mes = new Date().getMonth(), ano = String(new Date().getFullYear());
  let estado = 'idle', montado = false, rodando = false, gravador = null;

  function lerPrefs() { try { return JSON.parse(localStorage.getItem('conciencia_prefs') || '{}'); } catch { return {}; } }
  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  const $ = (s) => raiz.querySelector(s);

  function montar() {
    montado = true;
    raiz.innerHTML = `
      <section class="cia-palco">
        <canvas class="cia-nucleo" aria-hidden="true"></canvas>
        <div class="cia-status"><span class="cia-led"></span><span class="cia-status-txt">Pronta para ouvir</span></div>
        <div class="cia-ajustes-caixa">
          <button type="button" class="cia-ajustes-btn" aria-expanded="false">⚙ Ajustar</button>
          <div class="cia-ajustes" hidden>
            <label>Cor<select data-p="cor">${Object.keys(CORES).map((c) => `<option value="${c}">${c}</option>`).join('')}</select></label>
            <label>Brilho<input type="range" data-p="brilho" min="0.4" max="1.6" step="0.1"></label>
            <label>Velocidade<input type="range" data-p="velocidade" min="0.2" max="2.5" step="0.1"></label>
            <label class="cia-linha"><input type="checkbox" data-p="leve"> Modo leve (celular)</label>
            <label>Número que recebe os avisos<input type="tel" data-cfg="numeroAviso" placeholder="55 + DDD + número"></label>
            <button type="button" class="cia-salvar-num">Salvar número</button>
          </div>
        </div>
      </section>
      <section class="cia-conversa">
        <div class="cia-log" aria-live="polite"></div>
        <form class="cia-form">
          <button type="button" class="cia-mic" title="Falar" aria-label="Falar">🎙</button>
          <input type="text" class="cia-texto" placeholder="Ex.: recebi 500 do João · gastei 80 no mercado · me lembre amanhã às 9h" autocomplete="off">
          <button type="submit">Enviar</button>
        </form>
      </section>
      <div class="cia-alertas"></div>
      <div class="cia-cards"></div>
      <section class="cia-bloco">
        <div class="cia-barra">
          <div class="cia-vistas"><button type="button" data-v="mes">Mês</button><button type="button" data-v="ano">Ano</button></div>
          <select class="cia-ano"></select>
          <select class="cia-mes">${MESES.map((m, i) => `<option value="${i}">${m}</option>`).join('')}</select>
          <button type="button" class="cia-excel">⬇ Excel</button>
          <button type="button" class="cia-atualizar">Atualizar</button>
        </div>
        <form class="cia-novo">
          <select name="tipo"><option value="gasto">Saiu</option><option value="entrada">Entrou</option></select>
          <input name="descricao" placeholder="Descrição ou quem pagou" required>
          <input name="valor" type="number" step="0.01" min="0.01" placeholder="Valor" required>
          <select name="categoria"></select>
          <select name="grupo"><option value="flexivel">Flexível</option><option value="fixa">Fixa</option><option value="inesperada">Inesperada</option></select>
          <input name="data" type="date">
          <button type="submit">Lançar</button>
        </form>
        <div class="cia-planilha"></div>
      </section>
      <section class="cia-duas">
        <div class="cia-bloco"><h3>Lembretes marcados</h3><ul class="cia-lembretes"></ul></div>
        <div class="cia-bloco"><h3>Contas a pagar e receber</h3><ul class="cia-contas"></ul></div>
      </section>`;
    const anos = [2026, 2027, 2028];
    if (!anos.includes(Number(ano))) anos.push(Number(ano));
    $('.cia-ano').innerHTML = anos.sort().map((a) => `<option>${a}</option>`).join('');
    $('.cia-ano').value = ano;
    $('.cia-mes').value = String(mes);
    ligarEventos();
    aplicarPrefs();
    bolha('ia', 'Pode falar. Eu registro o que entra e o que sai, marco seus compromissos e aviso no seu número pessoal.');
  }

  function aplicarPrefs() {
    raiz.style.setProperty('--cia', CORES[prefs.cor].join(' '));
    raiz.querySelectorAll('[data-p]').forEach((i) => { if (i.type === 'checkbox') i.checked = prefs.leve; else i.value = prefs[i.dataset.p]; });
    raiz.classList.toggle('cia-leve', prefs.leve);
    redimensionar();
  }

  function ligarEventos() {
    $('.cia-ajustes-btn').onclick = () => { const p = $('.cia-ajustes'); p.hidden = !p.hidden; $('.cia-ajustes-btn').setAttribute('aria-expanded', String(!p.hidden)); };
    raiz.querySelectorAll('[data-p]').forEach((i) => { i.oninput = () => {
      const k = i.dataset.p;
      prefs[k] = i.type === 'checkbox' ? i.checked : k === 'cor' ? i.value : Number(i.value);
      localStorage.setItem('conciencia_prefs', JSON.stringify(prefs));
      aplicarPrefs();
    }; });
    $('.cia-salvar-num').onclick = async () => {
      try { await api('/api/conciencia/config', { method: 'POST', body: JSON.stringify({ numeroAviso: $('[data-cfg="numeroAviso"]').value }) }); bolha('ia', 'Número de avisos salvo.'); await carregar(); }
      catch (err) { bolha('erro', err.message); }
    };
    $('.cia-form').onsubmit = (e) => { e.preventDefault(); const t = $('.cia-texto').value.trim(); if (t) { $('.cia-texto').value = ''; enviar(t); } };
    $('.cia-mic').onclick = microfone;
    raiz.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { vista = b.dataset.v; desenhar(); }; });
    $('.cia-ano').onchange = (e) => { ano = e.target.value; carregar(); };
    $('.cia-mes').onchange = (e) => { mes = Number(e.target.value); desenhar(); };
    $('.cia-atualizar').onclick = carregar;
    $('.cia-excel').onclick = baixarExcel;
    const form = $('.cia-novo');
    form.tipo.onchange = () => { form.categoria.hidden = form.grupo.hidden = form.tipo.value === 'entrada'; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const tipo = form.tipo.value;
      const corpo = { valor: Number(form.valor.value), data: form.data.value || undefined };
      if (tipo === 'entrada') corpo.nome = form.descricao.value; else Object.assign(corpo, { descricao: form.descricao.value, categoria: form.categoria.value, grupo: form.grupo.value });
      try { await api(`/api/conciencia/${tipo}`, { method: 'POST', body: JSON.stringify(corpo) }); form.descricao.value = ''; form.valor.value = ''; await carregar(); }
      catch (err) { bolha('erro', err.message); }
    };
  }

  async function api(url, opts = {}) {
    const r = await fetch(url, { ...opts, headers: H() });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erro || `erro ${r.status}`);
    return d;
  }

  async function carregar() {
    try { dados = await api(`/api/conciencia?ano=${ano}`); desenhar(); }
    catch (err) { $('.cia-planilha').textContent = `Não consegui carregar: ${err.message}`; }
  }

  async function baixarExcel() {
    try {
      const r = await fetch(`/api/conciencia/excel?ano=${ano}`, { headers: H() });
      if (!r.ok) throw new Error((await r.json()).erro);
      const a = el('a');
      a.href = URL.createObjectURL(await r.blob());
      a.download = `financeiro-${ano}.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (err) { bolha('erro', err.message); }
  }

  // ---------- conversa ----------
  function bolha(quem, texto) {
    const log = $('.cia-log');
    const b = el('div', `cia-bolha cia-${quem}`, texto);
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }
  function mudarEstado(novo) {
    estado = novo;
    $('.cia-status-txt').textContent = { idle: 'Pronta para ouvir', ouvindo: 'Ouvindo…', pensando: 'Pensando…', falando: 'Respondendo' }[novo];
  }
  async function enviar(texto) {
    bolha('eu', texto);
    mudarEstado('pensando');
    try {
      const d = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: texto, sessionId: 'conciencia' }) });
      mudarEstado('falando');
      bolha('ia', d.reply || 'Feito.');
      await carregar();
      setTimeout(() => { if (estado === 'falando') mudarEstado('idle'); }, 2600);
    } catch (err) {
      bolha('erro', err.message);
      mudarEstado('idle');
    }
  }
  async function microfone() {
    if (gravador) { gravador.stop(); return; }
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
      const partes = [];
      gravador = new MediaRecorder(fluxo);
      gravador.ondataavailable = (e) => partes.push(e.data);
      gravador.onstop = async () => {
        const tipo = gravador.mimeType.split(';')[0];
        gravador = null;
        fluxo.getTracks().forEach((t) => t.stop());
        $('.cia-mic').classList.remove('gravando');
        mudarEstado('pensando');
        try {
          const base64 = await new Promise((ok, erro) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.onerror = erro; l.readAsDataURL(new Blob(partes, { type: tipo })); });
          const { text } = await api('/api/transcribe', { method: 'POST', body: JSON.stringify({ audioBase64: base64, mediaType: tipo }) });
          if (text) await enviar(text); else mudarEstado('idle');
        } catch (err) { bolha('erro', err.message); mudarEstado('idle'); }
      };
      gravador.start();
      $('.cia-mic').classList.add('gravando');
      mudarEstado('ouvindo');
    } catch { bolha('erro', 'Não consegui usar o microfone. Libere o acesso no navegador.'); }
  }

  // ---------- planilha ----------
  const doMes = (i) => dados.lancamentos.filter((l) => Number(l.data.slice(5, 7)) === i + 1);
  const soma = (lista) => lista.reduce((s, l) => s + l.valor, 0);
  const chaveMes = () => `${ano}-${String(mes + 1).padStart(2, '0')}`;

  function tabela(cabecalho, linhas, cls) {
    const caixa = el('div', 'cia-rolagem');
    const t = el('table', cls);
    const trh = el('tr');
    cabecalho.forEach((c) => trh.appendChild(el('th', '', c)));
    t.appendChild(trh);
    linhas.forEach(({ celulas, classe }) => {
      const tr = el('tr', classe || '');
      celulas.forEach((c) => { const td = el('td'); if (c instanceof Node) td.appendChild(c); else td.textContent = c; tr.appendChild(td); });
      t.appendChild(tr);
    });
    caixa.appendChild(t);
    return caixa;
  }

  function desenhar() {
    if (!dados) return;
    raiz.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('ativo', b.dataset.v === vista));
    $('.cia-mes').hidden = vista === 'ano';
    const sel = $('.cia-novo').categoria;
    if (!sel.options.length) dados.categorias.forEach((c) => sel.add(new Option(c, c)));
    if (document.activeElement !== $('[data-cfg="numeroAviso"]')) $('[data-cfg="numeroAviso"]').value = dados.config.numeroAviso;

    const alertas = $('.cia-alertas');
    alertas.textContent = '';
    dados.alertas.forEach((a) => alertas.appendChild(el('div', 'cia-alerta', `⚠️ ${a}`)));

    const lista = doMes(mes);
    const entrou = soma(lista.filter((l) => l.tipo === 'entrada'));
    const saidas = lista.filter((l) => l.tipo === 'saida');
    const cards = $('.cia-cards');
    cards.textContent = '';
    [['Entrou', entrou, 'ok'], ['Saiu', soma(saidas), 'ruim'], ['Saldo', entrou - soma(saidas), entrou - soma(saidas) < 0 ? 'ruim' : 'ok'],
      ['Fixas', soma(saidas.filter((l) => l.grupo === 'fixa'))], ['Flexíveis', soma(saidas.filter((l) => l.grupo === 'flexivel'))], ['Inesperadas', soma(saidas.filter((l) => l.grupo === 'inesperada'))]]
      .forEach(([nome, v, cls]) => { const c = el('div', `cia-card ${cls || ''}`); c.append(el('span', '', `${nome} · ${MESES[mes]}`), el('strong', '', brl(v))); cards.appendChild(c); });

    const area = $('.cia-planilha');
    area.textContent = '';
    if (vista === 'ano') desenharAno(area); else desenharMes(area, lista);
    desenharListas();
  }

  function desenharAno(area) {
    const porMes = (f) => MESES.map((_, i) => soma(doMes(i).filter(f)));
    const linha = (nome, v, classe) => ({ celulas: [nome, ...v.map(num), num(v.reduce((a, b) => a + b, 0))], classe });
    const entradas = porMes((l) => l.tipo === 'entrada');
    const saidas = porMes((l) => l.tipo === 'saida');
    const nomes = [...new Set(dados.lancamentos.filter((l) => l.tipo === 'entrada').map((l) => l.descricao))];
    area.appendChild(tabela(['Conta', ...MESES, 'Total'], [
      linha('Renda total', entradas, 'forte'),
      ...nomes.map((n) => linha(`↳ ${n}`, porMes((l) => l.tipo === 'entrada' && l.descricao === n))),
      linha('Despesa total', saidas, 'forte'),
      ...dados.categorias.map((c) => linha(c, porMes((l) => l.tipo === 'saida' && l.categoria === c))),
      linha('Saldo', entradas.map((v, i) => v - saidas[i]), 'forte'),
    ], 'cia-tabela'));
  }

  function desenharMes(area, lista) {
    let totalPrev = 0, totalReal = 0;
    const linhas = dados.categorias.map((c) => {
      const prev = dados.previstos.find((p) => p.mes === chaveMes() && p.categoria === c)?.valor || 0;
      const real = soma(lista.filter((l) => l.tipo === 'saida' && l.categoria === c));
      totalPrev += prev; totalReal += real;
      const campo = el('input', 'cia-previsto');
      Object.assign(campo, { type: 'number', min: 0, step: '0.01', value: prev || '', placeholder: '—' });
      campo.setAttribute('aria-label', `Previsto de ${c}`);
      campo.onchange = async () => {
        try { await api('/api/conciencia/previsto', { method: 'POST', body: JSON.stringify({ mes: chaveMes(), categoria: c, valor: Number(campo.value) || 0 }) }); await carregar(); }
        catch (err) { bolha('erro', err.message); }
      };
      return { celulas: [c, campo, num(real), prev ? num(prev - real) : '—'], classe: prev && real > prev ? 'estourou' : '' };
    });
    linhas.push({ celulas: ['Total', num(totalPrev), num(totalReal), totalPrev ? num(totalPrev - totalReal) : '—'], classe: 'forte' });
    area.appendChild(tabela(['Área', 'Previsto', 'Real', 'Diferença'], linhas, 'cia-tabela cia-areas'));
    area.appendChild(el('h3', '', `Lançamentos de ${MESES[mes]}/${ano}`));
    if (!lista.length) { area.appendChild(el('p', 'cia-vazio', 'Nada lançado neste mês. Diga à ConciencIA o que entrou ou saiu.')); return; }
    area.appendChild(tabela(['Data', 'Descrição', 'Entrada', 'Saída', 'Área', 'Tipo', ''], lista.map((l) => ({
      celulas: [l.data.slice(8) + '/' + l.data.slice(5, 7), l.descricao, l.tipo === 'entrada' ? num(l.valor) : '', l.tipo === 'saida' ? num(l.valor) : '', l.categoria || '', { fixa: 'Fixa', flexivel: 'Flexível', inesperada: 'Inesperada' }[l.grupo] || '',
        l.origem === 'conta' ? '' : botaoApagar(l.origem, l.id, l.descricao)],
    })), 'cia-tabela'));
  }

  function botaoApagar(tipo, id, nome) {
    const b = el('button', 'cia-apagar', '✕');
    b.type = 'button';
    b.title = 'Apagar';
    b.onclick = async () => {
      if (!confirm(`Apagar "${nome}"?`)) return;
      try { await api(`/api/conciencia/${tipo}/${id}`, { method: 'DELETE' }); await carregar(); } catch (err) { bolha('erro', err.message); }
    };
    return b;
  }

  function desenharListas() {
    const encher = (sel, itens, vazio) => {
      const ul = $(sel);
      ul.textContent = '';
      if (!itens.length) ul.appendChild(el('li', 'cia-vazio', vazio));
      itens.forEach((i) => ul.appendChild(i));
    };
    encher('.cia-lembretes', dados.lembretes.map((l) => {
      const li = el('li');
      const quando = new Date(l.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Maceio' });
      const rep = { diario: ' · todo dia', semanal: ' · toda semana', mensal: ' · todo mês' }[l.repetir] || '';
      li.append(el('b', '', quando + rep), el('span', '', l.mensagem), botaoApagar('lembrete', l.id, l.mensagem));
      return li;
    }), 'Nenhum lembrete marcado.');
    encher('.cia-contas', dados.contas.map((c) => {
      const li = el('li', c.atrasada ? 'atrasada' : '');
      li.append(el('b', '', c.vencimento.split('-').reverse().join('/')), el('span', '', `${c.tipo === 'receber' ? 'Receber: ' : ''}${c.descricao} — ${brl(c.valor)}`));
      return li;
    }), 'Nenhuma conta pendente.');
  }

  // ---------- nucleo holografico ----------
  let ctx, canvas, W = 0, A = 0, t = 0, antes = 0, energia = 0;
  const pontos = Array.from({ length: 420 }, (_, i) => { const y = 1 - (i / 419) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

  function redimensionar() {
    canvas = $('.cia-nucleo');
    if (!canvas?.clientWidth) return;
    const dpr = prefs.leve ? 1 : Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; A = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = A * dpr;
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function quadro(agora) {
    if (raiz.hidden || document.hidden) { rodando = false; return; }
    requestAnimationFrame(quadro);
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (agora - antes < (prefs.leve || parado ? 50 : 16)) return;
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    if (!ctx || W !== canvas.clientWidth) redimensionar();
    if (!ctx) return;
    const alvo = { idle: 0.15, ouvindo: 0.7, pensando: 1, falando: 0.85 }[estado];
    energia += (alvo - energia) * Math.min(1, dt * 4);
    t += parado ? 0 : dt * prefs.velocidade * (0.6 + energia * 1.6);
    const [r, g, b] = CORES[prefs.cor];
    const cor = (a) => `rgba(${r},${g},${b},${Math.min(1, a * prefs.brilho)})`;
    const cx = W / 2, cy = A / 2, R = Math.min(W, A) * 0.3 * (1 + Math.sin(t * 2.2) * 0.02 + energia * 0.05);
    ctx.clearRect(0, 0, W, A);
    ctx.globalCompositeOperation = 'lighter';

    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.7);
    halo.addColorStop(0, cor(0.3 + energia * 0.2)); halo.addColorStop(0.45, cor(0.07)); halo.addColorStop(1, cor(0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, A);

    // esfera de pontos (a "mente")
    const passo = prefs.leve ? 3 : 1, sa = Math.sin(t * 0.5), ca = Math.cos(t * 0.5);
    for (let i = 0; i < pontos.length; i += passo) {
      const [x0, y0, z0] = pontos[i];
      const onda = 1 + Math.sin(t * 3 + y0 * 6 + x0 * 3) * 0.11 * energia;
      const x = x0 * ca - z0 * sa, z = x0 * sa + z0 * ca, p = 1.9 / (2.6 - z * 0.7);
      ctx.fillStyle = cor(0.18 + (z + 1) * 0.34);
      ctx.fillRect(cx + x * R * onda * p, cy + y0 * R * onda * p, p * 1.9, p * 1.9);
    }

    // aneis HUD segmentados, girando em sentidos opostos
    ctx.lineCap = 'round';
    [[1.22, 3, 0.55, 2], [1.38, 24, -0.3, 1], [1.52, 2, 0.18, 1.4]].forEach(([raio, n, v, esp], k) => {
      ctx.strokeStyle = cor(0.55 - k * 0.12);
      ctx.lineWidth = esp;
      for (let i = 0; i < n; i++) {
        const ini = t * v + (i / n) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, R * raio, ini, ini + (Math.PI * 2 / n) * 0.62); ctx.stroke();
      }
    });
    // orbitas inclinadas com um LED correndo
    for (let k = 0; k < 3; k++) {
      const giro = t * 0.22 * (k % 2 ? -1 : 1) + k * 1.05, a = t * (1.1 + k * 0.35);
      ctx.strokeStyle = cor(0.22);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.66, R * 0.42, giro, 0, Math.PI * 2); ctx.stroke();
      const ex = Math.cos(a) * R * 1.66, ey = Math.sin(a) * R * 0.42;
      const lx = cx + ex * Math.cos(giro) - ey * Math.sin(giro), ly = cy + ex * Math.sin(giro) + ey * Math.cos(giro);
      ctx.fillStyle = cor(0.25); ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cor(1); ctx.beginPath(); ctx.arc(lx, ly, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    // ondas de voz
    if (energia > 0.3) {
      ctx.strokeStyle = cor(0.6 * energia);
      ctx.lineWidth = 2;
      const barras = prefs.leve ? 36 : 72;
      for (let i = 0; i < barras; i++) {
        const a = (i / barras) * Math.PI * 2, h = Math.abs(Math.sin(t * 5 + i * 1.7) * Math.sin(t * 2 + i * 0.4)) * R * 0.22 * energia;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 1.02, cy + Math.sin(a) * R * 1.02); ctx.lineTo(cx + Math.cos(a) * (R * 1.02 + h), cy + Math.sin(a) * (R * 1.02 + h)); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function animar() { if (!rodando && !raiz.hidden) { rodando = true; antes = 0; requestAnimationFrame(quadro); } }
  addEventListener('resize', () => { if (montado && !raiz.hidden) redimensionar(); });
  document.addEventListener('visibilitychange', () => { if (montado && !document.hidden) animar(); });
  // abre/fecha junto com a aba (mudarAba so troca o hidden)
  new MutationObserver(() => {
    if (raiz.hidden) return;
    if (!montado) montar();
    redimensionar();
    animar();
    carregar();
  }).observe(raiz, { attributes: true, attributeFilter: ['hidden'] });
})();
