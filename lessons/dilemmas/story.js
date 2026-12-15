/* dilemmas: numbers count up when their step is revealed. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.count-up').forEach(el => {
    const to = Number(el.dataset.to), box = el.closest('[data-step]');
    const run = () => {
      if (reduce) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1400;
      const tick = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    if (!box) return;
    let was = box.classList.contains('shown');
    new MutationObserver(() => { const now = box.classList.contains('shown'); if (now && !was) run(); was = now; }).observe(box, {attributes: true, attributeFilter: ['class']});
  });
})();
