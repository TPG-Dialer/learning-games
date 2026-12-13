/* "Explain it more": a full-screen reader that explains a level's concept in more depth.
   Used by engine.js games and by Cargo Line. Content lives with each subject:
     deep: [ { h: 'Heading', p: ['paragraph', ...], li: ['bullet', ...], ex: { cols: ['', '2025'], rows: [['Revenue', '$460K', 'sub'], ...] }, note: 'tip' } ]
   Text may use **bold**. Row style: '' | 'in' (indented) | 'sub' (subtotal) | 'tot' (bottom line).
   window.GFDeep.open({ kicker, title, sections, ask: { game, concept, summary, question } })
   The "Ask Claude" button opens Claude with a ready-made question about this concept (never the answer). */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const css = `
.gfdeep{position:fixed;inset:0;z-index:40;background:rgba(10,12,20,.55);display:flex;align-items:flex-end;justify-content:center;animation:gfdin .18s ease-out}
.gfdeep .gfd-pane{background:var(--card,#fff);color:var(--ink,#1a1d29);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.25);-webkit-overflow-scrolling:touch}
.gfdeep .gfd-kick{font:700 12px "Red Hat Display",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--acc,#e0115f)}
.gfdeep h2{font:800 23px "Red Hat Display",system-ui,sans-serif;margin:2px 0 10px;line-height:1.2}
.gfdeep h3{font:800 17px "Red Hat Display",system-ui,sans-serif;margin:18px 0 6px;display:flex;gap:8px;align-items:center}
.gfdeep h3 i{font-style:normal;flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:var(--acc,#e0115f);color:#fff}
.gfdeep p,.gfdeep li{font-size:16px;line-height:1.5;margin:0 0 8px}
.gfdeep ul{margin:0 0 8px;padding-left:20px}
.gfdeep .gfd-ex{border:2px solid var(--line,#dde1ea);border-radius:12px;margin:6px 0 10px;overflow:hidden;font-size:15px}
.gfdeep .gfd-ex div{display:flex;justify-content:space-between;gap:10px;padding:7px 12px;border-top:1px solid var(--line,#dde1ea)}
.gfdeep .gfd-ex div:first-child{border-top:0}
.gfdeep .gfd-ex .gfd-hd{font-weight:700;color:var(--mute,#5b6478);font-size:13px;background:rgba(127,127,127,.08)}
.gfdeep .gfd-ex .gfd-in span:first-child{padding-left:14px;color:var(--mute,#5b6478)}
.gfdeep .gfd-ex .gfd-sub{font-weight:700}
.gfdeep .gfd-ex .gfd-tot{font-weight:800;background:rgba(22,163,74,.12)}
.gfdeep .gfd-ex span:first-child{flex:1 1 55%}.gfdeep .gfd-ex span:last-child{text-align:right;flex:0 1 auto;font-variant-numeric:tabular-nums}
.gfdeep .gfd-tip{background:rgba(234,179,8,.16);border-radius:12px;padding:10px 12px;font-size:15px;margin:6px 0 10px}
.gfdeep .gfd-btns{display:flex;flex-direction:column;gap:10px;margin-top:18px}
.gfdeep .gfd-btns a,.gfdeep .gfd-btns button{display:block;text-align:center;min-height:50px;border-radius:14px;font:700 16px "Red Hat Display",system-ui,sans-serif;padding:13px 16px;text-decoration:none;cursor:pointer;border:0}
.gfdeep .gfd-go{background:var(--acc,#e0115f);color:#fff}
.gfdeep .gfd-ask{background:transparent;color:var(--ink,#1a1d29);border:2px solid var(--line,#dde1ea)!important}
.gfdeep .gfd-x{position:sticky;top:0;float:right;width:40px;height:40px;border-radius:50%;border:0;background:rgba(127,127,127,.15);color:inherit;font-size:22px;line-height:1;cursor:pointer}
.gfdeep .gfd-small{display:block;color:var(--mute,#5b6478);font-size:13px;text-align:center;margin-top:-2px}
.gfdeep-btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:999px;border:2px solid var(--line,#dde1ea);background:var(--card,#fff);color:var(--ink,#1a1d29);font:700 15px "Red Hat Display",system-ui,sans-serif;cursor:pointer;margin:4px 0 8px}
.gfdeep-btn.light{background:rgba(255,255,255,.7);color:#1a1d29;border-color:rgba(0,0,0,.15)}
@keyframes gfdin{from{opacity:0}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Parts render in the order they are written in the section object, so an example can come before or after its text. */
  function section(s, i) {
    let h = s.h ? `<h3><i>${i + 1}</i>${md(s.h)}</h3>` : '';
    Object.keys(s).forEach(k => {
      const v = s[k];
      if (k === 'p' || k === 'after') v.forEach(p => { h += `<p>${md(p)}</p>`; });
      else if (k === 'li') h += `<ul>${v.map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
      else if (k === 'note') h += `<div class="gfd-tip">${md(v)}</div>`;
      else if (k === 'ex') {
        const hd = v.cols ? `<div class="gfd-hd">${v.cols.map(c => `<span>${md(c)}</span>`).join('')}</div>` : '';
        h += `<div class="gfd-ex">${hd}${v.rows.map(r => `<div class="${r[2] ? 'gfd-' + r[2] : ''}"><span>${md(r[0])}</span><span>${md(r[1])}</span></div>`).join('')}</div>`;
      }
    });
    return h;
  }
  function askUrl(a) {
    if (!a) return '';
    const q = `I'm learning this in a game called ${a.game}. The concept is "${a.concept}".` +
      (a.summary ? ` The game explains it like this: ${a.summary}` : '') +
      (a.question ? `\n\nI'm stuck on this question: "${a.question}" Please don't just give me the answer.` : '') +
      `\n\nExplain it to me simply, like I'm new to this, with a small example that uses whole numbers. Then ask me one question to check I understand.`;
    return 'https://claude.ai/new?q=' + encodeURIComponent(q);
  }
  let open = null;
  function close() { if (open) { open.remove(); open = null; document.body.style.overflow = ''; } }
  window.GFDeep = {
    open(o) {
      close();
      const m = document.createElement('div'); m.className = 'gfdeep'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      const url = askUrl(o.ask);
      m.innerHTML = `<div class="gfd-pane"><button class="gfd-x" data-d="x" aria-label="Close">×</button>
${o.kicker ? `<div class="gfd-kick">${esc(o.kicker)}</div>` : ''}<h2>${md(o.title)}</h2>
${(o.sections || []).map(section).join('')}
<div class="gfd-btns"><button class="gfd-go" data-d="x">Got it</button>${url ? `<a class="gfd-ask" href="${esc(url)}" target="_blank" rel="noopener">Still stuck? Ask Claude</a><small class="gfd-small">Opens Claude with a question about this idea filled in</small>` : ''}</div></div>`;
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-d="x"]')) close(); });
      document.body.appendChild(m); document.body.style.overflow = 'hidden'; open = m;
      m.querySelector('.gfd-pane').scrollTop = 0;
    },
    close,
    isOpen: () => !!open,
    button: (attrs, label, light) => `<button type="button" class="gfdeep-btn${light ? ' light' : ''}" ${attrs}>📖 ${esc(label || 'Explain it more')}</button>`
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
