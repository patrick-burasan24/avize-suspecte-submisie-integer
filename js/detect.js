// Detection engine for "Avize suspecte". Pure functions, no DOM: runs in the browser and in Node ≥ 20.
//
//   const avize = fromExport(json);            // one or more days, concatenated
//   const stats = computeStats(avize);         // facts from the data itself (compute once)
//   const res = detect(avize, settings, stats); // re-run on every slider change
//
// The app flags avize that deserve a look; it never accuses. Texts say "merită verificat".

const BASE_MIN = Date.UTC(2026, 0, 1) / 60000;

// ---------------------------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------------------------

// Column names are matched after lower-casing, stripping diacritics and turning separators into "_",
// so "Operator ID", "operator.id" and "operator_id" all match. First alias present wins.
const ALIASES = {
  rand: ['rand', 'nr_rand', 'id_rand', 'row'],
  id: ['aviz_id', 'id_aviz', 'cod_aviz', 'aviz', 'nr_aviz'],
  prefix: ['prefix_cod', 'prefix'],
  ts: ['data_emitere', 'emis_la', 'data_ora', 'data', 'timestamp'],
  zi: ['zi', 'ziua', 'day'],
  ora: ['ora', 'hour'],
  tipProv: ['tip_provenienta', 'provenienta_tip', 'tip_prov'],
  prov: ['provenienta_id', 'id_provenienta', 'provenienta', 'prov_id'],
  op: ['operator_id', 'id_operator', 'operator', 'op_id', 'op'],
  tipOp: ['tip_operator', 'operator_tip', 'tip_op'],
  veh: ['vehicul_id', 'id_vehicul', 'vehicul', 'veh_id', 'vehicle_id'],
  mijloc: ['mijloc', 'mijloc_transport', 'mijloc_de_transport', 'tip_mijloc'],
  categorie: ['categorie', 'categoria', 'categorie_transport'],
  status: ['status', 'status_cod', 'stare'],
  vol: ['volum_mc', 'volum_m3', 'volum', 'vol'],
};

const clean = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

// Enum values arrive as "auto" or as { cod: "auto", eticheta: "Auto" }; nested operator as { id, tip }.
const code = (v) => {
  if (v && typeof v === 'object') v = v.cod ?? v.id ?? null;
  return v === '' || v === undefined ? null : v;
};
const toNum = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

// "2026-05-06T02:00:28" -> minutes since 2026-01-01T00:00, read straight from the string (Date.UTC is
// only arithmetic here), so the browser's timezone never shifts Romanian local time.
export function parseMin(ts) {
  if (typeof ts !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?)?/.exec(ts);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) / 60000 - BASE_MIN + (m[6] ? +m[6] / 60 : 0);
}

function normalize(get, ziFallback, i) {
  const rawTs = code(get('ts'));
  const ts = rawTs == null ? null : String(rawTs);
  const zi = code(get('zi')) ?? (ts ? ts.slice(0, 10) : ziFallback ?? null);
  let ora = toNum(code(get('ora')));
  if (ora == null && ts && ts.length >= 13) ora = toNum(ts.slice(11, 13));
  let min = parseMin(ts);
  if (min == null && zi) min = parseMin(`${zi}T${String(ora ?? 0).padStart(2, '0')}:00:00`);
  const id = code(get('id'));
  return {
    rand: toNum(code(get('rand'))) ?? i,
    id: id == null ? null : String(id),
    prefix: code(get('prefix')),
    ts,
    min,
    zi,
    ora,
    tipProv: code(get('tipProv')),
    prov: code(get('prov')),
    op: code(get('op')),
    tipOp: code(get('tipOp')),
    veh: code(get('veh')),
    mijloc: code(get('mijloc')),
    categorie: code(get('categorie')),
    status: code(get('status')),
    vol: toNum(code(get('vol'))),
  };
}

// GET /avize/export -> { zi, coloane, randuri }. Unknown columns are ignored.
export function fromExport(json) {
  const cols = (json?.coloane || []).map(clean);
  const idx = {};
  for (const [key, names] of Object.entries(ALIASES)) {
    idx[key] = names.map((n) => cols.indexOf(n)).find((i) => i >= 0) ?? -1;
  }
  const zi = json?.zi ?? null;
  return (json?.randuri || []).map((row, i) => normalize((k) => (idx[k] >= 0 ? row[idx[k]] : undefined), zi, i));
}

// Paginated lists (/vehicule/{id}/avize, /operatori/{id}/avize, /avize/{aviz_id}): pass `page.date`.
// Nested objects are flattened one level: operator: { id, tip } -> operator_id, operator_tip.
export function fromObjects(list) {
  return (list || []).map((o, i) => {
    const flat = {};
    for (const [k, v] of Object.entries(o || {})) {
      const ck = clean(k);
      flat[ck] = v;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [sk, sv] of Object.entries(v)) flat[`${ck}_${clean(sk)}`] = sv;
      }
    }
    const get = (key) => {
      for (const n of ALIASES[key]) if (flat[n] !== undefined) return flat[n];
      return undefined;
    };
    return normalize(get, null, i);
  });
}

// ---------------------------------------------------------------------------------------------
// Formatting (Romanian)
// ---------------------------------------------------------------------------------------------

