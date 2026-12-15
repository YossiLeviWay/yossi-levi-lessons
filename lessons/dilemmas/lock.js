/* Simple password screen for the deck. Not real security: it only keeps casual visitors out. */
(() => {
  'use strict';
  const KEY = 'yossi-dilemmas-open';
  const PASS = '123456789';
  let ok = false;
  try { ok = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (ok) return;
  document.documentElement.classList.add('locked');
  const build = () => {
    const box = document.createElement('div');
    box.id = 'lockscreen';
    box.innerHTML = '<form><h1>דילמות ניהוליות</h1><p>כדי לפתוח את המצגת, הקלידו סיסמה.</p>' +
      '<label class="sr-only" for="lock-key">סיסמה</label><input id="lock-key" type="password" inputmode="numeric" autocomplete="off">' +
      '<button type="submit">פתיחה</button><p class="err" role="alert"></p></form>';
    document.body.appendChild(box);
    const input = box.querySelector('input');
    input.focus();
    box.querySelector('form').addEventListener('submit', ev => {
      ev.preventDefault();
      if (input.value.trim() !== PASS) { box.querySelector('.err').textContent = 'הסיסמה אינה נכונה.'; input.select(); return; }
      try { sessionStorage.setItem(KEY, '1'); location.reload(); }
      catch (e) { box.remove(); document.documentElement.classList.remove('locked'); }
    });
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
