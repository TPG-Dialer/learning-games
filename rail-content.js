/* Cargo Line content: levels (each teaches one P&L idea) and question generators.
   Questions are built from the player's own quarter when possible, otherwise from a made-up railroad. */
(function () {
const K = RailSim.K;
const T = (id, name, x, y, size) => ({ id, name, x, y, size });
const r1 = v => Math.round(v * 10) / 10;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = v => (v < 0 ? '−' : '') + '$' + Math.abs(r1(v)).toLocaleString('en-US') + 'K';

const LEVELS = [
  { id: 'revenue', title: 'First Line', concept: 'Revenue', color: '#f59e0b',
    teach: 'Revenue is what customers pay you. On a railroad it’s simple: <b>tons carried × miles × the freight rate</b>. Our rate is <b>$10 per ton-mile</b>, so a full 40-ton train on a 60-mile run brings in $24K.',
    goalText: 'Bring in <b>$120K of revenue</b> in one quarter', quarters: 3, cash: 360,
    goal: p => ({ met: p.rev >= 120, now: p.rev, need: 120, label: 'Revenue' }),
    live: g => g.cur.rev,
    towns: [T('mil', 'Millbrook', 280, 330, 3), T('ash', 'Ashford', 640, 920, 3), T('pin', 'Pine Bluff', 470, 470, 1)],
    tutorial: true },
  { id: 'contrib', title: 'Long Haul, Short Hop', concept: 'Contribution', color: '#22c55e',
    teach: 'Every trip burns fuel and pays a crew: <b>$2K crew + $120 of fuel per mile</b>. Revenue minus those trip costs is your <b>contribution</b>. A short hop can bring in revenue and still lose money on every run.',
    goalText: 'Make <b>$170K of contribution</b> (revenue − fuel & crew) in one quarter', quarters: 4, cash: 720,
    goal: p => ({ met: p.contrib >= 170, now: p.contrib, need: 170, label: 'Contribution' }),
    live: g => g.cur.rev - g.cur.trip,
    towns: [T('red', 'Redwater', 200, 240, 2), T('cop', 'Copper Hill', 360, 400, 2), T('lar', 'Larkfield', 760, 360, 1), T('sto', 'Stonebridge', 240, 980, 2), T('fai', 'Fairhaven', 800, 1110, 3)] },
  { id: 'fixed', title: 'The Overhead Train', concept: 'Fixed costs & breakeven', color: '#38bdf8',
    teach: 'Some costs show up whether trains run or not: <b>track upkeep, train maintenance and the head office</b>. These are <b>fixed costs</b>. You break even when contribution covers them. What’s left is <b>cash profit (EBITDA)</b>.',
    goalText: 'Reach <b>$60K of cash profit (EBITDA)</b> in one quarter, after $60K of head office costs', quarters: 4, cash: 650, overhead: 60,
    goal: p => ({ met: p.ebitda >= 60, now: p.ebitda, need: 60, label: 'EBITDA' }),
    towns: [T('gle', 'Glenrock', 180, 200, 3), T('wes', 'Westmoor', 300, 330, 1), T('hol', 'Hollow Creek', 820, 260, 2), T('ive', 'Ironvale', 520, 700, 2), T('bay', 'Baymouth', 180, 1120, 3), T('elm', 'Elmstead', 840, 1060, 1)] },
  { id: 'capex', title: 'Buying Iron', concept: 'Capex & depreciation', color: '#a78bfa',
    teach: 'A $150K train isn’t an expense the day you buy it. It’s an <b>asset</b> that works for 10 quarters, so the P&L charges <b>$15K a quarter of depreciation</b> instead (track: 20 quarters). Cash drops all at once; profit feels it slowly.',
    goalText: 'Earn <b>$80K of operating profit</b> (after depreciation) in one quarter', quarters: 4, cash: 950, overhead: 60,
    goal: p => ({ met: p.ebit >= 80, now: p.ebit, need: 80, label: 'Operating profit' }),
    towns: [T('cal', 'Caldwell', 160, 260, 3), T('nor', 'Northgate', 760, 180, 2), T('mar', 'Marsh End', 470, 560, 1), T('cro', 'Crossfield', 830, 760, 3), T('sum', 'Summit Falls', 200, 900, 2), T('har', 'Harlow', 560, 1180, 2)] },
  { id: 'debt', title: 'Borrowed Steam', concept: 'Debt & interest', color: '#f43f5e',
    teach: 'Short on cash? The bank will lend up to $600K at <b>3% a quarter</b>. Interest sits <b>below operating profit</b>: it’s a cost of how you paid, not of running trains. Rates can rise, so watch how many times your profit covers the interest.',
    goalText: 'Make <b>$60K of net profit</b> (after interest) in one quarter', quarters: 5, cash: 220, overhead: 50, loans: 600, rate: 0.03,
    goal: p => ({ met: p.net >= 60, now: p.net, need: 60, label: 'Net profit' }),
    events: [{ q: 3, type: 'rate', to: 0.06, text: 'The bank doubled its rate to <b>6% a quarter</b>. Your interest line just went up. Paying down debt now saves real money.' }],
    towns: [T('oak', 'Oakridge', 220, 220, 2), T('fen', 'Fenwick', 820, 300, 3), T('qua', 'Quarry Rd', 480, 520, 1), T('lin', 'Lindon', 160, 860, 3), T('tid', 'Tidewater', 760, 1120, 2)] },
  { id: 'cut', title: 'Cut the Loser', concept: 'Line profit & one-time items', color: '#fb923c',
    teach: 'You’ve inherited a railroad that’s bleeding. Check each <b>line’s own profit</b>: its revenue minus its trips, upkeep and depreciation. Close or trim the ones that lose money. Closing writes off the track as a <b>one-time</b> hit that won’t come back next quarter.',
    goalText: 'Turn it around: <b>$90K of net profit</b> in one quarter', quarters: 4, cash: 160, overhead: 70,
    goal: p => ({ met: p.net >= 90, now: p.net, need: 90, label: 'Net profit' }),
    towns: [T('bri', 'Brightwater', 200, 200, 3), T('dun', 'Dunmore', 330, 360, 2), T('ket', 'Kettle', 820, 420, 1), T('rav', 'Ravenhill', 760, 1100, 3), T('sal', 'Saltmarsh', 220, 1000, 1)],
    prebuilt: [['bri', 'rav', 1], ['bri', 'dun', 2], ['dun', 'ket', 1], ['rav', 'sal', 2]] },
  { id: 'roi', title: 'Best Bang for the Buck', concept: 'Return on investment', color: '#14b8a6',
    teach: 'Every dollar you put into track and trains should earn its keep. <b>Return = operating profit ÷ money invested</b>. A cheap train on a busy line can beat a shiny new line. <b>Payback</b> = cost ÷ profit it adds per quarter.',
    goalText: 'Invest at least <b>$900K</b> and earn <b>9% a quarter</b> on it (operating profit ÷ invested)', quarters: 5, cash: 800, overhead: 60,
    goal: p => { const roi = p.invested ? p.ebit / p.invested * 100 : 0; return { met: p.invested >= 900 && roi >= 9, now: r1(roi), need: 9, label: 'Return %', pct: true, extra: p.invested < 900 ? 'Invested ' + $(p.invested) + ' of $900K' : '' }; },
    towns: [T('ash2', 'Aspen', 200, 180, 3), T('bro', 'Brookfield', 820, 220, 2), T('cen', 'Centerville', 480, 640, 2), T('dov', 'Dover Flats', 150, 1100, 2), T('eas', 'Easton', 850, 1150, 3)],
    prebuilt: [['ash2', 'cen', 1]] },
  { id: 'value', title: 'Sell the Line', concept: 'Valuation (capstone)', color: '#e11d48',
    teach: 'A buyer will pay <b>4× your yearly EBITDA</b> for the railroad (yearly = last quarter × 4). Your debt gets paid off from the price, the rest is yours. Use everything: long lines, smart trains, cut losers, careful debt. Fuel prices and a boom town will test you.',
    goalText: 'Build a railroad worth <b>$3,500K to you</b>: 16 × quarterly EBITDA − debt', quarters: 6, cash: 500, overhead: 80, loans: 800, rate: 0.03,
    goal: p => { const v = r1(p.ebitda * 16 - p.debt); return { met: v >= 3500, now: v, need: 3500, label: 'Your payout' }; },
    events: [{ q: 2, type: 'fuel', mult: 1.6, text: 'Fuel prices jumped <b>60%</b> this quarter. Every trip costs more, and short hops hurt most.' },
      { q: 3, type: 'fuel', mult: 1, text: 'Fuel prices are back to normal.' },
      { q: 4, type: 'boom', town: 'mid', text: '<b>Midvale is booming</b>: it now ships twice the cargo. Lines into Midvale just got better.' }],
    towns: [T('nth', 'Northfield', 520, 140, 3), T('wil', 'Willow Bend', 160, 380, 2), T('mid', 'Midvale', 560, 620, 1), T('pon', 'Pond Hollow', 870, 470, 2), T('sou', 'Southport', 250, 1140, 3), T('cle', 'Clearwater', 850, 1060, 2)] }
];

/* ----- a made-up railroad when the player's own numbers can't make a good question ----- */
const NAMES = ['Granite Pass', 'Mapleton', 'Riverside', 'Foxglen', 'Sandford', 'Highbury', 'Cobalt', 'Wrenfield'];
function fakeLine(a, b, mi, trains, tons) {
  const trips = Math.max(1, Math.round(trains * K.Q_LEN / (mi / K.SPEED + K.LOAD_TIME)));
  const rev = r1(tons * mi * K.FARE), trip = r1(trips * (K.CREW + K.FUEL * mi));
  const up = Math.round(mi * K.TRACK_UPKEEP) + trains * K.TRAIN_MAINT, dep = r1(mi * K.TRACK_MILE / K.TRACK_LIFE + trains * K.TRAIN_COST / K.TRAIN_LIFE);
  return { name: a + '–' + b, miles: mi, trains, trips, tons, rev, trip, contrib: r1(rev - trip), upkeep: up, dep, profit: r1(rev - trip - up - dep) };
}
function fakeCtx() {
  const n = shuffle(NAMES);
  const lines = [fakeLine(n[0], n[1], rnd(85, 105), 1, rnd(150, 170)), fakeLine(n[2], n[3], rnd(55, 70), 1, rnd(200, 240)), fakeLine(n[4], n[5], rnd(22, 32), 2, rnd(180, 230))];
  const oh = 60, rev = lines.reduce((a, l) => a + l.rev, 0), trip = lines.reduce((a, l) => a + l.trip, 0), up = lines.reduce((a, l) => a + l.upkeep, 0), dep = lines.reduce((a, l) => a + l.dep, 0);
  const ebitda = r1(rev - trip - up - oh), ebit = r1(ebitda - dep), debt = 300, interest = 9;
  return { fake: true, lines, p: { rev: r1(rev), trip: r1(trip), contrib: r1(rev - trip), upkeep: up, overhead: oh, ebitda, dep: r1(dep), ebit, interest, net: r1(ebit - interest), debt, rate: 0.03, invested: 1000 } };
}
function ctxFrom(g, p) {
  if (!g || !p) return fakeCtx();
  const nm = id => RailSim.town(g, id).name;
  const lines = Object.values(p.lines).filter(l => l.trips > 0).map(l => Object.assign({ name: nm(l.a) + '–' + nm(l.b) }, l));
  if (!lines.length) return fakeCtx();
  return { fake: false, lines, p };
}
const intro = c => c.fake ? 'Picture a railroad like yours. ' : '';

/* Each generator returns { kind: 'choice'|'num'|'line', q, opts|rows, ans, unit, tol, why, hint } */
const GEN = {
  revenue: [
    c => { const l = pick(c.lines); const ans = r1(l.tons * l.miles * K.FARE);
      return { kind: 'num', q: `${intro(c)}<b>${l.name}</b> is ${l.miles} miles long and carried <b>${l.tons} tons</b> this quarter at $10 per ton-mile. What revenue did it earn?`, ans, unit: '$K', tol: Math.max(1, ans * 0.02),
        hint: 'Tons × miles × $10, then divide by 1,000 for $K. Shortcut: tons × miles ÷ 100.', why: `${l.tons} × ${l.miles} × $10 = $${Math.round(ans * 1000).toLocaleString()} = <b>${$(ans)}</b>.` }; },
    c => { const t = rnd(25, 40) * 10, a = rnd(3, 5) * 10, b = rnd(8, 11) * 10;
      return { kind: 'choice', q: `Two lines each carry <b>${t} tons</b> a quarter. One is ${a} miles, the other ${b} miles. Which brings in more revenue?`,
        opts: [`The ${b}-mile line`, `The ${a}-mile line`, 'They earn the same, same tons'], ans: 0, hint: 'Freight pays per ton <i>per mile</i>.',
        why: `Freight pays per ton-mile, so the same tons hauled farther earn more: ${$(t * b * K.FARE)} vs ${$(t * a * K.FARE)}.` }; },
    c => { const mi = rnd(5, 9) * 10;
      return { kind: 'choice', q: `Your ${mi}-mile line runs full trains one way but comes back nearly empty. What would raise its revenue most?`,
        opts: ['Find cargo for the return trip', 'Run the train faster', 'Buy a second train for the same line'], ans: 0, hint: 'Revenue only counts tons you actually carry.',
        why: 'The return trip already costs fuel and crew. Filling it adds revenue with almost no extra cost. A second train would split the same cargo.' }; }
  ],
  contrib: [
    c => { if (c.lines.length < 2) c = fakeCtx(); const best = c.lines.reduce((a, l) => l.contrib > a.contrib ? l : a);
      return { kind: 'line', q: `${intro(c)}Tap the line that made the <b>most contribution</b> (revenue − fuel & crew).`, cols: ['rev', 'trip'], rows: c.lines, ans: best.name,
        hint: 'For each line, subtract fuel & crew from revenue.', why: `<b>${best.name}</b>: ${$(best.rev)} − ${$(best.trip)} = ${$(best.contrib)}. The biggest revenue isn’t always the biggest contribution.` }; },
    c => { const l = pick(c.lines.filter(x => x.rev > 0)) || fakeCtx().lines[0]; const ans = r1((l.rev - l.trip) / l.rev * 100);
      return { kind: 'num', q: `${intro(c)}<b>${l.name}</b> brought in ${$(l.rev)} and spent ${$(l.trip)} on fuel & crew. What’s its <b>contribution margin</b> as a %?`, ans, unit: '%', tol: 1,
        hint: '(Revenue − trip costs) ÷ revenue × 100.', why: `(${$(l.rev)} − ${$(l.trip)}) ÷ ${$(l.rev)} = <b>${ans}%</b>. That’s how much of each dollar is left to pay fixed costs.` }; },
    c => { const mi = rnd(2, 3) * 10, cost = r1(K.CREW + K.FUEL * mi), rev = r1(cost - rnd(5, 15) / 10);
      return { kind: 'choice', q: `A ${mi}-mile hop earns about ${$(rev)} a trip. Each trip costs $2K crew + ${$(K.FUEL * mi)} fuel. What happens if you add a second train?`,
        opts: ['You lose money faster', 'Profit doubles', 'Nothing, trains are paid for'], ans: 0, hint: `Compare ${$(rev)} earned with ${$(cost)} spent per trip.`,
        why: `Each trip costs ${$(cost)} but earns ${$(rev)}. More trips on a negative-contribution line just multiply the loss.` }; }
  ],
  fixed: [
    c => { const p = c.p, fixed = r1(p.upkeep + p.overhead); const l = c.lines.reduce((a, x) => (x.trips && x.contrib / x.trips > (a.contrib / Math.max(1, a.trips))) ? x : a, c.lines[0]);
      const per = r1(l.contrib / Math.max(1, l.trips)); if (per <= 0) return GEN.fixed[1](c); const ans = Math.ceil(fixed / per);
      return { kind: 'num', q: `${intro(c)}Your fixed costs (upkeep + head office) are <b>${$(fixed)}</b> a quarter. Each trip on <b>${l.name}</b> contributes about <b>${$(per)}</b>. How many trips a quarter to break even?`, ans, unit: 'trips', tol: 1,
        hint: 'Fixed costs ÷ contribution per trip, rounded up.', why: `${$(fixed)} ÷ ${$(per)} ≈ <b>${ans} trips</b>. Below that you lose money; every trip above it is profit.` }; },
    c => ({ kind: 'choice', q: 'Next quarter you run <b>twice as many trips</b>. Which cost stays the same?', opts: shuffle(['Head office overhead', 'Fuel', 'Crew wages per trip']), ansText: 'Head office overhead',
      hint: 'Which cost doesn’t care how often trains run?', why: 'Head office costs are <b>fixed</b>: same bill whether you run 10 trips or 100. Fuel and crew are paid per trip.' }),
    c => { const oh = rnd(5, 8) * 10;
      return { kind: 'choice', q: `Head office costs ${$(oh)} a quarter. Contribution was ${$(oh - 20)}. What’s the best move?`,
        opts: ['Add contribution: longer lines or fuller trains', 'Cut the number of trips to save fuel', 'Nothing, overhead is fixed so it doesn’t matter'], ans: 0, hint: 'You’re $20K short of breakeven.',
        why: `Overhead won’t shrink by running less. You need more contribution, ${$(20)} more just to break even.` }; }
  ],
  capex: [
    c => { const opt = pick([['train', K.TRAIN_COST, K.TRAIN_LIFE], ['stretch of track', rnd(12, 24) * 10, K.TRACK_LIFE]]); const ans = r1(opt[1] / opt[2]);
      return { kind: 'num', q: `You paid <b>${$(opt[1])}</b> cash for a ${opt[0]} that lasts <b>${opt[2]} quarters</b>. How much depreciation hits each quarter’s P&L?`, ans, unit: '$K', tol: 0.5,
        hint: 'Cost ÷ quarters of useful life.', why: `${$(opt[1])} ÷ ${opt[2]} = <b>${$(ans)}</b> a quarter. The cash left on day one; the P&L feels it a slice at a time.` }; },
    c => { const spent = rnd(2, 4) * K.TRAIN_COST, prof = rnd(2, 6) * 10;
      return { kind: 'choice', q: `This quarter your cash fell by <b>${$(spent - prof)}</b>, yet you made a <b>${$(prof)}</b> profit. Most likely why?`,
        opts: ['You bought trains or track', 'The P&L has a mistake', 'Customers paid late'], ans: 0, hint: 'What spends cash but isn’t an expense yet?',
        why: `Buying ${spent / K.TRAIN_COST} trains (${$(spent)}) is capital spending. It leaves cash now but only reaches the P&L as depreciation over 10 quarters.` }; },
    c => ({ kind: 'choice', q: 'Which line on the P&L is a <b>non-cash</b> cost?', opts: shuffle(['Depreciation', 'Fuel & crew', 'Head office overhead']), ansText: 'Depreciation',
      hint: 'Which cost was already paid when you bought the train?', why: 'Depreciation spreads what you already paid for trains and track. No cash leaves this quarter, which is why EBITDA adds it back.' })
  ],
  debt: [
    c => { const p = c.p; const e = p.ebit > 20 ? p.ebit : rnd(6, 12) * 10, i = p.interest > 0 && p.ebit > 20 ? p.interest : rnd(8, 18); const ans = r1(e / i);
      return { kind: 'num', q: `${p.interest > 0 && p.ebit > 20 && !c.fake ? '' : 'Say '}Operating profit is <b>${$(e)}</b> and interest is <b>${$(i)}</b>. How many times does profit cover the interest?`, ans, unit: '×', tol: 0.15,
        hint: 'Operating profit ÷ interest.', why: `${$(e)} ÷ ${$(i)} = <b>${ans}×</b>. Lenders get nervous below about 2×.` }; },
    c => { const d = rnd(2, 6) * 100, r = pick([2, 3, 4, 5, 6]); const ans = r1(d * r / 100);
      return { kind: 'num', q: `You owe the bank <b>${$(d)}</b> at <b>${r}% a quarter</b>. What’s this quarter’s interest?`, ans, unit: '$K', tol: 0.5,
        hint: 'Debt × rate.', why: `${$(d)} × ${r}% = <b>${$(ans)}</b>.` }; },
    c => ({ kind: 'choice', q: 'The bank raised its rate. Which P&L number does it change?', opts: shuffle(['Net profit only', 'Operating profit', 'Contribution']), ansText: 'Net profit only',
      hint: 'Interest sits below operating profit.', why: 'Interest is a <b>financing</b> cost, below operating profit. The trains run exactly the same; only net profit falls.' })
  ],
  cut: [
    c => { let cc = c; if (!c.lines.some(l => l.profit < 0) || c.lines.length < 2) cc = fakeCtx(); const worst = cc.lines.reduce((a, l) => l.profit < a.profit ? l : a);
      return { kind: 'line', q: `${intro(cc)}Tap the line that <b>loses money</b> after its own costs.`, cols: ['rev', 'trip', 'upkeep', 'dep'], rows: cc.lines, ans: worst.name,
        hint: 'Revenue − fuel & crew − upkeep − depreciation, line by line.', why: `<b>${worst.name}</b> ends at ${$(worst.profit)}. Every quarter it runs, it eats profit the others made.` }; },
    c => ({ kind: 'choice', q: 'You close a losing line. What happens to head office overhead?', opts: shuffle(['It stays the same', 'It falls by that line’s share', 'It goes away']), ansText: 'It stays the same',
      hint: 'Would the office get cheaper?', why: 'Overhead is still there, so the remaining lines carry all of it. Only close a line if it loses money <b>on its own costs</b>.' }),
    c => { const w = rnd(10, 18) * 10;
      return { kind: 'choice', q: `Closing a line wrote off <b>${$(w)}</b> of track this quarter, and net profit dipped. Next quarter, net profit will most likely…`,
        opts: ['Rise: the write-off was one-time', 'Fall again by the same amount', 'Stay low for 20 quarters'], ans: 0, hint: 'Will you close the same line twice?',
        why: 'A write-off is a <b>one-time item</b>. Buyers add it back when judging what a business really earns.' }; }
  ],
  roi: [
    c => { const cost = pick([150, 200, 250, 300, 400]), add = pick([20, 25, 30, 40, 50]); const ans = r1(cost / add);
      return { kind: 'num', q: `An investment costs <b>${$(cost)}</b> and adds <b>${$(add)}</b> of operating profit a quarter. How many quarters to pay it back?`, ans, unit: 'quarters', tol: 0.15,
        hint: 'Cost ÷ profit per quarter.', why: `${$(cost)} ÷ ${$(add)} = <b>${ans} quarters</b>.` }; },
    c => { const A = [rnd(25, 35) * 10, 0], B = [K.TRAIN_COST, 0]; A[1] = r1(A[0] * rnd(10, 13) / 100); B[1] = r1(B[0] * rnd(16, 22) / 100);
      return { kind: 'choice', q: `Option A: a <b>${$(A[0])}</b> new line adding <b>${$(A[1])}</b> a quarter. Option B: a <b>${$(B[0])}</b> train on a busy line adding <b>${$(B[1])}</b> a quarter. Better return?`,
        opts: ['Option B', 'Option A', 'Same, both add profit'], ans: 0, hint: 'Profit ÷ cost for each.',
        why: `A returns ${r1(A[1] / A[0] * 100)}% a quarter, B returns ${r1(B[1] / B[0] * 100)}%. Smaller profit, but far less money tied up.` }; },
    c => { const p = c.p; const inv = p.invested > 0 && p.ebit > 0 ? p.invested : rnd(8, 14) * 100, e = p.invested > 0 && p.ebit > 0 ? p.ebit : rnd(6, 14) * 10; const ans = r1(e / inv * 100);
      return { kind: 'num', q: `You’ve invested <b>${$(inv)}</b> in track and trains, and operating profit was <b>${$(e)}</b> this quarter. Return on investment, as a %?`, ans, unit: '%', tol: 0.3,
        hint: 'Operating profit ÷ invested × 100.', why: `${$(e)} ÷ ${$(inv)} = <b>${ans}%</b> a quarter.` }; }
  ],
  value: [
    c => { const p = c.p; const e = p.ebitda > 30 ? p.ebitda : rnd(8, 16) * 10, d = p.ebitda > 30 ? p.debt : rnd(2, 6) * 100; const ans = r1(e * 16 - d);
      return { kind: 'num', q: `Quarterly EBITDA is <b>${$(e)}</b>. A buyer pays <b>4× yearly EBITDA</b>, and you owe <b>${$(d)}</b>. What do you walk away with?`, ans, unit: '$K', tol: Math.max(2, ans * 0.01),
        hint: 'Yearly = quarter × 4. Price = yearly × 4. Then subtract debt.', why: `${$(e)} × 4 × 4 = ${$(e * 16)}, minus ${$(d)} debt = <b>${$(ans)}</b>.` }; },
    c => ({ kind: 'choice', q: 'Buyers pay 4× yearly EBITDA. Which adds the most to your sale price?', opts: shuffle(['Raise EBITDA by $20K a quarter', 'Pay down $100K of debt from cash', 'Buy a $150K train that sits idle']), ansText: 'Raise EBITDA by $20K a quarter',
      hint: '$20K a quarter is $80K a year, times 4.', why: '$20K × 4 × 4 = <b>$320K</b> more value. Paying down debt only moves $100K from cash to equity, and an idle train adds nothing.' }),
    c => ({ kind: 'choice', q: 'A buyer looks at a quarter with a big one-time track write-off. How should it affect the price?', opts: shuffle(['Add it back: it won’t repeat', 'Lower the price for good', 'Ignore EBITDA, use net profit']), ansText: 'Add it back: it won’t repeat',
      hint: 'Will the write-off happen every quarter?', why: 'One-time items are added back so the price reflects what the railroad <b>normally</b> earns, just like add-backs in Deal Desk.' })
  ]
};
function fix(q) {
  if (q.kind === 'choice') { const right = q.opts[q.ansText ? q.opts.indexOf(q.ansText) : q.ans]; q.opts = shuffle(q.opts); q.ans = q.opts.indexOf(right); }
  return q;
}
function makeQ(levelId, g, p) {
  const c = ctxFrom(g, p);
  const q = pick(GEN[levelId])(c);
  fix(q); q.concept = levelId; return q;
}
function boardQs(levelIdx, g, p) {
  const id = LEVELS[levelIdx].id, gens = shuffle(GEN[id].map((f, i) => i)), c = ctxFrom(g, p);
  const qs = [GEN[id][gens[0]](c), GEN[id][gens[1]](c)];
  qs.push(levelIdx > 0 ? pick(GEN[LEVELS[rnd(0, levelIdx - 1)].id])(c) : GEN[id][gens[2]](c));
  qs.forEach(fix);
  return qs;
}
window.RAIL = { LEVELS, GEN, makeQ, boardQs, fmt: $ };
})();
