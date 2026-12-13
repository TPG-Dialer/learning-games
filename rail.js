/* Cargo Line: screens, map drawing, touch, quarter reports, questions, saving and review. */
(function () {
const S = RailSim, K = S.K, C = RAIL, LV = C.LEVELS, $ = C.fmt;
const KEY = 'gf:rail:v1', ID = 'rail', W = 1000, H = 1300, GAPS = [1, 3, 7, 21, 60];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const wrapN = h => (window.GFCalc ? GFCalc.wrap(h) : h);
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

/* ---------- saved progress (same shape the hub reads) ---------- */
const fresh = () => ({ v: 1, coins: 50, streak: 0, last: '', levels: {}, srs: {}, updated: 0 });
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
let st = load();
function save() { st.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} push(); }
let dbDoc = null, writing = false, again = false;
async function push() {
  if (!dbDoc) return; if (writing) { again = true; return; }
  writing = true; try { await dbDoc.set(JSON.parse(JSON.stringify(st))); } catch (e) {}
  writing = false; if (again) { again = false; push(); }
}
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const user = await claude.use('user'), db = await claude.use('db'); if (!user || !db) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/' + ID), snap = await doc.get(); dbDoc = doc;
    const r = snap.exists ? snap.data() : null;
    if (r && r.v === 1 && (r.updated || 0) > (st.updated || 0)) { st = Object.assign(fresh(), JSON.parse(JSON.stringify(r))); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (view === 'home') home(); }
    else if (st.updated && !(snap.metadata && snap.metadata.fromCache)) push();
  } catch (e) {}
})();
const lv = id => st.levels[id] || (st.levels[id] = { stars: 0, passed: false, tries: 0 });
const unlocked = i => i === 0 || !!(st.levels[LV[i - 1].id] || {}).passed;
const streakNow = () => (st.last === today() || st.last === addDays(today(), -1)) ? st.streak : 0;
function markDay() { const t = today(); if (st.last === t) return; st.streak = st.last === addDays(t, -1) ? st.streak + 1 : 1; st.last = t; }
const dueList = () => Object.keys(st.srs).filter(id => LV.some(l => l.id === id) && st.srs[id].due <= today());

/* ---------- art ---------- */
const DOT = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#1c3560"/><circle cx="24" cy="27" r="13" fill="#f2c9a0"/><path d="M11 22a13 11 0 0 1 26 0v-3H11z" fill="#c2410c"/><rect x="9" y="18" width="30" height="5" rx="2" fill="#7c2d12"/><circle cx="19.5" cy="27" r="1.8" fill="#10233f"/><circle cx="28.5" cy="27" r="1.8" fill="#10233f"/><path d="M19.5 32.5q4.5 3.5 9 0" stroke="#10233f" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M10 27v-4M38 27v-4" stroke="#334155" stroke-width="3" stroke-linecap="round"/><path d="M38 27q0 7-7 8" stroke="#334155" stroke-width="2" fill="none"/><circle cx="31" cy="35" r="2" fill="#334155"/></svg>`;
const HERO = `<svg viewBox="0 0 320 120"><rect width="320" height="120" fill="#7cb36a"/><path d="M0 70 Q60 40 120 62 T240 52 T320 60 V0 H0z" fill="#9fd3f0"/><path d="M0 70 Q60 40 120 62 T240 52 T320 60" fill="none" stroke="#6aa35b" stroke-width="10"/><g fill="#4d7c3f"><circle cx="30" cy="96" r="7"/><circle cx="44" cy="100" r="6"/><circle cx="280" cy="92" r="8"/><circle cx="296" cy="98" r="6"/></g><path d="M0 88 H320" stroke="#8b7355" stroke-width="10"/>${Array.from({ length: 27 }, (_, i) => `<rect x="${i * 12 + 2}" y="82" width="3" height="12" fill="#5b4632"/>`).join('')}<path d="M0 85 H320 M0 91 H320" stroke="#d6dbe4" stroke-width="1.6"/><g transform="translate(150 64)"><rect x="0" y="8" width="44" height="14" rx="3" fill="#c2410c"/><rect x="28" y="0" width="14" height="12" rx="2" fill="#7c2d12"/><rect x="4" y="2" width="8" height="8" fill="#334155"/><circle cx="10" cy="24" r="4" fill="#1f2937"/><circle cx="34" cy="24" r="4" fill="#1f2937"/><rect x="-40" y="8" width="36" height="14" rx="2" fill="#64748b"/><rect x="-38" y="4" width="32" height="6" rx="2" fill="#a16207"/><circle cx="-32" cy="24" r="4" fill="#1f2937"/><circle cx="-12" cy="24" r="4" fill="#1f2937"/><rect x="-82" y="8" width="36" height="14" rx="2" fill="#64748b"/><rect x="-80" y="4" width="32" height="6" rx="2" fill="#a16207"/><circle cx="-74" cy="24" r="4" fill="#1f2937"/><circle cx="-54" cy="24" r="4" fill="#1f2937"/><circle cx="8" cy="-6" r="5" fill="#fff" opacity=".8"/><circle cx="2" cy="-16" r="7" fill="#fff" opacity=".6"/><circle cx="-8" cy="-28" r="9" fill="#fff" opacity=".4"/></g></svg>`;
const ICO = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>'
};
const TIPS = {
  revenue: 'Each pop-up shows what a trip kept: carloads × pay, minus trip cost. Long runs between big towns earn the most.',
  contrib: 'Green pop-ups made money after fuel & crew; red ones lost it. Short hops are the usual culprits.',
  fixed: 'Upkeep and the $60K head office hit at quarter end, trips or no trips. You need enough contribution to cover them.',
  capex: 'A train costs $150K cash today, but the P&L only takes $15K a quarter as depreciation.',
  debt: 'Need cash to build? Use the Bank. Interest is charged every quarter on what you owe, so repay when you can.',
  cut: 'The tag on each line is last quarter’s line profit. Red ones lose money: sell a train or close the line.',
  roi: 'Put each dollar where it earns most. A second train on a busy long line can beat a whole new line.',
  value: 'Your payout = 16 × quarterly EBITDA − debt. Grow EBITDA, cut losers, and keep debt in check.'
};
const HL = { revenue: ['rev'], contrib: ['trip', 'contrib'], fixed: ['upkeep', 'overhead', 'ebitda'], capex: ['dep', 'ebit'], debt: ['interest', 'net'], cut: ['oneTime', 'net'], roi: ['ebit'], value: ['ebitda'] };
const ROWS = [
  ['rev', 'Revenue', 'carloads × pay per carload'], ['trip', 'Fuel & crew', 'crew + $1K fuel per 10 miles, every trip', -1], ['contrib', 'Contribution', '', 0, 1],
  ['upkeep', 'Track & train upkeep', 'fixed: paid even if trains sit', -1], ['overhead', 'Head office', 'fixed', -1], ['ebitda', 'Cash profit (EBITDA)', '', 0, 1],
  ['dep', 'Depreciation', 'trains over 10 quarters, track over 20', -1], ['ebit', 'Operating profit', '', 0, 1],
  ['interest', 'Interest', 'debt × rate', -1], ['oneTime', 'One-time items', 'write-offs, gains on sales'], ['net', 'Net profit', '', 0, 1]
];

/* ---------- app ---------- */
const app = document.getElementById('app');
let view = 'home', G = null, LI = 0, ui = {}, raf = 0, lastT = 0;

