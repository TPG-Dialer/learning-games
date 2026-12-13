/* Cannon Range: a 3D reward round played after a level is passed.
   You get one cannonball per star plus three, and knock down a building that grows with the level:
   shed, cottage, townhouse, watchtower, gatehouse, fort, keep, castle. Coins for how much comes down.
   Needs three.js (r128, window.THREE) and cannon-es (window.CANNON, vendor/cannon.min.js).
   API: GFCannon.open({ idx, name, color, stars, done(coins) }). Also registers itself as window.GF_REWARD,
   which engine.js shows as a button on the level-passed screen. */
(function () {
'use strict';
const T = window.THREE, C = window.CANNON;
if (!T || !C) return;

const TZ = -42, V0 = 34, G = 14, PI = Math.PI;
const TARGETS = ['the old shed', 'the stone cottage', 'the townhouse', 'the watchtower', 'the gatehouse', 'the fort', 'the castle keep', 'the grand castle'];

const STYLE = `
.cn{position:fixed;inset:0;z-index:9999;background:#9cc8f0;overflow:hidden;font-family:"Red Hat Text",system-ui,sans-serif;color:#0f172a;user-select:none;-webkit-user-select:none}
.cn canvas{display:block;width:100%;height:100%;touch-action:none}
.cn-top{position:absolute;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top)) 14px 0;display:flex;gap:10px;align-items:flex-start;pointer-events:none}
.cn-title{flex:1;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.45)}
.cn-title small{display:block;font:700 12px "Red Hat Display",sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.95}
.cn-title b{font:800 20px/1.15 "Red Hat Display",sans-serif}
.cn-x{pointer-events:auto;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.92);color:#0b1f4b;font:800 18px sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.2);border:0}
.cn-meter{position:absolute;left:14px;right:14px;top:calc(70px + env(safe-area-inset-top));display:flex;align-items:center;gap:10px;background:rgba(11,31,75,.72);color:#fff;border-radius:99px;padding:6px 12px;font:700 13px "Red Hat Display",sans-serif;pointer-events:none}
.cn-meter .bar{flex:1;height:10px;border-radius:9px;background:rgba(255,255,255,.22);overflow:hidden}
.cn-meter .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f5b301,#ff6a00);border-radius:9px;transition:width .25s}
.cn-meter b{min-width:42px;text-align:right;font-size:15px}
.cn-bot{position:absolute;left:0;right:0;bottom:0;padding:0 16px calc(18px + env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:12px;pointer-events:none}
.cn-shots{display:flex;gap:6px;flex-wrap:wrap;max-width:45%;padding-bottom:8px}
.cn-shots i{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7b8494,#22262d 60%);box-shadow:0 2px 3px rgba(0,0,0,.4)}
.cn-shots i.gold{background:radial-gradient(circle at 35% 30%,#fff3b0,#d49b00 60%)}
.cn-shots i.used{opacity:.25}
.cn-help{flex:1;text-align:center;color:#fff;font:700 14px "Red Hat Display",sans-serif;text-shadow:0 2px 5px rgba(0,0,0,.5);padding-bottom:14px;transition:opacity .3s}
.cn-fire{pointer-events:auto;width:92px;height:92px;border-radius:50%;border:0;background:radial-gradient(circle at 40% 35%,#ff5a8f,#e0115f 60%,#a30b45);color:#fff;font:800 20px "Red Hat Display",sans-serif;box-shadow:0 6px 0 #7a0833,0 10px 22px rgba(0,0,0,.35);transition:transform .08s,opacity .2s}
.cn-fire:active{transform:translateY(4px);box-shadow:0 2px 0 #7a0833}
.cn-fire:disabled{opacity:.45}
.cn-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,360px);background:#fff;border-radius:22px;padding:20px 18px 18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4);animation:cnpop .35s ease-out}
.cn-card h2{font:800 26px/1.1 "Red Hat Display",sans-serif;margin:4px 0 8px;color:#0b1f4b}
.cn-card p{margin:6px 0;font-size:15px;line-height:1.45;color:#334155}
.cn-card .big{font:800 44px "Red Hat Display",sans-serif;color:#e0115f;margin:2px 0}
.cn-card .kick{font:800 12px "Red Hat Display",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#e0115f}
.cn-card button{display:block;width:100%;min-height:52px;margin-top:14px;border:0;border-radius:14px;background:#e0115f;color:#fff;font:700 17px "Red Hat Display",sans-serif;box-shadow:0 4px 0 #9c0b42}
.cn-card button.alt{background:#eef2f8;color:#0b1f4b;box-shadow:0 4px 0 #cdd5e3}
.cn-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}
@keyframes cnpop{from{transform:translate(-50%,-44%) scale(.9);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
`;
function addStyle() {
  if (document.getElementById('cn-style')) return;
  const s = document.createElement('style'); s.id = 'cn-style'; s.textContent = STYLE; document.head.appendChild(s);
}

/* ---------- small helpers ---------- */
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + rnd() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
function speckle(x, w, h, n, cols, size) {
  for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; const s = rr(size[0], size[1]); x.globalAlpha = rr(0.15, 0.5); x.fillRect(rnd() * w, rnd() * h, s, s); }
  x.globalAlpha = 1;
}
function makeTextures() {
  const tx = {};
  tx.stone = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#b3ada3'; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 900, ['#8d877e', '#cfc9be', '#9e978c', '#7a756d'], [1, 4]);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.14)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#5f5a53'; x.lineWidth = 7; x.strokeRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.strokeRect(6, 6, w - 12, h - 12);
    x.strokeStyle = 'rgba(60,55,50,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(rr(20, 60), 8); x.lineTo(rr(30, 70), rr(30, 60)); x.lineTo(rr(40, 90), rr(60, 90)); x.stroke();
  });
  tx.wood = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#a0703f'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { x.strokeStyle = rnd() < 0.5 ? 'rgba(90,55,25,.45)' : 'rgba(200,150,95,.35)'; x.lineWidth = rr(0.8, 2.2); const y = rnd() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + rr(-6, 6), w * 0.7, y + rr(-6, 6), w, y + rr(-3, 3)); x.stroke(); }
    x.fillStyle = 'rgba(70,40,15,.6)'; x.beginPath(); x.ellipse(rr(30, 100), rr(30, 100), 5, 3, 0, 0, 7); x.fill();
    x.strokeStyle = '#5a3a1c'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
  });
  tx.crate = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#b98a50'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#a77a43' : '#c29658'; x.fillRect(0, i * 32, w, 31); }
    x.strokeStyle = '#6b4520'; x.lineWidth = 12; x.strokeRect(0, 0, w, h);
    x.lineWidth = 10; x.beginPath(); x.moveTo(6, 6); x.lineTo(w - 6, h - 6); x.stroke();
  });
  tx.roofR = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#9c3a26'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) {
      const cx = c * 16 + (r % 2 ? 8 : 0), cy = r * 16 + 14;
      x.fillStyle = (r + c) % 3 ? '#c24c32' : '#b44129'; x.beginPath(); x.arc(cx, cy - 6, 8, 0, PI); x.fill();
      x.strokeStyle = 'rgba(60,15,8,.5)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy - 6, 8, 0, PI); x.stroke();
    }
  }, 1);
  tx.roofB = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#3b4a63'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
      x.fillStyle = (r * 7 + c * 3) % 4 ? '#4d5f7e' : '#435471';
      x.fillRect(c * 22 + (r % 2 ? 11 : 0) - 11, r * 16, 21, 15);
    }
    x.strokeStyle = 'rgba(20,25,40,.5)'; for (let r = 0; r < 8; r++) { x.beginPath(); x.moveTo(0, r * 16); x.lineTo(w, r * 16); x.stroke(); }
  }, 1);
  tx.grass = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#5e9e3e'; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 5000, ['#4f8c33', '#6fb048', '#78b852', '#467f2d', '#87c25f'], [1, 3]);
  }, 60);
  tx.dirt = canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(150,118,80,1)'); g.addColorStop(0.7, 'rgba(140,110,72,.85)'); g.addColorStop(1, 'rgba(140,110,72,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-atop'; speckle(x, w, h, 2500, ['#7d6142', '#b59870', '#6d5338'], [1, 3]);
  });
  tx.puff = canvasTex(64, 64, (x, w, h) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  tx.puff.encoding = T.LinearEncoding;
  return tx;
}
function signTex(text, color) {
  return canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#f6ead2'; x.fillRect(0, 0, w, h);
    x.strokeStyle = color || '#e0115f'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#2a1a0c'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 64; x.font = `800 ${fs}px "Red Hat Display",sans-serif`;
    while (x.measureText(text).width > w - 60 && fs > 24) { fs -= 4; x.font = `800 ${fs}px "Red Hat Display",sans-serif`; }
    x.fillText(text, w / 2, h / 2 + 3);
  });
}

