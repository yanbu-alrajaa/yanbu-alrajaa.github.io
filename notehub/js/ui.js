// Shared UI helpers: escaping, DOM, sheets, toast, sound, badge, nav.
import * as S from './store.js';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = (sel, root = document) => root.querySelector(sel);
export const els = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export function on(sel, ev, fn, root = document) {
  els(sel, root).forEach(x => x.addEventListener(ev, fn));
}
export const go = (hash) => { location.hash = hash; };

let toastTimer = null;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
}

export function openSheet(html, mount) {
  // Where the sheet grows from: the control that was pressed, so the menu opens
  // out of it instead of appearing from nowhere.
  try {
    const src = window.__nhLastTap;
    if (src && src.getBoundingClientRect && document.contains(src)) {
      const r = src.getBoundingClientRect();
      document.documentElement.style.setProperty('--menu-x', (r.left + r.width / 2) + 'px');
      document.documentElement.style.setProperty('--menu-y', (r.top + r.height / 2) + 'px');
      document.documentElement.dataset.menuOrigin = '1';
    } else {
      delete document.documentElement.dataset.menuOrigin;
    }
  } catch (e) {}
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-back';
  back.innerHTML = `<div class="sheet" role="dialog"><div class="handle"></div>${html}</div>`;
  back.addEventListener('click', e => { if (e.target === back) closeSheet(); });
  // Menu items inside a sheet are buttons, and the sheet has no router of its
  // own: without this, tapping «الأعضاء» in the room's ⋯ menu did nothing.
  back.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-nav]');
    if (!b) return;
    closeSheet();
    go(b.dataset.nav);
  });
  document.getElementById('sheet-root').appendChild(back);
  if (mount) mount(back.querySelector('.sheet'));
  return back;
}
export function closeSheet() {
  const root = document.getElementById('sheet-root');
  while (root.firstChild) root.removeChild(root.firstChild);
}

// A backdrop with nothing inside it is an invisible wall: the screen looks
// normal and every tap lands on it. It happened when a sheet's contents were
// cleared instead of the sheet being closed, and it makes the whole app feel
// dead. Swept on every route change and whenever the app comes back.
export function sweepGhostSheets() {
  document.querySelectorAll('.sheet-back').forEach(b => {
    if (!b.querySelector('.sheet') || !b.querySelector('.sheet').children.length) b.remove();
  });
}

// ---------- sound ----------
let actx = null;
export function unlockAudio() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) actx = new C();
  }
  if (actx && actx.state === 'suspended') actx.resume();
}
export function chime(kind = 'note') {
  if (!actx) return;
  const t0 = actx.currentTime;
  const notes = kind === 'send' ? [660, 880] : [880, 1170];
  notes.forEach((f, i) => {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(g); g.connect(actx.destination);
    const t = t0 + i * 0.09;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.start(t); o.stop(t + 0.3);
  });
}

// ---------- app icon badge ----------
export async function updateBadge() {
  const n = S.unreadCount();
  try {
    if (n > 0 && navigator.setAppBadge) await navigator.setAppBadge(n);
    else if (n === 0 && navigator.clearAppBadge) await navigator.clearAppBadge();
  } catch (e) { /* badge not supported on this browser */ }
  // The installed app's icon shows the same number, and keeps it while closed.
  try {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (sw) sw.postMessage({ type: 'badge', n });
  } catch (e) { /* no service worker yet */ }
  const nav = el('.nav .nav-badge');
  if (nav) { nav.textContent = n || ''; nav.hidden = !n; }
}

