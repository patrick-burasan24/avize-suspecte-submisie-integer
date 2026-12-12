// Hand-drawn SVG: the tachograph-style day strip, the day axis with a minute zoom, simple bars.
// All inputs are minutes of the day (0–1439). Night hours come from the data (stats).

const RED = '#d7262e', INK = '#1e2328', NIGHT = '#dde3e6', GRID = '#c9d1d6', MUTE = '#56656f';
const pad2 = (n) => String(n).padStart(2, '0');
export const hhmm = (m) => `${pad2(Math.floor(m / 60) % 24)}:${pad2(Math.floor(m % 60))}`;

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
  return nightSpans(hours).map(([a, b]) => `<rect x="${x(a * 60).toFixed(1)}" y="${y}" width="${(x(b * 60) - x(a * 60)).toFixed(1)}" height="${h}" fill="${NIGHT}"/>`).join('');
}

// Small strip for a table row: the vehicle's whole day, flagged avize in red.
export function strip(normal, flagged, nightHours, w = 180, h = 18) {
  const x = (m) => (m / 1440) * w;
  const ticks = (list, color, sw) => list.map((m) => `<line x1="${x(m).toFixed(1)}" x2="${x(m).toFixed(1)}" y1="2" y2="${h - 2}" stroke="${color}" stroke-width="${sw}"/>`).join('');
  const label = `${flagged.length} semnalate, ${normal.length} obișnuite în ziua vehiculului`;
  return `<svg class="strip" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}">${nightRects(nightHours, x, 0, h)}<line x1="0" x2="${w}" y1="${h - .5}" y2="${h - .5}" stroke="#9aa6af"/>${ticks(normal, INK, 1.4)}${ticks(flagged, RED, 1.8)}</svg>`;
}

// Day axis 00–24 with an optional zoom band on [from, to] minutes, drawn at minute scale.
export function dayAxis(normal, flagged, nightHours, zoom, selected, W = 360, title = 'Ziua vehiculului') {
  const top = 18, bandH = 34;
  const x = (m) => (m / 1440) * W;
  let g = nightRects(nightHours, x, top, bandH);
  for (let hr = 0; hr <= 24; hr += 3) g += `<line x1="${x(hr * 60).toFixed(1)}" x2="${x(hr * 60).toFixed(1)}" y1="${top}" y2="${top + bandH}" stroke="${GRID}"/>`;
  for (const hr of [0, 6, 12, 18, 24]) {
    const anchor = hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle';
    g += `<text x="${x(hr * 60).toFixed(1)}" y="11" font-size="11" fill="${MUTE}" text-anchor="${anchor}">${pad2(hr)}</text>`;
  }
  for (const m of normal) g += `<line x1="${x(m).toFixed(1)}" x2="${x(m).toFixed(1)}" y1="${top + 6}" y2="${top + bandH - 6}" stroke="${INK}" stroke-width="2"/>`;
  for (const m of flagged) g += `<line x1="${x(m).toFixed(1)}" x2="${x(m).toFixed(1)}" y1="${top + 3}" y2="${top + bandH - 3}" stroke="${RED}" stroke-width="1.8"/>`;
  let height = top + bandH + 4;
  if (zoom) {
    const { from, to } = zoom;
    const zt = top + bandH + 26, zh = 40, span = Math.max(to - from, 1);
    const zx = (m) => 10 + ((m - from) / span) * (W - 20);
    g += `<path d="M${x(from).toFixed(1)} ${top + bandH} L0 ${zt} M${x(to).toFixed(1)} ${top + bandH} L${W} ${zt}" stroke="#9aa6af" fill="none"/>`;
    g += `<rect x="0" y="${zt}" width="${W}" height="${zh}" fill="#fcedee" stroke="#e6b5b8"/>`;
    const inZoom = (m) => m >= from && m <= to;
    for (const m of normal.filter(inZoom)) g += `<line x1="${zx(m).toFixed(1)}" x2="${zx(m).toFixed(1)}" y1="${zt + 8}" y2="${zt + zh - 8}" stroke="${INK}" stroke-width="2"/>`;
    for (const m of flagged.filter(inZoom)) {
      const sel = selected != null && Math.abs(m - selected) < 0.01;
      g += `<line x1="${zx(m).toFixed(1)}" x2="${zx(m).toFixed(1)}" y1="${zt + 5}" y2="${zt + zh - 5}" stroke="${RED}" stroke-width="${sel ? 4 : 2.4}"/>`;
    }
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const m = from + (span * i) / steps;
      const anchor = i === 0 ? 'start' : i === steps ? 'end' : 'middle';
      const lx = i === 0 ? 0 : i === steps ? W : zx(m);
      g += `<text x="${lx.toFixed(1)}" y="${zt + zh + 14}" font-size="11" fill="${MUTE}" text-anchor="${anchor}">${hhmm(m)}</text>`;
    }
    height = zt + zh + 20;
  }
  return `<svg viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="${title}: ${flagged.length} avize semnalate și ${normal.length} obișnuite${zoom ? `, lupă ${hhmm(zoom.from)}–${hhmm(zoom.to)}` : ''}">${g}</svg>`;
}

