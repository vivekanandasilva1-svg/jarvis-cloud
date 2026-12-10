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