// ---------- is my work saved? ----------
// A thin strip under the header says one of three things and nothing else:
// no connection, changes still on the way up, or everything is up. It is silent
// when all is well, so it never becomes furniture people stop reading.
// Arabic names for the tables a queued change can belong to, so the pending
// sheet reads like the app and not like a database.
const PENDING_NAMES = {
  activity: 'النشاط', notes: 'الملاحظات', paragraphs: 'فقرات الملاحظات', paragraph_versions: 'نسخ الفقرات',
  comments: 'التعليقات', messages: 'رسايل الغرفة', votes: 'التصويت', message_reactions: 'تفاعلات الرسايل',
  tasks: 'المهام', meetings: 'الاجتماعات', daily_reports: 'التقارير اليومية', project_files: 'الملفات',
  projects: 'المشاريع', project_members: 'أعضاء المشاريع', profiles: 'الحسابات', folders: 'المجلدات'
};
let syncWasPending = false;
let syncFlashUntil = 0;
// The queue is rewritten while a flush is in the air, so a read can catch it
// empty for a moment. That made the strip vanish and come back, which moves the
// whole screen down and up: the "shake" between tabs. Two zero reads in a row
// are needed before the strip goes away.
let zeroReads = 0;
let lastCount = 0;

export async function paintSync(root) {
  const host = root || document.getElementById('app');
  if (!host) return;
  const online = navigator.onLine;
  let pending = 0;
  try { pending = (await S.pendingWrites()); } catch (e) { pending = 0; }
  if (pending > 0) { zeroReads = 0; lastCount = pending; }
  else if (lastCount > 0 && zeroReads < 1) { zeroReads++; pending = lastCount; }
  else { zeroReads = 0; lastCount = 0; }
  // Two paints can overlap (the queue is read asynchronously), and a second bar
  // is worse than none: look again once the count is in.
  let bar = host.querySelector('#syncbar');
  let kind = '', text = '', action = '';
  if (!online) { kind = 'off'; text = 'مفيش نت — اللي بتكتبه محفوظ على الجهاز وهيطير لما النت يرجع'; }
  // The account on the phone and the session on the server are two different
  // things. If the session is gone the queue can never move, so say it plainly
  // and give one tap to the sign-in screen instead of a spinner that never ends.
  else if (pending > 0 && !S.cloudSignedIn()) { kind = 'auth'; text = 'الجلسة خلصت — سجّل الدخول تاني والتغييرات هتطلع لوحدها'; action = 'login'; }
  else if (pending > 0) { kind = 'wait'; text = pending === 1 ? 'تغيير واحد لسه بيطلع…' : pending + ' تغييرات لسه بتطلع…'; action = 'retry'; syncWasPending = true; }
  else if (syncWasPending || Date.now() < syncFlashUntil) {
    // One short confirmation after a real wait, then the strip gets out of the way.
    if (syncWasPending) { syncWasPending = false; syncFlashUntil = Date.now() + 3000; }
    if (Date.now() < syncFlashUntil) { kind = 'ok'; text = 'كل حاجة اتزامنت'; }
  }
  if (!kind) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'syncbar';
    host.insertBefore(bar, host.firstChild);
    host.querySelectorAll('#syncbar').forEach((b, i) => { if (i > 0) b.remove(); });
  }
  bar.className = 'syncbar ' + kind;
  bar.innerHTML = '<span class="grow">' + text + '</span>'
    + (action === 'retry' ? '<button class="sync-retry">جرّب دلوقتي</button>' : '')
    + (action === 'login' ? '<button class="sync-retry" data-sync-login="1">تسجيل الدخول</button>' : '');
  if (kind === 'ok') setTimeout(() => paintSync(host), Math.max(500, syncFlashUntil - Date.now() + 100));
  // The number alone tells nobody why it does not move. One tap says which
  // tables are still waiting and the exact answer the server gave each one.
  if (kind === 'wait') {
    bar.style.cursor = 'pointer';
    // Bound once on the host, not on the bar: the bar's contents are rewritten
    // on every repaint, and a listener added per paint fired once per paint.
    if (!host.dataset.syncTap) {
      host.dataset.syncTap = '1';
      host.addEventListener('click', async (e) => {
      const barEl = e.target.closest && e.target.closest('#syncbar');
      if (!barEl) return;
      if (barEl.classList.contains('auth')) return;
      if (e.target.closest && e.target.closest('.sync-retry')) return;
      let rows = [];
      try { rows = await S.pendingBreakdown(); } catch (err) { rows = []; }
      const total = rows.reduce((n, r) => n + r.count, 0);
      const name = (t) => PENDING_NAMES[t] || t;
      openSheet(`<h2>تغييرات لسه بتطلع</h2>
        <p class="small muted" style="margin:0 0 12px">${total} تغيير على الجهاز مستني السيرفر. تحت كل نوع عدد الصفوف، ولو السيرفر رفض حاجة السبب مكتوب.</p>
        <div class="col" style="gap:8px">${rows.length ? rows.map(r => `<div class="card" style="padding:10px 12px;border-radius:14px">
            <div class="row between"><b>${esc(name(r.table))}</b><span class="chip">${r.count}</span></div>
            ${r.err ? `<div class="tiny" style="margin-top:6px;color:#8A4B00">${esc(r.err)}</div>` : ''}
          </div>`).join('') : '<p class="small muted">مفيش حاجة مستنية.</p>'}</div>
        <button class="btn ghost" id="sync-copy" style="margin-top:10px">انسخ التفاصيل</button>`);
      const copy = document.getElementById('sync-copy');
      if (copy) copy.addEventListener('click', async () => {
        const text = JSON.stringify({ pending: rows, me: S.sessionUserId ? S.sessionUserId() : null, at: new Date().toISOString(), build: (window.__nhBuild || '') });
        try { await navigator.clipboard.writeText(text); copy.textContent = 'اتنسخت'; }
        catch (err) { copy.textContent = 'مش قادر ينسخ'; }
      });
      });
    }
  }
  const loginBtn = bar.querySelector('[data-sync-login]');
  if (loginBtn) loginBtn.addEventListener('click', (e) => { e.stopPropagation(); go('#/login'); });
  const btn = bar.querySelector('.sync-retry');
  if (btn) btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    btn.disabled = true;
    toast('بحاول أطلع التغييرات…');
    try { await S.flushNow(); } catch (err) { toast('لسه مش عارف يطلع — جرّب تاني بعد شوية'); }
    paintSync(host);
  });
}

