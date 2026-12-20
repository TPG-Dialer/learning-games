/* Monster Rooftop: a 3D reward round played after a level is passed.
   A giant monster stomps through the city toward your rooftop, flattening buildings on the way.
   Tap or hold on it to shoot; glowing weak spots take triple damage. Shoot down whatever it throws at you.
   Four guns: Blaster (hold), Scatter (spread), Rockets (limited, big splash), Freeze ray (hold, slows it).
   One monster per level: Spikeback, Pincer Prime, Gloop, Frostmaw, Krakenoid, Titan Mk II, Magmaw, Hydra King.
   Needs three.js (r128, window.THREE). API: GFMonster.open({ idx, stars, done(coins) }).
   Registers itself as window.GF_REWARD; if another reward (the cannon) is already registered, the reward
   button opens a small picker so the player chooses which round to play. */
(function () {
'use strict';
const T = window.THREE;
if (!T) return;

const PI = Math.PI, GY = -30, ROOF_Z = -33, START_Z = -112;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rr = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const MONSTERS = [
  { name: 'Spikeback', icon: '🦎', kind: 'lizard', hp: 1800, speed: 1.9, every: 5.2, shot: 'boulder', volley: 1, color: '#4c9a3f', says: 'a spiny lizard the size of a skyscraper' },
  { name: 'Pincer Prime', icon: '🦀', kind: 'crab', hp: 2100, speed: 2.0, every: 4.8, shot: 'water', volley: 1, color: '#d8452f', says: 'a giant crab with eyes on stalks' },
  { name: 'Gloop', icon: '🟢', kind: 'slime', hp: 2400, speed: 2.1, every: 4.4, shot: 'goo', volley: 1, color: '#46c95a', says: 'a hopping slime with a glowing core' },
  { name: 'Frostmaw', icon: '🦍', kind: 'yeti', hp: 2700, speed: 2.15, every: 4.2, shot: 'ice', volley: 1, color: '#7cc7ff', says: 'a giant yeti hurling ice' },
  { name: 'Krakenoid', icon: '🐙', kind: 'octo', hp: 3000, speed: 2.2, every: 4.3, shot: 'ink', volley: 2, color: '#c0479a', says: 'a walking octopus that throws ink bombs' },
  { name: 'Titan Mk II', icon: '🤖', kind: 'mech', hp: 3300, speed: 2.3, every: 4.1, shot: 'missile', volley: 2, color: '#8794a8', says: 'a rogue battle robot with missile pods' },
  { name: 'Magmaw', icon: '🌋', kind: 'golem', hp: 3700, speed: 2.35, every: 3.5, shot: 'fire', volley: 1, color: '#ff6a1a', says: 'a lava golem lobbing fireballs' },
  { name: 'Hydra King', icon: '🐉', kind: 'hydra', hp: 4200, speed: 2.4, every: 4.4, shot: 'fire', volley: 3, color: '#7a2c8c', says: 'a three-headed dragon. The final boss' }
];
const GUNS = [
  { id: 'blaster', name: 'Blaster', icon: '⚡', rate: 0.13, dmg: 10, color: 0x5ff3ff },
  { id: 'scatter', name: 'Scatter', icon: '💥', rate: 0.55, dmg: 8, pellets: 7, color: 0xffb340 },
  { id: 'rocket', name: 'Rockets', icon: '🚀', rate: 0.8, dmg: 240, color: 0xff6a3a, tap: true },
  { id: 'freeze', name: 'Freeze', icon: '❄️', dps: 42, color: 0xa8e8ff, beam: true }
];

const STYLE = `
.mz{position:fixed;inset:0;z-index:9999;background:#8fb6ff;overflow:hidden;font-family:"Red Hat Text",system-ui,sans-serif;color:#0f172a;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.mz canvas{display:block;width:100%;height:100%;touch-action:none}
.mz-top{position:absolute;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top)) 12px 14px;background:linear-gradient(rgba(25,10,50,.55),rgba(25,10,50,0));display:flex;gap:10px;align-items:center;pointer-events:none}
.mz-boss{flex:1;display:flex;align-items:center;gap:8px;min-width:0}
.mz-ic{width:46px;height:46px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:26px;background:#fff;border:3px solid var(--mc,#7a2c8c);box-shadow:0 3px 8px rgba(0,0,0,.3)}
.mz-bw{flex:1;min-width:0}
.mz-bw b{display:block;color:#fff;font:800 15px "Red Hat Display",sans-serif;text-shadow:0 2px 4px rgba(0,0,0,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mz-hp{height:14px;border-radius:9px;background:rgba(20,10,40,.55);border:2px solid rgba(255,255,255,.85);overflow:hidden;margin-top:3px}
.mz-hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff2f92,#ff7ac0);transition:width .15s}
.mz-sub{display:flex;justify-content:space-between;color:#fff;font:700 12px "Red Hat Display",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.7);margin-top:3px}
.mz-hearts{letter-spacing:2px;color:#ff4d6d}
.mz-hearts .gone{color:rgba(255,255,255,.35)}
.mz-x{pointer-events:auto;width:42px;height:42px;flex:none;border-radius:50%;background:rgba(255,255,255,.92);color:#2a1040;font:800 18px sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.2);border:0}
.mz-bot{position:absolute;left:0;right:0;bottom:0;padding:0 10px calc(12px + env(safe-area-inset-bottom));pointer-events:none}
.mz-help{text-align:center;color:#fff;font:700 14px "Red Hat Display",sans-serif;text-shadow:0 2px 5px rgba(0,0,0,.6);margin-bottom:10px;transition:opacity .3s}
.mz-guns{display:flex;gap:7px;pointer-events:auto}
.mz-guns button{flex:1;min-height:62px;border:0;border-radius:14px;background:rgba(25,12,50,.72);color:#fff;font:700 12px "Red Hat Display",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 3px 0 rgba(0,0,0,.35);border:2px solid transparent;padding:4px 2px;touch-action:manipulation}
.mz-guns button span{font-size:20px;line-height:1.1}
.mz-guns button small{font-size:11px;opacity:.85;min-height:13px;display:block;width:80%}
.mz-guns button small i{display:block;height:6px;margin-top:3px;border-radius:4px;background:#a8e8ff}
.mz-guns button.on{background:rgba(255,255,255,.95);color:#2a1040;border-color:#ff2f92}
.mz-guns button:disabled{opacity:.4}
.mz-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,370px);max-height:86vh;overflow:auto;background:#fff;border-radius:22px;padding:20px 18px 18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.45);animation:mzpop .35s ease-out}
.mz-card h2{font:800 26px/1.1 "Red Hat Display",sans-serif;margin:4px 0 8px;color:#2a1040}
.mz-card p{margin:6px 0;font-size:15px;line-height:1.45;color:#334155}
.mz-card .big{font:800 44px "Red Hat Display",sans-serif;color:#ff2f92;margin:2px 0}
.mz-card .kick{font:800 12px "Red Hat Display",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff2f92}
.mz-card .face{font-size:54px;line-height:1.1}
.mz-card ul{list-style:none;padding:0;margin:10px 0;text-align:left;font-size:14px;color:#334155}
.mz-card li{margin:5px 0;display:flex;gap:8px;align-items:center}
.mz-card li span{font-size:20px;width:26px;text-align:center}
.mz-card button{display:block;width:100%;min-height:52px;margin-top:12px;border:0;border-radius:14px;background:#ff2f92;color:#fff;font:700 17px "Red Hat Display",sans-serif;box-shadow:0 4px 0 #a3125a}
.mz-card button.alt{background:#eef2f8;color:#2a1040;box-shadow:0 4px 0 #cdd5e3}
.mz-flash{position:absolute;inset:0;background:radial-gradient(circle,rgba(255,0,40,0) 40%,rgba(255,0,40,.75));opacity:0;pointer-events:none;transition:opacity .35s}
.mz-nums{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.mz-num{position:absolute;transform:translate(-50%,-50%);font:800 20px "Red Hat Display",sans-serif;color:#ffd84a;-webkit-text-stroke:1.5px #6a1b3a;text-shadow:0 2px 0 #6a1b3a;animation:mznum .8s ease-out forwards;white-space:nowrap}
.mz-num.crit{font-size:28px;color:#ff4fa8;-webkit-text-stroke:2px #fff;text-shadow:0 3px 0 #7a0a3d}
.mz-num.info{font-size:17px;color:#fff;-webkit-text-stroke:0;text-shadow:0 2px 4px rgba(0,0,0,.7)}
.mz-warn{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:800 30px "Red Hat Display",sans-serif;color:#fff;text-shadow:0 3px 0 #b0003a,0 0 18px #ff2f60;pointer-events:none;animation:mzwarn .7s ease-out forwards}
@keyframes mznum{0%{opacity:0;margin-top:6px;scale:.6}15%{opacity:1;scale:1.15}30%{scale:1}100%{opacity:0;margin-top:-46px}}
@keyframes mzwarn{0%{opacity:0;scale:.5}20%{opacity:1;scale:1.15}70%{opacity:1;scale:1}100%{opacity:0;scale:1.1}}
@keyframes mzpop{from{transform:translate(-50%,-44%) scale(.9);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
.cta.reward{background:linear-gradient(180deg,#ffb020,#f07a00);box-shadow:0 4px 0 #a24f00;color:#fff}
.mzp{position:fixed;inset:0;z-index:9998;background:rgba(10,8,30,.6);display:grid;place-items:center;font-family:"Red Hat Text",system-ui,sans-serif}
.mzp-c{width:min(90vw,360px);background:#fff;border-radius:22px;padding:20px 16px 16px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.45);animation:mzpop2 .3s ease-out}
.mzp-c h2{font:800 24px "Red Hat Display",sans-serif;margin:2px 0 12px;color:#2a1040}
.mzp-c .kick{font:800 12px "Red Hat Display",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#f07a00}
.mzp-c button{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;margin-top:10px;border:0;border-radius:16px;padding:10px 14px;text-align:left;color:#fff;font:800 18px "Red Hat Display",sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.mzp-c button small{display:block;font:600 13px "Red Hat Text",sans-serif;opacity:.92}
.mzp-c button span{font-size:30px}
.mzp-c .b0{background:linear-gradient(180deg,#ffb020,#f07a00)}
.mzp-c .b1{background:linear-gradient(180deg,#ff4fa8,#b0127a)}
.mzp-c .cancel{background:#eef2f8;color:#2a1040;min-height:46px;justify-content:center;font-size:15px}
@keyframes mzpop2{from{transform:scale(.9);opacity:0}to{transform:scale(1);opacity:1}}
`;
function addStyle() {
  if (document.getElementById('mz-style')) return;
  const s = document.createElement('style'); s.id = 'mz-style'; s.textContent = STYLE; document.head.appendChild(s);
}

/* ---------- sound (synthesized, no files) ---------- */
let ac = null, noiseBuf = null;
function audio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  } catch (e) { return null; }
}
function noise(dur, type, f0, f1, vol, q, delay) {
  const a = audio(); if (!a || vol < 0.004) return;
  const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf; f.type = type; f.Q.value = q || 0.7;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function osc(type, f0, f1, dur, vol, delay) {
  const a = audio(); if (!a || vol < 0.004) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  pew() { osc('square', 1300, 260, 0.09, 0.05); },
  scatter() { noise(0.22, 'bandpass', 2600, 400, 0.4, 0.9); osc('sine', 160, 60, 0.15, 0.3); },
  launch() { noise(0.6, 'bandpass', 500, 2400, 0.25, 1.2); osc('sawtooth', 120, 60, 0.3, 0.06); },
  boom(v) { v = v || 1; noise(1.1, 'lowpass', 900, 60, 0.9 * v); osc('sine', 95, 28, 0.7, 0.9 * v); noise(0.3, 'bandpass', 2400, 600, 0.3 * v, 1.2); },
  hit(crit) { osc('sine', 260, 110, 0.07, 0.16); if (crit) osc('triangle', 1500, 1900, 0.09, 0.08); },
  freeze() { noise(0.13, 'highpass', 6000, 3500, 0.05, 0.8); osc('sine', 1800 + Math.random() * 400, 1200, 0.1, 0.02); },
  stomp(v) { osc('sine', 62, 28, 0.35, 0.6 * v); noise(0.3, 'lowpass', 300, 60, 0.35 * v); },
  roar(big) {
    const a = audio(); if (!a) return;
    const t = a.currentTime, d = big ? 2.0 : 1.3, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(210, t + d * 0.3); o.frequency.exponentialRampToValueAtTime(60, t + d);
    l.frequency.value = 23; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(f); f.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + d + 0.05); l.stop(t + d + 0.05);
    noise(d, 'bandpass', 700, 200, 0.3, 0.8);
  },
  crash() { noise(1.0, 'lowpass', 1100, 90, 0.35); noise(0.5, 'bandpass', 1800, 500, 0.15, 1.5, 0.1); },
  hurt() { noise(0.5, 'lowpass', 1400, 100, 0.7); osc('sine', 110, 40, 0.4, 0.7); },
  block() { noise(0.28, 'bandpass', 1600, 300, 0.35, 1); osc('triangle', 900, 1400, 0.1, 0.07); },
  whoosh() { noise(0.7, 'bandpass', 300, 1500, 0.14, 1.5); },
  click() { osc('triangle', 700, 900, 0.05, 0.08); },
  tada() { [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, f, 0.35, 0.15, i * 0.11)); },
  sad() { [392, 330, 262].forEach((f, i) => osc('triangle', f, f * 0.98, 0.4, 0.12, i * 0.18)); }
};

