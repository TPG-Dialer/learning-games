/* Plug-in puzzle 'whirl': a real-time whirlwind round for the 4 Disciplines of Execution.
   Urgent tasks stream into a queue. Staff on the whirlwind clear them; staff on the lead measure
   build the weekly lead score, which lifts the lag (the WIG) a week later. Too few on the whirlwind
   and guests walk out; too few on the lead and the WIG never moves. Optional event cards pause the
   clock and test a discipline (focus, leads, scoreboard, cadence).
   Puzzle fields: { type: 'whirl', prompt, weeks, rates: [arrivals per second, one per week], start, target,
     lagName, leadName, lift (lag gain per week at 100% of the lead goal), events: [[week, [ids…]]], hint, why }
   Registers window.GF_PUZZLES.whirl = { mount, summary } for engine.js. */
(function () {
  const WEEK = 5, DT = 0.1, CAP = 8, PER = 0.6, DROP = 0.03;   // seconds per week, tick, queue size, tasks/s per person, lag lost per walkout
  const TASKS = ['Phone call', 'Check-in', 'Leaky tap', 'Late taxi', 'Complaint', 'Lost key', 'Room swap', 'Email', 'Printer jam', 'Delivery'];
  const STAFF = [['Ana', '#e0115f'], ['Ben', '#2563eb'], ['Cy', '#ca8a04'], ['Dee', '#0d9488'], ['Eli', '#7c3aed']];
  const EVENTS = {
    wig2: { tag: 'Discipline 1 · Focus', text: 'The owner wants cost-cutting added as a second WIG.',
      a: ['Keep one WIG. Costs keep running in the whirlwind.', 'One WIG. The team still knows exactly what matters.', s => {}],
      b: ['Add it as a second WIG.', 'Lead effort is now split across two goals, so the guest score moves slower.', s => { s.mult *= 0.65; }] },
    lag: { tag: 'Discipline 2 · Leads', text: 'The guest score has barely moved. The owner wants to drop the lead measure.',
      a: ['Keep it, and check the team is actually doing the lead.', 'Right. The lag always moves after the lead. Stick with it.', s => { s.mult *= 1.1; }],
      b: ['Switch to a brand-new lead measure.', 'Starting over cost the team this week’s lead work, and the new habit is slower to build.', s => { s.lead = 0; s.mult *= 0.8; }] },
    conf: { tag: 'Discipline 4 · Cadence', text: 'A big conference books the hotel for the next two weeks. Everyone wants to skip the WIG session.',
      a: ['Keep the 20-minute WIG session, whirlwind stays out.', 'The rush is coming either way, but the team keeps its weekly commitments.', s => { s.spike = 2; }],
      b: ['Skip WIG sessions until it calms down.', 'The rush came, and without the weekly session the lead work quietly slipped.', s => { s.spike = 2; s.mult *= 0.7; }] },
    board: { tag: 'Discipline 3 · Scoreboard', text: 'The scoreboard is a spreadsheet nobody opens.',
      a: ['Let the team draw a big board by the staff room.', 'Now everyone can see if they’re winning in five seconds, and they push harder.', s => { s.mult *= 1.25; }],
      b: ['Email the spreadsheet every week.', 'More emails, still nobody looking. The team plays like nobody’s keeping score.', s => { s.mult *= 0.85; }] },
    block: { tag: 'Discipline 4 · Clear the path', text: 'Ana says the lead is blocked: housekeeping has no room checklist.',
      a: ['Marcus gets her the checklist this week.', 'Path cleared. Clearing blockers is the leader’s job in the WIG session.', s => { s.mult *= 1.15; }],
      b: ['Tell her to work around it.', 'She tried. Half the lead work got skipped.', s => { s.mult *= 0.8; }] }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const css = `
.wh{position:relative;display:grid;gap:10px;margin-bottom:8px;user-select:none;-webkit-user-select:none}
.wh .sb{background:#0b1f4b;color:#fff;border-radius:16px;padding:12px 14px;display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}
.wh .sb .wk{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;font:700 13px "Red Hat Display",sans-serif;color:#9fb3d9}
.wh .sb .wk i{flex:1;height:6px;margin:0 10px;border-radius:9px;background:#24305a;position:relative;overflow:hidden}
.wh .sb .wk s{position:absolute;inset:0 auto 0 0;background:#ffd166;border-radius:9px}
.wh .sb span{display:block;font-size:12px;color:#9fb3d9}
.wh .sb b{font:800 26px ui-monospace,monospace;color:#ffd166;font-variant-numeric:tabular-nums;line-height:1.1}
.wh .sb em{font-style:normal;font-size:12px;color:#c8d3ec}
.wh .sb .lb{height:8px;border-radius:9px;background:#24305a;margin-top:4px;overflow:hidden;position:relative}
.wh .sb .lb s{position:absolute;inset:0 auto 0 0;background:#22c55e;border-radius:9px;transition:width .1s linear}
.wh .q{background:var(--card);border:2px solid var(--line);border-radius:16px;padding:10px 12px}
.wh .q.hot{border-color:var(--bad);animation:whpulse .5s}
.wh .qh{display:flex;justify-content:space-between;font:700 13px "Red Hat Display",sans-serif;margin-bottom:6px}
.wh .qh b{color:var(--bad)}
.wh .slots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-height:62px}
.wh .tk{font:600 11.5px "Red Hat Text",sans-serif;background:var(--badbg);color:var(--ink);border-radius:8px;padding:6px 4px;text-align:center;animation:whin .25s ease-out;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wh .tk.old{background:#c2410c;color:#fff}
.wh .lanes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.wh .lane{border-radius:16px;padding:8px;min-height:112px;border:2px dashed var(--line)}
.wh .lane.w{background:light-dark(#fff1ea,#2a1408)}.wh .lane.l{background:light-dark(#e9f8ee,#0d2a19)}
.wh .lane h4{margin:0 0 6px;font:700 13px "Red Hat Display",sans-serif}
.wh .lane h4 small{display:block;font:500 11.5px "Red Hat Text",sans-serif;color:var(--mute)}
.wh .ppl{display:flex;flex-wrap:wrap;gap:6px}
.wh .pp{width:50px;min-height:58px;border:0;border-radius:12px;background:var(--card);box-shadow:0 2px 0 var(--line);display:grid;justify-items:center;align-content:center;gap:2px;font:600 11px "Red Hat Text",sans-serif;color:var(--ink);padding:4px 0;transition:transform .12s}
.wh .pp:active{transform:scale(.92)}
.wh .pp i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;font:800 12px "Red Hat Display",sans-serif;font-style:normal}
.wh .lane.w .pp i{animation:whspin 1.2s linear infinite}
.wh .ctl{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:13px;color:var(--mute)}
.wh .ctl button{min-height:44px;padding:0 14px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:700 14px "Red Hat Display",sans-serif}
.wh .go{min-height:52px;border:0;border-radius:14px;background:var(--acc);color:#fff;font:700 17px "Red Hat Display",sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.wh .how{margin:0;font-size:14px;color:var(--mute)}
.wh .toast{position:absolute;left:50%;top:84px;transform:translateX(-50%);background:#0b1f4b;color:#fff;font:700 13px "Red Hat Display",sans-serif;padding:6px 12px;border-radius:99px;pointer-events:none;animation:whtoast 1.6s forwards;white-space:nowrap;z-index:3}
.wh .ev{position:absolute;inset:0;background:color-mix(in srgb,var(--bg) 88%,transparent);display:grid;place-items:center;z-index:4;padding:6px;border-radius:16px}
.wh .card2{background:var(--card);border:2px solid var(--acc);border-radius:18px;padding:16px;width:100%;box-shadow:0 10px 30px rgba(0,0,0,.2);animation:whin .25s ease-out}
.wh .card2 span{font:700 12px "Red Hat Display",sans-serif;color:var(--acc)}
.wh .card2 p{margin:4px 0 10px;font-weight:600;font-size:16px}
.wh .card2 button{display:block;width:100%;min-height:48px;margin-top:8px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:600 15px "Red Hat Text",sans-serif;text-align:left;padding:8px 12px}
.wh .card2 .fb{padding:10px 12px;border-radius:12px;font-weight:500}
.wh .card2 .fb.good{background:var(--okbg)}.wh .card2 .fb.bad{background:var(--badbg)}
.whs{display:grid;gap:4px;margin-bottom:10px}
.whs .r{display:grid;grid-template-columns:4.5em minmax(0,1fr) 2.5em;gap:8px;align-items:center;font-size:13px}
.whs .r i{height:10px;border-radius:9px;background:var(--line);position:relative;overflow:hidden}
.whs .r s{position:absolute;inset:0 auto 0 0;border-radius:9px}
.whs .whtop{display:flex;justify-content:space-between;font:700 15px "Red Hat Display",sans-serif;margin-bottom:4px}
@keyframes whin{from{transform:scale(.6);opacity:0}}
@keyframes whpulse{50%{transform:scale(1.02)}}
@keyframes whspin{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes whtoast{0%{opacity:0;transform:translate(-50%,6px)}12%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.wh *{animation:none!important;transition:none!important}}`;
  function addCss() { if (document.getElementById('whcss')) return; const s = document.createElement('style'); s.id = 'whcss'; s.textContent = css; document.head.appendChild(s); }

  function mount(el, p, api) {
    addCss();
    const weeks = p.weeks || 12, goal = 5;               // lead goal per week = one full person
    const s = {
      t: 0, wk: 0, run: false, paused: false, q: [], acc: 0, pool: 0, lead: 0, lag: p.start, pend: 0, drops: 0,
      mult: 1, spike: 0, nid: 0, hist: [], leadT: 0, totalT: 0, lane: STAFF.map(() => 'w'), said: 0, events: {}
    };
    (p.events || []).forEach(([w, ids]) => { s.events[w] = pick(ids); });
    const nL = () => s.lane.filter(x => x === 'l').length;
    const lagFmt = v => v.toFixed(2);

    el.innerHTML = `<div class="wh">
<div class="sb"><div class="wk"><em class="wn" style="color:#fff;font-size:13px">Week 1 of ${weeks}</em><i><s class="wp" style="width:0"></s></i><span class="pz"></span></div>
<div><span>${esc(p.lagName || 'Lag')} (WIG)</span><b class="lg">${lagFmt(s.lag)}</b><em>target ${lagFmt(p.target)}</em></div>
<div><span>${esc(p.leadName || 'Lead')} this week</span><b class="ld">0/${goal}</b><div class="lb"><s class="lbs" style="width:0"></s></div></div></div>
<div class="q"><div class="qh"><span>The whirlwind</span><span class="qn">0/${CAP} waiting</span></div><div class="slots"></div></div>
<div class="lanes"><div class="lane w"><h4>On the whirlwind<small>clear urgent tasks</small></h4><div class="ppl pw"></div></div>
<div class="lane l"><h4>On the lead measure<small>move the WIG</small></h4><div class="ppl pl"></div></div></div>
<div class="ctl"><span class="tm">Tap a person to move them.</span><button class="ps" hidden>Pause</button></div>
<p class="how">Everyone starts on the whirlwind. Keep the queue from overflowing (guests walk out) while protecting enough time for the lead measure to reach the target by week ${weeks}.</p>
<button class="go">Start the season</button></div>`;
    const $ = c => el.querySelector(c), wh = $('.wh');

    function drawPeople() {
      const b = (i) => `<button class="pp" data-i="${i}" aria-label="${STAFF[i][0]}: ${s.lane[i] === 'w' ? 'on the whirlwind. Tap to move to the lead measure' : 'on the lead measure. Tap to move to the whirlwind'}"><i style="background:${STAFF[i][1]}">${STAFF[i][0][0]}</i>${STAFF[i][0]}</button>`;
      $('.pw').innerHTML = STAFF.map((_, i) => s.lane[i] === 'w' ? b(i) : '').join('');
      $('.pl').innerHTML = STAFF.map((_, i) => s.lane[i] === 'l' ? b(i) : '').join('');
      $('.tm').textContent = `${nL() * 20}% of the team on the lead measure`;
    }
    function drawQueue() {
      const box = $('.slots'), ids = new Set(s.q.map(x => x.id));
      [...box.children].forEach(c => { if (!ids.has(+c.dataset.id)) c.remove(); });
      const have = new Set([...box.children].map(c => +c.dataset.id));
      s.q.forEach(x => { if (!have.has(x.id)) { const d = document.createElement('div'); d.className = 'tk'; d.dataset.id = x.id; d.textContent = x.n; box.appendChild(d); } });
      [...box.children].forEach(c => { const x = s.q.find(y => y.id === +c.dataset.id); c.classList.toggle('old', !!x && s.t - x.at > 3); });
      $('.qn').textContent = `${s.q.length}/${CAP} waiting`;
    }
    function drawBoard() {
      $('.wn').textContent = `Week ${Math.min(s.wk + 1, weeks)} of ${weeks}`;
      $('.wp').style.width = (100 * Math.min(1, s.t / (weeks * WEEK))).toFixed(1) + '%';
      $('.lg').textContent = lagFmt(s.lag);
      $('.ld').textContent = `${Math.floor(s.lead)}/${goal}`;
      $('.lbs').style.width = Math.min(100, 100 * s.lead / goal).toFixed(1) + '%';
    }
    function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; wh.appendChild(d); setTimeout(() => d.remove(), 1700); }

    el.addEventListener('click', e => {
      const pp = e.target.closest('.pp');
      if (pp && s.run) { const i = +pp.dataset.i; s.lane[i] = s.lane[i] === 'w' ? 'l' : 'w'; drawPeople(); return; }
      if (pp && !s.run) { const i = +pp.dataset.i; s.lane[i] = s.lane[i] === 'w' ? 'l' : 'w'; drawPeople(); return; }
      if (e.target.closest('.go')) return start();
      if (e.target.closest('.ps')) { s.paused = !s.paused; $('.ps').textContent = s.paused ? 'Resume' : 'Pause'; return; }
    });

    let timer = null;
    function start() {
      s.run = true; $('.go').remove(); $('.how').remove(); $('.ps').hidden = false; api.hideHint();
      try { wh.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
      api.say(p.open || 'Here comes the week. Don’t let the whirlwind eat the goal!', 'talk');
      timer = setInterval(tick, DT * 1000);
    }
    function stop() { clearInterval(timer); timer = null; }

    function tick() {
      if (!el.isConnected) return stop();
      if (s.paused || s.card) return;
      s.t += DT; s.totalT += DT; s.leadT += nL() * DT / STAFF.length;
      const rate = (p.rates[s.wk] || 2) * (s.spike ? 1.35 : 1);
      s.acc += rate * DT * (0.5 + Math.random());
      while (s.acc >= 1) { s.acc -= 1; s.q.push({ n: pick(TASKS), at: s.t, id: ++s.nid }); }
      const nW = STAFF.length - nL();
      s.pool += nW * PER * DT;
      while (s.pool >= 1 && s.q.length) { s.pool -= 1; s.q.shift(); }
      if (!s.q.length) s.pool = Math.min(s.pool, 0.5);
      let dropped = 0;
      while (s.q.length > CAP) { s.q.shift(); s.drops++; s.lag -= DROP; dropped++; }
      if (dropped) {
        $('.q').classList.remove('hot'); void $('.q').offsetWidth; $('.q').classList.add('hot');
        if (s.t - s.said > 2.5) { s.said = s.t; api.say(pick(['A guest just walked out!', 'The line is out the door!', 'We’re drowning at the front desk!']), api.bad); api.tone(false); }
      }
      s.lead += nL() * DT * s.mult;
      if (s.t >= (s.wk + 1) * WEEK - 1e-6) endWeek();
      drawQueue(); drawBoard();
    }
    function endWeek() {
      const ratio = Math.min(s.lead / goal, 2);
      s.lag += s.pend;                                    // last week's lead shows up in the lag now
      s.pend = (p.lift || 0.05) * ratio;
      s.hist.push(s.lead);
      toast(s.lead >= goal ? `Week ${s.wk + 1}: lead goal hit` : `Week ${s.wk + 1}: lead ${Math.floor(s.lead)} of ${goal}`);
      if (s.lead >= goal && s.t - s.said > 1) { s.said = s.t; api.say(pick(['Lead goal hit! The score will follow.', 'That’s a winning week.', 'The team is on it!']), api.ok); }
      s.lead = 0; s.wk++;
      if (s.spike) s.spike--;
      if (s.wk >= weeks) return finish();
      const id = s.events[s.wk + 1];
      if (id) showEvent(id);
    }
    function showEvent(id) {
      const ev = EVENTS[id]; s.card = true; api.tone(true);
      const opts = Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'];
      const box = document.createElement('div'); box.className = 'ev';
      box.innerHTML = `<div class="card2" role="dialog" aria-label="${esc(ev.tag)}"><span>Week ${s.wk + 1} · ${esc(ev.tag)}</span><p>${esc(ev.text)}</p>${opts.map(k => `<button data-k="${k}">${esc(ev[k][0])}</button>`).join('')}</div>`;
      wh.appendChild(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.k === 'go') { box.remove(); s.card = false; return; }
        const k = b.dataset.k, good = k === 'a'; ev[k][2](s);
        api.say(good ? 'Good call, coach.' : 'Hmm, I’m not sure that helped…', good ? api.ok : api.bad); api.tone(good);
        box.querySelector('.card2').innerHTML = `<span>${esc(ev.tag)}</span><div class="fb ${good ? 'good' : 'bad'}">${esc(ev[k][1])}</div><button data-k="go" style="text-align:center;font-weight:700">Back to the game</button>`;
        s.log = (s.log || []).concat([[ev.tag, good]]);
      });
    }
    function finish() {
      stop(); s.lag += s.pend; s.pend = 0; drawBoard();
      const ok = s.lag >= p.target - 1e-9, pct = Math.round(100 * s.leadT / s.totalT);
      const extra = `${p.lagName || 'Score'} finished at ${lagFmt(s.lag)} (target ${lagFmt(p.target)}). On average ${pct}% of the team’s time went to the lead measure, and ${s.drops} guest${s.drops === 1 ? '' : 's'} walked out.`;
      api.done(ok, extra, ok ? (p.winLine || 'We hit the WIG and kept the hotel running!') : (p.loseLine || 'The whirlwind won this round.'),
        { lag: s.lag, hist: s.hist, goal, drops: s.drops, pct, log: s.log || [] });
    }
    drawPeople(); drawQueue(); drawBoard();
  }

  function summary(p, d) {
    if (!d) return '';
    const max = Math.max(d.goal * 2, ...d.hist);
    return `<div class="whs"><div class="whtop"><span>${esc(p.lagName || 'Lag')}: ${d.lag.toFixed(2)}</span><span>${d.drops} walked out</span></div>
${d.hist.map((v, i) => `<div class="r"><span>Week ${i + 1}</span><i><s style="width:${(100 * v / max).toFixed(1)}%;background:${v >= d.goal ? 'var(--ok)' : 'var(--bad)'}"></s></i><span>${Math.floor(v)}/${d.goal}</span></div>`).join('')}
${d.log.map(([t, g]) => `<div class="r" style="grid-template-columns:1fr auto"><span>${esc(t)}</span><span>${g ? 'Good call' : 'Costly'}</span></div>`).join('')}</div>`;
  }

  window.GF_PUZZLES = Object.assign(window.GF_PUZZLES || {}, { whirl: { mount, summary } });
})();
