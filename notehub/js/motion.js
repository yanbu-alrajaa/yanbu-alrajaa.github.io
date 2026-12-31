// NoteHub motion: the small movements that make a tap feel answered. Every one
// is short (120-260ms), starts on the same frame as the tap, and never delays
// what the tap does. All of it is off when the phone asks for reduced motion.

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const on = () => !REDUCED();

// ---------- 1. toggle squash ----------
// Anything that reads as a switch or a small control dips under the finger and
// springs back, so the press is visible even before the screen changes.
const SQUASH = 'button, .chip, .togbtn, .iconbtn, .check, .tool, .react';
function squash(el) {
  if (!on() || !el || el.dataset.noSquash) return;
  el.classList.remove('sq');
  void el.offsetWidth;
  el.classList.add('sq');
  el.addEventListener('animationend', () => el.classList.remove('sq'), { once: true });
}

// ---------- 2. hold to confirm ----------
// For something that cannot be undone: press and keep pressing while a ring
// fills. Releasing early cancels; nothing happens until it is full.
const HOLD_MS = 650;
function bindHold(root) {
  root.querySelectorAll('[data-hold]').forEach(el => {
    if (el.dataset.holdBound) return;
    el.dataset.holdBound = '1';
    el.classList.add('holdable');
    el.insertAdjacentHTML('beforeend', '<span class="holdring" aria-hidden="true"></span>');
    let timer = null, raf = null, start = 0;
    const stop = (fire) => {
      cancelAnimationFrame(raf); clearTimeout(timer);
      const ring = el.querySelector('.holdring');
      if (ring) ring.style.setProperty('--p', fire ? '1' : '0');
      el.classList.remove('holding');
      if (fire) {
        el.dataset.holdDone = '1';
        el.dispatchEvent(new CustomEvent('holdconfirm', { bubbles: true }));
        el.click();
        setTimeout(() => { el.dataset.holdDone = ''; }, 400);
      }
    };
    el.addEventListener('pointerdown', (e) => {
      if (!on()) return;
      start = performance.now();
      el.classList.add('holding');
      const tick = () => {
        const p = Math.min(1, (performance.now() - start) / HOLD_MS);
        const ring = el.querySelector('.holdring');
        if (ring) ring.style.setProperty('--p', String(p));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      timer = setTimeout(() => stop(true), HOLD_MS);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => { if (el.classList.contains('holding')) stop(false); }));
    // a plain tap must still work: hold only guards the ones marked destructive
    el.addEventListener('click', (e) => {
      if (el.dataset.holdDone === '1') return;
      if (on() && !el.dataset.allowTap) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  });
}

// ---------- 3. magnetic button ----------
// The one button that floats above the content leans a few pixels toward the
// finger, so it reads as reachable without moving far enough to miss.
function bindMagnetic(root) {
  root.querySelectorAll('[data-magnetic]').forEach(el => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    let raf = null;
    el.addEventListener('pointermove', (e) => {
      if (!on()) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-5, Math.min(5, (e.clientX - (r.left + r.width / 2)) * 0.18));
      const dy = Math.max(-5, Math.min(5, (e.clientY - (r.top + r.height / 2)) * 0.18));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.transform = `translate(${dx}px, ${dy}px)`; });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
    el.addEventListener('pointerup', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
  });
}

// ---------- 4. tab pill glide ----------
// The selected tab's pill slides to the new tab instead of blinking there.
function glidePill(nav, activeBtn) {
  if (!nav || !activeBtn) return;
  let pill = nav.querySelector('.navpill');
  if (!pill) { pill = document.createElement('span'); pill.className = 'navpill'; nav.insertBefore(pill, nav.firstChild); }
  const nr = nav.getBoundingClientRect(), br = activeBtn.getBoundingClientRect();
  const left = br.left - nr.left + br.width / 2;
  if (!nav.dataset.pillPlaced || !on()) { pill.style.transition = 'none'; }
  else { pill.style.transition = ''; }
  pill.style.transform = `translateX(${left}px)`;
  nav.dataset.pillPlaced = '1';
  requestAnimationFrame(() => { pill.style.transition = ''; });
}

// ---------- 5. skeleton handoff ----------
// While the device copy is still loading, the page shows the shape of what is
// coming; the real rows fade in over it, so nothing jumps.
export function skeleton(kind = 'list', n = 4) {
  const rows = Array.from({ length: n }, () => `<div class="sk-row"><span class="sk-av"></span><span class="sk-lines"><span class="sk-l1"></span><span class="sk-l2"></span></span></div>`).join('');
  return `<div class="skeleton sk-${kind}" aria-hidden="true">${rows}</div>`;
}
export function handoff(root) {
  const sk = root.querySelector('.skeleton');
  if (!sk) return;
  const content = root.querySelector('.sk-content');
  if (!content) return;
  sk.classList.add('sk-out');
  content.classList.add('sk-in');
  setTimeout(() => sk.remove(), 260);
}

// ---------- 6. button to progress ----------
// A button that starts work becomes the progress of that work: the label stays,
// a line fills under it, and the button stops taking a second tap.
function bindProgress(root) {
  root.querySelectorAll('[data-prog]').forEach(el => {
    if (el.dataset.progBound) return;
    el.dataset.progBound = '1';
    el.addEventListener('click', () => {
      if (!on() || el.disabled) return;
      el.classList.add('working');
      const clear = () => el.classList.remove('working');
      setTimeout(clear, 1600);
      el._clearWorking = clear;
    });
  });
}
export function doneWorking(el) { if (el && el._clearWorking) el._clearWorking(); }

// ---------- 7. origin-aware menu ----------
// A menu grows out of the button that opened it, so the eye follows one path
// instead of a sheet appearing from nowhere.
export function rememberOrigin(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  document.documentElement.style.setProperty('--menu-x', (r.left + r.width / 2) + 'px');
  document.documentElement.style.setProperty('--menu-y', (r.top + r.height / 2) + 'px');
  document.documentElement.dataset.menuOrigin = '1';
}

// ---------- 8. search expand ----------
// The search field grows out of its icon; the icon itself does not move.
function bindSearchExpand(root) {
  root.querySelectorAll('[data-expand]').forEach(box => {
    if (box.dataset.expBound) return;
    box.dataset.expBound = '1';
    const input = box.querySelector('input');
    if (!input) return;
    const grow = () => { box.classList.add('expanded'); input.focus(); };
    box.addEventListener('focusin', grow);
    box.addEventListener('click', grow);
    input.addEventListener('blur', () => { if (!input.value) box.classList.remove('expanded'); });
  });
}

// ---------- 9. velocity tilt ----------
// Lists lean a hair in the direction they are being thrown, then settle. 1.2deg
// is enough to feel; more makes text swim.
// OFF for now: this is the only one of the ten that moves content while the
// screen is being used, and a shake on a real phone is a real defect. Kept in
// the file so it can come back in a safer form once the shake is confirmed gone.
const TILT_ON = false;
function bindTilt(scroller) {
  if (!TILT_ON) return;
  if (!scroller || scroller.dataset.tiltBound) return;
  scroller.dataset.tiltBound = '1';
  let last = scroller.scrollTop, raf = null;
  const items = () => scroller.querySelectorAll('.htile, .hrow-p, .note-item, .card.tilt');
  scroller.addEventListener('scroll', () => {
    if (!on()) return;
    // A screen change resets the scroll box, and that reset is not a throw: the
    // list must not lean when the page is swapped under it, or every tab press
    // reads as a wobble.
    if (window.__nhRouteAt && Date.now() - window.__nhRouteAt < 600) { last = scroller.scrollTop; return; }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const now = scroller.scrollTop;
      const raw = now - last;
      last = now;
      if (Math.abs(raw) > 60) { items().forEach(el => { el.style.transform = ''; }); return; }
      const v = Math.max(-30, Math.min(30, raw));
      const deg = Math.max(-1.2, Math.min(1.2, v * 0.06));
      items().forEach(el => { el.style.transform = `perspective(600px) rotateX(${deg}deg)`; });
      clearTimeout(scroller._tiltTimer);
      scroller._tiltTimer = setTimeout(() => items().forEach(el => { el.style.transform = ''; }), 140);
    });
  });
}