/* ---------- textures ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
function makeTextures() {
  const tx = {};
  tx.sky = canvasTex(8, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2d6fe0'); g.addColorStop(0.42, '#7fb2ff'); g.addColorStop(0.62, '#c9b6ff'); g.addColorStop(0.75, '#f6b2d9'); g.addColorStop(1, '#f6b2d9');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  tx.puff = canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  });
  tx.puff.encoding = T.LinearEncoding;
  tx.cloud = canvasTex(256, 128, (x) => {
    for (let i = 0; i < 16; i++) {
      const cx = 40 + Math.random() * 176, cy = 64 + Math.random() * 30 - 10, r = 22 + Math.random() * 28;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    }
  });
  tx.cloud.encoding = T.LinearEncoding;
  const win = rows => canvasTex(64, 128, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    const cols = 4, ch = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = Math.random() < 0.38;
      x.fillStyle = lit ? (Math.random() < 0.5 ? '#fff2b8' : '#ffe08a') : '#5a5f86';
      x.fillRect(c * cw + cw * 0.2, r * ch + ch * 0.22, cw * 0.6, ch * 0.55);
    }
  });
  tx.win = [win(4), win(8), win(14)];
  tx.roof = canvasTex(64, 64, (x, w, h) => {
    x.fillStyle = '#8b8fa8'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.12)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    x.strokeStyle = 'rgba(40,40,60,.35)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 16); x.lineTo(w, i * 16); x.stroke(); x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.stroke(); }
  });
  tx.roof.wrapS = tx.roof.wrapT = T.RepeatWrapping; tx.roof.repeat.set(6, 4);
  return tx;
}

/* ---------- geometry helpers ---------- */
function unitGeos() {
  return {
    box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 14, 10), lo: new T.SphereGeometry(1, 8, 6),
    cyl: new T.CylinderGeometry(1, 1, 1, 10), taper: new T.CylinderGeometry(0.7, 1, 1, 10), cone: new T.ConeGeometry(1, 1, 8),
    dode: new T.DodecahedronGeometry(1, 0), ico: new T.IcosahedronGeometry(1, 0), torus: new T.TorusGeometry(1, 0.22, 6, 14)
  };
}
const UP = new T.Vector3(0, 1, 0);
function phong(color, o) { const m = new T.MeshPhongMaterial(Object.assign({ color, flatShading: true, shininess: 12 }, o || {})); m.userData.baseEm = m.emissive.clone(); return m; }