// The strip is worth re-checking when the connection changes or a write lands,
// not on a fast timer.
let syncTimer = null;
export function watchSync() {
  const kick = () => { paintSync(); };
  window.addEventListener('online', kick);
  window.addEventListener('offline', kick);
  window.addEventListener('nh:synced', kick);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') kick(); });
  if (syncTimer) clearInterval(syncTimer);
  syncTimer = setInterval(kick, 20000);
}

// Coming back to the app is the moment the number is most likely to be stale.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { updateBadge(); sweepGhostSheets(); }
});
window.addEventListener('hashchange', () => sweepGhostSheets());

// ---------- bits of markup ----------
const NAV_ICONS = {
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M6 9.6V20h12V9.6"/></svg>',
  projects: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.2" y="3.2" width="7.4" height="7.4" rx="2.2"/><rect x="13.4" y="3.2" width="7.4" height="7.4" rx="2.2"/><rect x="3.2" y="13.4" width="7.4" height="7.4" rx="2.2"/><rect x="13.4" y="13.4" width="7.4" height="7.4" rx="2.2"/></svg>',
  notifications: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2a5 5 0 0 0-5 5v3.4L5.4 15h13.2L17 11.6V8.2a5 5 0 0 0-5-5Z"/><path d="M9.6 18a2.4 2.4 0 0 0 4.8 0"/></svg>',
  me: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c1.3-3.6 4-5.3 7.2-5.3s5.9 1.7 7.2 5.3"/></svg>'
};
export const bellIcon = NAV_ICONS.notifications;

