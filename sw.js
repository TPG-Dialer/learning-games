/* Offline worker: caches the app shell, then serves cache first and refreshes in the background. */
const VERSION = 'gf-v9';
const SHELL = ['./', 'index.html', 'hub.css', 'hub.js', 'games.js', 'hub-link.js', 'manifest.webmanifest',
  'dealtown.html', 'summit.html', 'turnkey.html', 'scoreboard.html', 'cargoline.html', 'rail.css', 'rail-sim.js', 'rail-content.js', 'rail.js', 'style.css', 'town.css', 'goals.css', 'emyth.css', '4dx.css', 'calc.js', 'deep.js', 'engine.js', 'whirl.js', 'town.js',
  'subjects/pnl.js', 'subjects/goals.js', 'subjects/emyth.js', 'subjects/4dx.js', 'vendor/three.min.js', 'vendor/cannon.min.js', 'cannon.js', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
