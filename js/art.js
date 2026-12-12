// Semne convenționale desenate de mână (ca într-o legendă de hartă) și mici ilustrații pentru stări.
// Culorile vin din css/app.css (clasele sym-*, e-*), nu din cod.

export const ARROW = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
export const EXTERNAL = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';

// Un semn pentru fiecare tip de situație. Cheile sunt cele din COPY.tipuri.
const SYM = {
  // Mai mult lemn decât încape: stiva trece peste linia de capacitate (linia întreruptă).
  volum: '<rect x="4" y="20" width="32" height="18" class="sym-frame"/><rect x="8" y="28" width="24" height="8" class="sym-route"/><rect x="8" y="10" width="24" height="10" class="sym-mark a-drop"/><path d="M1 20h38" class="sym-cap"/>',
  // Același cod de aviz de mai multe ori: două foi suprapuse.
  codRepetat: '<rect x="4" y="4" width="22" height="22" class="sym-frame"/><g class="a-slide"><rect x="14" y="14" width="22" height="22" class="sym-mark-box"/><path d="M19 22h12M19 28h8" class="sym-ink-ln"/></g>',
  // Același vehicul în câteva minute: trei semne lipite, două departe.
  vehiculRapid: '<rect x="2" y="2" width="36" height="36" class="sym-sheet"/><path d="M6 31h28" class="sym-ink-ln"/><path d="M9 27V15M31 27V17" class="sym-route-ln"/><path d="M16 27V10M20 27V10M24 27V10" class="sym-mark-ln a-grow"/>',
  // Serie noaptea: bandă hașurată cu trei semne.
  noapte: '<rect x="2" y="8" width="36" height="26" class="sym-night"/><path d="M12 29V13M20 29V13M28 29V13" class="sym-mark-ln a-grow"/>',
  // Verificări opționale. Un vehicul legat de trei operatori:
  operatori: '<path d="M20 16V9M16 24l-8 7M24 24l8 7" class="sym-ink-ln"/><rect x="15" y="15" width="10" height="10" class="sym-frame"/><rect x="16" y="3" width="8" height="7" class="sym-mark-box"/><rect x="3" y="30" width="8" height="7" class="sym-mark-box"/><rect x="29" y="30" width="8" height="7" class="sym-mark-box"/>',
  // Același volum, de multe ori: bare egale sub aceeași linie.
  volumRepetat: '<path d="M5 34h30" class="sym-ink-ln"/><path d="M10 34V16M17 34V16M24 34V16M31 34V16" class="sym-mark-ln a-grow"/><path d="M4 16h33" class="sym-cap"/>',
};

export const sym = (tip) => (SYM[tip] ? `<svg class="sym" viewBox="0 0 40 40" aria-hidden="true">${SYM[tip]}</svg>` : '');

// Ilustrație mică pentru stări goale: o bandă a zilei goală (blank), cu semne obișnuite (strip) sau cu un inel întrerupt (ring).
export function emptyArt(kind = 'blank') {
  const ticks = kind === 'strip' ? '<path d="M28 36v-12M44 36v-16M60 36v-14M78 36v-18M94 36v-9" class="e-tick"/>' : '';
  const ring = kind === 'ring' ? '<circle cx="60" cy="28" r="20" class="e-ring"/>' : '';
  return `<svg class="empty-art" viewBox="0 0 120 64" aria-hidden="true"><rect x="6" y="6" width="108" height="52" class="e-frame"/><path d="M14 44h92" class="e-base"/>${ring}${ticks}</svg>`;
}

// Ilustrația din hero: o zi de avize ca o bandă de liniuțe. Aproape toate sunt obișnuite (tuș de topograf), câteva sunt
// semnalate (roșu) și încercuite ca cu creionul. Date inventate: forma urmează curba orară a zilelor demonstrative,
// nimic de aici nu vine din SUMAL (textul de lângă spune că e o ilustrație).
export function dayDust(label) {
  const W = 480, H = 50, TOP = 6, BOT = 30, BASE = 34;
  const weights = [1, 1, 1, 1, 2, 4, 14, 26, 34, 38, 38, 36, 34, 32, 30, 26, 20, 14, 10, 6, 4, 3, 2, 1];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const x = (m) => (m / 1440) * W;
  const f = (n) => n.toFixed(1);
  const ticks = [];
  weights.forEach((w, h) => {
    const c = w * 0.32, n = Math.floor(c) + (rnd() < c % 1 ? 1 : 0);
    for (let k = 0; k < n; k++) ticks.push(h * 60 + rnd() * 60);
  });
  ticks.sort((a, b) => a - b);
  const groups = [[511, 514, 517], [190, 194]]; // 08:31–08:37 și 03:10–03:14
  const night = [[0, 360], [1320, 1440]].map(([a, b]) => `<rect class="night" x="${f(x(a))}" y="${TOP - 4}" width="${f(x(b) - x(a))}" height="${BOT - TOP + 8}"/>`).join('');
  const base = `<line class="ax-base" x1="0" x2="${W}" y1="${BASE}" y2="${BASE}"/>${[0, 6, 12, 18, 24].map((hr) => `<text class="ax" x="${f(x(hr * 60))}" y="${H - 3}" text-anchor="${hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle'}">${String(hr).padStart(2, '0')}</text>`).join('')}`;
  const plain = ticks.map((m, k) => `<line class="tk" style="--i:${k}" x1="${f(x(m))}" x2="${f(x(m))}" y1="${TOP}" y2="${BOT}"/>`).join('');
  let i = 0;
  const marked = groups.map((g, gi) => {
    const lo = x(Math.min(...g)), hi = x(Math.max(...g));
    return g.map((m) => `<line class="tk tk-f" style="--i:${i++}" x1="${f(x(m))}" x2="${f(x(m))}" y1="${TOP - 2}" y2="${BOT + 2}"/>`).join('')
      + `<ellipse class="pencil" pathLength="1" style="--g:${gi}" cx="${f((lo + hi) / 2)}" cy="${(TOP + BOT) / 2}" rx="${f((hi - lo) / 2 + 7)}" ry="${(BOT - TOP) / 2 + 4}"/>`;
  }).join('');
  return `<svg class="dust" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${night}${base}${plain}${marked}</svg>`;
}
