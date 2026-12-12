/* Adds a "back to all games" button to a game page and registers the offline worker. */
(function () {
  const HOME = './';
  const mk = cls => { const a = document.createElement('a'); a.href = HOME; a.className = 'hubhome ' + (cls || ''); a.setAttribute('aria-label', 'All games');
    a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>'; return a; };
  const st = document.createElement('style');
  st.textContent = '.hubhome{width:40px;height:40px;margin:-6px 0 -6px -6px;display:grid;place-items:center;color:#fff;border-radius:12px;background:rgba(255,255,255,.12);flex:none;text-decoration:none}.thud .hubhome{margin:0 6px 0 0}';
  document.head.appendChild(st);
  function fix() {
    const top = document.querySelector('#app header.top');
    if (top && !top.querySelector('.back') && !top.querySelector('.hubhome')) top.insertBefore(mk(), top.firstChild);
    const thud = document.querySelector('.thud');
    if (thud && !thud.querySelector('.hubhome')) thud.insertBefore(mk(), thud.firstChild);
  }
  const app = document.getElementById('app');
  if (app) new MutationObserver(fix).observe(app, { childList: true });
  fix(); window.addEventListener('load', fix);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
