// Vida do fundo do palco da Lumia: o CENARIO e uma imagem realista de escritorio corporativo (escritorio-fundo.webp, com um
// movimento de camera lento feito em CSS). Este canvas so acrescenta, por cima dela:
//   1) um brilho de sol poente cruzando o escritorio a cada ~22 s
//   2) luzes fora de foco (bokeh, como as da cidade e das luminarias) subindo bem devagar, em 3 profundidades
// Feito pra ser LEVE: um unico canvas, ~30 quadros por segundo, poucas formas, resolucao limitada, pausa com a aba escondida ou
// fora do Painel, e se o computador nao der conta (quadros lentos) ele congela num quadro bonito sozinho.
(function () {
  const c = document.getElementById('fundoAvatar');
  const palco = c && c.closest('.avatar-stage');
  if (!c || !palco) return;
  const ctx = c.getContext('2d');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fraco = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2;
  let w = 0, h = 0, dpr = 1;
  let orbes = [], fios = [];
  let t0 = performance.now(), ultimo = 0, rafId = 0, congelado = false;
  let lentos = 0, medidos = 0;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const OURO = '228,190,92';
  const OURO_CLARO = '255,226,150';
  const CIANO = '76,195,217';

  function criar() {
    const n = fraco ? 10 : Math.round(Math.min(26, (w * h) / 32000));
    orbes = Array.from({ length: n }, () => {
      const prof = Math.random(); // 0 = longe (pequeno, lento, apagado) ... 1 = perto (grande, desfocado)
      return { x: rnd(0, w), y: rnd(0, h), r: 3 + prof * 20, v: 4 + prof * 10, a: 0.06 + prof * 0.12, d: prof, f: rnd(0, 6.28), ciano: Math.random() < 0.2 };
    });
    fios = [];
  }
  function novoFio(inicio) {
    return { x: rnd(0, w), y: inicio ? rnd(-h, h) : rnd(-h * 0.5, -10), len: rnd(40, 140), v: rnd(60, 150), a: rnd(0.08, 0.22), ciano: Math.random() < 0.5 };
  }

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, fraco ? 1 : 1.5);
    w = palco.clientWidth; h = palco.clientHeight;
    if (!w || !h) return false;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    criar();
    return true;
  }

  function feixe(x, larg, topo, base, alfa, cor) {
    const g = ctx.createLinearGradient(0, topo, 0, base);
    g.addColorStop(0, `rgba(${cor},${alfa})`);
    g.addColorStop(1, `rgba(${cor},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - larg * 0.12, topo); ctx.lineTo(x + larg * 0.12, topo);
    ctx.lineTo(x + larg, base); ctx.lineTo(x - larg, base);
    ctx.closePath(); ctx.fill();
  }

  function desenhar(t) {
    ctx.clearRect(0, 0, w, h);
    const s = t / 1000;
    ctx.globalCompositeOperation = 'lighter';
    // brilho de sol poente atravessando o escritorio (faixa diagonal suave que passa a cada ~22 s)
    const ciclo = 22; const fase = (s % ciclo) / ciclo; // 0..1
    const xv = -w * 0.4 + fase * w * 1.8;
    const brilho = Math.sin(Math.min(1, Math.max(0, fase)) * Math.PI);
    const g = ctx.createLinearGradient(xv - w * 0.18, 0, xv + w * 0.18, h * 0.5);
    g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(0.5, `rgba(255,214,140,${0.07 * brilho})`); g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // luzes fora de foco (como as da cidade e das luminarias, em 3 profundidades), subindo bem devagar
    for (const o of orbes) {
      const y = ((o.y - s * o.v) % (h + 80) + (h + 80)) % (h + 80) - 40;
      const x = o.x + Math.sin(s * 0.25 + o.f) * (6 + o.d * 16);
      const pisca = 0.7 + 0.3 * Math.sin(s * 0.7 + o.f * 3);
      const gg = ctx.createRadialGradient(x, y, 0, x, y, o.r);
      const cor = o.ciano ? CIANO : OURO;
      gg.addColorStop(0, `rgba(${cor},${o.a * 0.8 * pisca})`); gg.addColorStop(0.7, `rgba(${cor},${o.a * 0.3 * pisca})`); gg.addColorStop(1, `rgba(${cor},0)`);
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, o.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function visivel() { return !document.hidden && palco.offsetParent !== null && w > 0; }

  function quadro(agora) {
    rafId = requestAnimationFrame(quadro);
    if (congelado || !visivel()) return;
    const dt = agora - ultimo;
    if (dt < 33) return; // ~30 quadros por segundo e de sobra pra um fundo
    ultimo = agora;
    const t0q = performance.now();
    desenhar(agora - t0);
    // se o desenho em si esta custando caro (mais de 14 ms em 40 quadros seguidos), o computador esta sofrendo: congela num quadro bonito
    medidos += 1; if (performance.now() - t0q > 14) lentos += 1;
    if (medidos >= 40) { if (lentos > 25) { congelado = true; cancelAnimationFrame(rafId); } medidos = 0; lentos = 0; }
  }

  function iniciar() {
    if (!medir()) return;
    if (reduz) { desenhar(8000); return; } // sem animacao: um unico quadro
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(quadro);
  }

  new ResizeObserver(() => { const tinha = w > 0; if (medir() && (reduz || congelado)) desenhar(8000); else if (!tinha && !rafId) iniciar(); }).observe(palco);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduz && !congelado) ultimo = 0; });
  iniciar();
})();
