/* Deal Town: a walkable low-poly 3D town around the Deal Desk engine.
   Each deal store opens its engine level; "Your shop" is a 5-day product-and-pricing sim. */
{
const S = window.SUBJECT, GF = window.GF;
const $ = id => document.getElementById(id);
const townEl = $('town'), appEl = $('app'), shopEl = $('shop');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = GF.money;
const usd = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
let OK3D = !!window.THREE;
let paused = false;

/* ---------- switching views ---------- */
const CALC = v => { if (window.GFCalc) { window.GFCalc.setTarget(null); window.GFCalc.show(v); } };
const NW = h => window.GFCalc ? window.GFCalc.wrap(h) : h;
function showTown() { CALC(false); appEl.hidden = true; shopEl.hidden = true; townEl.hidden = false; paused = false; if (OK3D) { size(); refreshSigns(); } hud(); }
function showApp() { townEl.hidden = true; shopEl.hidden = true; appEl.hidden = false; paused = true; window.scrollTo(0, 0); }
function showShop() { CALC(true); townEl.hidden = true; appEl.hidden = true; shopEl.hidden = false; paused = true; window.scrollTo(0, 0); }
window.addEventListener('gf-exit', () => { if (OK3D) showTown(); else { GF.desk(); showApp(); } });
function hud() { $('tport').textContent = 'Portfolio ' + money(GF.portfolio()); $('tcoins').textContent = GF.coins(); }
$('tdeals').addEventListener('click', () => { GF.desk(); showApp(); });

if (!OK3D) {
  $('loading').textContent = 'The 3D town couldn’t load here. Opening the deal list…';
  setTimeout(() => { GF.desk(); showApp(); }, 1200);
}

/* ---------- scene ---------- */
let renderer, scene, cam, sun;
const M = {};
const mat = c => M[c] || (M[c] = new THREE.MeshLambertMaterial({ color: c }));
function box(w, h, d, c, x, y, z, parent, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
function cyl(rt, rb, h, c, x, y, z, parent, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function size() {
  if (!renderer) return;
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 45; cam.updateProjectionMatrix();
}

/* ---------- people ---------- */
const SKINS = ['#f1c7a5', '#e8b896', '#c68b5e', '#8d5a3b', '#b57c55', '#f3d0b5'];
const HAIR = ['#2b1a10', '#1f1f1f', '#7a3e1d', '#c9a227', '#4a4a4a', '#8a5a2b'];
const SHIRTS = ['#1d4ed8', '#ea580c', '#0e7490', '#7c3aed', '#15803d', '#be123c', '#f5b301', '#334155'];
const rnd = a => a[Math.floor(Math.random() * a.length)];
function person(o) {
  const g = new THREE.Group();
  const leg = x => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); box(0.3, 0.85, 0.32, o.pants || '#334155', 0, -0.42, 0, p); box(0.32, 0.14, 0.44, '#222', 0, -0.8, 0.05, p); g.add(p); return p; };
  const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.72, 0); box(0.22, 0.75, 0.26, o.shirt, 0, -0.35, 0, p); box(0.2, 0.18, 0.22, o.skin, 0, -0.8, 0, p); g.add(p); return p; };
  const legL = leg(-0.2), legR = leg(0.2);
  box(0.85, 0.95, 0.5, o.shirt, 0, 1.32, 0, g);
  const armL = arm(-0.55), armR = arm(0.55);
  box(0.62, 0.6, 0.58, o.skin, 0, 2.1, 0, g);
  box(0.66, 0.2, 0.62, o.hair, 0, 2.47, 0, g);
  box(0.66, 0.45, 0.14, o.hair, 0, 2.24, -0.29, g);
  if (o.long) { box(0.72, 0.85, 0.18, o.hair, 0, 1.95, -0.33, g); box(0.12, 0.6, 0.5, o.hair, -0.36, 2.1, -0.05, g); box(0.12, 0.6, 0.5, o.hair, 0.36, 2.1, -0.05, g); }
  box(0.09, 0.11, 0.02, '#1a1a1a', -0.13, 2.13, 0.3, g, false);
  box(0.09, 0.11, 0.02, '#1a1a1a', 0.13, 2.13, 0.3, g, false);
  box(0.2, 0.05, 0.02, '#8a3b3b', 0, 1.95, 0.3, g, false);
  return { g, legL, legR, armL, armR, t: Math.random() * 6 };
}
function walkAnim(p, amt, dt) {
  p.t += dt * 9;
  const s = Math.sin(p.t) * amt;
  p.legL.rotation.x = s * 0.7; p.legR.rotation.x = -s * 0.7;
  p.armL.rotation.x = -s * 0.6; p.armR.rotation.x = s * 0.6;
  p.g.children[2].position.y = 1.32 + Math.abs(Math.cos(p.t)) * 0.05 * amt;
}