/* ---------- monster builders. Every monster faces +z (toward the player), feet at y = 0. ---------- */
function buildMonster(def, U) {
  const M = { g: new T.Group(), legs: [], arms: [], feet: [], tail: [], weak: [], hit: [], mats: [], head: null, jaw: null, mouth: new T.Object3D(), def, extra: null, chest: 20, radius: 7 };
  const mat = (c, o) => { const m = phong(c, o); M.mats.push(m); return m; };
  const part = (p, geo, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); p.add(o); return o; };
  const bone = (p, m, a, b, r, geo) => {
    const A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length();
    const o = new T.Mesh(geo || U.taper, m); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(r, L, r); p.add(o); return o;
  };
  const weak = (p, x, y, z, r, color, geo, s) => {
    const o = new T.Mesh(geo || U.sph, new T.MeshBasicMaterial({ color })); o.position.set(x, y, z);
    if (s) o.scale.set(s[0], s[1], s[2]); else o.scale.setScalar(r);
    o.userData.weak = true; o.userData.base = o.scale.clone(); p.add(o); M.weak.push(o); return o;
  };
  const leg = (m, x, hip, r, footM) => {
    const p = new T.Group(); p.position.set(x, hip, 0); M.g.add(p);
    part(p, U.sph, m, 0, -hip * 0.2, 0, r * 1.35, hip * 0.33, r * 1.35);
    part(p, U.taper, m, 0, -hip * 0.62, 0, r, hip * 0.62, r);
    const f = part(p, U.box, footM || m, 0, -hip + r * 0.4, r * 0.7, r * 2.3, r * 0.8, r * 3.2);
    M.legs.push(p); M.feet.push(f); return p;
  };
  const arm = (m, x, y, len, r, fist) => {
    const p = new T.Group(); p.position.set(x, y, 0); M.g.add(p);
    part(p, U.sph, m, 0, 0, 0, r * 1.5);
    part(p, U.taper, m, 0, -len / 2, 0, r, len, r);
    p.userData.hand = part(p, fist || U.sph, m, 0, -len, 0, r * 1.6, r * 1.4, r * 1.6);
    M.arms.push(p); return p;
  };
  const tail = (m, y0, z0, n, r0, spikeM) => {
    let y = y0, z = z0, r = r0;
    for (let i = 0; i < n; i++) {
      const g = new T.Group(); g.position.set(0, y, z); M.g.add(g);
      part(g, U.sph, m, 0, 0, 0, r, r * 0.9, r * 1.4);
      if (spikeM) { const c = part(g, U.cone, spikeM, 0, r * 0.9, 0, r * 0.35, r * 1.1, r * 0.35); c.rotation.x = -0.5; }
      M.tail.push(g); z -= r * 2.1; y = Math.max(r * 0.6, y - r * 0.55); r *= 0.8;
    }
  };
  const k = def.kind, g = M.g;

  if (k === 'lizard' || k === 'hydra') {
    const S = mat(k === 'lizard' ? '#4c9a3f' : '#6a2c7c'), B = mat(k === 'lizard' ? '#d8d27a' : '#e3b04b'), SP = mat(k === 'lizard' ? '#8a3fc0' : '#ffb340'), W = mat('#f4f1e6');
    leg(S, -4.3, 12, 2.1); leg(S, 4.3, 12, 2.1);
    part(g, U.sph, S, 0, 13, -0.5, 6, 4.5, 5.2);
    part(g, U.sph, S, 0, 20, 0.5, 6.4, 8.6, 5.3);
    part(g, U.sph, B, 0, 19.5, 3.3, 4.6, 6.8, 2.6);
    for (let i = 0; i < 7; i++) { const c = part(g, U.cone, SP, 0, 14.5 + i * 2.5, -4.4 + Math.sin(i / 6 * PI) * -0.8, 1.1, 2.4 + Math.sin(i / 6 * PI) * 2.2, 1.1); c.rotation.x = -0.45; }
    tail(S, 11, -5, 6, 3.4, SP);
    const ar = [arm(S, -5.6, 23.5, 6, 1.05), arm(S, 5.6, 23.5, 6, 1.05)];
    ar.forEach(a => { a.userData.rest = -0.7; const h = a.userData.hand; for (let i = -1; i <= 1; i++) { const c = part(h, U.cone, W, i * 0.45, -0.9, 0.4, 0.18, 0.7, 0.18); c.rotation.x = PI; } });
    const head = (x, y, z, s, crown) => {
      const h = new T.Group(); h.position.set(x, y, z); h.scale.setScalar(s); g.add(h);
      part(h, U.box, S, 0, 0, 1.5, 5.6, 4.2, 6.4);
      part(h, U.box, S, 0, -0.6, 5, 4.2, 2.6, 3.6);
      const brow = part(h, U.box, S, 0, 2.2, 2.8, 5.8, 1.0, 2.4); brow.rotation.x = 0.25;
      const jaw = new T.Group(); jaw.position.set(0, -1.9, 1); h.add(jaw);
      part(jaw, U.box, B, 0, -0.5, 2.6, 4, 1.2, 5.6);
      for (let i = 0; i < 4; i++) { const t = part(jaw, U.cone, W, -1.3 + i * 0.86, 0.35, 5, 0.3, 0.8, 0.3); }
      for (let i = 0; i < 4; i++) { const t = part(h, U.cone, W, -1.3 + i * 0.86, -2.1, 6.2, 0.3, 0.8, 0.3); t.rotation.x = PI; }
      weak(h, -2.1, 1.2, 4.2, 0.9, '#ffe14d'); weak(h, 2.1, 1.2, 4.2, 0.9, '#ffe14d');
      for (let i = 0; i < 3; i++) { const c = part(h, U.cone, SP, 0, 2.8 - i * 0.2, -0.5 - i * 1.7, 0.7, 1.8, 0.7); c.rotation.x = -0.6; }
      if (crown) {
        const G = mat('#ffd24a', { shininess: 60 }); const tr = part(h, U.torus, G, 0, 2.9, 1.4, 2.4, 2.4, 2.4); tr.rotation.x = PI / 2;
        for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; part(h, U.cone, G, Math.cos(a) * 2.3, 3.8, 1.4 + Math.sin(a) * 2.3, 0.45, 1.6, 0.45); }
      }
      return { h, jaw };
    };
    if (k === 'lizard') {
      const H = head(0, 28.8, 2.4, 1); M.head = H.h; M.jaw = H.jaw;
      weak(g, 0, 24.6, 4.6, 1.4, '#ff8a2b');
    } else {
      M.heads = [];
      [[-7.5, 31, 4, 0.85, 0], [0, 35, 4.5, 1, 1], [7.5, 31, 4, 0.85, 0]].forEach((p, i) => {
        const H = head(p[0], p[1], p[2], p[3], p[4]);
        const base = new T.Vector3((i - 1) * 3.2, 24, 1.5);
        const segs = []; for (let s = 0; s < 4; s++) segs.push(part(g, U.sph, S, 0, 0, 0, 1.9 - s * 0.12));
        M.heads.push({ h: H.h, jaw: H.jaw, home: H.h.position.clone(), base, segs, ph: i * 2.1 });
      });
      M.head = M.heads[1].h; M.jaw = M.heads[1].jaw;
      const wingGeo = new T.BufferGeometry();
      wingGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 15, 10, -4, 13, -8, -3, 0, 0, 0, 13, -8, -3, 6, -10, -1], 3));
      wingGeo.computeVertexNormals();
      const WM = mat('#3f1a52', { side: T.DoubleSide });
      M.wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * 4, 25, -3); w.scale.x = s; g.add(w); const m = new T.Mesh(wingGeo, WM); w.add(m); return w; });
      weak(g, 0, 20, 5.4, 1.5, '#ff8a2b');
    }
    M.chest = 22; M.radius = 7;
  } else if (k === 'yeti') {
    const F = mat('#e9eef6'), FC = mat('#5b8bd6'), H = mat('#d7c9a6'), IC = mat('#9fe3ff', { shininess: 80 });
    leg(F, -4.2, 10, 2.5); leg(F, 4.2, 10, 2.5);
    part(g, U.sph, F, 0, 20, 0, 8.2, 9.6, 6.6);
    part(g, U.sph, mat('#cfd9e6'), 0, 19, 3.6, 5.5, 6.5, 3.4);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; for (let j = 0; j < 3; j++) { const c = part(g, U.cone, IC, s * (5.5 + j * 1.4), 27.2 - j * 0.8, -1 - j * 0.6, 0.9, 3.2 - j * 0.6, 0.9); c.rotation.z = -s * 0.5; } }
    const h = new T.Group(); h.position.set(0, 30.6, 1.6); g.add(h); M.head = h;
    part(h, U.sph, F, 0, 0, 0, 4.4, 4.2, 4.2);
    part(h, U.sph, FC, 0, -0.5, 2.9, 3.3, 2.9, 1.9);
    [-1, 1].forEach(s => { const c = part(h, U.cone, H, s * 3.4, 3.2, 0, 0.9, 3.4, 0.9); c.rotation.z = -s * 0.9; });
    const jaw = new T.Group(); jaw.position.set(0, -2, 2.2); h.add(jaw); M.jaw = jaw;
    part(jaw, U.box, FC, 0, -0.4, 1.2, 3.2, 1.2, 2.4);
    for (let i = 0; i < 2; i++) { const t = part(jaw, U.cone, mat('#ffffff'), i ? 1 : -1, 0.6, 2.2, 0.35, 1.1, 0.35); }
    weak(h, -1.3, 0.5, 4.4, 0.75, '#7cf6ff'); weak(h, 1.3, 0.5, 4.4, 0.75, '#7cf6ff');
    weak(g, 0, 23.5, 6.6, 1.6, '#7cf6ff', U.ico);
    [-1, 1].forEach(s => { const a = arm(F, s * 9, 26, 15, 2.3); a.userData.rest = -0.15; a.rotation.z = s * 0.12; });
    M.chest = 22; M.radius = 8;
  } else if (k === 'mech') {
    const ME = mat('#8794a8', { shininess: 70 }), DK = mat('#3a4457', { shininess: 40 }), AC = mat('#ffb400', { shininess: 40 });
    [-1, 1].forEach(s => {
      const p = new T.Group(); p.position.set(s * 4.5, 13, 0); g.add(p);
      part(p, U.box, ME, 0, -3.3, 0, 3.2, 7, 3.6); part(p, U.sph, DK, 0, -6.8, 0.4, 1.8);
      part(p, U.box, DK, 0, -9.6, 0, 2.6, 6, 3); part(p, U.box, AC, 0, -8.5, 1.6, 2.2, 2, 0.4);
      M.feet.push(part(p, U.box, ME, 0, -12.2, 0.9, 4.2, 1.6, 6.4)); M.legs.push(p);
    });
    part(g, U.box, DK, 0, 13.8, 0, 7, 3.2, 5);
    part(g, U.box, ME, 0, 19.5, 0, 11.5, 8.6, 7.2);
    part(g, U.box, AC, 0, 22.4, 3.7, 9, 1.2, 0.4);
    part(g, U.cyl, DK, 0, 19.2, 3.6, 2.5, 0.6, 2.5).rotation.x = PI / 2;
    weak(g, 0, 19.2, 4.0, 1.8, '#38f3ff');
    const h = new T.Group(); h.position.set(0, 25.6, 0.5); g.add(h); M.head = h;
    part(h, U.box, ME, 0, 0, 0, 5.2, 3.6, 4.6);
    weak(h, 0, 0.3, 2.35, 1, '#ff3355', U.box, [4.2, 0.85, 0.4]);
    part(h, U.cyl, DK, 1.8, 3, -0.5, 0.15, 3, 0.15); part(h, U.sph, mat('#ff3355'), 1.8, 4.6, -0.5, 0.4);
    const jaw = new T.Group(); jaw.position.set(0, -1.4, 1.6); h.add(jaw); M.jaw = jaw; part(jaw, U.box, DK, 0, -0.3, 0.6, 3.4, 0.8, 1.2);
    M.pods = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * 7.8, 24, 0); g.add(p);
      part(p, U.box, DK, 0, 0, 0, 3.8, 3.8, 5.2);
      for (let i = 0; i < 4; i++) part(p, U.cyl, AC, (i % 2 - 0.5) * 1.6, (i < 2 ? 0.8 : -0.8), 2.7, 0.55, 0.4, 0.55).rotation.x = PI / 2;
      return p;
    });
    [-1, 1].forEach(s => { const a = arm(ME, s * 7.3, 21.5, 9, 1.4, U.box); a.userData.rest = -0.3; });
    M.chest = 20; M.radius = 7;
  } else if (k === 'golem') {
    const R = mat('#4a3a35', { emissive: '#2a0700' }), LV = new T.MeshBasicMaterial({ color: '#ff7a1a' });
    leg(R, -4.6, 11, 2.7, R); leg(R, 4.6, 11, 2.7, R);
    part(g, U.dode, R, 0, 20, 0, 8.4, 9.2, 6.8);
    [[-7, 26.5, 0, 3.8], [7, 26.5, 0, 3.8], [-3, 27, -2, 3], [4, 15, 3, 2.4], [-5, 17, 2.5, 2]].forEach(q => part(g, U.dode, R, q[0], q[1], q[2], q[3]).rotation.set(q[0], q[1], 0));
    for (let i = 0; i < 9; i++) { const a = rr(-1.2, 1.2), y = rr(13, 27); const c = part(g, U.box, LV, Math.sin(a) * 7.6, y, Math.cos(a) * 5.6, 0.35, rr(1.5, 3.5), 0.35); c.rotation.set(rr(-0.4, 0.4), a, rr(-0.6, 0.6)); }
    weak(g, 0, 21, 6.0, 2.1, '#ffd23a', U.ico);
    const h = new T.Group(); h.position.set(0, 29.8, 1.2); g.add(h); M.head = h;
    part(h, U.dode, R, 0, 0, 0, 3.6);
    weak(h, -1.3, 0.4, 3.0, 0.7, '#ff9a1a'); weak(h, 1.3, 0.4, 3.0, 0.7, '#ff9a1a');
    const jaw = new T.Group(); jaw.position.set(0, -2, 1); h.add(jaw); M.jaw = jaw; part(jaw, U.box, R, 0, -0.3, 1.6, 3.2, 1.2, 2.4);
    [-1, 1].forEach(s => { const a = arm(R, s * 9.2, 24.5, 11, 2.5, U.dode); a.userData.rest = -0.2; });
    M.chest = 21; M.radius = 8;
  } else if (k === 'crab') {
    const SH = mat('#d8452f'), UN = mat('#f2a17a'), CL = mat('#b8321f'), DK = mat('#5a1a12');
    part(g, U.sph, SH, 0, 14.5, 0, 10.5, 5.6, 8.2);
    part(g, U.sph, UN, 0, 12.2, 1.5, 9, 3.4, 7);
    for (let i = 0; i < 5; i++) part(g, U.sph, mat('#e8664c'), rr(-6, 6), 18.5, rr(-5, 3), rr(1, 2));
    [-1, 1].forEach(s => {
      for (let j = 0; j < 3; j++) {
        const p = new T.Group(); p.position.set(s * 8.5, 13.5, -3.5 + j * 3.2); g.add(p);
        bone(p, SH, [0, 0, 0], [s * 6, 5, 0], 1.1); bone(p, SH, [s * 6, 5, 0], [s * 9, -13.5, 0], 0.9);
        part(p, U.sph, DK, s * 6, 5, 0, 1.2);
        M.legs.push(p); p.userData.crab = s; p.userData.j = j;
        if (j === 1) { const f = new T.Object3D(); f.position.set(s * 9, -13.5, 0); p.add(f); M.feet.push(f); }
      }
      const a = new T.Group(); a.position.set(s * 7.5, 15, 6); g.add(a);
      bone(a, SH, [0, 0, 0], [s * 3, 4.5, 4.5], 1.4);
      const c = new T.Group(); c.position.set(s * 3, 4.5, 4.5); a.add(c);
      part(c, U.sph, CL, 0, 0, 2.5, 3.2, 2.6, 4.2);
      const top = new T.Group(); top.position.set(0, 0.8, 5.5); c.add(top); part(top, U.box, CL, 0, 0.4, 2.4, 2.2, 1.2, 5).rotation.x = -0.1;
      const bot = part(c, U.box, CL, 0, -1.2, 7.6, 1.8, 1, 4.4); bot.rotation.x = 0.1;
      a.userData.claw = top; a.userData.crabArm = s; M.arms.push(a);
    });
    [-1, 1].forEach(s => { bone(g, UN, [s * 2.6, 18, 5], [s * 3.2, 25.5, 6.5], 0.6); weak(g, s * 3.2, 26.2, 6.6, 1.55, '#7dff6a'); });
    const m = new T.Group(); m.position.set(0, 14, 8); g.add(m); M.jaw = m; M.head = m;
    M.chest = 16; M.radius = 10;
  } else if (k === 'slime') {
    const SL = mat('#46c95a', { transparent: true, opacity: 0.82, shininess: 90, flatShading: false });
    M.blob = part(g, U.sph, SL, 0, 11, 0, 12, 11, 11);
    weak(g, 0, 11, -1, 3.1, '#fffb7a', U.ico);
    const h = new T.Group(); h.position.set(0, 15.5, 9.4); g.add(h); M.head = h;
    part(h, U.sph, mat('#ffffff'), 0, 0, 0, 3.3);
    M.pupil = part(h, U.sph, mat('#111122'), 0, 0, 2.6, 1.5, 1.5, 1);
    for (let i = 0; i < 6; i++) part(g, U.sph, SL, rr(-7, 7), rr(17, 21), rr(-6, 3), rr(1.5, 3));
    const jaw = new T.Group(); jaw.position.set(0, 9, 10.5); g.add(jaw); M.jaw = jaw;
    part(jaw, U.sph, mat('#16521f'), 0, 0, 0, 3.4, 1.2, 0.8);
    M.chest = 12; M.radius = 11;
  } else if (k === 'octo') {
    const SK = mat('#c0479a'), SP = mat('#e98bd0');
    part(g, U.sph, SK, 0, 25.5, -1.5, 8, 10.5, 8);
    for (let i = 0; i < 8; i++) part(g, U.sph, SP, rr(-5, 5), rr(25, 33), rr(-6, -1) + 0.0, rr(0.8, 1.6));
    part(g, U.sph, SK, 0, 15.5, 0, 7.2, 4.2, 7.2);
    [-1, 1].forEach(s => { weak(g, s * 3.5, 22.8, 5.6, 1.7, '#fff36b'); part(g, U.sph, mat('#2a0a2a'), s * 3.5, 22.8, 7.1, 0.7); const b = part(g, U.box, SK, s * 3.5, 25, 5.6, 3.4, 0.8, 1.6); b.rotation.z = s * 0.25; });
    M.tents = [];
    for (let i = 0; i < 8; i++) {
      const segs = []; for (let s = 0; s < 6; s++) segs.push(part(g, U.lo, s % 2 ? SP : SK, 0, 0, 0, 2.7 * (1 - s * 0.11)));
      M.tents.push({ a: i / 8 * PI * 2 + PI / 8, segs });
    }
    const jaw = new T.Group(); jaw.position.set(0, 18.5, 6.4); g.add(jaw); M.jaw = jaw; M.head = jaw;
    part(jaw, U.cyl, mat('#5a103f'), 0, 0, 0, 1.6, 1.5, 1.6).rotation.x = PI / 2;
    M.chest = 22; M.radius = 10;
  }
  M.jaw.add(M.mouth); M.mouth.position.set(0, 0, 4);
  M.g.traverse(o => { if (o.isMesh) M.hit.push(o); });
  return M;
}

