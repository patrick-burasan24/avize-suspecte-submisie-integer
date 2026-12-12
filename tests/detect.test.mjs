// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromExport, fromObjects, computeStats, detect, DEFAULTS, TYPES, fmtVol, fmtTime, plural, parseMin } from '../js/detect.js';
import { generateDemoDay, makeDemoDay, DEMO_DAYS, DEMO_COLUMNS } from '../js/demo.js';

const minOf = (ts) => (Date.UTC(+ts.slice(0, 4), +ts.slice(5, 7) - 1, +ts.slice(8, 10), +ts.slice(11, 13), +ts.slice(14, 16), +ts.slice(17, 19)) - Date.UTC(2026, 0, 1)) / 60000;

test('fromExport maps documented columns', () => {
  const json = {
    zi: '2026-05-06',
    coloane: ['rand', 'aviz_id', 'prefix_cod', 'data_emitere', 'zi', 'ora', 'tip_provenienta', 'provenienta_id',
      'operator_id', 'tip_operator', 'vehicul_id', 'mijloc', 'categorie', 'status', 'volum_mc', 'necunoscut'],
    randuri: [[7, 'AV-0420540', 'DA', '2026-05-06T02:00:28', '2026-05-06', 2, 'depozit', 'DEP-02036', 'OP-05292', 'PJ', 'VEH-034082', 'auto', 'intern', 'confirmat', 28.4, 'x']],
  };
  const [a] = fromExport(json);
  assert.deepEqual(a, {
    rand: 7, id: 'AV-0420540', prefix: 'DA', ts: '2026-05-06T02:00:28', min: minOf('2026-05-06T02:00:28'), zi: '2026-05-06', ora: 2,
    tipProv: 'depozit', prov: 'DEP-02036', op: 'OP-05292', tipOp: 'PJ', veh: 'VEH-034082', mijloc: 'auto', categorie: 'intern', status: 'confirmat', vol: 28.4,
  });
  assert.equal(fmtTime(a.min), '02:00');
});

test('fromExport tolerates column-name variants, order and nulls', () => {
  const json = {
    zi: '2026-05-13',
    coloane: ['Volum', 'Operator', 'Vehicul', 'Data emitere', 'aviz_id', 'Mijloc', 'extra'],
    randuri: [['12,5', null, null, '2026-05-13T23:59:59', 'AV-1', 'atelaj', 1], ['3', 'OP-1', 'VEH-1', '2026-05-13 00:00', 'AV-2', 'auto', 2]],
  };
  const [a, b] = fromExport(json);
  assert.equal(a.vol, 12.5);
  assert.equal(a.op, null);
  assert.equal(a.veh, null);
  assert.equal(a.zi, '2026-05-13');
  assert.equal(a.ora, 23);
  assert.equal(a.rand, 0); // falls back to row index when there is no rand column
  assert.equal(b.op, 'OP-1');
  assert.equal(b.min, minOf('2026-05-13T00:00:00'));
  assert.equal(fromExport({ coloane: ['operator'], randuri: [['OP-9']] })[0].op, 'OP-9');
  assert.equal(fromExport({ coloane: ['op_id'], randuri: [['OP-8']] })[0].op, 'OP-8');
  assert.deepEqual(fromExport(null), []);
});

test('parseMin reads local time from the string, independent of timezone', () => {
  assert.equal(parseMin('2026-01-01T00:01:30'), 1.5);
  assert.equal(parseMin('2026-01-02T00:00:00'), 1440);
  assert.equal(parseMin('2026-03-29T03:30:00'), minOf('2026-03-29T03:30:00')); // DST switch day in Romania
  assert.equal(parseMin(null), null);
  assert.equal(parseMin('nu e o dată'), null);
});

