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
/* questions lesson: photo lightbox + 3-second wait button */
(() => {
  'use strict';
  const lb = document.getElementById('lightbox');
  if (lb) {
    const img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap');
    document.querySelectorAll('.zoomable .zoom-btn').forEach(b => b.addEventListener('click', () => {
      const i = b.querySelector('img'), fc = b.closest('figure').querySelector('figcaption');
      img.src = i.src; img.alt = i.alt; cap.textContent = fc ? fc.textContent : '';
      lb.showModal();
    }));
    document.getElementById('lightbox-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', ev => { if (ev.target === lb || ev.target === img) lb.close(); });
  }
  document.querySelectorAll('.wait-btn').forEach(b => {
    const label = b.querySelector('.wait-label'), ring = b.querySelector('.ring');
    let raf = 0;
    b.addEventListener('click', () => {
      cancelAnimationFrame(raf); b.classList.remove('done');
      const t0 = performance.now(), dur = 3000;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur);
        ring.style.setProperty('--p', (p * 100).toFixed(1));
        label.textContent = p < 1 ? String(Math.ceil(3 - p * 3)) + '…' : 'עכשיו אפשר להמשיך';
        if (p < 1) raf = requestAnimationFrame(tick); else b.classList.add('done');
      };
      raf = requestAnimationFrame(tick);
    });
  });
})();