/* ---------- the game ---------- */
function open(opts) {
  opts = opts || {};
  addStyle();
  const idx = clamp(opts.idx | 0, 0, MONSTERS.length - 1), D = MONSTERS[idx];
  const stars = clamp(opts.stars || 2, 1, 3);
  const free = !!opts.free;

  const root = document.createElement('div'); root.className = 'mz'; root.style.setProperty('--mc', D.color);
  root.innerHTML = `<canvas aria-label="3D monster battle"></canvas><div class="mz-nums"></div><div class="mz-flash"></div>
<div class="mz-top"><div class="mz-boss"><span class="mz-ic">${D.icon}</span><div class="mz-bw"><b>${esc(D.name)}</b><div class="mz-hp"><i></i></div>
<div class="mz-sub"><span class="mz-hearts"></span><span class="mz-dist"></span></div></div></div><button class="mz-x" aria-label="Finish">✕</button></div>
<div class="mz-bot"><div class="mz-help">Tap the monster to shoot. Hold to keep firing.</div><div class="mz-guns">${GUNS.map((g, i) => `<button data-g="${i}"><span>${g.icon}</span><b>${g.name}</b><small></small></button>`).join('')}</div></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const canvas = $('canvas'), help = $('.mz-help'), flash = $('.mz-flash'), nums = $('.mz-nums'), hpBar = $('.mz-hp i'), heartsEl = $('.mz-hearts'), distEl = $('.mz-dist');
  const gunBtns = [...root.querySelectorAll('.mz-guns button')];

  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { root.remove(); if (opts.done) opts.done(0); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputEncoding = T.sRGBEncoding;

  const tx = makeTextures(), U = unitGeos();
  const scene = new T.Scene();
  scene.background = tx.sky;
  scene.fog = new T.Fog(0xc4b4f0, 90, 330);
  const camera = new T.PerspectiveCamera(62, 1, 0.1, 1200);
  scene.add(new T.HemisphereLight(0xd8e6ff, 0x5a4a7a, 0.95));
  const sun = new T.DirectionalLight(0xfff0dc, 0.85); sun.position.set(40, 80, 50); scene.add(sun);
  const rim = new T.DirectionalLight(0xff9ad6, 0.35); rim.position.set(-30, 20, -80); scene.add(rim);

  /* backdrop: mountains, clouds, glow */
  const mtnMats = ['#6d5bc4', '#7f6fd6', '#5a4aae'].map(c => new T.MeshBasicMaterial({ color: c, fog: false }));
  [[-170, -430, 150, 130], [-40, -470, 210, 190], [110, -440, 170, 150], [230, -420, 140, 110], [-280, -400, 120, 100]].forEach((m, i) => {
    const o = new T.Mesh(U.cone, mtnMats[i % 3]); o.position.set(m[0], GY + m[3] / 2 - 4, m[1]); o.scale.set(m[2] / 1.6, m[3], m[2] / 2); o.rotation.y = i; scene.add(o);
  });
  const snowM = new T.MeshBasicMaterial({ color: '#e9e4ff', fog: false });
  { const o = new T.Mesh(U.cone, snowM); o.scale.set(30, 44, 24); o.position.set(-40, GY - 4 + 190 - 22, -469); scene.add(o); }
  for (let i = 0; i < 9; i++) {
    const c = new T.Sprite(new T.SpriteMaterial({ map: tx.cloud, color: 0xffffff, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
    c.position.set(rr(-260, 260), rr(40, 120), rr(-380, -300)); c.scale.set(rr(90, 160), rr(40, 60), 1); scene.add(c);
  }
  const glow = new T.Sprite(new T.SpriteMaterial({ map: tx.puff, color: 0xffd0f0, transparent: true, opacity: 0.6, fog: false, depthWrite: false, blending: T.AdditiveBlending }));
  glow.position.set(-90, 30, -360); glow.scale.set(260, 260, 1); scene.add(glow);

  /* ground and city */
  const ground = new T.Mesh(new T.PlaneGeometry(900, 700), new T.MeshLambertMaterial({ color: 0x47436a }));
  ground.rotation.x = -PI / 2; ground.position.set(0, GY, -250); scene.add(ground);
  const streetM = new T.MeshLambertMaterial({ color: 0x35324f });
  const tints = [0x8f86d8, 0x7b9ae0, 0xb08ad6, 0x6f78b8, 0x9aa7d9];
  const roofM = new T.MeshLambertMaterial({ color: 0x4b4670 });
  const wallMats = tx.win.map(t => tints.map(c => new T.MeshLambertMaterial({ color: c, map: t })));
  const blds = [];
  for (let z = -26; z > -240; z -= 11) {
    if (Math.abs(z + 70) < 5 || Math.abs(z + 150) < 5) { const s = new T.Mesh(U.box, streetM); s.position.set(0, GY + 0.05, z); s.scale.set(300, 0.1, 6); scene.add(s); continue; }
    for (let x = -88; x <= 88; x += 11) {
      if (Math.random() < 0.12) continue;
      const far = Math.abs(x) > 40;
      const near = clamp((-z - 26) / 70, 0, 1), h = far && Math.random() < 0.3 ? rr(30, 46) : rr(6, 10 + near * 17), w = rr(6.5, 9.5), d = rr(6.5, 9.5);
      const ti = h < 12 ? 0 : h < 24 ? 1 : 2, wm = wallMats[ti][(Math.random() * tints.length) | 0];
      const b = new T.Mesh(U.box, [wm, wm, roofM, roofM, wm, wm]);
      const bx = x + rr(-1, 1), bz = z + rr(-1, 1);
      b.position.set(bx, GY + h / 2, bz); b.scale.set(w, h, d); scene.add(b);
      blds.push({ m: b, x: bx, z: bz, w, d, h, alive: true, fall: 0, tilt: rr(-1, 1) });
    }
  }
  /* our rooftop */
  const roofTop = new T.Mesh(new T.BoxGeometry(26, 1, 16), [roofM, roofM, new T.MeshLambertMaterial({ map: tx.roof, color: 0xb8b4d0 }), roofM, roofM, roofM]);
  roofTop.position.set(0, -0.5, 5); scene.add(roofTop);
  const ourB = new T.Mesh(U.box, wallMats[2][3]); ourB.position.set(0, GY / 2 - 0.5, 5); ourB.scale.set(26, -GY, 16); scene.add(ourB);
  const railM = new T.MeshLambertMaterial({ color: 0x3d3760 }), ledgeM = new T.MeshLambertMaterial({ color: 0x6b6496 });
  { const l = new T.Mesh(U.box, ledgeM); l.position.set(0, 0.45, -2.6); l.scale.set(26, 0.9, 0.9); scene.add(l);
    for (let x = -12; x <= 12; x += 2) { const p = new T.Mesh(U.box, railM); p.position.set(x, 1.3, -2.6); p.scale.set(0.15, 1.0, 0.15); scene.add(p); }
    const r = new T.Mesh(U.box, railM); r.position.set(0, 1.8, -2.6); r.scale.set(26, 0.14, 0.14); scene.add(r);
    const ac1 = new T.Mesh(U.box, new T.MeshLambertMaterial({ color: 0xc9c6dc })); ac1.position.set(5.5, 0.9, 3); ac1.scale.set(2.6, 1.8, 2.2); scene.add(ac1);
    const fan = new T.Mesh(U.cyl, railM); fan.position.set(5.5, 1.85, 3); fan.scale.set(0.9, 0.1, 0.9); scene.add(fan);
    const tank = new T.Mesh(U.cyl, new T.MeshLambertMaterial({ color: 0x9b6b4a })); tank.position.set(-8, 3.2, 6); tank.scale.set(2.2, 3.4, 2.2); scene.add(tank);
    const tcap = new T.Mesh(U.cone, new T.MeshLambertMaterial({ color: 0x6d4a33 })); tcap.position.set(-8, 5.6, 6); tcap.scale.set(2.5, 1.4, 2.5); scene.add(tcap);
    [[-9.3, 4.7], [-6.7, 4.7], [-9.3, 7.3], [-6.7, 7.3]].forEach(q => { const p = new T.Mesh(U.cyl, railM); p.position.set(q[0], 0.75, q[1]); p.scale.set(0.15, 1.5, 0.15); scene.add(p); });
  }

  /* hero: our monster hunter, seen from behind */
  const hero = new T.Group(); hero.position.set(-0.95, 0, -0.7); scene.add(hero);
  const hp = (geo, c, x, y, z, sx, sy, sz, par) => { const o = new T.Mesh(geo, phong(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); (par || hero).add(o); return o; };
  hp(U.box, '#2b3550', -0.24, 0.45, 0, 0.3, 0.9, 0.32); hp(U.box, '#2b3550', 0.24, 0.45, 0, 0.3, 0.9, 0.32);
  hp(U.box, '#1d1d2a', -0.24, 0.06, -0.06, 0.34, 0.14, 0.5); hp(U.box, '#1d1d2a', 0.24, 0.06, -0.06, 0.34, 0.14, 0.5);
  hp(U.box, '#12a39a', 0, 1.35, 0, 0.95, 1.0, 0.55); hp(U.box, '#ffd23a', 0, 1.35, 0.29, 0.97, 0.14, 0.02);
  hp(U.box, '#2f3b5a', 0, 1.4, 0.36, 0.7, 0.8, 0.3);
  hp(U.box, '#ffd23a', 0, 1.65, 0.52, 0.5, 0.08, 0.05);
  hp(U.sph, '#f0c29c', 0, 2.12, 0, 0.32, 0.34, 0.32);
  hp(U.sph, '#2f3b5a', 0, 2.22, 0.04, 0.36, 0.3, 0.37);
  hp(U.box, '#ff2f92', 0, 2.2, -0.3, 0.6, 0.16, 0.08);
  const lArm = new T.Group(); lArm.position.set(-0.55, 1.75, 0); hero.add(lArm);
  hp(U.box, '#12a39a', 0, -0.35, 0, 0.26, 0.75, 0.26, lArm); lArm.rotation.set(0.15, 0, -0.1);
  const aim = new T.Group(); aim.position.set(0.52, 1.75, 0); hero.add(aim);
  hp(U.box, '#12a39a', 0, 0, 0.35, 0.26, 0.26, 0.75, aim); hp(U.sph, '#f0c29c', 0, 0, 0.78, 0.14, 0.14, 0.14, aim);
  const muzzle = new T.Object3D(); aim.add(muzzle);
  const gunModels = GUNS.map((G, i) => {
    const m = new T.Group(); m.position.set(0, 0.08, 0.85); aim.add(m);
    const col = '#' + new T.Color(G.color).getHexString();
    if (i === 0) { hp(U.box, '#2a2f45', 0, 0, 0.2, 0.18, 0.24, 0.6, m); hp(U.cyl, col, 0, 0.03, 0.6, 0.06, 0.4, 0.06, m).rotation.x = PI / 2; hp(U.box, col, 0, 0.15, 0.15, 0.06, 0.06, 0.4, m); }
    if (i === 1) { hp(U.box, '#5a3a20', 0, 0, 0.2, 0.26, 0.22, 0.6, m); [-0.06, 0.06].forEach(x => hp(U.cyl, '#2a2f45', x, 0.03, 0.62, 0.06, 0.6, 0.06, m).rotation.x = PI / 2); hp(U.box, col, 0, -0.1, 0.35, 0.2, 0.06, 0.3, m); }
    if (i === 2) { hp(U.cyl, '#3f6b3a', 0, 0.12, 0.25, 0.17, 1.3, 0.17, m).rotation.x = PI / 2; hp(U.cyl, col, 0, 0.12, 0.92, 0.2, 0.1, 0.2, m).rotation.x = PI / 2; hp(U.box, '#2a2f45', 0, -0.1, 0.2, 0.1, 0.25, 0.12, m); }
    if (i === 3) { hp(U.box, '#e8f2ff', 0, 0, 0.2, 0.22, 0.24, 0.6, m); hp(U.cyl, col, 0, 0.02, 0.6, 0.1, 0.35, 0.1, m).rotation.x = PI / 2; const r = hp(U.torus, col, 0, 0.02, 0.55, 0.16, 0.16, 0.16, m); hp(U.box, '#5ab8ff', 0, 0.17, 0.1, 0.12, 0.12, 0.3, m); }
    m.visible = i === 0; return m;
  });
  muzzle.position.set(0, 0.1, 1.85);

  /* the monster */
  const M = buildMonster(D, U);
  const startX = rr(-14, 14) || 6;
  let mz = START_Z, mx = startX;
  M.g.position.set(mx, GY, mz); scene.add(M.g);
  const maxHp = Math.round(D.hp * 1.3); let mhp = maxHp;

  /* pools: particles, tracers, projectiles */
  const parts = [];
  const mkSprite = add => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.puff, color: 0xffffff, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.visible = false; scene.add(s); return { s, add, life: 0, max: 1, v: new T.Vector3(), size: 1, grow: 0, grav: 0, drag: 0, op: 1 }; };
  for (let i = 0; i < 110; i++) parts.push(mkSprite(true));
  for (let i = 0; i < 90; i++) parts.push(mkSprite(false));
  let pAdd = 0, pNorm = 0;
  const addList = parts.filter(p => p.add), normList = parts.filter(p => !p.add);
  function emit(add, pos, o) {
    const list = add ? addList : normList, n = list.length;
    let p; if (add) { p = list[pAdd % n]; pAdd++; } else { p = list[pNorm % n]; pNorm++; }
    p.s.visible = true; p.s.position.copy(pos); p.life = 0; p.max = o.life || 0.6; p.size = o.size || 1; p.grow = o.grow || 0; p.grav = o.grav || 0; p.drag = o.drag || 0; p.op = o.op === undefined ? 1 : o.op;
    p.v.set(o.vx || 0, o.vy || 0, o.vz || 0); p.s.material.color.set(o.color || 0xffffff); p.s.material.opacity = p.op; p.s.scale.setScalar(p.size);
  }
  function burst(pos, scale, kind) {
    const s = scale || 1;
    const fire = kind === 'ice' ? [0xbfefff, 0x7fd8ff, 0xffffff] : kind === 'goo' ? [0x8dff7a, 0x46c95a, 0xd8ffb0] : kind === 'ink' ? [0x9a4dff, 0x5a1a7a, 0xe0a0ff] : [0xffe27a, 0xff9a2a, 0xff5a1a];
    for (let i = 0; i < 9; i++) emit(true, pos, { color: fire[i % 3], size: s * rr(2, 4), grow: s * 7, life: rr(0.35, 0.6), vx: rr(-4, 4) * s, vy: rr(-2, 5) * s, vz: rr(-4, 4) * s, drag: 2 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + rr(-0.2, 0.2), sp = rr(18, 26) * s; emit(true, pos, { color: fire[1], size: s * 1.8, grow: s * 1.5, life: 0.45, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rr(-3, 3), drag: 3.5 }); }
    for (let i = 0; i < 6; i++) emit(false, pos, { color: kind === 'goo' ? 0x3a7a3a : 0x5a5070, size: s * 3, grow: s * 5, life: rr(0.8, 1.4), vx: rr(-3, 3) * s, vy: rr(1, 4) * s, vz: rr(-3, 3) * s, op: 0.55, drag: 1 });
  }
  function sparks(pos, color, n) { for (let i = 0; i < (n || 5); i++) emit(true, pos, { color, size: rr(0.6, 1.2), life: rr(0.2, 0.35), vx: rr(-9, 9), vy: rr(-4, 12), vz: rr(-9, 9), grav: 25, drag: 1 }); }
  function dust(pos, s, n) { for (let i = 0; i < (n || 6); i++) emit(false, pos, { color: 0x9a90b8, size: rr(3, 5) * s, grow: 6 * s, life: rr(0.9, 1.6), vx: rr(-6, 6) * s, vy: rr(0.5, 3), vz: rr(-6, 6) * s, op: 0.65, drag: 1.2 }); }

  const tracerM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
  const tracers = []; for (let i = 0; i < 16; i++) { const m = new T.Mesh(U.cyl, tracerM.clone()); m.visible = false; scene.add(m); tracers.push({ m, life: 0 }); }
  let trI = 0;
  function tracer(a, b, color, w, life) {
    const t = tracers[trI++ % tracers.length], d = b.clone().sub(a), L = d.length();
    t.m.position.copy(a).addScaledVector(d, 0.5); t.m.quaternion.setFromUnitVectors(UP, d.normalize()); t.m.scale.set(w || 0.06, L, w || 0.06);
    t.m.material.color.set(color); t.m.material.opacity = 0.95; t.m.visible = true; t.life = t.max = life || 0.07;
  }
  const beam = new T.Mesh(U.cyl, new T.MeshBasicMaterial({ color: 0xa8e8ff, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false }));
  beam.visible = false; scene.add(beam);

  const projMats = {
    boulder: phong('#7a6a5a'), water: new T.MeshBasicMaterial({ color: 0x6ad0ff }), goo: new T.MeshBasicMaterial({ color: 0x7dff6a }),
    ice: phong('#bfefff', { shininess: 90 }), ink: new T.MeshBasicMaterial({ color: 0x6a1a9a }), missile: phong('#d8dde8', { shininess: 60 }), fire: new T.MeshBasicMaterial({ color: 0xffb030 })
  };
  const projs = [];
  function throwOne(delay, k) {
    const from = new T.Vector3(); M.mouth.getWorldPosition(from);
    const to = new T.Vector3(rr(-1.2, 1.4) + k * 0.4, rr(1.8, 3.2), 0.2);
    const g = new T.Group(); g.position.copy(from); scene.add(g);
    const shot = D.shot;
    let core;
    if (shot === 'missile') { core = new T.Mesh(U.cyl, projMats.missile); core.scale.set(0.7, 3, 0.7); core.rotation.x = PI / 2; g.add(core); const n = new T.Mesh(U.cone, new T.MeshBasicMaterial({ color: 0xff3355 })); n.scale.set(0.7, 1.4, 0.7); n.rotation.x = PI / 2; n.position.z = 2.2; g.add(n); }
    else { core = new T.Mesh(shot === 'boulder' ? U.dode : shot === 'ice' ? U.ico : U.sph, projMats[shot]); core.scale.setScalar(shot === 'boulder' ? 2.2 : shot === 'ice' ? 2 : 1.6); g.add(core); }
    const dist = from.distanceTo(to);
    projs.push({ g, from, to, t: -delay, dur: clamp(1.4 + dist / 40, 1.8, 3.2) * (1 - idx * 0.03), arc: shot === 'missile' ? rr(6, 12) : rr(10, 18), side: shot === 'missile' ? rr(-14, 14) : 0, spin: rr(-6, 6), shot, trailT: 0 });
    g.visible = delay <= 0;
  }
  function projPos(p, u, out) {
    out.lerpVectors(p.from, p.to, u); out.y += p.arc * 4 * u * (1 - u); out.x += p.side * 4 * u * (1 - u); return out;
  }

  /* ---------- state ---------- */
  let phase = 'intro', gun = 0, hearts = 3, ammo = 2 + stars, energy = 100, frozenOut = false;
  let firing = false, tapQueued = false, px = 0, py = 0, cool = 0, freezeTick = 0, freezeAcc = 0, freezeNumT = 0;
  let walkPh = 0, lastStep = 0, throwT = 3.5, windup = 0, swipeT = 2.6, swipeWarn = false, flinch = 0, flashT = 0, frozen = 0, shake = 0, roared = false;
  let dieT = 0, shotDown = 0, crits = 0, dmgDealt = 0, t = 0, last = performance.now(), raf = 0, closed = false, hurtT = 0;
  let camLook = new T.Vector3(0, -6, -60);
  const camBase = new T.Vector3(0.35, 4.3, 5.6);
  const ray = new T.Raycaster(), v2 = new T.Vector2(), tmp = new T.Vector3(), tmp2 = new T.Vector3();

  function renderHud() {
    hpBar.style.width = (mhp / maxHp * 100).toFixed(1) + '%';
    heartsEl.innerHTML = [0, 1, 2].map(i => `<span class="${i < hearts ? '' : 'gone'}">♥</span>`).join('');
    distEl.textContent = mz >= ROOF_Z - 0.5 ? 'AT THE ROOF!' : `${Math.round((ROOF_Z - mz) * 1.5)} m away`;
    gunBtns.forEach((b, i) => {
      b.classList.toggle('on', i === gun);
      const s = b.querySelector('small');
      if (i === 2) { s.textContent = `× ${ammo}`; b.disabled = ammo <= 0; }
      else if (i === 3) s.innerHTML = `<i style="width:${energy.toFixed(0)}%;opacity:${frozenOut ? 0.4 : 1}"></i>`;
      else s.textContent = i === 0 ? 'hold' : 'spread';
    });
  }
  renderHud();
  function setGun(i) {
    if (i === 2 && ammo <= 0) return;
    gun = i; gunModels.forEach((m, j) => { m.visible = j === i; }); sfx.click(); renderHud();
    help.textContent = ['Hold on the monster to keep firing', 'Close-range spread. Great for shooting down what it throws', 'Big damage. Tap to launch', 'Hold to freeze and slow it down'][i];
    help.style.opacity = 1;
  }
  gunBtns.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); audio(); setGun(+b.dataset.g); }));

  function pop(text, pos, cls) {
    if (nums.childElementCount > 26) nums.firstChild.remove();
    const v = pos.clone().project(camera); if (v.z > 1) return;
    const r = canvas.getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'mz-num' + (cls ? ' ' + cls : ''); el.textContent = text;
    el.style.left = ((v.x + 1) / 2 * r.width + rr(-14, 14)) + 'px'; el.style.top = ((1 - v.y) / 2 * r.height + rr(-8, 8)) + 'px';
    nums.appendChild(el); setTimeout(() => el.remove(), 820);
  }
  function warn(text) {
    const el = document.createElement('div'); el.className = 'mz-warn'; el.textContent = text; root.appendChild(el); setTimeout(() => el.remove(), 720);
  }

  /* ---------- shooting ---------- */
  function setRay(sx, sy) {
    const r = canvas.getBoundingClientRect();
    v2.set((sx - r.left) / r.width * 2 - 1, -((sy - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera);
  }
  function projAt(sx, sy, radius) {
    const r = canvas.getBoundingClientRect(); let best = null, bd = radius;
    projs.forEach(p => {
      if (p.t < 0 || p.dead) return;
      const v = p.g.position.clone().project(camera); if (v.z > 1) return;
      const d = Math.hypot((v.x + 1) / 2 * r.width + r.left - sx, (1 - v.y) / 2 * r.height + r.top - sy);
      const rad = radius * (1 + p.t / p.dur * 0.8);
      if (d < rad && d < bd + rad - radius) { bd = d; best = p; }
    });
    return best;
  }
  function hitTest() {
    const hits = ray.intersectObjects(M.hit, false);
    if (hits.length) return { point: hits[0].point.clone(), weak: hits.some(h => h.object.userData.weak), monster: true };
    const list = blds.filter(b => b.alive).map(b => b.m); list.push(ground);
    const w = ray.intersectObjects(list, false);
    if (w.length) return { point: w[0].point.clone(), monster: false };
    return { point: ray.ray.at(200, new T.Vector3()), monster: false, sky: true };
  }
  function damage(n, point, weak) {
    if (phase !== 'fight' || n <= 0) return;
    n = Math.round(n * (weak ? 3 : 1));
    mhp = Math.max(0, mhp - n); dmgDealt += n; flashT = 0.07; if (weak) crits++;
    if (n >= 100) flinch = Math.min(1, flinch + 0.6);
    pop(weak ? n + '!' : String(n), point, weak ? 'crit' : '');
    sfx.hit(weak); renderHud();
    if (mhp <= 0) kill();
  }
  function shootProj(p, by) {
    p.dead = true; shotDown++;
    burst(p.g.position, p.shot === 'missile' ? 1 : 0.8, p.shot); sfx.block();
    pop(by || 'Blocked!', p.g.position, 'info');
    scene.remove(p.g);
  }
  function muzzlePos() { return muzzle.getWorldPosition(new T.Vector3()); }
  function fire(sx, sy) {
    const G = GUNS[gun], from = muzzlePos();
    if (gun === 0) {
      const p = projAt(sx, sy, 46);
      if (p) { tracer(from, p.g.position.clone(), G.color); shootProj(p); }
      else { setRay(sx, sy); const h = hitTest(); tracer(from, h.point, G.color); sparks(h.point, G.color, 4); if (h.monster) damage(G.dmg, h.point, h.weak); else if (!h.sky) dust(h.point, 0.3, 1); }
      sfx.pew(); cool = G.rate;
    } else if (gun === 1) {
      const p = projAt(sx, sy, 90);
      if (p) shootProj(p);
      const r = canvas.getBoundingClientRect();
      for (let i = 0; i < G.pellets; i++) {
        const ox = rr(-1, 1) * r.width * 0.045, oy = rr(-1, 1) * r.width * 0.045;
        setRay(sx + ox, sy + oy); const h = hitTest();
        tracer(from, h.point, G.color, 0.05, 0.09); sparks(h.point, G.color, 2);
        if (h.monster) damage(G.dmg, h.point, h.weak);
      }
      sfx.scatter(); shake = Math.max(shake, 0.15); cool = G.rate;
      if (navigator.vibrate) navigator.vibrate(15);
    } else if (gun === 2) {
      if (ammo <= 0) return;
      ammo--; cool = G.rate;
      const p = projAt(sx, sy, 70);
      let target, h = null;
      if (p) target = p.g.position.clone(); else { setRay(sx, sy); h = hitTest(); target = h.point; }
      const rk = new T.Group(); rk.position.copy(from); scene.add(rk);
      const body = new T.Mesh(U.cyl, phong('#3f6b3a')); body.scale.set(0.22, 1.1, 0.22); body.rotation.x = PI / 2; rk.add(body);
      const tip = new T.Mesh(U.cone, new T.MeshBasicMaterial({ color: 0xff6a3a })); tip.scale.set(0.22, 0.4, 0.22); tip.rotation.x = PI / 2; tip.position.z = 0.75; rk.add(tip);
      rk.lookAt(target);
      rockets.push({ g: rk, from: from.clone(), target, proj: p, hit: h, t: 0, dur: Math.max(0.25, from.distanceTo(target) / 70), local: h && h.monster ? M.g.worldToLocal(h.point.clone()) : null });
      sfx.launch(); shake = Math.max(shake, 0.25); if (navigator.vibrate) navigator.vibrate(25);
      if (ammo <= 0) setTimeout(() => { if (gun === 2 && !closed) setGun(0); }, 500);
      renderHud();
    }
  }
  const rockets = [];
  function freezeStep(dt) {
    if (frozenOut || energy <= 0) { beam.visible = false; frozenOut = true; return; }
    energy = Math.max(0, energy - 30 * dt);
    const from = muzzlePos();
    const p = projAt(px, py, 60);
    let to;
    if (p) { to = p.g.position.clone(); shootProj(p, 'Frozen!'); }
    else {
      setRay(px, py); const h = hitTest(); to = h.point;
      if (h.monster) {
        frozen = 1.3; freezeAcc += 42 * dt * (h.weak ? 3 : 1); mhp = Math.max(0, mhp - 42 * dt * (h.weak ? 3 : 1));
        freezeNumT -= dt;
        if (freezeNumT <= 0 && freezeAcc >= 1) { pop(Math.round(freezeAcc) + (h.weak ? '!' : ''), h.point, h.weak ? 'crit' : ''); dmgDealt += Math.round(freezeAcc); freezeAcc = 0; freezeNumT = 0.3; renderHud(); if (mhp <= 0) kill(); }
        if (Math.random() < 0.5) emit(true, h.point, { color: 0xd8f6ff, size: rr(1, 2), grow: 2, life: 0.3, vx: rr(-3, 3), vy: rr(-1, 4), vz: rr(-3, 3) });
      }
    }
    const d = to.clone().sub(from), L = d.length();
    beam.position.copy(from).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(UP, d.normalize());
    const w = 0.09 + Math.sin(t * 40) * 0.03; beam.scale.set(w, L, w); beam.visible = true;
    freezeTick -= dt; if (freezeTick <= 0) { sfx.freeze(); freezeTick = 0.11; }
  }

  canvas.addEventListener('pointerdown', e => {
    if (phase !== 'fight') return;
    audio(); firing = true; px = e.clientX; py = e.clientY; tapQueued = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    help.style.opacity = 0;
  });
  canvas.addEventListener('pointermove', e => { if (firing) { px = e.clientX; py = e.clientY; } });
  const up = () => { firing = false; beam.visible = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  /* ---------- monster life ---------- */
  function kill() {
    if (phase !== 'fight') return;
    phase = 'dying'; dieT = 0; firing = false; beam.visible = false;
    projs.forEach(p => { if (!p.dead) { p.dead = true; burst(p.g.position, 0.6, p.shot); scene.remove(p.g); } });
    sfx.roar(true); warn('K.O.!'); if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  }
  function hurtPlayer(src) {
    hearts--; hurtT = 0.5; flash.style.opacity = 1; setTimeout(() => { flash.style.opacity = 0; }, 260);
    shake = 1; sfx.hurt(); if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
    renderHud();
    if (hearts <= 0) { phase = 'lost'; firing = false; beam.visible = false; sfx.roar(true); setTimeout(showEnd, 1600); }
  }
  function smashCheck() {
    const R = M.radius;
    blds.forEach(b => {
      if (!b.alive) return;
      if (Math.abs(b.x - mx) < b.w / 2 + R * 0.75 && Math.abs(b.z - mz) < b.d / 2 + R * 0.6) {
        b.alive = false; b.fall = 0.001;
        dust(tmp.set(b.x, GY + 2, b.z), 1.4, 9); sfx.crash();
        shake = Math.max(shake, 0.25);
      }
    });
  }

  /* ---------- animation ---------- */
  function animMonster(dt) {
    const k = D.kind, f = frozen > 0 ? 0.35 : 1;
    const moving = phase === 'fight' && windup <= 0 && mz < ROOF_Z;
    const sp = moving ? 1 : 0.25;
    walkPh += dt * f * (k === 'slime' ? 2.6 : 2.2) * sp * (phase === 'fight' ? 1 : 0.3);
    const s = Math.sin(walkPh), c = Math.cos(walkPh);
    const wind = windup > 0 ? clamp(1 - windup / 0.9, 0, 1) : 0;
    M.legs.forEach((p, i) => {
      if (p.userData.crab) { const ph = walkPh * 1.6 + p.userData.j * 2.1 + (p.userData.crab > 0 ? PI : 0); p.rotation.z = Math.sin(ph) * 0.18 * sp; p.rotation.y = Math.cos(ph) * 0.22 * sp; return; }
      p.rotation.x = (i ? -s : s) * 0.42 * sp;
    });
    if (k !== 'slime' && k !== 'octo') M.g.position.y = GY + Math.abs(c) * 0.7 * sp;
    M.arms.forEach((a, i) => {
      if (a.userData.crabArm) {
        a.rotation.x = -0.15 + Math.sin(walkPh + i) * 0.12 - wind * 0.9 - (swipeWarn ? 0.8 : 0);
        a.userData.claw.rotation.x = -0.35 - Math.max(0, Math.sin(t * 5 + i * 1.5)) * 0.5; return;
      }
      const rest = a.userData.rest || 0;
      a.rotation.x = rest + (i ? s : -s) * 0.35 * sp - wind * 2.4 * (i === 1 || k === 'yeti' || k === 'golem' ? 1 : 0.4) - (swipeWarn ? 2.2 : 0);
    });
    if (M.jaw && M.jaw !== M.head) M.jaw.rotation.x = 0.1 + wind * 0.55 + (roarT > 0 ? 0.5 : 0) + Math.max(0, Math.sin(t * 1.7)) * 0.08;
    if (M.head && M.head !== M.jaw) { M.head.rotation.y = Math.sin(t * 0.7) * 0.18; M.head.rotation.x = -0.1 + Math.sin(walkPh * 2) * 0.03 - (roarT > 0 ? 0.25 : 0); }
    M.tail.forEach((g, i) => { g.position.x = Math.sin(walkPh * 0.5 - i * 0.6) * i * 0.7; });
    if (k === 'slime') {
      const hop = Math.max(0, Math.sin(walkPh)); M.g.position.y = GY + hop * 5 * sp;
      M.blob.scale.set(12 * (1 + (1 - hop) * 0.12), 11 * (1 - (1 - hop) * 0.12 + hop * 0.06), 11 * (1 + (1 - hop) * 0.12));
      M.pupil.position.x = Math.sin(t * 0.9) * 0.8;
    }
    if (k === 'octo') {
      M.g.position.y = GY + Math.sin(walkPh * 2) * 0.6;
      M.tents.forEach((tn, i) => {
        const lift = (i === 0 || i === 7) ? wind * 1.0 : 0;
        tn.segs.forEach((o, j) => {
          const q = (j + 1) / 6, rad = 5 + q * 12, w = Math.sin(t * 2.6 + i * 0.8 + j * 0.8) * q * 2.2;
          const a = tn.a + Math.sin(walkPh + i) * 0.12 * q;
          o.position.set(Math.sin(a) * rad + w * Math.cos(a), 14 - q * 13.4 + Math.max(0, Math.sin(walkPh + i * PI / 2)) * 2.5 * q * sp + lift * q * 18, Math.cos(a) * rad - w * Math.sin(a));
        });
      });
    }
    if (M.heads) {
      M.heads.forEach((H, i) => {
        H.h.position.copy(H.home); H.h.position.x += Math.sin(t * 1.3 + H.ph) * 1.2; H.h.position.y += Math.sin(t * 1.7 + H.ph) * 0.9 + wind * 1.5;
        H.h.rotation.y = -H.home.x * 0.03 + Math.sin(t + H.ph) * 0.15;
        H.jaw.rotation.x = 0.1 + wind * 0.6 + Math.max(0, Math.sin(t * 2 + H.ph)) * 0.15;
        H.segs.forEach((o, j) => { const q = (j + 0.6) / 4.4; o.position.lerpVectors(H.base, H.h.position, q); o.position.z -= Math.sin(q * PI) * 1.5; o.position.y += Math.sin(q * PI) * 1.2; });
      });
      M.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (Math.sin(t * 2.2) * 0.25 - 0.1); w.rotation.y = (i ? 1 : -1) * 0.3; });
    }
    if (M.pods) M.pods.forEach(p => { p.rotation.x = -wind * 0.5; });
    M.weak.forEach((w, i) => { w.scale.copy(w.userData.base).multiplyScalar(1 + Math.sin(t * 7 + i) * 0.12); });
    /* face the player, flinch on hard hits */
    const yaw = Math.atan2(0 - mx, 6 - mz);
    M.g.rotation.y = yaw;
    flinch = Math.max(0, flinch - dt * 2.5);
    if (phase !== 'dying') M.g.rotation.x = -flinch * 0.12 + (swipeWarn ? -0.08 : 0) + (wind * 0.05);
    /* hit flash / frost tint */
    M.mats.forEach(m => {
      if (flashT > 0) m.emissive.setRGB(0.55, 0.55, 0.55);
      else if (frozen > 0) m.emissive.setRGB(0.2, 0.38, 0.6);
      else m.emissive.copy(m.userData.baseEm);
    });
    /* footsteps */
    const step = Math.floor((walkPh + PI / 2) / PI);
    if (step !== lastStep && phase === 'fight' && sp > 0.5) {
      lastStep = step;
      const fi = M.feet[step % M.feet.length] || M.feet[0];
      if (fi) { fi.getWorldPosition(tmp); tmp.y = GY + 0.5; dust(tmp, 0.9, 4); }
      const near = clamp(1 - (ROOF_Z - mz) / 120, 0.15, 1);
      sfx.stomp(near); shake = Math.max(shake, 0.12 + near * 0.25);
    }
  }
  let roarT = 0;

  function update(dt) {
    t += dt;
    const fighting = phase === 'fight';
    if (fighting) {
      /* monster walks; stops to throw; at the roof it swipes */
      if (frozen > 0) frozen -= dt;
      const f = frozen > 0 ? 0.35 : 1;
      if (windup <= 0 && mz < ROOF_Z) {
        const hop = D.kind === 'slime' ? Math.max(0, Math.sin(walkPh)) * 2 : 1;
        mz = Math.min(ROOF_Z, mz + D.speed * dt * f * hop * (1 - flinch * 0.8));
        mx = startX * clamp((ROOF_Z - mz) / (ROOF_Z - START_Z), 0, 1);
        M.g.position.x = mx; M.g.position.z = mz;
        smashCheck();
      }
      if (windup > 0) {
        windup -= dt * f;
        if (Math.random() < 0.6) { M.mouth.getWorldPosition(tmp); emit(true, tmp, { color: D.shot === 'ice' ? 0xbff0ff : D.shot === 'goo' ? 0x8dff7a : D.shot === 'ink' ? 0xc070ff : 0xffa040, size: rr(1.5, 3), grow: -2, life: 0.3, vx: rr(-3, 3), vy: rr(-3, 3), vz: rr(-3, 3) }); }
        if (windup <= 0) {
          const n = D.volley + (idx >= 2 && Math.random() < 0.25 ? 1 : 0);
          for (let i = 0; i < n; i++) throwOne(i * 0.35, i - (n - 1) / 2);
          sfx.whoosh(); throwT = D.every * rr(0.8, 1.2);
        }
      } else if (mz < ROOF_Z) {
        throwT -= dt * f;
        if (throwT <= 0 && mz > START_Z + 10) { windup = 0.9; if (!roared || Math.random() < 0.35) { sfx.roar(false); roarT = 1.1; roared = true; } }
      } else {
        /* at the roof */
        swipeT -= dt * f;
        if (swipeT < 0.9 && !swipeWarn) { swipeWarn = true; warn('⚠ It’s going to swipe!'); sfx.roar(false); roarT = 0.9; }
        if (swipeT <= 0) { swipeWarn = false; swipeT = 2.6; shake = 1.2; hurtPlayer('swipe'); }
      }
      roarT -= dt;
      /* guns */
      cool -= dt;
      if (gun === 3) {
        if (firing) freezeStep(dt); else { beam.visible = false; }
        if (!firing || frozenOut) energy = Math.min(100, energy + 16 * dt);
        if (frozenOut && energy >= 30) frozenOut = false;
        if (Math.random() < 0.15) renderHud();
      } else {
        energy = Math.min(100, energy + 16 * dt);
        if (cool <= 0 && (firing && GUNS[gun].tap !== true || tapQueued)) { if (!(GUNS[gun].tap && !tapQueued)) fire(px, py); }
      }
      tapQueued = false;
    } else roarT -= dt;

    /* projectiles */
    for (let i = projs.length - 1; i >= 0; i--) {
      const p = projs[i];
      if (p.dead) { projs.splice(i, 1); continue; }
      p.t += dt; if (p.t < 0) continue;
      if (!p.g.visible) { p.g.visible = true; p.from.copy(M.mouth.getWorldPosition(tmp)); }
      const u = p.t / p.dur;
      const prev = p.g.position.clone();
      projPos(p, Math.min(1, u), p.g.position);
      if (p.shot === 'missile') p.g.lookAt(tmp2.copy(p.g.position).add(p.g.position).sub(prev));
      else { p.g.rotation.x += p.spin * dt; p.g.rotation.y += p.spin * 0.7 * dt; }
      p.trailT -= dt;
      if (p.trailT <= 0) {
        p.trailT = 0.04;
        const col = { boulder: 0x8a8070, water: 0xbfe8ff, goo: 0x8dff7a, ice: 0xe0f8ff, ink: 0x7a3aaa, missile: 0xdddddd, fire: 0xff8a20 }[p.shot];
        emit(p.shot === 'fire' || p.shot === 'goo', p.g.position, { color: col, size: p.shot === 'fire' ? 2.4 : 1.3, grow: 2, life: 0.4, op: 0.7 });
      }
      if (u >= 1) {
        p.dead = true; scene.remove(p.g); burst(p.g.position, 0.5, p.shot);
        if (phase === 'fight') hurtPlayer(p.shot);
      }
    }
    /* rockets */
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.t += dt;
      const u = Math.min(1, r.t / r.dur);
      if (r.proj && !r.proj.dead) r.target.copy(r.proj.g.position);
      if (r.local) r.target.copy(M.g.localToWorld(r.local.clone()));
      r.g.position.lerpVectors(r.from, r.target, u); r.g.lookAt(r.target);
      emit(false, r.g.position, { color: 0xd8d0e8, size: 0.8, grow: 3, life: 0.6, op: 0.6 });
      emit(true, r.g.position, { color: 0xffa040, size: 0.7, life: 0.1 });
      if (u >= 1) {
        rockets.splice(i, 1); scene.remove(r.g);
        burst(r.target, 1.5); sfx.boom(0.8); shake = Math.max(shake, 0.5);
        if (r.proj && !r.proj.dead) shootProj(r.proj, 'Boom!');
        else if (r.hit && r.hit.monster) damage(GUNS[2].dmg * (r.hit.weak ? 2 / 3 : 1), r.target, r.hit.weak);
        else if (M.g.position.distanceTo(tmp.copy(r.target).setY(GY)) < M.radius * 1.4 + 4 && phase === 'fight') damage(GUNS[2].dmg * 0.5, r.target, false);
      }
    }
    /* falling buildings */
    blds.forEach(b => {
      if (!b.fall || b.fall >= 1) return;
      b.fall = Math.min(1, b.fall + dt * 0.8);
      const e = b.fall * b.fall;
      b.m.position.y = GY + b.h / 2 - b.h * 0.96 * e; b.m.rotation.z = b.tilt * 0.35 * e; b.m.rotation.x = b.tilt * 0.15 * e;
      if (Math.random() < 0.5) dust(tmp.set(b.x + rr(-b.w / 2, b.w / 2), GY + rr(0, 4), b.z + rr(-b.d / 2, b.d / 2)), 1, 1);
      if (b.fall >= 1) b.m.visible = false;
    });
    /* dying monster */
    if (phase === 'dying') {
      dieT += dt;
      if (dieT < 2.4 && Math.random() < dt * 9) { const o = M.hit[(Math.random() * M.hit.length) | 0]; o.getWorldPosition(tmp); burst(tmp, rr(1, 2)); if (Math.random() < 0.4) sfx.boom(0.6); shake = Math.max(shake, 0.4); }
      const e = clamp((dieT - 0.6) / 1.8, 0, 1);
      M.g.rotation.x = -e * e * 1.45; M.g.position.y = GY - e * 3;
      if (dieT > 1.9 && dieT - dt <= 1.9) { M.g.getWorldPosition(tmp); dust(tmp.setY(GY + 2), 3, 18); sfx.boom(1); shake = 1.4; }
      if (dieT > 3.3 && phase === 'dying') { phase = 'won'; showEnd(); }
    }
    /* particles */
    parts.forEach(p => {
      if (!p.s.visible) return;
      p.life += dt; if (p.life >= p.max) { p.s.visible = false; return; }
      const q = p.life / p.max;
      p.v.multiplyScalar(Math.max(0, 1 - p.drag * dt)); p.v.y -= p.grav * dt;
      p.s.position.addScaledVector(p.v, dt);
      p.s.scale.setScalar(Math.max(0.05, p.size + p.grow * q));
      p.s.material.opacity = p.op * (1 - q) * (q < 0.1 ? q * 10 : 1);
    });
    tracers.forEach(tr => { if (!tr.m.visible) return; tr.life -= dt; tr.m.material.opacity = Math.max(0, tr.life / tr.max); if (tr.life <= 0) tr.m.visible = false; });
    flashT -= dt; hurtT -= dt;
    animMonster(dt);

    /* hero aims where you point */
    if (fighting) {
      setRay(px || innerWidth / 2, py || innerHeight * 0.4);
      const target = firing ? hitTest().point : (M.g.getWorldPosition(tmp2).clone().setY(GY + M.chest));
      aim.lookAt(target); hero.rotation.y = clamp(Math.atan2(target.x - hero.position.x, -(target.z - hero.position.z)) * -0.35, -0.4, 0.4);
    }
    /* camera follows the monster's chest */
    const goal = tmp2.set(mx * 0.55, clamp(GY + M.chest * 1.15, -22, 6), mz);
    if (phase === 'intro') goal.set(mx * 0.7, GY + M.chest, mz);
    camLook.lerp(goal, Math.min(1, dt * 2.2));
    shake = Math.max(0, shake - dt * 2.2);
    const sh = shake * shake * 0.35;
    camera.position.set(camBase.x + rr(-sh, sh), camBase.y + rr(-sh, sh) + (hurtT > 0 ? -0.2 : 0), camBase.z);
    camera.lookAt(camLook);
  }
  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.75 ? 56 : 46; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);
  function frame(now) {
    if (closed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  /* ---------- cards ---------- */
  function card(html) {
    let c = root.querySelector('.mz-card'); if (c) c.remove();
    c = document.createElement('div'); c.className = 'mz-card'; c.innerHTML = html; root.appendChild(c); return c;
  }
  const intro = card(`<div class="kick">${free ? 'Monster rooftop' : 'Level passed · reward round'}</div><div class="face">${D.icon}</div><h2>Stop ${esc(D.name)}!</h2>
<p>${esc(D.says)} is stomping toward your rooftop. Take it down before it gets there.</p>
<ul><li><span>👆</span><div>Tap or hold on it to shoot.</div></li><li><span>🎯</span><div>Glowing spots take <b>triple damage</b>.</div></li><li><span>☄️</span><div>Shoot down what it throws, or lose a heart.</div></li>
<li><span>🔫</span><div>Switch guns at the bottom. You have <b>${ammo} rockets</b>${stars >= 3 ? ' (one extra for a perfect level)' : ''}.</div></li></ul>
<button data-c="go">Let’s fight</button>`);
  intro.addEventListener('click', e => {
    if (!e.target.closest('[data-c="go"]')) return;
    audio(); intro.remove(); phase = 'fight'; sfx.roar(true); roarT = 1.6; roared = true; throwT = 4; warn(D.name.toUpperCase());
    px = innerWidth / 2; py = innerHeight * 0.4; renderHud();
  });

  let coinsWon = 0;
  function coins() {
    const pct = Math.round((1 - mhp / maxHp) * 100), won = mhp <= 0;
    return { pct, won, n: Math.floor(pct / 10) + (won ? 5 + hearts : 0) + Math.floor(shotDown / 3) };
  }
  function showEnd() {
    const c0 = coins(); coinsWon = free ? 0 : c0.n;
    if (c0.won) sfx.tada(); else sfx.sad();
    const head = c0.won ? 'Monster down!' : 'It took the roof…';
    const c = card(`<div class="kick">${free ? 'Round over' : 'Reward round over'}</div><div class="face">${c0.won ? '🏆' : D.icon}</div><h2>${head}</h2>
<div class="big">${c0.pct}%</div><p>of ${esc(D.name)}’s health knocked out.</p>
<p>${crits} weak-spot hits · ${shotDown} things shot down${c0.won ? ` · ${hearts} ♥ left` : ''}</p>
${free ? '' : `<p><b>+${coinsWon} coins</b>${c0.won ? ` (5 for the win${hearts ? ` and ${hearts} for hearts left` : ''})` : ''}</p>`}
<button data-c="done">${free ? 'Done' : 'Collect and continue'}</button>`);
    c.addEventListener('click', e => { if (e.target.closest('[data-c="done"]')) close(); });
  }
  $('.mz-x').addEventListener('click', () => {
    if (phase !== 'won' && phase !== 'lost') coinsWon = free ? 0 : coins().n;
    close();
  });

  function close() {
    if (closed) return; closed = true;
    cancelAnimationFrame(raf); removeEventListener('resize', resize);
    scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => m.dispose());
    });
    Object.values(U).forEach(g => g.dispose());
    Object.values(tx).forEach(v => [].concat(v).forEach(x => x.dispose()));
    renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    root.remove();
    if (opts.done) opts.done(coinsWon);
  }
  const api = { close, _debug: () => {
    const v = M.g.localToWorld(new T.Vector3(0, M.chest, 2)).project(camera), r = canvas.getBoundingClientRect();
    const w = M.weak[0].getWorldPosition(new T.Vector3()).project(camera);
    window.__warp = z => { mz = z; M.g.position.z = z; };
    const pr = projs.find(q => q.t > 0.3 && !q.dead); let proj = null;
    if (pr) { const q = pr.g.position.clone().project(camera); proj = [(q.x + 1) / 2 * r.width, (1 - q.y) / 2 * r.height]; }
    return { phase, mhp, mz, hearts, proj, projs: projs.length, sx: (v.x + 1) / 2 * r.width, sy: (1 - v.y) / 2 * r.height, wx: (w.x + 1) / 2 * r.width, wy: (1 - w.y) / 2 * r.height };
  } };
  window.__mzdbg = api._debug;
  return api;
}

window.GFMonster = { open, MONSTERS };

/* register as the reward round; if the cannon is already there, let the player pick */
const mine = { label: 'Reward: fight a monster', open: (level, idx, stars, done) => open({ idx, stars, done }) };
const prev = window.GF_REWARD;
if (!prev) window.GF_REWARD = mine;
else {
  window.GF_REWARD = {
    label: 'Reward round: pick a game',
    open(level, idx, stars, done) {
      addStyle();
      const m = MONSTERS[clamp(idx | 0, 0, MONSTERS.length - 1)];
      const d = document.createElement('div'); d.className = 'mzp';
      d.innerHTML = `<div class="mzp-c"><div class="kick">Level passed</div><h2>Pick your reward</h2>
<button class="b0" data-p="0"><span>💣</span><div>Fire the cannon<small>Knock down a building</small></div></button>
<button class="b1" data-p="1"><span>${m.icon}</span><div>Fight ${esc(m.name)}<small>Defend the rooftop</small></div></button>
</div>`;
      document.body.appendChild(d);
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        d.remove(); audio();
        if (b.dataset.p === '0') prev.open(level, idx, stars, done);
        else mine.open(level, idx, stars, done);
      });
    }
  };
}
})();