// ---------- 10. liquid heart ----------
// The heart reaction swells and wobbles instead of blinking on.
function bindLiquid(root) {
  root.querySelectorAll('[data-react], [data-emoji]').forEach(el => {
    if (el.dataset.liquidBound) return;
    el.dataset.liquidBound = '1';
    el.addEventListener('click', () => {
      if (!on()) return;
      el.classList.remove('liquid');
      void el.offsetWidth;
      el.classList.add('liquid');
      el.addEventListener('animationend', () => el.classList.remove('liquid'), { once: true });
    });
  });
}

// ---------- wiring ----------
export function motion(root = document) {
  if (!on()) { document.documentElement.dataset.motion = 'off'; return; }
  document.documentElement.dataset.motion = 'on';
  // one listener for the press feedback, so nothing has to be re-bound
  document.addEventListener('pointerdown', (e) => {
    window.__nhLastTap = e.target;
    const el = e.target.closest && e.target.closest(SQUASH);
    if (el && !el.closest('.holdable')) squash(el);
  }, true);

  const nav = root.querySelector ? root.querySelector('.nav') : null;
  if (nav) glidePill(nav, nav.querySelector('button.on'));

  bindHold(root);
  bindMagnetic(root);
  bindProgress(root);
  bindSearchExpand(root);
  bindLiquid(root);
  const sc = document.querySelector('.app > .scroll');
  bindTilt(sc);
}

// A menu opened from a button: U.openSheet calls this so the sheet grows from
// the control that was pressed.
export function originFrom(e) {
  const el = e && (e.currentTarget || e.target);
  if (el && el.getBoundingClientRect) rememberOrigin(el);
}
