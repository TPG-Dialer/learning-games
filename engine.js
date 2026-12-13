/* Game Factory engine. Renders any subject file shaped like subjects/pnl.js:
   levels with a concept card and puzzles (tap, choice, number, sort, slider, order, haggle, quest,
   or a plug-in type registered in window.GF_PUZZLES[type] = { mount(el, p, api), summary(p, data) }),
  an optional reward round after a passed level (window.GF_REWARD = { label, open(level, idx, stars, done(coins)) }),
   subject words (S.words), cast ('seller' or 'coach'), level art ('shop' or 'peak', or the subject's own S.drawArt(l, locked, esc)),
   a seller character, waterfall pictures, mastery check to advance, coins and hints,
   streak and spaced review. */
{
const S = window.SUBJECT;
const KEY = 'gf:' + S.id + ':v1';
const GAPS = [1, 3, 7, 21, 60];      // spaced review intervals, in days
const HINT_COST = 5;
const need = n => Math.max(1, n - 1); // right answers (no hint) needed to pass a level
const app = document.getElementById('app');

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const niceDate = s => { if (s <= today()) return 'today'; if (s === addDays(today(), 1)) return 'tomorrow'; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => Array.from({ length: n }, (_, i) => i);
const money = k => k >= 1000 ? '$' + (k / 1000).toFixed(2).replace(/\.?0+$/, '') + 'M' : '$' + Math.round(k) + 'K';
const kfmt = v => '$' + Math.round(v).toLocaleString('en-US') + 'K';
const pick = a => a[Math.floor(Math.random() * a.length)];
const L = id => S.levels.find(l => l.id === id);
const PZ = t => (window.GF_PUZZLES || {})[t];
/* Subject vocabulary. Defaults are the Deal Desk words; a subject overrides any of them in S.words. */
const W = Object.assign({
  back: 'Back to the desk', next: 'Next deal', practice: 'Practice a random deal', stat1: 'Portfolio', closed: 'Deals closed', list: 'Deals on your desk',
  intro: (n, b) => `Hi, I’m ${n}. Want to buy ${b}?`, passGoal: 'to close the deal', start: 'Open the books',
  win: 'Deal closed', capWin: 'Deal of the year closed', stamp: 'SOLD', winLines: ['Pleasure doing business.', 'Take good care of it.', 'You earned it.'],
  joins: (b, v) => `${b} joins your portfolio${v ? ` (+${v})` : ''}.`, capText: '<b>You can read a P&amp;L like a buyer.</b> Daily reviews will keep it sharp.',
  failTitle: 'No deal', failHead: 'The seller walked', failLine: 'Maybe come back when you’ve done your homework.', failNeed: 'to close', retry: 'Try the deal again',
  nextBtn: 'Next deal', who: 'Seller', price: v => money(v)
}, S.words || {});
const MOOD = S.cast === 'coach' ? { ok: 'happy', bad: 'hmm' } : { ok: 'caught', bad: 'smug' };
const art = (l, locked) => S.drawArt ? S.drawArt(l, locked, esc) : S.art === 'peak' ? peak(l, locked) : shop(l, locked);

/* ---------- state ---------- */
const fresh = () => ({ v: 1, coins: 50, streak: 0, last: '', levels: {}, srs: {}, sound: true, pic: true, updated: 0 });
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
let st = load();
const EMB = window.GF_EMBED || null;
let view = EMB ? 'town' : 'home', synced = false, ses = null;
function save() { st.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} push(); }

/* Sync to the player's Claude account when the page runs as an artifact. */
let dbDoc = null, writing = false, again = false;
async function push() {
  if (!dbDoc) return;
  if (writing) { again = true; return; }
  writing = true;
  try { await dbDoc.set(JSON.parse(JSON.stringify(st))); } catch (e) {}
  writing = false;
  if (again) { again = false; push(); }
}
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const user = await claude.use('user'); const db = await claude.use('db');
    if (!user || !db) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/' + S.id);
    const snap = await doc.get();
    dbDoc = doc;
    const r = snap.exists ? snap.data() : null;
    if (r && r.v === 1 && (r.updated || 0) > (st.updated || 0)) {
      st = Object.assign(fresh(), JSON.parse(JSON.stringify(r)));
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    } else if (st.updated && !(snap.metadata && snap.metadata.fromCache)) push();
    synced = true; if (view === 'home') renderHome();
  } catch (e) {}
})();

const lv = id => st.levels[id] || (st.levels[id] = { stars: 0, passed: false, tries: 0 });
const unlocked = i => i === 0 || !!(st.levels[S.levels[i - 1].id] || {}).passed;
const streakNow = () => (st.last === today() || st.last === addDays(today(), -1)) ? st.streak : 0;
function markDay() { const t = today(); if (st.last === t) return; st.streak = st.last === addDays(t, -1) ? st.streak + 1 : 1; st.last = t; }
const dueList = () => Object.keys(st.srs).filter(id => L(id) && st.srs[id].due <= today()).sort((a, b) => st.srs[a].due < st.srs[b].due ? -1 : 1);
const nextDue = () => Object.values(st.srs).map(s => s.due).sort()[0];
const portfolio = () => S.levels.filter(l => (st.levels[l.id] || {}).passed).reduce((a, l) => a + (l.price || 0), 0);

