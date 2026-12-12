import { COPY as C } from './copy.js';
import * as D from './detect.js';
import { makeDemoDay, DEMO_DAYS } from './demo.js';
import * as api from './api.js';
import * as V from './viz.js';
import * as Art from './art.js';
import { STAND_MAP } from './standmap.js';
import { playSplash } from './splash.js';
import { startTour } from './tour.js';
import { WORK_STATES, recordKey, workRecord, filterFlags, exportFlags } from './workflow.js';

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const ARROW_L = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (s, vars = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
const num = (n, d = 0) => Number(n || 0).toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });
const needsDe = (n) => n >= 20 && !(n % 100 >= 1 && n % 100 <= 19);
const plural = (n, forms) => (n === 1 ? forms[0] : needsDe(n) ? forms[2] : forms[1]);
const count = (n, key) => `${num(n)} ${plural(n, C.plural[key])}`;
const pickT = (n, one, many, de) => (n === 1 ? one : needsDe(n) ? de : many);
const dayFmt = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
const dayShort = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long' });
const asDate = (zi) => new Date(`${zi}T12:00:00`);
const dayLabel = (zi) => dayFmt.format(asDate(zi));
const daysText = (days) => (days.length === 1 ? dayShort.format(asDate(days[0])) + ' ' + days[0].slice(0, 4) : count(days.length, 'zi'));
const tod = (a) => ((a.min % 1440) + 1440) % 1440;
const timeOf = (a) => esc(a.ts && a.ts.length >= 16 ? a.ts.slice(11, 16) : V.hhmm(tod(a)));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

const decimals = (step) => (String(step).includes('.') ? String(step).split('.')[1].length : 0);
const cap = (t) => (t ? t.charAt(0).toLocaleUpperCase('ro-RO') + t.slice(1) : t);
const STATUS_RO = { confirmat_automat: 'Confirmat automat', confirmat_manual: 'Confirmat manual', in_tranzit: 'În tranzit', anulat: 'Anulat', editat: 'Editat', expirat: 'Expirat', respins: 'Respins' };
const statusLabel = (code) => cap(S.status[code] || (code ? String(code).replace(/_/g, ' ') : '—'));
const TYPE_COPY = { volum: 'volum', cod: 'codRepetat', vehicul: 'vehiculRapid', noapte: 'noapte' };
const typeKeys = () => Object.keys(D.TYPES).filter((k) => S.settings[`${k}On`] !== false || (S.result?.byType[k] || []).length);
const typeLabel = (k) => C.tipuri[TYPE_COPY[k]]?.short ?? D.TYPES[k]?.short ?? D.TYPES[k]?.label ?? k;
const mijlocLabel = (m) => C.mijloc[m] ?? m ?? C.mijloc.necunoscut;
// Semnul convențional al fiecărui tip de situație (desenat în js/art.js).
const SIGN_KEY = { volum: 'volum', cod: 'codRepetat', vehicul: 'vehiculRapid', noapte: 'noapte', operatori: 'operatori', volumRepetat: 'volumRepetat' };
const signOf = (k) => Art.sym(SIGN_KEY[k]);
// Titlul fiecărui ecran de lucru: un cartuș peste o fâșie de hartă, ca pe foile unui plan.
function pageHead(title, sub) {
  return `<header class="sheet-head"><div class="head-map" aria-hidden="true"><div class="neatline neatline-band"><span class="nx" style="left:22%">412</span><span class="nx" style="left:52%">413</span><span class="nx" style="left:82%">414</span></div></div>
    <div class="head-cartouche"><h1>${esc(title)}</h1><p class="head-sub">${esc(sub)}</p>${S.demo ? '<span class="badge badge-warn">Date demonstrative</span>' : ''}</div></header>`;
}
// Verification state of an aviz: each state has its own colour (row bar, card edge, label).
const stateOf = (a) => (WORK_STATES[workRecord(S.records, a, S.demo).status] ? workRecord(S.records, a, S.demo).status : 'todo');
const stateTag = (a) => { const st = stateOf(a); return `<span class="work-state ws-${st}">${WORK_STATES[st]}</span>`; };
const STATE_CLASSES = Object.keys(WORK_STATES).map((k) => `ws-row-${k}`);

// ---------- state ----------
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('avize-suspecte.' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('avize-suspecte.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
// Theme: the inline script in index.html picks it before first paint; here the switch keeps it.
function setTheme(t, animate) {
  const root = document.documentElement;
  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('theme-anim'); setTimeout(() => root.classList.remove('theme-anim'), 300); }
  root.dataset.theme = t;
  $('#theme-switch')?.setAttribute('aria-checked', String(t === 'dark'));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#1b231e' : '#eef1ea');
}
setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
const defaultSettings = () => Object.fromEntries(Object.entries(D.DEFAULTS).map(([k, v]) => [k, v.value]));

const S = {
  demo: store.get('demo', false),
  days: store.get('zile', []),
  available: [],
  avize: null, loadedKey: '', stats: null, result: null,
  byVehDay: new Map(), byOpDay: new Map(), flagByRand: new Map(),
  settings: { ...defaultSettings(), ...store.get('praguri', {}) },
  depth: store.get('fisa', 'simplu') === 'avansat' ? 'avansat' : 'simplu',
  filter: 'toate', mode: store.get('afisare', {}).mode || 'scor', view: store.get('afisare', {}).view || 'tabel', sort: { key: 'score', dir: -1 }, shown: 100, groupShown: {},
  selected: null, thrOpen: false, daysOpen: false, fresh: false, lastRoute: '',
  status: { ...STATUS_RO }, cmp: null,
  query: '', hour: null, workStatus: 'all', series: null,
  records: store.get('verificari', {}), thresholdUndo: null, thresholdEditing: false, thresholdMessage: '', listY: 0,
};
let seq = 0;
const hasAccess = () => S.demo || !!api.getKey();

function route() {
  const h = location.hash.slice(1) || '/';
  const [path] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  let id = null;
  try { id = parts[1] ? decodeURIComponent(parts[1]) : null; } catch { id = null; }
  return { name: parts[0] || 'intro', id };
}

// ---------- data ----------
async function loadAvailable() {
  if (S.available.length) return;
  if (S.demo) S.available = [...DEMO_DAYS];
  else {
    const m = await api.meta();
    S.available = [...(m.avize?.zile || [])].sort();
    api.nomenclatoare().then((n) => {
      for (const s of n.status || []) S.status[s.cod] = s.eticheta;
    }).catch(() => {});
  }
  S.days = S.days.filter((d) => S.available.includes(d));
  if (!S.days.length && S.available.length) S.days = [S.available[0]];
  store.set('zile', S.days);
}

// Parsed days are cached; the raw export JSON is not kept.
const parsedDays = new Map();
function getDay(zi) {
  const k = (S.demo ? 'demo|' : 'api|') + zi;
  if (!parsedDays.has(k)) {
    const p = (S.demo ? nextFrame().then(() => makeDemoDay(zi)) : api.exportDay(zi)).then(D.fromExport);
    p.catch(() => parsedDays.delete(k));
    parsedDays.set(k, p);
  }
  return parsedDays.get(k);
}

async function ensureData(token) {
  const days = [...S.days];
  const key = days.join(',') + (S.demo ? '|demo' : '');
  if (S.loadedKey === key && S.avize) return true;
  const n = days.length;
  let done = 0;
  showLoading(fill(C.states.loading.day, { zi: dayLabel(days[0]), i: 1, n }), 0);
  const parts = new Array(n);
  let next = 0;
  const worker = async () => {
    while (next < n && token === seq) {
      const i = next++;
      parts[i] = await getDay(days[i]);
      done++;
      if (token === seq) showLoading(fill(C.states.loading.day, { zi: dayLabel(days[Math.min(done, n - 1)]), i: Math.min(done + 1, n), n }), done / (n + 1));
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, n) }, worker));
  const avize = parts.flat();
  if (token !== seq) return false;
  showLoading(fill(pickT(avize.length, C.states.loading.analysing, C.states.loading.analysing, C.states.loading.analysingDe), { n: num(avize.length) }), n / (n + 1));
  await nextFrame();
  S.avize = avize;
  S.stats = D.computeStats(avize);
  S.byVehDay = new Map();
  S.byOpDay = new Map();
  for (const a of avize) {
    if (a.veh) push(S.byVehDay, `${a.veh}|${a.zi}`, a);
    if (a.op) push(S.byOpDay, `${a.op}|${a.zi}`, a);
  }
  S.loadedKey = key;
  analyze();
  return true;
}

function analyze() {
  S.result = D.detect(S.avize, S.settings, S.stats);
  S.flagByRand = new Map(S.result.flags.map((f) => [f.aviz.rand, f]));
  if (S.selected != null && !S.flagByRand.has(S.selected)) S.selected = null;
}
function push(map, k, v) { const l = map.get(k); l ? l.push(v) : map.set(k, [v]); }

const nightHours = () => S.result?.thresholds?.noapte?.hours ?? S.stats?.nightHours ?? [];

// ---------- shell ----------
function renderShell(r) {
  const items = [['intro', '#/', C.nav.introducere], ['ansamblu', '#/ansamblu', C.nav.ansamblu], ['semnalate', '#/semnalate', C.nav.semnalate], ['comparatie', '#/comparatie', C.nav.comparatie], ['metoda', '#/metoda', 'Cum funcționează']];
  const current = r.name === 'vehicul' || r.name === 'operator' ? 'semnalate' : r.name;
  $('#nav').innerHTML = items.map(([k, href, label]) => `<a href="${href}" ${k === current ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('');
  $('#nav').setAttribute('aria-label', C.nav.label);

  const tools = [];
  if (hasAccess() && r.name !== 'intro' && S.available.length) {
    const label = S.days.length === 1 ? dayLabel(S.days[0]) : pickT(S.days.length, C.days.selectedOne, fill(C.days.selected, { n: S.days.length }), fill(C.days.selectedDe, { n: S.days.length }));
    tools.push(`<div class="days"><span class="tool-label" id="days-lbl">${esc(C.days.label)}</span><button class="btn btn-ghost btn-small" id="days-btn" aria-labelledby="days-lbl days-btn" aria-expanded="${S.daysOpen}" ${S.daysOpen ? 'aria-controls="days-pop"' : ''}>${esc(label)} <span aria-hidden="true">▾</span></button>${S.daysOpen ? daysPopHTML() : ''}</div>`);
  }
  if (hasAccess() && r.name === 'semnalate') tools.push(`<button class="btn btn-ghost btn-small" id="tour-btn"><span class="lbl-long">${esc(C.ghid.button)}</span><span class="lbl-short">${esc(C.ghid.short)}</span></button>`);
  if (hasAccess() && r.name === 'semnalate') tools.push(`<button class="btn btn-line btn-small" id="thr-btn" aria-expanded="${S.thrOpen}" aria-controls="thr-drawer">${customThresholds() ? 'Praguri personalizate' : esc(C.thresholds.title)}</button>`);
  $('#tools').innerHTML = tools.join('');
  $('#toolbar').hidden = !tools.length;

  $('#demo-bar').innerHTML = S.demo ? `<div class="demo-bar" role="status"><span>${esc(C.demoBanner.text)}</span><button type="button" class="link-btn" id="demo-off">${esc(C.demoBanner.action)}</button></div>` : '';
  $('#footer').innerHTML = `<div class="footer-inner"><p>${esc(C.footer.team)}</p><p>${esc(C.footer.source)}</p><button type="button" class="link-btn" data-act="presentation">Vezi prezentarea animată</button>${api.getKey() ? `<button type="button" class="link-btn" id="forget-key">${esc(C.key.forget)}</button>` : ''}</div>`;
}

function daysPopHTML() {
  return `<div class="days-pop" id="days-pop" role="dialog" aria-label="${esc(C.days.label)}">
    <h2>${esc(C.days.hint)}</h2><p>${esc(C.days.note)}</p>
    <form id="days-form"><div class="days-grid">${S.available.map((d) => `<label><input type="checkbox" name="zi" value="${esc(d)}" ${S.days.includes(d) ? 'checked' : ''}>${esc(dayShort.format(asDate(d)))}</label>`).join('')}</div>
    <div class="days-foot"><span class="days-bulk"><button type="button" class="link-btn" id="days-all">${esc(C.days.selectAll)}</button><button type="button" class="link-btn" id="days-none">${esc(C.days.selectNone)}</button></span><button class="btn btn-small" type="submit">${esc(C.days.apply)}</button></div></form></div>`;
}

const main = () => $('#main');
// Width for a hand-drawn chart inside a panel: its natural size when it fits, so axis labels keep their size on any screen.
// cols = panels per row; extra = padding of anything between the panel and the chart.
function chartW(max, { cols = 1, extra = 0 } = {}) {
  const m = main();
  const pad = parseFloat(getComputedStyle(m).paddingLeft) || 0;
  const avail = (m.clientWidth - 2 * pad - 16 * (cols - 1)) / cols - 46 - extra; // 46 = panel padding and frame
  return Math.round(Math.max(280, Math.min(max, avail || max)));
}
const chartCols = () => (innerWidth > 900 ? 2 : 1);
// Decorative draw-ins (.anim.wait) start when their figure scrolls into view; without IntersectionObserver they just play.
const inView = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('go'); inView.unobserve(e.target); } }, { threshold: 0.3 }) : null;
function arm() { for (const el of main().querySelectorAll('.anim.wait:not(.go)')) (inView ? inView.observe(el) : el.classList.add('go')); }
function setMenu(open, { focus = false } = {}) {
  const head = $('#site-header'), b = $('#menu-toggle');
  if (!head || !b) return;
  head.classList.toggle('nav-open', open);
  b.setAttribute('aria-expanded', String(open));
  b.setAttribute('aria-label', open ? C.nav.menuClose : C.nav.menuOpen);
  if (open && focus) $('#nav a')?.focus();
  if (!open && focus) b.focus();
}
function showLoading(text, p) {
  const pct = Math.round((p || 0) * 100);
  let box = $('#loading');
  if (!box) {
    main().innerHTML = `<section class="state" id="loading" aria-busy="true"><div class="state-head"><span class="spinner" aria-hidden="true"></span><h2>${esc(C.states.loading.generic)}</h2></div><p role="status" id="loading-text"></p><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(C.states.loading.generic)}"><i></i></div><p class="hint">${esc(C.states.loading.slow)}</p></section>`;
    box = $('#loading');
  }
  $('#loading-text').textContent = text;
  box.querySelector('.progress').setAttribute('aria-valuenow', pct);
  box.querySelector('.progress i').style.width = pct + '%';
}
function showError(e) {
  const kind = e?.kind && C.states.errors[e.kind] ? e.kind : 'necunoscut';
  const t = C.states.errors[kind];
  main().innerHTML = `<section class="state error" role="alert"><h2>${esc(t.title)}</h2><p>${esc(t.body)}</p><div class="acts"><button class="btn" data-act="err-${kind}">${esc(t.button)}</button></div></section>`;
  if (!e?.kind) console.error(e);
}
function showEmpty(t, act, art = 'blank') {
  main().innerHTML = `<section class="state">${Art.emptyArt(art)}<h2>${esc(t.title)}</h2><p>${esc(t.body)}</p>${t.button ? `<div class="acts"><button class="btn" data-act="${act}">${esc(t.button)}</button></div>` : ''}</section>`;
}

