// Fundo da tela de login: pontos de luz ligados por fios finos (constelacao), na cor do ciclo ouro<->prata.
// Le --tr/--tg/--tb e --br/--bg/--bb do CSS a cada quadro. Pausa quando a aba esta escondida ou o login some.
(function () {
  const c = document.getElementById('fundoLumia');
  const tela = document.getElementById('loginScreen');
  if (!c || !tela) return;
  const ctx = c.getContext('2d');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pts = []; let w = 0, h = 0;
  const novo = () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2, r: Math.random() * 1.3 + .5, f: Math.random() * 6.28 });
  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 22000));
    while (pts.length < n) pts.push(novo());
    pts.length = n;
  }
  function cor(cs, a, b, d) { return [cs.getPropertyValue(a), cs.getPropertyValue(b), cs.getPropertyValue(d)].map(v => Math.round(parseFloat(v) || 0)).join(','); }
  function quadro(t) {
    if (tela.hidden || document.hidden) return; // retoma pelo observador abaixo
    const cs = getComputedStyle(tela);
    const tom = cor(cs, '--tr', '--tg', '--tb'); const claro = cor(cs, '--br', '--bg', '--bb');
    ctx.clearRect(0, 0, w, h);
    if (!reduz) for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d2 = dx * dx + dy * dy;
      if (d2 < 16900) { ctx.strokeStyle = `rgba(${tom},${(1 - Math.sqrt(d2) / 130) * .18})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
    }
    ctx.shadowColor = `rgba(${tom},.8)`; ctx.shadowBlur = 8;
    for (const p of pts) { ctx.fillStyle = `rgba(${claro},${.28 + .3 * Math.sin(t / 1400 + p.f)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
    ctx.shadowBlur = 0;
    if (!reduz) requestAnimationFrame(quadro);
  }
  const retomar = () => { if (!tela.hidden && !document.hidden) requestAnimationFrame(quadro); };
  medir(); window.addEventListener('resize', () => { medir(); if (reduz) retomar(); });
  document.addEventListener('visibilitychange', retomar);
  new MutationObserver(retomar).observe(tela, { attributes: true, attributeFilter: ['hidden'] });
  retomar();
})();
