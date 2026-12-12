/* Game Factory calculator: a floating button and slide-up keypad.
   While it is open, tapping any element with data-num drops that number in.
   Pages control it with window.GFCalc: show(bool), setTarget({unit} | null).
   "Use answer" fires a 'gf-calc-use' event with detail = the value. */
{
const css = `
.gfc-fab{position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(150px + env(safe-area-inset-bottom));z-index:4;width:58px;height:58px;border-radius:50%;background:#0b1f4b;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:grid;place-items:center;border:3px solid #fff}
.gfc-fab svg{width:26px;height:26px}
.gfc-fab[hidden],.gfc[hidden]{display:none}
.gfc{position:fixed;left:0;right:0;bottom:0;z-index:40;max-width:560px;margin:0 auto;background:#0b1f4b;color:#fff;border-radius:20px 20px 0 0;padding:10px 12px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.35);animation:gfcup .2s ease-out;font-family:"Red Hat Text",system-ui,sans-serif}
@keyframes gfcup{from{transform:translateY(100%)}}
.gfc-top{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.gfc-top span{flex:1;font-size:13px;color:#c9d3ec}
.gfc-top button{min-height:36px;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;font-weight:700;font-size:14px;border:0}
.gfc-disp{background:#fff;color:#0f172a;border-radius:12px;padding:6px 12px;text-align:right;margin-bottom:8px;min-height:72px}
.gfc-exp{font-size:16px;color:#5b6478;min-height:22px;overflow-wrap:anywhere}
.gfc-res{font:800 32px "Red Hat Display",system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.gfc-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.gfc-keys button{min-height:48px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 20px "Red Hat Display",system-ui,sans-serif}
.gfc-keys button.op{background:rgba(255,255,255,.24)}
.gfc-keys button.eq{background:#e0115f}
.gfc-keys button:active{background:rgba(255,255,255,.35)}
.gfc-use{display:block;width:100%;margin-top:8px;min-height:48px;border-radius:12px;border:0;background:#15803d;color:#fff;font:700 17px "Red Hat Display",system-ui,sans-serif}
.gfc-on [data-num]{outline:2px dashed #e0115f;outline-offset:2px;border-radius:4px;cursor:copy}
body.gfc-open{padding-bottom:420px}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="3"/><rect x="7" y="5" width="10" height="4" rx="1"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" stroke-width="3" stroke-linecap="round"/></svg>';
const fab = document.createElement('button'); fab.className = 'gfc-fab'; fab.innerHTML = icon; fab.setAttribute('aria-label', 'Calculator'); fab.hidden = true;
const pan = document.createElement('div'); pan.className = 'gfc'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Calculator');
const KEYS = ['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '%', '+', '='];
pan.innerHTML = `<div class="gfc-top"><span>Tip: tap any number on the page to add it.</span><button data-c="close">Close</button></div>
<div class="gfc-disp"><div class="gfc-exp" id="gfc-exp"></div><div class="gfc-res" id="gfc-res">0</div></div>
<div class="gfc-keys">${KEYS.map(k => `<button data-k="${k}" class="${'÷×−+%()'.includes(k) ? 'op' : k === '=' ? 'eq' : ''}" ${k === '=' ? 'style="grid-column:1/-1"' : ''} aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>
<button class="gfc-use" data-c="use" hidden>Use this answer</button>`;
document.body.appendChild(fab); document.body.appendChild(pan);
let exp = '', last = '', target = null, visible = false;
const $e = pan.querySelector('#gfc-exp'), $r = pan.querySelector('#gfc-res'), $use = pan.querySelector('[data-c=use]');
function evalExp(s) {
  let t = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
  if (!t || /[^0-9+\-*/(). ]/.test(t)) return null;
  const open = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
  if (open > 0) t += ')'.repeat(open);
  try { const v = Function('return (' + t + ')')(); return typeof v === 'number' && isFinite(v) ? v : null; } catch (e) { return null; }
}
const fmt = v => (Math.round(v * 1e6) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 6 });
function draw() {
  $e.textContent = exp ? exp : last;
  const v = evalExp(exp);
  $r.textContent = exp ? (v === null ? '…' : fmt(v)) : '0';
  $use.hidden = !target || v === null;
  if (target && v !== null) $use.textContent = 'Use ' + useVal(v) + ' as my answer';
}
function useVal(v) {
  if (target && target.unit === '%' && Math.abs(v) <= 1.5 && v !== 0) v *= 100;
  const r = Math.round(v * 100) / 100;
  return (target && (target.unit === '$K' || target.unit === '$') ? '$' : '') + r + (target && target.unit === '%' ? '%' : target && target.unit === '$K' ? 'K' : '');
}
function rawUse(v) { if (target && target.unit === '%' && Math.abs(v) <= 1.5 && v !== 0) v *= 100; return Math.round(v * 100) / 100; }
function press(k) {
  if (k === 'C') { exp = ''; last = ''; }
  else if (k === '⌫') exp = exp.slice(0, -1);
  else if (k === '=') { const v = evalExp(exp); if (v !== null) { last = exp + ' ='; exp = String(Math.round(v * 1e6) / 1e6); } }
  else exp += k;
  draw();
}
function insert(n) {
  if (exp && /[0-9.%)]$/.test(exp)) exp += '+';
  exp += n; draw();
  try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
}
function open() { pan.hidden = false; fab.hidden = true; document.body.classList.add('gfc-on', 'gfc-open'); draw(); }
function close() { pan.hidden = true; fab.hidden = !visible; document.body.classList.remove('gfc-on', 'gfc-open'); }
fab.addEventListener('click', open);
pan.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) return press(b.dataset.k);
  if (b.dataset.c === 'close') return close();
  if (b.dataset.c === 'use') { const v = evalExp(exp); if (v === null) return; window.dispatchEvent(new CustomEvent('gf-calc-use', { detail: rawUse(v) })); close(); }
});
// While open, a tap on a number on the page adds it instead of doing its normal job.
document.addEventListener('click', e => {
  if (pan.hidden) return;
  const n = e.target.closest('[data-num]');
  if (!n || pan.contains(n)) return;
  e.preventDefault(); e.stopPropagation();
  insert(n.dataset.num);
}, true);
addEventListener('keydown', e => {
  if (pan.hidden) return;
  const map = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'close' };
  const k = map[e.key] || e.key;
  if (k === 'close') return close();
  if (KEYS.includes(k)) { e.preventDefault(); press(k); }
});
/* Wrap numbers in already-escaped HTML so they can be tapped into the calculator. */
const wrap = html => String(html).replace(/(?<![#\w.])\$?(\d[\d,]*(?:\.\d+)?)[KM%]?/g, (m, num) => `<span data-num="${num.replace(/,/g, '')}">${m}</span>`);
window.GFCalc = {
  show(v) { visible = !!v; if (!v) close(); else if (pan.hidden) fab.hidden = false; },
  setTarget(t) { target = t || null; draw(); },
  wrap
};
}
