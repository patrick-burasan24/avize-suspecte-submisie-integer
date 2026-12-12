// Synthetic avize for the demo mode and the tests. NOT real data: every row is generated.
// makeDemoDay(zi, seed) returns exactly the shape of GET /avize/export: { zi, coloane, randuri }.
// generateDemoDay(zi, seed, { anomalies }) also returns which rows were planted, per detector type.

export const DEMO_DAYS = ['2026-05-06', '2026-05-13', '2026-05-20', '2026-05-27', '2026-06-03'];

export const DEMO_COLUMNS = ['rand', 'aviz_id', 'prefix_cod', 'data_emitere', 'zi', 'ora', 'tip_provenienta',
  'provenienta_id', 'operator_id', 'tip_operator', 'vehicul_id', 'mijloc', 'categorie', 'status', 'volum_mc'];

function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Picks a key from { key: weight } or an index from an array of weights.
function weighted(rnd, weights) {
  const entries = Array.isArray(weights) ? weights.map((w, i) => [i, w]) : Object.entries(weights);
  let total = 0;
  for (const [, w] of entries) total += w;
  let r = rnd() * total;
  for (const [k, w] of entries) if ((r -= w) < 0) return k;
  return entries[entries.length - 1][0];
}

function cumulative(weights) {
  const c = new Float64Array(weights.length);
  let t = 0;
  weights.forEach((w, i) => { t += w; c[i] = t; });
  return c;
}
function pickCum(rnd, cum) {
  const r = rnd() * cum[cum.length - 1];
  let lo = 0, hi = cum.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] > r) hi = mid; else lo = mid + 1; }
  return lo;
}

const pad = (n, w = 2) => String(n).padStart(w, '0');
const round3 = (v) => Math.round(v * 1000) / 1000;
const dayNumber = (zi) => Math.round((Date.UTC(+zi.slice(0, 4), +zi.slice(5, 7) - 1, +zi.slice(8, 10)) - Date.UTC(2026, 0, 1)) / 86400000);
const avizId = (dayNum, i) => `AV-${pad(dayNum * 25000 + i, 7)}`;

// Share of avize starting in each hour: busy 07–15, thin at night.
const HOUR_WEIGHTS = [0.2, 0.15, 0.12, 0.12, 0.2, 0.6, 2.5, 5, 7.5, 8.5, 8.5, 8, 7.5, 7, 6.5, 6, 5, 4, 3, 2, 1.2, 0.7, 0.4, 0.3];
const HOUR_CUM = cumulative(HOUR_WEIGHTS);
const STATUS = { confirmat_automat: 58, confirmat_manual: 24, in_tranzit: 10, editat: 3, anulat: 3, expirat: 1.5, respins: 0.5 };
const CATEGORIE = { intern: 97, intracomunitar: 2.5, extracomunitar: 0.5 };
const PREFIX = { DA: 55, AE: 20, DT: 10, null: 15 };

// The same population (operators, provenances, vehicles) is used on every day, so codes repeat across days.
let population;
function getPopulation() {
  if (population) return population;
  const rnd = prng(4242);
  const ops = [];
  let dep = 1, apv = 1, prv = 1;
  for (let i = 0; i < 1800; i++) {
    const provs = [];
    for (let j = 0, n = 1 + Math.floor(rnd() * 4); j < n; j++) {
      const t = weighted(rnd, { depozit: 55, apv: 40, alte: 5 });
      const id = t === 'depozit' ? `DEP-${pad(dep++, 5)}` : t === 'apv' ? `APV-${pad(apv++, 6)}` : `PRV-${pad(prv++, 5)}`;
      provs.push({ tip: t, id });
    }
    ops.push({ id: `OP-${pad(i * 3 + 101, 5)}`, tip: weighted(rnd, { PJ: 82, PF: 10, OCOL: 7, ALT: 1 }), provs, fleet: [] });
  }
  const opCum = cumulative(ops.map((_, i) => 1 / (i + 8)));
  const vehicles = [];
  for (let i = 0; i < 9500; i++) {
    const op = ops[pickCum(rnd, opCum)];
    const v = { id: `VEH-${pad(i * 4 + 1003, 6)}`, op };
    op.fleet.push(v);
    vehicles.push(v);
  }
  population = { ops, opCum, vehicles };
  return population;
}

