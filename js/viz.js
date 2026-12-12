// Hand-drawn SVG: the day strip per row, the day axis with a magnified series, simple bars.
// All inputs are minutes of the day (0–1439). Night hours come from the data (stats).
// Colours are CSS variables (inline style), so the palette in css/app.css drives every chart.

const RED = 'var(--red)', INK = 'var(--ink)', NIGHT = 'var(--night)', MUTE = 'var(--mute)';
const SOFT = 'var(--line-soft)', LINE = 'var(--line)', BASE = 'var(--tick-base)', SURF = 'var(--surface)';
const fill = (c) => `style="fill:${c}"`;
const stroke = (c, extra = '') => `style="stroke:${c}${extra}"`;
const pad2 = (n) => String(n).padStart(2, '0');
export const hhmm = (m) => `${pad2(Math.floor(m / 60) % 24)}:${pad2(Math.floor(m % 60))}`;
const fmt = (v) => v.toLocaleString('ro-RO');

// Contiguous night spans in hours, e.g. [22,23,0,1,2,3,4] -> [[0,5],[22,24]]
function nightSpans(hours) {
  const set = new Set(hours);
  const spans = [];
  let start = null;
  for (let h = 0; h <= 24; h++) {
    const on = h < 24 && set.has(h);
    if (on && start === null) start = h;
    if (!on && start !== null) { spans.push([start, h]); start = null; }
  }
  return spans;
}

function nightRects(hours, x, y, h) {
  return nightSpans(hours).map(([a, b]) => `<rect x="${x(a * 60).toFixed(1)}" y="${y}" width="${(x(b * 60) - x(a * 60)).toFixed(1)}" height="${h}" ${fill(NIGHT)}/>`).join('');
}
const vline = (x, y1, y2, color, w) => `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y1}" y2="${y2}" ${stroke(color, `;stroke-width:${w}`)}/>`;

// Small strip for a table row: the vehicle's whole day, flagged avize in red.
export function strip(normal, flagged, nightHours, w = 180, h = 18) {
  const x = (m) => (m / 1440) * w;
  const label = `${flagged.length} semnalate, ${normal.length} obișnuite în ziua vehiculului`;
  return `<svg class="strip" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}">${nightRects(nightHours, x, 0, h)}<line x1="0" x2="${w}" y1="${h - .5}" y2="${h - .5}" ${stroke(BASE)}/>${normal.map((m) => vline(x(m), 2, h - 2, INK, 1.4)).join('')}${flagged.map((m) => vline(x(m), 2, h - 2, RED, 1.8)).join('')}</svg>`;
}