/* ---------- buildings ---------- */
const WALLS = ['#f3e3c3', '#e9d5d0', '#d7e6d0', '#d5dff0', '#f0dcc0', '#e4d9ef', '#f6e7d6', '#dde8ea', '#fde2cf'];
const SLOTS = [[-1, -14], [1, -14], [-1, -28], [1, -28], [-1, -42], [1, -42], [-1, 16], [-1, 30]];
const MY = [1, 16];
const blds = [], boxes = [];
let myShop = null, player, npcs = [], shoppers = [];
function signCanvas(b) {
  const c = b.canvas, x = c.getContext('2d');
  const locked = b.level ? !GF.unlocked(b.idx) : false, passed = b.level ? GF.passed(b.level.id) : false;
  x.clearRect(0, 0 , 512, 128);
  x.fillStyle = locked ? '#5b6478' : '#0b1f4b';
  x.beginPath(); x.roundRect ? x.roundRect(4, 4, 504, 120, 18) : x.rect(4, 4, 504, 120); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 52px "Red Hat Display", system-ui, sans-serif';
  x.fillText(b.sign, 256, 48);
  x.font = '700 28px "Red Hat Display", system-ui, sans-serif';
  x.fillStyle = passed ? '#f5b301' : locked ? '#dfe3ec' : '#ff8fb8';
  const sub = b.level ? (passed ? '★'.repeat(GF.stars(b.level.id)) + '  SOLD' : locked ? 'LOCKED' : 'FOR SALE') : b.sub;
  x.fillText(sub, 256, 98);
  b.tex.needsUpdate = true;
}
function refreshSigns() { blds.forEach(signCanvas); }
function building(cfg) {
  const g = new THREE.Group(), W = 9, D = 8, H = cfg.h;
  box(W, H, D, cfg.wall, 0, H / 2, 0, g);
  box(W + 0.4, 0.5, D + 0.4, '#3a3f4b', 0, H + 0.25, 0, g);
  box(W - 0.6, 0.6, 0.5, '#3a3f4b', 0, 0.3, D / 2 + 0.05, g, false);
  const aw = new THREE.Group(); aw.position.set(0, 3.45, D / 2 + 0.85); aw.rotation.x = 0.3; g.add(aw);
  for (let i = 0; i < 7; i++) box((W - 1) / 7, 0.18, 1.8, i % 2 ? '#ffffff' : cfg.color, -((W - 1) / 2) + (W - 1) / 14 + i * (W - 1) / 7, 0, 0, aw);
  box(1.7, 2.8, 0.2, cfg.color, 2, 1.4, D / 2 + 0.1, g);
  box(0.15, 0.15, 0.1, '#f5b301', 2.55, 1.4, D / 2 + 0.25, g, false);
  box(3.6, 1.9, 0.12, '#3a3f4b', -1.6, 1.95, D / 2 + 0.06, g, false);
  box(3.3, 1.6, 0.14, '#bfe0f5', -1.6, 1.95, D / 2 + 0.08, g, false);
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const tex = new THREE.CanvasTexture(canvas); tex.anisotropy = 4;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.55), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  sign.position.set(0, 4.75, D / 2 + 0.07); g.add(sign);
  const [side, z] = cfg.slot;
  // blade sign sticking out from the wall, readable while walking down the street
  const blade = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  blade.position.set(side < 0 ? -W / 2 + 0.3 : W / 2 - 0.3, 5.7, D / 2 + 1.9); blade.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(blade);
  box(0.12, 0.12, 2.1, '#2b2f3a', side < 0 ? -W / 2 + 0.3 : W / 2 - 0.3, 6.2, D / 2 + 1.05, g, false);
  g.position.set(side * 11, 0, z); g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  scene.add(g); g.updateMatrixWorld(true);
  const door = new THREE.Vector3(2, 0, D / 2 + 1.4).applyMatrix4(g.matrixWorld);
  boxes.push({ minX: side * 11 - D / 2, maxX: side * 11 + D / 2, minZ: z - W / 2, maxZ: z + W / 2 });
  const b = Object.assign({ g, door, canvas, tex }, cfg);
  if (cfg.level) {
    const l = cfg.level, s = l.seller || {};
    const p = person({ shirt: l.color, skin: s.skin || '#e8b896', hair: s.hair || '#333', long: s.long, pants: '#3a3f4b' });
    p.g.position.set(-3.6, 0, D / 2 + 1.3); g.add(p.g); b.seller = p;
    b.head = new THREE.Vector3(-3.6, 3.1, D / 2 + 1.3).applyMatrix4(g.matrixWorld);
  } else b.head = new THREE.Vector3(0, 6, D / 2 + 1).applyMatrix4(g.matrixWorld);
  blds.push(b); signCanvas(b);
  return b;
}
function tree(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.22, 0.3, 1.6, '#7a5230', 0, 0.8, 0, g, 6);
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), mat(rnd(['#3f9a4a', '#4caf50', '#2f8a3e'])));
  c.position.y = 2.6; c.castShadow = true; g.add(c);
}
function lamp(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.08, 0.1, 3.6, '#2b2f3a', 0, 1.8, 0, g, 6);
  box(0.5, 0.3, 0.5, '#fff4c2', 0, 3.7, 0, g);
}