test('fromObjects handles nested operator and {cod, eticheta} enums', () => {
  const [a] = fromObjects([{
    rand: 3, aviz_id: 'AV-1', prefix_cod: null, data_emitere: '2026-05-06T10:15:00', zi: '2026-05-06', ora: 10,
    tip_provenienta: { cod: 'apv', eticheta: 'APV' }, provenienta_id: 'APV-1', operator: { id: 'OP-1', tip: 'PF' },
    vehicul_id: 'VEH-1', mijloc: { cod: 'auto', eticheta: 'Auto' }, categorie: 'intern', status: { cod: 'anulat', eticheta: 'Anulat' }, volum_mc: 20,
  }]);
  assert.equal(a.op, 'OP-1');
  assert.equal(a.tipOp, 'PF');
  assert.equal(a.tipProv, 'apv');
  assert.equal(a.mijloc, 'auto');
  assert.equal(a.status, 'anulat');
  assert.equal(a.vol, 20);
  assert.equal(fromObjects([{ operator: { id: null, tip: 'ALT' } }])[0].op, null);
});

test('formatting is Romanian', () => {
  assert.equal(fmtVol(28.4), '28,4 m³');
  assert.equal(fmtVol(3.25), '3,25 m³');
  assert.equal(fmtVol(450000), '450.000 m³');
  assert.equal(fmtTime(134), '02:14');
  assert.equal(fmtTime(1440 * 3 + 61), '01:01');
  assert.equal(plural(1, 'aviz', 'avize'), '1 aviz');
  assert.equal(plural(10, 'aviz', 'avize'), '10 avize');
  assert.equal(plural(20, 'aviz', 'avize'), '20 de avize');
  assert.equal(plural(103, 'aviz', 'avize'), '103 avize');
});

test('DEFAULTS are renderable as sliders', () => {
  for (const [k, s] of Object.entries(DEFAULTS)) {
    assert.ok(s.label && s.help, k);
    assert.ok(s.detector in TYPES, k);
    if (typeof s.value === 'number') assert.ok(s.min <= s.value && s.value <= s.max && s.step > 0, k);
    else assert.equal(typeof s.value, 'boolean', k);
  }
});

test('demo day has the export shape and realistic size', () => {
  const t = performance.now();
  const day = makeDemoDay(DEMO_DAYS[0]);
  assert.ok(performance.now() - t < 300, 'generation under 300 ms');
  assert.deepEqual(Object.keys(day), ['zi', 'coloane', 'randuri']);
  assert.deepEqual(day.coloane, DEMO_COLUMNS);
  assert.ok(day.randuri.length > 20000 && day.randuri.length < 24000, String(day.randuri.length));
  assert.deepEqual(makeDemoDay(DEMO_DAYS[0]), day, 'deterministic');
  const stats = computeStats(fromExport(day));
  assert.ok(stats.mijloc.auto.count / stats.count > 0.95);
  assert.ok(stats.mijloc.atelaj.p50 < 5);
  assert.ok(stats.vehGap.median > 60, 'trucks reused hours apart');
  assert.ok(stats.nightShare < 0.06);
});

const allOn = { operatoriOn: true, volumRepetatOn: true };

for (const zi of DEMO_DAYS.slice(0, 3)) {
  test(`every detector finds its planted anomalies (${zi})`, () => {
    const { day, planted } = generateDemoDay(zi);
    const res = detect(fromExport(day), allOn);
    for (const type of Object.keys(TYPES)) {
      const got = new Set(res.byType[type].map((f) => f.aviz.rand));
      const truth = [...planted[type]];
      assert.ok(truth.length > 0, `${type} planted`);
      const recall = truth.filter((r) => got.has(r)).length / truth.length;
      assert.ok(recall >= 0.9, `${type} recall ${recall}`);
      const extra = [...got].filter((r) => !planted[type].has(r)).length;
      assert.ok(extra <= Math.max(10, got.size), `${type} extra ${extra}`);
    }
    // Planted strong anomalies should be in the top levels, not drowned.
    const lvl = (r) => res.flags.find((f) => f.aviz.rand === r)?.level ?? 0;
    const strong = [...planted.volum].filter((r) => lvl(r) >= 2).length / planted.volum.size;
    assert.ok(strong >= 0.9, `volum level ≥ 2: ${strong}`);
  });
}

test('the same code on two loaded days is found', () => {
  const a = generateDemoDay('2026-05-06'), b = generateDemoDay('2026-05-13');
  const res = detect([...fromExport(a.day), ...fromExport(b.day)]);
  const got = new Set(res.byType.cod.map((f) => f.aviz.rand));
  for (const r of b.planted.codCrossDay) assert.ok(got.has(r), `cross-day ${r}`);
});

