// SVG desenat de mână: banda zilei, axa zilei cu lupă pe minute, bare și linii.
// Culorile și grosimile vin din css/app.css (clasele tk, night, bar-n etc.), nu din cod;
// modelele de hașură (#p-night, #p-route, #p-mark) sunt în index.html.
// Toate intrările sunt minute din zi (0–1439). Orele de noapte vin din date (stats).

const pad2 = (n) => String(n).padStart(2, '0');
const f1 = (n) => Number(n).toFixed(1);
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
  return nightSpans(hours).map(([a, b]) => `<rect class="night" x="${f1(x(a * 60))}" y="${y}" width="${f1(x(b * 60) - x(a * 60))}" height="${h}"/>`).join('');
}

// Small strip for a table row: the vehicle's whole day, flagged avize in vermilion.
export function strip(normal, flagged, nightHours, w = 180, h = 18) {
  const x = (m) => (m / 1440) * w;
  const ticks = (list, cls) => list.map((m) => `<line class="${cls}" x1="${f1(x(m))}" x2="${f1(x(m))}" y1="2" y2="${h - 2}"/>`).join('');
  const label = `${flagged.length} semnalate, ${normal.length} obișnuite în ziua vehiculului`;
  return `<svg class="strip" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}">${nightRects(nightHours, x, 0, h)}<line class="ax-base" x1="0" x2="${w}" y1="${h - .5}" y2="${h - .5}"/>${ticks(normal, 'tk')}${ticks(flagged, 'tk tk-f')}</svg>`;
}

// Day axis 00–24 with an optional zoom band on [from, to] minutes, drawn at minute scale.
export function dayAxis(normal, flagged, nightHours, zoom, selected, W = 360, title = 'Ziua vehiculului', interactive = false) {
  const top = 18, bandH = 34;
  const x = (m) => (m / 1440) * W;
  let g = `<rect class="ax-band" x="0" y="${top}" width="${W}" height="${bandH}"/>${nightRects(nightHours, x, top, bandH)}`;
  for (let hr = 0; hr <= 24; hr += 3) g += `<line class="ax-grid" x1="${f1(x(hr * 60))}" x2="${f1(x(hr * 60))}" y1="${top}" y2="${top + bandH}"/>`;
  for (const hr of [0, 6, 12, 18, 24]) {
    const anchor = hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle';
    g += `<text class="ax" x="${f1(x(hr * 60))}" y="11" text-anchor="${anchor}">${pad2(hr)}</text>`;
  }
  normal.forEach((m, k) => { g += `<line class="tk" style="--i:${k}" x1="${f1(x(m))}" x2="${f1(x(m))}" y1="${top + 6}" y2="${top + bandH - 6}"/>`; });
  flagged.forEach((m, k) => { g += `<line class="tk tk-f" style="--i:${k}" x1="${f1(x(m))}" x2="${f1(x(m))}" y1="${top + 3}" y2="${top + bandH - 3}"/>`; });
  // Clickable points (the pane): each minute with an aviz links to the avizele of that time.
  const hit = (m, cx, cy) => `<circle class="chart-hit" cx="${f1(cx)}" cy="${f1(cy)}" r="10" fill="transparent" tabindex="0" role="button" data-minute="${m}" aria-label="Vezi avizele de la ${hhmm(m)}"><title>${hhmm(m)} — selectează pentru detalii</title></circle>`;
  if (interactive) for (const m of new Set([...normal, ...flagged])) g += hit(m, x(m), top + bandH / 2);
  let height = top + bandH + 4;
  if (zoom) {
    const { from, to } = zoom;
    const zt = top + bandH + 26, zh = 40, span = Math.max(to - from, 1);
    const zx = (m) => 10 + ((m - from) / span) * (W - 20);
    g += `<path class="ax-lead" pathLength="1" d="M${f1(x(from))} ${top + bandH} L0 ${zt}"/><path class="ax-lead" pathLength="1" d="M${f1(x(to))} ${top + bandH} L${W} ${zt}"/>`;
    g += `<rect class="zoom-band" x="0" y="${zt}" width="${W}" height="${zh}"/>`;
    const inZoom = (m) => m >= from && m <= to;
    normal.filter(inZoom).forEach((m, k) => { g += `<line class="tk tk-z" style="--j:${k}" x1="${f1(zx(m))}" x2="${f1(zx(m))}" y1="${zt + 8}" y2="${zt + zh - 8}"/>`; });
    flagged.filter(inZoom).forEach((m, k) => {
      const sel = selected != null && Math.abs(m - selected) < 0.01;
      g += `<line class="tk tk-f tk-z${sel ? ' tk-sel' : ''}" style="--j:${k}" x1="${f1(zx(m))}" x2="${f1(zx(m))}" y1="${zt + 5}" y2="${zt + zh - 5}"/>`;
    });
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const m = from + (span * i) / steps;
      const anchor = i === 0 ? 'start' : i === steps ? 'end' : 'middle';
      const lx = i === 0 ? 0 : i === steps ? W : zx(m);
      g += `<text class="ax zl" x="${f1(lx)}" y="${zt + zh + 14}" text-anchor="${anchor}">${hhmm(m)}</text>`;
    }
    if (interactive) for (const m of new Set([...normal, ...flagged].filter(inZoom))) g += hit(m, zx(m), zt + zh / 2);
    height = zt + zh + 20;
  }
  return `<svg viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="${interactive ? 'group' : 'img'}" aria-label="${title}: ${flagged.length} avize semnalate și ${normal.length} obișnuite${zoom ? `, seria mărită ${hhmm(zoom.from)}–${hhmm(zoom.to)}` : ''}">${g}</svg>`;
}