const AVATAR_PATHS = {
  person: '<circle cx="12" cy="8.6" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
  woman: '<circle cx="12" cy="8.6" r="3.4"/><path d="M6 20c0-3.6 2.7-6.2 6-6.2S18 16.4 18 20"/><path d="M8 20v-2.6M16 20v-2.6"/>',
  man: '<circle cx="12" cy="8.4" r="3.6"/><path d="M5.2 20c0-3.8 3-6.4 6.8-6.4s6.8 2.6 6.8 6.4"/>',
  star: '<path d="M12 4.2 13.9 9.7 19.6 11.5 13.9 13.3 12 18.8 10.1 13.3 4.4 11.5 10.1 9.7z"/>',
  leaf: '<path d="M20 5c-8 0-13 3.6-13 9a5 5 0 0 0 5 5c5.4 0 8-5 8-14z"/><path d="M9 19c1.5-3.5 4-6 8-8"/>',
  rocket: '<path d="M13 4c3.5 1 5.5 4 6 8-4-.5-7-2.5-8-6z"/><path d="M9 15l-3 3M8 11l-4 1 2-4z"/><circle cx="14.5" cy="8.5" r="1.2"/>',
  book: '<path d="M5 6.5A2 2 0 0 1 7 4.5h11v15H7a2 2 0 0 0-2 2z"/><path d="M5 17.5h13"/>',
  moon: '<path d="M15.5 4.5a7.5 7.5 0 1 0 4 12.8 6 6 0 0 1-4-12.8z"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r=".8"/>',
  heart: '<path d="M12 19.5s-6.5-4-6.5-8.2A3.8 3.8 0 0 1 12 8.4a3.8 3.8 0 0 1 6.5 2.9c0 4.2-6.5 8.2-6.5 8.2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/>',
  flag: '<path d="M6 20V4.5c3-1.2 5.5 1 8.5 0V14c-3 1-5.5-1.2-8.5 0"/>'
};
export function avatar(u, cls = '') {
  if (!u) return `<span class="avatar ${cls}">?</span>`;
  const color = u.isAI ? '' : S.userColor(u.id);
  const sym = u.avatar && AVATAR_PATHS[u.avatar];
  const pic = sym
    ? `<svg class="ava-sym" viewBox="0 0 24 24" aria-hidden="true">${AVATAR_PATHS[u.avatar]}</svg>`
    : (u.isAI ? 'AI' : esc(S.initials(u.name)));
  return `<span class="avatar ${cls} ${u.isAI ? 'ai' : ''} ${sym ? 'has-pic' : ''}" style="${u.isAI ? '' : `background:${color}`}" title="${esc(u.name)}">${pic}</span>`;
}
export function projectDot(p, cls = '') {
  return `<span class="proj-dot ${cls}" style="background:${p.color}">${ico(p.icon || 'doc', 19)}</span>`;
}

// ---------- the look switch (moon in light, sun in dark) ----------
export function themeNow() { return document.documentElement.dataset.theme === 'dark'; }
const MOON = '<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"/>';
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2.2v2.3M12 19.5v2.3M2.2 12h2.3M19.5 12h2.3M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/>';
export function themeBtn() {
  const dark = themeNow();
  return `<button class="togbtn" type="button" data-theme-toggle aria-label="${dark ? 'الوضع الفاتح' : 'الوضع الداكن'}">`
    + `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" `
    + `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dark ? SUN : MOON}</svg></button>`;
}

