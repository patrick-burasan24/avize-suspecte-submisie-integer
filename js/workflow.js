// Work records are scoped to the data source and the actual row, not just aviz_id.
export const WORK_STATES = { todo: 'De verificat', working: 'În lucru', done: 'Verificat', rejected: 'Respins' };
export const recordKey = (a, demo) => JSON.stringify([demo ? 'demo' : 'api', a.zi, a.rand, a.id, a.ts, a.veh, a.op]);
export const workRecord = (records, a, demo) => records[recordKey(a, demo)] || { status: 'todo', note: '' };

export function filterFlags(flags, { query = '', hour = null, workStatus = 'all', series = null } = {}, records = {}, demo = false) {
  const terms = query.trim().toLocaleLowerCase('ro-RO').split(/\s+/).filter(Boolean);
  return flags.filter((f) => {
    const a = f.aviz;
    const text = [a.id, a.veh, a.op].join(' ').toLocaleLowerCase('ro-RO');
    return terms.every((term) => text.includes(term)) &&
      (hour == null || a.ora === hour) &&
      (workStatus === 'all' || workRecord(records, a, demo).status === workStatus) &&
      (!series || f.findings.some((x) => series.includes(x.groupId)));
  });
}

// Quote cells and neutralize spreadsheet formulas in notes and external identifiers.
export function csvCell(value) {
  const s = String(value ?? '');
  return '"' + (/^[\s]*[=+@-]/.test(s) ? "'" + s : s).replaceAll('"', '""') + '"';
}
export function exportFlags(flags, records, demo) {
  const rows = [['Sursă', 'Zi', 'Rând', 'Aviz', 'Vehicul', 'Operator', 'Ora', 'Volum m³', 'Prioritate /100', 'Motive', 'Stare verificare', 'Notițe']];
  for (const f of flags) {
    const a = f.aviz, r = workRecord(records, a, demo);
    rows.push([demo ? 'Demonstrativ' : 'API ZebraHack', a.zi, a.rand, a.id, a.veh, a.op, a.ts, a.vol, f.score, f.findings.map((x) => x.title).join(' | '), WORK_STATES[r.status] || WORK_STATES.todo, r.note]);
  }
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}