// ---------- render ----------
async function render() {
  const token = ++seq;
  const r = route();
  if (document.documentElement.classList.contains('pane-open')) paneBackdrop(false); // a link inside the sheet leaves the page
  document.title = r.name === 'intro' ? C.meta.pageTitle : fill(C.meta.pageTitleTemplate, { pagina: r.name === 'metoda' ? 'Cum funcționează' : C.nav[r.name] || C.app.name });
  if (r.name !== 'semnalate') S.thrOpen = false;
  document.documentElement.classList.toggle('thr-on', S.thrOpen);
  main().classList.toggle('is-intro', r.name === 'intro');
  S.fresh = S.lastRoute !== r.name; S.lastRoute = r.name;
  setMenu(false);
  renderShell(r);
  if (r.name === 'intro') return renderIntro();
  if (r.name === 'metoda') return renderMethod();
  if (!hasAccess()) return renderKey();
  try {
    await loadAvailable();
    if (token !== seq) return;
    renderShell(r);
    if (!S.days.length) return showEmpty(C.states.empty.noDay, 'open-days');
    if (r.name === 'comparatie') return await renderCompare(token);
    if (!(await ensureData(token)) || token !== seq) return;
    if (!S.avize.length) return showEmpty({ ...C.states.empty.noAvize, title: fill(C.states.empty.noAvize.title, { zi: daysText(S.days) }) }, 'open-days', 'ring');
    if (r.name === 'ansamblu') return renderOverview();
    if (r.name === 'vehicul' || r.name === 'operator') { if (!r.id) { location.hash = '#/semnalate'; return; } return await renderEntity(r, token); }
    renderFlagged();
    // Prima vizită pe pagină: ghidul pornește singur, o singură dată.
    if (S.result && !store.get('ghid', false)) setTimeout(() => route().name === 'semnalate' && !$('#pane.open') && !S.thrOpen && openTour(), 600);
    return;
  } catch (e) {
    if (token !== seq) return;
    if (e?.kind === 'cheie') { api.clearKey(); S.available = []; return renderKey(C.states.errors.cheie.body); }
    showError(e);
  }
}

