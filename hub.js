/* Hub: reads each game's saved progress (same storage the games write) and shows tiles plus today's to-do. */
(function () {
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = ymd(new Date());
  const yest = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); })();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const read = id => { try { return JSON.parse(localStorage.getItem('gf:' + id + ':v1')) || null; } catch (e) { return null; } };
  const ICONS = {
    shop: '<svg viewBox="0 0 48 48"><path d="M8 20h32v20H8z" fill="#fff"/><path d="M6 12h36l-2 10H8z" fill="#ffd166"/><path d="M6 12h6l-1 10H8zM18 12h6v10h-6zM30 12h6l1 10h-6z" fill="#e0115f"/><rect x="20" y="28" width="8" height="12" fill="#0b1f4b"/><rect x="11" y="26" width="6" height="6" fill="#7dd3fc"/><rect x="31" y="26" width="6" height="6" fill="#7dd3fc"/></svg>',
    peak: '<svg viewBox="0 0 48 48"><path d="M4 40L18 14l8 12 5-7 13 21z" fill="#e2e8f0"/><path d="M18 14l-5 9 5-2 3 3 4-3z" fill="#fff"/><path d="M4 40L18 14l8 12-6 14z" fill="#94a3b8" opacity=".5"/><path d="M18 14V6" stroke="#fff" stroke-width="2"/><path d="M18 6h8l-2 3 2 3h-8z" fill="#f97316"/></svg>',
    board: '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="36" height="24" rx="3" fill="#0b1f4b" stroke="#c2410c" stroke-width="2"/><rect x="10" y="11" width="28" height="5" rx="1" fill="#c2410c"/><text x="16" y="28" text-anchor="middle" font-family="monospace" font-weight="800" font-size="10" fill="#ffd166">24</text><text x="32" y="28" text-anchor="middle" font-family="monospace" font-weight="800" font-size="10" fill="#ffd166">16</text><path d="M14 32v8M34 32v8" stroke="#fff" stroke-width="3"/><path d="M4 42h40" stroke="#2f8f4e" stroke-width="4"/></svg>',
    train: '<svg viewBox="0 0 48 48"><path d="M2 38h44" stroke="#8b7355" stroke-width="5"/><path d="M2 36.5h44M2 39.5h44" stroke="#e2e8f0" stroke-width="1"/><rect x="22" y="20" width="22" height="12" rx="2" fill="#f59e0b"/><rect x="34" y="13" width="9" height="9" rx="1" fill="#c2410c"/><rect x="25" y="14" width="4" height="7" fill="#334155"/><rect x="4" y="22" width="16" height="10" rx="1" fill="#64748b"/><rect x="5" y="19" width="14" height="4" rx="1" fill="#a16207"/><circle cx="9" cy="34" r="2.5" fill="#1f2937"/><circle cx="16" cy="34" r="2.5" fill="#1f2937"/><circle cx="28" cy="34" r="3" fill="#1f2937"/><circle cx="38" cy="34" r="3" fill="#1f2937"/><circle cx="27" cy="9" r="3" fill="#fff" opacity=".8"/><circle cx="22" cy="4" r="3.5" fill="#fff" opacity=".5"/></svg>',
    soon: '<svg viewBox="0 0 48 48"><path d="M24 10v28M10 24h28" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>'
  };
  let coins = 0, streak = 0, done = 0, due = 0; const todo = [];
  const tiles = GAMES.map(g => {
    const s = read(g.id);
    const passed = s ? Object.values(s.levels || {}).filter(l => l && l.passed).length : 0;
    const d = s ? Object.values(s.srs || {}).filter(r => r && r.due <= today).length : 0;
    const sk = s && (s.last === today || s.last === yest) ? s.streak : 0;
    if (s) coins += s.coins || 0;
    streak = Math.max(streak, sk); done += passed; due += d;
    if (d) todo.push(`<a href="${g.page}"><b>${esc(g.title)}</b>: ${d} review${d > 1 ? 's' : ''} due</a>`);
    else if (s && passed < g.levels && s.last !== today) todo.push(`<a href="${g.page}"><b>${esc(g.title)}</b>: next level waiting</a>`);
    const pct = Math.round(100 * passed / g.levels);
    return `<a class="tile" href="${g.page}"><div class="art" style="background:${g.bg}">${ICONS[g.icon] || ''}</div>
<div style="flex:1"><h3>${esc(g.title)}</h3><p>${esc(g.blurb)}</p>
<div class="bar"><i style="width:${pct}%;background:${g.color}"></i></div>
<div class="meta"><span>${passed}/${g.levels} levels</span>${d ? `<span class="due">${d} due</span>` : ''}${sk ? `<span>🔥 ${sk}</span>` : ''}</div></div></a>`;
  });
  tiles.push(`<div class="tile soon"><div class="art" style="background:var(--line);color:var(--mute)">${ICONS.soon}</div><div><h3>Next game</h3><p>New subjects show up here as they are built.</p></div></div>`);
  document.getElementById('tiles').innerHTML = tiles.join('');
  document.getElementById('sdone').textContent = done;
  document.getElementById('sdue').textContent = due;
  document.getElementById('sstreak').textContent = streak;
  document.getElementById('hstreak').textContent = '🔥 ' + streak;
  document.getElementById('hcoins').textContent = '🪙 ' + coins;
  document.getElementById('today').innerHTML = `<div class="todo">${todo.length ? 'Today: ' + todo.join('') : (done ? 'All caught up today. Nice work.' : 'Pick a game below to start.')}</div>`;

  let ev = null; const btn = document.getElementById('install');
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; btn.hidden = false; });
  btn.onclick = async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; btn.hidden = true; };
  window.addEventListener('appinstalled', () => { btn.hidden = true; });
  if ('serviceWorker' in navigator) {
    /* when a new version of the app takes over right after opening, reload once so it shows now */
    const had = !!navigator.serviceWorker.controller, t0 = Date.now();
    let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done && Date.now() - t0 < 600000) { done = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