test('a clean synthetic day is barely flagged', () => {
  const { day } = generateDemoDay(DEMO_DAYS[1], undefined, { anomalies: false });
  const avize = fromExport(day);
  const res = detect(avize);
  const rate = res.flags.length / avize.length;
  assert.ok(rate < 0.005, `flag rate ${rate}`);
  assert.equal(res.byType.volum.length, 0);
  assert.equal(res.byType.cod.length, 0);
  assert.ok(res.flags.filter((f) => f.level === 3).length <= 5, 'almost nothing at level 3');
  const all = detect(avize, allOn, res.stats);
  assert.ok(all.flags.length / avize.length < 0.006);
});

test('flags: scores in range, sorted, merged, explained in Romanian', () => {
  const res = detect(fromExport(makeDemoDay(DEMO_DAYS[2])), allOn);
  assert.ok(res.flags.length > 50);
  const seen = new Set();
  for (let i = 0; i < res.flags.length; i++) {
    const f = res.flags[i];
    assert.ok(Number.isInteger(f.score) && f.score >= 0 && f.score <= 100);
    assert.equal(f.level, f.score >= 70 ? 3 : f.score >= 45 ? 2 : 1);
    assert.equal(f.primary, f.findings[0].type);
    assert.ok(!seen.has(f.aviz), 'one flag per aviz');
    seen.add(f.aviz);
    if (i) assert.ok(res.flags[i - 1].score > f.score || (res.flags[i - 1].score === f.score && res.flags[i - 1].aviz.min <= f.aviz.min));
    assert.ok(new Set(f.findings.map((x) => x.type)).size === f.findings.length, 'one finding per type');
    assert.ok(f.scoreText.startsWith(`Scor ${f.score}`));
    for (const x of f.findings) {
      assert.ok(x.type in TYPES);
      assert.ok(x.title.length > 5 && x.text.length > 30);
      assert.match(x.text, /[ăâîșț]/);
      assert.match(x.text, /merită verificat\.$/);
      assert.doesNotMatch(x.title + x.text, /fraud|ilegal|hoț|furt/i);
      assert.ok(x.evidence.length >= 2 && x.evidence.every((e) => e.label && e.value != null && 'field' in e));
      assert.ok(x.points > 0 && x.pointsText.length > 10);
      assert.ok(res.groups[x.groupId].includes(f.aviz));
    }
  }
  for (const [type, list] of Object.entries(res.byType)) {
    for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].score >= list[i].score, type);
    for (const f of list) assert.ok(f.findings.some((x) => x.type === type));
  }
  assert.ok(res.thresholds.volum.auto.sursa.includes('m³'));
  assert.ok(res.thresholds.noapte.sursa.length > 20 && res.thresholds.vehicul.sursa.length > 20);
});

test('settings change the result', () => {
  const avize = fromExport(makeDemoDay(DEMO_DAYS[0]));
  const stats = computeStats(avize);
  const base = detect(avize, undefined, stats);
  const off = detect(avize, { volumOn: false, codOn: false, vehiculOn: false, noapteOn: false }, stats);
  assert.equal(off.flags.length, 0);
  const stricter = detect(avize, { ...DEFAULTS, capQuantile: { ...DEFAULTS.capQuantile, value: 0.9 }, capIqrK: { ...DEFAULTS.capIqrK, value: 0 } }, stats);
  assert.ok(stricter.byType.volum.length > base.byType.volum.length);
  const manualNight = detect(avize, { nightAuto: false, nightStart: 0, nightEnd: 5 }, stats);
  assert.deepEqual(manualNight.thresholds.noapte.hours, [0, 1, 2, 3, 4]);
});

test('performance: 5 demo days in well under 2 seconds', () => {
  const days = DEMO_DAYS.map((zi) => makeDemoDay(zi));
  const t = performance.now();
  const avize = days.flatMap(fromExport);
  const stats = computeStats(avize);
  const res = detect(avize, allOn, stats);
  const ms = performance.now() - t;
  assert.ok(avize.length > 100000);
  assert.ok(res.flags.length > 0);
  assert.ok(ms < 1500, `${ms} ms`);
});