/* ---------- sound + juice ---------- */
let ac;
function tone(kind) {
  if (st.sound) try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime;
    const notes = kind === 'win' ? [523, 659, 784, 1047] : kind ? [523, 659, 784] : [233, 196];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * (kind === 'win' ? 0.11 : 0.08);
      o.type = kind ? 'triangle' : 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind ? 0.18 : 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.27);
    });
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(kind ? 18 : [40, 50, 40]); } catch (e) {}
}
function coinFly(n, el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const f = document.createElement('div'); f.className = 'coinfly'; f.textContent = (n > 0 ? '+' : '') + n;
  f.style.left = (r.left + r.width / 2 - 14) + 'px'; f.style.top = (r.top + 18) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 950);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#e0115f', '#f5b301', '#15803d', '#1d4ed8', '#ffffff', '#ea580c'];
  const box = document.createElement('div'); box.className = 'confetti';
  box.innerHTML = range(46).map(() => `<i style="left:${Math.random() * 100}%;background:${pick(cols)};animation-delay:${(Math.random() * 0.5).toFixed(2)}s;animation-duration:${(1.4 + Math.random()).toFixed(2)}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
}

/* ---------- art ---------- */
const coin = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#f5b301" stroke="#b07d00"/><text x="8" y="11.5" text-anchor="middle" font-size="9" font-weight="800" fill="#7a5600">$</text></svg>';
const flame = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c1 3 5 4.5 5 9a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 .5 1.5 1 2 2 2.5C7 5 7 3 8 1z" fill="#ff7a1a"/></svg>';
function shop(l, locked) {
  const c = locked ? '#9aa5c0' : l.color;
  let aw = '';
  for (let i = 0; i < 8; i++) { const f = i % 2 ? '#fff' : c, x = 18 + i * 15.5; aw += `<rect x="${x}" y="34" width="15.5" height="14" fill="${f}"/><circle cx="${x + 7.75}" cy="48" r="7.75" fill="${f}"/>`; }
  return `<svg class="shop" viewBox="0 0 160 120" role="img" aria-label="${esc(l.biz)}">
<rect x="4" y="108" width="152" height="10" rx="3" fill="#9aa5c0" opacity=".35"/>
<rect x="18" y="30" width="124" height="80" rx="4" fill="#f6efe4" stroke="#0b1f4b" stroke-width="3"/>
<rect x="28" y="10" width="104" height="22" rx="5" fill="#0b1f4b"/>
<text x="80" y="26" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="800" font-size="12.5" letter-spacing="1.5" fill="#fff">${esc(l.sign)}</text>
${aw}<rect x="18" y="34" width="124" height="22" fill="none" stroke="#0b1f4b" stroke-width="2"/>
<rect x="28" y="62" width="58" height="38" rx="3" fill="#bfe0f5" stroke="#0b1f4b" stroke-width="2.5"/><path d="M57 62v38M28 81h58" stroke="#0b1f4b" stroke-width="2"/>
<rect x="96" y="60" width="34" height="50" rx="3" fill="${c}" stroke="#0b1f4b" stroke-width="2.5"/><circle cx="123" cy="86" r="2.5" fill="#f5b301"/>
${locked ? '<g transform="translate(64 66)"><rect x="4" y="12" width="24" height="20" rx="4" fill="#0b1f4b"/><path d="M9 12V8a7 7 0 0 1 14 0v4" fill="none" stroke="#0b1f4b" stroke-width="4"/></g>' : ''}
</svg>`;
}
function peak(l, locked) {
  const c = locked ? '#9aa5c0' : l.color, sky = locked ? '#dfe4ee' : '#cfe6ff';
  return `<svg class="shop" viewBox="0 0 160 120" role="img" aria-label="${esc(l.biz)}">
<rect x="4" y="4" width="152" height="112" rx="10" fill="${sky}"/><circle cx="128" cy="26" r="10" fill="${locked ? '#c3cad8' : '#ffd166'}"/>
<path d="M4 108 L46 52 L66 74 L98 26 L156 108 Z" fill="${locked ? '#8f9ab3' : '#4b5d8a'}"/>
<path d="M98 26 L86 44 L93 41 L98 48 L104 41 L111 45 Z" fill="#fff"/><path d="M46 52 L38 63 L46 60 L53 64 Z" fill="#fff"/>
<path d="M24 108 Q52 96 60 86 T84 66 T96 34" fill="none" stroke="#f6efe4" stroke-width="2.5" stroke-dasharray="4 4"/>
<path d="M98 26 V6" stroke="#0b1f4b" stroke-width="2.5"/><path d="M98 6 L118 11 L98 17 Z" fill="${c}"/>
<rect x="4" y="100" width="152" height="16" rx="0" fill="${locked ? '#a9b3c7' : '#6aa86b'}"/>
<g transform="translate(12 78)"><rect x="0" y="0" width="56" height="16" rx="3" fill="#0b1f4b"/><path d="M26 16v12" stroke="#0b1f4b" stroke-width="3"/>
<text x="28" y="11.5" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="800" font-size="8.5" letter-spacing=".6" fill="#fff">${esc(l.sign)}</text></g>
${locked ? '<g transform="translate(64 60)"><rect x="4" y="12" width="24" height="20" rx="4" fill="#0b1f4b"/><path d="M9 12V8a7 7 0 0 1 14 0v4" fill="none" stroke="#0b1f4b" stroke-width="4"/></g>' : ''}
</svg>`;
}
/* The seller: mood is 'talk', 'caught' (you got it right) or 'smug' (you missed it). */
let avN = 0;
function seller(l, mood) {
  const s = l.seller || { hair: '#333', skin: '#e8b896' }, id = 'avc' + (avN++);
  const brows = mood === 'happy' ? '<path d="M24 22q3-2.5 6-.5M34 21.5q3-2 6 .5" stroke="#222" stroke-width="1.5" fill="none"/>'
    : mood === 'hmm' ? '<path d="M24 24.5h6M34 21.5q3-2 6 0" stroke="#222" stroke-width="1.6" fill="none"/>'
    : mood === 'caught' ? '<path d="M24 23q3-3 6-1M34 22q3-2 6 1" stroke="#222" stroke-width="1.6" fill="none"/>'
    : mood === 'smug' ? '<path d="M24 24l6-1.5M34 22.5l6 1.5" stroke="#222" stroke-width="1.6" fill="none"/>'
    : '<path d="M24 24q3-1.5 6 0M34 24q3-1.5 6 0" stroke="#222" stroke-width="1.4" fill="none"/>';
  const eyes = mood === 'happy' ? '<path d="M25 30q2-2.6 4 0M35 30q2-2.6 4 0" stroke="#222" stroke-width="1.9" fill="none"/>'
    : mood === 'smug' ? '<path d="M25 29q2-1.6 4 0M35 29q2-1.6 4 0" stroke="#222" stroke-width="1.8" fill="none"/>'
    : `<circle cx="27" cy="29" r="${mood === 'caught' ? 2.1 : 1.7}" fill="#222"/><circle cx="37" cy="29" r="${mood === 'caught' ? 2.1 : 1.7}" fill="#222"/>`;
  const mouth = mood === 'happy' ? '<path d="M25.5 34q6.5 7 13 0z" stroke="#7a2e2e" stroke-width="1.6" fill="#fff"/>'
    : mood === 'hmm' ? '<path d="M28 36.5q4-1.2 8 .4" stroke="#7a2e2e" stroke-width="1.8" fill="none"/>'
    : mood === 'caught' ? '<path d="M27 37q2.5-2 5 0t5 0" stroke="#7a2e2e" stroke-width="1.8" fill="none"/>'
    : mood === 'smug' ? '<path d="M26 34q6 6 12 0" stroke="#7a2e2e" stroke-width="1.8" fill="#fff"/>'
    : '<path d="M28 35q4 3 8 0" stroke="#7a2e2e" stroke-width="1.8" fill="none"/>';
  return `<svg class="av ${mood}" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="32" cy="32" r="31"/></clipPath></defs>
<circle cx="32" cy="32" r="31" fill="${l.color}" opacity=".18"/><g clip-path="url(#${id})">
${s.long ? `<path d="M17 28q0-17 15-17t15 17v20q-6 3-15 3t-15-3z" fill="${s.hair}"/>` : ''}<path d="M10 66q0-20 22-20t22 20z" fill="${l.color}"/><path d="M27 44h10v5l-5 3-5-3z" fill="${s.skin}"/>
<ellipse cx="32" cy="29" rx="13" ry="14" fill="${s.skin}"/>
<path d="M18.5 28q-1-16 13.5-16t13.5 16q-3-9-13.5-9t-13.5 9z" fill="${s.hair}"/>
${brows}${eyes}${mouth}${mood === 'happy' ? '<path d="M20 34q2 1 3 0M41 34q2 1 3 0" stroke="#e57a8a" stroke-width="2" fill="none" opacity=".7"/>' : ''}${mood === 'caught' ? '<path d="M47 18q3 5 0 7q-3-2 0-7z" fill="#6cc3ff"/>' : ''}</g></svg>`;
}
const LINES = S.lines || {
  talk: ['Take a look at my numbers.', 'Everything’s in order. Trust me.', 'Go on, check the books.', 'Best business in town.'],
  caught: ['Okay… you know your stuff.', 'Hm. Sharp eye.', 'Fine, you caught that.', 'You’ve done this before.'],
  smug: ['Heh. Most buyers miss that.', 'Great, let’s sign today!', 'Ka-ching. For me.', 'Don’t worry about it.']
};
function sellerRow(l, mood, line) {
  return `<div class="seller"><div class="avw ${mood}">${seller(l, mood)}</div><div class="bubble"><b>${esc((l.seller || {}).name || W.who)}</b>${esc(line)}</div></div>`;
}
const starStr = n => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';

/* ---------- waterfall picture ---------- */
/* rows: [label, value, style]; 'sub'/'tot' = level bars, 'plus' adds, anything else subtracts. */
function waterfall(rows, opts) {
  opts = opts || {};
  const vf = opts.fmt || kfmt;
  let run = 0, max = 1;
  const bars = rows.map(r => {
    const v = +r[1] || 0, sty = r[2] || '';
    let a, b, kind;
    if (sty === 'sub' || sty === 'tot') { a = 0; b = v; run = v; kind = 'lvl'; }
    else if (sty === 'plus') { a = run; b = run + v; run = b; kind = 'plus'; }
    else { a = run - v; b = run; run = a; kind = 'cost'; }
    max = Math.max(max, a, b);
    return { a: Math.min(a, b), b: Math.max(a, b), kind, v, label: r[0], sty };
  });
  return `<div class="wf${opts.still ? ' still' : ''}">${bars.map((x, i) => {
    const mark = opts.mark ? opts.mark(i) : '';
    const inner = `<span class="wl">${esc(x.label)}<em>${x.kind === 'cost' ? '−' : x.kind === 'plus' ? '+' : ''}${NW(esc(vf(x.v)))}</em></span><span class="wt"><i class="k-${x.kind}" style="left:${(x.a / max * 100).toFixed(2)}%;width:${Math.max(0.8, (x.b - x.a) / max * 100).toFixed(2)}%;animation-delay:${i * 90}ms"></i></span>`;
    return opts.tap ? `<button class="wr ${x.sty}${mark}" data-act="tap" data-i="${i}" ${ses && ses.done ? 'disabled' : ''}>${inner}</button>` : `<div class="wr ${x.sty}${mark}">${inner}</div>`;
  }).join('')}</div>`;
}

/* ---------- chrome ---------- */
/* Numbers become tappable for the built-in calculator (calc.js) when it is on the page. */
const NW = h => window.GFCalc ? window.GFCalc.wrap(h) : h;
function frame(title, body, back) {
  app.innerHTML = `<header class="top">${back || EMB ? `<button class="back" data-act="home" aria-label="${EMB ? 'Back to town' : esc(W.back)}">‹</button>` : ''}<h1>${esc(title)}</h1>
<span class="pill" title="Daily streak">${flame}${streakNow()}</span><span class="pill" title="Coins">${coin}<span id="coins">${st.coins}</span></span></header><main>${body}</main>`;
  if (window.GFCalc) { window.GFCalc.show(view === 'play'); if (view !== 'play') window.GFCalc.setTarget(null); }
}

/* ---------- home ---------- */
function renderHome() {
  view = 'home';
  const due = dueList();
  const nextIdx = S.levels.findIndex(l => !(st.levels[l.id] || {}).passed);
  let cta;
  if (due.length) cta = `<button class="cta" data-act="review">Daily review · ${Math.min(3, Math.max(2, due.length))} quick puzzles</button>`;
  else if (nextIdx >= 0) cta = `<button class="cta" data-act="lesson" data-id="${S.levels[nextIdx].id}">${st.updated ? esc(W.next) : 'Start'}: ${esc(S.levels[nextIdx].biz)}</button>`;
  else cta = `<button class="cta" data-act="practice">${esc(W.practice)}</button>`;
  const deals = S.levels.map((l, i) => {
    const s = st.levels[l.id] || {}, open = unlocked(i), next = i === nextIdx;
    return `<button class="lvl${open ? '' : ' lock'}${next ? ' next' : ''}" data-act="${open ? 'lesson' : 'locked'}" data-id="${l.id}">
${art(l, !open)}<span class="t"><b>${i + 1}. ${esc(l.name)}</b><span>${esc(l.biz)}${s.passed && l.price ? ' · ' + esc(W.price(l.price)) : ''}</span></span>
${s.passed ? `<span class="stars" aria-label="${s.stars} of 3 stars">${starStr(s.stars)}</span>` : next ? '<span class="tag">Up next</span>' : ''}</button>`;
  }).join('');
  const nd = nextDue();
  frame(S.title, `<section class="hero"><p>${esc(S.story)}</p>
<div class="stats"><div class="stat"><b>${esc(W.price(portfolio()))}</b><span>${esc(W.stat1)}</span></div><div class="stat"><b>${S.levels.filter(l => (st.levels[l.id] || {}).passed).length}/${S.levels.length}</b><span>${esc(W.closed)}</span></div><div class="stat"><b>${streakNow()}</b><span>Day streak</span></div></div>
${cta}${!due.length && nd ? `<p style="margin:10px 0 0;font-size:14px">Next review: ${esc(niceDate(nd))}</p>` : ''}</section>
<div class="sec">${esc(W.list)}</div>${deals}
<div class="foot">Progress saves on this phone${synced ? ' and to your Claude account' : ''}.<br>
<button data-act="sound">Sound: ${st.sound ? 'on' : 'off'}</button> · <button data-act="reset">Reset progress</button></div>`);
  window.scrollTo(0, 0);
}

/* ---------- explain it more (deep.js) ---------- */
/* A level can carry deep: [sections] with a longer explanation. Without it, the reader shows the lesson
   plus worked examples taken from the level's own puzzles (never the puzzle on screen). */
const deepBtn = (id, label) => window.GFDeep ? window.GFDeep.button(`data-act="deep" data-id="${id}"`, label) : '';
function openDeep(id) {
  const l = L(id); if (!l || !window.GFDeep) return;
  const cur = view === 'play' && ses && ses.list[ses.i] ? ses.list[ses.i].p : null;
  let sections = l.deep;
  if (!sections) {
    const ex = l.puzzles.concat(l.more || []).filter(p => !p.gen && p.why && p !== cur && p.type !== 'haggle' && p.type !== 'quest' && !PZ(p.type)).slice(0, 4);
    sections = [{ h: 'The idea', p: l.concept.body }].concat(ex.length ? [{ h: 'Worked examples', li: ex.map(p => `**${p.prompt}** ${p.why}`) }] : []);
  }
  window.GFDeep.open({
    kicker: `${S.title} · ${l.name}`, title: l.concept.title, sections,
    ask: { game: S.title + (S.subtitle ? ' (' + S.subtitle + ')' : ''), concept: l.concept.title, summary: l.concept.body.join(' '), question: cur && !ses.done ? cur.prompt : '' }
  });
}

/* ---------- lesson ---------- */
function renderLesson(id) {
  view = 'lesson';
  const l = L(id), i = S.levels.indexOf(l);
  frame(l.name, `<div class="card lesson pop">${art(l)}${sellerRow(l, 'talk', l.intro || W.intro((l.seller || {}).name || 'the owner', l.biz))}
<div class="biz">Level ${i + 1} · ${esc(l.biz)}</div><h2>${esc(l.concept.title)}</h2>
${l.concept.body.map(p => `<p>${esc(p)}</p>`).join('')}
${deepBtn(l.id, l.deep ? 'Explain it more' : 'More examples')}
<p style="color:var(--mute);font-size:14px">${l.puzzles.length} puzzles. Get ${need(l.puzzles.length)} right without a hint ${esc(W.passGoal)}.</p></div>
<button class="cta" data-act="play" data-id="${id}">${esc(W.start)}</button>`, true);
  window.scrollTo(0, 0);
}

/* ---------- play ---------- */
/* Variety: a level draws its puzzles from l.puzzles plus l.more (extra puzzles), least recently seen first,
   so replays and reviews rotate instead of repeating. A puzzle may be { gen: R => puzzle } to get fresh
   numbers every time, and a sort or order puzzle with take: n shows n items picked from a bigger bank. */
const hashS = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
const R = { rnd: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick, shuffle, money, kfmt, range };
const big = p => !!(p.keep || ['quest', 'haggle'].includes(p.type) || PZ(p.type));
const poolOf = l => l.puzzles.map((p, i) => ({ p, i, x: 0 })).concat((l.more || []).map((p, i) => ({ p, i: 100 + i, x: 1 })))
  .map(o => Object.assign(o, { k: l.id + ':' + (o.p.key || (o.p.gen ? 'g' + o.i : hashS((o.p.type || '') + o.p.prompt))) }));
const seenAt = k => (st.seen || {})[k] || 0;
const freshest = a => shuffle(a).sort((u, v) => seenAt(u.k) - seenAt(v.k) || u.x - v.x);
function real(p) {
  if (p.gen) p = Object.assign({ hint: '', why: '' }, p.gen(R));
  if (p.take && p.items && p.items.length > p.take) {
    if (p.type === 'sort') {
      const by = p.buckets.map((b, j) => shuffle(p.items.filter(it => it[1] === j)));
      let got = by.map(a => a[0]).filter(Boolean); const rest = shuffle(by.flatMap(a => a.slice(1)));
      got = got.concat(rest.slice(0, Math.max(0, p.take - got.length)));
      p = Object.assign({}, p, { items: shuffle(got) });
    } else if (p.type === 'order') {
      const keep = shuffle(range(p.items.length)).slice(0, p.take).sort((a, b) => a - b);
      p = Object.assign({}, p, { items: keep.map(j => p.items[j]) });
    }
  }
  return p;
}
function drawLevel(l) {
  const pool = poolOf(l), slots = pool.filter(o => !o.x), want = slots.filter(o => !big(o.p)).length;
  const first = !pool.some(o => seenAt(o.k));   // first play: the level as written, in order
  const picks = first ? slots.filter(o => !big(o.p))
    : shuffle(freshest(pool.filter(o => !big(o.p))).slice(0, want + 2)).slice(0, want);
  return slots.map(o => big(o.p) ? o : picks.shift()).map(o => ({ lid: l.id, p: real(o.p), k: o.k }));
}
function startLevel(id) {
  const l = L(id);
  ses = { kind: 'level', id, list: drawLevel(l), i: 0, res: [], mood: null };
  lv(id).tries++;
  setup(); renderPlay(true);
}
function startReview(practice) {
  const ids = practice ? shuffle(S.levels.filter(l => (st.levels[l.id] || {}).passed).map(l => l.id)) : dueList();
  if (!ids.length) return renderHome();
  const n = Math.min(3, Math.max(2, ids.length)), used = {}, list = [];
  for (let k = 0; k < n; k++) {
    const id = ids[k % ids.length], pool = freshest(poolOf(L(id)).filter(o => !used[o.k] && !big(o.p)));
    if (!pool.length) continue;
    const o = pool[0]; used[o.k] = 1; list.push({ lid: id, p: real(o.p), k: o.k });
  }
  ses = { kind: practice ? 'practice' : 'review', list, i: 0, res: [] };
  setup(); renderPlay(true);
}
function setup() {
  const { p, k } = ses.list[ses.i];
  if (k) { st.seen = st.seen || {}; st.tick = (st.tick || 0) + 1; st.seen[k] = st.tick; }
  ses.ans = p.type === 'sort' ? {} : p.type === 'number' ? '' : p.type === 'order' ? [] : null;
  ses.hint = false; ses.done = false; ses.extra = ''; ses.moved = false; ses.cx = null; ses.plugLine = null;
  ses.line = pick(LINES.talk);
  ses.order = p.type === 'choice' ? shuffle(range(p.options.length)) : (p.type === 'sort' || p.type === 'order') ? shuffle(range(p.items.length)) : null;
  if (p.type === 'slider') { ses.vals = {}; p.inputs.forEach(x => ses.vals[x.k] = x.start); }
  if (p.type === 'quest') { ses.q = { k: 0, pts: p.start || 0, log: [] }; ses.q.order = shuffle(range(p.steps[0].options.length)); ses.line = p.open || ses.line; }
  if (p.type === 'haggle') { ses.h = { ask: p.ask, offer: p.start, left: 3, log: [] }; ses.line = `I’ve had interest. ${money(p.ask)} and it’s yours.`; }
}
let curUnit = null;
function fmtVal(v) { return v === '?' ? '<span class="q">?</span>' : NW(esc(typeof v === 'number' ? (curUnit ? (curUnit.pre || '') + v.toLocaleString('en-US') + curUnit.unit : kfmt(v)) : v)); }
function table(t, tap, isTable) {
  const n = t.cols.length - (isTable ? 1 : 0);
  const head = isTable ? t.cols : [''].concat(t.cols);
  const rows = t.rows.map((r, i) => {
    const vals = isTable ? r.slice(1) : r[1], cls = isTable ? '' : (r[2] === 'plus' ? 'in' : r[2] || '');
    const inner = `<span>${esc(r[0])}</span>${vals.map(v => `<span>${fmtVal(v)}</span>`).join('')}`;
    return tap ? `<button class="r ${cls}${tapMark(i)}" data-act="tap" data-i="${i}" ${ses.done ? 'disabled' : ''}>${inner}</button>` : `<div class="r ${cls}">${inner}</div>`;
  }).join('');
  const hd = head.some(h => h) ? `<div class="h">${head.map(h => `<span>${esc(h)}</span>`).join('')}</div>` : '';
  return `<div class="pnl${tap ? ' tap' : ''}${hd ? '' : ' nohead'}" style="--n:${n}">${hd}${rows}</div>`;
}
function tapMark(i) {
  const p = ses.list[ses.i].p;
  if (ses.done) return i === p.answer ? ' good' : i === ses.ans ? ' wrong' : '';
  return i === ses.ans ? ' pick' : '';
}
function statement(t, tap) {
  curUnit = t.unit !== undefined ? t : null;
  if (!t.chart) return table(t, tap) + `<div class="unit">${esc(t.note || S.unitNote || '')}</div>`;
  const last = t.cols.length - 1;
  const seg = `<div class="seg" role="group" aria-label="View"><button data-act="pic" data-v="0" aria-pressed="${!st.pic}">Numbers</button><button data-act="pic" data-v="1" aria-pressed="${st.pic}">Picture${t.cols.length > 1 ? ' · ' + esc(t.cols[last]) : ''}</button></div>`;
  const fmt = t.unit !== undefined ? (v => (t.pre || '') + (Math.round(v * 100) / 100).toLocaleString('en-US') + t.unit) : null;
  const body = st.pic ? waterfall(t.rows.map(r => [r[0], r[1][last], r[2]]), { tap, mark: tap ? tapMark : null, still: ses.still, fmt }) : table(t, tap);
  return seg + body + `<div class="unit">${esc(t.note || S.unitNote || '')}</div>`;
}
function calc(p) {
  const out = Object.assign({}, ses.vals);
  p.rows.forEach(r => { try { out[r[0]] = Function(...Object.keys(out), 'return (' + r[2] + ')')(...Object.values(out)); } catch (e) { out[r[0]] = 0; } });
  return out;
}
function cell(v, f) { return f === '%' ? v.toFixed(1) + '%' : f === 'n' ? String(Math.round(v * 100) / 100) : kfmt(v); }
function liveHTML(p) {
  const o = calc(p), tk = p.target.k;
  const hit = o[tk] >= p.target.min && o[tk] <= p.target.max;
  const rows = p.rows.map(r => `<div class="r ${r[3] || ''}${r[0] === tk ? ' goal' : ''}"><span>${esc(r[1])}</span><span>${NW(esc(cell(o[r[0]], r[4])))}</span></div>`).join('');
  const pic = p.chart ? waterfall(p.rows.filter(r => r[4] === 'k').map(r => [r[1], o[r[0]], r[3]]), { still: true }) : '';
  return `${pic}<div class="pnl" style="--n:1">${rows}</div>`;
}
function inputVal(x) { const v = ses.vals[x.k]; return (x.pre || '') + (x.step < 1 ? v.toFixed(2) : v.toLocaleString('en-US')) + (x.suf || ''); }
function haggleHTML(p) {
  const h = ses.h, mult = (h.offer / p.sde).toFixed(2);
  const log = h.log.map(e => `<li><span>${esc(e[0])}</span><b>${esc(e[1])}</b></li>`).join('');
  return `<div class="facts"><div><span>Verified SDE</span><b>${kfmt(p.sde)}</b></div><div><span>Seller asks</span><b>${money(h.ask)}</b></div><div><span>Offers left</span><b>${h.left}</b></div></div>
${log ? `<ol class="log">${log}</ol>` : ''}
${ses.done ? '' : `<div class="offer"><span>Your offer</span><b id="offv">${money(h.offer)}</b><em id="offm">${mult}× SDE</em></div>
<input type="range" class="rng" id="offer" min="${p.min}" max="${p.max}" step="${p.step}" value="${h.offer}" aria-label="Your offer">
<div class="row"><button class="cta alt hint" data-act="accept">Accept ${money(h.ask)}</button><button class="cta" data-act="offer">Make offer</button></div>`}`;
}
function questHTML(p) {
  const q = ses.q, pct = Math.max(0, Math.min(100, q.pts / p.target * 100));
  const log = q.log.map(e => `<li><span>${esc(e[0])}</span><b>${e[1] >= 0 ? '+' : ''}${e[1]}</b></li>`).join('');
  const step = p.steps[q.k];
  return `<div class="quest"><div class="qbar"><span>${esc(p.meter || 'Progress')}</span><b>${q.pts} / ${p.target}</b><i><s style="width:${pct.toFixed(1)}%"></s><u style="left:100%"></u></i></div>
${log ? `<ol class="log">${log}</ol>` : ''}
${ses.done ? '' : `<div class="qev pop"><span>${esc(step.when || 'Step ' + (q.k + 1))} of ${p.steps.length}</span><p>${esc(step.event)}</p></div>
${q.order.map(i => `<button class="opt" data-act="qopt" data-i="${i}">${esc(step.options[i].t)}</button>`).join('')}`}</div>`;
}
function interaction(p) {
  const pz = PZ(p.type);
  if (pz) return ses.done ? (pz.summary ? pz.summary(p, ses.cx) : '') : '<div class="cx"></div>';
  if (p.type === 'quest') return questHTML(p);
  if (p.type === 'tap') return '';
  if (p.type === 'choice') return ses.order.map(i => {
    let m = ''; if (ses.done) m = i === p.answer ? ' good' : i === ses.ans ? ' wrong' : ''; else if (i === ses.ans) m = ' pick';
    return `<button class="opt${m}" data-act="opt" data-i="${i}" ${ses.done ? 'disabled' : ''}>${esc(p.options[i])}</button>`;
  }).join('');
  if (p.type === 'sort') return ses.order.map(i => {
    const [t, right] = p.items[i], pk = ses.ans[i];
    const m = ses.done ? (pk === right ? ' good' : ' wrong') : pk !== undefined ? ' set' : '';
    return `<div class="item${m}"><p>${esc(t)}</p><div class="bk">${p.buckets.map((b, j) => `<button class="${pk === j ? 'pick' : ''}" data-act="bucket" data-i="${i}" data-j="${j}" ${ses.done ? 'disabled' : ''} aria-pressed="${pk === j}">${esc(b)}</button>`).join('')}</div>${ses.done && pk !== right ? `<div class="fix">Belongs in: ${esc(p.buckets[right])}</div>` : ''}</div>`;
  }).join('');
  if (p.type === 'order') {
    const placed = ses.ans.map((i, k) => `<button class="stair${ses.done ? (i === k ? ' good' : ' wrong') : ''}" style="--k:${k}" data-act="unplace" data-k="${k}" ${ses.done ? 'disabled' : ''}><span>${k + 1}</span>${esc(p.items[i])}${ses.done && i !== k ? `<em>should be: ${esc(p.items[k])}</em>` : ''}</button>`).join('');
    const pool = ses.order.filter(i => !ses.ans.includes(i)).map(i => `<button class="chip" data-act="place" data-i="${i}">${esc(p.items[i])}</button>`).join('');
    return `<div class="stairs">${placed || '<p class="empty">Tap a line below to start at the top.</p>'}</div>${ses.done ? '' : `<div class="chips">${pool}</div>`}`;
  }
  if (p.type === 'slider') return p.inputs.map(x => `<label class="sl"><span>${esc(x.label)}</span><b id="v-${x.k}">${esc(inputVal(x))}</b>
<input type="range" class="rng" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${ses.vals[x.k]}" ${ses.done ? 'disabled' : ''}></label>`).join('') + `<div id="live">${liveHTML(p)}</div>`;
  if (p.type === 'haggle') return haggleHTML(p);
  if (p.type === 'number') {
    const pre = p.unit === '$K' || p.unit === '$' ? '$' : '', suf = p.unit === '$K' ? 'K' : p.unit === '%' ? '%' : '';
    return `<div class="entry" aria-live="polite"><span class="u">${pre}</span><span class="v">${esc(ses.ans)}</span><span class="u">${suf}</span></div>
${ses.done ? '' : `<div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(k => `<button data-act="key" data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>`}`;
  }
  return '';
}
function ready() {
  const p = ses.list[ses.i].p;
  if (p.type === 'sort') return Object.keys(ses.ans).length === p.items.length;
  if (p.type === 'order') return ses.ans.length === p.items.length;
  if (p.type === 'number') return ses.ans !== '' && ses.ans !== '.';
  if (p.type === 'slider') return ses.moved;
  if (p.type === 'haggle' || p.type === 'quest' || PZ(p.type)) return false;
  return ses.ans !== null;
}
function renderPlay(top) {
  view = 'play';
  const { lid, p } = ses.list[ses.i], l = L(lid);
  const dots = ses.list.map((_, k) => `<i class="${k < ses.res.length ? (ses.res[k] ? 'ok' : 'bad') : k === ses.i ? 'cur' : ''}"></i>`).join('');
  const kicker = ses.kind === 'level' ? `Puzzle ${ses.i + 1} of ${ses.list.length} · ${esc(l.biz)}` : `${ses.kind === 'review' ? 'Review' : 'Practice'} · ${esc(l.name)}`;
  const mood = ses.done ? (ses.ok ? MOOD.ok : MOOD.bad) : (ses.mood || 'talk');
  const body = `<div class="dots">${dots}</div>${sellerRow(l, mood, ses.line)}<div class="kicker">${kicker}</div><p class="prompt">${NW(esc(p.prompt))}</p>${window.GFDeep && !ses.done ? `<div class="deeprow">${deepBtn(lid, 'Explain: ' + l.name)}</div>` : ''}
${p.note ? `<div class="note">${NW(esc(p.note))}</div>` : ''}${p.table ? table(p.table, false, true) : ''}${p.pnl ? statement(p.pnl, p.type === 'tap') : ''}
<div id="ix">${interaction(p)}</div>
${ses.hint ? `<div class="hinttext">${NW(esc(p.hint))}</div>` : ''}
${ses.done ? '' : `<div class="row">${ses.hint && (p.type === 'haggle' || p.type === 'quest' || PZ(p.type)) ? '' : `<button class="cta alt hint" data-act="hint" ${ses.hint ? 'disabled' : ''}>Hint ${st.coins >= HINT_COST ? '−' + HINT_COST : 'free'}</button>`}${p.type === 'haggle' || p.type === 'quest' || PZ(p.type) ? '' : `<button class="cta" data-act="check" ${ready() ? '' : 'disabled'}>Check</button>`}</div>`}
<div class="spacer"></div>${ses.done ? sheet(p) : ''}`;
  const y = window.scrollY;
  frame(ses.kind === 'level' ? l.name : 'Daily review', body, true);
  if (window.GFCalc) window.GFCalc.setTarget(p.type === 'number' && !ses.done ? { unit: p.unit } : null);
  window.scrollTo(0, top ? 0 : y);
  ses.still = false;
  const pz = PZ(p.type), cx = app.querySelector('.cx');
  if (pz && cx && !ses.done) pz.mount(cx, p, plugApi(l));
}
/* What a plug-in puzzle can do: finish (ok, extra text, seller line, data for its summary), talk, beep, hide the hint button. */
function plugApi(l) {
  return {
    done(ok, extra, line, data) { if (ses.done) return; ses.extra = extra || ''; ses.cx = data; ses.plugLine = line || null; resolve(ok); },
    say(line, mood) {
      const b = app.querySelector('.seller .bubble'), w = app.querySelector('.seller .avw');
      if (b) b.innerHTML = `<b>${esc((l.seller || {}).name || W.who)}</b>${esc(line)}`;
      if (w && mood) { w.className = 'avw ' + mood; w.innerHTML = seller(l, mood); }
    },
    tone: ok => tone(ok), esc, ok: MOOD.ok, bad: MOOD.bad,
    hideHint() { const h = app.querySelector('.row .hint'); if (h) h.remove(); },
    hinted: () => ses.hint
  };
}
function sheet(p) {
  const ok = ses.ok, last = ses.i === ses.list.length - 1;
  return `<div class="sheet ${ok ? 'ok' : 'bad'}" role="status"><h3>${ok ? (ses.hint ? 'Right, with a hint' : 'Correct!') : 'Not quite'}</h3><p>${ses.extra ? esc(ses.extra) + ' ' : ''}${esc(p.why)}</p>
${!ok && window.GFDeep ? deepBtn(ses.list[ses.i].lid, 'Explain this idea more') : ''}<button class="cta" data-act="next">${last ? 'See the result' : 'Continue'}</button></div>`;
}
function check() {
  const p = ses.list[ses.i].p;
  let ok;
  if (p.type === 'tap' || p.type === 'choice') ok = ses.ans === p.answer;
  else if (p.type === 'number') ok = Math.abs(parseFloat(ses.ans) - p.answer) <= (p.tol || 0);
  else if (p.type === 'order') ok = ses.ans.every((i, k) => i === k);
  else if (p.type === 'slider') { const v = calc(p)[p.target.k]; ok = v >= p.target.min && v <= p.target.max; if (!ok) ses.extra = `You stopped at ${cell(v, (p.rows.find(r => r[0] === p.target.k) || [])[4])}.`; }
  else ok = p.items.every((it, i) => ses.ans[i] === it[1]);
  resolve(ok);
}
function resolve(ok) {
  ses.done = true; ses.ok = ok; ses.still = true;
  const counted = ok && !ses.hint;
  ses.res[ses.i] = counted;
  if (ses.plugLine) { ses.line = ses.plugLine; ses.plugLine = null; }
  else if (!['haggle', 'quest'].includes(ses.list[ses.i].p.type)) ses.line = pick(ok ? LINES.caught : LINES.smug);
  const gain = ok ? (ses.hint ? 5 : 10) : 0;
  st.coins += gain;
  tone(ok);
  if (ses.kind === 'review') {
    const s = st.srs[ses.list[ses.i].lid];
    if (s) { s.box = counted ? Math.min(s.box + 1, GAPS.length - 1) : 0; s.due = addDays(today(), GAPS[s.box]); }
  }
  save();
  renderPlay();
  if (!ok) { const ix = document.getElementById('ix'); ix && ix.classList.add('shake'); }
  if (gain) coinFly(gain, document.getElementById('coins'));
}
function haggle(act) {
  const p = ses.list[ses.i].p, h = ses.h, who = (L(ses.list[ses.i].lid).seller || {}).name || 'Seller';
  let deal = null;
  if (act === 'accept') deal = h.ask;
  else {
    const o = h.offer; h.left--;
    h.log.push(['You offered', money(o)]);
    if (o >= h.ask) deal = h.ask;
    else if (o >= p.reserve) deal = o;
    else if (o < p.insult) { h.log.push([who, 'walked out']); ses.line = 'That’s an insult. We’re done here.'; ses.extra = `${money(o)} is a lowball, and ${who} walked.`; return resolve(false); }
    else if (!h.left) { h.log.push([who, 'walked out']); ses.line = 'We’re too far apart. I’ll find another buyer.'; ses.extra = 'Three offers and no deal.'; return resolve(false); }
    else {
      h.ask = Math.max(p.reserve, Math.round((h.ask + o) / 2 / 25) * 25);
      h.log.push([who + ' countered', money(h.ask)]);
      ses.line = pick(['Too low. I could do ', 'Come on. Meet me at ', 'I built this place. ']) + money(h.ask) + '.';
      ses.still = true; return renderPlay();
    }
  }
  const ok = deal <= p.fairHi;
  ses.line = ok ? `Deal at ${money(deal)}. You drive a hard bargain.` : `Deal at ${money(deal)}! Pleasure doing business.`;
  ses.extra = `You bought at ${money(deal)}, ${(deal / p.sde).toFixed(2)}× SDE${ok ? ', inside the fair range.' : ', above the fair range of 2.5–3×.'}`;
  resolve(ok);
}
function quest(i) {
  const p = ses.list[ses.i].p, q = ses.q, st0 = p.steps[q.k], o = st0.options[i];
  q.pts += o.pts; q.log.push([st0.when ? st0.when + ': ' + o.t : o.t, o.pts]);
  ses.line = o.reply || ses.line; ses.mood = o.pts >= (p.good || 15) ? MOOD.ok : o.pts < 0 ? MOOD.bad : 'talk';
  tone(o.pts >= (p.good || 15) ? true : o.pts < 0 ? false : true);
  q.k++;
  if (q.k < p.steps.length) { q.order = shuffle(range(p.steps[q.k].options.length)); ses.still = true; return renderPlay(); }
  const ok = q.pts >= p.target;
  ses.extra = `You finished at ${q.pts} of ${p.target}.`;
  ses.line = ok ? (p.winLine || ses.line) : (p.loseLine || ses.line);
  resolve(ok);
}
function next() {
  if (ses.i < ses.list.length - 1) { ses.i++; ses.mood = null; setup(); renderPlay(true); return; }
  finish();
}
function finish() {
  view = 'result';
  const right = ses.res.filter(Boolean).length, n = ses.list.length;
  markDay();
  if (ses.kind !== 'level') {
    save();
    const nd = nextDue();
    frame('Review done', `<div class="card result pop"><h2>${right} of ${n} right</h2>
<p>${right === n ? 'Sharp. Those concepts move further out in your review schedule.' : 'Missed ones come back tomorrow so they stick.'}</p>
${nd ? `<p style="color:var(--mute)">Next review: ${esc(niceDate(nd))}</p>` : ''}</div>
<button class="cta" data-act="home">${EMB ? 'Back to town' : esc(W.back)}</button>`, true);
    window.scrollTo(0, 0);
    if (right === n) tone('win');
    return;
  }
  const l = L(ses.id), s = lv(ses.id), ned = need(n), pass = right >= ned, stars = right >= n ? 3 : pass ? 2 : 0;
  const first = pass && !s.passed;
  let bonus = 0;
  if (pass) {
    if (first) { bonus = 25 + 10 * stars; st.srs[l.id] = st.srs[l.id] || { box: 0, due: addDays(today(), GAPS[0]) }; }
    s.passed = true; s.stars = Math.max(s.stars, stars); st.coins += bonus;
  }
  save();
  const idx = S.levels.indexOf(l), nl = S.levels[idx + 1];
  const body = pass
    ? `<div class="card result pop"><div class="sold">${art(l)}<span class="stamp">${esc(W.stamp)}</span></div><div class="big" aria-label="${stars} of 3 stars">${starStr(stars)}</div>
<h2>${esc(l.capstone ? W.capWin : W.win)}</h2>${sellerRow(l, MOOD.ok, l.winLine || pick(W.winLines))}<p>${esc(W.joins(l.biz, first && l.price ? W.price(l.price) : ''))} ${right} of ${n} right without hints.</p>
${l.capstone ? `<p>${W.capText}</p>` : ''}${bonus ? `<p style="color:var(--mute)">+${bonus} coin bonus</p>` : ''}</div>
${window.GF_REWARD ? `<button class="cta reward" data-act="reward" data-id="${l.id}" data-stars="${stars}">💥 ${esc(window.GF_REWARD.label)}</button>` : ''}${nl ? `<button class="cta${window.GF_REWARD ? ' alt' : ''}" data-act="lesson" data-id="${nl.id}">${esc(W.nextBtn)}: ${esc(nl.biz)}</button>` : ''}<button class="cta alt" data-act="home">${EMB ? 'Back to town' : esc(W.back)}</button>`
    : `<div class="card result pop">${art(l)}${sellerRow(l, MOOD.bad, W.failLine)}<h2>${esc(W.failHead)}</h2><p>You got ${right} of ${n} right without hints. You need ${ned} ${esc(W.failNeed)}. You now know the traps; try again.</p></div>
<button class="cta" data-act="play" data-id="${l.id}">${esc(W.retry)}</button><button class="cta alt" data-act="lesson" data-id="${l.id}">Reread the lesson</button>${window.GFDeep ? `<div style="text-align:center;margin-top:10px">${deepBtn(l.id, 'Explain it more')}</div>` : ''}`;
  frame(pass ? W.win : W.failTitle, body, true);
  window.scrollTo(0, 0);
  if (pass) { tone('win'); confetti(); }
}

/* ---------- modal ---------- */
function confirmReset() {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card"><h2 style="font-size:22px">Reset all progress?</h2><p>Your levels, coins, streak and review schedule will be erased.</p>
<div class="row"><button class="cta alt" data-act="close">Keep it</button><button class="cta" data-act="doreset">Reset</button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (!a && e.target !== m) return;
    if (a && a.dataset.act === 'doreset') { st = fresh(); save(); }
    m.remove(); renderHome();
  });
}

/* ---------- events ---------- */
app.addEventListener('input', e => {
  const t = e.target; if (!ses || view !== 'play' || ses.done) return;
  const p = ses.list[ses.i].p;
  if (p.type === 'slider' && t.dataset.k) {
    const x = p.inputs.find(i => i.k === t.dataset.k);
    ses.vals[x.k] = +(+t.value).toFixed(4); ses.moved = true;
    document.getElementById('v-' + x.k).textContent = inputVal(x);
    document.getElementById('live').innerHTML = liveHTML(p);
    const c = app.querySelector('[data-act=check]'); if (c) c.disabled = false;
  }
  if (p.type === 'haggle' && t.id === 'offer') {
    ses.h.offer = +t.value;
    document.getElementById('offv').textContent = money(ses.h.offer);
    document.getElementById('offm').textContent = (ses.h.offer / p.sde).toFixed(2) + '× SDE';
  }
});
addEventListener('gf-calc-use', e => {
  if (view !== 'play' || !ses || ses.done) return;
  const p = ses.list[ses.i].p; if (p.type !== 'number') return;
  ses.ans = String(e.detail).slice(0, 9); ses.still = true; renderPlay();
});
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'home') { if (EMB) { view = 'town'; return EMB.exit(); } return renderHome(); }
  if (a === 'lesson') return renderLesson(id);
  if (a === 'play') return startLevel(id);
  if (a === 'review') return startReview(false);
  if (a === 'practice') return startReview(true);
  if (a === 'locked') { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
  if (a === 'sound') { st.sound = !st.sound; save(); return renderHome(); }
  if (a === 'reset') return confirmReset();
  if (a === 'deep') return openDeep(id);
  if (a === 'reward' && window.GF_REWARD) {
    /* a reward mini-game (e.g. cannon.js) after a passed level; once per result screen */
    const l = L(id); b.disabled = true;
    window.GF_REWARD.open(l, S.levels.indexOf(l), +b.dataset.stars || 2, coins => {
      b.remove();
      if (coins > 0) { st.coins += coins; save(); const c = document.getElementById('coins'); if (c) { c.textContent = st.coins; coinFly(coins, c); } }
      tone(true);
    });
    return;
  }
  if (!ses || view !== 'play') return;
  if (a === 'next') return next();
  if (a === 'pic') { st.pic = b.dataset.v === '1'; save(); ses.still = false; return renderPlay(); }
  if (ses.done) return;
  if (a === 'tap' || a === 'opt') ses.ans = +b.dataset.i;
  else if (a === 'bucket') ses.ans[+b.dataset.i] = +b.dataset.j;
  else if (a === 'place') ses.ans.push(+b.dataset.i);
  else if (a === 'unplace') ses.ans.splice(+b.dataset.k, 1);
  else if (a === 'offer' || a === 'accept') return haggle(a);
  else if (a === 'qopt') return quest(+b.dataset.i);
  else if (a === 'key') {
    const k = b.dataset.k;
    if (k === '⌫') ses.ans = ses.ans.slice(0, -1);
    else if (ses.ans.length < 7 && !(k === '.' && ses.ans.includes('.'))) ses.ans += k;
  } else if (a === 'hint') {
    if (ses.hint) return;
    const paid = st.coins >= HINT_COST;
    ses.hint = true; if (paid) { st.coins -= HINT_COST; save(); }
    ses.still = true; renderPlay();
    if (paid) coinFly(-HINT_COST, document.getElementById('coins'));
    return;
  } else if (a === 'check') { if (ready()) check(); return; }
  ses.still = true; renderPlay();
});

window.GF = {
  lesson: id => renderLesson(id),
  desk: () => renderHome(),
  passed: id => !!(st.levels[id] || {}).passed,
  stars: id => (st.levels[id] || {}).stars || 0,
  unlocked: i => unlocked(i),
  coins: () => st.coins,
  addCoins: n => { st.coins += n; save(); },
  portfolio: () => portfolio(),
  money,
  tone
};
if (!EMB) renderHome();
}
