/* School videos: a button on the slide opens a dialog with the Google Drive player. */
(() => {
  'use strict';
  const init = () => {
  const dlg = document.getElementById('video-dlg');
  if (!dlg) return;
  const frame = document.getElementById('video-frame');
  const close = () => { frame.src = 'about:blank'; if (dlg.open) dlg.close(); };
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.school-video');
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const id = b.dataset.video;
    document.getElementById('video-title').textContent = b.dataset.title || 'סרטון מבית הספר';
    document.getElementById('video-link').href = 'https://drive.google.com/file/d/' + id + '/view';
    frame.src = 'https://drive.google.com/file/d/' + id + '/preview';
    dlg.showModal();
  });
  document.getElementById('video-close').addEventListener('click', close);
  dlg.addEventListener('close', () => { frame.src = 'about:blank'; });
  dlg.addEventListener('click', ev => { if (ev.target === dlg) close(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
