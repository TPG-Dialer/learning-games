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
    teach: 'Revenue is the money customers pay you. A train holds <b>4 carloads</b>. Each carload pays <b>$1K for every 10 miles</b> it travels.<br><br>So on a 70-mile line: one carload pays <b>$7K</b>, and a full train pays <b>4 × $7K = $28K</b>.<br><br>How many trips? A quarter is <b>90 days</b>. A Hauler moves 5 miles a day and loads for 3 days, so a 70-mile trip takes 14 + 3 = <b>17 days</b>: 90 ÷ 17 = <b>5 trips</b> a quarter. When you buy a train, each choice shows this math for you.<br><br>Revenue = <b>carloads delivered × pay per carload</b>.',
    goalText: 'Bring in <b>$100K of revenue</b> in one quarter', quarters: 3, cash: 360,
    goal: p => ({ met: p.rev >= 100, now: p.rev, need: 100, label: 'Revenue' }),
    live: g => g.cur.rev,
    towns: [T('mil', 'Millbrook', 280, 330, 3), T('ash', 'Ashford', 640, 920, 3), T('pin', 'Pine Bluff', 470, 470, 1)],
    tutorial: true },
  { id: 'contrib', title: 'Long Haul, Short Hop', concept: 'Contribution', color: '#22c55e',
    teach: 'Every trip costs money too: <b>crew ($2K on a Hauler, $3K on bigger trains) + $1K of fuel for every 10 miles</b>. A 60-mile Hauler trip costs $2K + $6K = <b>$8K</b>.<br><br><b>Contribution = revenue − trip costs.</b> A full 60-mile Hauler: 4 × $6K − $8K = $16K kept.<br><br>Watch out: a fast train makes more trips, but if the towns run out of cargo it runs half empty and still pays for every trip.',
    goalText: 'Make <b>$170K of contribution</b> (revenue − fuel & crew) in one quarter', quarters: 4, cash: 720,
    goal: p => ({ met: p.contrib >= 170, now: p.contrib, need: 170, label: 'Contribution' }),
    live: g => g.cur.rev - g.cur.trip,
    towns: [T('red', 'Redwater', 200, 240, 2), T('cop', 'Copper Hill', 360, 400, 2), T('lar', 'Larkfield', 760, 360, 1), T('sto', 'Stonebridge', 240, 980, 2), T('fai', 'Fairhaven', 800, 1110, 3)] },
  { id: 'fixed', title: 'The Overhead Train', concept: 'Fixed costs & breakeven', color: '#38bdf8',
    teach: 'Some bills come every quarter even if no train moves: <b>track upkeep ($1K per 10 miles), train maintenance ($6K each) and the head office ($60K)</b>. These are <b>fixed costs</b>.<br><br><b>Cash profit (EBITDA) = contribution − fixed costs.</b> If contribution is $150K and fixed costs are $90K, EBITDA is $60K.',
    goalText: 'Reach <b>$60K of cash profit (EBITDA)</b> in one quarter, after $60K of head office costs', quarters: 4, cash: 650, overhead: 60,
    goal: p => ({ met: p.ebitda >= 60, now: p.ebitda, need: 60, label: 'EBITDA' }),
    towns: [T('gle', 'Glenrock', 180, 200, 3), T('wes', 'Westmoor', 300, 330, 1), T('hol', 'Hollow Creek', 820, 260, 2), T('ive', 'Ironvale', 520, 700, 2), T('bay', 'Baymouth', 180, 1120, 3), T('elm', 'Elmstead', 840, 1060, 1)] },
  { id: 'capex', title: 'Buying Iron', concept: 'Capex & depreciation', color: '#a78bfa',
    teach: 'A $150K train lasts 10 quarters. Instead of counting all $150K as a cost today, the P&L counts a slice each quarter: <b>$150K ÷ 10 = $15K</b>. That slice is <b>depreciation</b>. Track lasts 20 quarters, so 60 miles of track ($120K) costs $120K ÷ 20 = $6K a quarter.<br><br><b>Operating profit = EBITDA − depreciation.</b> Your cash drops all at once when you buy; your profit feels it slowly.',
    goalText: 'Earn <b>$80K of operating profit</b> (after depreciation) in one quarter', quarters: 4, cash: 950, overhead: 60,
    goal: p => ({ met: p.ebit >= 80, now: p.ebit, need: 80, label: 'Operating profit' }),
    towns: [T('cal', 'Caldwell', 160, 260, 3), T('nor', 'Northgate', 760, 180, 2), T('mar', 'Marsh End', 470, 560, 1), T('cro', 'Crossfield', 830, 760, 3), T('sum', 'Summit Falls', 200, 900, 2), T('har', 'Harlow', 560, 1180, 2)] },
  { id: 'debt', title: 'Borrowed Steam', concept: 'Debt & interest', color: '#f43f5e',
    teach: 'Short on cash? The bank lends up to $600K at <b>3% a quarter</b>. Borrow $300K and you pay $300K × 3% = <b>$9K interest</b> each quarter.<br><br><b>Net profit = operating profit − interest.</b> Interest is about how you paid for things, not about running trains. Rates can rise, so don’t borrow more than you need.',
    goalText: 'Make <b>$60K of net profit</b> (after interest) in one quarter', quarters: 5, cash: 220, overhead: 50, loans: 600, rate: 0.03,
    goal: p => ({ met: p.net >= 60, now: p.net, need: 60, label: 'Net profit' }),
    events: [{ q: 3, type: 'rate', to: 0.06, text: 'The bank doubled its rate to <b>6% a quarter</b>. Your interest line just went up. Paying down debt now saves real money.' }],
    towns: [T('oak', 'Oakridge', 220, 220, 2), T('fen', 'Fenwick', 820, 300, 3), T('qua', 'Quarry Rd', 480, 520, 1), T('lin', 'Lindon', 160, 860, 3), T('tid', 'Tidewater', 760, 1120, 2)] },
  { id: 'cut', title: 'Cut the Loser', concept: 'Line profit & one-time items', color: '#fb923c',
    teach: 'You’ve taken over a railroad that’s losing money. Each line shows a tag with its <b>line profit</b>: its revenue minus its own trip costs, upkeep and depreciation. A red tag means that line loses money.<br><br>Sell trains or close red lines. Closing a line writes off its track: a <b>one-time</b> hit this quarter that won’t repeat next quarter.',
    goalText: 'Turn it around: <b>$70K of net profit</b> in one quarter', quarters: 4, cash: 160, overhead: 70,
    goal: p => ({ met: p.net >= 70, now: p.net, need: 70, label: 'Net profit' }),
    towns: [T('bri', 'Brightwater', 200, 200, 3), T('dun', 'Dunmore', 330, 360, 2), T('ket', 'Kettle', 820, 420, 1), T('rav', 'Ravenhill', 760, 1100, 3), T('sal', 'Saltmarsh', 220, 1000, 1)],
    prebuilt: [['bri', 'rav', 1], ['bri', 'dun', 2], ['dun', 'ket', 1], ['rav', 'sal', 2]] },
  { id: 'roi', title: 'Best Bang for the Buck', concept: 'Return on investment', color: '#14b8a6',
    teach: 'Every dollar you put into track and trains should earn its keep. <b>Return = operating profit ÷ money invested.</b> $90K profit on $1,000K invested is 9% a quarter.<br><br><b>Payback = cost ÷ profit it adds each quarter.</b> A $150K train that adds $30K a quarter pays for itself in 5 quarters.',
    goalText: 'Invest at least <b>$900K</b> and earn <b>9% a quarter</b> on it (operating profit ÷ invested)', quarters: 5, cash: 800, overhead: 60,
    goal: p => { const roi = p.invested ? p.ebit / p.invested * 100 : 0; return { met: p.invested >= 900 && roi >= 9, now: r1(roi), need: 9, label: 'Return %', pct: true, extra: p.invested < 900 ? 'Invested ' + $(p.invested) + ' of $900K' : '' }; },
    towns: [T('ash2', 'Aspen', 200, 180, 3), T('bro', 'Brookfield', 820, 220, 2), T('cen', 'Centerville', 480, 640, 2), T('dov', 'Dover Flats', 150, 1100, 2), T('eas', 'Easton', 850, 1150, 3)],
    prebuilt: [['ash2', 'cen', 1]] },
  { id: 'value', title: 'Sell the Line', concept: 'Valuation (capstone)', color: '#e11d48',
    teach: 'A buyer will pay <b>4 years of EBITDA</b> for the railroad. One year is 4 quarters, so the price is <b>quarterly EBITDA × 16</b>. Your debt gets paid off from that, the rest is yours.<br><br>Example: $250K a quarter × 16 = $4,000K, minus $300K debt = <b>$3,700K</b> to you. Fuel prices and a boom town will test you.',
    goalText: 'Build a railroad worth <b>$4,500K to you</b>: 16 × quarterly EBITDA − debt', quarters: 6, cash: 500, overhead: 80, loans: 800, rate: 0.03,
    goal: p => { const v = r1(p.ebitda * 16 - p.debt); return { met: v >= 4500, now: v, need: 4500, label: 'Your payout' }; },
    events: [{ q: 2, type: 'fuel', mult: 1.6, text: 'Fuel prices jumped <b>60%</b> this quarter. Every trip costs more, and short hops hurt most.' },
      { q: 3, type: 'fuel', mult: 1, text: 'Fuel prices are back to normal.' },
      { q: 4, type: 'boom', town: 'mid', text: '<b>Midvale is booming</b>: it now ships twice the cargo. Lines into Midvale just got better.' }],
    towns: [T('nth', 'Northfield', 520, 140, 3), T('wil', 'Willow Bend', 160, 380, 2), T('mid', 'Midvale', 560, 620, 1), T('pon', 'Pond Hollow', 870, 470, 2), T('sou', 'Southport', 250, 1140, 3), T('cle', 'Clearwater', 850, 1060, 2)] }
];