// The illustrated sky behind the home header and a project's cover: warm sun in
// the light theme, moon and stars in the dark one.
export function sceneSVG(h = 176) {
  const night = themeNow();
  const id = (night ? 'n' : 'd') + h;
  return `<svg viewBox="0 0 366 ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs>
  <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#0B1224' : '#3B82F6'}"/><stop offset="1" stop-color="${night ? '#1E3A8A' : '#1D4ED8'}"/></linearGradient>
  <linearGradient id="hill${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#1E3A8A' : '#60A5FA'}"/><stop offset="1" stop-color="${night ? '#172554' : '#2563EB'}"/></linearGradient>
  <linearGradient id="top${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#05070F' : '#0B2A66'}" stop-opacity=".6"/><stop offset="1" stop-color="${night ? '#05070F' : '#0B2A66'}" stop-opacity="0"/></linearGradient>
  <radialGradient id="halo${id}"><stop offset="0" stop-color="${night ? '#CBD5E1' : '#FDBA74'}" stop-opacity=".4"/><stop offset="1" stop-color="${night ? '#CBD5E1' : '#FDBA74'}" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="366" height="${h}" fill="url(#sky${id})"/>
 <rect width="366" height="92" fill="url(#top${id})"/>
 <circle cx="232" cy="28" r="${night ? 12 : 14}" fill="${night ? '#E2E8F0' : '#FDBA74'}" opacity=".95"/>
 <circle cx="232" cy="28" r="34" fill="url(#halo${id})"/>
 ${night ? '<g fill="#E2E8F0" opacity=".8"><circle cx="58" cy="26" r="1.6"/><circle cx="92" cy="46" r="1.2"/><circle cx="124" cy="20" r="1.4"/><circle cx="176" cy="44" r="1.1"/><circle cx="300" cy="24" r="1.5"/></g>' : ''}
 <path d="M0 ${h - 52}c34-26 60-6 92-20s52-22 88-6 66 6 96-6 60-6 90 4v${h}H0z" fill="url(#hill${id})" opacity=".85"/>
 <path d="M0 ${h - 32}c40-18 66 4 104-8s62-16 96-2 70 8 100-2 46 0 66 6v${h}H0z" fill="${night ? '#0F1E3D' : '#1E40AF'}" opacity=".92"/>
 <g fill="${night ? '#02040A' : '#0F2A5C'}" opacity=".30"><rect x="40" y="${h - 68}" width="10" height="26" rx="2"/><rect x="56" y="${h - 76}" width="8" height="34" rx="2"/><rect x="70" y="${h - 64}" width="12" height="22" rx="2"/><rect x="214" y="${h - 60}" width="9" height="22" rx="2"/><rect x="230" y="${h - 68}" width="11" height="30" rx="2"/><rect x="246" y="${h - 56}" width="8" height="18" rx="2"/></g>
</svg>`;
}

export function topBar(title, { back = '', right = '', sub = '', solid = false } = {}) {
  return `<header class="top ${solid ? 'solid' : ''}">
    ${back ? `<button class="iconbtn" data-nav="${back}" aria-label="رجوع">‹</button>` : ''}
    <div class="grow"><h1 class="ellipsis">${esc(title)}</h1>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div>
    ${right}${themeBtn()}
  </header>`;
}
export function navHTML(active) {
  const u = S.currentUser();
  const items = [
    ['home', 'الرئيسية', NAV_ICONS.home],
    ['projects', 'مشاريعي', NAV_ICONS.projects],
    ['create', '', '+'],
    ['notifications', 'الإشعارات', NAV_ICONS.notifications],
    ['me', 'الملف الشخصي', NAV_ICONS.me]
  ];
  return `<nav class="nav">
    ${items.map(([key, label, ico]) => key === 'create'
      ? `<button data-action="create" data-magnetic><span class="plus">+</span></button>`
      : `<button data-nav="#/${key}" class="${active === key ? 'on' : ''}">
           <span class="ico">${ico}</span><span>${label}</span>
           ${key === 'notifications' ? `<span class="badge nav-badge" hidden></span>` : ''}
         </button>`).join('')}
  </nav>`;
}