/* Convex shapes: one vertex/face list gives both the physics shape and the mesh. Faces are CCW seen from outside. */
function convexGeo(V, F, uvScale) {
  const pos = [], uv = [];
  F.forEach(f => {
    const a = V[f[0]], b = V[f[1]], c = V[f[2]];
    const n = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    const proj = v => ax >= ay && ax >= az ? [v[2], v[1]] : az >= ay ? [v[0], v[1]] : [v[0], v[2]];
    for (let i = 1; i < f.length - 1; i++) [f[0], f[i], f[i + 1]].forEach(k => {
      pos.push(...V[k]); const p = proj(V[k]); uv.push(p[0] * uvScale, p[1] * uvScale);
    });
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function prismVF(L, W, h) {
  const y0 = -h / 3, y1 = 2 * h / 3;
  return [[[-L / 2, y0, -W / 2], [L / 2, y0, -W / 2], [L / 2, y0, W / 2], [-L / 2, y0, W / 2], [-L / 2, y1, 0], [L / 2, y1, 0]],
    [[0, 1, 2, 3], [0, 4, 5, 1], [2, 5, 4, 3], [0, 3, 4], [1, 5, 2]]];
}
function pyramidVF(a, h) {
  const y0 = -h / 4, y1 = 3 * h / 4;
  return [[[-a / 2, y0, -a / 2], [a / 2, y0, -a / 2], [a / 2, y0, a / 2], [-a / 2, y0, a / 2], [0, y1, 0]],
    [[0, 1, 2, 3], [0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]]];
}
function ngonVF(r, h, n) {
  const V = [], F = [], bot = [], top = [];
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2; V.push([r * Math.cos(a), -h / 2, r * Math.sin(a)]); bot.push(i); }
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2; V.push([r * Math.cos(a), h / 2, r * Math.sin(a)]); top.push(n + i); }
  F.push(bot); F.push(top.slice().reverse());
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([i, n + i, n + j, j]); }
  return [V, F];
}

/* ---------- sound ---------- */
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
function noise(dur, type, f0, f1, vol, q) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf; f.type = type; f.Q.value = q || 0.7;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + 0.05);
}
function thump(f0, f1, dur, vol) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  fire() { noise(0.9, 'lowpass', 1800, 90, 0.9); thump(120, 38, 0.5, 0.9); },
  boom(big) { noise(big ? 1.4 : 1.1, 'lowpass', 900, 60, 1); thump(90, 28, big ? 0.9 : 0.7, 1); noise(0.35, 'bandpass', 2400, 600, 0.35, 1.2); },
  crash(v) { noise(0.12 + rnd() * 0.1, 'bandpass', rr(500, 1600), 300, clamp(v / 14, 0.05, 0.35), 1.5); },
  thud() { thump(70, 40, 0.25, 0.5); noise(0.3, 'lowpass', 500, 80, 0.4); },
  tada() {
    const a = audio(); if (!a) return;
    [523, 659, 784, 1047].forEach((f, i) => {
      const t = a.currentTime + i * 0.11, o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.4);
    });
  }
};