/* ----- a made-up railroad when the player's own numbers can't make a good question ----- */
const NAMES = ['Granite Pass', 'Mapleton', 'Riverside', 'Foxglen', 'Sandford', 'Highbury', 'Cobalt', 'Wrenfield'];
function fakeLine(a, b, mi, trains, cars) {
  const trips = trains * RailSim.tripsPerQ('hauler', mi);
  const pay = RailSim.carPay(mi), tc = RailSim.tripCost(null, mi), rev = r1(cars * pay), trip = r1(trips * tc);
  const up = Math.round(mi * K.TRACK_UPKEEP) + trains * K.TRAIN_MAINT, dep = r1(mi * K.TRACK_MILE / K.TRACK_LIFE + trains * K.TRAIN_COST / K.TRAIN_LIFE);
  return { name: a + '–' + b, miles: mi, trains, trips, cars, pay, tripCost: tc, rev, trip, contrib: r1(rev - trip), upkeep: up, dep, profit: r1(rev - trip - up - dep) };
}
function fakeCtx() {
  const n = shuffle(NAMES);
  const lines = [fakeLine(n[0], n[1], rnd(9, 10) * 10, 1, 16), fakeLine(n[2], n[3], rnd(5, 7) * 10, 1, rnd(20, 24)), fakeLine(n[4], n[5], rnd(2, 3) * 10, 2, rnd(18, 22))];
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
    c => { const l = pick(c.lines); const pay = RailSim.carPay(l.miles), ans = r1(l.cars * pay);
      return { kind: 'num', q: `${intro(c)}<b>${l.name}</b> is ${l.miles} miles long, so each carload pays <b>${$(pay)}</b>. It delivered <b>${l.cars} carloads</b> this quarter. What revenue did it earn?`, ans, unit: '$K', tol: 0.5,
        hint: `Carloads × pay per carload: ${l.cars} × ${$(pay)}.`, why: `${l.cars} carloads × ${$(pay)} each = <b>${$(ans)}</b>.` }; },
    c => { const mi = pick([40, 50, 60, 70, 100]), sp = pick([5, 10]), d = mi / sp + 3, ans = Math.floor(90 / d);
      return { kind: 'num', q: `A train moves <b>${sp} miles a day</b> and spends <b>3 days loading</b> each trip. On a <b>${mi}-mile</b> line, how many trips does it make in a 90-day quarter?`, ans, unit: 'trips', tol: 0,
        hint: `Days per trip: ${mi} ÷ ${sp} + 3. Then 90 ÷ that, rounded down.`, why: `One trip: ${mi} ÷ ${sp} = ${mi / sp} days + 3 loading = ${d} days. 90 ÷ ${d} = ${r1(90 / d)}, so <b>${ans} full trips</b>.` }; },
    c => { const mi = rnd(3, 10) * 10, ans = RailSim.carPay(mi) * 4;
      return { kind: 'num', q: `A line is <b>${mi} miles</b> long. Each carload pays $1K for every 10 miles. How much does one <b>full train (4 carloads)</b> bring in?`, ans, unit: '$K', tol: 0.1,
        hint: `One carload: ${mi} ÷ 10 = ${$(mi / 10)}. Then times 4.`, why: `One carload pays ${mi} ÷ 10 = ${$(mi / 10)}. Four carloads: 4 × ${$(mi / 10)} = <b>${$(ans)}</b>.` }; },
    c => { const t = rnd(2, 4) * 10, a = rnd(3, 5) * 10, b = rnd(8, 10) * 10;
      return { kind: 'choice', q: `Two lines each deliver <b>${t} carloads</b> a quarter. One is ${a} miles, the other ${b} miles. Which brings in more revenue?`,
        opts: [`The ${b}-mile line`, `The ${a}-mile line`, 'They earn the same'], ans: 0, hint: 'Pay per carload depends on miles.',
        why: `Longer trips pay more per carload. ${b} miles: ${t} × ${$(b / 10)} = ${$(t * b / 10)}. ${a} miles: ${t} × ${$(a / 10)} = ${$(t * a / 10)}.` }; },
    c => { const mi = rnd(5, 9) * 10;
      return { kind: 'choice', q: `Your ${mi}-mile line runs full trains one way but comes back nearly empty. What would raise its revenue most?`,
        opts: ['Find cargo for the return trip', 'Run the train faster', 'Buy a second train for the same line'], ans: 0, hint: 'Revenue only counts carloads you actually deliver.',
        why: 'The return trip already costs fuel and crew. Filling it adds revenue with almost no extra cost. A second train would split the same cargo.' }; }
  ],
  contrib: [
    c => { if (c.lines.length < 2) c = fakeCtx(); const best = c.lines.reduce((a, l) => l.contrib > a.contrib ? l : a);
      return { kind: 'line', q: `${intro(c)}Tap the line that kept the <b>most money after trip costs</b> (revenue − fuel & crew).`, cols: ['rev', 'trip'], rows: c.lines, ans: best.name,
        hint: 'For each row: revenue minus fuel & crew. Pick the biggest.', why: `<b>${best.name}</b>: ${$(best.rev)} − ${$(best.trip)} = ${$(best.contrib)}. The biggest revenue isn’t always the biggest contribution.` }; },
    c => { const mi = rnd(3, 10) * 10, cars = rnd(2, 4), rev = cars * mi / 10, cost = RailSim.tripCost(null, mi), ans = r1(rev - cost);
      return { kind: 'num', q: `A <b>${mi}-mile</b> trip carries <b>${cars} carloads</b> (each pays ${$(mi / 10)}). The trip costs $2K crew + ${$(mi / 10)} fuel. How much does the trip <b>keep</b> after costs?`, ans, unit: '$K', tol: 0.1,
        hint: `Revenue: ${cars} × ${$(mi / 10)}. Costs: $2K + ${$(mi / 10)}. Subtract.`, why: `Revenue ${cars} × ${$(mi / 10)} = ${$(rev)}. Costs $2K + ${$(mi / 10)} = ${$(cost)}. Kept: ${$(rev)} − ${$(cost)} = <b>${$(ans)}</b>.` }; },
    c => { const mi = rnd(2, 3) * 10, cost = RailSim.tripCost(null, mi), rev = cost - 1;
      return { kind: 'choice', q: `A ${mi}-mile hop earns ${$(rev)} a trip. Each trip costs $2K crew + ${$(K.FUEL * mi)} fuel = ${$(cost)}. What happens if you add a second train?`,
        opts: ['You lose money faster', 'Profit doubles', 'Nothing, trains are paid for'], ans: 0, hint: `Compare ${$(rev)} earned with ${$(cost)} spent per trip.`,
        why: `Each trip earns ${$(rev)} but costs ${$(cost)}, so it loses $1K. More trips just mean more losing trips.` }; },
    c => { const mi = rnd(4, 10) * 10, trips = rnd(5, 12), cars = 4, rev = trips * cars * mi / 10, cost = trips * RailSim.tripCost(null, mi), ans = r1(rev - cost);
      return { kind: 'num', q: `A train makes <b>${trips} full trips</b> on a <b>${mi}-mile</b> line this quarter, 4 carloads each (each pays ${$(mi / 10)}). Each trip costs $2K crew + ${$(mi / 10)} fuel. What’s the line’s <b>contribution</b>?`, ans, unit: '$K', tol: 0.5,
        hint: `Revenue: ${trips} × 4 × ${$(mi / 10)}. Costs: ${trips} × ${$(RailSim.tripCost(null, mi))}.`, why: `Revenue ${$(rev)} − trip costs ${$(cost)} = <b>${$(ans)}</b>. That’s what the line adds before fixed costs.` }; }
  ],
  fixed: [
    c => { const p = c.p, fixed = r1(p.upkeep + p.overhead); const l = c.lines.reduce((a, x) => (x.trips && x.contrib / x.trips > (a.contrib / Math.max(1, a.trips))) ? x : a, c.lines[0]);
      const per = r1(l.contrib / Math.max(1, l.trips)); if (per <= 0) return GEN.fixed[1](c); const ans = Math.ceil(fixed / per);
      return { kind: 'num', q: `${intro(c)}Your fixed costs (upkeep + head office) are <b>${$(fixed)}</b> a quarter. Each trip on <b>${l.name}</b> contributes about <b>${$(per)}</b>. How many trips a quarter to break even?`, ans, unit: 'trips', tol: 1,
        hint: 'Fixed costs ÷ contribution per trip, rounded up.', why: `${$(fixed)} ÷ ${$(per)} = ${r1(fixed / per)}, so round up to <b>${ans} trips</b>. Fewer and you lose money; every trip after that is profit.` }; },
    c => ({ kind: 'choice', q: 'Next quarter you run <b>twice as many trips</b>. Which cost stays the same?', opts: shuffle(['Head office overhead', 'Fuel', 'Crew wages per trip']), ansText: 'Head office overhead',
      hint: 'Which cost doesn’t care how often trains run?', why: 'Head office costs are <b>fixed</b>: same bill whether you run 10 trips or 100. Fuel and crew are paid per trip.' }),
    c => { const oh = rnd(5, 8) * 10;
      return { kind: 'choice', q: `Head office costs ${$(oh)} a quarter. Contribution was ${$(oh - 20)}. What’s the best move?`,
        opts: ['Add contribution: longer lines or fuller trains', 'Cut the number of trips to save fuel', 'Nothing, overhead is fixed so it doesn’t matter'], ans: 0, hint: 'You’re $20K short of breakeven.',
        why: `Overhead won’t shrink by running less. You need more contribution, ${$(20)} more just to break even.` }; },
    c => { const contrib = rnd(10, 25) * 10, fixed = rnd(6, 14) * 10, ans = contrib - fixed;
      return { kind: 'num', q: `Contribution this quarter is <b>${$(contrib)}</b>. Fixed costs (upkeep, maintenance, head office) are <b>${$(fixed)}</b>. What’s cash profit (EBITDA)?`, ans, unit: '$K', tol: 0.5,
        hint: 'Contribution − fixed costs.', why: `${$(contrib)} − ${$(fixed)} = <b>${$(ans)}</b>. ${ans < 0 ? 'Below zero: the trains don’t yet earn enough to carry the fixed bills.' : 'Every extra trip from here adds straight to it.'}` }; }
  ],
  capex: [
    c => { const opt = pick([['Hauler train', 150, 10], ['Express train', 300, 10], ['Big Hauler train', 250, 10], ['stretch of track', rnd(12, 24) * 10, K.TRACK_LIFE]]); const ans = r1(opt[1] / opt[2]);
      return { kind: 'num', q: `You paid <b>${$(opt[1])}</b> cash for a ${opt[0]} that lasts <b>${opt[2]} quarters</b>. How much depreciation hits each quarter’s P&L?`, ans, unit: '$K', tol: 0.5,
        hint: 'Cost ÷ quarters of useful life.', why: `${$(opt[1])} ÷ ${opt[2]} = <b>${$(ans)}</b> a quarter. The cash left on day one; the P&L feels it a slice at a time.` }; },
    c => { const spent = rnd(2, 4) * K.TRAIN_COST, prof = rnd(2, 6) * 10;
      return { kind: 'choice', q: `This quarter your cash fell by <b>${$(spent - prof)}</b>, yet you made a <b>${$(prof)}</b> profit. Most likely why?`,
        opts: ['You bought trains or track', 'The P&L has a mistake', 'Customers paid late'], ans: 0, hint: 'What spends cash but isn’t an expense yet?',
        why: `Buying ${spent / K.TRAIN_COST} trains (${$(spent)}) is capital spending. It leaves cash now but only reaches the P&L as depreciation over 10 quarters.` }; },
    c => ({ kind: 'choice', q: 'Which line on the P&L is a <b>non-cash</b> cost?', opts: shuffle(['Depreciation', 'Fuel & crew', 'Head office overhead']), ansText: 'Depreciation',
      hint: 'Which cost was already paid when you bought the train?', why: 'Depreciation spreads what you already paid for trains and track. No cash leaves this quarter, which is why EBITDA adds it back.' }),
    c => { const cost = pick([150, 250, 300]), q = rnd(2, 8), dep = cost / 10, ans = r1(cost - dep * q);
      return { kind: 'num', q: `You bought a <b>${$(cost)}</b> train that depreciates over 10 quarters. After <b>${q} quarters</b>, what is it still worth on the books?`, ans, unit: '$K', tol: 0.5,
        hint: `Depreciation each quarter: ${$(cost)} ÷ 10. Subtract ${q} of them.`, why: `${$(cost)} − ${q} × ${$(dep)} = <b>${$(ans)}</b>. Book value falls a slice each quarter while the train keeps running.` }; }
  ],
  debt: [
    c => { const p = c.p; const e = p.ebit > 20 ? p.ebit : rnd(6, 12) * 10, i = p.interest > 0 && p.ebit > 20 ? p.interest : rnd(8, 18); const ans = r1(e / i);
      return { kind: 'num', q: `${p.interest > 0 && p.ebit > 20 && !c.fake ? '' : 'Say '}Operating profit is <b>${$(e)}</b> and interest is <b>${$(i)}</b>. How many times does profit cover the interest?`, ans, unit: '×', tol: 0.15,
        hint: 'Operating profit ÷ interest.', why: `${$(e)} ÷ ${$(i)} = <b>${ans}×</b>. Lenders get nervous below about 2×.` }; },
    c => { const d = rnd(2, 6) * 100, r = pick([2, 3, 4, 5, 6]); const ans = r1(d * r / 100);
      return { kind: 'num', q: `You owe the bank <b>${$(d)}</b> at <b>${r}% a quarter</b>. What’s this quarter’s interest?`, ans, unit: '$K', tol: 0.5,
        hint: 'Debt × rate.', why: `${$(d)} × ${r}% = <b>${$(ans)}</b>.` }; },
    c => ({ kind: 'choice', q: 'The bank raised its rate. Which P&L number does it change?', opts: shuffle(['Net profit only', 'Operating profit', 'Contribution']), ansText: 'Net profit only',
      hint: 'Interest sits below operating profit.', why: 'Interest is a <b>financing</b> cost, below operating profit. The trains run exactly the same; only net profit falls.' }),
    c => { const e = rnd(4, 12) * 10, i = rnd(1, 4) * 5, t = 0, ans = e - i;
      return { kind: 'num', q: `Operating profit is <b>${$(e)}</b> and interest on your loan is <b>${$(i)}</b>. What’s net profit (no taxes in this game)?`, ans, unit: '$K', tol: 0.5,
        hint: 'Operating profit − interest.', why: `${$(e)} − ${$(i)} = <b>${$(ans)}</b>. The loan doesn’t change how the trains run, only what’s left at the bottom.` }; }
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
        why: 'A write-off is a <b>one-time item</b>. Buyers add it back when judging what a business really earns.' }; },
    c => { const rev = rnd(6, 14) * 10, trip = rnd(3, 6) * 10, up = rnd(1, 3) * 10, dep = rnd(1, 3) * 10, ans = rev - trip - up - dep;
      return { kind: 'num', q: `One line earned <b>${$(rev)}</b>. Its trip costs were <b>${$(trip)}</b>, upkeep <b>${$(up)}</b> and depreciation <b>${$(dep)}</b>. ${ans < 0 ? 'How much did the line <b>lose</b>' : 'How much did the line <b>make</b>'} on its own costs?`, ans: Math.abs(ans), unit: '$K', tol: 0.5,
        hint: 'Revenue − trips − upkeep − depreciation.', why: `${$(rev)} − ${$(trip)} − ${$(up)} − ${$(dep)} = <b>${$(ans)}</b>. ${ans < 0 ? 'It loses money: a candidate to close.' : 'It pays its own way, so keep it.'}` }; }
  ],
  roi: [
    c => { const add = pick([20, 25, 30, 40, 50]), ans = rnd(3, 8), cost = add * ans;
      return { kind: 'num', q: `An investment costs <b>${$(cost)}</b> and adds <b>${$(add)}</b> of operating profit a quarter. How many quarters to pay it back?`, ans, unit: 'quarters', tol: 0.15,
        hint: 'Cost ÷ profit per quarter.', why: `${$(cost)} ÷ ${$(add)} = <b>${ans} quarters</b>.` }; },
    c => { const A = [rnd(25, 35) * 10, 0], B = [K.TRAIN_COST, 0]; A[1] = r1(A[0] * rnd(10, 13) / 100); B[1] = r1(B[0] * rnd(16, 22) / 100);
      return { kind: 'choice', q: `Option A: a <b>${$(A[0])}</b> new line adding <b>${$(A[1])}</b> a quarter. Option B: a <b>${$(B[0])}</b> train on a busy line adding <b>${$(B[1])}</b> a quarter. Better return?`,
        opts: ['Option B', 'Option A', 'Same, both add profit'], ans: 0, hint: 'Profit ÷ cost for each.',
        why: `A returns ${r1(A[1] / A[0] * 100)}% a quarter, B returns ${r1(B[1] / B[0] * 100)}%. Smaller profit, but far less money tied up.` }; },
    c => { const p = c.p; const inv = p.invested > 0 && p.ebit > 0 ? p.invested : rnd(8, 14) * 100, e = p.invested > 0 && p.ebit > 0 ? p.ebit : rnd(6, 14) * 10; const ans = r1(e / inv * 100);
      return { kind: 'num', q: `You’ve invested <b>${$(inv)}</b> in track and trains, and operating profit was <b>${$(e)}</b> this quarter. Return on investment, as a %?`, ans, unit: '%', tol: 0.3,
        hint: 'Operating profit ÷ invested × 100.', why: `${$(e)} ÷ ${$(inv)} = <b>${ans}%</b> a quarter.` }; },
    c => { const inv = rnd(4, 12) * 100, pct = rnd(3, 12), e = inv * pct / 100;
      return { kind: 'num', q: `A railroad has <b>${$(inv)}</b> invested and earns <b>${$(e)}</b> operating profit a quarter. What’s its return on investment, as a %?`, ans: pct, unit: '%', tol: 0.3,
        hint: 'Operating profit ÷ invested × 100.', why: `${$(e)} ÷ ${$(inv)} = <b>${pct}%</b> a quarter.` }; }
  ],
  value: [
    c => { const p = c.p; const e = p.ebitda > 30 ? p.ebitda : rnd(8, 16) * 10, d = p.ebitda > 30 ? p.debt : rnd(2, 6) * 100; const ans = r1(e * 16 - d);
      return { kind: 'num', q: `Quarterly EBITDA is <b>${$(e)}</b>. A buyer pays <b>4 years of EBITDA</b> (quarterly × 16), and you owe <b>${$(d)}</b>. What do you walk away with?`, ans, unit: '$K', tol: Math.max(2, ans * 0.01),
        hint: 'Price = quarterly EBITDA × 16. Then subtract the debt.', why: `${$(e)} × 16 = ${$(e * 16)}, minus ${$(d)} debt = <b>${$(ans)}</b>.` }; },
    c => ({ kind: 'choice', q: 'Buyers pay quarterly EBITDA × 16. Which adds the most to your sale price?', opts: shuffle(['Raise EBITDA by $20K a quarter', 'Pay down $100K of debt from cash', 'Buy a $150K train that sits idle']), ansText: 'Raise EBITDA by $20K a quarter',
      hint: '$20K a quarter is $80K a year, times 4.', why: '$20K × 16 = <b>$320K</b> more value. Paying down debt only moves $100K from cash to equity, and an idle train adds nothing.' }),
    c => ({ kind: 'choice', q: 'A buyer looks at a quarter with a big one-time track write-off. How should it affect the price?', opts: shuffle(['Add it back: it won’t repeat', 'Lower the price for good', 'Ignore EBITDA, use net profit']), ansText: 'Add it back: it won’t repeat',
      hint: 'Will the write-off happen every quarter?', why: 'One-time items are added back so the price reflects what the railroad <b>normally</b> earns, just like add-backs in Deal Desk.' }),
    c => { const e = rnd(5, 15) * 10, add = rnd(1, 4) * 5;
      return { kind: 'num', q: `Buyers pay quarterly EBITDA × 16. If you raise quarterly EBITDA by <b>${$(add)}</b>, how much more is the railroad worth?`, ans: add * 16, unit: '$K', tol: 0.5,
        hint: `${$(add)} × 16.`, why: `${$(add)} × 16 = <b>${$(add * 16)}</b>. Each extra dollar of quarterly cash profit is worth 16 dollars at sale.` }; }
  ]
};
function fix(q) {
  if (q.kind === 'choice') { const right = q.opts[q.ansText ? q.opts.indexOf(q.ansText) : q.ans]; q.opts = shuffle(q.opts); q.ans = q.opts.indexOf(right); }
  return q;
}
/* Least recently asked question kind first, remembered across visits, so quarters and reviews rotate. */
const SEEN_KEY = 'gf:rail:seen';
let seen = {}; try { seen = JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch (e) {}
function freshGen(id, skip) {
  const ks = shuffle(GEN[id].map((f, i) => i)).filter(i => !(skip || []).includes(i)).sort((a, b) => (seen[id + a] || 0) - (seen[id + b] || 0));
  const i = ks[0]; seen.t = (seen.t || 0) + 1; seen[id + i] = seen.t;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
  return i;
}
function makeQ(levelId, g, p) {
  const c = ctxFrom(g, p);
  const q = GEN[levelId][freshGen(levelId)](c);
  fix(q); q.concept = levelId; return q;
}
function boardQs(levelIdx, g, p) {
  const id = LEVELS[levelIdx].id, c = ctxFrom(g, p), a = freshGen(id), b = freshGen(id, [a]);
  const qs = [GEN[id][a](c), GEN[id][b](c)];
  if (levelIdx > 0) { const pid = LEVELS[rnd(0, levelIdx - 1)].id; qs.push(GEN[pid][freshGen(pid)](c)); } else qs.push(GEN[id][freshGen(id, [a, b])](c));
  qs.forEach(fix);
  return qs;
}

/* "Explain it more" (deep.js): a longer explanation per level, whole numbers, formula with numbers filled in. */
const DEEP = {
  revenue: { t: 'Revenue: what customers pay you', s: [
    { h: 'In plain English', p: ['Revenue is the money customers pay you for moving their cargo. On a P&L it’s the first line, the **top line**. Every cost comes out of it further down.', 'In Cargo Line, a customer pays by the **carload**, and longer trips pay more.'] },
    { h: 'One trip, step by step', p: ['A Hauler carries **4 carloads**. Each carload pays **$1K for every 10 miles**.', 'On a 70-mile line:'],
      ex: { rows: [['Pay per carload', '70 ÷ 10 = $7K', ''], ['Carloads on the train', '4', 'in'], ['Revenue for one trip', '4 × $7K = $28K', 'tot']] } },
    { h: 'A whole quarter', p: ['A quarter is **90 days**. A Hauler goes 5 miles a day and spends 3 days loading.'],
      ex: { rows: [['Days driving', '70 ÷ 5 = 14', 'in'], ['+ loading days', '3', 'in'], ['= Days per trip', '17', 'sub'], ['Trips per quarter', '90 ÷ 17 = 5 (round down)', 'sub'], ['Revenue per quarter', '5 × $28K = $140K', 'tot']] },
      after: ['Revenue = **carloads delivered × pay per carload**. Every delivery pop-up on the map adds to this line.'] },
    { h: 'Common mistakes', li: ['Forgetting the 3 loading days, which makes you think you get more trips than you do.', 'Rounding trips up. 90 ÷ 17 = 5.3, but a 6th trip wouldn’t finish, so it’s 5.', 'Counting a loan or your starting cash as revenue. Only paying customers count.'] }
  ] },
  contrib: { t: 'Contribution: what each trip leaves you', s: [
    { h: 'In plain English', p: ['Revenue isn’t what you keep. Each trip also burns fuel and pays a crew. What’s left after those trip costs is the **contribution**: the money each trip contributes toward your other bills.'] },
    { h: 'Long haul vs short hop', p: ['Trip cost on a Hauler = **$2K crew + $1K fuel per 10 miles**. Compare two full trips:'],
      ex: { cols: ['', '20-mile hop → 80-mile haul'], rows: [['Revenue (4 carloads)', '4 × $2K = $8K → 4 × $8K = $32K', 'sub'], ['− Crew', '$2K → $2K', 'in'], ['− Fuel', '$2K → $8K', 'in'], ['= Contribution', '$4K → $22K', 'tot']] },
      after: ['The crew costs the same $2K whether the trip is short or long. On a short hop that fixed $2K eats a big share of a small fare. On a long haul it barely matters. That’s why long lines win.'] },
    { h: 'The half-empty trap', p: ['A town only ships so many carloads a quarter. If your train runs more trips than there is cargo, it leaves half empty, but still pays the full crew and fuel.', 'Example on a 60-mile line: full train $24K revenue − $8K costs = $16K. With only 1 carload: $6K − $8K = **−$2K**. The trip loses money.'],
      note: 'A second train only helps if the towns on that line ship enough cargo to fill both.' }
  ] },
  fixed: { t: 'Fixed costs and breakeven', s: [
    { h: 'In plain English', p: ['Some bills arrive every quarter even if no train moves: track upkeep, train maintenance, and head office. These are **fixed costs**. Trip costs (fuel, crew) are **variable**: they only happen when a train runs.'] },
    { h: 'Worked example', ex: { rows: [['Contribution from all trips', '$150K', 'sub'], ['− Track upkeep (60 miles × $1K per 10)', '$6K', 'in'], ['− Train maintenance (4 Haulers × $6K)', '$24K', 'in'], ['− Head office', '$60K', 'in'], ['= Cash profit (EBITDA)', '$60K', 'tot']] },
      p: ['Fixed costs: $6K + $24K + $60K = $90K. EBITDA = $150K − $90K = $60K.'] },
    { h: 'Breakeven', p: ['**Breakeven** is the contribution you need just to cover fixed costs. Here it’s $90K. Below that you lose money; every $1K of contribution above it is $1K of profit.', 'If each full trip contributes $16K, you need $90K ÷ $16K = 5.6, so **6 good trips** a quarter just to break even.'] },
    { h: 'Why it matters', p: ['Every train you add brings its own $6K of maintenance whether it’s busy or not. A train that only makes $5K of contribution a quarter actually loses $1K. Add trains only where there’s cargo to fill them.'] }
  ] },
  capex: { t: 'Capex and depreciation', s: [
    { h: 'In plain English', p: ['Buying a train is a big purchase that you use for years. That purchase is called **capex** (capital expense). If the P&L counted the whole $150K in the quarter you bought it, that quarter would look terrible and every later quarter would look too good.', 'So the P&L spreads the cost over the train’s life. Each quarter’s slice is **depreciation**.'] },
    { h: 'Worked example', ex: { rows: [['Hauler price', '$150K', ''], ['Life', '10 quarters', 'in'], ['Depreciation per quarter', '$150K ÷ 10 = $15K', 'sub'], ['60 miles of track ($2K a mile)', '$120K', ''], ['Life', '20 quarters', 'in'], ['Depreciation per quarter', '$120K ÷ 20 = $6K', 'sub']] },
      after: ['With that train and track: **operating profit = EBITDA − $15K − $6K**.'] },
    { h: 'Cash vs profit', p: ['These two move differently, and that confuses everyone at first:'],
      li: ['**Cash:** drops by the full $150K the day you buy the train.', '**Profit:** only feels $15K of it each quarter, for 10 quarters.', 'After 10 quarters the train is fully depreciated: no more depreciation, so profit looks higher, but the train is old.'] },
    { h: 'Payback', p: ['If the train adds $30K of operating profit a quarter, it pays back its $150K in $150K ÷ $30K = **5 quarters**.'] }
  ] },
  debt: { t: 'Debt and interest', s: [
    { h: 'In plain English', p: ['A loan lets you buy trains before you have the cash. The bank charges **interest** for it every quarter, until you pay the loan back.', 'Interest sits **below** operating profit on the P&L because it’s about how you paid for the railroad, not about how well the trains run.'] },
    { h: 'Worked example', ex: { rows: [['Operating profit', '$80K', 'sub'], ['Loan', '$300K', 'in'], ['Interest at 3% a quarter', '$300K × 0.03 = $9K', 'in'], ['= Net profit', '$80K − $9K = $71K', 'tot']] } },
    { h: 'When borrowing is worth it', p: ['Borrow $150K for a Hauler at 3%: interest is $4.5K a quarter. If the train adds $20K of operating profit, you keep $15.5K. **Good loan.**', 'If the train only adds $3K of profit, you lose $1.5K a quarter. **Bad loan.**'],
      note: 'Rates can change. When the bank doubles the rate to 6%, the same $300K loan costs $18K a quarter. Paying debt down is then like earning 6% guaranteed.' },
    { h: 'Paying a loan back', p: ['Paying back the loan itself (the $300K) is **not** a cost on the P&L. It reduces your cash and your debt, but only the interest is an expense.'] }
  ] },
  cut: { t: 'Line profit and one-time items', s: [
    { h: 'In plain English', p: ['A railroad can be losing money overall while some lines are great and others are bleeding. **Line profit** shows each line on its own: what it brings in minus the costs it causes.'] },
    { h: 'Worked example', ex: { cols: ['', 'Line A → Line B'], rows: [['Revenue', '$120K → $30K', 'sub'], ['− Trip costs', '$40K → $24K', 'in'], ['− Track upkeep', '$8K → $4K', 'in'], ['− Train maintenance', '$6K → $6K', 'in'], ['− Depreciation', '$19K → $17K', 'in'], ['= Line profit', '$47K → −$21K', 'tot']] },
      after: ['Close Line B and the whole railroad earns $21K more every quarter.'] },
    { h: 'The one-time hit', p: ['When you close a line, the track you haven’t finished depreciating gets **written off** at once. Say $40K of track is left on the books: this quarter shows a $40K loss.', 'It looks scary, but it happens **once**. From next quarter you’re $21K better off, every quarter. Buyers know to look past one-time items to the normal quarter.'] },
    { h: 'Careful', p: ['Head office ($70K) doesn’t go away when you close a line. Only cut a line if its own revenue doesn’t cover its own costs.'] }
  ] },
  roi: { t: 'Return on investment', s: [
    { h: 'In plain English', p: ['Profit alone doesn’t tell you if you used your money well. $90K of profit is great on $500K invested and poor on $3,000K. **Return on investment (ROI)** compares the two.'] },
    { h: 'Worked example', ex: { rows: [['Operating profit this quarter', '$90K', 'sub'], ['Money invested (trains + track)', '$1,000K', 'in'], ['Return', '$90K ÷ $1,000K = 9%', 'tot']] },
      after: ['9% a quarter is about 36% a year, a very good return.'] },
    { h: 'Comparing two choices', p: ['You have $300K. Option 1: two Haulers on a busy line, adding $45K a quarter. Option 2: one Express ($300K) on the same line, adding $30K a quarter.', 'Option 1: $45K ÷ $300K = **15%**, payback $300K ÷ $45K = about **7 quarters**.', 'Option 2: $30K ÷ $300K = **10%**, payback **10 quarters**.', 'Pick the choice with the higher return, not the one with the bigger profit number.'] },
    { h: 'Common mistakes', li: ['Dividing by revenue instead of money invested.', 'Forgetting the track. It’s part of what you invested.', 'Buying a fast train for a short line: lots of money in, little extra profit out.'] }
  ] },
  value: { t: 'Valuation: what the railroad is worth', s: [
    { h: 'In plain English', p: ['A buyer pays for the cash profit the railroad will keep making. Here the buyer pays **4 years of EBITDA**. A year has 4 quarters, so the price is **quarterly EBITDA × 16**.', 'Any debt is paid off from the price. What’s left is yours.'] },
    { h: 'Worked example', ex: { rows: [['Quarterly EBITDA', '$250K', 'sub'], ['× 16 (4 years)', '$4,000K', 'sub'], ['− Debt paid off', '$300K', 'in'], ['= Your payout', '$3,700K', 'tot']] } },
    { h: 'Why each $1K matters', p: ['Every extra $1K of quarterly EBITDA adds **$16K** to the price. Cutting a line that loses $10K a quarter raises your payout by $160K. Every $1K of debt you pay down adds $1K.', 'A loan that funds a train adding $20K a quarter of EBITDA adds $320K of value. That’s why buyers borrow to grow.'] },
    { h: 'Shocks', p: ['When fuel jumps, short lines suffer most, because fuel is a bigger share of what they earn. When a town booms, lines into it can carry more cargo, so a second train may suddenly pay off.'] }
  ] }
};
LEVELS.forEach(l => { if (DEEP[l.id]) { l.deep = DEEP[l.id].s; l.deepTitle = DEEP[l.id].t; } });
window.RAIL = { LEVELS, GEN, makeQ, boardQs, fmt: $ };
})();