const autoVolume = (rnd) => (rnd() < 0.72 ? 18 + 14 * (rnd() + rnd() + rnd()) / 3 : 4 + 14 * rnd());
const VOLUME = {
  auto: autoVolume,
  atelaj: (rnd) => 1 + 4 * (rnd() + rnd()) / 2,
  tehnologic: (rnd) => 2 + 13 * rnd(),
  feroviar: (rnd) => 60 + 200 * rnd(),
  naval: (rnd) => 300 + 1200 * rnd(),
};

export function generateDemoDay(zi, seed = dayNumber(zi) * 7919 + 17, { anomalies = true } = {}) {
  const rnd = prng(seed);
  const { ops, opCum, vehicles } = getPopulation();
  const dayNum = dayNumber(zi);
  const rows = [];
  const planted = { volum: [], cod: [], codCrossDay: [], vehicul: [], noapte: [], operatori: [], volumRepetat: [] };
  const randOp = () => ops[pickCum(rnd, opCum)];

  const add = (min, fields) => {
    const op = fields.op;
    const prov = fields.prov ?? op.provs[Math.floor(rnd() * op.provs.length)];
    const mijloc = fields.mijloc ?? 'auto';
    const row = {
      min, op, prov, mijloc,
      veh: fields.veh ?? null,
      vol: round3(fields.vol ?? VOLUME[mijloc](rnd)),
      status: fields.status ?? weighted(rnd, STATUS),
      categorie: weighted(rnd, CATEGORIE),
      prefix: weighted(rnd, PREFIX),
      noOp: rnd() < 0.0005,
    };
    rows.push(row);
    return row;
  };
  const startMin = () => pickCum(rnd, HOUR_CUM) * 60 + rnd() * 60;

  // Trucks: a few trips each, hours apart; late trips mostly dropped.
  const active = vehicles.slice();
  for (let i = active.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [active[i], active[j]] = [active[j], active[i]]; }
  const trucks = active.slice(0, 7900);
  const tripsOf = new Map();
  for (const v of trucks) {
    const k = 1 + weighted(rnd, [10, 18, 25, 22, 14, 8, 3]);
    let t = startMin();
    const trips = [];
    for (let n = 0; n < k && t < 1440; n++) {
      if (t < 21 * 60 || rnd() < 0.15) {
        trips.push(add(t, { op: rnd() < 0.92 ? v.op : randOp(), veh: rnd() < 0.002 ? null : v.id }));
      }
      t += 90 + -Math.log(1 - rnd()) * 80;
    }
    tripsOf.set(v, trips);
  }
  // Other means of transport: no vehicle code.
  for (const [mijloc, n] of [['atelaj', 170], ['tehnologic', 90], ['feroviar', 45], ['naval', 25]]) {
    for (let i = 0; i < n; i++) add(startMin(), { op: randOp(), mijloc });
  }

  if (anomalies) {
    const autoRows = rows.filter((r) => r.mijloc === 'auto');
    const randomRow = (list = rows) => list[Math.floor(rnd() * list.length)];
    const dayMin = () => (7 + rnd() * 10) * 60;

    // volum: trucks with 48–110 m³, carts with 9–19 m³, one train well above its peers.
    for (let i = 0; i < 14; i++) { const r = randomRow(autoRows); r.vol = round3(48 + 62 * rnd()); planted.volum.push(r); }
    const carts = rows.filter((r) => r.mijloc === 'atelaj');
    for (let i = 0; i < 4; i++) { const r = randomRow(carts); r.vol = round3(9 + 10 * rnd()); planted.volum.push(r); }
    const trains = rows.filter((r) => r.mijloc === 'feroviar');
    { const r = randomRow(trains); r.vol = round3(700 + 200 * rnd()); planted.volum.push(r); }

    // vehicul: 6 bursts of 3–10 avize within minutes, plus 3 pairs within a minute.
    const busy = trucks.filter((v) => tripsOf.get(v).length);
    for (let b = 0; b < 9; b++) {
      const v = randomRow(busy);
      const k = b < 6 ? 3 + Math.floor(rnd() * 8) : 2;
      let t = dayMin();
      for (let i = 0; i < k; i++) {
        planted.vehicul.push(add(t, { op: v.op, veh: v.id, status: b === 0 && i === 1 ? 'anulat' : undefined }));
        t += b < 6 ? 0.4 + rnd() * 2.2 : 0.3 + rnd() * 0.6;
      }
    }

    // noapte: 5 operators each emitting 4–8 avize one after another at 00–04, on different vehicles.
    const nightOps = ops.slice(20, 400).filter((o) => o.fleet.length >= 3);
    for (let s = 0; s < 5; s++) {
      const op = randomRow(nightOps);
      const prov = op.provs[0];
      const k = 4 + Math.floor(rnd() * 5);
      let t = (rnd() * 4) * 60;
      for (let i = 0; i < k; i++) {
        const v = op.fleet[i % op.fleet.length];
        planted.noapte.push(add(t, { op, prov, veh: i < op.fleet.length ? v.id : randomRow(vehicles).id }));
        t += 3 + rnd() * 12;
      }
    }

    // cod: 8 pairs and 2 triples on unrelated rows; 2 codes reused from the previous Wednesday.
    for (let i = 0; i < 10; i++) {
      const group = [randomRow(autoRows), randomRow(autoRows), ...(i >= 8 ? [randomRow(autoRows)] : [])];
      group.forEach((r) => { r.sameAs = group[0]; });
      planted.cod.push(...group);
    }
    for (let i = 0; i < 2; i++) { const r = randomRow(autoRows); r.forceId = avizId(dayNum - 7, Math.floor(rnd() * 20000)); planted.codCrossDay.push(r); }

    // operatori: 3 vehicles on avize of 4 different operators, 25–30 minutes apart.
    for (let i = 0; i < 3; i++) {
      const v = randomRow(busy);
      let t = dayMin();
      for (let j = 0; j < 4; j++) { planted.operatori.push(add(t, { op: ops[(i * 37 + j * 11 + 50) % ops.length], veh: v.id })); t += 25 + rnd() * 5; }
    }

    // volumRepetat: 3 vehicles with 5 trips hours apart, all with exactly the same volume.
    for (let i = 0; i < 3; i++) {
      const v = randomRow(busy);
      const vol = round3(20 + 10 * rnd());
      let t = (6 + rnd() * 2) * 60;
      for (let j = 0; j < 5; j++) { planted.volumRepetat.push(add(t, { op: v.op, veh: v.id, vol })); t += 100 + rnd() * 60; }
    }

    // Noise just under the thresholds: full trucks at 33–40 m³, legit pairs 25–60 minutes apart.
    for (let i = 0; i < 90; i++) randomRow(autoRows).vol = round3(33 + 7 * rnd());
    for (let i = 0; i < 20; i++) { const v = randomRow(busy); const t = dayMin(); add(t, { op: v.op, veh: v.id }); add(t + 25 + rnd() * 35, { op: v.op, veh: v.id }); }
  }

  rows.sort((x, y) => x.min - y.min);
  rows.forEach((r, i) => { r.rand = dayNum * 100000 + i; r.id = r.forceId ?? avizId(dayNum, i); });
  for (const r of rows) if (r.sameAs) r.id = r.sameAs.id;

  const randuri = rows.map((r) => {
    const m = Math.min(1439.99, Math.max(0, r.min));
    const h = Math.floor(m / 60), mm = Math.floor(m % 60), ss = Math.floor((m * 60) % 60);
    return [r.rand, r.id, r.prefix === 'null' ? null : r.prefix, `${zi}T${pad(h)}:${pad(mm)}:${pad(ss)}`, zi, h,
      r.prov.tip, r.prov.id, r.noOp ? null : r.op.id, r.op.tip, r.veh, r.mijloc, r.categorie, r.status, r.vol];
  });
  const rands = {};
  for (const [k, list] of Object.entries(planted)) rands[k] = new Set(list.map((r) => r.rand));
  return { day: { zi, coloane: DEMO_COLUMNS.slice(), randuri }, planted: rands };
}

export function makeDemoDay(zi, seed) {
  return generateDemoDay(zi, seed).day;
}
