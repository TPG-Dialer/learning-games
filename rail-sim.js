/* Cargo Line: the business simulation. Pure logic, no drawing, so it can be tested on its own.
   Money is in $K. A quarter is 90 days; it plays in Q_LEN real seconds.
   Every train runs on a fixed schedule, so trips per quarter are exact:
   trip days = miles ÷ speed + 3 loading days, trips = floor(90 ÷ trip days). */
(function (root) {
const K = {
  DAYS: 90, Q_LEN: 40, LOAD_DAYS: 3,
  FUEL: 0.1,          // $K per mile ($1K per 10 miles)
  CAR_PAY: 0.1,       // $K per mile per carload ($1K per 10 miles)
  TRACK_MILE: 2, TRACK_UPKEEP: 0.1, TRACK_LIFE: 20, TRAIN_LIFE: 10,
  SUPPLY: { 1: 8, 2: 16, 3: 24 },   // carloads a quarter each town ships down each of its lines
  START_POOL: 4, SELL_PCT: 0.6,
  // the basic train, used by question text
  TRAIN_COST: 150, TRAIN_CAP: 4, TRAIN_MAINT: 6, CREW: 2
};
const TYPES = {
  hauler: { id: 'hauler', name: 'Hauler', cost: 150, speed: 5, cars: 4, crew: 2, maint: 6, color: '#c2410c', blurb: 'Cheap and steady.' },
  express: { id: 'express', name: 'Express', cost: 300, speed: 10, cars: 4, crew: 3, maint: 10, color: '#1d4ed8', blurb: 'Twice as fast, so more trips.' },
  heavy: { id: 'heavy', name: 'Big Hauler', cost: 250, speed: 5, cars: 6, crew: 3, maint: 10, color: '#15803d', blurb: 'Slow, but carries 6 carloads.' }
};
const r1 = v => Math.round(v * 10) / 10;
const miles = (a, b) => Math.max(10, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 100) * 10);
const carPay = mi => r1(mi * K.CAR_PAY);
const tripDays = (type, mi) => mi / TYPES[type].speed + K.LOAD_DAYS;
const tripsPerQ = (type, mi) => Math.floor(K.DAYS / tripDays(type, mi) + 1e-9);
const tripCost = (g, mi, type) => r1(TYPES[type || 'hauler'].crew + K.FUEL * mi * (g ? g.fuelMult : 1));
const dayNow = g => g.t / K.Q_LEN * K.DAYS;
const other = e => e === 'a' ? 'b' : 'a';

function newGame(level) {
  const g = {
    level, towns: level.towns.map(t => Object.assign({}, t)), lines: [], nextId: 1,
    cash: level.cash, debt: 0, rate: level.rate || 0, fuelMult: 1, overhead: level.overhead || 0,
    q: 1, t: 0, history: [], cur: null, pops: []
  };
  g.cur = blankQ(g);
  (level.prebuilt || []).forEach(p => { const l = addLine(g, p[0], p[1], true); for (let i = 0; i < p[2]; i++) addTrain(g, l.id, true, p[3] || 'hauler'); });
  return g;
}
const town = (g, id) => g.towns.find(t => t.id === id);
const line = (g, id) => g.lines.find(l => l.id === id);
function blankQ(g) { return { rev: 0, trip: 0, trips: 0, cars: 0, capex: 0, sales: 0, writeoff: 0, gain: 0, borrowed: 0, repaid: 0, startCash: g.cash, byLine: {} }; }
function lq(g, l) { return g.cur.byLine[l.id] || (g.cur.byLine[l.id] = { rev: 0, trip: 0, trips: 0, cars: 0 }); }
const supply = (g, id) => { const t = town(g, id); return K.SUPPLY[t.size] * (t.boom || 1); };

function lineCost(g, a, b) { const m = miles(town(g, a), town(g, b)); return { miles: m, cost: Math.round(m * K.TRACK_MILE) }; }
function hasLine(g, a, b) { return g.lines.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)); }
function addLine(g, a, b, free) {
  const c = lineCost(g, a, b);
  if (!free) { if (g.cash < c.cost) return null; g.cash -= c.cost; g.cur.capex += c.cost; }
  const l = { id: 'L' + (g.nextId++), a, b, miles: c.miles, cost: c.cost, book: c.cost, trains: [], pool: { a: K.START_POOL, b: K.START_POOL }, built: g.q };
  g.lines.push(l); return l;
}
function schedule(tr, l, startDay, end) {
  tr.t0 = startDay; tr.end0 = end; tr.dep = 0; tr.arr = 0; tr.T = tripDays(tr.type, l.miles); tr.travel = l.miles / TYPES[tr.type].speed;
}
function addTrain(g, lid, free, type) {
  type = type || 'hauler'; const T = TYPES[type], l = line(g, lid); if (!l) return null;
  if (!free) { if (g.cash < T.cost) return null; g.cash -= T.cost; g.cur.capex += T.cost; }
  const end = l.trains.length % 2 ? 'b' : 'a';
  const tr = { id: 'T' + (g.nextId++), type, book: T.cost, load: 0 };
  schedule(tr, l, dayNow(g), end); l.trains.push(tr); return tr;
}
function sellTrain(g, lid, idx) {
  const l = line(g, lid); if (!l || !l.trains.length) return 0;
  const tr = idx == null ? l.trains.pop() : l.trains.splice(idx, 1)[0]; const got = Math.round(tr.book * K.SELL_PCT);
  if (tr.load) l.pool[tr.dep % 2 ? tr.end0 : other(tr.end0)] += tr.load;
  g.cash += got; g.cur.sales += got; const diff = got - tr.book;
  if (diff < 0) g.cur.writeoff += -diff; else g.cur.gain += diff;
  return got;
}
function closeLine(g, lid) {
  const l = line(g, lid); if (!l) return;
  while (l.trains.length) sellTrain(g, lid);
  g.cur.writeoff += Math.round(l.book); g.lines = g.lines.filter(x => x !== l);
}
function borrow(g, amt) { if (!g.level.loans) return false; if (g.debt + amt > g.level.loans) return false; g.debt += amt; g.cash += amt; g.cur.borrowed += amt; return true; }
function repay(g, amt) { amt = Math.min(amt, g.debt, Math.max(0, g.cash)); g.debt -= amt; g.cash -= amt; g.cur.repaid += amt; return amt; }