// Day axis 00–24. With a zoom, a second row spreads that series out at minute scale,
// one dot per aviz with its time written above it.
export function dayAxis(normal, flagged, nightHours, zoom, selected, W = 360, title = 'Ziua vehiculului', interactive = false) {
  const top = 16, bandH = 22, x = (m) => (m / 1440) * W;
  const isSel = (m) => selected != null && Math.abs(m - selected) < 0.01;
  let g = nightRects(nightHours, x, top, bandH);
  g += `<line x1="0" x2="${W}" y1="${top + bandH}" y2="${top + bandH}" ${stroke(BASE)}/>`;
  for (const hr of [0, 6, 12, 18, 24]) {
    const anchor = hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle';
    g += `<text x="${x(hr * 60).toFixed(1)}" y="10" font-size="11" text-anchor="${anchor}" ${fill(MUTE)}>${pad2(hr)}</text>`;
    g += vline(x(hr * 60), top + bandH, top + bandH + 4, BASE, 1);
  }
  for (const m of normal) g += vline(x(m), top + 5, top + bandH - 2, INK, 1.6);
  for (const m of flagged) g += vline(x(m), top + 2, top + bandH - 2, RED, isSel(m) ? 3 : 1.8);
  const hit = (m,cx,cy) => `<circle class="chart-hit" cx="${cx}" cy="${cy}" r="10" fill="transparent" tabindex="0" role="button" data-minute="${m}" aria-label="Vezi avizele de la ${hhmm(m)}"><title>${hhmm(m)} — selectează pentru detalii</title></circle>`;
  let height = top + bandH + 6;
  if (interactive) for (const m of new Set([...normal, ...flagged])) g += hit(m, x(m), top + bandH / 2);
  if (zoom) {
    const { from, to } = zoom, span = Math.max(to - from, 1);
    const mid = (x(from) + x(to)) / 2, bw = Math.max(8, x(to) - x(from));
    g += `<rect x="${(mid - bw / 2).toFixed(1)}" y="${top - 2}" width="${bw.toFixed(1)}" height="${bandH + 4}" rx="2" fill="none" ${stroke(RED, ';stroke-width:1.5')}/>`;
    const ly = top + bandH + 24, ay = ly + 34;
    g += `<text x="0" y="${ly}" font-size="11" font-weight="600" ${fill(INK)}>Mărit: ${hhmm(from)}–${hhmm(to)}</text>`;
    const zx = (m) => 12 + ((m - from) / span) * (W - 24);
    g += `<line x1="12" x2="${W - 12}" y1="${ay}" y2="${ay}" ${stroke(LINE)}/>`;
    const inZoom = (m) => m >= from && m <= to;
    const pts = [...normal.filter(inZoom).map((m) => ({ m, f: false })), ...flagged.filter(inZoom).map((m) => ({ m, f: true }))].sort((a, b) => a.m - b.m);
    // Time labels: selected first, then left to right, skipping any that would overlap.
    const placed = [];
    for (const p of [...pts.filter((q) => isSel(q.m)), ...pts.filter((q) => !isSel(q.m))]) {
      if (placed.every((q) => Math.abs(zx(q.m) - zx(p.m)) >= 38)) placed.push(p);
    }
    for (const p of placed) g += `<text x="${zx(p.m).toFixed(1)}" y="${ay - 12}" font-size="10.5" text-anchor="middle" ${isSel(p.m) ? `font-weight="700" ${fill(INK)}` : fill(MUTE)}>${hhmm(p.m)}</text>`;
    for (const p of pts) {
      const cx = zx(p.m).toFixed(1);
      if (!p.f) g += `<circle cx="${cx}" cy="${ay}" r="4" style="fill:${SURF};stroke:${INK};stroke-width:1.5"/>`;
      else if (isSel(p.m)) g += `<circle cx="${cx}" cy="${ay}" r="9" fill="none" ${stroke(RED, ';stroke-width:1.5')}/><circle cx="${cx}" cy="${ay}" r="5.5" ${fill(RED)}/>`;
      else g += `<circle cx="${cx}" cy="${ay}" r="4.5" ${fill(RED)}/>`;
    }
    if (interactive) for (const m of new Set(pts.map(p=>p.m))) g += hit(m, zx(m), ay);
    height = ay + 14;
  }
  return `<svg viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="${interactive ? 'group' : 'img'}" aria-label="${title}: ${flagged.length} avize semnalate și ${normal.length} obișnuite${zoom ? `, seria mărită ${hhmm(zoom.from)}–${hhmm(zoom.to)}` : ''}">${g}</svg>`;
}