// ---------- intro ----------
// Foaia de început: harta ilustrativă, cartușul cu titlul și legenda, apoi secțiunile ca foi de hartă.
let introPlayed = false;
function renderIntro() {
  const I = C.intro, L = I.legenda, X = I.exemplu;
  // Illustration of the mechanism: one flagged row with its day axis (labelled as an example).
  const flaggedM = [126, 127, 128, 129, 130, 131, 132, 133, 134, 135];
  const ext = (href, label) => `<a class="text-link" href="${href}" target="_blank" rel="noopener noreferrer">${esc(label)} ${Art.EXTERNAL}</a>`;
  const paras = (list) => list.map((p) => `<p>${esc(p)}</p>`).join('');
  const P = I.sursa.paragraphs;
  const seen = introPlayed;
  introPlayed = true;
  main().innerHTML = `<article class="intro">
    <section class="hero${seen ? ' intro-seen' : ''}" aria-labelledby="hero-title">
      <div class="hero-map">
        <div class="neatline" aria-hidden="true"><span class="nx" style="left:20%">412</span><span class="nx opt" style="left:50%">413</span><span class="nx" style="left:80%">414</span><span class="ny opt" style="top:30%">5 018</span><span class="ny" style="top:70%">5 017</span></div>
        ${STAND_MAP}
      </div>
      <div class="hero-sheet">
        <div class="cartouche">
          <h1 id="hero-title">${esc(I.hero.headline)}</h1>
          <p class="lead">${esc(I.hero.subhead)}</p>
          ${Art.dayDust(I.hero.stripLabel)}<p class="dust-note">${esc(I.hero.stripNote)}</p>
          <div class="acts"><a class="btn btn-mark" href="#/semnalate">${esc(I.hero.ctaPrimary)} ${Art.ARROW}</a><a class="btn btn-line" href="#/ansamblu">${esc(I.hero.ctaSecondary)}</a></div>
          <p class="hero-facts">${esc(I.hero.facts)}</p>
        </div>
        <aside class="legend" aria-label="${esc(L.label)}">
          <h2 class="legend-title">${esc(L.title)}</h2>
          <ul class="legend-marks"><li><i class="mk mk-tick"></i>${esc(L.normal)}</li><li><i class="mk mk-flag"></i>${esc(L.flagged)}</li><li><i class="mk mk-night"></i>${esc(L.night)}</li><li><i class="mk mk-lupa"></i>${esc(L.lupa)}</li></ul>
        </aside>
      </div>
    </section>

    <section class="sheet-section" aria-labelledby="s-problema">
      <div class="container two-col">
        <div class="prose"><h2 id="s-problema">${esc(I.problema.title)}</h2>${paras(I.problema.paragraphs)}</div>
        <figure class="inset inset-example" aria-label="${esc(X.label)}">
          <span class="badge badge-warn">${esc(X.tag)}</span>
          <h3 class="inset-title">${esc(X.title)}</h3>
          <div class="demo-row"><span class="score l3">94</span><span class="code">AV-0000000</span><p>${esc(fill(C.motive.vehiculRapid, { n: 10, minute: 9 }))}</p></div>
          <div class="dayline anim wait"><div class="dayline-head"><b>${esc(C.flagged.detail.timeline)}</b><span>VEH-000000</span></div><div id="example-axis"></div>
            <div class="legend-row"><span><i class="lk-flag"></i>${esc(C.flagged.detail.timelineFlagged)}</span><span><i class="lk-tick"></i>${esc(C.flagged.detail.timelineNormal)}</span><span><i class="lk-night"></i>${esc(X.night)}</span><span><i class="lk-lupa"></i>${esc(L.lupa)}</span></div></div>
        </figure>
      </div>
    </section>

    <section class="sheet-section tinted" aria-labelledby="s-verificari">
      <div class="container">
        <header class="sec-head wide"><h2 id="s-verificari">${esc(I.verificari.title)}</h2><p class="sec-intro">${esc(I.verificari.intro)}</p></header>
        <ul class="key anim wait">${I.verificari.items.map((it) => `<li>${Art.sym(it.tip)}<h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ul>
        <p class="note">${I.verificari.pragHtml}</p>
      </div>
    </section>

    <section class="sheet-section" aria-labelledby="s-citire">
      <div class="container">
        <header class="sec-head wide"><h2 id="s-citire">${esc(I.citire.title)}</h2><p class="sec-intro">${esc(I.citire.intro)}</p></header>
        <ol class="itinerary anim wait">${I.citire.items.map((it, i) => `<li style="--k:${i}"><span class="stop">${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol>
      </div>
    </section>

    <section class="sheet-section tinted" aria-labelledby="s-sursa">
      <div class="container">
        <header class="sec-head wide"><h2 id="s-sursa">${esc(I.sursa.title)}</h2></header>
        <div class="insets">
          <article class="inset"><h3 class="inset-title">${esc(I.sursa.insetTitles[0])}</h3>${paras(P.slice(0, 2))}${ext(I.sursa.apiUrl.replace('/api/v1', '/api-docs'), I.sursa.apiLink)}</article>
          <article class="inset"><h3 class="inset-title">${esc(I.sursa.insetTitles[1])}</h3>${paras(P.slice(2))}${ext(I.sursa.glossaryUrl, I.sursa.glossaryLink)}</article>
        </div>
      </div>
    </section>

    <section class="sheet-section" aria-labelledby="s-limite">
      <div class="container">
        <header class="sec-head"><h2 id="s-limite">${esc(I.limite.title)}</h2></header>
        <p class="note">${esc(I.limite.text)}</p>
        <div class="close"><p class="close-line">${esc(I.final.title)}</p><a class="btn btn-mark" href="#/semnalate">${esc(I.final.cta)} ${Art.ARROW}</a></div>
      </div>
    </section>
  </article>`;
  const slot = $('#example-axis');
  if (slot) slot.innerHTML = V.dayAxis([450, 672, 1008], flaggedM, [22, 23, 0, 1, 2, 3, 4, 5], { from: 124, to: 137 }, 134, Math.max(260, Math.min(560, slot.clientWidth)));
  arm();
}

// ---------- method ----------
// The full explanation: data, normal values, checks, score, display. Numbers come from detect.js defaults.
function renderMethod() {
  const d = (k) => S.settings[k] ?? D.DEFAULTS[k].value;
  const R = S.result;
  const live = R ? ['volum', 'cod', 'vehicul', 'noapte'].flatMap((k) => (k === 'volum' ? Object.values(R.thresholds.volum || {}).map((t) => t.sursa) : [R.thresholds[k]?.sursa])).filter(Boolean) : [];
  const sec = (id, title, body) => `<section id="${id}"><h2>${title}</h2><div class="body">${body}</div></section>`;
  const check = (name, when, pts, why) => `<div class="check-card"><h3>${name}</h3><dl><dt>Ce înseamnă</dt><dd>${why}</dd><dt>Când semnalăm</dt><dd>${when}</dd><dt>Câte puncte</dt><dd>${pts}</dd></dl></div>`;
  main().innerHTML = `<article class="method">
    ${pageHead('Cum funcționează', 'Pas cu pas: de unde luăm avizele, ce considerăm obișnuit, ce verificăm, cum calculăm scorul și cum îl arătăm. Tot ce scrie aici rulează în browserul tău; nu avem server.')}
    <header class="method-head">
      <ol class="steps"><li><b>Descărcăm</b> avizele zilelor alese din API-ul ZebraHack.</li><li><b>Curățăm</b> fiecare rând: oră, vehicul, operator, volum.</li><li><b>Măsurăm</b> ce e obișnuit în acele zile.</li><li><b>Verificăm</b> fiecare aviz cu patru reguli.</li><li><b>Punem un scor</b> de la 0 la 100.</li><li><b>Arătăm</b> lista, cele mai grave sus, cu dovezile.</li></ol>
      <nav class="toc" aria-label="Cuprins"><a href="#/metoda" data-scroll="m-date">Datele</a><a href="#/metoda" data-scroll="m-curatare">Curățarea</a><a href="#/metoda" data-scroll="m-obisnuit">Ce e obișnuit</a><a href="#/metoda" data-scroll="m-verificari">Verificările</a><a href="#/metoda" data-scroll="m-scor">Scorul</a><a href="#/metoda" data-scroll="m-afisare">Afișarea</a><a href="#/metoda" data-scroll="m-limite">Limite</a></nav></header>

    ${sec('m-date', '1. De unde vin datele', `<p>Avizele vin din <strong>SUMAL</strong>, sistemul în care se emite un aviz pentru fiecare transport de lemn, prin API-ul de date ZebraHack 4.0. Vehiculele și operatorii sunt pseudonimizați (de exemplu <code>VEH-010595</code>, <code>OP-00380</code>).</p>
      <p>Fiecare cerere poartă cheia echipei în antetul <code>X-App-Key</code>. Cheia o introduci tu, rămâne în browser (localStorage) și pleacă doar către API.</p>
      <table class="mtable"><thead><tr><th>Cerere</th><th>Ce aduce</th><th>Unde o folosim</th></tr></thead><tbody>
        <tr><td data-label="Cerere"><code>/meta</code></td><td data-label="Ce aduce">Zilele pentru care există avize</td><td data-label="Unde o folosim">Alegerea zilelor</td></tr>
        <tr><td data-label="Cerere"><code>/nomenclatoare</code></td><td data-label="Ce aduce">Numele statusurilor (confirmat, anulat…)</td><td data-label="Unde o folosim">Etichete</td></tr>
        <tr><td data-label="Cerere"><code>/avize/export?zi=…</code></td><td data-label="Ce aduce">Toate avizele unei zile, cam 22.000 de rânduri, ca listă de coloane și rânduri</td><td data-label="Unde o folosim">Tot ce se calculează</td></tr>
        <tr><td data-label="Cerere"><code>/vehicule/{id}/avize</code></td><td data-label="Ce aduce">Toate avizele unui vehicul, pagină cu pagină</td><td data-label="Unde o folosim">Istoricul vehiculului</td></tr>
        <tr><td data-label="Cerere"><code>/operatori/{id}/avize</code></td><td data-label="Ce aduce">Toate avizele unui operator</td><td data-label="Unde o folosim">Istoricul operatorului</td></tr>
      </tbody></table>
      <p>Descărcăm cel mult trei zile în paralel. Dacă API-ul răspunde că am trimis prea multe cereri (codul 429), așteptăm cât ne cere în antetul <code>Retry-After</code> și încercăm din nou. O zi descărcată rămâne în memorie până închizi pagina, așa că nu o mai cerem a doua oară.</p>`)}

    ${sec('m-curatare', '2. Cum curățăm fiecare rând', `<p>Din fiecare rând păstrăm doar ce ne trebuie:</p>
      <ul class="mlist"><li><b>Codul avizului</b> (<code>aviz_id</code>) și numărul rândului (<code>rand</code>), care e unic chiar dacă un cod se repetă.</li>
      <li><b>Ora emiterii</b> (<code>data_emitere</code>), în ora locală, fără fus orar. O transformăm în minute, ca să putem măsura distanța dintre două avize.</li>
      <li><b>Vehiculul</b>, care lipsește la căruțe, tren, navă și utilaje: acolo nu putem face verificarea de vehicul.</li>
      <li><b>Operatorul</b>, <b>proveniența</b> (de unde pleacă lemnul), <b>mijlocul de transport</b>, <b>statusul</b> și <b>volumul</b> în m³.</li></ul>
      <p>Coloanele se recunosc după nume, chiar dacă API-ul le schimbă ordinea. Datele originale ale zilei nu se păstrează după curățare, ca să nu ocupe memoria de două ori.</p>`)}

    ${sec('m-obisnuit', '3. Ce considerăm obișnuit', `<p>Nu folosim praguri fixe, scrise de mână. Le calculăm din avizele zilelor alese, așa că un aviz e comparat cu ce se întâmplă de obicei în aceleași zile:</p>
      <ul class="mlist"><li><b>Volumul obișnuit</b> pentru fiecare mijloc de transport: cât încarcă de obicei un camion, o căruță, un tren. Folosim quartilele (Q1, Q3) și percentilele volumelor.</li>
      <li><b>Pauza obișnuită</b> dintre două avize ale aceluiași vehicul (mediana). De obicei trec ore, pentru că un transport durează.</li>
      <li><b>Orele de noapte</b>: orele din jurul lui 03:00 în care se emit mai puțin de un sfert din media pe oră. Dacă rezultatul nu are sens (mai puțin de 3 ore sau mai mult de 12), folosim 22:00–05:59.</li></ul>
      ${live.length ? `<div class="live"><h3>Pe zilele încărcate acum (${esc(daysText(S.days))})</h3><ul>${live.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : `<p class="hint">Deschide lista avizelor semnalate și revino aici ca să vezi pragurile calculate pentru zilele tale.</p>`}`)}

    ${sec('m-verificari', '4. Cele patru verificări', `<p>Fiecare verificare dă puncte unui aviz. Valorile de mai jos sunt cele de pornire; toate se pot muta din butonul <b>Pragurile</b>, iar lista se recalculează pe loc.</p>
      <div class="check-grid">
      ${check('Volum peste capacitate', `Volumul trece de prag. Pragul, pentru fiecare mijloc de transport, e cel mai mare dintre: volumul sub care sunt ${num(d('capQuantile') * 100, 1)}% dintre avizele obișnuite și Q3 + ${num(d('capIqrK'), 1)} × IQR. Volumele extreme (peste Q3 + 3 × IQR) nu intră în procent. Sub 8 avize pentru un mijloc nu punem prag.`, '45 la prag, plus 35 pentru fiecare dată în plus peste prag, cel mult 90. Un aviz de două ori peste prag primește 80.', 'Declari mai mult lemn decât încape în mijlocul de transport.')}
      ${check('Cod de aviz repetat', 'Același cod de aviz apare pe cel puțin două rânduri, chiar și în zile diferite.', '55 pentru două rânduri, plus 10 pentru fiecare rând în plus, plus 10 dacă sunt vehicule diferite, plus 5 dacă sunt zile diferite, cel mult 90.', 'Un aviz se emite o singură dată. Un cod folosit de mai multe ori poate acoperi mai multe transporturi.')}
      ${check('Același vehicul în câteva minute', `Cel puțin ${d('vehMin')} avize ale aceluiași vehicul, fiecare la cel mult ${d('vehWindow')} de minute de precedentul${d('vehPairGap') > 0 ? `, sau două avize la cel mult ${d('vehPairGap')} minute` : ''}.`, '45, plus 7 pentru fiecare aviz peste două, plus 10 dacă sunt în medie la cel mult 3 minute unul de altul, cel mult 90. Două avize apropiate primesc 35.', 'Un transport durează ore. Un camion nu poate încărca, livra și reveni de mai multe ori în câteva minute.')}
      ${check('Serie de avize noaptea', `Cel puțin ${d('nightMin')} avize de noapte ale aceluiași operator sau din aceeași proveniență, fiecare la cel mult ${d('nightGap')} de minute de precedentul.`, '35 pentru trei avize, plus 7 pentru fiecare aviz în plus, plus 10 dacă sunt în medie la cel mult 5 minute, plus 10 dacă toată seria e între 00:00 și 05:00. Cel mult 85 în miezul nopții, 60 în rest.', 'Noaptea se transportă rar lemn. Mai multe avize la rând, noaptea, ies din tipar.')}
      </div>
      <p><b>Plus 5 puncte</b> la codul repetat, vehicul și noapte, dacă în grup e un aviz anulat, respins sau expirat.</p>
      <p>Mai avem două verificări, oprite implicit pentru că dau mai multe semnale false: <b>același vehicul la mai mulți operatori</b> în scurt timp (40, plus 10 pentru fiecare operator peste trei, cel mult 75) și <b>același volum exact</b> repetat pe un vehicul în aceeași zi (30, plus 5 pentru fiecare repetare peste patru, cel mult 60).</p>`)}

    ${sec('m-scor', '5. Cum se calculează scorul', `<p>Un aviz poate fi prins de mai multe verificări. Scorul lui pornește de la <b>cea mai puternică verificare</b> și adaugă <b>jumătate</b> din fiecare altă verificare, cel mult 100. Așa, un aviz prins de două reguli urcă, dar nu se dublează.</p>
      <div class="formula">scor = cea mai mare verificare + ½ × fiecare altă verificare, cel mult 100</div>
      <p><b>Exemplu.</b> Un aviz e prins de două verificări: „același vehicul în câteva minute”, cu 59 de puncte (4 avize la câte 5 minute: 45 + 7 × 2), și „serie de noapte”, cu 42 de puncte. Scorul lui e 59 + 42 / 2 = 80, adică „De verificat primul”.</p>
      <table class="mtable"><thead><tr><th>Scor</th><th>Nivel</th><th>Cum arată</th></tr></thead><tbody>
        <tr><td data-label="Scor">70–100</td><td data-label="Nivel">De verificat primul</td><td data-label="Cum arată"><span class="score l3">82</span> roșu plin</td></tr>
        <tr><td data-label="Scor">45–69</td><td data-label="Nivel">Merită verificat</td><td data-label="Cum arată"><span class="score l2">58</span> roșu deschis</td></tr>
        <tr><td data-label="Scor">0–44</td><td data-label="Nivel">De urmărit</td><td data-label="Cum arată"><span class="score l1">35</span> roz</td></tr></tbody></table>
      <p>Culoarea nu e niciodată singurul semn: cifra scorului și motivul scris stau mereu lângă ea. Panoul fiecărui aviz arată din ce se compune scorul, verificare cu verificare.</p>`)}

    ${sec('m-afisare', '6. Cum îl arătăm', `<ul class="mlist">
      <li><b>Avize semnalate.</b> Lista e ordonată după scor; la scor egal, cel emis mai devreme e primul. Poți grupa avizele pe tipuri, pe vehicule sau pe ore și le poți vedea ca tabel sau ca carduri.</li>
      <li><b>Banda zilei</b>, pe fiecare rând: toată ziua vehiculului, de la 00 la 24. Liniile roșii sunt avizele semnalate, cele închise sunt celelalte, iar zona gri e noaptea.</li>
      <li><b>Panoul de detalii.</b> Axa zilei încadrează seria suspectă, iar rândul „Mărit” o întinde pe minute, cu ora fiecărui aviz. Dedesubt: dovezile, compoziția scorului și câmpurile avizului.</li>
      <li><b>Ansamblu.</b> Câte avize, cât lemn, la ce oră și cu ce mijloace de transport, plus semnalările pe oră, pe scara lor.</li>
      <li><b>Comparație.</b> Fiecare zi e verificată separat, cu aceleași reguli, ca să vezi unde apar diferențele.</li>
      <li><b>Istoric.</b> Toate avizele unui vehicul sau operator, zi cu zi, cu cele semnalate marcate.</li></ul>`)}

    ${sec('m-limite', '7. Ce nu face aplicația', `<p class="note">Un aviz semnalat merită verificat; nu e o dovadă de fraudă. Pragurile se calculează din zilele alese, deci cu mai multe zile sunt mai stabile. Aplicația nu trimite datele nicăieri altundeva decât în browserul tău.</p>
      <p><a class="btn btn-dark" href="#/semnalate">Vezi avizele de verificat</a></p>`)}
  </article>`;
}

// ---------- key ----------
function renderKey(error = '') {
  main().innerHTML = `<section class="state key-screen"><h1>${esc(C.key.title)}</h1><p>${esc(C.key.why)} ${esc(C.key.privacy)}</p>
    <form id="key-form" class="key-form" novalidate><label for="key-in">${esc(C.key.label)}</label>
    <span class="field"><input id="key-in" name="cheie" type="password" autocomplete="off" spellcheck="false" placeholder="${esc(C.key.placeholder)}" ${error ? 'aria-invalid="true" aria-describedby="key-err"' : ''}></span>
    <p class="field-error" id="key-err" role="alert" ${error ? '' : 'hidden'}>${esc(error)}</p>
    <div class="row"><button class="btn" type="submit">${esc(C.key.submit)}</button><button class="link-btn" type="button" data-act="demo-on">${esc(C.key.demoLink)}</button></div>
    <p class="hint">${esc(C.key.demoNote)}</p></form></section>`;
  if (error) $('#key-in').focus();
}

// ---------- flagged list ----------
function visibleFlags() {
  const R = S.result;
  let list = filterFlags(S.filter === 'toate' ? R.flags : (R.byType[S.filter] || []), S, S.records, S.demo);
  const { key, dir } = S.sort;
  if (key !== 'score') {
    const val = { aviz: (f) => f.aviz.id, veh: (f) => f.aviz.veh || '', op: (f) => f.aviz.op || '', time: (f) => f.aviz.min, vol: (f) => f.aviz.vol }[key];
    list = [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * dir);
  } else if (dir === 1) list = [...list].reverse();
  return list;
}

// ---- grouping (S.mode) and display (S.view) ----
// Modes: scor (no groups), tipuri, vehicule, ore. Views: tabel, carduri.
const MODES = [['scor', 'După scor'], ['tipuri', 'Pe tipuri'], ['vehicule', 'Pe vehicule'], ['ore', 'Pe ore']];
const VIEWS = [['tabel', 'Tabel'], ['carduri', 'Carduri']];

function groupsFor() {
  const R = S.result;
  if (S.mode === 'tipuri') {
    const keys = S.filter === 'toate' ? typeKeys() : [S.filter];
    return keys.map((k) => ({ key: k, title: C.tipuri[TYPE_COPY[k]]?.long || typeLabel(k), list: filterFlags(R.byType[k] || [], S, S.records, S.demo), perGroup: true })).filter((g) => g.list.length);
  }
  const base = visibleFlags();
  if (S.mode === 'vehicule') {
    const m = new Map();
    for (const f of base) push(m, f.aviz.veh ? `v|${f.aviz.veh}` : f.aviz.op ? `o|${f.aviz.op}` : 'x|', f);
    return [...m].map(([k, list]) => {
      const [kind, id] = k.split('|');
      return {
        key: k, list,
        title: kind === 'v' ? `Vehiculul ${id}` : kind === 'o' ? `Operatorul ${id} (aviz fără vehicul)` : 'Fără vehicul și fără operator',
        link: kind === 'v' ? `#/vehicul/${encodeURIComponent(id)}` : kind === 'o' ? `#/operator/${encodeURIComponent(id)}` : null,
      };
    }).sort((x, y) => y.list[0].score - x.list[0].score || y.list.length - x.list.length);
  }
  if (S.mode === 'ore') {
    const m = new Map();
    for (const f of base) push(m, f.aviz.ora ?? -1, f);
    return [...m].sort((x, y) => x[0] - y[0]).map(([h, list]) => ({ key: `h${h}`, list, title: h < 0 ? 'Fără oră' : `Între ${V.hhmm(h * 60)} și ${V.hhmm(h * 60 + 59)}` }));
  }
  return null;
}