// 24 vertical bars (avize per hour), hatched like a scale bar; flagged counts get their own strip below.
export function hourBars(counts, flaggedCounts, nightHours, W = 640, interactive = false) {
  const fH = 44, top = 10, b = 24, left = 44, plotH = 156, plotW = W - left - 4;
  const H = top + plotH + b + fH + 8;
  const max = Math.max(...counts, 1);
  const fc = flaggedCounts || [];
  const fmax = Math.max(...fc, 1);
  const bw = plotW / 24;
  const y = (v) => top + plotH - (v / max) * plotH;
  const fy0 = top + plotH + b + 14, fh = fH - 14;
  // whole plot hatched, by request; nightHours only feeds the aria label
  let g = [[0, 24]].map(([a, c]) => `<rect class="night" x="${f1(left + a * bw)}" y="${top}" width="${f1((c - a) * bw)}" height="${plotH}"/><rect class="night" x="${f1(left + a * bw)}" y="${fy0}" width="${f1((c - a) * bw)}" height="${fh}"/>`).join('');
  for (const v of [0, max / 2, max].map(Math.round)) g += `<line class="ax-grid-soft" x1="${left}" x2="${W}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="ax" x="${left - 6}" y="${f1(y(v) + 4)}" text-anchor="end">${v.toLocaleString('ro-RO')}</text>`;
  g += `<text class="ax" x="${left}" y="${fy0 - 4}">Semnalate pe oră (cel mult ${fmax.toLocaleString('ro-RO')})</text><line class="ax-grid" x1="${left}" x2="${W}" y1="${fy0 + fh}" y2="${fy0 + fh}"/>`;
  counts.forEach((v, h) => {
    const x0 = left + h * bw + 2;
    g += `<rect class="bar-n" style="--i:${h}" x="${f1(x0)}" y="${f1(y(v))}" width="${f1(bw - 4)}" height="${f1(top + plotH - y(v))}"><title>${pad2(h)}:00 · ${v.toLocaleString('ro-RO')} avize</title></rect><line class="bar-cap" style="--i:${h}" x1="${f1(x0)}" x2="${f1(x0 + bw - 4)}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>`;
    const f = fc[h] || 0;
    if (f) {
      const hh = Math.max(2, (f / fmax) * fh);
      g += `<rect class="bar-f" style="--i:${h}" x="${f1(x0)}" y="${f1(fy0 + fh - hh)}" width="${f1(bw - 4)}" height="${f1(hh)}"><title>${pad2(h)}:00 · ${f} semnalate</title></rect><line class="bar-cap" style="--i:${h}" x1="${f1(x0)}" x2="${f1(x0 + bw - 4)}" y1="${f1(fy0 + fh - hh)}" y2="${f1(fy0 + fh - hh)}"/>`;
    }
    if (interactive) g += `<a href="#/semnalate" data-hour="${h}" aria-label="${pad2(h)}:00, ${f} avize semnalate"><rect class="chart-hit" x="${left + h * bw}" y="${top}" width="${bw}" height="${plotH + b + fH}" fill="transparent"><title>${pad2(h)}:00 · ${f} semnalate — deschide lista</title></rect></a>`;
    if (h % 3 === 0) g += `<text class="ax" x="${f1(x0 + (bw - 4) / 2)}" y="${top + plotH + 16}" text-anchor="middle">${pad2(h)}</text>`;
  });
  const peak = counts.indexOf(Math.max(...counts));
  const night = nightHours.reduce((s, h) => s + (counts[h] || 0), 0);
  const fTotal = fc.reduce((s, v) => s + v, 0);
  const fPeak = fc.indexOf(Math.max(...fc, 0));
  return `<svg viewBox="0 0 ${W} ${H}" role="${interactive ? 'group' : 'img'}" aria-label="Avize pe oră. Cele mai multe la ${pad2(peak)}:00 (${fmt(counts[peak])}). Noaptea: ${fmt(night)}. Semnalate: ${fmt(fTotal)}${fTotal ? `, cele mai multe la ${pad2(fPeak)}:00` : ''}.">${g}</svg>`;
}

