/* ways-of-learning: hand-count votes, flip cards, glossary dialog. */
(() => {
  'use strict';
  // Hand-count votes: the lecturer taps once per raised hand.
  document.querySelectorAll('.vote').forEach(v => {
    const [a, b] = v.querySelectorAll('.vote-btn');
    const fa = v.querySelector('.vote-fill-a'), fb = v.querySelector('.vote-fill-b');
    let na = 0, nb = 0;
    const paint = () => {
      a.querySelector('.vote-n').textContent = na; b.querySelector('.vote-n').textContent = nb;
      const t = na + nb; fa.style.width = t ? (na / t * 100) + '%' : '0'; fb.style.width = t ? (nb / t * 100) + '%' : '0';
    };
    a.addEventListener('click', () => { na++; paint(); });
    b.addEventListener('click', () => { nb++; paint(); });
    v.querySelector('.vote-reset').addEventListener('click', () => { na = nb = 0; paint(); });
  });
  // Flip cards (true / false).
  document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => {
    const on = f.getAttribute('aria-pressed') !== 'true';
    f.setAttribute('aria-pressed', String(on));
  }));
  // Glossary dialog (Hebrew / Arabic).
  const g = document.getElementById('glossary');
  if (g) {
    document.getElementById('glossary-open').addEventListener('click', () => g.showModal());
    document.getElementById('glossary-close').addEventListener('click', () => g.close());
    g.addEventListener('click', ev => { if (ev.target === g) g.close(); });
  }
})();