function build() {
  renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#9fd3f5'); scene.fog = new THREE.Fog('#9fd3f5', 50, 120);
  cam = new THREE.PerspectiveCamera(60, 1, 0.1, 250);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6b8f5a', 0.8));
  sun = new THREE.DirectionalLight('#fff4e0', 0.85); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 });
  scene.add(sun); scene.add(sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat('#86c56f'));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(10, 0.05, 136, '#596273', 0, 0.025, 0, scene, false);
  box(80, 0.05, 9, '#596273', 0, 0.03, 0, scene, false);
  box(3, 0.14, 136, '#d8d2c4', -6.5, 0.07, 0, scene, false);
  box(3, 0.14, 136, '#d8d2c4', 6.5, 0.07, 0, scene, false);
  for (let z = -64; z <= 64; z += 6) if (Math.abs(z) > 7) box(0.3, 0.06, 2.6, '#f4f1e6', 0, 0.05, z, scene, false);
  cyl(4.6, 4.6, 0.12, '#e6dfcf', 0, 0.07, 0, scene, 24);
  cyl(1.9, 2.1, 0.8, '#b8c4d6', 0, 0.4, 0, scene, 16);
  cyl(1.6, 1.6, 0.12, '#5fb6f0', 0, 0.82, 0, scene, 16);
  cyl(0.25, 0.3, 1.8, '#b8c4d6', 0, 1.3, 0, scene, 8);
  cyl(0.7, 0.2, 0.3, '#5fb6f0', 0, 2.25, 0, scene, 10);

  S.levels.forEach((l, i) => building({ level: l, idx: i, slot: SLOTS[i], color: l.color, sign: l.sign, wall: WALLS[i], h: 6 + (i % 3) * 0.9 }));
  myShop = building({ slot: MY, color: '#e0115f', sign: 'YOUR SHOP', sub: 'CORNER MARKET', wall: WALLS[8], h: 6.5, mine: true });
  // park and greenery
  [[13, 26], [17, 31], [12, 35], [19, 24], [15, 40], [-17, -50], [17, -50], [-9, 52], [9, 52], [-20, 5], [20, -6], [-24, -20], [24, -20], [-24, 22], [26, 12]].forEach(([x, z]) => tree(x, z, 0.8 + Math.random() * 0.5));
  for (let i = 0; i < 6; i++) tree(-18 - Math.random() * 6, -60 + i * 22, 1.1);
  for (let i = 0; i < 6; i++) tree(18 + Math.random() * 6, -60 + i * 22, 1.1);
  for (let z = -56; z <= 56; z += 14) { lamp(-5.3, z + 7); lamp(5.3, z); }
  box(4, 0.5, 1.2, '#8a5a2b', 14, 0.6, 30, scene); boxes.push({ minX: 12, maxX: 16, minZ: 29.4, maxZ: 30.6 });

  player = person({ shirt: '#e0115f', skin: '#e8b896', hair: '#2b1a10', pants: '#0b1f4b' });
  player.g.position.set(0, 0, 9); player.g.rotation.y = Math.PI; scene.add(player.g);
  for (let i = 0; i < 10; i++) {
    const n = person({ shirt: rnd(SHIRTS), skin: rnd(SKINS), hair: rnd(HAIR), long: Math.random() < 0.4, pants: rnd(['#334155', '#3a3f4b', '#1e3a8a', '#57534e']) });
    n.g.position.set((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 110);
    n.speed = 1.5 + Math.random(); n.goal = wander(); scene.add(n.g); npcs.push(n);
  }
  size(); addEventListener('resize', size);
  cam.position.set(0, 11, 22);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshSigns);
}
const wander = () => new THREE.Vector3((Math.random() - 0.5) * 12, 0, (Math.random() - 0.5) * 120);