// What is on screen: groups (or one unnamed group) with their visible slice, plus whether "show more" applies.
function shownGroups() {
  const groups = groupsFor();
  if (!groups) {
    const list = visibleFlags();
    return { groups: list.length ? [{ key: 'all', list, shown: list.slice(0, S.shown) }] : [], more: list.length > S.shown, flat: true };
  }
  let budget = S.shown, more = false;
  for (const g of groups) {
    if (g.perGroup) { g.shown = g.list.slice(0, S.groupShown[g.key] || 20); continue; }
    g.shown = g.list.slice(0, Math.max(0, budget));
    budget -= g.shown.length;
    if (g.shown.length < g.list.length) more = true;
  }
  return { groups: groups.filter((g) => g.shown.length), more, flat: false };
}

// Rands in the order they are shown, for the current mode and filter.
function displayRands() {
  return shownGroups().groups.flatMap((g) => g.shown.map((f) => f.aviz.rand));
}

const whyText = (f) => {
  const top = f.findings.find((x) => x.type === f.primary) || f.findings[0];
  return `${esc(top?.title)}${f.findings.length > 1 ? ` <span class="hint">· ${esc(f.findings.length === 2 ? C.motive.multipleOne : fill(C.motive.multiple, { n: f.findings.length - 1 }))}</span>` : ''}`;
};

function stripFor(f) {
  const a = f.aviz;
  if (!a.veh) return `<span class="hint">fără vehicul</span>`;
  const day = S.byVehDay.get(`${a.veh}|${a.zi}`) || [a];
  const normal = [], flagged = [];
  for (const x of day) (S.flagByRand.has(x.rand) ? flagged : normal).push(tod(x));
  return V.strip(normal, flagged, nightHours());
}

function rowHTML(f, n = 0) {
  const a = f.aviz;
  const sel = S.selected === a.rand;
  return `<tr data-rand="${a.rand}" style="--n:${n}" class="ws-row-${stateOf(a)}${sel ? ' is-sel' : ''}">
    <td class="c-score"><span class="score l${f.level}">${f.score}<span class="sr-only"> din 100</span></span></td>
    <td class="c-code code"><button type="button" class="row-btn" data-pick="${a.rand}" ${sel ? 'aria-current="true"' : ''}>${esc(a.id)}</button>${stateTag(a)}</td>
    <td class="why">${whyText(f)}</td>
    <td class="c-strip">${stripFor(f)}</td>
    <td>${esc(a.veh || '—')}</td>
    <td class="col-op">${esc(a.op || '—')}</td>
    <td class="c-time n">${S.days.length > 1 ? `<span class="hint">${esc(dayShort.format(asDate(a.zi)))}</span> ` : ''}${timeOf(a)}</td>
    <td class="n">${num(a.vol, 1)}</td>
    <td class="col-mij">${esc(mijlocLabel(a.mijloc))}</td></tr>`;
}

function headHTML() {
  const col = { ...C.flagged.columns, scor: 'Prioritate' };
  const th = (key, label, cls = '') => {
    if (!key || S.mode !== 'scor') return `<th class="${cls}">${esc(label)}</th>`;
    const on = S.sort.key === key;
    const aria = on ? `aria-sort="${S.sort.dir === -1 ? 'descending' : 'ascending'}"` : '';
    return `<th class="${cls}" ${aria}><button type="button" data-sort="${key}">${esc(label)}${on ? `<svg class="arrow" width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="${S.sort.dir === -1 ? 'M1 3h8L5 8z' : 'M1 7h8L5 2z'}" fill="currentColor"/></svg>` : ''}</button></th>`;
  };
  return `<thead><tr>${th('score', col.scor, 'c-score')}${th('aviz', col.aviz)}${th('', col.motiv)}${th('', col.ziuaVehiculului)}${th('veh', col.vehicul)}${th('op', col.operator, 'col-op')}${th('time', col.ora, 'n')}${th('vol', col.volum, 'n')}${th('', col.mijloc, 'col-mij')}</tr></thead>`;
}

function cardHTML(f) {
  const a = f.aviz, sel = S.selected === a.rand;
  return `<article class="fcard ws-row-${stateOf(a)}${sel ? ' is-sel' : ''}" data-rand="${a.rand}">
    <div class="fcard-top"><span class="score l${f.level}">${f.score}<span class="sr-only"> din 100</span></span><button type="button" class="row-btn code" data-pick="${a.rand}" ${sel ? 'aria-current="true"' : ''}>${esc(a.id)}</button><span class="fcard-time">${S.days.length > 1 ? `${esc(dayShort.format(asDate(a.zi)))} ` : ''}${timeOf(a)}</span></div>
    <p class="why">${whyText(f)}</p>${stateTag(a)}
    <div class="fcard-strip">${stripFor(f)}</div>
    <dl class="fcard-meta"><div><dt>${esc(C.flagged.columns.vehicul)}</dt><dd>${esc(a.veh || '—')}</dd></div><div><dt>${esc(C.flagged.columns.operator)}</dt><dd>${esc(a.op || '—')}</dd></div><div><dt>Volum</dt><dd>${num(a.vol, 1)} m³</dd></div><div><dt>${esc(C.flagged.columns.mijloc)}</dt><dd>${esc(mijlocLabel(a.mijloc))}</dd></div></dl></article>`;
}

function groupHead(g) {
  return `<span class="group-head">${signOf(g.key)}<strong>${esc(g.title)}</strong><span>${count(g.list.length, 'aviz')}</span>${g.link ? `<a class="group-link" href="${g.link}">Vezi istoricul</a>` : ''}</span>`;
}
const groupMore = (g) => (g.perGroup && g.list.length > g.shown.length ? `<button class="btn btn-line btn-small" data-more-group="${g.key}">${esc(fill(C.flagged.showMore, { n: Math.min(50, g.list.length - g.shown.length) }))}</button>` : '');

function bodyHTML() {
  const filtered = S.query || S.hour != null || S.filter !== 'toate' || S.workStatus !== 'all' || S.series;
  const E = filtered ? { title: 'Niciun aviz nu corespunde filtrelor', body: 'Modifică termenul căutat sau elimină filtrele pentru zilele selectate.', button: 'Șterge filtrele' } : { title: 'Niciun aviz semnalat cu pragurile actuale', body: 'Poți ajusta pragurile sau alege alte zile. Absența semnalărilor nu confirmă lipsa neregulilor.', button: 'Alege alte zile' };
  const emptyAct = filtered ? 'clear-filters' : 'open-days';
  const { groups, flat } = shownGroups();
  if (S.view === 'carduri' || matchMedia('(max-width: 720px)').matches) {
    if (!groups.length) return `<div class="empty-cards"><strong>${esc(E.title)}</strong><p>${esc(E.body)}</p><button class="btn btn-line btn-small" data-act="${emptyAct}">${esc(E.button)}</button></div>`;
    return groups.map((g) => `${flat ? '' : `<h3 class="card-group">${groupHead(g)}</h3>`}<div class="card-grid">${g.shown.map(cardHTML).join('')}</div>${groupMore(g)}`).join('');
  }
  if (!groups.length) return `<tr class="empty-row"><td colspan="9">${Art.emptyArt(filtered ? 'ring' : 'strip')}<strong>${esc(E.title)}</strong><br>${esc(E.body)}<br><button class="btn btn-line btn-small" data-act="${emptyAct}">${esc(E.button)}</button></td></tr>`;
  return groups.map((g) => {
    const more = groupMore(g);
    return `${flat ? '' : `<tr class="group-row"><td colspan="9">${groupHead(g)}</td></tr>`}${g.shown.map(rowHTML).join('')}${more ? `<tr class="group-row"><td colspan="9">${more}</td></tr>` : ''}`;
  }).join('');
}

function thrHTML() {
  const R = S.result;
  const item = ([k, d]) => {
    const v = S.settings[k];
    if (typeof d.value === 'boolean') {
      return `<div class="thr-item"><label class="check"><input type="checkbox" id="thr-${k}" data-thr="${k}" ${v ? 'checked' : ''}> ${esc(d.label)}</label>${d.help ? `<p>${esc(d.help)}</p>` : ''}</div>`;
    }
    return `<div class="thr-item"><label for="thr-${k}">${esc(d.label)} <output id="out-${k}">${esc(num(v, decimals(d.step)))}</output></label>
      <input type="range" id="thr-${k}" data-thr="${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${v}"><input class="thr-number" type="number" aria-label="${esc(d.label)} — valoare exactă" data-thr="${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${v}">${d.help ? `<p>${esc(d.help)}</p>` : ''}</div>`;
  };
  const groups = new Map();
  for (const e of Object.entries(D.DEFAULTS)) push(groups, e[1].detector || 'altele', e);
  const items = [...groups].map(([det, list]) => `<fieldset class="thr-group"><legend>${esc(D.TYPES[det]?.label || typeLabel(det))}</legend>${list.map(item).join('')}</fieldset>`).join('');
  const vol = R.thresholds?.volum || {};
  const derived = Object.entries(vol).map(([m, t]) => `<li>${esc(t.sursa || `${mijlocLabel(m)}: ${num(t.prag ?? t.value, 1)} m³`)}</li>`).join('');
  return `<section class="thr" id="thr" aria-label="${esc(C.thresholds.title)}"><div class="thr-head"><h2>${esc(C.thresholds.title)}</h2><p>${esc(C.thresholds.intro)}</p><button class="btn btn-line btn-small" data-act="reset-thr">${esc(C.thresholds.reset)}</button></div>
    <p class="hint thr-origin">${esc(C.thresholds.origin)}</p><div id="threshold-feedback" role="status">${thresholdFeedback()}</div><div class="thr-grid">${items}</div>
    <ul class="hint" id="thr-derived">${derived}</ul></section>`;
}

