// Ghidul scurt: evidențiază pe rând câte o parte a paginii și o explică într-o fișă mică.
// Pașii al căror element nu e vizibil (de ex. pe telefon, cu filtrele strânse) sunt săriți.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

export function startTour(allSteps, { onEnd } = {}) {
  document.querySelector('.tour')?.remove();
  const steps = allSteps.filter((s) => visible(document.querySelector(s.target)));
  if (!steps.length) return;
  const before = document.activeElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.createElement('div');
  root.className = 'tour';
  root.innerHTML = `<button type="button" class="tour-scrim" tabindex="-1" aria-hidden="true"></button><div class="tour-spot" aria-hidden="true"></div>
    <div class="tour-card panel" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      <p class="tour-step" aria-live="polite"></p><h2 id="tour-title"></h2><p id="tour-text"></p>
      <div class="tour-acts"><button type="button" class="link-btn tour-skip">Închide ghidul</button><span class="tour-nav"><button type="button" class="btn btn-line btn-small tour-prev">Înapoi</button><button type="button" class="btn btn-small tour-next">Următorul</button></span></div>
    </div>`;
  document.body.append(root);
  const $ = (s) => root.querySelector(s);
  const card = $('.tour-card'), spot = $('.tour-spot');
  let i = 0, raf = 0;

  const place = () => {
    const el = document.querySelector(steps[i].target);
    if (!el) return;
    const r = el.getBoundingClientRect(), pad = 6, gap = 14, m = 12;
    Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let top = r.bottom + pad + gap;
    if (top + ch > innerHeight - m) top = r.top - pad - gap - ch;
    if (top < m) top = innerHeight - ch - m; // nu încape nici sus, nici jos: fișa stă jos, peste element
    card.style.top = `${Math.max(m, top)}px`;
    card.style.left = `${Math.min(Math.max(m, r.left), innerWidth - cw - m)}px`;
  };
  const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };

  const show = (n) => {
    i = n;
    const s = steps[i];
    $('.tour-step').textContent = `Pasul ${i + 1} din ${steps.length}`;
    $('#tour-title').textContent = s.title;
    $('#tour-text').innerHTML = esc(s.text);
    $('.tour-prev').hidden = i === 0;
    $('.tour-next').textContent = i === steps.length - 1 ? 'Am înțeles' : 'Următorul';
    document.querySelector(s.target)?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    place();
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    $('.tour-next').focus({ preventScroll: true });
  };

  const end = () => {
    removeEventListener('scroll', onMove, true); removeEventListener('resize', onMove);
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onEnd?.();
    if (before?.isConnected) before.focus({ preventScroll: true });
  };
  // Prinsă înaintea scurtăturilor paginii: cât ghidul e deschis, săgețile și Escape îi aparțin lui.
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); i < steps.length - 1 ? show(i + 1) : end(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); if (i > 0) show(i - 1); return; }
    if (e.key === 'Tab') {
      const f = [...card.querySelectorAll('button:not([hidden])')];
      const k = f.indexOf(document.activeElement);
      e.preventDefault(); e.stopImmediatePropagation();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      return;
    }
    if (!card.contains(e.target)) e.stopImmediatePropagation();
  }

  $('.tour-next').addEventListener('click', () => (i < steps.length - 1 ? show(i + 1) : end()));
  $('.tour-prev').addEventListener('click', () => show(i - 1));
  $('.tour-skip').addEventListener('click', end);
  $('.tour-scrim').addEventListener('click', end);
  addEventListener('scroll', onMove, true); addEventListener('resize', onMove);
  document.addEventListener('keydown', onKey, true);
  show(0);
}
