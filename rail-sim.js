/* Cargo Line: the business simulation. Pure logic, no drawing, so it can be tested on its own.
   Money is in $K. Time is game seconds; one quarter = Q_LEN seconds. */
(function (root) {
const K = {
  Q_LEN: 40,          // seconds of play per quarter
  SPEED: 12,          // miles per second
  LOAD_TIME: 1.5,     // seconds at each station
  FARE: 0.01,         // $K per ton-mile, so a 10-ton carload pays miles ÷ 10 ($K)
  CAR: 10,            // tons per carload
  CREW: 2,            // $K per trip
  FUEL: 0.1,          // $K per mile ($1K per 10 miles)
  TRAIN_COST: 150, TRAIN_CAP: 40, TRAIN_MAINT: 6, TRAIN_LIFE: 10,
  TRACK_MILE: 2, TRACK_UPKEEP: 0.1, TRACK_LIFE: 20,
  SUPPLY: 1.5,        // tons per second per town size
  POOL_CAP: 120, SELL_PCT: 0.6
};
const miles = (a, b) => Math.max(10, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 100) * 10);
const carPay = mi => mi * K.CAR * K.FARE, tripCost = (g, mi) => r1(K.CREW + K.FUEL * mi * (g ? g.fuelMult : 1));

function newGame(level) {
  const g = {
    level, towns: level.towns.map(t => Object.assign({}, t)), lines: [], nextId: 1,
    cash: level.cash, debt: 0, rate: level.rate || 0, fuelMult: 1, overhead: level.overhead || 0,
    q: 1, t: 0, events: [], history: [], cur: null, pops: [], log: []
  };
  g.cur = blankQ(g);
  (level.prebuilt || []).forEach(p => { const l = addLine(g, p[0], p[1], true); for (let i = 0; i < p[2]; i++) addTrain(g, l.id, true); });
  return g;
}
const town = (g, id) => g.towns.find(t => t.id === id);
const line = (g, id) => g.lines.find(l => l.id === id);
function blankQ(g) { return { rev: 0, trip: 0, trips: 0, tons: 0, cars: 0, capex: 0, sales: 0, writeoff: 0, gain: 0, borrowed: 0, repaid: 0, startCash: g.cash, byLine: {} }; }
function lq(g, l) { return g.cur.byLine[l.id] || (g.cur.byLine[l.id] = { rev: 0, trip: 0, trips: 0, tons: 0, cars: 0 }); }

function lineCost(g, a, b) { const m = miles(town(g, a), town(g, b)); return { miles: m, cost: Math.round(m * K.TRACK_MILE) }; }
function hasLine(g, a, b) { return g.lines.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)); }
function addLine(g, a, b, free) {
  const c = lineCost(g, a, b);
  if (!free) { if (g.cash < c.cost) return null; g.cash -= c.cost; g.cur.capex += c.cost; }
  const l = { id: 'L' + (g.nextId++), a, b, miles: c.miles, cost: c.cost, book: c.cost, trains: [], pool: { a: 40, b: 40 }, built: g.q };
  g.lines.push(l); return l;
}
function addTrain(g, lid, free) {
  const l = line(g, lid); if (!l) return null;
  if (!free) { if (g.cash < K.TRAIN_COST) return null; g.cash -= K.TRAIN_COST; g.cur.capex += K.TRAIN_COST; }
  const n = l.trains.length, end = n % 2 ? 'b' : 'a';
  const tr = { id: 'T' + (g.nextId++), book: K.TRAIN_COST, pos: end === 'a' ? 0 : 1, dir: end === 'a' ? 1 : -1, state: 'load', wait: K.LOAD_TIME * (1 + n * 0.7), load: 0 };
  l.trains.push(tr); return tr;
}
function sellTrain(g, lid) {
  const l = line(g, lid); if (!l || !l.trains.length) return 0;
  const tr = l.trains.pop(); const got = Math.round(tr.book * K.SELL_PCT);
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

function townRate(g, end, other) { return K.SUPPLY * end.size * (0.6 + 0.2 * other.size) * (end.boom || 1); }

/* Advance the world by dt seconds. Returns true when the quarter ends. */
function step(g, dt) {
  g.t += dt;
  for (const l of g.lines) {
    const A = town(g, l.a), B = town(g, l.b);
    l.pool.a = Math.min(K.POOL_CAP, l.pool.a + townRate(g, A, B) * dt);
    l.pool.b = Math.min(K.POOL_CAP, l.pool.b + townRate(g, B, A) * dt);
    for (const tr of l.trains) {
      if (tr.state === 'load') {
        tr.wait -= dt;
        if (tr.wait <= 0) {
          const end = tr.dir > 0 ? 'a' : 'b';
          tr.load = Math.min(K.TRAIN_CAP, Math.floor(l.pool[end] / K.CAR) * K.CAR); l.pool[end] -= tr.load; tr.state = 'move';
        }
      } else {
        tr.pos += tr.dir * K.SPEED * dt / l.miles;
        if (tr.pos >= 1 || tr.pos <= 0) {
          tr.pos = tr.pos >= 1 ? 1 : 0;
          const cars = tr.load / K.CAR, rev = r1(cars * carPay(l.miles));
          const cost = tripCost(g, l.miles);
          const s = lq(g, l);
          s.rev += rev; s.trip += cost; s.trips++; s.tons += tr.load; s.cars += cars;
          g.cur.rev += rev; g.cur.trip += cost; g.cur.trips++; g.cur.tons += tr.load; g.cur.cars += cars;
          g.cash += rev - cost;
          g.pops.push({ town: tr.pos >= 1 ? l.b : l.a, line: l.id, cars, pay: carPay(l.miles), rev, cost, net: r1(rev - cost), age: 0 });
          if (!g.firstTrip) g.firstTrip = { line: l.id, cars, pay: carPay(l.miles), rev, cost, miles: l.miles, fuel: r1(cost - K.CREW) };
          if (rev < cost && !g.firstLoss) g.firstLoss = { line: l.id, cars, pay: carPay(l.miles), rev, cost, miles: l.miles, fuel: r1(cost - K.CREW) };
          tr.dir = -tr.dir; tr.state = 'load'; tr.wait = K.LOAD_TIME; tr.load = 0;
        }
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
    const s = c.byLine[l.id] || { rev: 0, trip: 0, trips: 0, tons: 0, cars: 0 };
    const up = Math.round(l.miles * K.TRACK_UPKEEP), mt = l.trains.length * K.TRAIN_MAINT;
    const d1 = Math.min(l.book, l.cost / K.TRACK_LIFE); l.book -= d1;
    let d2 = 0; l.trains.forEach(tr => { const d = Math.min(tr.book, K.TRAIN_COST / K.TRAIN_LIFE); tr.book -= d; d2 += d; });
    upkeep += up; maint += mt; dep += d1 + d2;
    lines[l.id] = { id: l.id, a: l.a, b: l.b, miles: l.miles, trains: l.trains.length, trips: s.trips, tons: Math.round(s.tons), cars: s.cars, pay: carPay(l.miles), tripCost: tripCost(g, l.miles), track: up, maint: mt, trackDep: r1(d1), trainDep: r1(d2), cost: l.cost,
      rev: r1(s.rev), trip: r1(s.trip), contrib: r1(s.rev - s.trip), upkeep: up + mt, dep: r1(d1 + d2), profit: r1(s.rev - s.trip - up - mt - d1 - d2) };
  }
  const interest = r1(g.debt * g.rate);
  const p = { q: g.q, rev: r1(c.rev), trip: r1(c.trip), trips: c.trips, tons: Math.round(c.tons), cars: c.cars };
  p.contrib = r1(p.rev - p.trip);
  p.upkeep = upkeep + maint; p.track = upkeep; p.maint = maint; p.overhead = g.overhead;
  p.ebitda = r1(p.contrib - p.upkeep - p.overhead);
  p.dep = r1(dep); p.ebit = r1(p.ebitda - p.dep);
  p.interest = interest; p.oneTime = r1(c.gain - c.writeoff);
  p.net = r1(p.ebit - p.interest + p.oneTime);
  g.cash -= p.upkeep + p.overhead + interest;
  p.capex = c.capex; p.sales = c.sales; p.borrowed = c.borrowed; p.repaid = c.repaid;
  p.startCash = r1(c.startCash); p.cash = r1(g.cash); p.debt = g.debt; p.rate = g.rate; p.fuelMult = g.fuelMult;
  p.invested = r1(g.lines.reduce((a, l) => a + l.cost + l.trains.length * K.TRAIN_COST, 0));
  p.assets = r1(g.lines.reduce((a, l) => a + l.book + l.trains.reduce((b, t) => b + t.book, 0), 0));
  p.trains = g.lines.reduce((a, l) => a + l.trains.length, 0);
  p.lines = lines;
  g.history.push(p);
  return p;
}
function nextQuarter(g) { g.q++; g.t = 0; g.cur = blankQ(g); }
/* Live, partial P&L for the quarter so far (no fixed costs yet). */
function liveQ(g) { const c = g.cur; return { rev: r1(c.rev), trip: r1(c.trip), contrib: r1(c.rev - c.trip), trips: c.trips }; }
const r1 = v => Math.round(v * 10) / 10;

root.RailSim = { K, miles, carPay, tripCost, newGame, town, line, lineCost, hasLine, addLine, addTrain, sellTrain, closeLine, borrow, repay, step, closeQuarter, nextQuarter, liveQ, townRate };
})(typeof window !== 'undefined' ? window : globalThis);
