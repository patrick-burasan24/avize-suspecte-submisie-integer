// Entry animation: a day of avize falls onto a 24 h axis, a scan line sweeps across,
// and the few suspicious clusters light up red. Once per session, skippable,
// never shown with reduced motion. Colours come from the palette variables (paper, ink, route red).

const KEY = 'avize-suspecte.intrare';

export function playSplash(force = false) {
  try {
    if (!force && new URLSearchParams(location.search).get('splash') === '0') return;
    if (!force && sessionStorage.getItem(KEY)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sessionStorage.setItem(KEY, '1');
  } catch { return; }

  const css = getComputedStyle(document.documentElement);
  const col = (n) => css.getPropertyValue(n).trim();
  const C = { bg: col('--paper'), ink: col('--ink'), mute: col('--ink-2'), night: col('--rule-soft'), red: col('--mark') };

  const el = document.createElement('div');
  el.className = 'splash';
  el.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="splash-text"><p class="splash-count" aria-hidden="true">0 avize</p><img class="splash-logo" src="assets/${document.documentElement.dataset.theme === 'dark' ? 'logo-mark-reverse' : 'logo-mark'}.png" width="72" height="72" alt=""><h1 translate="no">SilvaRoScan</h1></div>
    <button type="button" class="splash-skip">Sari peste</button>`;
  document.body.append(el);
  const canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d');
  const countEl = el.querySelector('.splash-count'), title = el.querySelector('h1');

  let W, H, dpr, band;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const bw = Math.min(960, W - 48);
    band = { x: (W - bw) / 2, w: bw, y: H * 0.46, h: Math.min(64, H * 0.08) };
  };
  size();
  addEventListener('resize', size);

  // A day's rhythm: few avize at night, most between 08 and 19.
  const weight = (h) => (h < 5 || h >= 22 ? 0.05 : h < 7 ? 0.3 : h < 9 ? 0.75 : h < 19 ? 1 : 0.45);
  const hours = Array.from({ length: 24 }, (_, h) => weight(h));
  const total = hours.reduce((s, v) => s + v, 0);
  const pickMinute = () => {
    let r = Math.random() * total;
    for (let h = 0; h < 24; h++) { r -= hours[h]; if (r <= 0) return h * 60 + Math.random() * 60; }
    return 720;
  };
  const N = W < 600 ? 520 : 1100;
  const ticks = Array.from({ length: N }, () => ({ m: pickMinute(), t0: 0.1 + Math.random() * 1.0, sus: false }));
  // Suspicious clusters: a night series and a few "same truck in minutes" bursts.
  for (const [c, k] of [[130, 5], [512, 7], [903, 6], [1338, 5]]) {
    for (let i = 0; i < k; i++) ticks.push({ m: c + i * 2.2, t0: 0.3 + Math.random() * 0.8, sus: true });
  }
  const suspects = ticks.filter((t) => t.sus).length;

  const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const SCAN0 = 1.35, SCAN1 = 2.55, END = 3.5;
  const start = performance.now();
  let raf, done = false;

  function frame(now) {
    const t = (now - start) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    const x = (m) => band.x + (m / 1440) * band.w;
    // night shading and hour labels
    ctx.fillStyle = C.night;
    ctx.fillRect(x(0), band.y - band.h, x(300) - x(0), band.h);
    ctx.fillRect(x(1320), band.y - band.h, x(1440) - x(1320), band.h);
    ctx.fillStyle = C.mute; ctx.font = '12px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center';
    for (const h of [0, 6, 12, 18, 24]) ctx.fillText(String(h).padStart(2, '0'), x(h * 60), band.y + 20);
    ctx.fillRect(band.x, band.y, band.w, 1);

    const scanX = band.x + ease((t - SCAN0) / (SCAN1 - SCAN0)) * band.w;
    let lit = 0;
    for (const k of ticks) {
      const p = ease((t - k.t0) / 0.45);
      if (p <= 0) continue;
      const tx = x(k.m);
      const passed = t > SCAN0 && tx <= scanX;
      let h = band.h * 0.62, y = band.y - band.h * 0.8 * (1 - p) * 3;
      if (k.sus && passed) {
        lit++;
        h = band.h * 1.35;
        ctx.strokeStyle = C.red; ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
      } else {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
        ctx.globalAlpha = (passed ? 0.18 : 0.55) * p;
      }
      ctx.beginPath(); ctx.moveTo(tx, Math.min(band.y, y)); ctx.lineTo(tx, Math.min(band.y, y) - h); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (t > SCAN0 && t < SCAN1 + 0.2) {
      const a = t < SCAN1 ? 1 : 1 - (t - SCAN1) / 0.2;
      ctx.globalAlpha = a; ctx.fillStyle = C.ink;
      ctx.fillRect(scanX - 1, band.y - band.h * 1.7, 2, band.h * 1.7 + 6);
      ctx.globalAlpha = 1;
    }
    if (t < SCAN0) countEl.textContent = `${Math.round(ease(t / SCAN0) * 22000).toLocaleString('ro-RO')} de avize într-o zi`;
    else if (t < SCAN1) countEl.textContent = 'Le verificăm pe toate…';
    else { countEl.textContent = `${lit || suspects} merită verificate`; countEl.classList.add('red'); title.classList.add('on'); }
    if (t > END) return finish();
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    removeEventListener('resize', size);
    removeEventListener('keydown', onKey, true);
    el.classList.add('out');
    setTimeout(() => el.remove(), 550);
  }
  const onKey = () => finish();
  el.addEventListener('click', finish);
  addEventListener('keydown', onKey, true);
  raf = requestAnimationFrame(frame);
}
