/* dilemmas: balance-scale hand counts, single hand count, the two-round show of hands with comparison. */
(() => {
  'use strict';
  const store = {
    get(k, d) { try { const v = sessionStorage.getItem('dilemmas:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { sessionStorage.setItem('dilemmas:' + k, JSON.stringify(v)); } catch {} }
  };
  const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

  // Balance scale: the heavier side goes down.
  document.querySelectorAll('.scale').forEach(sc => {
    const a = sc.querySelector('.sc-a'), b = sc.querySelector('.sc-b');
    let na = 0, nb = 0;
    const paint = () => {
      a.querySelector('output').textContent = na; b.querySelector('output').textContent = nb;
      const t = na + nb, ang = t ? (na - nb) / t * 16 : 0, dy = Math.sin(ang * Math.PI / 180) * 192;
      sc.style.setProperty('--t', ang + 'deg');
      sc.style.setProperty('--da', dy + 'px'); sc.style.setProperty('--db', (-dy) + 'px');
      sc.classList.toggle('idle', !t);
    };
    a.addEventListener('click', () => { na++; bump(a); paint(); });
    b.addEventListener('click', () => { nb++; bump(b); paint(); });
    sc.querySelector('.sc-reset').addEventListener('click', () => { na = nb = 0; paint(); });
    paint();
  });

  // Single hand count.
  document.querySelectorAll('.hands').forEach(h => {
    const btn = h.querySelector('.hand-btn'), out = btn.querySelector('output'); let n = 0;
    btn.addEventListener('click', () => { out.textContent = ++n; bump(btn); });
    h.querySelector('.hand-reset').addEventListener('click', () => { n = 0; out.textContent = 0; });
  });

  // Two-round poll. Counts survive a reload during the lecture (sessionStorage).
  const counts = {1: store.get('poll1', [0, 0, 0]), 2: store.get('poll2', [0, 0, 0])};
  const polls = [...document.querySelectorAll('.poll')];
  function paintCompare() {
    document.querySelectorAll('.compare-votes').forEach(cv => {
      const t1 = counts[1].reduce((x, y) => x + y, 0), t2 = counts[2].reduce((x, y) => x + y, 0);
      cv.querySelectorAll('.cv-row').forEach(r => {
        const o = Number(r.dataset.opt);
        const p1 = t1 ? Math.round(counts[1][o] / t1 * 100) : 0, p2 = t2 ? Math.round(counts[2][o] / t2 * 100) : 0;
        r.querySelector('.v1 i').style.setProperty('--w', p1 + '%');
        r.querySelector('.v2 i').style.setProperty('--w', p2 + '%');
        r.querySelector('.v1 em').textContent = p1 + '%';
        const d = p2 - p1, em2 = r.querySelector('.v2 em');
        em2.textContent = p2 + '%'; r.querySelectorAll('.delta').forEach(x => x.remove());
        if (t1 && t2 && d) { const s = document.createElement('span'); s.className = 'delta ' + (d > 0 ? 'up' : 'down'); s.dir = 'ltr'; s.textContent = (d > 0 ? '▲ +' : '▼ −') + Math.abs(d); r.querySelector('.v2').append(s); }
      });
    });
  }
  polls.forEach(p => {
    const id = Number(p.dataset.poll);
    const rows = [...p.querySelectorAll('.poll-row')];
    rows.forEach(r => {
      const o = Number(r.dataset.opt), pl = r.querySelector('.pl'), pp = r.querySelector('.pp');
      const bar = document.createElement('span'); bar.className = 'pbar'; bar.innerHTML = '<i></i>';
      const out = document.createElement('output');
      const pm = document.createElement('button'); pm.type = 'button'; pm.className = 'pm'; pm.textContent = '−';
      pm.setAttribute('aria-label', 'הורדת קול: ' + pl.textContent);
      pl.after(bar, out); pp.before(pm);
      pp.addEventListener('click', () => { counts[id][o]++; bump(out); paint(); });
      pm.addEventListener('click', () => { counts[id][o] = Math.max(0, counts[id][o] - 1); paint(); });
    });
    function paint() {
      const t = counts[id].reduce((x, y) => x + y, 0);
      rows.forEach(r => { const o = Number(r.dataset.opt); r.querySelector('output').textContent = counts[id][o]; r.querySelector('.pbar i').style.width = (t ? counts[id][o] / t * 100 : 0) + '%'; });
      p.querySelector('.poll-total output').textContent = t;
      store.set('poll' + id, counts[id]); paintCompare();
    }
    p.paint = paint; paint();
  });
  // Bars on the compare slide grow when it is revealed.
  const css = document.createElement('style');
  css.textContent = '.compare-votes.shown .cv-bar i,html:not(.frag-on) .cv-bar i{width:var(--w)}';
  document.head.append(css);

})();