const nf = {};
export function fmtNum(n, decimals = 0) {
  if (n == null || !Number.isFinite(n)) return '—';
  nf[decimals] ??= new Intl.NumberFormat('ro-RO', { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
  return nf[decimals].format(n);
}

// 28.4 -> "28,4 m³"; 3.25 -> "3,25 m³"; 1234 -> "1234 m³"; 450000 -> "450.000 m³"
export function fmtVol(v) {
  if (v == null || !Number.isFinite(v)) return '—';
  return `${fmtNum(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2)} m³`;
}

const pad2 = (n) => String(n).padStart(2, '0');

// Minutes (since 2026-01-01 or of the day, both work) -> "02:14"
export function fmtTime(min) {
  if (min == null || !Number.isFinite(min)) return '—';
  const m = ((Math.floor(min) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

const MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august',
  'septembrie', 'octombrie', 'noiembrie', 'decembrie'];

// "2026-05-06" -> "6 mai 2026"
export function fmtDay(zi) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(zi || '');
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : '—';
}

// Romanian plural with numbers: 1 aviz, 2 avize, 20 de avize, 101 avize, 120 de avize.
export function plural(n, one, many) {
  if (n === 1) return `1 ${one}`;
  const r = Math.abs(Math.round(n)) % 100;
  return `${fmtNum(n)}${r >= 20 || (r === 0 && n !== 0) ? ' de ' : ' '}${many}`;
}

const fmtX = (r) => fmtNum(r, 1);
const fmtPct = (share) => `${fmtNum(share * 100, share < 0.1 ? 1 : 0)}%`;
const whenOf = (a) => (a.zi ? `${fmtDay(a.zi).replace(/ \d{4}$/, '')}, ${fmtTime(a.min)}` : fmtTime(a.min));

// 9.4 -> "9 minute"; 0.5 -> "mai puțin de un minut"
function spanText(minutes) {
  if (minutes < 1) return 'mai puțin de un minut';
  return plural(Math.round(minutes), 'minut', 'minute');
}
// 200 -> "3 ore și 20 de minute"
function durText(minutes) {
  if (minutes == null) return '—';
  if (minutes < 60) return spanText(minutes);
  const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
  return m ? `${plural(h, 'oră', 'ore')} și ${plural(m, 'minut', 'minute')}` : plural(h, 'oră', 'ore');
}
function listTimes(avize, max = 12) {
  const t = avize.slice(0, max).map((a) => fmtTime(a.min)).join(', ');
  return avize.length > max ? `${t} și încă ${avize.length - max}` : t;
}
function distinct(avize, key) {
  return [...new Set(avize.map((a) => a[key]).filter((v) => v != null))];
}
const listIds = (ids, max = 6) => (ids.length ? ids.slice(0, max).join(', ') + (ids.length > max ? ` și încă ${ids.length - max}` : '') : '—');

// ---------------------------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------------------------

export const TYPES = {
  volum: {
    label: 'Volum peste capacitatea mijlocului de transport',
    short: 'Volum peste capacitate',
    description: 'Volumul declarat e mult peste ce transportă de obicei acel mijloc de transport (camion, căruță, tren, navă).',
  },
  cod: {
    label: 'Același cod de aviz apare de mai multe ori',
    short: 'Cod repetat',
    description: 'Un aviz se emite o singură dată, deci un cod care apare pe mai multe rânduri merită verificat.',
  },
  vehicul: {
    label: 'Același vehicul pe mai multe avize în câteva minute',
    short: 'Vehicul în câteva minute',
    description: 'Un transport de lemn durează ore. Un vehicul nu poate fi încărcat, ajunge la destinație și se întoarce de mai multe ori în câteva minute.',
  },
  noapte: {
    label: 'Serie de avize emise noaptea',
    short: 'Serie noaptea',
    description: 'Noaptea se transportă rar lemn, deci mai multe avize emise unul după altul la ore de noapte ies din tipar.',
  },
  operatori: {
    label: 'Același vehicul la mai mulți operatori în scurt timp',
    short: 'Vehicul, mai mulți operatori',
    description: 'Un camion lucrează de obicei pentru un singur operator într-un interval scurt. Mai mulți operatori pe același vehicul în puțin timp pot indica un număr de vehicul folosit pe avize care nu-i aparțin.',
  },
  volumRepetat: {
    label: 'Același volum repetat pe un vehicul',
    short: 'Volum identic repetat',
    description: 'Volumele măsurate diferă de obicei de la un transport la altul. Același volum exact, de multe ori pe zi, pe același vehicul, poate indica avize completate fără măsurare.',
  },
};

export const LEVELS = {
  3: { label: 'De verificat primul', min: 70 },
  2: { label: 'Merită verificat', min: 45 },
  1: { label: 'De urmărit', min: 0 },
};

const MIJLOC = {
  auto: { cu: 'un camion', avize: 'avizele auto' },
  atelaj: { cu: 'o căruță (atelaj)', avize: 'avizele cu atelaj' },
  feroviar: { cu: 'trenul', avize: 'avizele feroviare' },
  naval: { cu: 'o navă', avize: 'avizele navale' },
  tehnologic: { cu: 'un utilaj tehnologic', avize: 'avizele cu utilaje tehnologice' },
};
const mijlocInfo = (m) => MIJLOC[m] || { cu: `mijlocul „${m ?? 'necunoscut'}”`, avize: `avizele cu mijlocul „${m ?? 'necunoscut'}”` };

// Status codes are not documented exactly; these substrings cover anulat / respins / expirat.
const PROBLEM_STATUS = /anul|respin|expir/i;

// ---------------------------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------------------------

// Every setting: { value, min, max, step, label, help, detector }. Booleans have no min/max/step.
export const DEFAULTS = {
  volumOn: { value: true, label: 'Volum peste capacitate', help: TYPES.volum.description, detector: 'volum' },
  capQuantile: {
    value: 0.99, min: 0.9, max: 0.999, step: 0.001, detector: 'volum',
    label: 'Ce parte din avize considerăm obișnuite',
    help: 'Pragul de capacitate nu coboară sub volumul sub care se află această parte din avizele aceluiași mijloc de transport (0,99 = 99%).',
  },
  capIqrK: {
    value: 1.5, min: 0, max: 6, step: 0.5, detector: 'volum',
    label: 'Marja peste volumele obișnuite',
    help: 'Pragul nu coboară nici sub Q3 + k × IQR: marginea de sus a jumătății centrale a volumelor, plus de k ori lățimea ei. 1,5 este regula clasică pentru valori ieșite din tipar; 0 lasă doar regula procentului.',
  },
  codOn: { value: true, label: 'Cod de aviz repetat', help: TYPES.cod.description, detector: 'cod' },
  vehiculOn: { value: true, label: 'Același vehicul în câteva minute', help: TYPES.vehicul.description, detector: 'vehicul' },
  vehWindow: {
    value: 20, min: 1, max: 120, step: 1, detector: 'vehicul',
    label: 'Pauza maximă în serie (minute)',
    help: 'Avizele aceluiași vehicul emise la cel mult atâtea minute unul după altul formează o serie. Între două transporturi reale ale aceluiași camion trec de obicei ore.',
  },
  vehMin: {
    value: 3, min: 2, max: 10, step: 1, detector: 'vehicul',
    label: 'Avize minime într-o serie',
    help: 'O serie se semnalează de la acest număr de avize în sus.',
  },
  vehPairGap: {
    value: 2, min: 0, max: 15, step: 1, detector: 'vehicul',
    label: 'Două avize la mai puțin de (minute)',
    help: 'Și doar două avize ale aceluiași vehicul se semnalează dacă sunt emise la cel mult atâtea minute unul de altul. 0 oprește regula.',
  },
  noapteOn: { value: true, label: 'Serii de avize noaptea', help: TYPES.noapte.description, detector: 'noapte' },
  nightAuto: {
    value: true, detector: 'noapte',
    label: 'Orele de noapte după date',
    help: 'Noaptea = orele în care se emit mult mai puține avize decât în medie. Dacă opriți, se folosesc orele de mai jos.',
  },
  nightStart: { value: 22, min: 0, max: 23, step: 1, detector: 'noapte', label: 'Noaptea începe la ora', help: 'Folosită doar când orele de noapte nu se iau din date.' },
  nightEnd: { value: 6, min: 0, max: 23, step: 1, detector: 'noapte', label: 'Noaptea se termină la ora', help: 'Ora de final nu intră în noapte (6 = până la 05:59).' },
  nightMin: {
    value: 3, min: 2, max: 10, step: 1, detector: 'noapte',
    label: 'Avize minime într-o serie de noapte',
    help: 'Câte avize ale aceluiași operator sau din aceeași proveniență, emise unul după altul noaptea, formează o serie.',
  },
  nightGap: {
    value: 20, min: 1, max: 120, step: 1, detector: 'noapte',
    label: 'Pauza maximă în seria de noapte (minute)',
    help: 'Avizele de noapte emise la cel mult atâtea minute unul după altul fac parte din aceeași serie.',
  },
  operatoriOn: {
    value: false, detector: 'operatori', label: 'Vehicul la mai mulți operatori',
    help: `${TYPES.operatori.description} Oprit implicit: firmele de transport pot lucra legitim pentru mai mulți clienți, deci verificați întâi pe datele reale.`,
  },
  opWindow: { value: 90, min: 15, max: 240, step: 5, detector: 'operatori', label: 'Interval pentru operatori (minute)', help: 'Fereastra în care se numără operatorii diferiți ai aceluiași vehicul.' },
  opMin: { value: 3, min: 2, max: 6, step: 1, detector: 'operatori', label: 'Operatori diferiți minimi', help: 'De la câți operatori diferiți în interval se semnalează.' },
  volumRepetatOn: {
    value: false, detector: 'volumRepetat', label: 'Același volum repetat',
    help: `${TYPES.volumRepetat.description} Oprit implicit: unele firme declară mereu același volum standard, deci semnalul poate da alarme false.`,
  },
  repMin: { value: 4, min: 3, max: 12, step: 1, detector: 'volumRepetat', label: 'De câte ori același volum', help: 'Câte avize ale aceluiași vehicul, în aceeași zi, cu exact același volum.' },
};

// Accepts DEFAULTS-shaped settings ({ key: { value } }) or flat values ({ key: value }); missing = default.
function settingsOf(settings) {
  const out = {};
  for (const [k, d] of Object.entries(DEFAULTS)) {
    const s = settings?.[k];
    out[k] = s && typeof s === 'object' ? s.value : s ?? d.value;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Statistics from the data
// ---------------------------------------------------------------------------------------------

// Linear-interpolated quantile of an ascending typed array.
export function quantile(sorted, q) {
  const n = sorted.length;
  if (!n) return null;
  const pos = (n - 1) * q, lo = Math.floor(pos), hi = Math.min(n - 1, lo + 1);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

const DEFAULT_NIGHT = [22, 23, 0, 1, 2, 3, 4, 5];

export function computeStats(avize) {
  const hourCount = new Array(24).fill(0), hourVol = new Array(24).fill(0);
  const volsBy = {}, byDay = {};
  const vehMins = new Map(), ops = new Set(), provs = new Set();
  let totalVol = 0, noVeh = 0, noOp = 0;

  for (const a of avize) {
    const v = a.vol ?? 0;
    totalVol += v;
    if (a.ora != null && a.ora >= 0 && a.ora < 24) { hourCount[a.ora]++; hourVol[a.ora] += v; }
    if (a.vol != null) (volsBy[a.mijloc ?? 'necunoscut'] ??= []).push(a.vol);
    const d = (byDay[a.zi] ??= { count: 0, vol: 0 });
    d.count++; d.vol += v;
    if (a.veh != null) {
      if (a.min != null) { let l = vehMins.get(a.veh); if (!l) vehMins.set(a.veh, (l = [])); l.push(a.min); }
    } else noVeh++;
    if (a.op != null) ops.add(a.op); else noOp++;
    if (a.prov != null) provs.add(a.prov);
  }

  const mijloc = {};
  for (const [m, list] of Object.entries(volsBy)) {
    const values = Float64Array.from(list).sort();
    let vol = 0;
    for (const x of values) vol += x;
    mijloc[m] = {
      count: values.length, vol,
      q1: quantile(values, 0.25), p50: quantile(values, 0.5), q3: quantile(values, 0.75),
      p90: quantile(values, 0.9), p95: quantile(values, 0.95), p99: quantile(values, 0.99),
      max: values[values.length - 1], values,
    };
  }

  // Gaps between consecutive avize of the same vehicle on the same day.
  const gaps = [];
  for (const list of vehMins.values()) {
    if (list.length < 2) continue;
    list.sort((x, y) => x - y);
    for (let i = 1; i < list.length; i++) {
      if (Math.floor(list[i] / 1440) === Math.floor(list[i - 1] / 1440)) gaps.push(list[i] - list[i - 1]);
    }
  }
  const g = Float64Array.from(gaps).sort();
  const vehGap = { count: g.length, median: quantile(g, 0.5), p5: quantile(g, 0.05), p1: quantile(g, 0.01) };

  // Night by data: the contiguous block of hours around 03:00 where fewer than a quarter of the average
  // hourly share of avize is issued. Falls back to 22:00–06:00 when there is too little data or the
  // block is implausible (shorter than 3 or longer than 12 hours).
  const count = avize.length;
  const share = hourCount.map((c) => (count ? c / count : 0));
  const low = (h) => hourCount[h] < 0.25 * (count / 24);
  let nightHours = DEFAULT_NIGHT, nightFromData = false;
  if (count >= 500 && low(3)) {
    let s = 3, e = 3;
    while (low((s + 23) % 24) && (s + 23) % 24 !== e) s = (s + 23) % 24;
    while (low((e + 1) % 24) && (e + 1) % 24 !== s) e = (e + 1) % 24;
    const len = ((e - s + 24) % 24) + 1;
    if (len >= 3 && len <= 12) {
      nightHours = Array.from({ length: len }, (_, i) => (s + i) % 24);
      nightFromData = true;
    }
  }
  const nightShare = nightHours.reduce((t, h) => t + share[h], 0);

  return {
    count, totalVol, mijloc,
    byHour: { count: hourCount, vol: hourVol, share },
    byDay, days: Object.keys(byDay).filter((d) => d !== 'null').sort(),
    vehGap,
    nightHours, nightFromData, nightShare, nightLabel: hoursLabel(nightHours),
    counts: { avize: count, vehicule: vehMins.size, operatori: ops.size, proveniente: provs.size, faraVehicul: noVeh, faraOperator: noOp },
  };
}

function hoursLabel(hours) {
  if (!hours.length) return '—';
  return `${pad2(hours[0])}:00 și ${pad2((hours[hours.length - 1] + 1) % 24)}:00`;
}

// ---------------------------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------------------------
//
// Score. Every finding carries `points` (0–90) from its own formula, written in `pointsText`.
// One flag per aviz merges its findings (the strongest finding per type is kept):
//     score = min(100, round(strongest + ½ × sum of the other findings))
// so several independent signals add up, but one weak signal cannot reach "De verificat primul".
// Level: score ≥ 70 -> 3, ≥ 45 -> 2, else 1.
// A cancelled / rejected / expired aviz inside a cluster (cod, vehicul, noapte, operatori) adds 5 points
// to that cluster's finding: cancelling and re-issuing is a common way to reuse paperwork.

const byTime = (x, y) => x.min - y.min || x.rand - y.rand;

function groupBy(avize, key, keep = () => true) {
  const map = new Map();
  for (const a of avize) {
    const k = a[key];
    if (k == null || !keep(a)) continue;
    let l = map.get(k);
    if (!l) map.set(k, (l = []));
    l.push(a);
  }
  return map;
}

// Splits a time-sorted list into runs where consecutive avize are at most `gap` minutes apart.
function chains(list, gap) {
  const out = [];
  let cur = [list[0]];
  for (let i = 1; i < list.length; i++) {
    if (list[i].min - list[i - 1].min <= gap) cur.push(list[i]);
    else { out.push(cur); cur = [list[i]]; }
  }
  out.push(cur);
  return out;
}

function statusBonus(avize) {
  const bad = avize.filter((a) => a.status != null && PROBLEM_STATUS.test(a.status));
  if (!bad.length) return { points: 0, evidence: [] };
  return {
    points: 5,
    evidence: [{ label: 'Status', value: `${plural(bad.length, 'aviz', 'avize')} din grup cu status ${distinct(bad, 'status').join(', ')}`, field: 'status' }],
  };
}

const ptsText = (p, why) => `${plural(p, 'punct', 'puncte')}: ${why}`;

export function detect(avize, settings, stats = computeStats(avize)) {
  const S = settingsOf(settings);
  const found = new Map(); // aviz -> Map(type -> finding)
  const groups = {};
  const thresholds = {};
  const timed = avize.filter((a) => a.min != null);

  const attach = (members, f) => {
    groups[f.groupId] = members;
    for (const a of members) {
      let m = found.get(a);
      if (!m) found.set(a, (m = new Map()));
      const old = m.get(f.type);
      if (!old || old.points < f.points) m.set(f.type, f);
    }
  };

  // a. volum — threshold per mijloc = max(p_q of the ordinary volumes, Q3 + k·IQR), from that mijloc's own
  // volumes. "Ordinary" = at most Q3 + 3·IQR (Tukey's far-out fence), so a handful of absurd volumes cannot
  // drag the quantile up with them (a plain p99 breaks once more than 1% of rows are outliers, which
  // happens on small mijloace like atelaj). The quantile follows the ceiling most avize respect; the
  // Q3 + k·IQR fence keeps a full but legal load just above that ceiling from being flagged.
  // Under 8 avize for a mijloc no threshold is set.
  // Points: 45 at the threshold, +35 per extra multiple of the threshold, max 90 (2× -> 80).
  thresholds.volum = {};
  for (const [m, st] of Object.entries(stats.mijloc)) {
    const info = mijlocInfo(m);
    if (st.count < 8) {
      thresholds.volum[m] = { prag: null, count: st.count, sursa: `Sunt doar ${plural(st.count, 'aviz', 'avize')} ${m}, prea puține pentru un prag de capacitate.` };
      continue;
    }
    const iqr = st.q3 - st.q1;
    const cap = st.q3 + 3 * iqr;
    let n = 0;
    while (n < st.values.length && st.values[n] <= cap) n++; // values are sorted
    const ordinary = st.values.subarray(0, n);
    const pq = quantile(ordinary, S.capQuantile);
    const fence = st.q3 + S.capIqrK * iqr;
    const prag = Math.max(pq, fence);
    const pct = fmtPct(S.capQuantile);
    thresholds.volum[m] = {
      prag, quantile: pq, fence, count: st.count, extreme: st.count - n, q: S.capQuantile, k: S.capIqrK,
      sursa: `Din ${plural(st.count, 'aviz', 'avize')} ${m}, ${pct} dintre cele obișnuite au sub ${fmtVol(pq)}, iar marginea volumelor obișnuite (Q3 + ${fmtNum(S.capIqrK, 1)} × IQR) este ${fmtVol(fence)}. Pragul este cea mai mare dintre cele două: ${fmtVol(prag)}.${st.count - n ? ` ${plural(st.count - n, 'aviz', 'avize')} cu volume extreme (peste ${fmtVol(cap)}) nu intră în calculul procentului.` : ''}`,
      text: `${pct} dintre ${info.avize} obișnuite au sub ${fmtVol(pq)}`,
    };
  }
  if (S.volumOn) {
    for (const a of avize) {
      const t = thresholds.volum[a.mijloc ?? 'necunoscut'];
      if (!t?.prag || a.vol == null || a.vol <= t.prag) continue;
      const r = a.vol / t.prag;
      const points = Math.min(90, Math.round(45 + 35 * (r - 1)));
      const info = mijlocInfo(a.mijloc);
      const base = stats.mijloc[a.mijloc ?? 'necunoscut'];
      attach([a], {
        type: 'volum',
        groupId: `volum:${a.rand}`,
        title: `${fmtVol(a.vol)} declarați pe ${a.mijloc ?? 'mijloc necunoscut'}, peste pragul de ${fmtVol(t.prag)}`,
        text: `Avizul declară ${fmtVol(a.vol)} transportați cu ${info.cu}, de ${fmtX(r)} ori pragul de ${fmtVol(t.prag)}; ${t.text}, deci merită verificat.`,
        evidence: [
          { label: 'Volum declarat', value: fmtVol(a.vol), field: 'vol' },
          { label: 'Mijloc de transport', value: a.mijloc ?? '—', field: 'mijloc' },
          { label: 'Prag de capacitate', value: fmtVol(t.prag), field: null },
          { label: 'Față de prag', value: `de ${fmtX(r)} ori`, field: null },
          { label: `Volum median ${a.mijloc}`, value: fmtVol(base.p50), field: null },
        ],
        points,
        pointsText: ptsText(points, `45 la prag, plus 35 pentru fiecare dată în plus peste prag (aici de ${fmtX(r)} ori pragul), cel mult 90.`),
      });
    }
  }

  // b. cod — the same aviz_id on more than one row across everything loaded.
  // Points: 55 for two rows, +10 per extra row, +10 if on different vehicles, +5 if on different days, max 90.
  thresholds.cod = { sursa: 'Un aviz se emite o singură dată, așa că orice cod care apare pe cel puțin două rânduri este semnalat.' };
  if (S.codOn) {
    for (const [id, list] of groupBy(avize, 'id')) {
      if (list.length < 2) continue;
      list.sort(byTime);
      const n = list.length, vehs = distinct(list, 'veh'), days = distinct(list, 'zi'), opsL = distinct(list, 'op');
      const bonus = statusBonus(list);
      const points = Math.min(90, 55 + 10 * (n - 2) + (vehs.length > 1 ? 10 : 0) + (days.length > 1 ? 5 : 0)) + bonus.points;
      const where = [
        vehs.length > 1 ? `pe ${plural(vehs.length, 'vehicul', 'vehicule')} diferite` : vehs.length ? 'pe același vehicul' : 'fără vehicul',
        days.length > 1 ? `în ${plural(days.length, 'zi', 'zile')} diferite` : 'în aceeași zi',
      ].join(', ');
      attach(list, {
        type: 'cod',
        groupId: `cod:${id}`,
        title: `Același cod de aviz, de ${plural(n, 'dată', 'ori')}`,
        text: `Codul ${id} apare pe ${plural(n, 'aviz', 'avize')} (${where}); un aviz se emite o singură dată, deci merită verificat.`,
        evidence: [
          { label: 'Cod aviz', value: id, field: 'id' },
          { label: 'Apariții', value: String(n), field: 'id' },
          { label: 'Emise la', value: list.slice(0, 8).map(whenOf).join('; '), field: 'ts' },
          { label: 'Vehicule', value: listIds(vehs), field: 'veh' },
          { label: 'Operatori', value: listIds(opsL), field: 'op' },
          { label: 'Volume', value: list.slice(0, 8).map((a) => fmtVol(a.vol)).join('; '), field: 'vol' },
          ...bonus.evidence,
        ],
        points,
        pointsText: ptsText(points, `55 pentru două rânduri, plus 10 pentru fiecare rând în plus, plus 10 dacă sunt vehicule diferite, plus 5 dacă sunt zile diferite${bonus.points ? ', plus 5 pentru un aviz anulat, respins sau expirat în grup' : ''}.`),
      });
    }
  }

  // c. vehicul — chains of avize of the same vehicle at most vehWindow minutes apart.
  // A chain of ≥ vehMin avize is flagged; a shorter chain only if two avize are ≤ vehPairGap apart.
  // Points (chain): 45 + 7 per aviz beyond two, +10 if on average ≤ 3 minutes apart, max 90.
  // Points (pair rule): 35.
  const vg = stats.vehGap;
  const usual = vg.median != null ? `De obicei, între două avize ale aceluiași vehicul trec ${durText(vg.median)}; doar 5% dintre pauze sunt sub ${durText(vg.p5)}. ` : '';
  thresholds.vehicul = {
    window: S.vehWindow, min: S.vehMin, pairGap: S.vehPairGap, medianGap: vg.median, p5Gap: vg.p5,
    sursa: `${usual}Semnalăm cel puțin ${plural(S.vehMin, 'aviz', 'avize')} ale aceluiași vehicul la cel mult ${spanText(S.vehWindow)} unul după altul${S.vehPairGap > 0 ? `, sau două avize la cel mult ${spanText(S.vehPairGap)}` : ''}.`,
  };
  const vehGroups = (S.vehiculOn || S.operatoriOn || S.volumRepetatOn) ? groupBy(timed, 'veh') : new Map();
  for (const list of vehGroups.values()) list.sort(byTime);
  if (S.vehiculOn) {
    for (const [veh, list] of vehGroups) {
      if (list.length < 2) continue;
      for (const c of chains(list, S.vehWindow)) {
        const k = c.length;
        if (k < 2) continue;
        const span = c[k - 1].min - c[0].min;
        let minGap = Infinity;
        for (let i = 1; i < k; i++) minGap = Math.min(minGap, c[i].min - c[i - 1].min);
        const isChain = k >= S.vehMin;
        if (!isChain && !(S.vehPairGap > 0 && minGap <= S.vehPairGap)) continue;
        const avg = span / (k - 1);
        const bonus = statusBonus(c);
        const base = isChain ? Math.min(90, 45 + 7 * (k - 2) + (avg <= 3 ? 10 : 0)) : 35;
        const points = base + bonus.points;
        const t0 = fmtTime(c[0].min), t1 = fmtTime(c[k - 1].min);
        attach(c, {
          type: 'vehicul',
          groupId: `vehicul:${veh}:${Math.round(c[0].min)}`,
          title: k === 2 ? `Același vehicul pe 2 avize la ${spanText(span)} distanță` : `Același vehicul pe ${plural(k, 'aviz', 'avize')} în ${spanText(span)}`,
          text: `Vehiculul ${veh} apare pe ${plural(k, 'aviz', 'avize')} emise între ${t0} și ${t1}${c[0].zi ? `, pe ${fmtDay(c[0].zi)}` : ''}; ${vg.median != null ? `de obicei trec ${durText(vg.median)} între două avize ale aceluiași vehicul, iar ` : ''}un transport nu se poate încheia în câteva minute, deci merită verificat.`,
          evidence: [
            { label: 'Vehicul', value: veh, field: 'veh' },
            { label: 'Avize în serie', value: String(k), field: null },
            { label: 'Interval', value: `${t0}–${t1} (${spanText(span)})`, field: 'ts' },
            { label: 'Ore de emitere', value: listTimes(c), field: 'ts' },
            { label: 'Coduri de aviz', value: listIds(c.map((a) => a.id)), field: 'id' },
            { label: 'Operatori', value: listIds(distinct(c, 'op')), field: 'op' },
            { label: 'Pauză obișnuită între avize', value: durText(vg.median), field: null },
            ...bonus.evidence,
          ],
          points,
          pointsText: ptsText(points, isChain
            ? `45, plus 7 pentru fiecare aviz peste două (aici ${k}), plus 10 dacă sunt în medie la cel mult 3 minute unul de altul, cel mult 90${bonus.points ? '; plus 5 pentru un aviz anulat, respins sau expirat în serie' : ''}.`
            : `35 pentru două avize la cel mult ${spanText(S.vehPairGap)} distanță${bonus.points ? '; plus 5 pentru un aviz anulat, respins sau expirat' : ''}.`),
        });
      }
    }
  }

  // d. noapte — series of night avize from the same operator or the same provenance,
  // consecutive gaps ≤ nightGap, length ≥ nightMin. Night hours come from the data (see computeStats).
  // Points: 35 + 7 per aviz beyond three, +10 if on average ≤ 5 minutes apart, +10 if the whole series
  // falls between 00:00 and 05:00, max 85. A series not entirely in that deep night is capped at 60: the
  // evening edge (21–23 h) is where big operators legitimately finish their day.
  let nightHours = stats.nightHours;
  if (!S.nightAuto) {
    nightHours = [];
    for (let h = S.nightStart; h !== S.nightEnd && nightHours.length < 24; h = (h + 1) % 24) nightHours.push(h);
  }
  const isNight = new Array(24).fill(false);
  for (const h of nightHours) isNight[h] = true;
  const nightShare = nightHours.reduce((t, h) => t + (stats.byHour.share[h] || 0), 0);
  const nightLabel = hoursLabel(nightHours);
  thresholds.noapte = {
    hours: nightHours, fromData: S.nightAuto && stats.nightFromData, share: nightShare, min: S.nightMin, gap: S.nightGap,
    sursa: `${S.nightAuto && stats.nightFromData ? 'După date, noaptea' : 'Noaptea'} înseamnă orele dintre ${nightLabel}, când se emit doar ${fmtPct(nightShare)} dintre avize. Semnalăm cel puțin ${plural(S.nightMin, 'aviz', 'avize')} de noapte ale aceluiași operator sau din aceeași proveniență, la cel mult ${spanText(S.nightGap)} unul după altul.`,
  };
  if (S.noapteOn && nightHours.length) {
    const night = timed.filter((a) => a.ora != null && isNight[a.ora]);
    for (const by of ['op', 'prov']) {
      for (const [key, list] of groupBy(night, by)) {
        if (list.length < S.nightMin) continue;
        list.sort(byTime);
        for (const c of chains(list, S.nightGap)) {
          const k = c.length;
          if (k < S.nightMin) continue;
          const span = c[k - 1].min - c[0].min;
          let maxGap = 0;
          for (let i = 1; i < k; i++) maxGap = Math.max(maxGap, c[i].min - c[i - 1].min);
          const bonus = statusBonus(c);
          const deep = c.every((a) => a.ora < 5);
          const points = Math.min(deep ? 85 : 60, 35 + 7 * (k - 3) + (span / (k - 1) <= 5 ? 10 : 0) + (deep ? 10 : 0)) + bonus.points;
          const t0 = fmtTime(c[0].min), t1 = fmtTime(c[k - 1].min);
          const who = by === 'op' ? `Operatorul ${key} a emis` : `Din proveniența ${key} s-au emis`;
          attach(c, {
            type: 'noapte',
            groupId: `noapte:${by}:${key}:${Math.round(c[0].min)}`,
            title: `Serie de ${plural(k, 'aviz', 'avize')} noaptea, între ${t0} și ${t1}`,
            text: `${who} ${plural(k, 'aviz', 'avize')} unul după altul noaptea, între ${t0} și ${t1}, la cel mult ${spanText(maxGap)} distanță; între ${nightLabel} se emit doar ${fmtPct(nightShare)} dintre avize, deci merită verificat.`,
            evidence: [
              { label: by === 'op' ? 'Operator' : 'Proveniență', value: key, field: by },
              { label: 'Avize în serie', value: String(k), field: null },
              { label: 'Interval', value: `${t0}–${t1}${c[0].zi ? `, ${fmtDay(c[0].zi)}` : ''}`, field: 'ts' },
              { label: 'Ore de emitere', value: listTimes(c), field: 'ts' },
              { label: 'Coduri de aviz', value: listIds(c.map((a) => a.id)), field: 'id' },
              { label: by === 'op' ? 'Proveniențe' : 'Operatori', value: listIds(distinct(c, by === 'op' ? 'prov' : 'op')), field: by === 'op' ? 'prov' : 'op' },
              { label: 'Vehicule', value: listIds(distinct(c, 'veh')), field: 'veh' },
              { label: 'Avize emise noaptea, de obicei', value: fmtPct(nightShare), field: null },
              ...bonus.evidence,
            ],
            points,
            pointsText: ptsText(points, `35 pentru trei avize, plus 7 pentru fiecare aviz în plus (aici ${k}), plus 10 dacă sunt în medie la cel mult 5 minute unul de altul, plus 10 dacă toată seria e între 00:00 și 05:00 (aici ${deep ? 'da' : 'nu'}), cel mult 85 în miezul nopții și 60 în rest${bonus.points ? '; plus 5 pentru un aviz anulat, respins sau expirat în serie' : ''}.`),
          });
        }
      }
    }
  }

  // e1. operatori (off by default) — same vehicle on avize of ≥ opMin distinct operators within opWindow
  // minutes (sliding window). Points: 40 + 10 per operator beyond three, max 75.
  thresholds.operatori = { window: S.opWindow, min: S.opMin, sursa: `Semnalăm un vehicul care apare pe avizele a cel puțin ${plural(S.opMin, 'operator', 'operatori')} diferiți în ${spanText(S.opWindow)}.` };
  if (S.operatoriOn) {
    for (const [veh, list] of vehGroups) {
      if (list.length < S.opMin) continue;
      const marked = new Uint8Array(list.length), counts = new Map();
      let left = 0;
      for (let i = 0; i < list.length; i++) {
        if (list[i].op != null) counts.set(list[i].op, (counts.get(list[i].op) || 0) + 1);
        while (list[i].min - list[left].min > S.opWindow) {
          const o = list[left].op;
          if (o != null) { const c = counts.get(o) - 1; if (c) counts.set(o, c); else counts.delete(o); }
          left++;
        }
        if (counts.size >= S.opMin) for (let j = left; j <= i; j++) marked[j] = 1;
      }
      for (let i = 0; i < list.length; i++) {
        if (!marked[i]) continue;
        let j = i;
        while (j + 1 < list.length && marked[j + 1]) j++;
        const c = list.slice(i, j + 1), opsL = distinct(c, 'op'), span = c[c.length - 1].min - c[0].min;
        const bonus = statusBonus(c);
        const points = Math.min(75, 40 + 10 * (opsL.length - 3)) + bonus.points;
        attach(c, {
          type: 'operatori',
          groupId: `operatori:${veh}:${Math.round(c[0].min)}`,
          title: `Același vehicul la ${plural(opsL.length, 'operator', 'operatori')} în ${spanText(span)}`,
          text: `Vehiculul ${veh} apare pe ${plural(c.length, 'aviz', 'avize')} emise de ${plural(opsL.length, 'operator', 'operatori')} diferiți între ${fmtTime(c[0].min)} și ${fmtTime(c[c.length - 1].min)}; un vehicul lucrează de obicei pentru un singur operator într-un interval atât de scurt, deci merită verificat.`,
          evidence: [
            { label: 'Vehicul', value: veh, field: 'veh' },
            { label: 'Operatori', value: listIds(opsL), field: 'op' },
            { label: 'Ore de emitere', value: listTimes(c), field: 'ts' },
            { label: 'Coduri de aviz', value: listIds(c.map((a) => a.id)), field: 'id' },
            ...bonus.evidence,
          ],
          points,
          pointsText: ptsText(points, `40 pentru trei operatori, plus 10 pentru fiecare operator în plus, cel mult 75${bonus.points ? '; plus 5 pentru un aviz anulat, respins sau expirat' : ''}.`),
        });
        i = j;
      }
    }
  }

  // e2. volumRepetat (off by default) — same vehicle, same day, exactly the same volume ≥ repMin times.
  // Points: 30 + 5 per repeat beyond four, max 60.
  thresholds.volumRepetat = { min: S.repMin, sursa: `Semnalăm un vehicul cu cel puțin ${plural(S.repMin, 'aviz', 'avize')} în aceeași zi cu exact același volum.` };
  if (S.volumRepetatOn) {
    for (const [veh, list] of vehGroups) {
      if (list.length < S.repMin) continue;
      const same = new Map();
      for (const a of list) {
        if (a.vol == null) continue;
        const k = `${a.zi}|${Math.round(a.vol * 1000)}`;
        let l = same.get(k);
        if (!l) same.set(k, (l = []));
        l.push(a);
      }
      for (const c of same.values()) {
        if (c.length < S.repMin) continue;
        const points = Math.min(60, 30 + 5 * (c.length - 4));
        attach(c, {
          type: 'volumRepetat',
          groupId: `volumRepetat:${veh}:${c[0].zi}:${c[0].vol}`,
          title: `Același volum, ${fmtVol(c[0].vol)}, pe ${plural(c.length, 'aviz', 'avize')} ale aceluiași vehicul`,
          text: `Vehiculul ${veh} are ${plural(c.length, 'aviz', 'avize')} pe ${fmtDay(c[0].zi)} cu exact același volum, ${fmtVol(c[0].vol)}; volumele măsurate diferă de obicei de la un transport la altul, deci merită verificat.`,
          evidence: [
            { label: 'Vehicul', value: veh, field: 'veh' },
            { label: 'Volum repetat', value: fmtVol(c[0].vol), field: 'vol' },
            { label: 'Ore de emitere', value: listTimes(c), field: 'ts' },
            { label: 'Coduri de aviz', value: listIds(c.map((a) => a.id)), field: 'id' },
          ],
          points,
          pointsText: ptsText(points, `30 pentru patru repetări, plus 5 pentru fiecare repetare în plus, cel mult 60.`),
        });
      }
    }
  }

  // Merge findings into one flag per aviz.
  const flags = [];
  for (const [aviz, m] of found) {
    const findings = [...m.values()].sort((x, y) => y.points - x.points);
    const rest = findings.slice(1);
    const raw = findings[0].points + rest.reduce((t, f) => t + f.points / 2, 0);
    const score = Math.min(100, Math.round(raw));
    const level = score >= LEVELS[3].min ? 3 : score >= LEVELS[2].min ? 2 : 1;
    const parts = [`${findings[0].points} pentru „${findings[0].title}”`,
      ...rest.map((f) => `${fmtNum(f.points / 2, 1)} (jumătate din ${f.points}) pentru „${f.title}”`)];
    flags.push({
      aviz, score, level, primary: findings[0].type, findings,
      scoreText: `Scor ${score} din 100: ${parts.join(' + ')}${raw > 100 ? ', plafonat la 100' : ''}.`,
    });
  }
  const order = (x, y) => y.score - x.score || x.aviz.min - y.aviz.min || x.aviz.rand - y.aviz.rand;
  flags.sort(order);

  const byType = {};
  for (const t of Object.keys(TYPES)) byType[t] = [];
  for (const f of flags) for (const x of f.findings) byType[x.type].push(f); // flags already sorted
  const byAviz = new Map(flags.map((f) => [f.aviz, f]));

  return { flags, byType, byAviz, groups, stats, thresholds, settings: S };
}