function customThresholds() { return Object.entries(defaultSettings()).some(([k,v]) => S.settings[k] !== v); }
function thresholdFeedback() { return `<p class="hint">${esc(S.thresholdMessage || 'Modifică un prag pentru a vedea efectul asupra listei.')}</p><button class="btn btn-line btn-small" data-act="undo-thr" ${S.thresholdUndo ? '' : 'disabled'}>Anulează ultima modificare</button>`; }
// One sheet, read top to bottom: what to find, which kind, then the result and how to see it.
function filterBarHTML(chips) {
  const X = '<svg class="x" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2L2 8"/></svg>';
  const active = [['query', S.query && 'Căutare: ' + S.query], ['hour', S.hour != null && 'Ora ' + V.hhmm(S.hour * 60)], ['filter', S.filter !== 'toate' && typeLabel(S.filter)], ['work', S.workStatus !== 'all' && WORK_STATES[S.workStatus]], ['series', S.series && 'Avize din aceeași serie']].filter(([, t]) => t);
  const opt = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${esc(t)}</option>`;
  const shown = visibleFlags().length;
  const more = active.filter(([k]) => k !== 'query').length;
  return `<section class="search-panel${S.filtersOpen ? ' is-open' : ''}" id="filter-sheet" aria-label="Caută și filtrează avize">
    <div class="search-controls">
      <label class="search-field" for="notice-search"><span class="sr-only">Caută în zilele selectate</span><svg class="search-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.6 12.6 17 17"/></svg><input type="search" id="notice-search" value="${esc(S.query)}" placeholder="Caută cod aviz, vehicul sau operator" autocomplete="off"></label>
      <label class="combo" for="hour-filter"><span class="combo-l">Ora</span><select id="hour-filter">${opt('', 'Toate orele', S.hour == null)}${Array.from({ length: 24 }, (_, h) => opt(h, V.hhmm(h * 60), S.hour === h)).join('')}</select></label>
      <label class="combo" for="work-filter"><span class="combo-l">Stare</span><select id="work-filter">${opt('all', 'Toate stările', S.workStatus === 'all')}${Object.entries(WORK_STATES).map(([v, t]) => opt(v, t, S.workStatus === v)).join('')}</select></label>
    </div>
    <div class="filter-row"><div class="bar" role="group" aria-label="${esc(C.flagged.filterLabel)}">${chips}</div></div>
    ${active.length ? `<div class="filter-row filter-active" role="group" aria-label="Filtre active"><div class="filter-summary">${active.map(([k, t]) => `<button type="button" class="active-filter" data-clear="${k}" aria-label="Elimină filtrul ${esc(t)}">${esc(t)}${X}</button>`).join('')}${active.length > 1 ? '<button class="link-btn" data-act="clear-filters">Șterge toate</button>' : ''}</div></div>` : ''}
    <div class="filter-foot">
      <span role="status" id="result-count"><b>${count(shown, 'aviz')}</b> în rezultate</span>
      <button type="button" class="btn btn-line btn-small filters-toggle" data-act="toggle-filters" aria-expanded="${!!S.filtersOpen}" aria-controls="filter-sheet">Filtre${more ? ` · ${more}` : ''}<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>
      <div class="viewbar">
        <div class="seg-wrap"><span class="seg-label" id="lbl-mode">Grupează</span><div class="seg seg-mode" role="group" aria-labelledby="lbl-mode">${MODES.map(([k, l]) => `<button type="button" data-mode="${k}" aria-pressed="${S.mode === k}">${esc(l)}</button>`).join('')}</div></div>
        <div class="seg-wrap seg-view"><span class="seg-label" id="lbl-view">Afișare</span><div class="seg" role="group" aria-labelledby="lbl-view">${VIEWS.map(([k, l]) => `<button type="button" data-view="${k}" aria-pressed="${S.view === k}">${esc(l)}</button>`).join('')}</div></div>
        <button class="btn btn-line btn-small export-btn" data-act="export" ${shown ? '' : 'disabled'} title="Descarcă avizele din rezultate ca fișier CSV">Exportă CSV</button>
      </div>
    </div>
  </section>`;
}
function renderFlagged() {
  if (document.documentElement.classList.contains('pane-open')) paneBackdrop(false); // the sheet is rebuilt closed
  const R = S.result;
  const n = R.flags.length;
  const header = n === 1 ? C.flagged.headerOne : fill(pickT(n, C.flagged.headerOne, C.flagged.header, C.flagged.headerDe), { n: num(n) });
  const chips = [['toate', C.flagged.filterAll, n], ...typeKeys().map((k) => [k, typeLabel(k), (R.byType[k] || []).length])]
    .map(([k, label, c]) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${S.filter === k}">${k === 'toate' ? '' : signOf(k)}${esc(label)}<b>${num(c)}</b></button>`).join('');
  const useCards = S.view === 'carduri' || matchMedia('(max-width: 720px)').matches;
  const shownR = displayRands();
  if (!shownR.includes(S.selected)) S.selected = shownR[0] ?? null;
  main().classList.toggle('rows-in', S.fresh); S.fresh = false; // the rows rise in only when the screen is entered, not on every filter click
  main().innerHTML = `${pageHead(header, fill(C.flagged.subline, { total: num(S.avize.length), zile: daysText(S.days) }))}
    ${filterBarHTML(chips)}
    <div class="work"><div id="list-area" class="${useCards ? 'cards-wrap' : 'table-wrap panel'}">${useCards ? `<div class="cards" id="rows">${bodyHTML()}</div>` : `<table class="list" aria-label="${esc(C.flagged.title)}">${headHTML()}<tbody id="rows">${bodyHTML()}</tbody></table>`}
      <div class="more" ${shownGroups().more ? '' : 'hidden'}><button class="btn btn-line btn-small" data-act="more">${esc(fill(C.flagged.showMore, { n: 50 }))}</button></div></div>
      <button type="button" class="pane-scrim" data-act="close-pane" tabindex="-1" aria-hidden="true"></button>
      <button type="button" class="sheet-arrow prev" data-step="-1" aria-label="Avizul anterior">${ARROW_L}</button>
      <button type="button" class="sheet-arrow next" data-step="1" aria-label="Avizul următor">${Art.ARROW}</button>
      <aside class="pane panel" id="pane" aria-label="${esc(C.flagged.detail.evidence)}">${paneHTML()}</aside>
      ${S.thrOpen ? `<aside class="thr-drawer panel${S.thrEnter ? ' enter' : ''}" id="thr-drawer" aria-labelledby="thr-title"><div class="thr-bar"><h2 id="thr-title">${esc(C.thresholds.title)}</h2><button type="button" class="btn btn-line btn-small thr-close" data-act="close-thr">Închide</button></div>${thrHTML()}</aside>` : ''}</div>
    <p class="sr-only" id="announce" aria-live="polite"></p>
    <p class="hint foot-note">${esc(C.flagged.note)} Stările și notițele se păstrează doar în acest browser.</p>`;
}

function zoomFor(f, dayList) {
  const groups = new Set(f.findings.map((x) => x.groupId).filter(Boolean));
  const mates = dayList.filter((x) => S.flagByRand.get(x.rand)?.findings.some((y) => groups.has(y.groupId))).map(tod);
  return zoomOver(mates);
}
// Minute zoom over a cluster of times, if they fit inside four hours.
function zoomOver(mins) {
  if (mins.length < 2) return null;
  const lo = Math.min(...mins), hi = Math.max(...mins), span = hi - lo;
  if (span > 240) return null;
  const pad = Math.max(2, span * 0.15);
  return { from: Math.max(0, lo - pad), to: Math.min(1440, hi + pad) };
}

// Width of the day axis inside the detail pane (pane padding and frames taken off), so its labels keep their size.
function paneAxisW() {
  const w = $('#pane')?.clientWidth || (innerWidth <= 1180 ? Math.min(640, innerWidth) : 420);
  return Math.round(Math.max(260, Math.min(720, w - 76)));
}