/* ---------- movement + collision ---------- */
function collide(p, r) {
  for (const b of boxes) {
    if (p.x > b.minX - r && p.x < b.maxX + r && p.z > b.minZ - r && p.z < b.maxZ + r) {
      const d = [p.x - (b.minX - r), (b.maxX + r) - p.x, p.z - (b.minZ - r), (b.maxZ + r) - p.z];
      const m = Math.min(...d), k = d.indexOf(m);
      if (k === 0) p.x = b.minX - r; else if (k === 1) p.x = b.maxX + r; else if (k === 2) p.z = b.minZ - r; else p.z = b.maxZ + r;
    }
  }
  const f = Math.hypot(p.x, p.z); if (f < 2.4 && f > 0.001) { p.x *= 2.4 / f; p.z *= 2.4 / f; }
  p.x = Math.max(-30, Math.min(30, p.x)); p.z = Math.max(-64, Math.min(64, p.z));
}
let jx = 0, jy = 0, jp = null; const keys = {};
const joy = $('joy'), knob = $('knob');
function joyMove(e) {
  const r = joy.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const m = Math.hypot(dx, dy), R = r.width / 2 - 12; if (m > R) { dx *= R / m; dy *= R / m; }
  knob.style.transform = `translate(${dx}px,${dy}px)`; jx = dx / R; jy = dy / R;
}
joy.addEventListener('pointerdown', e => { jp = e.pointerId; try { joy.setPointerCapture(jp); } catch (_) {} joyMove(e); $('tip').classList.add('hide'); });
joy.addEventListener('pointermove', e => { if (e.pointerId === jp) joyMove(e); });
const joyEnd = e => { if (e.pointerId === jp) { jp = null; jx = jy = 0; knob.style.transform = ''; } };
joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

/* ---------- doors, labels, action button ---------- */
let near = null, actKey = '';
const act = $('act'), labels = $('labels');
const lbl = document.createElement('div'); lbl.className = 'lbl'; lbl.hidden = true; labels.appendChild(lbl);
const v3 = OK3D ? new THREE.Vector3() : null;
function toScreen(v) { v3.copy(v).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z < 1]; }
function updateNear() {
  const p = player.g.position;
  let best = null, bd = 1e9;
  for (const b of blds) { const d = Math.hypot(b.door.x - p.x, b.door.z - p.z); if (d < bd) { bd = d; best = b; } }
  near = bd < 3.6 ? best : null;
  const talk = bd < 10 ? best : null;
  let key = near ? near.sign + GF.unlocked(near.idx || 0) : '';
  if (key !== actKey) {
    actKey = key;
    if (!near) act.hidden = true;
    else {
      act.hidden = false;
      if (near.mine) { act.disabled = false; act.innerHTML = 'Enter your shop<small>Pick products, set prices</small>'; }
      else if (!GF.unlocked(near.idx)) { act.disabled = true; act.innerHTML = `Locked<small>Close the ${esc(S.levels[near.idx - 1].biz)} deal first</small>`; }
      else { act.disabled = false; act.innerHTML = `${GF.passed(near.level.id) ? 'Visit' : 'Enter'} ${esc(near.level.biz)}<small>${esc(near.level.name)}</small>`; }
    }
  }
  if (talk) {
    const [x, y, vis] = toScreen(talk.head);
    let who = '', line = '';
    if (talk.mine) { who = 'Your shop'; line = sh.best ? `Best week: ${usd(sh.best)} profit` : 'Your own corner market. Stock it right.'; }
    else {
      who = (talk.level.seller || {}).name || 'Owner';
      line = GF.passed(talk.level.id) ? 'Enjoy the place, boss!' : !GF.unlocked(talk.idx) ? 'Come back when you’ve closed the deal next door.' : `Want to buy ${talk.level.biz}?`;
    }
    if (vis) { lbl.hidden = false; const h = `<b>${esc(who)}</b>${esc(line)}`; if (lbl.innerHTML !== h) lbl.innerHTML = h; const bw = lbl.offsetWidth; lbl.style.left = Math.max(bw / 2 + 8, Math.min(innerWidth - bw / 2 - 8, x)) + 'px'; lbl.style.top = Math.max(120, y) + 'px'; }
    else lbl.hidden = true;
  } else lbl.hidden = true;
}
act.addEventListener('click', () => {
  if (!near || act.disabled) return;
  if (near.mine) return openShop();
  GF.lesson(near.level.id); showApp();
});

