/* Click-advance animations (PowerPoint-style builds) for the inner-motivation deck.
   Each slide reveals its [data-step] elements one step per press. Only after the last step does the
   next press move to the next slide; going back hides steps in reverse, and a slide you return to
   is shown fully built. Keys follow the RTL convention of the other decks. */
(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const deck = window.YOSSI_DECK || {slides: []};
  if (!slides.length) return;
  document.documentElement.classList.add('frag-on');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const FWD = ['PageDown', ' ', 'Spacebar', 'ArrowLeft', 'ArrowDown', 'Enter'];
  const BACK = ['PageUp', 'ArrowRight', 'ArrowUp', 'Backspace'];
  const state = slides.map(() => 0);
  let cur = slides.findIndex(s => s.classList.contains('active'));
  let pendingDir = 'init';
  let internal = false;

  const stepsOf = s => Number(s.dataset.steps || 0);
  const dots = document.getElementById('frag-dots');

  function paint(i, scroll) {
    const s = slides[i], n = state[i];
    s.querySelectorAll('[data-step]').forEach(el => el.classList.toggle('shown', Number(el.dataset.step) <= n));
    if (dots) {
      const total = stepsOf(s);
      dots.innerHTML = total ? Array.from({length: total}, (_, k) => '<i class="' + (k < n ? 'on' : '') + '"></i>').join('') : '';
      dots.title = total ? (n + ' / ' + total) : '';
    }
    if (scroll && n > 0) {
      const last = [...s.querySelectorAll('[data-step="' + n + '"]')].pop();
      if (last) {
        const r = last.getBoundingClientRect();
        const navH = (document.querySelector('nav') || {offsetHeight: 0}).offsetHeight;
        if (r.bottom > innerHeight - navH || r.top < 0) last.scrollIntoView({block: 'center', behavior: reduce.matches ? 'auto' : 'smooth'});
      }
    }
  }

  function runCounters(s) {
    s.querySelectorAll('.count[data-to]').forEach(el => {
      const to = Number(el.dataset.to);
      if (reduce.matches) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1300;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * e);
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }

  function onActivate(i) {
    if (i === cur && pendingDir !== 'init') return;
    const dir = pendingDir;
    pendingDir = 'jump';
    cur = i;
    state[i] = (dir === 'fwd' || dir === 'init') ? 0 : stepsOf(slides[i]);
    paint(i, false);
    runCounters(slides[i]);
    injectSummary();
    autoBuild(i);
  }

  // Auto-build: the slide reveals its own steps, one after another, so a single press moves on.
  let buildTimer = null, playTimer = null;
  const stepMs = s => Number(s.dataset.stepMs || 1700);
  function autoBuild(i) {
    clearTimeout(buildTimer); clearTimeout(playTimer);
    const s = slides[i];
    const tick = () => {
      if (cur !== i) return;
      if (state[i] < stepsOf(s)) { state[i] += 1; paint(i, true); buildTimer = setTimeout(tick, stepMs(s)); }
      else schedulePlay(i);
    };
    buildTimer = setTimeout(tick, state[i] < stepsOf(s) ? 900 : 0);
  }
  // Autoplay: pressing it moves on at once; then each slide builds itself and,
  // N seconds after it is fully built, the deck moves on. The button shows the countdown.
  const playBtn = document.getElementById('autoplay'), secs = document.getElementById('autoplay-secs');
  const playing = () => playBtn && playBtn.getAttribute('aria-pressed') === 'true';
  let playEnd = 0, countTimer = null;
  const gap = () => Math.max(3, Number(secs && secs.value) || 10);
  function paintBtn() {
    if (!playBtn) return;
    playBtn.querySelector('.ap-ico').textContent = playing() ? '⏸' : '▶';
    let label = 'ניגון אוטומטי';
    if (playing()) { const left = playEnd ? Math.max(0, Math.ceil((playEnd - Date.now()) / 1000)) : 0; label = playEnd ? 'עצירה · ' + left : 'עצירה'; }
    playBtn.querySelector('.ap-label').textContent = label;
  }
  function stopCountdown() { clearTimeout(playTimer); clearInterval(countTimer); playEnd = 0; paintBtn(); }
  function schedulePlay(i) {
    stopCountdown();
    if (!playing()) return;
    if (document.getElementById('next').disabled) { playBtn.setAttribute('aria-pressed', 'false'); paintBtn(); return; }
    playEnd = Date.now() + gap() * 1000;
    countTimer = setInterval(paintBtn, 250); paintBtn();
    playTimer = setTimeout(() => { stopCountdown(); if (cur === i && playing()) { pendingDir = 'fwd'; click('next'); } }, gap() * 1000);
  }
  function nextSlideNow() {
    stopCountdown();
    if (!document.getElementById('next').disabled) { clearTimeout(buildTimer); pendingDir = 'fwd'; click('next'); }
  }
  if (playBtn) {
    try { const v = localStorage.getItem('yossi-dilemmas-autoplay-secs'); if (v && secs) secs.value = v; } catch {}
    playBtn.addEventListener('click', ev => {
      ev.stopPropagation();
      const on = !playing();
      playBtn.setAttribute('aria-pressed', String(on));
      if (on) nextSlideNow(); else stopCountdown();
      paintBtn();
    });
    if (secs) secs.addEventListener('change', () => { try { localStorage.setItem('yossi-dilemmas-autoplay-secs', secs.value); } catch {} if (playing() && state[cur] >= stepsOf(slides[cur])) schedulePlay(cur); });
    paintBtn();
  }

  function click(id) { internal = true; try { document.getElementById(id).click(); } finally { internal = false; } }

  function forward() {
    if (state[cur] < stepsOf(slides[cur])) { clearTimeout(buildTimer); state[cur] = stepsOf(slides[cur]); paint(cur, true); schedulePlay(cur); return; }
    if (!document.getElementById('next').disabled) { stopCountdown(); pendingDir = 'fwd'; click('next'); }
  }
  function backward() {
    clearTimeout(buildTimer); stopCountdown();
    if (state[cur] > 0) { state[cur] -= 1; paint(cur, false); return; }
    if (!document.getElementById('prev').disabled) { pendingDir = 'back'; click('prev'); }
  }

  // Keyboard and clickers (capture phase, before lesson.js).
  window.addEventListener('keydown', ev => {
    if (document.querySelector('dialog[open]')) return;
    const tag = ev.target && ev.target.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
    if (['BUTTON', 'SUMMARY', 'A'].includes(tag) && (ev.key === ' ' || ev.key === 'Enter')) return;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (FWD.includes(ev.key)) { ev.preventDefault(); ev.stopImmediatePropagation(); forward(); }
    else if (BACK.includes(ev.key)) { ev.preventDefault(); ev.stopImmediatePropagation(); backward(); }
    else if (ev.key === 'Home' || ev.key === 'End') pendingDir = 'jump';
  }, true);

  // Nav buttons: build first, then change slide.
  window.addEventListener('click', ev => {
    if (internal) return;
    const b = ev.target.closest && ev.target.closest('#next, #prev');
    if (!b) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (b.id === 'next') forward(); else backward();
  }, true);

  // Click or tap on the slide itself advances (not on links, buttons, video, details).
  const stage = document.getElementById('stage');
  if (stage) stage.addEventListener('click', ev => {
    if (ev.target.closest('a, button, summary, details, iframe, input, label, video, .video-block, .reader-hint, footer')) return;
    if (String(window.getSelection && window.getSelection()).trim()) return;
    forward();
  });

  // Watch slide changes made by lesson.js (nav, overview, hash, Home/End).
  const mo = new MutationObserver(() => {
    const i = slides.findIndex(s => s.classList.contains('active'));
    if (i >= 0 && i !== cur) onActivate(i);
  });
  slides.forEach(s => mo.observe(s, {attributes: true, attributeFilter: ['class']}));

  // Lecturer panel: spoken summary block (deck field "summary").
  const notes = document.getElementById('notes');
  function injectSummary() {
    if (!notes || notes.hidden) return;
    const d = deck.slides[cur];
    if (!d || !d.summary || notes.querySelector('.lecturer-summary')) return;
    const box = document.createElement('section');
    box.className = 'lecturer-summary';
    box.innerHTML = '<h3>סיכום המרצה אחרי הדיון</h3><p></p>';
    box.querySelector('p').textContent = d.summary;
    const h2 = notes.querySelector('h2');
    if (h2) h2.after(box); else notes.prepend(box);
  }
  if (notes) new MutationObserver(injectSummary).observe(notes, {childList: true, attributes: true, attributeFilter: ['hidden']});

  onActivate(cur < 0 ? 0 : cur);
})();
