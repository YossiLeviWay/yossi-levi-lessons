(() => {
  'use strict';
  // Open the Yahli reading window from in-slide buttons.
  document.querySelectorAll('[data-open-reader]').forEach(b => b.addEventListener('click', () => document.getElementById('four-voices-open').click()));
  // Worksheet link: repo layout first (../../worksheets/), fall back to the lesson folder copy.
  const ws = document.getElementById('worksheet-link');
  if (ws && location.protocol.startsWith('http')) {
    fetch(ws.getAttribute('href'), {method: 'HEAD'}).then(r => { if (!r.ok) ws.setAttribute('href', ws.dataset.local); }).catch(() => ws.setAttribute('href', ws.dataset.local));
  } else if (ws) { ws.setAttribute('href', ws.dataset.local); }
  // Nav-bar timer: preset to the current slide's activity minutes (from deck-data), click to start/pause.
  const deck = window.YOSSI_DECK, btn = document.getElementById('nav-timer'), clock = document.getElementById('nav-clock');
  if (!deck || !btn) return;
  const slides = [...document.querySelectorAll('.slide')];
  let cur = -1, remaining = 0, running = false, end = 0;
  const paint = () => { clock.textContent = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0'); btn.setAttribute('aria-pressed', String(running)); };
  const reset = i => { cur = i; running = false; remaining = (deck.slides[i] && deck.slides[i].timer_minutes || 0) * 60; paint(); };
  btn.addEventListener('click', () => { if (!remaining) reset(cur); running = !running; if (running) end = Date.now() + remaining * 1000; paint(); });
  setInterval(() => {
    const i = slides.findIndex(s => s.classList.contains('active'));
    if (i !== cur) reset(i);
    if (running) { remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (!remaining) running = false; paint(); }
  }, 250);
})();