/* ---------- loop ---------- */
let last = 0, tipGone = false;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (paused) return;
  // player
  let mx = jx + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0);
  let mz = jy + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
  const m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; }
  const pp = player.g.position;
  if (m > 0.08) {
    if (!tipGone) { tipGone = true; $('tip').classList.add('hide'); }
    pp.x += mx * 7.5 * dt; pp.z += mz * 7.5 * dt; collide(pp, 0.5);
    const want = Math.atan2(mx, mz); let dr = want - player.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    player.g.rotation.y += dr * Math.min(1, dt * 14);
    walkAnim(player, Math.min(1, m), dt);
  } else walkAnim(player, 0, dt);
  // townsfolk
  for (const n of npcs) {
    const p = n.g.position, dx = n.goal.x - p.x, dz = n.goal.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.6) n.goal = wander();
    else { p.x += dx / d * n.speed * dt; p.z += dz / d * n.speed * dt; collide(p, 0.5); n.g.rotation.y = Math.atan2(dx, dz); walkAnim(n, 0.8, dt); }
  }
  // shoppers heading into your shop
  for (let i = shoppers.length - 1; i >= 0; i--) {
    const n = shoppers[i];
    if (n.wait > 0) { n.wait -= dt; continue; }
    if (!n.g.parent) scene.add(n.g);
    const p = n.g.position, dx = myShop.door.x - p.x, dz = myShop.door.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.7) { scene.remove(n.g); shoppers.splice(i, 1); n.arrive(); continue; }
    p.x += dx / d * 4 * dt; p.z += dz / d * 4 * dt; n.g.rotation.y = Math.atan2(dx, dz); walkAnim(n, 1, dt);
  }
  // sellers idle
  for (const b of blds) if (b.seller) {
    const s = b.seller, dist = Math.hypot(b.door.x - pp.x, b.door.z - pp.z);
    s.t += dt * 3;
    s.armR.rotation.z = dist < 10 ? 2.6 + Math.sin(s.t * 2) * 0.35 : 0;
    s.g.position.y = Math.abs(Math.sin(s.t)) * 0.04;
  }
  // camera + sun follow
  const tgt = new THREE.Vector3(pp.x, pp.y + 11, pp.z + 12.5);
  cam.position.lerp(tgt, 1 - Math.pow(0.002, dt));
  cam.lookAt(pp.x, 1.4, pp.z - 2.5);
  sun.position.set(pp.x + 18, 34, pp.z + 14); sun.target.position.set(pp.x, 0, pp.z);
  updateNear();
  renderer.render(scene, cam);
}