/* ---------- the game ---------- */
function open(opts) {
  opts = opts || {};
  addStyle();
  seed = 11 + (opts.idx || 0) * 97;
  const idx = clamp(opts.idx | 0, 0, TARGETS.length - 1);
  const shotsTotal = 3 + clamp(opts.stars || 2, 1, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const root = document.createElement('div'); root.className = 'cn';
  root.innerHTML = `<canvas aria-label="3D cannon range"></canvas><div class="cn-flash"></div>
<div class="cn-top"><div class="cn-title"><small>Reward round</small><b>Knock down ${esc(TARGETS[idx])}</b></div><button class="cn-x" aria-label="Finish">✕</button></div>
<div class="cn-meter"><span>Demolished</span><div class="bar"><i></i></div><b>0%</b></div>
<div class="cn-bot"><div class="cn-shots"></div><div class="cn-help">Drag up/down for distance, sideways to turn</div><button class="cn-fire" disabled>FIRE</button></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const canvas = $('canvas'), fireBtn = $('.cn-fire'), help = $('.cn-help'), flash = $('.cn-flash');

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { root.remove(); if (opts.done) opts.done(0); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  const HORIZON = new T.Color('#cfe6f7');
  scene.fog = new T.Fog(HORIZON, 70, 300);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 900);
  const tx = makeTextures();

  /* sky */
  const sky = new T.Mesh(new T.SphereGeometry(600, 24, 12), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color('#3f8be0') }, mid: { value: new T.Color('#8fc4f2') }, bot: { value: HORIZON } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.12 ? mix(mid, top, smoothstep(0.12, 0.7, h)) : mix(bot, mid, smoothstep(-0.02, 0.12, h)); gl_FragColor = vec4(c, 1.0); }'
  }));
  scene.add(sky);
  const sunDisc = new T.Mesh(new T.CircleGeometry(16, 24), new T.MeshBasicMaterial({ color: '#fff6d8', fog: false }));
  sunDisc.position.set(-180, 260, -420); sunDisc.lookAt(0, 0, 0); scene.add(sunDisc);

  /* light */
  scene.add(new T.HemisphereLight('#cfe8ff', '#4d6b2f', 0.65));
  const sun = new T.DirectionalLight('#fff1d6', 1.6);
  sun.position.set(-26, 48, TZ + 30); sun.target.position.set(0, 0, TZ + 6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 34, bottom: -34, near: 5, far: 140 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  /* ground with hills beyond the field */
  const gGeo = new T.PlaneGeometry(700, 700, 140, 140); gGeo.rotateX(-PI / 2);
  const gp = gGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i), d = Math.hypot(x * 0.8, (z - TZ / 2) * 0.62);
    const k = clamp((d - 42) / 60, 0, 1);
    gp.setY(i, k * k * (6 + 5 * Math.sin(x * 0.045) + 4 * Math.cos(z * 0.05 + x * 0.02) + 3 * Math.sin((x + z) * 0.11)));
  }
  gGeo.computeVertexNormals();
  const ground = new T.Mesh(gGeo, new T.MeshStandardMaterial({ map: tx.grass, roughness: 1 }));
  ground.receiveShadow = true; scene.add(ground);
  const pad = new T.Mesh(new T.CircleGeometry(15, 40), new T.MeshStandardMaterial({ map: tx.dirt, transparent: true, roughness: 1, depthWrite: false }));
  pad.rotation.x = -PI / 2; pad.position.set(0, 0.02, TZ); pad.receiveShadow = true; scene.add(pad);
  const path = new T.Mesh(new T.PlaneGeometry(3.2, 34), new T.MeshStandardMaterial({ color: '#9a7a52', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false }));
  path.rotation.x = -PI / 2; path.position.set(0, 0.015, -14); path.receiveShadow = true; scene.add(path);

  /* mountains, trees, clouds */
  const mtMat = new T.MeshStandardMaterial({ color: '#6f8f7a', flatShading: true, roughness: 1 });
  const snowMat = new T.MeshStandardMaterial({ color: '#f4f7fb', flatShading: true, roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const h = rr(55, 110), r = rr(45, 80), x = -260 + i * 65 + rr(-20, 20), z = -300 + rr(-50, 20);
    const m = new T.Mesh(new T.ConeGeometry(r, h, 7, 1), mtMat); m.position.set(x, h / 2 - 4, z); m.rotation.y = rnd() * 3; scene.add(m);
    const s = new T.Mesh(new T.ConeGeometry(r * 0.3, h * 0.3, 7, 1), snowMat); s.position.set(x, h - 4 - h * 0.15 + 0.5, z); s.rotation.y = m.rotation.y; scene.add(s);
  }
  const trees = [];
  for (let i = 0; i < 400 && trees.length < 70; i++) {
    const x = rr(-110, 110), z = rr(-150, 40);
    if (Math.abs(x) < 24 && z > TZ - 22 && z < 14) continue;
    if (Math.abs(x) < 9 && z > 0) continue;
    trees.push([x, z, rr(0.8, 1.6)]);
  }
  const trunkM = new T.InstancedMesh(new T.CylinderGeometry(0.22, 0.32, 1.6, 6), new T.MeshStandardMaterial({ color: '#6b4a2b', roughness: 1 }), trees.length);
  const leafG = new T.ConeGeometry(1.6, 3.2, 7); const leafM = new T.InstancedMesh(leafG, new T.MeshStandardMaterial({ color: '#2f7a3b', flatShading: true, roughness: 0.9 }), trees.length * 2);
  const dm = new T.Object3D();
  trees.forEach(([x, z, s], i) => {
    const y = groundY(x, z);
    dm.position.set(x, y + 0.8 * s, z); dm.scale.setScalar(s); dm.rotation.set(0, rnd() * 3, 0); dm.updateMatrix(); trunkM.setMatrixAt(i, dm.matrix);
    dm.position.set(x, y + 2.6 * s, z); dm.updateMatrix(); leafM.setMatrixAt(i * 2, dm.matrix);
    dm.position.set(x, y + 3.8 * s, z); dm.scale.setScalar(s * 0.72); dm.updateMatrix(); leafM.setMatrixAt(i * 2 + 1, dm.matrix);
  });
  trunkM.castShadow = leafM.castShadow = true; scene.add(trunkM, leafM);
  function groundY(x, z) {
    const d = Math.hypot(x * 0.8, (z - TZ / 2) * 0.62), k = clamp((d - 42) / 60, 0, 1);
    return k * k * (6 + 5 * Math.sin(x * 0.045) + 4 * Math.cos(z * 0.05 + x * 0.02) + 3 * Math.sin((x + z) * 0.11));
  }
  const cloudMat = new T.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, emissive: '#dfe9f5', emissiveIntensity: 0.35 });
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const g = new T.Group();
    for (let j = 0; j < 5; j++) { const s = new T.Mesh(new T.IcosahedronGeometry(rr(5, 9), 1), cloudMat); s.position.set(j * 7 - 14 + rr(-2, 2), rr(-1.5, 2.5), rr(-3, 3)); s.scale.y = 0.6; g.add(s); }
    g.position.set(rr(-220, 220), rr(55, 85), rr(-320, -80)); scene.add(g); clouds.push(g);
  }

  /* physics world */
  const world = new C.World({ gravity: new C.Vec3(0, -G, 0), allowSleep: true });
  world.broadphase = new C.SAPBroadphase(world);
  world.solver.iterations = 10;
  world.defaultContactMaterial.friction = 0.45;
  world.defaultContactMaterial.restitution = 0.06;
  const groundBody = new C.Body({ mass: 0, shape: new C.Plane() });
  groundBody.quaternion.setFromEuler(-PI / 2, 0, 0); world.addBody(groundBody);

  /* materials */
  const M = {
    stone: [0, 1, 2].map(i => new T.MeshStandardMaterial({ map: tx.stone, roughness: 0.92, color: ['#ffffff', '#ece4d6', '#dde2e8'][i] })),
    wood: [0, 1].map(i => new T.MeshStandardMaterial({ map: tx.wood, roughness: 0.85, color: ['#ffffff', '#e8d6c0'][i] })),
    crate: [new T.MeshStandardMaterial({ map: tx.crate, roughness: 0.85 })],
    roofR: [new T.MeshStandardMaterial({ map: tx.roofR, roughness: 0.7 })],
    roofB: [new T.MeshStandardMaterial({ map: tx.roofB, roughness: 0.6 })],
    barrel: [new T.MeshStandardMaterial({ color: '#8a5a2e', roughness: 0.8 })],
    iron: new T.MeshStandardMaterial({ color: '#2c3036', metalness: 0.75, roughness: 0.38 })
  };
  const DENS = { stone: 1, wood: 0.45, crate: 0.35, roofR: 0.5, roofB: 0.6, barrel: 0.5 };
  const geoCache = {};
  const boxGeo = (x, y, z) => { const k = x.toFixed(3) + y.toFixed(3) + z.toFixed(3); return geoCache[k] || (geoCache[k] = new T.BoxGeometry(x, y, z)); };

  const blocks = [];
  const lastSound = { t: 0 };
  function addBody(mesh, shape, x, y, z, kind, o) {
    o = o || {};
    mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    const b = new C.Body({ mass: o.mass, shape });
    b.position.set(x, y, z);
    if (o.ry) b.quaternion.setFromEuler(0, o.ry, 0);
    b.linearDamping = 0.04; b.angularDamping = 0.08; b.sleepSpeedLimit = 0.25; b.sleepTimeLimit = 0.5;
    world.addBody(b); b.sleep();
    mesh.position.copy(b.position); mesh.quaternion.copy(b.quaternion);
    b.addEventListener('collide', e => {
      const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
      const now = performance.now();
      if (v > 4 && now - lastSound.t > 70) { lastSound.t = now; sfx.crash(v); }
    });
    const blk = { m: mesh, b, p0: new C.Vec3(x, y, z), w: o.w || 1, down: false };
    blocks.push(blk); return blk;
  }
  /* box with its bottom at y */
  function B(x, y, z, sx, sy, sz, kind, o) {
    const mats = M[kind], mesh = new T.Mesh(boxGeo(sx, sy, sz), (o && o.mat) || mats[(rnd() * mats.length) | 0]);
    return addBody(mesh, new C.Box(new C.Vec3(sx / 2, sy / 2, sz / 2)), x, y + sy / 2, z + TZ, kind, Object.assign({ mass: sx * sy * sz * DENS[kind] }, o));
  }
  function convexBody(VF, x, y, z, kind, o) {
    const [V, F] = VF;
    const shape = new C.ConvexPolyhedron({ vertices: V.map(v => new C.Vec3(v[0], v[1], v[2])), faces: F });
    const mesh = new T.Mesh(convexGeo(V, F, kind.startsWith('roof') ? 0.45 : 1), M[kind][0]);
    let vol = 0; const bb = new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position); const sz = bb.getSize(new T.Vector3()); vol = sz.x * sz.y * sz.z * 0.45;
    return addBody(mesh, shape, x, y, z + TZ, kind, Object.assign({ mass: vol * DENS[kind] }, o));
  }

  /* building kit: y values are the bottom of each piece, x/z relative to the target centre */
  function wall(cx, cz, dir, L, rows, h, t, bl, kind, y0, holes) {
    y0 = y0 || 0; holes = holes || [];
    for (let r = 0; r < rows; r++) {
      let segs = [], s = -L / 2, e = Math.min(L / 2, s + (r % 2 ? bl / 2 : bl));
      segs.push([s, e]); s = e;
      while (s < L / 2 - 1e-6) { e = Math.min(L / 2, s + bl); segs.push([s, e]); s = e; }
      if (segs.length > 1 && segs[segs.length - 1][1] - segs[segs.length - 1][0] < bl * 0.35) { const tl = segs.pop(); segs[segs.length - 1][1] = tl[1]; }
      holes.forEach(hh => {
        if (r < hh.r0 || r >= hh.r1) return;
        segs = segs.flatMap(([a, b]) => {
          if (b <= hh.a || a >= hh.b) return [[a, b]];
          const out = []; if (hh.a - a > 0.2) out.push([a, hh.a]); if (b - hh.b > 0.2) out.push([hh.b, b]); return out;
        });
      });
      holes.forEach(hh => {
        if (r !== hh.r1) return;   /* lintel: one piece that rests on both sides of the opening */
        const la = Math.max(-L / 2, hh.a - 0.5), lb = Math.min(L / 2, hh.b + 0.5);
        segs = segs.flatMap(([a, b]) => {
          if (b <= la || a >= lb) return [[a, b]];
          const out = []; if (la - a > 0.25) out.push([a, la]); if (b - lb > 0.25) out.push([lb, b]); return out;
        });
        segs.push([la, lb]);
      });
      segs.forEach(([a, b]) => {
        const m = (a + b) / 2, len = b - a - 0.006;
        if (dir === 'x') B(cx + m, y0 + r * h, cz, len, h, t, kind); else B(cx, y0 + r * h, cz + m, t, h, len, kind);
      });
    }
    return y0 + rows * h;
  }
  function house(cx, cz, L, W, rows, h, t, bl, kind, o) {
    o = o || {};
    const y0 = o.y0 || 0, front = [];
    if (o.door) front.push({ a: -0.55, b: 0.55, r0: 0, r1: Math.round(2 / h) });
    if (o.windows) [-1, 1].forEach(s => front.push({ a: s * L / 4 - 0.45, b: s * L / 4 + 0.45, r0: Math.round(1 / h), r1: Math.round(1 / h) + Math.max(1, Math.round(0.9 / h)) }));
    const y = wall(cx, cz + W / 2 - t / 2, 'x', L, rows, h, t, bl, kind, y0, front);
    wall(cx, cz - W / 2 + t / 2, 'x', L, rows, h, t, bl, kind, y0);
    wall(cx - L / 2 + t / 2, cz, 'z', W - 2 * t, rows, h, t, bl, kind, y0);
    wall(cx + L / 2 - t / 2, cz, 'z', W - 2 * t, rows, h, t, bl, kind, y0);
    return y;
  }
  function floor(cx, cz, L, W, y, kind) {
    const n = Math.ceil(L / 0.9), w = L / n;
    for (let i = 0; i < n; i++) B(cx - L / 2 + w * (i + 0.5), y, cz, w - 0.01, 0.2, W, kind || 'wood');
    return y + 0.2;
  }
  function gable(cx, cz, L, W, h, y, kind) { return convexBody(prismVF(L + 0.5, W + 0.6, h), cx, y + h / 3, cz, kind || 'roofR', { w: 2 }); }
  function pyramid(cx, cz, a, h, y, kind) { return convexBody(pyramidVF(a, h), cx, y + h / 4, cz, kind || 'roofR', { w: 2 }); }
  function ring(cx, cz, S, t, h, rows, kind, y0) {
    y0 = y0 || 0; const o = (S - t) / 2;
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * h;
      if (r % 2 === 0) {
        B(cx, y, cz - o, S, h, t, kind); B(cx, y, cz + o, S, h, t, kind);
        B(cx - o, y, cz, t, h, S - 2 * t - 0.006, kind); B(cx + o, y, cz, t, h, S - 2 * t - 0.006, kind);
      } else {
        B(cx - o, y, cz, t, h, S, kind); B(cx + o, y, cz, t, h, S, kind);
        B(cx, y, cz - o, S - 2 * t - 0.006, h, t, kind); B(cx, y, cz + o, S - 2 * t - 0.006, h, t, kind);
      }
    }
    return y0 + rows * h;
  }
  function merlonsLine(cx, cz, dir, L, s, y, kind) {
    const n = Math.max(2, Math.floor(L / (s * 2)) + 1), step = (L - s) / (n - 1);
    for (let i = 0; i < n; i++) { const m = -L / 2 + s / 2 + i * step; if (dir === 'x') B(cx + m, y, cz, s, s, s, kind || 'stone'); else B(cx, y, cz + m, s, s, s, kind || 'stone'); }
  }
  function tower(cx, cz, S, rows, h, roof, kind) {
    const y = ring(cx, cz, S, Math.min(0.75, S * 0.26), h, rows, kind || 'stone');
    if (roof) { const y2 = floor(cx, cz, S, S, y, 'wood'); const r = pyramid(cx, cz, S + 0.5, S * 1.05, y2, roof); flagOn(r, S * 1.05 * 0.75); return y2; }
    const s = Math.min(0.75, S * 0.26);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(cx + a * (S - s) / 2, y, cz + b * (S - s) / 2, s, s, s, kind || 'stone'));
    return y;
  }
  function crates(x, z) {
    const s = 0.85;
    [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].forEach(([i, r]) => B(x + i * (s + 0.02), r * s, z, s, s, s, 'crate'));
  }
  function barrels(x, z, n) {
    for (let i = 0; i < n; i++) convexBody(ngonVF(0.42, 1.0, 10), x + (i % 2) * 0.9, 0.5 + 0.001, z + Math.floor(i / 2) * 0.9, 'barrel');
  }
  function sign(x, z, text, color) {
    B(x - 1.1, 0, z, 0.16, 1.5, 0.16, 'wood'); B(x + 1.1, 0, z, 0.16, 1.5, 0.16, 'wood');
    const face = new T.MeshStandardMaterial({ map: signTex(text, color), roughness: 0.8 });
    const side = M.wood[0];
    const mesh = new T.Mesh(boxGeo(2.6, 0.7, 0.12), [side, side, side, side, face, side]);
    addBody(mesh, new C.Box(new C.Vec3(1.3, 0.35, 0.06)), x, 1.5 + 0.35, z + TZ, 'wood', { mass: 0.2 });
  }

  /* flags ride on a block and wave */
  const flags = [];
  const flagMat = new T.MeshStandardMaterial({ color: opts.color || '#e0115f', side: T.DoubleSide, roughness: 0.7 });
  function flagOn(blk, top) {
    const g = new T.Group();
    const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.2, 6), M.iron); pole.position.y = 1.1; pole.castShadow = true; g.add(pole);
    const cloth = new T.Mesh(new T.PlaneGeometry(1.3, 0.8, 10, 4), flagMat); cloth.position.set(0.65, 1.75, 0); cloth.castShadow = true; g.add(cloth);
    scene.add(g); flags.push({ g, cloth, blk, off: new C.Vec3(0, top - 0.05, 0), base: cloth.geometry.attributes.position.array.slice() });
  }

  /* the eight targets */
  const name = String(opts.name || '').toUpperCase();
  const BUILDS = [
    () => { const y = house(0, 0, 4.4, 3.4, 6, 0.42, 0.28, 1.5, 'wood', { door: true }); gable(0, 0, 4.4, 3.4, 1.6, y, 'roofR'); crates(3.8, 0.6); barrels(-3.8, 0.2, 3); sign(0, 4.4, name || 'FOR SALE', opts.color); },
    () => { const y = house(0, 0, 5.4, 4.2, 7, 0.45, 0.5, 1.35, 'stone', { door: true, windows: true }); gable(0, 0, 5.4, 4.2, 1.9, y, 'roofR'); wall(0, 3.6, 'x', 8.4, 2, 0.4, 0.4, 0.8, 'stone', 0, [{ a: -0.7, b: 0.7, r0: 0, r1: 2 }]); barrels(4.6, -1, 2); sign(-3.2, 5.2, name || 'COTTAGE', opts.color); },
    () => {
      let y = house(0, 0, 5, 4.2, 6, 0.45, 0.5, 1.25, 'stone', { door: true }); y = floor(0, 0, 5, 4.2, y, 'wood');
      y = house(0, 0, 5, 4.2, 5, 0.45, 0.3, 1.25, 'wood', { y0: y, windows: true }); gable(0, 0, 5, 4.2, 2, y, 'roofB');
      const y2 = house(5.6, -0.6, 2.6, 2.4, 4, 0.42, 0.26, 1.3, 'wood'); pyramid(5.6, -0.6, 3.0, 1.4, y2, 'roofR'); crates(-4.6, 0.5); sign(0, 4.6, name || 'TOWNHOUSE', opts.color);
    },
    () => {
      const y = ring(0, 0, 2.8, 0.7, 0.6, 11, 'stone'); const y2 = floor(0, 0, 3.6, 3.6, y, 'wood'); const r = pyramid(0, 0, 3.8, 2.6, y2, 'roofR'); flagOn(r, 2.6 * 0.75);
      const y3 = house(-4.8, 1.4, 3.2, 2.8, 5, 0.42, 0.28, 1.6, 'wood', { door: true }); gable(-4.8, 1.4, 3.2, 2.8, 1.3, y3, 'roofR');
      crates(4.2, 1.6); barrels(4, -2, 2); sign(1.6, 4.6, name || 'WATCHTOWER', opts.color);
    },
    () => {
      [-4.1, 4.1].forEach(x => tower(x, 0, 2.8, 10, 0.7, 'roofB'));
      const y = wall(0, 0, 'x', 5.4 - 0.01, 7, 0.7, 0.8, 1.35, 'stone', 0, [{ a: -1, b: 1, r0: 0, r1: 4 }]);
      merlonsLine(0, 0, 'x', 5.2, 0.6, y); barrels(-1.8, 3.2, 2); crates(2.6, 3.4);
    },
    () => {
      [-5.6, 5.6].forEach(x => tower(x, 0, 2.8, 8, 0.7, null));
      const y = wall(0, 0, 'x', 8.4 - 0.01, 6, 0.7, 0.8, 1.6, 'stone', 0, [{ a: -1, b: 1, r0: 0, r1: 4 }]); merlonsLine(0, 0, 'x', 8.2, 0.65, y);
      const ky = ring(0, -6.5, 4.2, 0.8, 0.75, 9, 'stone'); const kf = floor(0, -6.5, 4.6, 4.6, ky, 'wood'); const r = pyramid(0, -6.5, 4.8, 3.4, kf, 'roofR'); flagOn(r, 3.4 * 0.75);
    },
    () => {
      let y = ring(0, -1, 5, 0.85, 0.8, 7, 'stone'); y = floor(0, -1, 5, 5, y, 'wood'); y = ring(0, -1, 5, 0.85, 0.8, 4, 'stone', y);
      merlonsLine(0, -1 + 2.1, 'x', 5, 0.7, y); merlonsLine(0, -1 - 2.1, 'x', 5, 0.7, y);
      [-4.4, 4.4].forEach(x => tower(x, 0.6, 2.6, 10, 0.7, 'roofB'));
      barrels(-2, 3.4, 2); crates(2.6, 3.6);
    },
    () => {
      [-5.6, 5.6].forEach(x => tower(x, 0, 2.8, 9, 0.7, 'roofB'));
      const y = wall(0, 0, 'x', 8.4 - 0.01, 6, 0.7, 0.8, 1.6, 'stone', 0, [{ a: -1, b: 1, r0: 0, r1: 4 }]); merlonsLine(0, 0, 'x', 8.2, 0.65, y);
      let ky = ring(0, -7, 4.6, 0.85, 0.8, 8, 'stone'); ky = floor(0, -7, 5, 5, ky, 'wood'); ky = ring(0, -7, 3.2, 0.7, 0.8, 4, 'stone', ky);
      const kf = floor(0, -7, 3.6, 3.6, ky, 'wood'); const r = pyramid(0, -7, 3.8, 3, kf, 'roofR'); flagOn(r, 3 * 0.75);
    }
  ];
  BUILDS[idx]();
  const totalW = blocks.reduce((a, b) => a + b.w, 0);

  /* cannon */
  const cannon = new T.Group(); scene.add(cannon);
  const woodM = M.wood[0];
  [-0.42, 0.42].forEach(x => { const c = new T.Mesh(new T.BoxGeometry(0.16, 0.62, 1.8), woodM); c.position.set(x, 0.75, 0.25); c.castShadow = true; cannon.add(c); });
  const bed = new T.Mesh(new T.BoxGeometry(0.7, 0.14, 1.9), woodM); bed.position.set(0, 0.48, 0.3); bed.castShadow = true; cannon.add(bed);
  const axle = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.4, 8), M.iron); axle.rotation.z = PI / 2; axle.position.set(0, 0.55, -0.1); cannon.add(axle);
  [-0.66, 0.66].forEach(x => {
    const w = new T.Group(); w.position.set(x, 0.55, -0.1); cannon.add(w);
    const disc = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.12, 22), new T.MeshStandardMaterial({ color: '#7a4f28', roughness: 0.85 })); disc.rotation.z = PI / 2; disc.castShadow = true; w.add(disc);
    const rim = new T.Mesh(new T.TorusGeometry(0.55, 0.05, 6, 24), M.iron); rim.rotation.y = PI / 2; w.add(rim);
    for (let i = 0; i < 6; i++) { const sp = new T.Mesh(new T.BoxGeometry(0.14, 0.9, 0.07), M.iron); sp.rotation.x = i * PI / 6; w.add(sp); }
  });
  const pivot = new T.Group(); pivot.position.set(0, 1.12, 0); cannon.add(pivot);
  const barrelGroup = new T.Group(); pivot.add(barrelGroup);
  const prof = [[0, -0.42], [0.2, -0.42], [0.3, -0.32], [0.34, -0.15], [0.33, 0.05], [0.29, 0.2], [0.25, 1.35], [0.29, 1.45], [0.29, 1.6], [0.22, 1.64], [0.14, 1.64], [0.14, 1.2]].map(p => new T.Vector2(p[0], p[1]));
  const barrel = new T.Mesh(new T.LatheGeometry(prof, 24), M.iron); barrel.rotation.x = -PI / 2; barrel.castShadow = true; barrelGroup.add(barrel);
  const knob = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), M.iron); knob.position.set(0, 0, 0.5); barrelGroup.add(knob);
  const MUZZLE = 1.62;

  /* aim preview */
  const PN = 46, pGeo = new T.BufferGeometry(), pPos = new Float32Array(PN * 3), pA = new Float32Array(PN);
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3)); pGeo.setAttribute('alpha', new T.BufferAttribute(pA, 1));
  const dotMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: tx.puff }, scale: { value: 300 } },
    vertexShader: 'attribute float alpha; varying float vA; uniform float scale; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = 0.32 * scale / -mv.z; gl_Position = projectionMatrix * mv; vA = alpha; }',
    fragmentShader: 'uniform sampler2D map; varying float vA; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(1.0, 0.97, 0.85, t.a * vA); }'
  });
  const aimDots = new T.Points(pGeo, dotMat); aimDots.frustumCulled = false; scene.add(aimDots);
  const ringMesh = new T.Mesh(new T.RingGeometry(0.7, 0.95, 28), new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.85, depthWrite: false }));
  ringMesh.rotation.x = -PI / 2; scene.add(ringMesh);

  /* particles: smoke (normal blend) and fire (additive) */
  function makeSystem(n, additive) {
    const g = new T.BufferGeometry(), pos = new Float32Array(n * 3), size = new Float32Array(n), al = new Float32Array(n), col = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('size', new T.BufferAttribute(size, 1));
    g.setAttribute('alpha', new T.BufferAttribute(al, 1)); g.setAttribute('pcol', new T.BufferAttribute(col, 3));
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { map: { value: tx.puff }, scale: { value: 300 } },
      vertexShader: 'attribute float size; attribute float alpha; attribute vec3 pcol; varying float vA; varying vec3 vC; uniform float scale; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; vA = alpha; vC = pcol; }',
      fragmentShader: 'uniform sampler2D map; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a * vA); }'
    });
    const pts = new T.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    return { g, pos, size, al, col, mat, n, list: [] };
  }
  const smoke = makeSystem(260, false), fire = makeSystem(160, true);
  function emit(sys, p, o) {
    if (sys.list.length >= sys.n) sys.list.shift();
    sys.list.push({ x: p.x, y: p.y, z: p.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, life: 0, max: o.max || 1, s0: o.s0 || 1, s1: o.s1 || 2, a0: o.a0 == null ? 1 : o.a0, c: o.c || [1, 1, 1], drag: o.drag || 1.5, gy: o.gy || 0 });
  }
  function stepSys(sys, dt) {
    sys.list = sys.list.filter(q => (q.life += dt) < q.max);
    for (let i = 0; i < sys.n; i++) {
      const q = sys.list[i];
      if (!q) { sys.al[i] = 0; continue; }
      const k = Math.exp(-q.drag * dt); q.vx *= k; q.vy = q.vy * k + q.gy * dt; q.vz *= k;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const f = q.life / q.max;
      sys.pos[i * 3] = q.x; sys.pos[i * 3 + 1] = q.y; sys.pos[i * 3 + 2] = q.z;
      sys.size[i] = q.s0 + (q.s1 - q.s0) * f; sys.al[i] = q.a0 * (1 - f) * Math.min(1, q.life * 12);
      sys.col[i * 3] = q.c[0]; sys.col[i * 3 + 1] = q.c[1]; sys.col[i * 3 + 2] = q.c[2];
    }
    ['position', 'size', 'alpha', 'pcol'].forEach(a => { sys.g.attributes[a].needsUpdate = true; });
  }
  /* debris chips */
  const CHIPS = 70, chipMesh = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.16, 0.2), new T.MeshStandardMaterial({ map: tx.stone, roughness: 1 }), CHIPS);
  chipMesh.castShadow = true; scene.add(chipMesh); const chips = [];
  for (let i = 0; i < CHIPS; i++) { chips.push({ on: false }); dm.position.set(0, -50, 0); dm.scale.setScalar(1); dm.updateMatrix(); chipMesh.setMatrixAt(i, dm.matrix); }
  let chipI = 0;
  function chip(p) {
    const c = chips[chipI = (chipI + 1) % CHIPS];
    Object.assign(c, { on: true, x: p.x, y: p.y, z: p.z, vx: rr(-7, 7), vy: rr(3, 11), vz: rr(-7, 7), rx: rnd() * 6, ry: rnd() * 6, sp: rr(4, 12), s: rr(0.6, 1.5), life: 0 });
  }
  function stepChips(dt) {
    chips.forEach((c, i) => {
      if (!c.on) return;
      c.life += dt; c.vy -= G * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.sp * dt; c.ry += c.sp * dt * 0.7;
      if (c.y < 0.08) { c.y = 0.08; c.vy *= -0.3; c.vx *= 0.6; c.vz *= 0.6; c.sp *= 0.5; }
      if (c.life > 4) { c.on = false; c.y = -50; }
      dm.position.set(c.x, c.y, c.z); dm.rotation.set(c.rx, c.ry, 0); dm.scale.setScalar(c.life > 3 ? c.s * (4 - c.life) : c.s); dm.updateMatrix(); chipMesh.setMatrixAt(i, dm.matrix);
    });
    chipMesh.instanceMatrix.needsUpdate = true;
  }
  const flashLight = new T.PointLight('#ffb35c', 0, 30, 2); scene.add(flashLight);

  /* ---------- state ---------- */
  let yaw = 0, pitch = 0.26, shotsLeft = shotsTotal, phase = 'intro', phaseT = 0, ball = null, ballMesh = null, shake = 0, raf = 0, closed = false;
  let pct = 0, shownPct = -1, supportT = 0, introT = 0, lastImpact = new T.Vector3(0, 2, TZ);
  const pending = [];
  const shotsEl = $('.cn-shots');
  function drawShots() {
    shotsEl.innerHTML = Array.from({ length: shotsTotal }, (_, i) => `<i class="${i === shotsTotal - 1 ? 'gold ' : ''}${i < shotsTotal - shotsLeft ? 'used' : ''}"></i>`).join('');
  }
  drawShots();

  function muzzleState() {
    cannon.rotation.y = yaw; pivot.rotation.x = pitch; cannon.updateMatrixWorld(true);
    const tip = new T.Vector3(0, 0, -MUZZLE).applyMatrix4(barrelGroup.matrixWorld);
    const dir = new T.Vector3(0, Math.sin(pitch), -Math.cos(pitch)).applyAxisAngle(new T.Vector3(0, 1, 0), yaw);
    return { tip, dir };
  }
  function updateAim() {
    const { tip, dir } = muzzleState();
    let x = tip.x, y = tip.y, z = tip.z, vx = dir.x * V0, vy = dir.y * V0, vz = dir.z * V0, n = 0;
    const dt = 0.045;
    for (; n < PN; n++) {
      pPos[n * 3] = x; pPos[n * 3 + 1] = y; pPos[n * 3 + 2] = z; pA[n] = 0.95 * (1 - n / PN * 0.5);
      x += vx * dt; y += vy * dt - 0.5 * G * dt * dt; z += vz * dt; vy -= G * dt;
      if (y < 0) break;
    }
    const t = vy / G + Math.sqrt(Math.max(0, (vy * vy) / (G * G) + 2 * y / G));
    for (let i = n + 1; i < PN; i++) pA[i] = 0;
    ringMesh.position.set(x + vx * Math.min(t, 0.05), 0.05, z + vz * Math.min(t, 0.05));
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.alpha.needsUpdate = true;
    const show = phase === 'aim'; aimDots.visible = ringMesh.visible = show;
  }

  /* drag to aim */
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (phase !== 'aim') return; drag = { x: e.clientX, y: e.clientY, yaw, pitch }; canvas.setPointerCapture(e.pointerId); help.style.opacity = 0; });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = 1.7 / Math.max(320, Math.min(innerWidth, innerHeight));
    yaw = clamp(drag.yaw - (e.clientX - drag.x) * k * 0.55, -0.5, 0.5);
    pitch = clamp(drag.pitch - (e.clientY - drag.y) * k * 0.5, 0.04, 0.95);
  });
  const endDrag = () => { drag = null; };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);

  fireBtn.addEventListener('click', fireShot);
  function fireShot() {
    if (phase !== 'aim' || shotsLeft <= 0) return;
    audio();
    const gold = shotsLeft === 1;
    shotsLeft--; drawShots();
    const { tip, dir } = muzzleState();
    const r = gold ? 0.5 : 0.36;
    ball = new C.Body({ mass: gold ? 14 : 8, shape: new C.Sphere(r), linearDamping: 0.01 });
    ball.position.set(tip.x, tip.y, tip.z); ball.velocity.set(dir.x * V0, dir.y * V0, dir.z * V0);
    ball.allowSleep = false; ball.gold = gold; ball.hit = false; ball.age = 0; ball.r = r;
    ball.addEventListener('collide', e => { if (!ball.hit) pending.push({ body: e.body }); });
    world.addBody(ball);
    ballMesh = new T.Mesh(new T.SphereGeometry(r, 18, 14), gold ? new T.MeshStandardMaterial({ color: '#f5b301', metalness: 0.8, roughness: 0.25, emissive: '#5a3a00' }) : M.iron);
    ballMesh.castShadow = true; scene.add(ballMesh);
    for (let i = 0; i < 26; i++) emit(smoke, tip, { vx: dir.x * rr(2, 9) + rr(-1.5, 1.5), vy: dir.y * rr(2, 9) + rr(0, 1.5), vz: dir.z * rr(2, 9) + rr(-1.5, 1.5), max: rr(1.2, 2.4), s0: 0.6, s1: rr(2.5, 4), a0: 0.55, c: [0.85, 0.85, 0.85], drag: 2.2, gy: 0.6 });
    for (let i = 0; i < 12; i++) emit(fire, tip, { vx: dir.x * rr(4, 12), vy: dir.y * rr(4, 12), vz: dir.z * rr(4, 12), max: rr(0.12, 0.25), s0: 1.1, s1: 0.4, c: [1, 0.6, 0.2], drag: 6 });
    flashLight.position.copy(tip); flashLight.intensity = 6;
    barrelGroup.position.z = 0.35; shake = Math.max(shake, 0.18);
    sfx.fire(); if (navigator.vibrate) navigator.vibrate(30);
    phase = 'flight'; phaseT = 0; fireBtn.disabled = true;
  }

  function explode(p, gold) {
    const R = gold ? 5 : 3.8, P = gold ? 30 : 22;
    blocks.forEach(blk => {
      const b = blk.b, dx = b.position.x - p.x, dy = b.position.y - p.y, dz = b.position.z - p.z, d = Math.hypot(dx, dy, dz);
      if (Math.hypot(dx, dz) < R + 2.5) b.wakeUp();
      if (d < R) {
        const f = P * (1 - d / R) / Math.max(d, 0.4);
        b.velocity.x += dx * f; b.velocity.y += Math.max(dy, 0.3) * f + 2.5 * (1 - d / R); b.velocity.z += dz * f;
        b.angularVelocity.set(rr(-4, 4), rr(-4, 4), rr(-4, 4));
      }
    });
    for (let i = 0; i < (gold ? 40 : 28); i++) emit(fire, p, { vx: rr(-7, 7), vy: rr(1, 9), vz: rr(-7, 7), max: rr(0.35, 0.8), s0: rr(2, 3.5), s1: rr(0.5, 1.5), c: [1, rr(0.45, 0.7), 0.15], drag: 3.5, gy: 2 });
    for (let i = 0; i < (gold ? 50 : 34); i++) emit(smoke, p, { vx: rr(-5, 5), vy: rr(0.5, 6), vz: rr(-5, 5), max: rr(1.6, 3.4), s0: rr(1.5, 2.5), s1: rr(4.5, 7), a0: 0.6, c: [rr(0.35, 0.55), rr(0.33, 0.5), rr(0.3, 0.45)], drag: 1.6, gy: 0.9 });
    for (let i = 0; i < (gold ? 26 : 16); i++) chip(p);
    flashLight.position.set(p.x, p.y + 1, p.z); flashLight.intensity = gold ? 14 : 9;
    shake = Math.max(shake, gold ? 0.9 : 0.55); lastImpact.set(p.x, p.y, p.z);
    if (!reduce) { flash.style.transition = 'none'; flash.style.opacity = gold ? 0.55 : 0.3; requestAnimationFrame(() => { flash.style.transition = 'opacity .35s'; flash.style.opacity = 0; }); }
    sfx.boom(gold); if (navigator.vibrate) navigator.vibrate(gold ? [60, 30, 90] : 50);
  }
  function dirtPuff(p) {
    for (let i = 0; i < 16; i++) emit(smoke, p, { vx: rr(-3, 3), vy: rr(1, 4), vz: rr(-3, 3), max: rr(1, 2), s0: 1, s1: 3, a0: 0.5, c: [0.6, 0.5, 0.36], drag: 2, gy: -1 });
    sfx.thud();
  }

  /* wake anything a falling piece was holding up */
  const rayRes = new C.RaycastResult();
  function supportCheck() {
    blocks.forEach(blk => {
      const b = blk.b; if (b.sleepState !== C.Body.SLEEPING) return;
      b.updateAABB(); const lo = b.aabb.lowerBound, hi = b.aabb.upperBound;
      if (lo.y < 0.05) return;
      const ex = (hi.x - lo.x) * 0.4, ez = (hi.z - lo.z) * 0.4;
      const pts = [[0, 0], [ex, ez], [-ex, ez], [ex, -ez], [-ex, -ez]];
      const held = pts.some(([ox, oz]) => {
        rayRes.reset();
        const from = new C.Vec3(b.position.x + ox, lo.y + 0.04, b.position.z + oz), to = new C.Vec3(from.x, lo.y - 0.12, from.z);
        world.raycastClosest(from, to, { skipBackfaces: true }, rayRes);
        return rayRes.hasHit && rayRes.body !== b;
      });
      if (!held) b.wakeUp();
    });
  }

  function score() {
    let w = 0;
    const up = new C.Vec3();
    blocks.forEach(blk => {
      if (!blk.down) {
        const b = blk.b;
        b.quaternion.vmult(new C.Vec3(0, 1, 0), up);
        if (b.position.distanceTo(blk.p0) > 0.7 || up.y < 0.82 || b.position.y < blk.p0.y - 0.4) blk.down = true;
      }
      if (blk.down) w += blk.w;
    });
    pct = totalW ? w / totalW : 0;
    const p = Math.round(pct * 100);
    if (p !== shownPct) { shownPct = p; $('.cn-meter i').style.width = p + '%'; $('.cn-meter b').textContent = p + '%'; }
  }

  /* ---------- camera ---------- */
  const camPos = new T.Vector3(), camLook = new T.Vector3(), tmpV = new T.Vector3(), tmpL = new T.Vector3();
  function aimCam() {
    const back = new T.Vector3(1.3, 3.9, 6.6).applyAxisAngle(new T.Vector3(0, 1, 0), yaw * 0.7);
    const look = new T.Vector3(0, 0.6 + pitch * 5, -30).applyAxisAngle(new T.Vector3(0, 1, 0), yaw * 0.9);
    return [back, look];
  }
  function setIntroCam(t) {
    const a = 0.9 - t * 0.55, r = 22 - t * 4;
    tmpV.set(Math.sin(a) * r, 9 - t * 2, TZ + Math.cos(a) * r); tmpL.set(0, 3, TZ);
    camPos.copy(tmpV); camLook.copy(tmpL);
  }
  setIntroCam(0);

  function resize() {
    const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.7 ? 54 : 48; camera.updateProjectionMatrix();
    const s = h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * PI / 360));
    [dotMat, smoke.mat, fire.mat].forEach(m => { m.uniforms.scale.value = s; });
  }
  resize(); addEventListener('resize', resize);

  /* ---------- loop ---------- */
  let last = performance.now(), sim = 0;
  function loop(now) {
    if (closed) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; sim += dt; phaseT += dt;

    world.step(1 / 60, dt, 3);
    while (pending.length) {
      const h = pending.shift(); if (!ball || ball.hit) continue;
      ball.hit = true;
      const p = ball.position, near = Math.hypot(p.x, p.z - TZ) < 13;
      if (h.body === groundBody && !near) dirtPuff(p); else explode(p, ball.gold);
      lastImpact.set(p.x, Math.max(1, p.y), p.z);
      phase = 'watch'; phaseT = 0;
    }
    blocks.forEach(blk => { if (blk.b.sleepState !== C.Body.SLEEPING) { blk.m.position.copy(blk.b.position); blk.m.quaternion.copy(blk.b.quaternion); } });
    flags.forEach(f => {
      const b = f.blk.b; const o = b.quaternion.vmult(f.off); f.g.position.set(b.position.x + o.x, b.position.y + o.y, b.position.z + o.z); f.g.quaternion.copy(b.quaternion);
      const a = f.cloth.geometry.attributes.position, base = f.base;
      for (let i = 0; i < a.count; i++) { const x = base[i * 3] + 0.65; a.setZ(i, Math.sin(x * 4 - sim * 6) * 0.12 * x); }
      a.needsUpdate = true;
    });
    if (ball) {
      ball.age += dt; ballMesh.position.copy(ball.position); ballMesh.quaternion.copy(ball.quaternion);
      if (!ball.hit && phase === 'flight' && rnd() < 0.7) emit(smoke, ball.position, { max: 0.7, s0: 0.5, s1: 1.4, a0: 0.35, c: [0.9, 0.9, 0.9], drag: 1 });
      if (ball.age > 9 || ball.position.y < -5) { world.removeBody(ball); scene.remove(ballMesh); ball = null; }
    }
    barrelGroup.position.z *= Math.exp(-dt * 5);
    flashLight.intensity *= Math.exp(-dt * 9);
    stepSys(smoke, dt); stepSys(fire, dt); stepChips(dt);
    clouds.forEach((c, i) => { c.position.x += dt * (0.8 + i * 0.1); if (c.position.x > 260) c.position.x = -260; });

    supportT += dt;
    if (supportT > 0.35 && phase !== 'intro') { supportT = 0; supportCheck(); score(); }

    /* phases */
    if (phase === 'aim') updateAim(); else { aimDots.visible = ringMesh.visible = false; }
    if (phase === 'flight' && (!ball || phaseT > 6)) { phase = 'watch'; phaseT = 0; }
    if (phase === 'watch' && phaseT > (shotsLeft ? 2.4 : 3.6)) {
      if (ball && !ball.hit) { /* still flying */ } else if (shotsLeft > 0 && pct < 0.985) { phase = 'aim'; fireBtn.disabled = false; } else { phase = 'over'; phaseT = 0; showEnd(); }
    }

    /* camera */
    let wantPos, wantLook, k = 3;
    if (phase === 'intro') {
      introT = Math.min(1, introT + dt * 0.08); setIntroCam(introT); wantPos = camPos.clone(); wantLook = camLook.clone(); k = 50;
    } else if (phase === 'flight' && ball) {
      const v = new T.Vector3(ball.velocity.x, 0, ball.velocity.z).normalize();
      wantPos = new T.Vector3(ball.position.x, ball.position.y, ball.position.z).addScaledVector(v, -7).add(new T.Vector3(1.8, 2.6, 0));
      wantLook = new T.Vector3(ball.position.x, ball.position.y, ball.position.z).addScaledVector(v, 6);
      k = 4.5;
    } else if (phase === 'watch' || phase === 'over') {
      wantPos = new T.Vector3(lastImpact.x + 7, Math.max(5, lastImpact.y + 4), TZ + 15);
      wantLook = new T.Vector3(lastImpact.x * 0.6, Math.max(2, lastImpact.y * 0.7), TZ);
      k = 2.2;
    } else {
      const [b, l] = aimCam(); wantPos = b; wantLook = l; k = 4;
    }
    const f = 1 - Math.exp(-dt * k);
    camPos.lerp(wantPos, f); camLook.lerp(wantLook, f);
    camera.position.copy(camPos); camera.lookAt(camLook);
    if (shake > 0.001 && !reduce) { camera.position.x += rr(-1, 1) * shake * 0.5; camera.position.y += rr(-1, 1) * shake * 0.5; camera.rotateZ(rr(-1, 1) * shake * 0.02); }
    shake *= Math.exp(-dt * 5);

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(loop);

  /* ---------- cards ---------- */
  function card(html) {
    let c = root.querySelector('.cn-card'); if (c) c.remove();
    c = document.createElement('div'); c.className = 'cn-card'; c.innerHTML = html; root.appendChild(c); return c;
  }
  const intro = card(`<div class="kick">Level passed · reward round</div><h2>Fire the cannon</h2>
<p>You earned <b>${shotsTotal} cannonballs</b>${opts.stars >= 3 ? ' (an extra one for a perfect level)' : ''}. The last one is gold and hits extra hard.</p>
<p>Drag to aim, tap <b>FIRE</b>. Knock down as much of ${esc(TARGETS[idx])} as you can. Every 10% is a coin.</p>
<button data-c="go">Let’s blow it up</button>`);
  intro.addEventListener('click', e => {
    if (!e.target.closest('[data-c="go"]')) return;
    audio(); intro.remove(); phase = 'aim'; fireBtn.disabled = false;
    const [b, l] = aimCam(); camPos.lerp(b, 0.0); camLook.lerp(l, 0.0);
  });

  let coinsWon = 0;
  function showEnd() {
    score();
    const p = Math.round(pct * 100);
    coinsWon = Math.round(p / 10) + (p >= 90 ? 5 : 0);
    const head = p >= 90 ? 'Flattened!' : p >= 60 ? 'Direct hits!' : p >= 30 ? 'Good damage' : 'Still standing…';
    if (p >= 60) sfx.tada();
    const c = card(`<div class="kick">Reward round over</div><h2>${head}</h2><div class="big">${p}%</div>
<p>of ${esc(TARGETS[idx])} knocked down.</p><p><b>+${coinsWon} coins</b>${p >= 90 ? ' (5 bonus for flattening it)' : ''}</p>
<button data-c="done">Collect and continue</button><button class="alt" data-c="look">Look at the wreck</button>`);
    c.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'done') return close();
      c.remove(); fireBtn.textContent = 'DONE'; fireBtn.disabled = false; fireBtn.onclick = close;
      help.textContent = 'Tap DONE to collect'; help.style.opacity = 1;
    });
  }
  $('.cn-x').addEventListener('click', () => {
    if (phase === 'over') return close();
    score(); coinsWon = Math.round(Math.round(pct * 100) / 10); close();
  });

  function close() {
    if (closed) return; closed = true;
    cancelAnimationFrame(raf); removeEventListener('resize', resize);
    scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    });
    Object.values(tx).forEach(t => t.dispose());
    renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    root.remove();
    window.GFCannon.lastPct = Math.round(pct * 100);
    if (opts.done) opts.done(coinsWon);
  }
  return { close };
}

window.GFCannon = { open };
window.GF_REWARD = {
  label: 'Reward: fire the cannon',
  open: (level, idx, stars, done) => open({ idx, name: level.sign || level.biz || '', color: level.color, stars, done })
};
})();
