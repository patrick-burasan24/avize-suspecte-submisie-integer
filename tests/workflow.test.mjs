import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordKey, workRecord, filterFlags, csvCell, exportFlags } from '../scripts/workflow.js';
import { dayAxis, hourBars } from '../scripts/viz.js';

const first = { aviz: { id: 'AV-1', rand: 7, veh: 'VEH-12', op: 'OP-4', zi: '2026-05-06', ts: '2026-05-06T00:01', ora: 0, vol: 12 }, findings: [{ title: 'Cod repetat', groupId: 'code:1' }], score: 70 };
const second = { ...first, aviz: { ...first.aviz, rand: 8, veh: 'VEH-2', ora: 2 } };
const list = [first, second];
test('work records distinguish duplicate codes and demo from real data', () => {
  const records = { [recordKey(first.aviz, false)]: { status: 'done', note: 'Notă' } };
  assert.equal(workRecord(records, first.aviz, false).status, 'done');
  assert.equal(workRecord(records, second.aviz, false).status, 'todo');
  assert.equal(workRecord(records, first.aviz, true).status, 'todo');
});
test('search combines identifier terms with midnight, status and series filters', () => {
  const records = { [recordKey(first.aviz, false)]: { status: 'done' } };
  assert.deepEqual(filterFlags(list, { query: ' veh-12  OP-4 ', hour: 0, workStatus: 'done', series: ['code:1'] }, records), [first]);
  assert.deepEqual(filterFlags(list, { query: 'missing' }), []);
  assert.deepEqual(filterFlags(list, { hour: 2 }), [second]);
  assert.deepEqual(filterFlags(list, { workStatus: 'todo' }, records), [second]);
  assert.deepEqual(filterFlags(list, { series: ['unrelated'] }), []);
});
test('CSV preserves duplicate rows and safely quotes multiline notes and formulas', () => {
  const records = { [recordKey(first.aviz, true)]: { status: 'working', note: '=SUM(A1)\n"notă"; text' } };
  const csv = exportFlags(list, records, true);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Demonstrativ'));
  assert.equal(csv.match(/"AV-1"/g).length, 2);
  assert.ok(csv.includes('În lucru'));
  assert.ok(csv.includes("'=SUM(A1)"));
  assert.equal(csvCell('a"b'), '"a""b"');
  assert.equal(csvCell('  @cmd'), '"\'  @cmd"');
});
test('interactive graphs expose exact time and hour targets including midnight', () => {
  const axis = dayAxis([0], [1, 1, 2], [], { from: 0, to: 4 }, 1, 360, 'Cronologie', true);
  assert.ok(axis.includes('data-minute="0"'));
  assert.ok(axis.includes('role="button"'));
  assert.ok(axis.includes('role="group"'));
  const hours = hourBars(Array(24).fill(2), Array(24).fill(1), [], 640, true);
  assert.equal((hours.match(/data-hour=/g) || []).length, 24);
  assert.ok(hours.includes('data-hour="0"'));
  assert.ok(!hourBars(Array(24).fill(2), [], [], 640).includes('data-hour'));
});