function paneHTML() {
  const f = S.flagByRand.get(S.selected);
  const P = C.flagged.detail;
  if (!f) return `<p class="hint">${esc(P.empty)}</p>`;
  const a = f.aviz;
  const wr = workRecord(S.records, a, S.demo);
  const order = [...new Set(displayRands())], pos = order.indexOf(a.rand);
  const groupIds = f.findings.map(x => x.groupId).filter(Boolean);
  const top = f.findings.find((x) => x.type === f.primary) || f.findings[0];
  const ownerKey = a.veh ? `${a.veh}|${a.zi}` : a.op ? `${a.op}|${a.zi}` : null;
  const dayList = (a.veh ? S.byVehDay.get(ownerKey) : S.byOpDay.get(ownerKey)) || [a];
  const normal = [], flagged = [];
  for (const x of dayList) (S.flagByRand.has(x.rand) ? flagged : normal).push(tod(x));
  const zoom = zoomFor(f, dayList);
  const owner = a.veh ? `${C.flagged.columns.vehicul} ${a.veh}` : `${C.flagged.columns.operator} ${a.op || '—'}`;
  const fields = P.fields;
  const adv = S.depth === 'avansat';
  const others = f.findings.filter((x) => x !== top);
  const opList = (a.op && S.byOpDay.get(`${a.op}|${a.zi}`)) || [];
  const rankInDay = [...dayList].sort((x, y) => x.min - y.min).indexOf(a) + 1;
  const dl = (rows) => `<dl class="ev">${rows.filter(Boolean).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const nav = `<div class="pane-nav"><button class="btn btn-line btn-small pane-back" data-act="close-pane" aria-label="Închide fișa avizului">Închide</button><button class="btn btn-line btn-small step-btn" data-step="-1" aria-label="Avizul anterior" ${pos <= 0 ? 'disabled' : ''}>${ARROW_L}<span>Anterior</span></button><span>${pos < 0 ? 'În afara filtrului' : `${pos + 1} / ${order.length}`}</span><button class="btn btn-line btn-small step-btn" data-step="1" aria-label="Avizul următor" ${pos < 0 || pos >= order.length - 1 ? 'disabled' : ''}><span>Următor</span>${Art.ARROW}</button></div>`;
  const depth = `<div class="seg pane-depth" role="group" aria-label="Cât de detaliată e fișa">${[['simplu', 'Simplu'], ['avansat', 'Avansat']].map(([k, l]) => `<button type="button" data-depth="${k}" aria-pressed="${S.depth === k}">${l}</button>`).join('')}</div>`;
  const head = `<div class="pane-top"><span class="score l${f.level}">${f.score}</span><span><b>${esc(a.id)}</b> · ${esc(P.scoreLabel.toLowerCase())} ${f.score} din 100</span>${depth}</div>
    <h2>${esc(top?.title)}</h2>`;
  const disclaimer = '<p class="hint">Scorul ordonează avizele după semnalele detectate; nu reprezintă o probabilitate și nu confirmă o neregulă.</p>';
  const actions = `<div class="acts case-actions">${a.veh ? `<a class="btn btn-small" href="#/vehicul/${encodeURIComponent(a.veh)}">Istoricul vehiculului</a>` : ''}${a.op ? `<a class="btn btn-line btn-small" href="#/operator/${encodeURIComponent(a.op)}">Istoricul operatorului</a>` : ''}${groupIds.length ? '<button class="btn btn-line btn-small" data-act="show-series">Vezi avizele din serie</button>' : ''}</div>`;
  const work = `<section class="case-work" data-status="${wr.status}"><label for="case-status">Stare verificare<select id="case-status">${Object.entries(WORK_STATES).map(([v,t])=>`<option value="${v}" ${wr.status === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label for="case-note">Notițe de verificare<textarea id="case-note" rows="2" maxlength="5000" placeholder="Ce ai observat și ce trebuie verificat…">${esc(wr.note || '')}</textarea></label><p class="hint" id="save-state" role="status"></p></section>`;

  // Simplu: doar ce trebuie ca să decizi dacă verifici avizul — de ce e semnalat, cine, când, cât, și starea.
  if (!adv) return `${nav}${head}
    <p class="pane-why">${esc(top?.text)}</p>
    <dl class="pane-facts"><div><dt>${esc(fields.ora)}</dt><dd>${timeOf(a)}</dd></div><div><dt>${esc(fields.vehicul)}</dt><dd>${esc(a.veh || '—')}</dd></div><div><dt>${esc(fields.operator)}</dt><dd>${esc(a.op || '—')}</dd></div><div><dt>${esc(fields.volum)}</dt><dd>${num(a.vol, 2)} m³</dd></div></dl>
    ${others.length ? `<p class="pane-also"><span>Alte semnale</span>${others.map((x) => `<span class="pane-sig">${signOf(x.type)}${esc(typeLabel(x.type))}</span>`).join('')}</p>` : ''}
    ${work}${actions}
    <button type="button" class="link-btn pane-more" data-depth="avansat">Toate dovezile și datele avizului ${Art.ARROW}</button>
    ${disclaimer}`;

  // Avansat: tot ce știm despre aviz — dovezile fiecărei verificări, ziua vehiculului, calculul scorului, toate câmpurile și contextul zilei.
  return `${nav}${head}${disclaimer}${actions}${work}
    <div class="dayline anim"><div class="dayline-head"><b>${esc(a.veh ? P.timeline : 'Ziua operatorului')}</b><span>${esc(owner)} · ${esc(dayShort.format(asDate(a.zi)))}</span></div>
      ${interactiveDayAxis(dayList, a, zoom)}
      <div class="legend-row"><span><i class="lk-flag"></i>${esc(P.timelineFlagged)} (${flagged.length})</span><span><i class="lk-tick"></i>${esc(P.timelineNormal)} (${normal.length})</span><span><i class="lk-night"></i>noapte</span>${zoom ? `<span><i class="lk-lupa"></i>lupă: ${V.hhmm(zoom.from)}–${V.hhmm(zoom.to)}</span>` : ''}</div></div>
    <section><h3>${esc(P.evidence)}</h3>${f.findings.map((x) => `<div class="finding"><div class="finding-head">${signOf(x.type)}<p><strong>${esc(x.title)}.</strong> ${esc(x.text)}</p></div>${x.evidence?.length ? `<dl class="ev">${x.evidence.map((e) => `<dt>${esc(e.label)}</dt><dd>${esc(e.value)}</dd>`).join('')}</dl>` : ''}</div>`).join('')}</section>
    <section><h3>Cum s-a calculat prioritatea</h3><div class="parts">${f.findings.map((x, i) => { const v = i === 0 ? x.points : x.points / 2; return `<div class="part"><span>${esc(typeLabel(x.type))}</span><span class="track"><i style="width:${Math.min(100, v)}%"></i></span><b>+${num(v, Number.isInteger(v) ? 0 : 1)}</b></div>`; }).join('')}</div><p class="hint parts-note">${esc(f.scoreText)}</p></section>
    <section><h3>Toate datele avizului</h3>${dl([
      ['Cod aviz', esc(a.id || '—')], a.prefix != null && ['Prefix cod', esc(a.prefix)],
      [fields.zi, esc(dayLabel(a.zi))], [fields.ora, esc(a.ts?.slice(11) || timeOf(a))], a.ts && ['Data emiterii (brut)', esc(a.ts)],
      [fields.vehicul, esc(a.veh || '—')], [fields.operator, `${esc(a.op || '—')}${a.tipOp ? ` (${esc(a.tipOp)})` : ''}`],
      [fields.provenienta, `${esc(a.prov || '—')}${a.tipProv ? ` · ${esc(a.tipProv)}` : ''}`], [fields.mijloc, esc(mijlocLabel(a.mijloc))],
      a.categorie != null && ['Categorie', esc(a.categorie)], [fields.volum, `${num(a.vol, 2)} m³`], [fields.status, esc(statusLabel(a.status))],
      ['Rând în export', esc(a.rand)],
    ])}</section>
    <section><h3>Contextul zilei</h3>${dl([
      [a.veh ? 'Avizele vehiculului în ziua asta' : 'Avizele operatorului în ziua asta', `${dayList.length} (${flagged.length} semnalate)`],
      rankInDay > 0 && ['Al câtelea aviz al zilei', `${rankInDay} din ${dayList.length}`],
      a.veh && a.op && ['Avizele operatorului în ziua asta', `${opList.length} (${opList.filter((x) => S.flagByRand.has(x.rand)).length} semnalate)`],
      ['Verificări care l-au prins', `${f.findings.length}: ${esc(f.findings.map((x) => typeLabel(x.type)).join(', '))}`],
      pos >= 0 && ['Locul în lista filtrată', `${pos + 1} din ${order.length}`],
    ])}</section>
    <p class="hint kbd-hint"><kbd>J</kbd> / <kbd>K</kbd> ${esc(P.keyboardHint.replace(/^J \/ K:\s*/, ''))}</p>`;
}
function interactiveDayAxis(dayList, selected, zoom) {
  // The graph links to time buckets; the exact notices below remain independently selectable,
  // including notices issued at the same second.
  const marked = dayList.filter(x => S.flagByRand.has(x.rand));
  const axis = V.dayAxis(dayList.filter(x => !S.flagByRand.has(x.rand)).map(tod), marked.map(tod), nightHours(), zoom, tod(selected), paneAxisW(), 'Cronologia avizelor', true);
  const relevant = zoom ? marked.filter(x => tod(x) >= zoom.from && tod(x) <= zoom.to) : marked;
  return axis + `<p class="hint">Atinge un punct pentru avizele de la acea oră. Selectează un aviz semnalat:</p><div class="timeline-notices">${relevant.map(x=>`<button class="timeline-pick" data-pick="${x.rand}" aria-pressed="${x.rand === selected.rand}"><b>${timeOf(x)}</b> ${esc(x.id)}</button>`).join('')}</div><div id="time-inspect" aria-live="polite"></div>`;
}
function select(rand, { open = false, scroll = false, focus = false } = {}) {
  S.selected = rand;
  for (const tr of document.querySelectorAll('#rows [data-rand]')) {
    const on = Number(tr.dataset.rand) === rand;
    tr.classList.toggle('is-sel', on);
    const b = tr.querySelector('.row-btn');
    on ? b?.setAttribute('aria-current', 'true') : b?.removeAttribute('aria-current');
  }
  const pane = $('#pane');
  if (!pane) return;
  pane.innerHTML = paneHTML();
  pane.scrollTop = 0;
  const order = [...new Set(displayRands())], pos = order.indexOf(rand);
  for (const b of document.querySelectorAll('.sheet-arrow')) b.disabled = b.dataset.step < 0 ? pos <= 0 : pos < 0 || pos >= order.length - 1;
  if (document.activeElement?.disabled || document.activeElement === document.body) pane.querySelector('.pane-back')?.focus({ preventScroll: true });
  const f = S.flagByRand.get(rand);
  if (f && $('#announce')) $('#announce').textContent = `${f.aviz.id}, scor ${f.score}: ${(f.findings.find((x) => x.type === f.primary) || f.findings[0])?.title || ''}`;
  if (open) {
    const was = pane.classList.contains('open');
    pane.classList.add('open');
    if (!was) { paneBackdrop(true); pane.querySelector('.pane-back')?.focus(); }
  }
  const row = document.querySelector(`#rows [data-rand="${rand}"]`);
  if (scroll) row?.scrollIntoView({ block: 'nearest' });
  if (focus) row?.querySelector('.row-btn')?.focus();
}
// While the sheet is open everything behind it is inert, so Tab stays inside it and the page does not scroll.
function paneBackdrop(on) {
  document.documentElement.classList.toggle('pane-open', on);
  for (const el of document.querySelectorAll('#site-header, #toolbar, #demo-bar, #footer, main > :not(.work), #list-area, #thr-drawer')) el.toggleAttribute('inert', on);
  if (on) $('#pane')?.setAttribute('role', 'dialog'), $('#pane')?.setAttribute('aria-modal', 'true');
  else $('#pane')?.removeAttribute('aria-modal');
}
// Thresholds slide in from the right, under the header; the list stays live beside them.
function toggleThr(open) {
  if (route().name !== 'semnalate' || !S.result || S.thrLeaving) return;
  const drawer = $('#thr-drawer');
  // Closing: let the drawer slide out first (the list widens at the same time), then rebuild without it.
  if (!open && drawer && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    S.thrLeaving = true;
    drawer.classList.remove('enter');
    drawer.classList.add('leaving');
    document.documentElement.classList.remove('thr-on');
    S.thrOpen = false;
    setTimeout(() => { S.thrLeaving = false; if (route().name === 'semnalate' && !S.thrOpen) drawThr(false); }, 220);
    return;
  }
  drawThr(open);
}
function drawThr(open) {
  S.thrOpen = open; S.thrEnter = open;
  renderShell(route());
  const y = scrollY;
  renderFlagged();
  S.thrEnter = false;
  scrollTo(0, y);
  document.documentElement.classList.toggle('thr-on', open);
  (open ? $('#thr-drawer .thr-close') : $('#thr-btn'))?.focus({ preventScroll: true });
}
function openTour() {
  store.set('ghid', true);
  startTour(C.ghid.steps);
}
function stepNotice(d) {
  const order = [...new Set(displayRands())], next = order[order.indexOf(S.selected) + d];
  if (next != null) { select(next, { open: true }); document.querySelector(`#rows [data-rand="${next}"]`)?.scrollIntoView({ block: 'nearest' }); }
}
function closePane() {
  const pane = $('#pane');
  if (!pane?.classList.contains('open')) return;
  pane.classList.remove('open');
  paneBackdrop(false);
  document.querySelector(`#rows [data-rand="${S.selected}"] .row-btn`)?.focus();
}

function setThreshold(k, v) {
  if (!S.thresholdUndo || !S.thresholdEditing) { S.thresholdUndo = { ...S.settings }; S.thresholdEditing = true; }
  S.settings[k] = v;
  store.set('praguri', S.settings);
  const out = $(`#out-${k}`);
  document.querySelectorAll(`[data-thr="${k}"]`).forEach(el => { if (el !== document.activeElement) { if (el.type === 'checkbox') el.checked = v; else el.value = v; } });
  if (out) out.textContent = num(v, decimals(D.DEFAULTS[k].step ?? 1));
}
// Recompute on release (change), keeping the open panel node so focus and scroll stay put.
function applyThresholds() {
  if (!S.avize || route().name !== 'semnalate') return;
  const y = scrollY, panel = $('#thr'), drawerScroll = $('#thr-drawer')?.scrollTop ?? 0, active = document.activeElement;
  const previous = S.result.flags.length;
  analyze();
  S.thresholdEditing = false;
  S.thresholdMessage = `Acum: ${num(S.result.flags.length)} avize semnalate · anterior: ${num(previous)}.`;
  renderShell(route());
  renderFlagged();
  const fresh = $('#thr');
  if (panel && fresh) {
    panel.querySelector('#thr-derived').innerHTML = fresh.querySelector('#thr-derived').innerHTML;
    panel.querySelector('#threshold-feedback').innerHTML = thresholdFeedback();
    fresh.replaceWith(panel);
  }
  if ($('#thr-drawer')) $('#thr-drawer').scrollTop = drawerScroll;
  scrollTo(0, y);
  if (active && panel?.contains(active)) active.focus({ preventScroll: true });
}

// ---------- overview ----------
function renderOverview() {
  const A = S.avize, O = C.overview;
  const vol = A.reduce((s, a) => s + (a.vol || 0), 0);
  const veh = new Set(A.map((a) => a.veh).filter(Boolean)).size;
  const ops = new Set(A.map((a) => a.op).filter(Boolean)).size;
  const hours = new Array(24).fill(0), fh = new Array(24).fill(0);
  const byM = new Map(), byS = new Map(), byD = new Map();
  for (const a of A) {
    hours[a.ora]++;
    if (S.flagByRand.has(a.rand)) fh[a.ora]++;
    const m = byM.get(a.mijloc) || { n: 0, v: 0 }; m.n++; m.v += a.vol || 0; byM.set(a.mijloc, m);
    byS.set(a.status, (byS.get(a.status) || 0) + 1);
    const d = byD.get(a.zi) || { n: 0, v: 0 }; d.n++; d.v += a.vol || 0; byD.set(a.zi, d);
  }
  const f = S.result.flags.length;
  const mRows = [...byM].sort((x, y) => y[1].v - x[1].v).map(([m, x]) => ({ label: esc(cap(mijlocLabel(m))), value: x.v, text: `${num(x.v)} m³ · ${num(x.n)}` }));
  const sRows = [...byS].sort((x, y) => y[1] - x[1]).map(([s, n]) => ({ label: esc(statusLabel(s)), value: n, text: num(n) }));
  const dRows = [...byD].sort().map(([d, x]) => ({ label: esc(dayShort.format(asDate(d))), value: x.v, text: `${num(x.v)} m³` }));
  const tRows = typeKeys().map((k) => ({ label: `<span class="lbl-sign">${signOf(k)}<a href="#/semnalate" data-filter-link="${k}">${esc(typeLabel(k))}</a></span>`, value: (S.result.byType[k] || []).length, text: num((S.result.byType[k] || []).length) }));
  main().innerHTML = `${pageHead(O.title, O.intro)}
    <p class="lead-stat">În ${esc(daysText(S.days))} s-au emis <strong>${count(A.length, 'aviz')}</strong> pentru <strong>${num(vol)} m³</strong> de lemn, cu ${count(veh, 'vehicul')} și ${count(ops, 'operator')}. <strong>${num(f)}</strong> dintre ele merită verificate.</p>
    <div class="charts">
      <section class="chart anim wait panel wide"><h2>${esc(O.perHour.title)}</h2><p>${esc(O.perHour.hint)} Dedesubt, în roșu și pe scara lor: avizele semnalate pe oră.</p>${V.hourBars(hours, fh, nightHours(), chartW(1280), true)}<p class="hint hour-pick">Alege o oră pentru a vedea avizele semnalate. <label>Ora <select id="hour-jump"><option value="">Alege ora</option>${hours.map((_,h)=>`<option value="${h}">${V.hhmm(h*60)} · ${fh[h]} semnalate</option>`).join('')}</select></label></p></section>
      <section class="chart anim wait panel"><h2>${esc(O.byMijloc.title)}</h2><p>${esc(O.byMijloc.hint)}</p>${V.hbars(mRows)}</section>
      <section class="chart anim wait panel"><h2>Avize semnalate pe tipuri</h2><p>Un aviz poate intra în mai multe tipuri.</p>${V.hbars(tRows, { flag: true })}<a class="btn btn-small" href="#/semnalate">${esc(O.cta)}</a></section>
      ${dRows.length > 1 ? `<section class="chart anim wait panel"><h2>${esc(O.volume.title)}</h2><p>${esc(O.volume.hint)}</p>${V.hbars(dRows)}</section>` : ''}
      <section class="chart anim wait panel ${dRows.length > 1 ? '' : 'wide'}"><h2>${esc(O.byStatus.title)}</h2><p>${esc(O.byStatus.hint)}</p>${V.hbars(sRows)}</section>
    </div>`;
  arm();
}

// ---------- compare ----------
async function dayResult(zi) {
  const avize = await getDay(zi);
  const res = D.detect(avize, S.settings, D.computeStats(avize));
  const hours = new Array(24).fill(0);
  const fh = new Array(24).fill(0);
  for (const a of avize) hours[a.ora]++;
  for (const f of res.flags) fh[f.aviz.ora]++;
  return { zi, avize, res, hours, fh, vol: avize.reduce((s, a) => s + (a.vol || 0), 0) };
}

async function renderCompare(token) {
  const L = C.compare.labels;
  if (!S.cmp) S.cmp = { a: S.available[0], b: S.available[Math.min(1, S.available.length - 1)], data: null };
  const opts = (sel) => S.available.map((d) => `<option value="${esc(d)}" ${d === sel ? 'selected' : ''}>${esc(dayLabel(d))}</option>`).join('');
  const head = `${pageHead(C.compare.title, C.compare.explanation)}
    <form class="cmp-pick" id="cmp-form"><label>${esc(C.compare.dayA)}<span class="field"><select name="a">${opts(S.cmp.a)}</select></span></label><label>${esc(C.compare.dayB)}<span class="field"><select name="b">${opts(S.cmp.b)}</select></span></label><button class="btn" type="submit">${esc(C.compare.button)}</button></form>`;
  if (S.cmp.a === S.cmp.b) { main().innerHTML = head + `<p class="field-error" role="alert">${esc(C.compare.sameDay)}</p>`; return; }
  const key = `${S.cmp.a}|${S.cmp.b}|${S.demo}|${JSON.stringify(S.settings)}`;
  if (S.cmp.key !== key) {
    main().innerHTML = head + `<section class="state" aria-busy="true"><p role="status">${esc(C.states.loading.generic)}</p><div class="progress"><i style="width:40%"></i></div></section>`;
    const [a, b] = await Promise.all([dayResult(S.cmp.a), dayResult(S.cmp.b)]);
    if (token !== seq) return;
    S.cmp.data = { a, b };
    S.cmp.key = key;
  }
  const { a, b } = S.cmp.data;
  const rate = (x) => (x.res.flags.length / Math.max(1, x.avize.length)) * 1000;
  const row = (label, va, vb, d = 0, flag = true) => {
    const diff = vb - va;
    return `<tr><td>${esc(label)}</td><td>${num(va, d)}</td><td>${num(vb, d)}</td><td class="${flag && diff > 0 ? 'delta-up' : ''}">${diff > 0 ? '+' : ''}${num(diff, d)}</td></tr>`;
  };
  main().innerHTML = head + `<div class="charts">
    <section class="chart panel"><h2>${esc(C.entity.summary)}</h2><table class="cmp"><thead><tr><th></th><th>${esc(dayShort.format(asDate(a.zi)))}</th><th>${esc(dayShort.format(asDate(b.zi)))}</th><th><span class="lbl-long">${esc(L.diferenta)}</span><abbr class="lbl-short" title="${esc(L.diferenta)}">${esc(L.diferentaShort)}</abbr></th></tr></thead><tbody>
      ${row(L.avize, a.avize.length, b.avize.length, 0, false)}${row(L.volum, a.vol, b.vol, 0, false)}${row(L.semnalate, a.res.flags.length, b.res.flags.length)}${row(L.rata, rate(a), rate(b), 1)}
      ${typeKeys().map((k) => row(typeLabel(k), (a.res.byType[k] || []).length, (b.res.byType[k] || []).length)).join('')}</tbody></table></section>
    <section class="chart anim wait panel"><h2>Avize semnalate pe ore</h2><p class="hint">Unde apar diferențele dintre zile: câte avize semnalate pe fiecare oră.</p><div class="legend-row"><span><svg width="28" height="12" aria-hidden="true"><path d="M0 6H28" class="ln-a"/><rect x="10.5" y="2.5" width="7" height="7" class="mk-a"/></svg>${esc(dayShort.format(asDate(a.zi)))}</span><span><svg width="28" height="12" aria-hidden="true"><path d="M0 6H28" class="ln-b"/><circle cx="14" cy="6" r="3.6" class="mk-b"/></svg>${esc(dayShort.format(asDate(b.zi)))}</span></div>${V.hourLines(a.fh, b.fh, a.res.thresholds?.noapte?.hours ?? nightHours(), chartW(640, { cols: chartCols() }))}</section></div>`;
  arm();
}

// ---------- entity history ----------
async function renderEntity(r, token) {
  const isVeh = r.name === 'vehicul';
  const id = r.id;
  const E = C.entity;
  showLoading(C.states.loading.history, 0.3);
  let list;
  if (S.demo) list = S.avize.filter((a) => (isVeh ? a.veh : a.op) === id);
  else list = D.fromObjects(await (isVeh ? api.vehicleAvize(id) : api.operatorAvize(id)));
  if (token !== seq) return;
  if (!list.length) return showEmpty({ ...C.states.empty.noHistory }, 'back-list', 'ring');
  list.sort((x, y) => x.min - y.min);
  const own = D.detect(list, S.settings, S.stats || D.computeStats(list));
  const ownMap = new Map(own.flags.map((f) => [f.aviz.rand, f]));
  const flagOf = (a) => S.flagByRand.get(a.rand) || ownMap.get(a.rand);
  const isFlag = (a) => S.flagByRand.has(a.rand) || ownMap.has(a.rand);
  const days = new Map();
  for (const a of list) push(days, a.zi, a);
  const flaggedN = list.filter(isFlag).length;
  const vol = list.reduce((s, a) => s + (a.vol || 0), 0);
  const others = new Set(list.map((a) => (isVeh ? a.op : a.veh)).filter(Boolean)).size;
  const blocks = [...days].map(([zi, l]) => {
    const fl = l.filter(isFlag);
    const zoom = zoomOver(fl.map(tod));
    const axis = V.dayAxis(l.filter((a) => !isFlag(a)).map(tod), fl.map(tod), nightHours(), zoom, null, chartW(1200, { extra: 34 }), isVeh ? 'Ziua vehiculului' : 'Ziua operatorului');
    const rows = l.map((a) => {
      const f = flagOf(a);
      const t = f && (f.findings.find((x) => x.type === f.primary) || f.findings[0]);
      return `<tr class="${f ? 'is-flag' : ''}"><td>${f ? `<span class="score l${f.level}">${f.score}</span>` : ''}</td><td class="code">${esc(a.id)}</td><td class="n">${timeOf(a)}</td><td>${esc((isVeh ? a.op : a.veh) || '—')}</td><td>${esc(a.prov || '—')}</td><td class="n">${num(a.vol, 1)}</td><td class="why">${esc(t?.title || '')}</td></tr>`;
    }).join('');
    return `<details class="dayblock" ${fl.length ? 'open' : ''}><summary><strong>${esc(dayLabel(zi))}</strong> <span>${count(l.length, 'aviz')}${fl.length ? ` · ${num(fl.length)} semnalate` : ''}</span></summary>
      <div class="dayline anim wait">${axis}<div class="legend-row"><span><i class="lk-flag"></i>${esc(C.flagged.detail.timelineFlagged)} (${fl.length})</span><span><i class="lk-tick"></i>${esc(C.flagged.detail.timelineNormal)} (${l.length - fl.length})</span><span><i class="lk-night"></i>noapte</span>${zoom ? `<span><i class="lk-lupa"></i>lupă: ${V.hhmm(zoom.from)}–${V.hhmm(zoom.to)}</span>` : ''}</div></div>
      <div class="table-wrap"><table class="list static"><thead><tr><th>${esc(C.flagged.columns.scor)}</th><th>${esc(C.flagged.columns.aviz)}</th><th class="n">${esc(C.flagged.columns.ora)}</th><th>${esc(isVeh ? C.flagged.columns.operator : C.flagged.columns.vehicul)}</th><th>${esc(C.flagged.detail.fields.provenienta)}</th><th class="n">${esc(C.flagged.columns.volum)}</th><th>${esc(C.flagged.columns.motiv)}</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
  }).join('');
  const F = E.fields;
  main().innerHTML = `${pageHead(fill(isVeh ? E.vehicleTitle : E.operatorTitle, { id }), E.note)}
    <dl class="entity-sum"><div><dt>${esc(F.avize)}</dt><dd>${num(list.length)}</dd></div><div><dt>${esc(F.semnalate)}</dt><dd>${num(flaggedN)}</dd></div><div><dt>${esc(F.zile)}</dt><dd>${num(days.size)}</dd></div><div><dt>${esc(F.volum)}</dt><dd>${num(vol, 1)}</dd></div><div><dt>${esc(isVeh ? F.operatori : F.vehicule)}</dt><dd>${num(others)}</dd></div></dl>
    <section class="chart panel"><h2>${esc(E.timeline)}</h2>${blocks}</section>
    <a class="btn btn-line back" href="#/semnalate">← ${esc(E.back)}</a>`;
  arm();
}

// ---------- events ----------
document.addEventListener('click', async (e) => {
  if (e.target.closest('#menu-toggle')) { setMenu(!$('#site-header').classList.contains('nav-open'), { focus: true }); return; }
  if ($('#site-header').classList.contains('nav-open') && (e.target.closest('#nav a') || !e.target.closest('#site-header'))) setMenu(false);
  if (S.daysOpen && !e.target.closest('.days')) { S.daysOpen = false; renderShell(route()); }
  const t = e.target.closest('button, a, [data-hour], [data-minute], #rows [data-rand]');
  if (!t) return;
  if (t.closest('#nav')) setMenu(false);
  if (t.matches('a[href^="#/vehicul/"], a[href^="#/operator/"]') && route().name === 'semnalate') S.listY = scrollY;
  if (t.hasAttribute('data-hour')) { e.preventDefault(); S.hour = Number(t.dataset.hour); S.query = ''; S.series = null; S.filter = 'toate'; S.workStatus = 'all'; S.selected = null; S.shown = 100; location.hash = '#/semnalate'; return; }
  if (t.hasAttribute('data-minute')) { inspectTime(Number(t.dataset.minute)); return; }
  if (t.dataset.step) { stepNotice(Number(t.dataset.step)); return; }
  if (t.dataset.scroll) { e.preventDefault(); document.getElementById(t.dataset.scroll)?.scrollIntoView({ block: 'start' }); return; }
  if (t.id === 'days-btn') { S.daysOpen = !S.daysOpen; renderShell(route()); if (S.daysOpen) $('#days-pop input')?.focus(); return; }
  if (t.id === 'days-all' || t.id === 'days-none') { for (const i of document.querySelectorAll('#days-form input')) i.checked = t.id === 'days-all'; return; }
  if (t.id === 'theme-switch') { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('tema', next); setTheme(next, true); return; }
  if (t.id === 'thr-btn') { toggleThr(!S.thrOpen); return; }
  if (t.id === 'tour-btn') { if (S.thrOpen) toggleThr(false); openTour(); return; }
  if (t.id === 'demo-off') { S.demo = false; store.set('demo', false); resetData(); location.hash = '#/semnalate'; render(); return; }
  if (t.id === 'forget-key') { if (!confirm(C.key.forget + '?')) return; api.clearKey(); resetData(); render(); return; }
  if (t.dataset.pick) { select(Number(t.dataset.pick), { open: true }); return; }
  if (t.matches('#rows [data-rand]')) { select(Number(t.dataset.rand), { open: true }); return; }
  if (t.dataset.clear) { const k = t.dataset.clear; if (k === 'query') S.query = ''; if (k === 'hour') S.hour = null; if (k === 'filter') S.filter = 'toate'; if (k === 'work') S.workStatus = 'all'; if (k === 'series') S.series = null; S.shown = 100; renderFlagged(); ($('.active-filter') || $('#notice-search'))?.focus(); return; }
  if (t.dataset.filter) { S.filter = t.dataset.filter; S.shown = 100; S.selected = null; renderFlagged(); return; }
  if (t.dataset.filterLink) { S.filter = t.dataset.filterLink; S.selected = null; return; }
  if (t.dataset.mode) { S.mode = t.dataset.mode; if (S.mode !== 'scor') S.sort = { key: 'score', dir: -1 }; S.shown = 100; store.set('afisare', { mode: S.mode, view: S.view }); renderFlagged(); $(`[data-mode="${S.mode}"]`)?.focus(); return; }
  if (t.dataset.depth) { S.depth = t.dataset.depth; store.set('fisa', S.depth); const pane = $('#pane'); pane.innerHTML = paneHTML(); pane.scrollTop = 0; pane.querySelector(`.pane-depth [data-depth="${S.depth}"]`)?.focus({ preventScroll: true }); return; }
  if (t.dataset.view) { S.view = t.dataset.view; store.set('afisare', { mode: S.mode, view: S.view }); renderFlagged(); $(`[data-view="${S.view}"]`)?.focus(); return; }
  if (t.dataset.sort) {
    const k = t.dataset.sort;
    S.sort = S.sort.key === k ? { key: k, dir: -S.sort.dir } : { key: k, dir: k === 'score' || k === 'vol' ? -1 : 1 };
    renderFlagged(); return;
  }
  if (t.dataset.moreGroup) { const k = t.dataset.moreGroup; S.groupShown[k] = (S.groupShown[k] || 20) + 50; const y = scrollY; renderFlagged(); scrollTo(0, y); return; }
  const act = t.dataset.act;
  if (!act) return;
  if (act === 'presentation') { playSplash(true); return; }
  if (act === 'close-thr') { toggleThr(false); return; }
  if (act === 'toggle-filters') { S.filtersOpen = !S.filtersOpen; $('#filter-sheet').classList.toggle('is-open', S.filtersOpen); t.setAttribute('aria-expanded', String(S.filtersOpen)); return; }
  if (act === 'clear-filters') { S.query = ''; S.hour = null; S.series = null; S.filter = 'toate'; S.workStatus = 'all'; S.shown = 100; renderFlagged(); $('#notice-search')?.focus(); return; }
  if (act === 'show-series') { const f = S.flagByRand.get(S.selected); S.series = f.findings.map(x=>x.groupId).filter(Boolean); S.query = ''; S.hour = null; S.filter = 'toate'; S.workStatus = 'all'; S.shown = 100; closePane(); renderFlagged(); return; }
  if (act === 'undo-thr') { if (!S.thresholdUndo) return; S.settings = S.thresholdUndo; S.thresholdUndo = null; S.thresholdEditing = false; store.set('praguri', S.settings); analyze(); S.thresholdMessage = 'Ultima modificare a fost anulată.'; renderShell(route()); renderFlagged(); return; }
  if (act === 'export') { const blob = new Blob([exportFlags(visibleFlags(), S.records, S.demo)], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = csvName(S.days, S.demo); a.click(); setTimeout(()=>URL.revokeObjectURL(url), 1000); return; }
  if (act === 'more') { S.shown += 50; $('#rows').innerHTML = bodyHTML(); $('.more').hidden = !shownGroups().more; $('#pane').innerHTML = paneHTML(); return; }
  if (act === 'close-pane') { closePane(); return; }
  if (act === 'reset-thr') { S.thresholdUndo = { ...S.settings }; S.thresholdEditing = false; S.thresholdMessage = 'Pragurile implicite au fost restabilite.'; S.settings = defaultSettings(); store.set('praguri', S.settings); S.filter = 'toate'; analyze(); renderShell(route()); renderFlagged(); return; }
  if (act === 'demo-on') { S.demo = true; store.set('demo', true); resetData(); render(); return; }
  if (act === 'open-days') { S.daysOpen = true; renderShell(route()); $('#days-pop input')?.focus(); return; }
  if (act === 'back-list') { location.hash = '#/semnalate'; return; }
  if (act === 'err-cheie') { api.clearKey(); resetData(); render(); return; }
  if (act === 'err-necunoscut') { location.reload(); return; }
  if (act.startsWith('err-')) { render(); }
});

document.addEventListener('submit', async (e) => {
  const f = e.target;
  e.preventDefault();
  if (f.id === 'key-form') {
    const v = $('#key-in').value.trim();
    if (!v) return renderKey(C.key.errorMissing);
    const btn = f.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = C.key.checking;
    try { await api.checkKey(v); api.setKey(v); S.demo = false; store.set('demo', false); resetData(); render(); }
    catch (err) { renderKey(err.kind === 'cheie' ? C.key.errorInvalid : C.states.errors[err.kind]?.body || C.states.errors.necunoscut.body); }
  }
  if (f.id === 'days-form') {
    const chosen = [...f.querySelectorAll('input:checked')].map((i) => i.value).sort();
    if (!chosen.length) { alertInline(f, C.days.noneError); return; }
    S.days = chosen; store.set('zile', chosen); S.daysOpen = false; S.selected = null; S.shown = 100;
    render();
  }
  if (f.id === 'cmp-form') {
    S.cmp.a = f.a.value; S.cmp.b = f.b.value;
    render();
  }
});
function alertInline(form, msg) {
  let p = form.querySelector('.field-error');
  if (!p) { p = document.createElement('p'); p.className = 'field-error'; p.setAttribute('role', 'alert'); form.prepend(p); }
  p.textContent = msg;
}

function saveRecord(field, value) {
  const f = S.flagByRand.get(S.selected); if (!f) return;
  const key = recordKey(f.aviz, S.demo);
  S.records[key] = { ...workRecord(S.records, f.aviz, S.demo), [field]: value };
  const ok = store.set('verificari', S.records);
  $('#save-state').textContent = ok ? '' : 'Salvarea nu este disponibilă. Exportă rezultatele înainte de a închide pagina.';
  for (const row of document.querySelectorAll('#rows [data-rand="' + f.aviz.rand + '"]')) {
    row.classList.remove(...STATE_CLASSES);
    row.classList.add(`ws-row-${stateOf(f.aviz)}`);
    const tag = row.querySelector('.work-state');
    if (tag) tag.outerHTML = stateTag(f.aviz);
  }
  $('.case-work')?.setAttribute('data-status', stateOf(f.aviz));
  if (field === 'status' && S.workStatus !== 'all') {
    const wasOpen = $('#pane').classList.contains('open');
    renderFlagged();
    if (wasOpen && S.selected != null) select(S.selected, { open: true });
    $('#announce').textContent = 'Starea a fost actualizată. Lista respectă filtrul de verificare ales.';
    (wasOpen && S.selected != null ? $('#case-status') : $('#work-filter'))?.focus();
  }
}
function inspectTime(minute) {
  const f = S.flagByRand.get(S.selected); if (!f) return;
  const a = f.aviz, list = (a.veh ? S.byVehDay.get(a.veh + '|' + a.zi) : S.byOpDay.get(a.op + '|' + a.zi)) || [];
  const atTime = list.filter(x=>Math.abs(tod(x)-minute)<0.001);
  $('#time-inspect').innerHTML = atTime.map(x=>S.flagByRand.has(x.rand) ? '<button class="btn btn-line btn-small" data-pick="'+x.rand+'">'+esc(x.id)+' · '+timeOf(x)+'</button>' : '<p><b>'+esc(x.id)+'</b> · '+timeOf(x)+' · '+num(x.vol,1)+' m³ · fără semnalare</p>').join('');
}
const thrValue = el => el.type === 'checkbox' ? el.checked : Number(el.value);
document.addEventListener('input', e => {
  const el = e.target, k = el.dataset?.thr;
  if (k && el.validity.valid && el.value !== '') setThreshold(k, thrValue(el));
  if (el.id === 'case-note') saveRecord('note', el.value);
});
document.addEventListener('change', e => {
  const el = e.target, k = el.dataset?.thr;
  if (k) { if (!el.validity.valid || el.value === '') { el.reportValidity(); return; } setThreshold(k, thrValue(el)); applyThresholds(); }
  if (el.id === 'hour-filter') { S.hour = el.value === '' ? null : Number(el.value); S.shown = 100; renderFlagged(); $('#hour-filter')?.focus(); }
  if (el.id === 'work-filter') { S.workStatus = el.value; S.shown = 100; renderFlagged(); $('#work-filter')?.focus(); }
  if (el.id === 'case-status') saveRecord('status', el.value);
  if (el.id === 'hour-jump' && el.value !== '') jumpHour(el.value);
});
// Short, stable file name: one day, or first and last day plus how many (26 joined days ran past 255 characters).
function csvName(days, demo) {
  const d = [...days].sort(), tag = demo ? 'demo-' : '';
  if (!d.length) return `avize-${tag}semnalate.csv`;
  return d.length === 1 ? `avize-${tag}${d[0]}.csv` : `avize-${tag}${d[0]}_${d[d.length - 1]}_${d.length}-zile.csv`;
}
function jumpHour(v) { S.hour = parseInt(v, 10); S.filter = 'toate'; S.query = ''; S.series = null; S.workStatus = 'all'; S.shown = 100; location.hash = '#/semnalate'; }
let searchTimer;
document.addEventListener('input', e => {
  if (e.target.id !== 'notice-search') return;
  clearTimeout(searchTimer);
  const input = e.target;
  searchTimer = setTimeout(()=> { if (!input.isConnected) return; S.query = input.value; S.shown = 100; const focused = document.activeElement === input, start = input.selectionStart; renderFlagged(); const next = $('#notice-search'); if (focused) { next.focus(); try { next.setSelectionRange(start,start); } catch {} } }, 180);
});

document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-minute]')) { e.preventDefault(); inspectTime(Number(e.target.dataset.minute)); return; }
  // In the open sheet the arrow keys step through the notices, unless a field is using them.
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && $('#pane')?.classList.contains('open') && !e.target.closest?.('input, select, textarea')) {
    e.preventDefault(); stepNotice(e.key === 'ArrowRight' ? 1 : -1); return;
  }
  if (e.key === 'Escape') {
    if ($('#site-header').classList.contains('nav-open')) { setMenu(false, { focus: true }); return; }
    if (S.daysOpen) { S.daysOpen = false; renderShell(route()); $('#days-btn')?.focus(); return; }
    if ($('#pane')?.classList.contains('open')) { closePane(); return; }
    if (S.thrOpen) toggleThr(false);
    return;
  }
  if (route().name !== 'semnalate' || !S.result || e.metaKey || e.ctrlKey || e.altKey) return;
  // Clicking a row or the pane leaves focus on <main tabindex="-1">, not on body: j/k must still work
  // there. Only typing in a field (or the day picker) keeps the keys for itself.
  if (e.target.closest?.('input, select, textarea, [contenteditable], .days-pop')) return;
  const k = e.key.toLowerCase();
  if (k !== 'j' && k !== 'k') return;
  const rows = [...document.querySelectorAll('#rows [data-rand]')];
  if (!rows.length) return;
  const cur = e.target.closest?.('#rows [data-rand]') || $('#rows .is-sel');
  const i = rows.indexOf(cur);
  const n = k === 'j' ? Math.min(rows.length - 1, i + 1) : Math.max(0, i - 1);
  const row = rows[n];
  // Keyboard users tabbing through the list keep focus on the row they move to.
  const inSheet = $('#pane')?.classList.contains('open');
  select(Number(row.dataset.rand), { open: inSheet, focus: !inSheet && !!e.target.closest?.('#rows') });
  row.scrollIntoView({ block: 'nearest' });
  e.preventDefault();
});

function resetData() {
  S.available = []; S.avize = null; S.loadedKey = ''; S.result = null; S.cmp = null; S.selected = null;
  S.days = store.get('zile', []);
}

// Intrarea unui ecran: o ridicare scurtă. Clasa se scoate după puțin, ca reafișările (filtre, praguri) să n-o repete.
function enter() {
  const m = main();
  m.classList.remove('enter');
  void m.offsetWidth;
  m.classList.add('enter');
  clearTimeout(enter.t);
  enter.t = setTimeout(() => m.classList.remove('enter'), 900);
}
// Charts are drawn at the screen's width: redraw them when the width changes (phone rotated, window resized).
let lastW = innerWidth, wasMobile = innerWidth <= 720, resizeT;
addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    const isMobile = innerWidth <= 720;
    if (Math.abs(innerWidth - lastW) < 40 && isMobile === wasMobile) return;
    wasMobile = isMobile;
    lastW = innerWidth;
    if (['ansamblu', 'comparatie'].includes(route().name)) render();
    if (route().name === 'semnalate' && S.result) renderFlagged();
  }, 250);
});
let navFrom = route().name;
window.addEventListener('hashchange', async () => {
  setMenu(false);
  const previous = navFrom; navFrom = route().name;
  window.scrollTo(0, 0); enter();
  await render();
  if (navFrom === 'semnalate' && ['vehicul', 'operator'].includes(previous)) window.scrollTo(0, S.listY);
  $('#main')?.focus({ preventScroll: true });
});
enter();
render();