function home() {
  view = 'home'; stopLoop(); G = null;
  const due = dueList(), done = LV.filter(l => (st.levels[l.id] || {}).passed).length;
  const nextI = LV.findIndex((l, i) => unlocked(i) && !(st.levels[l.id] || {}).passed);
  app.innerHTML = `<header class="top"><h1>Cargo Line</h1><span class="pill">🔥 ${streakNow()}</span><span class="pill">🪙 ${st.coins}</span></header>
  <div class="home"><section class="hero">${HERO}<h2 class="disp">Run a railroad. Read the books.</h2>
  <p>Lay track between towns, buy trains and watch them haul. Every quarter your P&L tells you what’s working. Win each level by hitting the number and proving you understand it.</p>
  ${due.length ? `<button class="cta" data-a="review">Daily review: ${due.length} due</button>` : ''}
  ${nextI >= 0 ? `<button class="cta ${due.length ? 'alt' : ''}" data-a="play" data-i="${nextI}">${done ? 'Continue' : 'Start'}: ${esc(LV[nextI].title)}</button>` : `<button class="cta alt" data-a="practice">Practice questions</button>`}
  </section><h2 class="sec">Levels · ${done}/${LV.length}</h2><div class="lvls">
  ${LV.map((l, i) => { const s = st.levels[l.id] || {}, u = unlocked(i);
    return `<button class="lvl ${u ? '' : 'locked'}" data-a="play" data-i="${i}" ${u ? '' : 'disabled'}><span class="no" style="background:${l.color}">${i + 1}</span><span><b>${esc(l.title)}</b><small>${esc(l.concept)}${u ? '' : ' · locked'}</small></span><span class="st">${s.passed ? '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars) : ''}</span></button>`; }).join('')}
  </div></div>`;
  app.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'play') startLevel(+b.dataset.i); else if (b.dataset.a === 'review') review(false); else if (b.dataset.a === 'practice') review(true); };
  if (window.GFCalc) GFCalc.show(false);
}

/* ---------- play screen ---------- */
let cv, cx, bg, wrapEl, dpr = 1, scale = 1, ox = 0, oy = 0, tick = 0;
function startLevel(i) {
  LI = i; const L = LV[i]; G = S.newGame(L); view = 'play';
  ui = { sel: null, line: null, prop: null, running: false, speed: 1, modal: false, armClose: false, last: null, seenFirst: LI > 0, seenLoss: LI > 1 };
  smoke = []; coins = [];
  lv(L.id).tries++; save();
  app.innerHTML = `<div class="hud"><a class="ibtn hubhome-skip" data-a="home" aria-label="Levels">${ICO.home}</a>
   <div class="ttl"><b>${esc(L.title)}</b><small id="qtxt"></small><div class="qbar"><i id="qfill"></i></div></div>
   <button class="ibtn" data-a="speed" id="spd" aria-label="Speed">1×</button><div class="cash" id="cash"><small>Cash</small><b></b></div></div>
   <div class="goal"><span id="gtxt"></span><div class="gbar"><i id="gfill"></i></div></div>
   <div class="mapwrap" id="mw"><canvas id="cv"></canvas><button class="go" id="go" data-a="go"></button></div>
   <div class="panel" id="panel"></div>`;
  cv = document.getElementById('cv'); cx = cv.getContext('2d'); wrapEl = document.getElementById('mw');
  app.onclick = onClick; cv.addEventListener('pointerdown', onTap);
  resize(); renderPanel(); hud(); startLoop();
  intro();
}
function resize() {
  if (!cv) return; dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = wrapEl.clientWidth, h = wrapEl.clientHeight; cv.width = w * dpr; cv.height = h * dpr;
  scale = Math.min(w / W, h / H); ox = (w - W * scale) / 2; oy = (h - H * scale) / 2; drawBg();
}
addEventListener('resize', () => { if (view === 'play') resize(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && ui.running) { ui.running = false; renderPanel(); hud(); } });

function seeded(n) { let s = Math.abs(Math.round(n)) * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function drawBg() {
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d');
  b.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
  const r = seeded(LI + 3), towns = G.towns, X0 = -ox / scale, Y0 = -oy / scale, WW = W + 2 * ox / scale, HH = H + 2 * oy / scale;
  const gr = b.createLinearGradient(0, Y0, 0, Y0 + HH); gr.addColorStop(0, '#8cc274'); gr.addColorStop(1, '#6ea65c');
  b.fillStyle = gr; b.fillRect(X0, Y0, WW, HH);
  const near = (x, y, d) => towns.some(t => Math.hypot(t.x - x, t.y - y) < d);
  // farm fields with crop rows
  const crops = ['#c9d97a', '#a8c968', '#d8c37a', '#9fc46a', '#b9d488'];
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, w = 90 + r() * 120, h = 60 + r() * 90, a = (r() - .5) * .6; if (near(x, y, 150)) continue;
    b.save(); b.translate(x, y); b.rotate(a); b.fillStyle = crops[i % crops.length]; b.globalAlpha = .75; b.fillRect(-w / 2, -h / 2, w, h);
    b.strokeStyle = 'rgba(80,100,40,.25)'; b.lineWidth = 3; b.beginPath(); for (let k = -w / 2 + 8; k < w / 2; k += 11) { b.moveTo(k, -h / 2 + 4); b.lineTo(k, h / 2 - 4); } b.stroke();
    b.globalAlpha = 1; b.strokeStyle = 'rgba(90,70,40,.35)'; b.lineWidth = 3; b.strokeRect(-w / 2, -h / 2, w, h); b.restore(); }
  // a winding river
  b.lineCap = 'round'; const ry = 150 + r() * 1000, pts = [[X0 - 20, ry]]; for (let k = 1; k <= 5; k++) pts.push([X0 + WW * k / 5, ry + (r() - .5) * 420]);
  [[34, '#4f93c4'], [24, '#6fb3e0'], [6, 'rgba(255,255,255,.35)']].forEach(([w, c]) => { b.strokeStyle = c; b.lineWidth = w; b.beginPath(); b.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) { const mx = (pts[k - 1][0] + pts[k][0]) / 2, my = (pts[k - 1][1] + pts[k][1]) / 2; b.quadraticCurveTo(pts[k - 1][0], pts[k - 1][1], mx, my); } b.lineTo(pts[5][0], pts[5][1]); b.stroke(); });
  // hills
  for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H, s = 40 + r() * 40; if (near(x, y, 140)) continue;
    b.fillStyle = 'rgba(0,0,0,.12)'; b.beginPath(); b.ellipse(x + 8, y + s * .55, s * 1.1, s * .35, 0, 0, 7); b.fill();
    b.fillStyle = '#5e9150'; b.beginPath(); b.moveTo(x - s, y + s * .5); b.quadraticCurveTo(x - s * .3, y - s * .9, x, y - s * .7); b.quadraticCurveTo(x + s * .4, y - s * .9, x + s, y + s * .5); b.fill();
    b.fillStyle = 'rgba(255,255,255,.18)'; b.beginPath(); b.moveTo(x - s * .5, y); b.quadraticCurveTo(x - s * .2, y - s * .75, x, y - s * .7); b.quadraticCurveTo(x - s * .1, y - s * .3, x - s * .5, y); b.fill(); }
  // trees in clumps
  for (let c = 0; c < 22; c++) { const cx0 = r() * W, cy0 = r() * H; for (let i = 0; i < 9; i++) { const x = cx0 + (r() - .5) * 120, y = cy0 + (r() - .5) * 90; if (near(x, y, 95)) continue; tree(b, x, y, 10 + r() * 6, r()); } }
  // soft vignette
  b.setTransform(1, 0, 0, 1, 0, 0); const vg = b.createRadialGradient(bg.width / 2, bg.height / 2, bg.height * .3, bg.width / 2, bg.height / 2, bg.height * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,30,20,.28)'); b.fillStyle = vg; b.fillRect(0, 0, bg.width, bg.height);
}
function tree(b, x, y, s, k) {
  b.fillStyle = 'rgba(0,0,0,.18)'; b.beginPath(); b.ellipse(x + s * .4, y + s * .9, s, s * .45, 0, 0, 7); b.fill();
  b.fillStyle = '#6b4a2b'; b.fillRect(x - 2, y, 4, s * .8);
  if (k < .35) { b.fillStyle = '#2f6b34'; b.beginPath(); b.moveTo(x, y - s * 1.6); b.lineTo(x + s * .9, y + s * .3); b.lineTo(x - s * .9, y + s * .3); b.fill(); b.fillStyle = '#3d8441'; b.beginPath(); b.moveTo(x, y - s * 1.6); b.lineTo(x + s * .3, y + s * .3); b.lineTo(x - s * .9, y + s * .3); b.fill(); }
  else { b.fillStyle = '#3a7a3a'; b.beginPath(); b.arc(x, y - s * .3, s, 0, 7); b.fill(); b.fillStyle = '#4f9a46'; b.beginPath(); b.arc(x - s * .3, y - s * .6, s * .6, 0, 7); b.fill(); }
}
const tw = id => S.town(G, id);
function track(c, l, sel) {
  const A = tw(l.a), B = tw(l.b), dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy, py = ux;
  if (sel) { c.strokeStyle = 'rgba(245,158,11,.6)'; c.lineWidth = 38; c.lineCap = 'round'; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); }
  c.lineCap = 'butt'; c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 20; c.beginPath(); c.moveTo(A.x + 3, A.y + 4); c.lineTo(B.x + 3, B.y + 4); c.stroke();
  c.strokeStyle = '#a89274'; c.lineWidth = 18; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
  c.strokeStyle = '#6b4f36'; c.lineWidth = 4; c.beginPath();
  for (let d = 8; d < len; d += 15) { const x = A.x + ux * d, y = A.y + uy * d; c.moveTo(x + px * 11, y + py * 11); c.lineTo(x - px * 11, y - py * 11); } c.stroke();
  c.strokeStyle = '#eef2f7'; c.lineWidth = 2.8; c.beginPath();
  for (const o of [-5.5, 5.5]) { c.moveTo(A.x + px * o, A.y + py * o); c.lineTo(B.x + px * o, B.y + py * o); } c.stroke();
}
function house(c, x, y, w, h, roof, tall) {
  const d = w * .45; // isometric-ish side depth
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x - w / 2 + 4, y + 2, w + d, 6);
  c.fillStyle = '#e9dcc7'; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2 + d, y - d * .5); c.lineTo(x + w / 2 + d, y - h - d * .5); c.lineTo(x + w / 2, y - h); c.fill();
  c.fillStyle = '#fff8ee'; c.fillRect(x - w / 2, y - h, w, h);
  c.fillStyle = '#5b6b82'; for (let wx = x - w / 2 + 4; wx < x + w / 2 - 4; wx += 8) for (let wy = y - h + 4; wy < y - 6; wy += 9) c.fillRect(wx, wy, 4, 4);
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 2, y - h); c.lineTo(x - w / 2 + d * .5, y - h - (tall ? 14 : 10)); c.lineTo(x + w / 2 + d * .5, y - h - (tall ? 14 : 10) - d * .5 + 4); c.lineTo(x + w / 2 + d, y - h - d * .5); c.lineTo(x + w / 2, y - h); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(x + w / 2, y - h); c.lineTo(x + w / 2 + d * .5, y - h - (tall ? 14 : 10) - d * .5 + 4); c.lineTo(x + w / 2 + d, y - h - d * .5); c.fill();
}
function townArt(c, t, sel) {
  const r = 40 + t.size * 12, rr = seeded(t.x * 7 + t.y);
  if (sel) { c.strokeStyle = '#f59e0b'; c.lineWidth = 7; c.beginPath(); c.ellipse(t.x, t.y, r + 12 + Math.sin(tick * 5) * 4, (r + 12) * .8, 0, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(t.x + 5, t.y + 8, r, r * .78, 0, 0, 7); c.fill();
  c.fillStyle = '#d9c9a3'; c.beginPath(); c.ellipse(t.x, t.y, r, r * .78, 0, 0, 7); c.fill();
  c.fillStyle = '#e8dcbc'; c.beginPath(); c.ellipse(t.x, t.y - 3, r - 6, r * .78 - 6, 0, 0, 7); c.fill();
  const roofs = ['#c0392b', '#2e5fa8', '#d35400', '#16856f', '#8e44ad', '#b03a2e'];
  const n = t.size * 3 + 2, pts = [];
  for (let i = 0; i < n; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * (r - 26); pts.push([t.x + Math.cos(a) * d, t.y + Math.sin(a) * d * .7 + 8, i]); }
  if (t.size === 3) pts.push([t.x - 6, t.y + 2, 'tower']);
  pts.sort((p, q) => p[1] - q[1]).forEach(p => {
    if (p[2] === 'tower') { house(c, p[0], p[1], 16, 40, '#7f8c8d', true); c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(p[0], p[1] - 28, 3.5, 0, 7); c.fill(); return; }
    const i = p[2]; house(c, p[0], p[1], 18 + (i % 3) * 5, 14 + (i % 2) * 8, roofs[i % roofs.length]);
  });
  c.font = '800 34px "Red Hat Display",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const label = t.name + ' ' + '●'.repeat(t.size), lw = c.measureText(label).width + 26, ly = t.y + r * .78 + 28;
  c.fillStyle = 'rgba(0,0,0,.25)'; rr2(c, t.x - lw / 2 + 2, ly - 19, lw, 44, 22); c.fill();
  c.fillStyle = sel ? '#f59e0b' : '#10233f'; rr2(c, t.x - lw / 2, ly - 22, lw, 44, 22); c.fill();
  c.fillStyle = sel ? '#1a1300' : '#fff'; c.fillText(label, t.x, ly + 1);
}
function rr2(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function crate(c, x, y, s) { c.fillStyle = '#a0682a'; c.fillRect(x - s / 2, y - s / 2, s, s); c.strokeStyle = '#6e4519'; c.lineWidth = 2; c.strokeRect(x - s / 2, y - s / 2, s, s); c.beginPath(); c.moveTo(x - s / 2, y - s / 2); c.lineTo(x + s / 2, y + s / 2); c.stroke(); }
/* Waiting cargo: one crate per carload ready at each end of each line. */
function cargoPiles(c) {
  G.lines.forEach(l => ['a', 'b'].forEach(end => {
    const T = tw(l[end]), O = tw(end === 'a' ? l.b : l.a), dx = O.x - T.x, dy = O.y - T.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, rad = 52 + T.size * 12;
    const n = Math.min(12, Math.floor(l.pool[end])), bx = T.x + ux * (rad + 22) - uy * 30, by = T.y + uy * (rad + 22) + ux * 30;
    for (let i = 0; i < n; i++) crate(c, bx + (i % 4) * 15 - 22, by - Math.floor(i / 4) * 14, 13);
  }));
}
function trainArt(c, l, tr, k) {
  const P = S.trainPos(G, l, tr), T = S.TYPES[tr.type], A = tw(l.a), B = tw(l.b), x = A.x + (B.x - A.x) * P.pos, y = A.y + (B.y - A.y) * P.pos;
  const ang = Math.atan2(B.y - A.y, B.x - A.x) + (P.dir < 0 ? Math.PI : 0), n = T.cars, cars = P.moving ? P.load : 0, len = 36 + n * 22;
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(1.4, 1.4);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr2(c, -len + 18, -8, len + 2, 22, 6); c.fill();
  for (let j = 0; j < n; j++) { const x0 = -30 - j * 22;
    c.fillStyle = '#4b5563'; rr2(c, x0 - 10, -9, 20, 18, 3); c.fill(); c.fillStyle = '#374151'; c.fillRect(x0 - 8, -7, 16, 14);
    if (j < cars) { crate(c, x0 - 3.5, -2.5, 7.5); crate(c, x0 + 3.5, 2.5, 7.5); crate(c, x0 + 3.5, -2.5, 7.5); crate(c, x0 - 3.5, 2.5, 7.5); } }
  if (tr.type === 'express') { c.fillStyle = T.color; c.beginPath(); c.moveTo(-16, -10); c.lineTo(10, -10); c.quadraticCurveTo(24, -8, 24, 0); c.quadraticCurveTo(24, 8, 10, 10); c.lineTo(-16, 10); c.closePath(); c.fill();
    c.fillStyle = '#bfdbfe'; c.fillRect(2, -7, 9, 14); c.fillStyle = '#fff'; c.fillRect(-16, -2, 34, 3); }
  else { const big = tr.type === 'heavy' ? 1.15 : 1; c.save(); c.scale(big, big);
    c.fillStyle = T.color; rr2(c, -16, -10, 26, 20, 4); c.fill();
    c.fillStyle = '#1f2937'; rr2(c, 4, -7, 14, 14, 7); c.fill(); c.fillStyle = T.color; c.fillRect(4, -6, 10, 12);
    c.fillStyle = '#111827'; c.beginPath(); c.arc(8, 0, 4, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = '#fde68a'; c.beginPath(); c.arc(tr.type === 'express' ? 23 : 19, 0, 3, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-14, -8, 22, 4);
  c.restore();
  if (P.moving && ui.running && tr.type !== 'express' && Math.random() < .5) smoke.push({ x: x + Math.cos(ang) * 11, y: y + Math.sin(ang) * 11, age: 0, s: 6 + Math.random() * 4 });
}
let smoke = [], coins = [];
function draw() {
  const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
  c.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
  if (ui.prop) { const A = tw(ui.prop[0]), B = tw(ui.prop[1]); c.setLineDash([18, 14]); c.lineDashOffset = -tick * 40; c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); c.setLineDash([]); }
  G.lines.forEach(l => track(c, l, ui.line === l.id));
  G.towns.forEach(t => townArt(c, t, ui.sel === t.id || (ui.prop && ui.prop.includes(t.id))));
  cargoPiles(c);
  G.lines.forEach(l => l.trains.forEach((tr, k) => trainArt(c, l, tr, k)));
  smoke = smoke.filter(p => p.age < 1.4); smoke.forEach(p => { c.fillStyle = `rgba(255,255,255,${.55 * (1 - p.age / 1.4)})`; c.beginPath(); c.arc(p.x + p.age * 10, p.y - p.age * 30, p.s + p.age * 10, 0, 7); c.fill(); });
  const last = G.history[G.history.length - 1];
  if (last) G.lines.forEach(l => { const s = last.lines[l.id]; if (!s) return; const A = tw(l.a), B = tw(l.b), len = Math.hypot(B.x - A.x, B.y - A.y), x = (A.x + B.x) / 2 - (B.y - A.y) / len * 36, y = (A.y + B.y) / 2 + (B.x - A.x) / len * 36;
    const txt = (s.profit >= 0 ? '+' : '') + $(s.profit); c.font = '800 30px "Red Hat Display",system-ui'; const w = c.measureText(txt).width + 20;
    c.fillStyle = s.profit >= 0 ? '#15803d' : '#dc2626'; rr2(c, x - w / 2, y - 20, w, 40, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1); });
  G.pops = G.pops.filter(p => p.age < 2.2);
  G.pops.forEach(p => { const t = tw(p.town), a = Math.max(0, 1 - p.age / 2.2), yy = t.y - 70 - p.age * 45; c.globalAlpha = a; c.textAlign = 'center';
    const txt = (p.net >= 0 ? '+' : '') + $(p.net); c.font = '800 42px "Red Hat Display",system-ui'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(txt, t.x, yy); c.fillStyle = p.net >= 0 ? '#bbf7d0' : '#fecaca'; c.fillText(txt, t.x, yy);
    if (LI <= 1) { const sub = `${p.cars}×${$(p.pay)} − ${$(p.cost)}`; c.font = '700 24px "Red Hat Text",system-ui'; c.lineWidth = 5; c.strokeText(sub, t.x, yy + 30); c.fillStyle = '#fff'; c.fillText(sub, t.x, yy + 30); }
    c.globalAlpha = 1; });
  coins = coins.filter(k => k.age < 1); coins.forEach(k => { const e = k.age * k.age, x = k.x + (W + ox / scale - 40 - k.x) * e, y = k.y + (-oy / scale + 10 - k.y) * e - Math.sin(k.age * 3.14) * 120;
    c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.strokeStyle = '#b45309'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fde68a'; c.font = '800 16px "Red Hat Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', x, y + 1); });
}
function startLoop() { cancelAnimationFrame(raf); lastT = performance.now(); const f = now => { const dt = Math.min(.1, (now - lastT) / 1000); lastT = now; frame(dt); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
function stopLoop() { cancelAnimationFrame(raf); }
let hudAcc = 0;
function frame(dt) {
  if (view !== 'play' || !G) return;
  tick += dt;
  if (ui.running && !ui.modal) {
    const sim = dt * ui.speed; let ended = false, n = Math.ceil(sim / 0.05);
    for (let i = 0; i < n && !ended; i++) ended = S.step(G, sim / n);
    G.pops.forEach(p => { if (!p.seen) { p.seen = 1; if (p.net > 0) { const t = tw(p.town); coins.push({ x: t.x, y: t.y - 40, age: 0 }); bumpCash(); } } });
    if (ended) endQuarter();
    else explainFirst();
  }
  G.pops.forEach(p => p.age += dt); smoke.forEach(p => p.age += dt); coins.forEach(k => k.age += dt * 1.3);
  draw(); hudAcc += dt; if (hudAcc > .15) { hudAcc = 0; hud(); if (ui.line && ui.running) linePanelStats(); }
}

function bumpCash() { const c = document.getElementById('cash'); if (!c) return; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
/* Level 1-2: pause on the first delivery (and first losing trip) and walk through the math. */
function explainFirst() {
  const ex = (f, title, lead, tail) => { ui.running = false; const L = S.line(G, f.line) || { a: G.towns[0].id, b: G.towns[1].id }, nm = tw(L.a).name + '–' + tw(L.b).name;
    modal(`<div class="kick">${esc(nm)} · ${f.miles} miles</div><h2>${title}</h2><p>${lead}</p>
      <div class="steps"><div><span>1</span><p><b>Revenue</b> (what the customer paid)<br>${f.cars} carload${f.cars === 1 ? '' : 's'} × ${$(f.pay)} each <small>(${f.miles} miles ÷ 10)</small><br>= <b>${$(f.rev)}</b></p></div>
      <div><span>2</span><p><b>Trip cost</b> (fuel & crew)<br>${$(f.crew)} crew + ${$(f.fuel)} fuel <small>(${f.miles} miles ÷ 10)</small><br>= <b>${$(f.cost)}</b></p></div>
      <div><span>3</span><p><b>Kept from this trip</b><br>${$(f.rev)} − ${$(f.cost)} = <b class="${f.rev >= f.cost ? 'pos' : 'negc'}">${$(f.rev - f.cost)}</b></p></div></div>
      <p>${tail}</p><button class="cta" data-m="ok">Got it, keep going</button>`, () => { ui.running = true; renderPanel(); hud(); });
    renderPanel(); };
  if (!ui.seenFirst && G.firstTrip) { ui.seenFirst = true; return ex(G.firstTrip, 'Your first delivery!', 'Here’s exactly where that pop-up number came from.', 'Every delivery does this same math. Add up all the revenue in a quarter and that’s the <b>Revenue</b> line on your P&L.'); }
  if (!ui.seenLoss && G.firstLoss) { ui.seenLoss = true; return ex(G.firstLoss, 'That trip lost money', 'A red pop-up means the trip cost more than it earned. Here’s why:', 'Short lines pay little per carload, but the crew still costs $2K every trip. Long lines between big towns fix that.'); }
}
/* ---------- HUD + panel ---------- */
function hud() {
  if (!G) return; const L = LV[LI];
  const c = document.getElementById('cash'); if (!c) return;
  c.classList.toggle('neg', G.cash < 0); c.querySelector('b').textContent = $(G.cash);
  document.getElementById('qtxt').textContent = `Quarter ${G.q} of ${L.quarters} · day ${Math.min(90, Math.floor(G.t / K.Q_LEN * 90))} of 90`;
  document.getElementById('qfill').style.width = Math.min(100, G.t / K.Q_LEN * 100) + '%';
  document.getElementById('spd').textContent = ui.running ? ui.speed + '×' : '';
  document.getElementById('spd').innerHTML = ui.running ? (ui.speed + '×') : '';
  document.getElementById('spd').style.visibility = ui.running ? 'visible' : 'hidden';
  let now, need, label, extra = '';
  if (L.live) { now = L.live(G); need = L.goal({ rev: 999999, contrib: 999999 }).need; label = 'this quarter'; }
  const last = G.history[G.history.length - 1];
  if (!L.live) { const r = last ? L.goal(last) : null; now = r ? r.now : 0; need = r ? r.need : 0; label = last ? 'last quarter' : ''; if (r && r.extra) extra = ' · ' + r.extra; }
  const g = document.getElementById('gtxt'); const pct = need ? Math.max(0, Math.min(100, now / need * 100)) : 0;
  const nowTxt = L.id === 'roi' ? (now + '%') : $(now);
  g.innerHTML = `<b>Goal:</b> ${L.goalText}${label ? ` · <b>${nowTxt}</b> ${label}` : ''}${extra}`;
  document.getElementById('gfill').style.width = pct + '%';
  const go = document.getElementById('go');
  go.hidden = ui.running || ui.modal; go.textContent = G.t > 0 ? '▶ Resume' : `▶ Start quarter ${G.q}`;
  go.disabled = G.cash < 0; go.style.opacity = G.cash < 0 ? .5 : 1;
}
function coachText() {
  const L = LV[LI];
  if (G.cash < 0) return '<b>Cash is below zero!</b> Sell a train' + (L.loans ? ' or borrow from the Bank' : '') + ' before the next quarter starts.';
  if (L.tutorial && G.q === 1) {
    if (!G.lines.length) return ui.sel === 'mil' ? 'Now tap <b>Ashford</b>, the other big town. Big towns at both ends fill trains.' : 'Hi, I’m Dot, your dispatcher. Tap <b>Millbrook</b> to start your first line.';
    if (!G.lines.some(l => l.trains.length)) return 'Track’s down! Now pick a train: tap the line, then <b>Add train</b>. Each card shows exactly how many trips it makes and what it earns.';
    if (!ui.running && G.t === 0) return 'Press <b>Start quarter</b> and watch the money roll in.';
  }
  if (!ui.running && G.t === 0) return G.q === 1 ? 'Tap a town, then another, to lay track. Tap a line to add trains. Press <b>Start</b> when ready.' : 'Make your changes, then start the quarter. ' + TIPS[L.id];
  return TIPS[L.id];
}
function renderPanel() {
  const p = document.getElementById('panel'); if (!p) return; const L = LV[LI];
  if (ui.prop) {
    const [a, b] = ui.prop, c = S.lineCost(G, a, b), A = tw(a), B = tw(b);
    p.innerHTML = `<div class="ph"><h3>${esc(A.name)} – ${esc(B.name)}</h3><small>${c.miles} miles</small></div>
      <div class="mini"><div><small>Track cost</small><b>${$(c.cost)}</b></div><div><small>Pay per carload</small><b>${$(S.carPay(c.miles))}</b></div><div><small>Cargo/quarter</small><b>${S.supply(G, a) + S.supply(G, b)}</b></div><div><small>Upkeep/qtr</small><b>${$(c.miles * K.TRACK_UPKEEP)}</b></div></div>
      <div style="font-size:13px;color:#5b6478;margin-top:6px">${c.miles} miles, so each carload pays ${c.miles} ÷ 10 = ${$(S.carPay(c.miles))}. ${esc(A.name)} ships ${S.supply(G, a)} carloads a quarter and ${esc(B.name)} ships ${S.supply(G, b)}. After building you’ll compare trains.</div>
      <div class="row"><button class="btn" data-a="cancel">Cancel</button><button class="btn amb" data-a="build" ${G.cash < c.cost ? 'disabled' : ''}>Build ${$(c.cost)}</button></div>`;
    return;
  }
  if (ui.line) { const l = S.line(G, ui.line); if (!l) { ui.line = null; return renderPanel(); }
    const A = tw(l.a), B = tw(l.b), lastL = (G.history[G.history.length - 1] || { lines: {} }).lines[l.id];
    const sellGet = l.trains.length ? Math.round(l.trains[l.trains.length - 1].book * K.SELL_PCT) : 0;
    const tl = l.trains.length ? Object.entries(l.trains.reduce((m, t) => (m[S.TYPES[t.type].name] = (m[S.TYPES[t.type].name] || 0) + 1, m), {})).map(([n, k]) => k + ' ' + n).join(', ') : 'no trains';
    p.innerHTML = `<div class="ph"><h3>${esc(A.name)} – ${esc(B.name)}</h3><small>${l.miles} mi · ${tl}</small></div>
      <div class="mini" id="lstats"></div>
      <div style="font-size:13px;color:#5b6478;margin-top:6px">${lastL ? `Last quarter line profit: <b class="${lastL.profit >= 0 ? 'pos' : 'negc'}">${$(lastL.profit)}</b> (after upkeep & depreciation)` : 'This quarter so far, before fixed costs.'}</div>
      <div class="row"><button class="btn pri" data-a="train">Add train</button>
      <button class="btn" data-a="sell" ${l.trains.length ? '' : 'disabled'}>Sell train +${$(sellGet)}</button>
      <button class="btn red" data-a="close">${ui.armClose ? 'Tap to confirm' : 'Close line'}</button></div>`;
    linePanelStats(); return; }
  if (ui.sel) { const t = tw(ui.sel);
    p.innerHTML = `<div class="ph"><h3>${esc(t.name)} ${'●'.repeat(t.size)}</h3><small>${['', 'small town', 'mid-size town', 'big town'][t.size]}</small></div>
      <div class="coach">${DOT}<p>${coachText().startsWith('Now tap') ? coachText() : `${esc(t.name)} ships <b>${S.supply(G, t.id)} carloads a quarter</b> down each line it has. Tap another town to lay track from here.`}</p></div>
      <div class="row"><button class="btn" data-a="cancel">Cancel</button></div>`; return; }
  p.innerHTML = `<div class="coach">${DOT}<p>${coachText()}</p></div>
    <div class="row"><button class="btn" data-a="books">📒 Books</button>${L.loans ? `<button class="btn" data-a="bank">🏦 Bank${G.debt ? ' · ' + $(G.debt) : ''}</button>` : ''}${ui.running ? `<button class="btn" data-a="pause">Pause</button>` : ''}</div>`;
}
function linePanelStats() {
  const el = document.getElementById('lstats'); if (!el) return; const s = G.cur.byLine[ui.line] || { trips: 0, rev: 0, trip: 0, cars: 0 };
  const con = s.rev - s.trip;
  el.innerHTML = `<div><small>Carloads</small><b>${s.cars}</b></div><div><small>Revenue</small><b>${$(s.rev)}</b></div><div><small>Fuel & crew</small><b>${$(s.trip)}</b></div><div><small>Contribution</small><b class="${con >= 0 ? 'pos' : 'negc'}">${$(con)}</b></div>`;
}
function onClick(e) {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
  if (a !== 'close') ui.armClose = false;
  if (a === 'home') { if (G && (G.t > 0 || G.q > 1)) { modal(`<h2>Leave this level?</h2><p>Your railroad here won’t be saved. Levels are short, so you can replay any time.</p><div class="row"><button class="btn" data-m="x">Stay</button><button class="btn pri" data-m="leave">Leave</button></div>`, m => { if (m === 'leave') home(); }); } else home(); return; }
  if (a === 'go') { if (G.cash < 0) return; ui.running = true; ui.sel = null; ui.prop = null; }
  else if (a === 'pause') ui.running = false;
  else if (a === 'speed') ui.speed = ui.speed === 1 ? 2 : ui.speed === 2 ? 4 : 1;
  else if (a === 'cancel') { ui.sel = null; ui.prop = null; }
  else if (a === 'build') { const l = S.addLine(G, ui.prop[0], ui.prop[1]); ui.prop = null; if (l) { ui.line = l.id; buzz(15); renderPanel(); hud(); return picker(l); } }
  else if (a === 'train') return picker(S.line(G, ui.line));
  else if (a === 'sell') S.sellTrain(G, ui.line);
  else if (a === 'close') { if (!ui.armClose) ui.armClose = true; else { S.closeLine(G, ui.line); ui.line = null; ui.armClose = false; } }
  else if (a === 'books') return books();
  else if (a === 'bank') return bank();
  renderPanel(); hud();
}
function onTap(e) {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / scale, y = (e.clientY - r.top - oy) / scale;
  ui.armClose = false;
  const t = G.towns.map(t => [t, Math.hypot(t.x - x, t.y - y)]).sort((a, b) => a[1] - b[1])[0];
  if (t && t[1] < 85) {
    const id = t[0].id; ui.line = null; ui.prop = null;
    if (ui.sel && ui.sel !== id) { const ex = G.lines.find(l => (l.a === ui.sel && l.b === id) || (l.a === id && l.b === ui.sel)); if (ex) ui.line = ex.id; else ui.prop = [ui.sel, id]; ui.sel = null; }
    else ui.sel = ui.sel === id ? null : id;
  } else {
    let best = null, bd = 34;
    G.lines.forEach(l => { const A = tw(l.a), B = tw(l.b), dx = B.x - A.x, dy = B.y - A.y, k = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy))), d = Math.hypot(A.x + dx * k - x, A.y + dy * k - y); if (d < bd) { bd = d; best = l; } });
    ui.sel = null; ui.prop = null; ui.line = best ? best.id : null;
  }
  renderPanel(); hud();
}

/* ---------- modals ---------- */
function modal(html, onAct, keep) {
  ui.modal = true; hudSafe();
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="sheet">${html}</div>`; document.body.appendChild(m);
  const close = () => { m.remove(); ui.modal = !!document.querySelector('.modal'); hudSafe(); };
  m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; const v = b.dataset.m; if (!keep) close(); onAct && onAct(v, b, close, m); });
  return { el: m, close };
}
const hudSafe = () => { if (view === 'play') hud(); };
/* "Explain it more" (deep.js): each level may carry deep: [sections]; otherwise the lesson text is shown. */
const plain = h => String(h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
let deepQ = null;
const deepBtn = id => window.GFDeep ? window.GFDeep.button(`data-deep="${id}"`, 'Explain it more') : '';
function railDeep(id) {
  const L = LV.find(l => l.id === id) || LV[LI]; if (!window.GFDeep || !L) return;
  window.GFDeep.open({ kicker: 'Cargo Line · ' + L.concept, title: L.deepTitle || L.concept,
    sections: L.deep || [{ h: 'The idea', p: L.teach.split(/<br\s*\/?><br\s*\/?>/).map(plain) }],
    ask: { game: 'Cargo Line (a railroad tycoon game that teaches reading a P&L)', concept: L.concept, summary: plain(L.teach), question: deepQ ? plain(deepQ.q) : '' } });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-deep]'); if (b) { e.stopPropagation(); railDeep(b.dataset.deep); } }, true);
function intro() {
  const L = LV[LI];
  modal(`<div class="kick">Level ${LI + 1} · ${esc(L.concept)}</div><h2>${esc(L.title)}</h2><p>${L.teach}</p>
   ${deepBtn(L.id)}<div class="goalcard"><b>Goal:</b> ${L.goalText}, within <b>${L.quarters} quarters</b>.<br><small>Starting cash ${$(L.cash)}${L.overhead ? ` · head office ${$(L.overhead)}/qtr` : ''}${L.loans ? ` · bank loans up to ${$(L.loans)} at ${L.rate * 100}%/qtr` : ''}</small></div>
   <p style="font-size:14px;color:#5b6478">Hit the goal, then the board asks you 3 questions about your numbers. Get at least 2 right to win the level.</p>
   <button class="cta" data-m="ok">Let’s roll</button>`, () => { renderPanel(); hud(); });
}
function pnlMath(p) {
  const nm = l => tw(l.a).name.split(' ')[0] + '–' + tw(l.b).name.split(' ')[0], ls = Object.values(p.lines).filter(l => l.trains || l.trips), more = ls.length > 3;
  const list = f => ls.length ? (more ? ls.slice(0, 3).map(f).join('<br>') + '<br>+ ' + (ls.length - 3) + ' more' : ls.map(f).join('<br>')) : 'no trips yet';
  const trains = p.trains, trackCost = ls.reduce((a, l) => a + l.cost, 0);
  return {
    rev: list(l => `${nm(l)}: ${l.cars} carloads × ${$(l.pay)} = ${$(l.rev)}`),
    trip: list(l => `${nm(l)}: ${l.trips} trips × ${$(l.tripCost)} = ${$(l.trip)}`),
    contrib: `${$(p.rev)} revenue − ${$(p.trip)} trip costs`,
    upkeep: `track ${$(p.track)} ($1K per 10 miles) + train upkeep ${$(p.maint)}${typeList(p, 'maint')}`,
    overhead: 'same bill every quarter',
    ebitda: `${$(p.contrib)} − ${$(p.upkeep)} upkeep${p.overhead ? ' − ' + $(p.overhead) + ' head office' : ''}`,
    dep: `trains${typeList(p, 'dep')} + track ${$(trackCost)} ÷ 20`,
    ebit: `${$(p.ebitda)} − ${$(p.dep)} depreciation`,
    interest: `${$(p.debt)} owed × ${r(p.rate * 100)}%`,
    oneTime: 'write-offs from closing lines, gains or losses selling trains',
    net: `${$(p.ebit)}${p.interest ? ' − ' + $(p.interest) + ' interest' : ''}${p.oneTime ? (p.oneTime < 0 ? ' − ' : ' + ') + $(Math.abs(p.oneTime)) + ' one-time' : ''}`
  };
}
function typeList(p, what) {
  const m = {}; (p.trainList || []).forEach(t => m[t] = (m[t] || 0) + 1);
  const parts = Object.entries(m).map(([t, k]) => { const T = S.TYPES[t]; return what === 'maint' ? `${k} ${T.name} × ${$(T.maint)}` : `${k} ${T.name} × ${$(T.cost / 10)} (${$(T.cost)} ÷ 10)`; });
  return parts.length ? ' (' + parts.join(' + ') + ')' : '';
}
/* Compare train types for a line, with the full trip math, then buy one. */
function picker(l) {
  if (!l) return; const A = tw(l.a), B = tw(l.b), pl = S.plan(G, l.a, l.b), pay = S.carPay(l.miles);
  const card = o => { const T = S.TYPES[o.type], fA = Math.ceil(o.trips / 2), fB = Math.floor(o.trips / 2), limited = o.cars < o.full;
    return `<div class="tcard" style="border-color:${T.color}"><div class="th"><b style="color:${T.color}">${T.name}</b><span>${$(T.cost)}</span></div>
    <div class="tsub">${T.blurb} ${T.speed} miles a day · holds ${T.cars} carloads · crew ${$(T.crew)} a trip</div>
    <ol class="tm"><li>One trip: ${l.miles} ÷ ${T.speed} = ${l.miles / T.speed} days moving + 3 days loading = <b>${o.days} days</b></li>
    <li>Trips a quarter: 90 ÷ ${o.days} = ${90 % o.days ? r(90 / o.days) + ', so <b>' + o.trips + ' full trips</b>' : '<b>' + o.trips + ' trips</b>'}</li>
    <li>Carloads: ${o.trips} × ${T.cars} = ${o.full} seats${limited ? `, but only <b>${o.cars}</b> carloads of cargo to fill them` : ` = <b>${o.cars} carloads</b>`}</li>
    <li>Revenue: ${o.cars} × ${$(pay)} = <b>${$(o.rev)}</b></li>
    <li>Trip costs: ${o.trips} × ${$(S.tripCost(G, l.miles, o.type))} = <b>${$(o.cost)}</b></li>
    <li>Kept: ${$(o.rev)} − ${$(o.cost)} = <b class="${o.kept >= 0 ? 'pos' : 'negc'}">${$(o.kept)}</b> a quarter</li></ol>
    <div class="tsub">Then upkeep ${$(T.maint)} and depreciation ${$(T.cost / 10)} a quarter → about <b class="${o.profit >= 0 ? 'pos' : 'negc'}">${$(o.profit)}</b> profit</div>
    <button class="btn pri" data-m="buy:${o.type}" ${G.cash < T.cost ? 'disabled' : ''} style="width:100%;margin-top:8px">${G.cash < T.cost ? 'Not enough cash' : 'Buy ' + T.name + ' ' + $(T.cost)}</button></div>`; };
  modal(`<div class="kick">${esc(A.name)} – ${esc(B.name)} · ${l.miles} miles</div><h2>Pick a train</h2>
    <p style="margin-top:0">Each carload pays <b>${$(pay)}</b> (${l.miles} ÷ 10). ${esc(A.name)} ships <b>${S.supply(G, l.a)}</b> carloads a quarter, ${esc(B.name)} ships <b>${S.supply(G, l.b)}</b>. A quarter is 90 days.</p>
    ${l.trains.length ? `<div class="goalcard">This line already has ${l.trains.length} train${l.trains.length === 1 ? '' : 's'}. These numbers are for one train on its own; trains on the same line share the cargo, so each gets less.</div>` : ''}
    <div class="tcards">${pl.map(card).join('')}</div><p style="font-size:14px">Cash: <b>${$(G.cash)}</b></p><button class="cta ghost" style="color:#10233f;background:#eef2f8" data-m="x">Not now</button>`,
    v => { if (v.startsWith('buy:')) { if (S.addTrain(G, l.id, false, v.slice(4))) buzz(15); } renderPanel(); hud(); });
}
function pnlTable(p, hl) {
  const m = pnlMath(p);
  return `<table class="pnl">${ROWS.map(([k, label, note, sign, sub]) => { let v = p[k]; if (sign === -1) v = -v;
    if (k === 'oneTime' && !p.oneTime) return ''; if (k === 'interest' && !p.interest && !p.debt) return ''; if (k === 'overhead' && !p.overhead) return '';
    return `<tr class="${sub ? 'sub' : ''} ${hl.includes(k) ? 'hl' : ''}"><td>${sub ? '= ' : sign === -1 ? '− ' : ''}${label}<small>${m[k] || note}</small></td><td data-num="${Math.abs(v)}" class="${sub ? (v >= 0 ? 'pos' : 'negc') : ''}">${$(v)}</td></tr>`; }).join('')}</table>`;
}
function linesTable(p, cols) {
  const nm = id => tw(id).name, ls = Object.values(p.lines); if (!ls.length) return '';
  return `<table class="lines"><tr><th>Line</th><th>Trains</th><th>Trips</th><th>Revenue</th><th>Contrib.</th><th>Line profit</th></tr>
   ${ls.map(l => `<tr><td>${esc(nm(l.a))}–${esc(nm(l.b))}</td><td>${l.trains}</td><td>${l.trips}</td><td data-num="${l.rev}">${$(l.rev)}</td><td data-num="${l.contrib}" class="${l.contrib >= 0 ? 'pos' : 'negc'}">${$(l.contrib)}</td><td data-num="${l.profit}" class="${l.profit >= 0 ? 'pos' : 'negc'}">${$(l.profit)}</td></tr>`).join('')}</table>`;
}
function cashWalk(p) {
  const bits = [`Started at <b>${$(p.startCash)}</b>, ended at <b>${$(p.cash)}</b>.`];
  if (p.capex) bits.push(`Spent <b>${$(p.capex)}</b> on track and trains. That’s not on the P&L; it comes back as depreciation.`);
  if (p.sales) bits.push(`Sold trains for <b>${$(p.sales)}</b>.`);
  if (p.borrowed) bits.push(`Borrowed <b>${$(p.borrowed)}</b>.`); if (p.repaid) bits.push(`Repaid <b>${$(p.repaid)}</b>.`);
  return `<div class="walk">💵 ${bits.join(' ')}</div>`;
}
function books() {
  const last = G.history[G.history.length - 1], s = S.liveQ(G);
  modal(`<div class="kick">The books</div><h2>Quarter ${G.q} so far</h2>
   <div class="mini"><div><small>Trips</small><b>${s.trips}</b></div><div><small>Revenue</small><b>${$(s.rev)}</b></div><div><small>Fuel & crew</small><b>${$(s.trip)}</b></div><div><small>Contribution</small><b class="${s.contrib >= 0 ? 'pos' : 'negc'}">${$(s.contrib)}</b></div></div>
   <p style="font-size:14px;color:#5b6478">Upkeep, head office, depreciation and interest are booked when the quarter closes.</p>
   ${last ? `<h3 style="margin-top:12px">Last quarter (Q${last.q})</h3>${pnlTable(last, HL[LV[LI].id])}${linesTable(last)}` : ''}
   <button class="cta" data-m="ok">Back to the map</button>`);
}
function bank() {
  const L = LV[LI];
  const m = modal('', (v, b, close, el) => {
    if (v === 'b') S.borrow(G, 100); else if (v === 'r') S.repay(G, 100); else if (v === 'ra') S.repay(G, G.debt); else { close(); renderPanel(); return; }
    paint(); renderPanel(); hud();
  }, true);
  function paint() {
    m.el.querySelector('.sheet').innerHTML = `<div class="kick">Bank</div><h2>Owe ${$(G.debt)}</h2>
     <p>Limit ${$(L.loans)} at <b>${r(G.rate * 100)}% a quarter</b>. Interest next quarter: <b>${$(G.debt * G.rate)}</b>. It sits below operating profit on your P&L.</p>
     <div class="row"><button class="btn pri" data-m="b" ${G.debt + 100 > L.loans ? 'disabled' : ''}>Borrow $100K</button><button class="btn" data-m="r" ${!G.debt || G.cash < 1 ? 'disabled' : ''}>Repay $100K</button><button class="btn" data-m="ra" ${!G.debt || G.cash < 1 ? 'disabled' : ''}>Repay all I can</button></div>
     <p>Cash: <b>${$(G.cash)}</b></p><button class="cta" data-m="x">Done</button>`;
  }
  paint();
}
const r = v => Math.round(v * 10) / 10;

/* ---------- quarter end ---------- */
function endQuarter() {
  ui.running = false; const L = LV[LI]; const p = S.closeQuarter(G), res = L.goal(p);
  renderPanel();
  const bad = G.cash < 0 && !(L.loans && G.debt < L.loans) && !G.lines.some(l => l.trains.length);
  modal(`<div class="kick">Quarter ${p.q} report</div><h2>${res.met ? '🎯 Goal hit!' : `${res.label}: ${res.pct ? res.now + '%' : $(res.now)}`}</h2>
    <p style="margin-top:0">${res.met ? `You reached <b>${res.pct ? res.now + '%' : $(res.now)}</b>. The board wants to see if you know why.` : `Goal is <b>${res.pct ? res.need + '%' : $(res.need)}</b>${res.extra ? ' · ' + res.extra : ''}. ${G.q >= L.quarters ? 'That was the last quarter.' : `${L.quarters - G.q} quarter${L.quarters - G.q === 1 ? '' : 's'} left.`}`}</p>
    ${pnlTable(p, HL[L.id])}${cashWalk(p)}${linesTable(p)}
    <button class="cta" data-m="ok">${res.met ? 'Meet the board' : G.q >= L.quarters || bad ? 'See result' : 'Continue'}</button>`, () => {
    if (res.met) return board(p);
    if (G.q >= L.quarters || bad) return fail(bad ? 'You ran out of cash with nothing left to sell.' : 'You ran out of quarters.');
    quarterQ(p);
  });
}
function quarterQ(p) {
  const q = C.makeQ(LV[LI].id, G, p);
  ask(q, { kick: 'Quick question · +10 🪙', after: ok => { if (ok) { st.coins += 10; save(); } nextQ(); } });
}
function nextQ() {
  S.nextQuarter(G); const L = LV[LI];
  const evs = (L.events || []).filter(e => e.q === G.q);
  evs.forEach(e => { if (e.type === 'rate') G.rate = e.to; if (e.type === 'fuel') G.fuelMult = e.mult; if (e.type === 'boom') S.town(G, e.town).boom = 2; });
  renderPanel(); hud();
  if (evs.length) modal(`<div class="kick">News · Quarter ${G.q}</div><h2>📰 Heads up</h2>${evs.map(e => `<p>${e.text}</p>`).join('')}<button class="cta" data-m="ok">Got it</button>`);
}

/* ---------- questions ---------- */
function ask(q, o) {
  let hinted = false, picked = null, done = false; deepQ = q;
  const units = { '$K': ['$', 'K'], '%': ['', '%'], '×': ['', '×'], trips: ['', 'trips'], quarters: ['', 'qtrs'] };
  const m = modal('', (v, b, close, el) => {
    if (done) { if (v === 'next') { close(); if (window.GFCalc) GFCalc.show(false); o.after(ok); } return; }
    if (v === 'hint') { if (st.coins >= 5) { st.coins -= 5; save(); } hinted = true; el.querySelector('.hintbox').innerHTML = `<div class="hint">💡 ${q.hint}</div>${deepBtn(q.concept)}`; return; }
    if (v.startsWith('o')) { picked = +v.slice(1); return check(); }
    if (v.startsWith('r')) { picked = v.slice(1); el.querySelectorAll('tr.rowbtn').forEach(t => t.classList.toggle('pick', t.dataset.m === v)); el.querySelector('[data-m=check]').disabled = false; return; }
    if (v === 'check') check();
  }, true);
  let ok = false;
  function check() {
    const el = m.el;
    let correct = false;
    if (q.kind === 'num') { const raw = el.querySelector('input').value.replace(/[$,K%×xa-z\s]/gi, ''); const n = parseFloat(raw); if (!isFinite(n)) return; correct = Math.abs(n - q.ans) <= (q.tol || 0.5); }
    else if (q.kind === 'choice') { correct = picked === q.ans; el.querySelectorAll('.opt').forEach((b, i) => { if (i === q.ans) b.classList.add('right'); else if (i === picked) b.classList.add('wrong'); }); }
    else { correct = picked === q.ans; el.querySelectorAll('tr.rowbtn').forEach(t => { const nm = t.dataset.m.slice(1); if (nm === q.ans) t.classList.add('right'); else if (nm === picked) t.classList.add('wrong'); }); }
    done = true; deepQ = null; buzz(correct ? 20 : [30, 40, 30]); ok = o.strict ? correct && !hinted : correct;
    const pre = units[q.unit] ? units[q.unit][0] : '', post = q.unit === '$K' ? 'K' : q.unit === '%' ? '%' : q.unit === '×' ? '×' : ' ' + (units[q.unit] ? units[q.unit][1] : '');
    el.querySelector('.fbbox').innerHTML = `<div class="fb ${correct ? 'ok' : 'no'}"><b>${correct ? (hinted ? 'Right, with a hint.' : 'Right!') : q.kind === 'num' ? `Not quite. It’s ${pre}${q.ans.toLocaleString('en-US')}${post}.` : 'Not quite.'}</b> ${q.why}</div>`;
    el.querySelectorAll('[data-m=check],[data-m=hint]').forEach(b => b.remove());
    if (!correct && window.GFDeep) el.querySelector('.fbbox').insertAdjacentHTML('beforeend', deepBtn(q.concept));
    el.querySelector('.actions').innerHTML = `<button class="cta" data-m="next">${o.nextLabel || 'Continue'}</button>`;
  }
  const u = units[q.unit] || ['', q.unit || ''];
  let body = '';
  if (q.kind === 'choice') body = `<div class="opts">${q.opts.map((t, i) => `<button class="opt" data-m="o${i}">${esc(t)}</button>`).join('')}</div>`;
  else if (q.kind === 'num') body = `<div class="numin">${u[0] ? `<span>${u[0]}</span>` : ''}<input inputmode="decimal" autocomplete="off" placeholder="Your answer"><span>${u[1]}</span></div>`;
  else body = `<table class="lines tapl"><tr><th>Line</th>${q.cols.map(c => `<th>${{ rev: 'Revenue', trip: 'Fuel & crew', upkeep: 'Upkeep', dep: 'Deprec.' }[c]}</th>`).join('')}</tr>${q.rows.map(rw => `<tr class="rowbtn" data-m="r${esc(rw.name)}"><td>${esc(rw.name)}</td>${q.cols.map(c => `<td data-num="${rw[c]}">${$(rw[c])}</td>`).join('')}</tr>`).join('')}</table>`;
  m.el.querySelector('.sheet').innerHTML = `${o.dots || ''}<div class="kick">${o.kick}</div><h2 style="font-size:19px;line-height:1.35">${wrapN(q.q)}</h2>${body}
    <div class="hintbox"><button class="hintb" data-m="hint">💡 Hint (5 🪙)</button> ${deepBtn(q.concept)}</div><div class="fbbox"></div>
    <div class="actions">${q.kind === 'choice' ? '' : `<button class="cta" data-m="check" ${q.kind === 'line' ? 'disabled' : ''}>Check</button>`}</div>`;
  if (q.kind === 'num') {
    const inp = m.el.querySelector('input'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    if (window.GFCalc) { GFCalc.setTarget({ unit: q.unit === '$K' ? '$K' : q.unit === '%' ? '%' : '' }); GFCalc.show(true); }
    const use = e => { if (document.body.contains(inp)) inp.value = e.detail; else removeEventListener('gf-calc-use', use); }; addEventListener('gf-calc-use', use);
  } else if (window.GFCalc) { GFCalc.setTarget(null); GFCalc.show(q.kind === 'line'); }
}
function board(p) {
  const qs = C.boardQs(LI, G, p); let i = 0, wrong = 0; const marks = [];
  const dots = () => `<div class="qdots">${qs.map((_, k) => `<i class="${marks[k] === true ? 'ok' : marks[k] === false ? 'no' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
  const next = () => {
    if (i >= qs.length) return result(wrong, p);
    ask(qs[i], { kick: `Board question ${i + 1} of 3`, dots: dots(), strict: true, nextLabel: i < 2 ? 'Next question' : 'See the verdict', after: ok => { marks[i] = ok; if (!ok) wrong++; i++; next(); } });
  };
  next();
}
function result(wrong, p) {
  const L = LV[LI];
  if (wrong > 1) {
    modal(`<div class="kick">Board verdict</div><h2>Not convinced yet</h2><p>You hit the number, but missed ${wrong} of 3 questions (hinted answers don’t count). Show the board you know why it worked.</p>
      <button class="cta" data-m="retry">Retake the board questions</button><button class="cta ghost" style="color:#10233f;background:#eef2f8" data-m="home">Back to levels</button>`, v => { if (v === 'retry') board(p); else home(); });
    return;
  }
  const stars = wrong === 0 ? 3 : 2, s = lv(L.id), first = !s.passed;
  s.passed = true; s.stars = Math.max(s.stars || 0, stars);
  if (first || !st.srs[L.id]) st.srs[L.id] = { due: addDays(today(), GAPS[0]), gap: 0 };
  const earn = 30 + stars * 10; st.coins += earn; markDay(); save(); buzz([20, 40, 60]);
  showWin(L, stars, earn, p, false);
}
function showWin(L, stars, earn, p, rewarded) {
  const last = LI === LV.length - 1, R = !rewarded && window.GF_REWARD;
  modal(`<div class="kick">Board verdict · ${esc(L.concept)}</div><h2>${last ? '🏆 Sold! You’re a railroad tycoon' : 'Level complete'}</h2>
    <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p class="big">+${earn} 🪙</p>
    <p>${last ? `You built a railroad worth <b>${$(p.ebitda * 16 - p.debt)}</b> to you and can explain every line of its P&L.` : `You can now use <b>${esc(L.concept.toLowerCase())}</b> on a real P&L. It’ll come back in your daily review tomorrow.`}</p>
    ${R ? `<button class="cta reward" data-m="reward">💥 ${esc(R.label)}</button>` : ''}${!last ? `<button class="cta" data-m="next">Next: ${esc(LV[LI + 1].title)}</button>` : ''}<button class="cta ghost" style="color:#10233f;background:#eef2f8" data-m="home">Levels</button>`,
    v => {
      if (v === 'reward') return R.open({ biz: L.title, color: '#e0115f' }, LI, stars, c => { if (c > 0) { st.coins += c; save(); } showWin(L, stars, earn + c, p, true); });
      if (v === 'next') startLevel(LI + 1); else home();
    });
}
function fail(why) {
  const L = LV[LI];
  modal(`<div class="kick">Level ${LI + 1}</div><h2>Not this time</h2><p>${why}</p><div class="goalcard"><b>Dot’s tip:</b> ${TIPS[L.id]}</div>
    <button class="cta" data-m="retry">Try again</button><button class="cta ghost" style="color:#10233f;background:#eef2f8" data-m="home">Levels</button>`, v => { if (v === 'retry') startLevel(LI); else home(); });
}

/* ---------- daily review ---------- */
function review(practice) {
  let ids = practice ? LV.filter(l => (st.levels[l.id] || {}).passed).map(l => l.id) : dueList();
  if (!ids.length) ids = ['revenue'];
  ids = ids.sort(() => Math.random() - .5).slice(0, practice ? 3 : 5);
  view = 'review'; let i = 0, right = 0;
  app.innerHTML = `<header class="top"><h1>${practice ? 'Practice' : 'Daily review'}</h1><span class="pill">🪙 ${st.coins}</span></header><div class="home"><section class="hero">${HERO}<p>Quick questions on levels you’ve beaten, spaced out so they stick.</p></section></div>`;
  const next = () => {
    if (i >= ids.length) { markDay(); save();
      return modal(`<h2>Review done</h2><p class="big">${right}/${ids.length}</p><p>${right === ids.length ? 'Sharp. These move further out in your schedule.' : 'Missed ones come back tomorrow.'}</p><button class="cta" data-m="ok">Back to levels</button>`, () => home()); }
    const id = ids[i], q = C.makeQ(id);
    ask(q, { kick: `${LV.find(l => l.id === id).concept} · ${i + 1} of ${ids.length}`, strict: true, after: ok => {
      if (!practice && st.srs[id]) { const g = ok ? Math.min(GAPS.length - 1, (st.srs[id].gap || 0) + 1) : 0; st.srs[id] = { due: addDays(today(), GAPS[g]), gap: g }; }
      if (ok) { right++; st.coins += 5; } save(); i++; next(); } });
  };
  next();
}

home();
})();