// Two-day hourly comparison as two lines: day A solid ink with square marks, day B route ink with round marks.
export function hourLines(a, b, nightHours, W = 640) {
  const H = 200, left = 44, plotW = W - left - 8, plotH = H - 34;
  const max = Math.max(...a, ...b, 1);
  const px = (h) => left + (h + .5) * (plotW / 24);
  const py = (v) => 10 + plotH - (v / max) * plotH;
  let g = nightSpans(nightHours).map(([s, e]) => `<rect class="night" x="${f1(left + s * plotW / 24)}" y="10" width="${f1((e - s) * plotW / 24)}" height="${plotH}"/>`).join('');
  for (const v of [0, Math.round(max / 2), max]) g += `<line class="ax-grid-soft" x1="${left}" x2="${W}" y1="${f1(py(v))}" y2="${f1(py(v))}"/><text class="ax" x="${left - 6}" y="${f1(py(v) + 4)}" text-anchor="end">${v.toLocaleString('ro-RO')}</text>`;
  const line = (arr, cls) => `<polyline class="${cls}" pathLength="1" points="${arr.map((v, h) => `${f1(px(h))},${f1(py(v))}`).join(' ')}"/>`;
  g += line(a, 'ln-a') + line(b, 'ln-b');
  a.forEach((v, h) => { if (h % 3 === 0) g += `<rect class="mk-a" style="--i:${h / 3}" x="${f1(px(h) - 3.5)}" y="${f1(py(v) - 3.5)}" width="7" height="7"/>`; });
  b.forEach((v, h) => { if (h % 3 === 0) g += `<circle class="mk-b" style="--i:${h / 3}" cx="${f1(px(h))}" cy="${f1(py(v))}" r="3.6"/>`; });
  for (let h = 0; h < 24; h += 3) g += `<text class="ax" x="${f1(px(h))}" y="${H - 6}" text-anchor="middle">${pad2(h)}</text>`;
  const sum = (arr) => arr.reduce((s, v) => s + v, 0);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Avize pe oră, cele două zile comparate: ${fmt(sum(a))} față de ${fmt(sum(b))} avize.">${g}</svg>`;
}

// Horizontal bars as HTML rows: [{ label, value, text }]. { flag: true } draws them in the flagged ink.
export function hbars(rows, { flag = false } = {}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return `<div class="hbars${flag ? ' is-flag' : ''}">${rows.map((r, i) => `<div class="hbar"><span>${r.label}</span><span class="track"><i style="width:${((r.value / max) * 100).toFixed(1)}%;--i:${i}"></i></span><b>${r.text}</b></div>`).join('')}</div>`;
}