// 24 vertical bars (avize per hour); flagged counts drawn in red on top of each bar.
export function hourBars(counts, flaggedCounts, nightHours, W = 640) {
  const fH = 44, top = 10, b = 24, left = 36, plotH = 156, plotW = W - left - 4;
  const H = top + plotH + b + fH + 8;
  const max = Math.max(...counts, 1);
  const fc = flaggedCounts || [];
  const fmax = Math.max(...fc, 1);
  const bw = plotW / 24;
  const y = (v) => top + plotH - (v / max) * plotH;
  const fy0 = top + plotH + b + 14, fh = fH - 14;
  let g = nightSpans(nightHours).map(([a, c]) => `<rect x="${left + a * bw}" y="${top}" width="${(c - a) * bw}" height="${plotH}" fill="${NIGHT}"/><rect x="${left + a * bw}" y="${fy0}" width="${(c - a) * bw}" height="${fh}" fill="${NIGHT}"/>`).join('');
  for (const v of [0, max / 2, max].map(Math.round)) g += `<line x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#e4e8ea"/><text x="${left - 6}" y="${y(v) + 4}" font-size="11" fill="${MUTE}" text-anchor="end">${v.toLocaleString('ro-RO')}</text>`;
  g += `<text x="${left}" y="${fy0 - 4}" font-size="11" fill="${MUTE}">Semnalate pe oră (cel mult ${fmax.toLocaleString('ro-RO')})</text><line x1="${left}" x2="${W}" y1="${fy0 + fh}" y2="${fy0 + fh}" stroke="#c9d1d6"/>`;
  counts.forEach((v, h) => {
    const x0 = left + h * bw + 2;
    g += `<rect x="${x0}" y="${y(v)}" width="${bw - 4}" height="${top + plotH - y(v)}" fill="${INK}"><title>${pad2(h)}:00 · ${v.toLocaleString('ro-RO')} avize</title></rect>`;
    const f = fc[h] || 0;
    if (f) { const hh = Math.max(2, (f / fmax) * fh); g += `<rect x="${x0}" y="${fy0 + fh - hh}" width="${bw - 4}" height="${hh}" fill="${RED}"><title>${pad2(h)}:00 · ${f} semnalate</title></rect>`; }
    if (h % 3 === 0) g += `<text x="${x0 + (bw - 4) / 2}" y="${top + plotH + 16}" font-size="11" fill="${MUTE}" text-anchor="middle">${pad2(h)}</text>`;
  });
  const peak = counts.indexOf(Math.max(...counts));
  const night = nightHours.reduce((s, h) => s + (counts[h] || 0), 0);
  const fTotal = fc.reduce((s, v) => s + v, 0);
  const fPeak = fc.indexOf(Math.max(...fc, 0));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Avize pe oră. Cele mai multe la ${pad2(peak)}:00 (${counts[peak].toLocaleString('ro-RO')}). Noaptea: ${night.toLocaleString('ro-RO')}. Semnalate: ${fTotal.toLocaleString('ro-RO')}${fTotal ? `, cele mai multe la ${pad2(fPeak)}:00` : ''}.">${g}</svg>`;
}

// Two-day hourly comparison as two lines.
export function hourLines(a, b, nightHours) {
  const W = 640, H = 200, left = 36, plotW = W - left - 8, plotH = H - 34;
  const max = Math.max(...a, ...b, 1);
  const px = (h) => left + (h + .5) * (plotW / 24);
  const py = (v) => 10 + plotH - (v / max) * plotH;
  let g = nightSpans(nightHours).map(([s, e]) => `<rect x="${left + s * plotW / 24}" y="10" width="${(e - s) * plotW / 24}" height="${plotH}" fill="${NIGHT}"/>`).join('');
  for (const v of [0, Math.round(max / 2), max]) g += `<line x1="${left}" x2="${W}" y1="${py(v)}" y2="${py(v)}" stroke="#e4e8ea"/><text x="${left - 6}" y="${py(v) + 4}" font-size="11" fill="${MUTE}" text-anchor="end">${v.toLocaleString('ro-RO')}</text>`;
  const line = (arr, color, dash) => `<polyline fill="none" stroke="${color}" stroke-width="2.2" ${dash ? 'stroke-dasharray="5 4"' : ''} points="${arr.map((v, h) => `${px(h).toFixed(1)},${py(v).toFixed(1)}`).join(' ')}"/>`;
  g += line(a, INK) + line(b, MUTE, true);
  for (let h = 0; h < 24; h += 3) g += `<text x="${px(h)}" y="${H - 6}" font-size="11" fill="${MUTE}" text-anchor="middle">${pad2(h)}</text>`;
  const sum = (arr) => arr.reduce((s, v) => s + v, 0);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Avize pe oră, cele două zile comparate: ${sum(a).toLocaleString('ro-RO')} față de ${sum(b).toLocaleString('ro-RO')} avize.">${g}</svg>`;
}

// Horizontal bars as HTML rows: [{ label, value, text }]
export function hbars(rows) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return `<div class="hbars">${rows.map((r) => `<div class="hbar"><span>${r.label}</span><span class="track"><i style="width:${((r.value / max) * 100).toFixed(1)}%"></i></span><b>${r.text}</b></div>`).join('')}</div>`;
}