// 24 vertical bars (avize per hour), with a separate red strip of flagged avize per hour on its own scale.
export function hourBars(counts, flaggedCounts, nightHours, W = 640, interactive = false) {
  const fH = 44, top = 10, b = 24, left = 36, plotH = 156, plotW = W - left - 4;
  const H = top + plotH + b + fH + 8;
  const max = Math.max(...counts, 1);
  const fc = flaggedCounts || [];
  const fmax = Math.max(...fc, 1);
  const bw = plotW / 24;
  const y = (v) => top + plotH - (v / max) * plotH;
  const fy0 = top + plotH + b + 14, fh = fH - 14;
  let g = nightSpans(nightHours).map(([a, c]) => `<rect x="${left + a * bw}" y="${top}" width="${(c - a) * bw}" height="${plotH}" ${fill(NIGHT)}/><rect x="${left + a * bw}" y="${fy0}" width="${(c - a) * bw}" height="${fh}" ${fill(NIGHT)}/>`).join('');
  for (const v of [0, max / 2, max].map(Math.round)) g += `<line x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}" ${stroke(SOFT)}/><text x="${left - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" ${fill(MUTE)}>${fmt(v)}</text>`;
  g += `<text x="${left}" y="${fy0 - 4}" font-size="11" ${fill(MUTE)}>Semnalate pe oră (cel mult ${fmt(fmax)})</text><line x1="${left}" x2="${W}" y1="${fy0 + fh}" y2="${fy0 + fh}" ${stroke(LINE)}/>`;
  const gap = bw > 12 ? 2 : 1;
  counts.forEach((v, h) => {
    const x0 = left + h * bw + gap;
    g += `<rect x="${x0}" y="${y(v)}" width="${bw - 2 * gap}" height="${top + plotH - y(v)}" ${fill(INK)}><title>${pad2(h)}:00 · ${fmt(v)} avize</title></rect>`;
    const f = fc[h] || 0;
    if (f) { const hh = Math.max(2, (f / fmax) * fh); g += `<rect x="${x0}" y="${fy0 + fh - hh}" width="${bw - 2 * gap}" height="${hh}" ${fill(RED)}><title>${pad2(h)}:00 · ${f} semnalate</title></rect>`; }
    if (interactive) g += `<a href="#/semnalate" data-hour="${h}" aria-label="${pad2(h)}:00, ${f} avize semnalate"><rect class="chart-hit" x="${left + h * bw}" y="${top}" width="${bw}" height="${plotH + b + fH}" fill="transparent"><title>${pad2(h)}:00 · ${f} semnalate — deschide lista</title></rect></a>`;
    if (h % 3 === 0) g += `<text x="${x0 + (bw - 2 * gap) / 2}" y="${top + plotH + 16}" font-size="11" text-anchor="middle" ${fill(MUTE)}>${pad2(h)}</text>`;
  });
  const peak = counts.indexOf(Math.max(...counts));
  const night = nightHours.reduce((s, h) => s + (counts[h] || 0), 0);
  const fTotal = fc.reduce((s, v) => s + v, 0);
  const fPeak = fc.indexOf(Math.max(...fc, 0));
  return `<svg viewBox="0 0 ${W} ${H}" role="${interactive ? 'group' : 'img'}" aria-label="Avize pe oră. Cele mai multe la ${pad2(peak)}:00 (${fmt(counts[peak])}). Noaptea: ${fmt(night)}. Semnalate: ${fmt(fTotal)}${fTotal ? `, cele mai multe la ${pad2(fPeak)}:00` : ''}.">${g}</svg>`;
}

// Two-day hourly comparison as two lines.
export function hourLines(a, b, nightHours, W = 640) {
  const H = 200, left = 36, plotW = W - left - 8, plotH = H - 34;
  const max = Math.max(...a, ...b, 1);
  const px = (h) => left + (h + .5) * (plotW / 24);
  const py = (v) => 10 + plotH - (v / max) * plotH;
  let g = nightSpans(nightHours).map(([s, e]) => `<rect x="${left + s * plotW / 24}" y="10" width="${(e - s) * plotW / 24}" height="${plotH}" ${fill(NIGHT)}/>`).join('');
  for (const v of [0, Math.round(max / 2), max]) g += `<line x1="${left}" x2="${W}" y1="${py(v)}" y2="${py(v)}" ${stroke(SOFT)}/><text x="${left - 6}" y="${py(v) + 4}" font-size="11" text-anchor="end" ${fill(MUTE)}>${fmt(v)}</text>`;
  const line = (arr, color, dash) => `<polyline fill="none" ${stroke(color, `;stroke-width:2.2${dash ? ';stroke-dasharray:5 4' : ''}`)} points="${arr.map((v, h) => `${px(h).toFixed(1)},${py(v).toFixed(1)}`).join(' ')}"/>`;
  g += line(a, INK) + line(b, MUTE, true);
  for (let h = 0; h < 24; h += 3) g += `<text x="${px(h)}" y="${H - 6}" font-size="11" text-anchor="middle" ${fill(MUTE)}>${pad2(h)}</text>`;
  const sum = (arr) => arr.reduce((s, v) => s + v, 0);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Avize pe oră, cele două zile comparate: ${fmt(sum(a))} față de ${fmt(sum(b))} avize.">${g}</svg>`;
}

// Horizontal bars as HTML rows: [{ label, value, text }]
export function hbars(rows) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return `<div class="hbars">${rows.map((r) => `<div class="hbar"><span>${r.label}</span><span class="track"><i style="width:${((r.value / max) * 100).toFixed(1)}%"></i></span><b>${r.text}</b></div>`).join('')}</div>`;
}