/* Where a train is right now, for drawing. */
function trainPos(g, l, tr) {
  const d = Math.max(0, dayNow(g) - tr.t0), k = Math.floor(d / tr.T + 1e-9), ph = d - k * tr.T;
  const from = k % 2 ? other(tr.end0) : tr.end0;
  if (ph < K.LOAD_DAYS) return { pos: from === 'a' ? 0 : 1, dir: from === 'a' ? 1 : -1, moving: false, load: 0 };
  const f = Math.min(1, (ph - K.LOAD_DAYS) / tr.travel);
  return { pos: from === 'a' ? f : 1 - f, dir: from === 'a' ? 1 : -1, moving: true, load: tr.load };
}
/* Advance the world by dt real seconds. Returns true when the quarter ends. */
function step(g, dt) {
  g.t = Math.min(K.Q_LEN, g.t + dt); const day = dayNow(g) + 1e-9, ddays = dt / K.Q_LEN * K.DAYS;
  for (const l of g.lines) {
    l.pool.a = Math.min(supply(g, l.a) * 2, l.pool.a + supply(g, l.a) / K.DAYS * ddays);
    l.pool.b = Math.min(supply(g, l.b) * 2, l.pool.b + supply(g, l.b) / K.DAYS * ddays);
    for (const tr of l.trains) {
      for (;;) {
        const depAt = tr.t0 + tr.dep * tr.T + K.LOAD_DAYS, arrAt = tr.t0 + (tr.arr + 1) * tr.T;
        if (tr.dep === tr.arr && depAt <= day) {
          const end = tr.dep % 2 ? other(tr.end0) : tr.end0, cap = TYPES[tr.type].cars;
          tr.load = Math.min(cap, Math.floor(l.pool[end] + 1e-9)); l.pool[end] -= tr.load; tr.dep++;
        } else if (tr.arr < tr.dep && arrAt <= day) {
          const to = tr.arr % 2 ? tr.end0 : other(tr.end0), cars = tr.load, pay = carPay(l.miles), rev = r1(cars * pay), cost = tripCost(g, l.miles, tr.type);
          const s = lq(g, l); s.rev += rev; s.trip += cost; s.trips++; s.cars += cars;
          g.cur.rev += rev; g.cur.trip += cost; g.cur.trips++; g.cur.cars += cars; g.cash = r1(g.cash + rev - cost);
          const info = { town: l[to], line: l.id, type: tr.type, cars, pay, rev, cost, miles: l.miles, crew: TYPES[tr.type].crew, fuel: r1(cost - TYPES[tr.type].crew), net: r1(rev - cost), age: 0 };
          g.pops.push(info);
          if (!g.firstTrip) g.firstTrip = info;
          if (rev < cost && !g.firstLoss) g.firstLoss = info;
          tr.load = 0; tr.arr++;
        } else break;
      }
    }
  }
  return g.t >= K.Q_LEN;
}

