/* boredom: hand-count votes, flip cards, glossary dialog, one-minute countdown. */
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
(() => {
  'use strict';
  // One-minute countdown (slide 2). Clicking it never advances the slide (buttons are ignored by fragments.js).
  document.querySelectorAll('.countdown').forEach(c => {
    const TOTAL = 60, LEN = 597;
    const num = c.querySelector('.cd-num'), fill = c.querySelector('.cd-fill');
    const start = c.querySelector('.cd-start'), reset = c.querySelector('.cd-reset');
    let left = TOTAL, end = 0, timer = null;
    const paint = () => {
      num.textContent = left;
      fill.style.strokeDashoffset = String(LEN * (1 - left / TOTAL));
      c.classList.toggle('done', left === 0);
    };
    const stop = () => { clearInterval(timer); timer = null; start.textContent = left === TOTAL ? 'התחלה' : (left ? 'המשך' : 'התחלה'); };
    start.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (!left) left = TOTAL;
      end = Date.now() + left * 1000; start.textContent = 'עצירה';
      timer = setInterval(() => { left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); paint(); if (!left) { stop(); num.textContent = '✓'; } }, 200);
      paint();
    });
    reset.addEventListener('click', () => { stop(); left = TOTAL; paint(); start.textContent = 'התחלה'; });
    paint();
  });
})();
