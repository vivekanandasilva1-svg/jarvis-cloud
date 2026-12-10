// Celular/tablet: (1) avisos "Como usar" recolhiveis (tocar abre/fecha); (2) a coruja do Lumien some enquanto a pessoa
// rola ou digita, pra nunca atrapalhar o toque; (3) o campo focado rola ate ficar visivel acima do teclado.
(() => {
  const movel = () => matchMedia('(max-width: 900px)').matches;
  document.addEventListener('click', (e) => {
    const d = e.target.closest && e.target.closest('.ind-dica');
    if (d && movel() && !e.target.closest('a, button, input, select')) d.classList.toggle('aberta');
  });
  let t;
  document.addEventListener('scroll', () => {
    if (!movel()) return;
    document.body.classList.add('rolando');
    clearTimeout(t); t = setTimeout(() => document.body.classList.remove('rolando'), 900);
  }, { capture: true, passive: true });
  const campo = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|button|submit)$/.test(el.type || '');
  document.addEventListener('focusin', (e) => {
    if (!movel() || !campo(e.target)) return;
    document.body.classList.add('digitando');
    setTimeout(() => { try { e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch {} }, 320);
  });
  document.addEventListener('focusout', () => document.body.classList.remove('digitando'));
})();

// Tabelas (relatorios, listas): se passarem da largura da tela ganham rolagem lateral propria, em vez de empurrar a pagina
(() => {
  const envolver = (t) => {
    if (t.dataset.rolagemOk || t.closest('.tabela-rolagem')) return;
    t.dataset.rolagemOk = '1';
    const w = document.createElement('div'); w.className = 'tabela-rolagem';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  };
  const varrer = (raiz) => (raiz.querySelectorAll ? raiz.querySelectorAll('table') : []).forEach(envolver);
  varrer(document);
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.tagName === 'TABLE') envolver(n); else varrer(n); } })
    .observe(document.body, { childList: true, subtree: true });
})();
