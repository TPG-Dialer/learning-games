/* Offline worker: caches the app shell. Online it serves the network first (so updates show at once,
   skipping the browser's HTTP cache), offline it falls back to the cached copy. */
const VERSION = 'gf-v11';
const SHELL = ['./', 'index.html', 'hub.css', 'hub.js', 'games.js', 'hub-link.js', 'manifest.webmanifest',
  'dealtown.html', 'summit.html', 'turnkey.html', 'scoreboard.html', 'cargoline.html', 'rail.css', 'rail-sim.js', 'rail-content.js', 'rail.js', 'style.css', 'town.css', 'goals.css', 'emyth.css', '4dx.css', 'calc.js', 'deep.js', 'engine.js', 'whirl.js', 'town.js',
  'subjects/pnl.js', 'subjects/goals.js', 'subjects/emyth.js', 'subjects/4dx.js', 'vendor/three.min.js', 'vendor/cannon.min.js', 'cannon.js', 'monster.js', 'monster.html', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r && r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      return hit || Response.error();
    }
  }));
});
