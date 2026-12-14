// Fundo animado do palco da Lumia (atras do avatar): estudio futurista em grafite com luz dourada e toques de ciano
// (a cor dos circuitos da propria Lumia). Camadas, de tras pra frente:
//   1) luzes volumetricas descendo do teto, balancando bem devagar
//   2) piso reflexivo com grade em perspectiva e um anel de luz sob os pes da Lumia, que "respira"
//   3) bokeh: bolas de luz fora de foco em 3 profundidades, subindo devagar (parallax)
//   4) fiozinhos de dados caindo de vez em quando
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
    const n = fraco ? 14 : Math.round(Math.min(34, (w * h) / 26000));
    orbes = Array.from({ length: n }, () => {
      const prof = Math.random(); // 0 = longe (pequeno, lento, apagado) ... 1 = perto (grande, desfocado)
      return { x: rnd(0, w), y: rnd(0, h), r: 5 + prof * 38, v: 5 + prof * 16, a: 0.07 + prof * 0.16, d: prof, f: rnd(0, 6.28), ciano: Math.random() < 0.35 };
    });
    fios = Array.from({ length: fraco ? 4 : 9 }, () => novoFio(true));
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
    const horizonte = h * 0.7; // onde o piso encontra o fundo

    // 1) luzes do teto balancando
    ctx.globalCompositeOperation = 'lighter';
    feixe(w * 0.5 + Math.sin(s * 0.18) * w * 0.05, w * 0.32, -10, h * 0.9, 0.085, OURO_CLARO);
    feixe(w * 0.2 + Math.sin(s * 0.14 + 1) * w * 0.04, w * 0.2, -10, h * 0.8, 0.05, CIANO);
    feixe(w * 0.82 + Math.sin(s * 0.16 + 2) * w * 0.04, w * 0.22, -10, h * 0.82, 0.05, OURO);

    // 2) piso: reflexo + grade em perspectiva que converge pro centro
    ctx.globalCompositeOperation = 'source-over';
    const piso = ctx.createLinearGradient(0, horizonte, 0, h);
    piso.addColorStop(0, 'rgba(12,13,17,0)');
    piso.addColorStop(0.35, 'rgba(28,26,22,0.55)');
    piso.addColorStop(1, 'rgba(8,8,10,0.85)');
    ctx.fillStyle = piso; ctx.fillRect(0, horizonte, w, h - horizonte);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, horizonte, w, h - horizonte); ctx.clip();
    ctx.lineWidth = 1;
    const cx = w / 2;
    for (let i = -9; i <= 9; i++) { // linhas que saem do ponto de fuga
      const xBase = cx + i * (w / 7.5);
      const g = ctx.createLinearGradient(0, horizonte, 0, h);
      g.addColorStop(0, `rgba(${OURO},0)`); g.addColorStop(1, `rgba(${OURO},${0.16 - Math.abs(i) * 0.008})`);
      ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(cx + i * (w / 70), horizonte); ctx.lineTo(xBase, h); ctx.stroke();
    }
    const fase = (s * 0.18) % 1; // linhas horizontais "correndo" na direcao da camera
    for (let k = 0; k < 7; k++) {
      const p = (k + fase) / 7; const y = horizonte + (h - horizonte) * p * p;
      ctx.strokeStyle = `rgba(${OURO},${0.03 + p * 0.1})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.restore();

    // anel de luz sob os pes (palco holografico) - respira devagar
    const respira = 0.5 + 0.5 * Math.sin(s * 0.9);
    const ay = h * 0.9; const arx = Math.min(w * 0.36, h * 0.42); const ary = arx * 0.2;
    const halo = ctx.createRadialGradient(cx, ay, 0, cx, ay, arx * 1.25);
    halo.addColorStop(0, `rgba(${OURO_CLARO},${0.2 + respira * 0.08})`); halo.addColorStop(0.55, `rgba(${OURO},0.07)`); halo.addColorStop(1, `rgba(${OURO},0)`);
    ctx.save(); ctx.translate(0, ay); ctx.scale(1, ary / arx); ctx.translate(0, -ay);
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, ay, arx * 1.25, 0, 6.2832); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1.5;
    for (const [rr, al, cor] of [[1, 0.5 + respira * 0.25, OURO_CLARO], [0.82, 0.22, CIANO], [1.18, 0.12, OURO]]) {
      ctx.strokeStyle = `rgba(${cor},${al})`;
      ctx.beginPath(); ctx.ellipse(cx, ay, arx * rr, ary * rr, 0, 0, 6.2832); ctx.stroke();
    }
    // pontinhos de luz percorrendo o anel
    for (let k = 0; k < 3; k++) {
      const ang = s * 0.6 + (k * 6.2832) / 3;
      ctx.fillStyle = `rgba(${CIANO},0.9)`; ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * arx, ay + Math.sin(ang) * ary, 2.2, 0, 6.2832); ctx.fill();
    }

    // 3) bokeh (do mais longe pro mais perto)
    ctx.globalCompositeOperation = 'lighter';
    for (const o of orbes) {
      const y = ((o.y - s * o.v) % (h + 80) + (h + 80)) % (h + 80) - 40;
      const x = o.x + Math.sin(s * 0.25 + o.f) * (6 + o.d * 18);
      const pisca = 0.75 + 0.25 * Math.sin(s * 0.7 + o.f * 3);
      const g = ctx.createRadialGradient(x, y, 0, x, y, o.r);
      const cor = o.ciano ? CIANO : OURO;
      g.addColorStop(0, `rgba(${cor},${o.a * pisca})`); g.addColorStop(0.7, `rgba(${cor},${o.a * 0.45 * pisca})`); g.addColorStop(1, `rgba(${cor},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, o.r, 0, 6.2832); ctx.fill();
    }

    // 4) fios de dados caindo
    for (const f of fios) {
      f.y += (f.v / 30);
      if (f.y - f.len > h) Object.assign(f, novoFio(false));
      const g = ctx.createLinearGradient(0, f.y - f.len, 0, f.y);
      const cor = f.ciano ? CIANO : OURO_CLARO;
      g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},${f.a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(f.x, f.y - f.len); ctx.lineTo(f.x, f.y); ctx.stroke();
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