/* Close the books for the quarter: fixed costs, depreciation, interest. Returns the P&L. */
function closeQuarter(g) {
  const c = g.cur, lines = {};
  let upkeep = 0, dep = 0, maint = 0;
  for (const l of g.lines) {
    const s = c.byLine[l.id] || { rev: 0, trip: 0, trips: 0, cars: 0 };
    const up = Math.round(l.miles * K.TRACK_UPKEEP), mt = l.trains.reduce((a, t) => a + TYPES[t.type].maint, 0);
    const d1 = Math.min(l.book, l.cost / K.TRACK_LIFE); l.book -= d1;
    let d2 = 0; l.trains.forEach(tr => { const d = Math.min(tr.book, TYPES[tr.type].cost / K.TRAIN_LIFE); tr.book -= d; d2 += d; });
    upkeep += up; maint += mt; dep += d1 + d2;
    lines[l.id] = { id: l.id, a: l.a, b: l.b, miles: l.miles, trains: l.trains.length, types: l.trains.map(t => t.type), trips: s.trips, cars: s.cars, pay: carPay(l.miles),
      rev: r1(s.rev), trip: r1(s.trip), contrib: r1(s.rev - s.trip), upkeep: up + mt, track: up, maint: mt, dep: r1(d1 + d2), trackDep: r1(d1), trainDep: r1(d2), cost: l.cost,
      tripCost: s.trips ? r1(s.trip / s.trips) : tripCost(g, l.miles), profit: r1(s.rev - s.trip - up - mt - d1 - d2) };
  }
  const interest = r1(g.debt * g.rate);
  const p = { q: g.q, rev: r1(c.rev), trip: r1(c.trip), trips: c.trips, cars: c.cars };
  p.contrib = r1(p.rev - p.trip);
  p.upkeep = upkeep + maint; p.track = upkeep; p.maint = maint; p.overhead = g.overhead;
  p.ebitda = r1(p.contrib - p.upkeep - p.overhead);
  p.dep = r1(dep); p.ebit = r1(p.ebitda - p.dep);
  p.interest = interest; p.oneTime = r1(c.gain - c.writeoff);
  p.net = r1(p.ebit - p.interest + p.oneTime);
  g.cash = r1(g.cash - p.upkeep - p.overhead - interest);
  p.capex = c.capex; p.sales = c.sales; p.borrowed = c.borrowed; p.repaid = c.repaid;
  p.startCash = r1(c.startCash); p.cash = r1(g.cash); p.debt = g.debt; p.rate = g.rate; p.fuelMult = g.fuelMult;
  p.invested = r1(g.lines.reduce((a, l) => a + l.cost + l.trains.reduce((b, t) => b + TYPES[t.type].cost, 0), 0));
  p.trains = g.lines.reduce((a, l) => a + l.trains.length, 0);
  p.trainList = g.lines.flatMap(l => l.trains.map(t => t.type));
  p.lines = lines;
  g.history.push(p);
  return p;
}
/* New quarter: every train restarts its schedule from the station it last reached. */
function nextQuarter(g) {
  g.q++; g.t = 0; g.cur = blankQ(g);
  g.lines.forEach(l => l.trains.forEach(tr => {
    const at = tr.arr % 2 ? other(tr.end0) : tr.end0;
    if (tr.load) { l.pool[at] += tr.load; tr.load = 0; }
    schedule(tr, l, 0, at);
  }));
}
function liveQ(g) { const c = g.cur; return { rev: r1(c.rev), trip: r1(c.trip), contrib: r1(c.rev - c.trip), trips: c.trips, cars: c.cars }; }

/* Planner: what a train of each type would do on a line over one full quarter, if it ran there alone. */
function plan(g, a, b) {
  const mi = miles(town(g, a), town(g, b)), sa = supply(g, a), sb = supply(g, b), pay = carPay(mi);
  return Object.values(TYPES).map(T => {
    const trips = tripsPerQ(T.id, mi), fromA = Math.ceil(trips / 2), fromB = Math.floor(trips / 2);
    const cars = Math.min(fromA * T.cars, sa) + Math.min(fromB * T.cars, sb);
    const rev = r1(cars * pay), cost = r1(trips * tripCost(g, mi, T.id));
    return { type: T.id, name: T.name, price: T.cost, speed: T.speed, cap: T.cars, days: tripDays(T.id, mi), trips, cars, full: trips * T.cars, supplyA: sa, supplyB: sb, rev, cost, kept: r1(rev - cost), maint: T.maint, dep: T.cost / K.TRAIN_LIFE, profit: r1(rev - cost - T.maint - T.cost / K.TRAIN_LIFE) };
  });
}

root.RailSim = { K, TYPES, miles, carPay, tripCost, tripDays, tripsPerQ, supply, plan, trainPos, newGame, town, line, lineCost, hasLine, addLine, addTrain, sellTrain, closeLine, borrow, repay, step, closeQuarter, nextQuarter, liveQ };
})(typeof window !== 'undefined' ? window : globalThis);