/* ---------- your shop: a 5-day product and pricing sim ---------- */
const SHOP_KEY = 'gf:town:v1';
let sh = {}; try { sh = JSON.parse(localStorage.getItem(SHOP_KEY)) || {}; } catch (e) {}
sh.best = sh.best || 0; sh.stars = sh.stars || 0; sh.weeks = sh.weeks || 0;
const saveShop = () => { try { localStorage.setItem(SHOP_KEY, JSON.stringify(sh)); } catch (e) {} };
const PRODUCTS = [
  { id: 'coffee', name: 'Coffee', ab: 'CO', color: '#7a4b2a', cost: 0.4, ref: 2, base: 120, e: 1.6, perish: true, step: 0.25 },
  { id: 'sand', name: 'Sandwiches', ab: 'SW', color: '#ea580c', cost: 3, ref: 7, base: 45, e: 1.4, perish: true, step: 0.5 },
  { id: 'snack', name: 'Snacks', ab: 'SN', color: '#f5b301', cost: 0.6, ref: 1.5, base: 140, e: 1.2, perish: false, step: 0.25 },
  { id: 'ice', name: 'Ice cream', ab: 'IC', color: '#db2777', cost: 1.2, ref: 4, base: 55, e: 1.5, perish: false, step: 0.25 },
  { id: 'flower', name: 'Flowers', ab: 'FL', color: '#15803d', cost: 6, ref: 15, base: 14, e: 1.8, perish: true, step: 1 },
  { id: 'charger', name: 'Phone chargers', ab: 'PC', color: '#1d4ed8', cost: 4, ref: 15, base: 9, e: 1.0, perish: false, step: 1 }
];
const RENT = 120, WAGES = 150, DAYS = 5, SHELF = 3, GOALS = [700, 1100, 1500];
const EVENTS = [null, null, { t: 'Heat wave! Ice cream sells 80% more today, hot coffee 30% less.', m: { ice: 1.8, coffee: 0.7 } }, { t: 'Rainy day. About 30% fewer shoppers walk by.', all: 0.7 }, { t: 'Street fair in town! Every product sells 40% more.', all: 1.4 }];
let run = null;
function newRun() {
  run = { day: 1, total: 0, inv: {}, last: {}, picks: {}, days: [] };
  PRODUCTS.forEach(p => run.picks[p.id] = { on: false, price: p.ref, qty: Math.round(p.base / 10) * 10 });
}
const onShelf = () => PRODUCTS.filter(p => run.picks[p.id].on);
const priceStr = v => '$' + v.toFixed(2);
function openShop() { if (!run || run.done) newRun(); renderShop(); showShop(); }
function shopFrame(title, body) {
  shopEl.innerHTML = `<header class="top"><button class="back" data-s="town" aria-label="Back to town">‹</button><h1>${esc(title)}</h1><span class="pill" title="Coins"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#f5b301" stroke="#b07d00"/></svg>${GF.coins()}</span></header><main>${body}</main>`;
}
function renderShop() {
  const ev = EVENTS[run.day - 1], n = onShelf().length;
  const bar = range5().map(i => `<i class="${i < run.days.length ? (run.days[i].net >= 0 ? 'd' : 'l') : i === run.day - 1 ? 'c' : ''}"></i>`).join('');
  const prods = PRODUCTS.map(p => {
    const k = run.picks[p.id], on = k.on, inv = run.inv[p.id] || 0, last = run.last[p.id];
    const margin = k.price - p.cost;
    return `<div class="prod${on ? ' on' : ''}"><div class="ph"><span class="ic" style="background:${p.color}">${p.ab}</span><span class="pn"><b>${esc(p.name)}</b><span>Costs you ${NW(priceStr(p.cost))} each · ${p.perish ? 'spoils overnight' : 'keeps on the shelf'}</span></span>
<button class="tog" data-s="tog" data-id="${p.id}" ${!on && n >= SHELF ? 'disabled' : ''}>${on ? 'On shelf' : 'Stock it'}</button></div>
${on ? `<div class="ctl"><label>Price<b id="pr-${p.id}">${priceStr(k.price)}</b><input class="rng" type="range" data-s="price" data-id="${p.id}" min="${(p.ref * 0.5).toFixed(2)}" max="${(p.ref * 2).toFixed(2)}" step="${p.step}" value="${k.price}"></label>
<div class="meta" id="mg-${p.id}">Gross margin per sale: <b>${NW(priceStr(margin))}</b> (${Math.round(margin / k.price * 100)}%)</div>
<div class="step"><span style="flex:1;font-weight:700;font-size:14px">Order today</span><button data-s="qty" data-id="${p.id}" data-d="-10" aria-label="Order 10 fewer">−</button><b>${k.qty}</b><button data-s="qty" data-id="${p.id}" data-d="10" aria-label="Order 10 more">+</button></div>
<div class="meta">${inv ? `<b>${inv}</b> left from yesterday · ` : ''}Order costs <b>${usd(k.qty * p.cost)}</b>${last ? ` · Yesterday: sold <b>${last.sold}</b> at ${priceStr(last.price)}${last.demand > last.sold ? `, ran out (${last.demand} wanted)` : ''}` : ''}</div></div>` : ''}</div>`;
  }).join('');
  shopFrame('Your shop', `<div class="kicker">Corner Market · Day ${run.day} of ${DAYS}</div>
<h2 style="font-size:26px;margin-bottom:6px">Stock your shelf</h2>
<div class="weekbar">${bar}</div>
<p style="margin:0 0 10px">Profit so far: <b>${usd(run.total)}</b>. Goal for the week: <b>${usd(GOALS[0])}</b> (${usd(GOALS[2])} for 3 stars).</p>
${ev ? `<div class="event"><b>Today:</b> ${esc(ev.t)}</div>` : ''}
<div class="note">Rent (${usd(RENT)}) and wages (${usd(WAGES)}) are due every day no matter what you sell. Pick up to ${SHELF} products.</div>
${prods}
<button class="cta" data-s="open" ${n ? '' : 'disabled'}>Open the shop · ${n} of ${SHELF} on the shelf</button>
<button class="cta alt" data-s="town">Back to town</button>`);
}
const range5 = () => [0, 1, 2, 3, 4];
function simulate() {
  const ev = EVENTS[run.day - 1] || {}, lines = [];
  let rev = 0, cogs = 0, waste = 0;
  for (const p of onShelf()) {
    const k = run.picks[p.id], onHand = (run.inv[p.id] || 0) + k.qty;
    const demand = Math.round(p.base * Math.pow(p.ref / k.price, p.e) * (ev.all || 1) * ((ev.m || {})[p.id] || 1) * (0.88 + Math.random() * 0.24));
    const sold = Math.min(demand, onHand), left = onHand - sold;
    rev += sold * k.price; cogs += sold * p.cost;
    if (p.perish) { waste += left * p.cost; run.inv[p.id] = 0; } else run.inv[p.id] = left;
    lines.push({ p, sold, demand, left, price: k.price, rev: sold * k.price, gp: sold * (k.price - p.cost) });
    run.last[p.id] = { sold, price: k.price, demand };
  }
  // products taken off the shelf keep their stock (non-perishable) for later
  const gp = rev - cogs, net = gp - waste - RENT - WAGES;
  return { rev, cogs, gp, waste, net, lines, sold: lines.reduce((a, l) => a + l.sold, 0) };
}
function openDay() {
  const r = simulate(); run.pending = r;
  showTown(); tipGone = true; $('tip').classList.add('hide');
  // walk the player to the door so the shop is in view
  const k = Math.max(4, Math.min(14, Math.round(r.sold / 25)));
  let arrived = 0;
  const bar = document.createElement('div'); bar.className = 'daybar';
  bar.innerHTML = `<span>Day ${run.day} · <span id="dayrev">$0</span></span><button>Skip</button>`;
  townEl.appendChild(bar);
  let shown = 0, done = false;
  const finishDay = () => { if (done) return; done = true; bar.remove(); shoppers.forEach(s => scene.remove(s.g)); shoppers = []; showReport(); };
  bar.querySelector('button').addEventListener('click', finishDay);
  for (let i = 0; i < k; i++) {
    const n = person({ shirt: rnd(SHIRTS), skin: rnd(SKINS), hair: rnd(HAIR), long: Math.random() < 0.4 });
    const ang = Math.random() * Math.PI - Math.PI / 2;
    n.g.position.set(myShop.door.x - 4 - Math.random() * 4, 0, myShop.door.z + Math.sin(ang) * 14);
    n.wait = i * 0.5;
    n.arrive = () => {
      arrived++;
      const add = r.rev / k; shown += add;
      const el = $('dayrev'); if (el) el.textContent = usd(shown);
      const [x, y] = toScreen(new THREE.Vector3(myShop.door.x, 3.2, myShop.door.z));
      const c = document.createElement('div'); c.className = 'cash'; c.textContent = '+' + usd(add); c.style.left = x + 'px'; c.style.top = y + 'px';
      labels.appendChild(c); setTimeout(() => c.remove(), 1300);
      GF.tone(true);
      if (arrived >= k) setTimeout(finishDay, 900);
    };
    shoppers.push(n);
  }
  // put the camera on the shop
  player.g.position.set(myShop.door.x - 3, 0, myShop.door.z + 3); player.g.rotation.y = -Math.PI / 2;
  setTimeout(finishDay, k * 500 + 9000);
}
function wf(rows) {
  let run2 = 0, max = 1;
  const bars = rows.map(([label, v, kind]) => { let a, b; if (kind === 'lvl') { a = Math.min(0, v); b = Math.max(0, v); run2 = v; } else { a = run2 - v; b = run2; run2 = a; } max = Math.max(max, Math.abs(a), Math.abs(b)); return { label, v, kind, a: Math.min(a, b), b: Math.max(a, b) }; });
  return `<div class="wf">${bars.map((x, i) => `<div class="wr ${x.kind === 'lvl' ? 'sub' : ''}"><span class="wl">${esc(x.label)}<em>${x.kind === 'cost' ? '−' : ''}${usd(x.v)}</em></span><span class="wt"><i class="k-${x.kind === 'lvl' ? (x.v < 0 ? 'cost' : 'lvl') : 'cost'}" style="left:${(Math.max(0, x.a) / max * 100).toFixed(1)}%;width:${Math.max(0.8, (Math.max(0, x.b) - Math.max(0, x.a)) / max * 100).toFixed(1)}%;animation-delay:${i * 90}ms"></i></span></div>`).join('')}</div>`;
}
function showReport() {
  const r = run.pending; run.pending = null;
  run.days.push(r); run.total += r.net;
  const tips = [];
  const best = r.lines.slice().sort((a, b) => b.gp - a.gp)[0];
  if (best) tips.push(`${best.p.name} earned the most gross profit: ${usd(best.gp)} from ${best.sold} sales at ${priceStr(best.price)}.`);
  r.lines.filter(l => l.demand > l.sold).forEach(l => tips.push(`You ran out of ${l.p.name}. About ${l.demand - l.sold} more customers wanted it. Order more, or raise the price.`));
  if (r.waste > 0) tips.push(`You threw away ${usd(r.waste)} of spoiled stock. Waste is a real cost even though nobody bought it.`);
  r.lines.filter(l => !l.p.perish && l.left > 0).forEach(l => tips.push(`${l.left} ${l.p.name.toLowerCase()} stay on the shelf as inventory. They aren’t an expense until they sell.`));
  if (r.net < 0) tips.push(`Rent and wages are fixed at ${usd(RENT + WAGES)} a day, so you need that much gross profit just to break even.`);
  const last = run.day >= DAYS;
  const rows = [['Revenue', r.rev, 'lvl'], ['Cost of goods sold', r.cogs, 'cost'], ['Gross profit', r.gp, 'lvl'], ['Spoiled stock', r.waste, 'cost'], ['Rent', RENT, 'cost'], ['Wages', WAGES, 'cost'], ['Net profit', r.net, 'lvl']];
  const prodRows = r.lines.map(l => `<div class="r in"><span>${esc(l.p.name)}: ${l.sold} × ${priceStr(l.price)}</span><span>${NW(usd(l.rev))}</span></div>`).join('');
  shopFrame('Day ' + run.day + ' results', `<div class="card result pop" style="text-align:left"><div class="kicker">Corner Market · Day ${run.day} of ${DAYS}</div>
<h2 style="font-size:28px;margin:4px 0 8px">${r.net >= 0 ? 'Profit' : 'Loss'}: ${usd(r.net)}</h2>
${wf(rows.filter(x => x[0] !== 'Spoiled stock' || r.waste > 0))}
<div class="pnl rep" style="--n:1">${prodRows}<div class="r sub"><span>Revenue</span><span>${usd(r.rev)}</span></div><div class="r in"><span>Cost of goods sold</span><span>${usd(r.cogs)}</span></div><div class="r sub"><span>Gross profit</span><span>${usd(r.gp)}</span></div>${r.waste > 0 ? `<div class="r in"><span>Spoiled stock</span><span>${usd(r.waste)}</span></div>` : ''}<div class="r in"><span>Rent</span><span>${usd(RENT)}</span></div><div class="r in"><span>Wages</span><span>${usd(WAGES)}</span></div><div class="r tot${r.net < 0 ? ' neg' : ''}"><span>Net profit</span><span>${usd(r.net)}</span></div></div>
${tips.map(t => `<div class="insight">${NW(esc(t))}</div>`).join('')}
<p>Week so far: <b>${usd(run.total)}</b></p></div>
<button class="cta" data-s="${last ? 'week' : 'next'}">${last ? 'See the week' : 'Plan day ' + (run.day + 1)}</button>`);
  showShop();
}
function showWeek() {
  run.done = true;
  const t = run.total, stars = GOALS.filter(g => t >= g).length;
  const better = stars > sh.stars;
  const reward = better ? (stars - sh.stars) * 25 : 0;
  sh.weeks++; sh.best = Math.max(sh.best, t); sh.stars = Math.max(sh.stars, stars); saveShop();
  if (reward) GF.addCoins(reward);
  shopFrame('Week done', `<div class="card result pop"><div class="big" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>
<h2>${usd(t)} profit this week</h2>
<p>${stars ? 'Your corner market made money. ' : 'Not quite profitable enough. '}Goals: ${GOALS.map(usd).join(' / ')}.</p>
<div class="weekbar">${run.days.map(d => `<i class="${d.net >= 0 ? 'd' : 'l'}" title="${usd(d.net)}"></i>`).join('')}</div>
<p style="color:var(--mute)">Best week: ${usd(sh.best)}${reward ? ` · +${reward} coins` : ''}</p>
<p>Price sets your margin, the order sets your waste, and rent and wages don’t care how the day went. That’s a P&amp;L from the inside.</p></div>
<button class="cta" data-s="again">Run another week</button><button class="cta alt" data-s="town">Back to town</button>`);
  if (stars) GF.tone('win');
}
shopEl.addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
  const a = b.dataset.s, id = b.dataset.id;
  if (a === 'town') return showTown();
  if (a === 'tog') { run.picks[id].on = !run.picks[id].on; return keepScroll(renderShop); }
  if (a === 'qty') { const k = run.picks[id]; k.qty = Math.max(0, Math.min(400, k.qty + +b.dataset.d)); return keepScroll(renderShop); }
  if (a === 'open') return openDay();
  if (a === 'next') { run.day++; renderShop(); window.scrollTo(0, 0); return; }
  if (a === 'week') return showWeek();
  if (a === 'again') { newRun(); renderShop(); window.scrollTo(0, 0); }
});
shopEl.addEventListener('input', e => {
  const t = e.target; if (t.dataset.s !== 'price') return;
  const p = PRODUCTS.find(x => x.id === t.dataset.id), k = run.picks[p.id];
  k.price = +(+t.value).toFixed(2);
  $('pr-' + p.id).textContent = priceStr(k.price);
  const m = k.price - p.cost; $('mg-' + p.id).innerHTML = `Gross margin per sale: <b>${priceStr(m)}</b> (${Math.round(m / k.price * 100)}%)`;
});
function keepScroll(fn) { const y = scrollY; fn(); scrollTo(0, y); }

/* ---------- start ---------- */
window.__townTest = { tp: (x, z) => player.g.position.set(x, 0, z), near: () => near && (near.sign) };
if (OK3D) {
  try {
    build(); hud();
    requestAnimationFrame(t => { last = t; loop(t); setTimeout(() => $('loading').classList.add('gone'), 300); });
  } catch (e) {
    OK3D = false; $('loading').textContent = 'The 3D town couldn’t start on this device. Opening the deal list…';
    setTimeout(() => { GF.desk(); showApp(); }, 1200);
  }
}
}