// One inline SVG set for every icon in the interface: no emoji, so nothing
// depends on the device having an emoji font.
const P = {
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  wave: '<path d="M8.6 12.4V6.3a1.25 1.25 0 0 1 2.5 0v5.2M11.1 11.4V5.2a1.25 1.25 0 0 1 2.5 0v6.2M13.6 11.8V6.5a1.25 1.25 0 0 1 2.5 0v7M16.1 13.4v-1.6a1.25 1.25 0 0 1 2.5 0v4.4c0 2.7-2 4.8-4.7 4.8h-1c-1.6 0-2.8-.7-3.7-2.1l-2-3.2a1.35 1.35 0 0 1 2.2-1.6l1.2 1.4"/>',
  alignStart: '<path d="M4 6h16M4 12h10M4 18h13"/>',
  alignCenter: '<path d="M4 6h16M7 12h10M6 18h12"/>',
  alignEnd: '<path d="M4 6h16M10 12h10M7 18h13"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.2 2.1 1.8 3.5 1.8s2.5-.6 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  doc: '<path d="M6 3.5h7l5 5V20.5H6z"/><path d="M13 3.5v5h5"/><path d="M9 13h6M9 16.5h6"/>',
  note: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h9"/>',
  poll: '<path d="M5 20V10"/><path d="M12 20V4"/><path d="M19 20v-7"/>',
  chat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-4.2 3.4a.6.6 0 0 1-1-.5v-2.9H6.5a2 2 0 0 1-2-2z"/>',
  mic: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/>',
  pin: '<path d="M9 3.5h6l-1 5 3 3.5H7l3-3.5z"/><path d="M12 12v8"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.4 7"/><path d="M14 10a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  download: '<path d="M12 4v11"/><path d="M7.5 11l4.5 4.5L16.5 11"/><path d="M4.5 19.5h15"/>',
  print: '<path d="M7 9V4.5h10V9"/><rect x="4.5" y="9" width="15" height="7" rx="1.5"/><path d="M7 14h10v5.5H7z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h3.6l2 2.5h7.4a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  eye: '<path d="M2.5 12s3.6-6.5 9.5-6.5S21.5 12 21.5 12s-3.6 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  idea: '<path d="M9 17.5a5.5 5.5 0 1 1 6 0v1.5H9z"/><path d="M10 21h4"/>',
  question: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9"/><path d="M12 17.2v.1"/>',
  edit: '<path d="M4.5 19.5h4l10-10a2.4 2.4 0 0 0-3.4-3.4l-10 10z"/><path d="M13.5 7.5l3 3"/>',
  history: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4.5V9h4.5"/><path d="M12 8v4.5l3 1.8"/>',
  compare: '<path d="M8 4.5v15"/><path d="M4.5 8L8 4.5 11.5 8"/><path d="M16 19.5v-15"/><path d="M12.5 16L16 19.5 19.5 16"/>',
  comment: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6l-4 3.2v-3.2H6.5a2 2 0 0 1-2-2z"/><path d="M9 9.5h6"/>',
  restore: '<path d="M9 5.5L4.5 10 9 14.5"/><path d="M4.5 10h9a5.5 5.5 0 0 1 0 11H10"/>',
  calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M3.5 10h17"/><path d="M8 3.5v4M16 3.5v4"/>',
  sparkle: '<path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8z"/><path d="M18.5 16.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.5 2"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.2M12 18.3v2.2M4.9 7.9l1.9 1.1M17.2 15l1.9 1.1M4.9 16.1l1.9-1.1M17.2 9l1.9-1.1"/>',
  key: '<circle cx="8" cy="8" r="3.5"/><path d="M10.6 10.6L19 19"/><path d="M16 16l2-2M18.5 18.5l2-2"/>',
  users: '<circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 20c.9-3.3 3.2-5 6-5s5.1 1.7 6 5"/><path d="M16.5 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M17.5 15.4c1.7.6 2.8 2 3.2 4"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 4.5L7.5 12 15 19.5"/>',
  more: '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',
  bell: '<path d="M12 3.2a5 5 0 0 0-5 5v3.4L5.4 15h13.2L17 11.6V8.2a5 5 0 0 0-5-5Z"/><path d="M9.6 18a2.4 2.4 0 0 0 4.8 0"/>',
  home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M6 9.6V20h12V9.6"/>',
  projects: '<rect x="3.2" y="3.2" width="7.4" height="7.4" rx="2.2"/><rect x="13.4" y="3.2" width="7.4" height="7.4" rx="2.2"/><rect x="3.2" y="13.4" width="7.4" height="7.4" rx="2.2"/><rect x="13.4" y="13.4" width="7.4" height="7.4" rx="2.2"/>',
  user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c1.3-3.6 4-5.3 7.2-5.3s5.9 1.7 7.2 5.3"/>',
  ai: '<path d="M12 3.5l1.6 4.4 4.4 1.6-4.4 1.6L12 15.5l-1.6-4.4L6 9.5l4.4-1.6z"/><circle cx="17.5" cy="17.5" r="2.6"/>',
  phone2: '<path d="M6.5 4.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6.5a2 2 0 0 1 2-2z"/>',
  aiChat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-4.2 3.4a.6.6 0 0 1-1-.5v-2.9H6.5a2 2 0 0 1-2-2z"/>'
};
export function ico(name, size = 18) {
  const d = P[name] || P.doc;
  return `<svg class="ico-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}
// Maps the emoji that used to stand in for icons to the SVG set, so old markup
// renders the same everywhere.
const EMOJI = {
  '📝': 'doc', '💬': 'chat', '🎙': 'mic', '📌': 'pin', '🔗': 'link', '🗑': 'trash',
  '⬇︎': 'download', '🖨': 'print', '🔍': 'search', '🔎': 'search', '📁': 'folder',
  '🔒': 'lock', '💡': 'idea', '❓': 'question', '✏️': 'edit', '🕘': 'history',
  '⇄': 'compare', '↩︎': 'restore', '📅': 'calendar', '✨': 'sparkle', '⏱': 'clock',
  '⚙': 'gear', '🔑': 'key', '👥': 'users', '📲': 'phone', '📱': 'phone',
  '▦': 'projects', '☺': 'user', '🔔': 'bell', '➕': 'plus', '✓': 'check',
  '▶︎': 'mic', '⌂': 'home'
};
export function swapEmoji(html) {
  let out = html;
  for (const [emo, name] of Object.entries(EMOJI)) {
    if (out.includes(emo)) out = out.split(emo).join(ico(name));
  }
  return out;
}

// Emoji in markup become drawn icons everywhere, including markup written after
// the first render (room messages, search results, live updates). Nothing on
// screen depends on the device having an emoji font.
export function emojiSweep(root) {
  if (!root) return;
  const re = new RegExp('(' + Object.keys(EMOJI).map(e => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.nodeValue && re.test(n.nodeValue)) { re.lastIndex = 0; hits.push(n); }
    re.lastIndex = 0;
  }
  for (const n of hits) {
    const parts = n.nodeValue.split(re);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (EMOJI[part]) {
        const span = document.createElement('span');
        span.className = 'ico-inline';
        span.innerHTML = ico(EMOJI[part], 18);
        frag.appendChild(span);
      } else if (part) frag.appendChild(document.createTextNode(part));
    }
    n.parentNode.replaceChild(frag, n);
  }
}
export function emptyState(icon, title, text, action = '') {
  // Accepts a drawn icon name as well as an old emoji.
  const glyph = P[icon] ? ico(icon, 30) : swapEmoji(icon);
  return `<div class="empty"><div class="ico">${glyph}</div><h3>${esc(title)}</h3>
    <p class="small">${esc(text)}</p>${action}</div>`;
}
export function scroller() { return document.querySelector('.app > .scroll'); }
export function toTop() { const s = scroller(); if (s) s.scrollTop = 0; else window.scrollTo(0, 0); }
export function toEnd(smooth) {
  const s = scroller();
  if (s) { if (smooth && s.scrollTo) s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); else s.scrollTop = s.scrollHeight; }
  else window.scrollTo(0, document.body.scrollHeight);
}
export function bindNav(root = document) {
  els('[data-nav]', root).forEach(b => b.addEventListener('click', () => go(b.dataset.nav)));
}
export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select();
  document.execCommand('copy'); ta.remove();
  return Promise.resolve();
}
export function longPress(node, fn, ms = 450) {
  let timer = null;
  const start = (e) => { timer = setTimeout(() => { timer = null; fn(e); }, ms); };
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  node.addEventListener('touchstart', start, { passive: true });
  node.addEventListener('touchend', cancel);
  node.addEventListener('touchmove', cancel);
  node.addEventListener('mousedown', start);
  node.addEventListener('mouseup', cancel);
  node.addEventListener('mouseleave', cancel);
  node.addEventListener('contextmenu', e => { e.preventDefault(); fn(e); });
}
