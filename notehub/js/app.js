// NoteHub app shell: boot, router, login, home, projects, project page, admin.
import * as S from './store.js';
import * as U from './ui.js';
import { viewNote, viewNewNote, viewHistory, viewCompare } from './note.js';
import { viewRoom, bindRoom, repaintRoom } from './room.js';
import { viewNotifications, viewProfile, viewSettings, viewSearch, viewChanges, viewStatus } from './misc.js';
import * as M from './motion.js';
import { viewMeeting, openCreateMeeting } from './meeting.js';
import * as C from './cloud.js';
import * as L from './i18n.js';
import * as LOCK from './lock.js';

// A session that quietly dies used to leave the app showing an old screen with
// no hint that nothing was syncing. Say it, and offer the one tap that fixes it.
C.onAuthLost(() => {
  if (document.getElementById('auth-lost')) return;
  const bar = document.createElement('div');
  bar.id = 'auth-lost';
  bar.className = 'authlost';
  bar.innerHTML = '<span>انتهت الجلسة، والرسائل الجديدة مش بتوصل. سجّل الدخول تاني وكل حاجة هتترجع.</span>' +
    '<a class="btn sm" href="#/login" id="auth-lost-go">دخول</a>';
  document.body.appendChild(bar);
  const go = bar.querySelector('#auth-lost-go');
  if (go) go.addEventListener('click', () => { const b = document.getElementById('auth-lost'); if (b) b.remove(); });
});

function clearAuthLost() { const b = document.getElementById('auth-lost'); if (b) b.remove(); }

const root = document.getElementById('app');
const chan = ('BroadcastChannel' in window) ? new BroadcastChannel('notehub') : null;

export function announce() {
  if (chan) chan.postMessage({ type: 'change', at: Date.now() });
  U.updateBadge();
}

// ---------- theme ----------
export function applyTheme() {
  const t = S.theme();
  const dark = t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#16233F' : '#FFFFFF');
}

// iOS reports a layout viewport that can be shorter than the glass; the visual
// viewport is the screen the person is actually looking at. The shell is sized
// from it, so the tab bar ends at the real bottom edge.
// Some iOS standalone installs report env(safe-area-inset-*) as 0 while the
// webview is still inset from the glass: the header then paints under the clock
// and the tab bar stops above the bottom edge. Measure what env() actually
// resolves to, and when it says nothing, fall back to the status-bar height and
// to the gap between the screen and the viewport.
function fitInsets() {
  let sat = 0, sab = 0;
  try {
    const probe = document.createElement('div');
    probe.setAttribute('style', 'position:fixed;top:0;left:0;width:1px;height:1px;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)');
    document.body.appendChild(probe);
    const cs = getComputedStyle(probe);
    sat = parseFloat(cs.paddingTop) || 0;
    sab = parseFloat(cs.paddingBottom) || 0;
    probe.remove();
  } catch (e) {}
  // With the default status-bar style the page starts below the status bar and
  // iOS reports honest insets, so nothing is invented here: a 0 from env() now
  // means 0, and the status-bar zone is painted by iOS in the theme colour.
  const standalone = navigator.standalone === true;
  const root = document.documentElement.style;
  root.setProperty('--sat', sat + 'px');
  root.setProperty('--sab', sab + 'px');
  // Kept for the «حسابي» screen: one screenshot then says whether the phone is
  // reporting its insets or not, and how much shorter its viewport is.
  window.__nhInsets = {
    sat: Math.round(sat), sab: Math.round(sab),
    screenH: Math.round((window.screen && screen.height) || 0),
    innerH: Math.round(window.innerHeight || 0),
    standalone: navigator.standalone === true
  };
}

function fitShell() {
  const vv = window.visualViewport;
  const h = Math.round((vv && vv.height) || window.innerHeight || 0);
  if (h > 0) document.documentElement.style.setProperty('--app-h', h + 'px');
}
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitShell);
window.addEventListener('resize', () => { fitInsets(); fitShell(); });
window.addEventListener('orientationchange', () => setTimeout(fitShell, 120));
fitInsets();
fitShell();

// ---------- router ----------
function parse() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  return { seg: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
}

function page(content, active) {
  return content + U.navHTML(active);
}

// The screen a locked device sees. One tap, the phone's own fingerprint or face.
function viewLock() {
  return `<div class="lockwrap">
    <div class="lockbox">
      <img src="./icons/logo.svg" alt="" width="64" height="64">
      <h1>NoteHub مقفول</h1>
      <p class="small muted">افتح ببصمة الإصبع أو بوش الوش.</p>
      <button class="btn orange wide" id="lock-go">افتح</button>
      <button class="btn ghost sm" id="lock-out" style="margin-top:10px">تسجيل الخروج من الجهاز</button>
      <p class="tiny muted" id="lock-msg" style="margin-top:10px"></p>
    </div>
  </div>`;
}
function bindLock(r) {
  const go = r.querySelector('#lock-go');
  const msg = r.querySelector('#lock-msg');
  const ask = async () => {
    go.disabled = true;
    if (msg) msg.textContent = '';
    const ok = await LOCK.unlock();
    go.disabled = false;
    if (ok) { window.__nhRender(); return; }
    if (msg) msg.textContent = 'ما فتحش. جرّب تاني.';
  };
  if (go) go.addEventListener('click', ask);
  const out = r.querySelector('#lock-out');
  if (out) out.addEventListener('click', async () => { LOCK.markClosed(); await S.logout(); U.go('#/login'); });
  // No automatic prompt: the phone only opens the fingerprint pad from a tap,
  // and Safari refuses the request without one.
}

function requireUser() {
  if (!S.currentUser()) { U.go(S.isSetupNeeded() && !navigator.onLine ? '#/setup' : '#/login'); return false; }
  return true;
}


// A teammate's change arrived from the server. Repaint so it shows up without a
// manual reload, but never under the user's hands: skip while a sheet is open or
// while a paragraph/field is being edited, and keep the reading position.
function repaintFromRemote() {
  // In the discussion room only the message list is redrawn, so an open
  // keyboard, a sheet or a half-written message never blocks an incoming one.
  // This check comes before the sheet guard on purpose: a sheet left open used
  // to stop the room from updating at all.
  const room = location.hash.match(/^#\/project\/([^?]+)\?tab=room/);
  if (room && repaintRoom(room[1])) return;
  if (document.querySelector('.sheet-back')) return;
  const a = document.activeElement;
  if (a) {
    if (a.isContentEditable && a.dataset.dirty === '1') return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  }
  const box = U.scroller();
  const y = box ? box.scrollTop : window.scrollY;
  render().then(() => { const b = U.scroller(); if (b) b.scrollTop = y; else window.scrollTo(0, y); }).catch(() => {});
}

async function render() {
  window.__nhRouteAt = Date.now();
  applyTheme();
  const { seg, q } = parse();
  const route = seg[0] || 'home';
  let out = { html: '' };

  if (route === 'setup') {
    // Accounts are made by the owner. The setup form only exists for a device
    // that has never been online and has no copy of the team on it.
    out = ((navigator.onLine && localStorage.getItem('nh.setup_ok') !== '1') || !S.isSetupNeeded())
      ? { html: page(U.topBar('تهيئة الجهاز', { back: '#/login' }) + `<div class="page">${U.emptyState('lock', 'الحسابات يعملها المسؤول', 'مفيش إنشاء حساب من هنا. كلّم بيتر وهو يعمل لك حساب ويديك اسم المستخدم وكلمة المرور.')}</div>`, 'home') }
      : viewSetup();
  }
  else if (route === 'welcome') out = viewWelcome();
  else if (route === 'login') out = viewLogin();
  else {
    if (!requireUser()) return;
    // A device with the fingerprint lock on asks for it before anything opens.
    if (LOCK.needsUnlock()) { root.innerHTML = viewLock(); bindLock(root); return; }
    switch (route) {
      case 'home': out = viewHome(); break;
      case 'projects': out = viewProjects(); break;
      case 'project': out = viewProject(seg[1], q.get('tab') || 'notes', q.get('folder') || null); S.markProjectSeen(seg[1]); break;
      case 'note':
        if (seg[2] === 'history') out = viewHistory(seg[1], seg[3]);
        else if (seg[2] === 'compare') out = viewCompare(seg[1], seg[3], seg[4]);
        else out = viewNote(seg[1]);
        break;
      case 'new-note': out = viewNewNote(q.get('project'), q.get('folder')); break;
      case 'new-project': out = viewNewProject(); break;
      case 'admin': out = viewAdmin(); break;
      case 'add-user': out = viewAddUser(); break;
      case 'meeting': out = viewMeeting(seg[1], seg[2]); { const mt = S.meeting(seg[1]); if (mt) S.markProjectSeen(mt.projectId); } break;
      case 'notifications': out = viewNotifications(); break;
      case 'me': out = viewProfile(); break;
      case 'settings': out = viewSettings(); break;
      case 'join': out = viewJoin(seg[1]); break;
      case 'search': out = viewSearch(); break;
      case 'changes': out = viewChanges(); break;
      case 'status': out = viewStatus(); break;
      default: out = viewHome();
    }
  }

  // The "still uploading" strip lives inside the app box, and the line below
  // replaces everything inside it. That took the strip off the screen for a
  // frame and then put it back, so the page under it moved down and up on every
  // screen change: the dip Peter sees when he opens a project and comes back.
  // Carry the same node across the swap instead, so its height never changes.
  const strip = root.querySelector('#syncbar');
  root.innerHTML = '<div class="scroll">' + U.swapEmoji(out.html) + '</div>';
  if (strip) root.insertBefore(strip, root.firstChild);
  U.bindNav(root);
  U.els('[data-action="create"]', root).forEach(b => b.addEventListener('click', openCreateSheet));
  if (out.mount) out.mount(root);
  U.emojiSweep(root);
  L.translate(root);
  // Some screens fill in after their data arrives; translate that too.
  setTimeout(() => { if (document.documentElement.dir === 'ltr') L.translate(root); }, 700);
  U.updateBadge();
  U.paintSync(root);
  M.motion(root);
  U.toTop();
  // The project tabs scroll sideways on a phone; bring the open tab into view
  // so it never sits half off the edge.
  const onTab = root.querySelector('.tabs .tab.on');
  if (onTab && onTab.scrollIntoView) { try { onTab.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
  // Any screen that shows a project needs the signed link for its photo. Sign
  // what is missing, then repaint once.
  if (!window.__coverPass && S.state.projects.some(p => p.photo && !C.coverUrlNow(p.photo))) {
    window.__coverPass = true;
    C.ensureCoverLinks(S.state.projects).then(ok => { if (ok) render(); }).catch(() => {});
  }
}

window.__nhRender = render;
// The switch: one tap pins the theme on this device; until then the phone's own
// setting decides. The screen is redrawn so the sky and the icon follow.
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-theme-toggle]');
  if (!b) return;
  S.setTheme(themeNowDark() ? 'light' : 'dark');
  applyTheme();
  render();
});
function themeNowDark() { return document.documentElement.dataset.theme === 'dark'; }
U.watchSync();
window.__nhTaskSheet = openTaskSheet;
window.addEventListener('hashchange', render);
window.addEventListener('pointerdown', U.unlockAudio, { once: true });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.theme() === 'auto') applyTheme(); });

if (chan) {
  chan.onmessage = async (e) => {
    if (!e.data || e.data.type !== 'change') return;
    const before = S.unreadCount();
    await S.load();
    const after = S.unreadCount();
    if (after > before && S.currentUser()) { U.chime('note'); U.toast('وصل جديد في NoteHub'); }
    render();
  };
}

// ---------- setup + login ----------
function authShell(inner) {
  return `<div class="auth">
    <div class="logo">
      ${logoLockup()}
      <div class="sub">نظّم أفكارنا ونحقّق المزيد</div>
    </div>
    ${inner}
  </div>`;
}

// The first screen: logo, name, the promise, and a loading line — over a light
// sky with a soft skyline and the Italian ribbon, like the approved design.
function showSplash() {
  if (document.getElementById('splash')) return;
  const el = document.createElement('div');
  el.id = 'splash';
  el.innerHTML = `
    <div class="splash-sky"></div>
    <img class="splash-city" src="./icons/duomo.svg" alt="">
    <div class="splash-flag"><i></i><i></i><i></i></div>
    <div class="splash-in">
      ${logoLockup('splash-logo')}
      <div class="splash-tag">معاً.. ننظّم أفكارنا ونحقّق المزيد</div>
      <div class="splash-load"><span class="spin"></span><span>جاري التحميل…</span></div>
    </div>`;
  document.body.appendChild(el);
}
const SPLASH_MIN_MS = 1200;   // long enough to read the name, short enough not to wait
const splashStarted = Date.now();
function hideSplash() {
  const el = document.getElementById('splash');
  if (!el) return;
  const left = Math.max(0, SPLASH_MIN_MS - (Date.now() - splashStarted));
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, left);
}

// Three short slides the first time this device opens the app.
function viewWelcome() {
  const slides = [
    { icon: 'projects', img: './icons/welcome-1.svg', title: 'كل مشروع في مكانه', text: 'مشاريع بألوان وأيقونات، وملاحظات مرتبة جوه كل مشروع، وتقدر توصل لأي حاجة في ثانية.' },
    { icon: 'users', img: './icons/welcome-2.svg', title: 'شغل الفريق مع بعض', text: 'كل واحد بيكتب بكلماته، ومحدش يعدّل كلام غيره. غرفة نقاش لكل مشروع، نص وصوت.' },
    { icon: 'history', img: './icons/welcome-3.svg', title: 'مفيش حاجة بتضيع', text: 'كل تعديل بيتسجل باسم صاحبه ووقته، وتقدر تقارن الإصدارات وترجع لأي نسخة.' }
  ];
  return {
    html: `<div class="welcome">
      ${slides.map((s, i) => `<div class="wslide ${i === 0 ? 'on' : ''}" data-slide="${i}">
        ${s.img ? `<img class="wimg" src="${s.img}" alt="">` : `<div class="wico">${U.ico(s.icon, 34)}</div>`}
        <h2>${s.title}</h2>
        <p class="small muted">${s.text}</p>
      </div>`).join('')}
      <div class="wdots">${slides.map((_, i) => `<i class="${i === 0 ? 'on' : ''}" data-dot="${i}"></i>`).join('')}</div>
      <button class="btn orange" id="w-next">التالي</button>
      <button class="btn ghost" id="w-skip" style="margin-top:8px">تخطي</button>
    </div>`,
    mount(r) {
      let i = 0;
      const paint = () => {
        U.els('.wslide', r).forEach((s, k) => s.classList.toggle('on', k === i));
        U.els('.wdots i', r).forEach((d, k) => d.classList.toggle('on', k === i));
        U.el('#w-next', r).textContent = i === 2 ? 'ابدأ الآن' : 'التالي';
      };
      U.el('#w-next', r).addEventListener('click', () => {
        if (i < 2) { i++; paint(); return; }
        localStorage.setItem('nh.onboarded', '1'); U.go('#/login');
      });
      U.el('#w-skip', r).addEventListener('click', () => { localStorage.setItem('nh.onboarded', '1'); U.go('#/login'); });
    }
  };
}
function logoMark(cls = 'mark') {
  return `<img class="${cls}" src="./icons/mark.svg" alt="NoteHub" width="76" height="64">`;
}
function logoLockup(cls = 'lockup') {
  // The wordmark is navy, so the dark theme needs the light copy of it.
  const dark = document.documentElement.dataset.theme === 'dark';
  return `<img class="${cls}" src="./icons/${dark ? 'logo-dark' : 'logo'}.svg" alt="NoteHub" width="220" height="226">`;
}

function viewSetup() {
  return {
    html: authShell(`<div class="card">
      <h2 style="margin-bottom:6px">الخطوة الأولى</h2>
      <p class="small muted" style="margin-bottom:14px">أنت منشئ الحسابات الوحيد. ابدأ بحسابك، وبعده تُنشئ حسابات الفريق من لوحة التحكم.</p>
      <div class="field"><label>اسمك</label><input class="input" id="su-name" autocomplete="name" placeholder="بيتر عياد"></div>
      <div class="field"><label>اسم المستخدم</label><input class="input" id="su-user" autocomplete="username" placeholder="peter" dir="ltr"></div>
      <div class="field"><label>كلمة المرور</label><input class="input" id="su-pass" type="password" autocomplete="new-password" placeholder="12 حرفاً على الأقل"></div>
      <div class="field"><label>تأكيد كلمة المرور</label><input class="input" id="su-pass2" type="password" autocomplete="new-password"></div>
      <div id="su-err"></div>
      <button class="btn orange" id="su-go">إنشاء الحساب والبدء</button>
      <p class="note" style="margin-top:12px">يعمل التطبيق من هذا الرابط — أضفه إلى شاشتك الرئيسية.</p>
    </div>`),
    mount(r) {
      U.el('#su-go', r).addEventListener('click', async () => {
        const name = U.el('#su-name', r).value.trim();
        const username = U.el('#su-user', r).value.trim();
        const pass = U.el('#su-pass', r).value;
        const pass2 = U.el('#su-pass2', r).value;
        const err = U.el('#su-err', r);
        if (!name || !username) return err.innerHTML = `<div class="err">اكتب الاسم واسم المستخدم.</div>`;
        if (!/^[a-z0-9._-]{3,}$/i.test(username)) return err.innerHTML = `<div class="err">اسم المستخدم حروف إنجليزية وأرقام فقط، 3 أحرف على الأقل.</div>`;
        if (pass.length < 8) return err.innerHTML = `<div class="err">كلمة المرور 8 أحرف على الأقل.</div>`;
        if (pass !== pass2) return err.innerHTML = `<div class="err">كلمتا المرور غير متطابقتين.</div>`;
        await S.setupOwner({ name, username, password: pass });
        announce();
        U.go('#/home');
      });
    }
  };
}

function viewLogin() {
  return {
    html: authShell(`<div class="card">
      <div class="login-head"><h2>مرحباً بعودتك</h2><p class="small muted">أهلاً بك في NoteHub</p></div>
      <div class="field"><label>اسم المستخدم</label><div class="input-ico">${U.ico('users', 17)}<input class="input" id="li-user" autocomplete="username" dir="ltr" placeholder="اسم المستخدم"></div></div>
      <div class="field"><label>كلمة المرور</label><div class="input-ico">${U.ico('lock', 17)}<input class="input" id="li-pass" type="password" autocomplete="current-password" placeholder="كلمة المرور"><button class="eye" id="li-eye" type="button" aria-label="إظهار كلمة المرور">${U.ico('eye', 17)}</button></div></div>
      <label class="check-row" style="border:0;padding:0 0 6px"><span class="check ${localStorage.getItem('nh.remember') ? 'on' : ''}" id="li-remember">${localStorage.getItem('nh.remember') ? U.ico('check', 14) : ''}</span>
        <span class="grow small">تذكّرني على هذا الجهاز</span></label>
      <div id="li-err"></div>
      <button class="btn navy" id="li-go">دخول</button>
      <p class="note" style="margin-top:14px">لا يوجد تسجيل ذاتي — الحسابات ينشئها المسؤول ويُسلّمها لك.</p>
      <p class="note"><a href="#" id="li-forgot" style="color:#FFC178">نسيت كلمة المرور؟</a></p>
    </div>
    ${((!navigator.onLine || localStorage.getItem('nh.setup_ok') === '1') && S.isSetupNeeded()) ? `<p class="note">أول تشغيل بدون إنترنت؟ <a href="#/setup" style="color:#FFC178">تهيئة الجهاز</a></p>` : ''}`),
    mount(r) {
      // Remembering is a convenience on this device only: the username stays,
      // the password never does.
      const remembered = localStorage.getItem('nh.remember_user');
      if (remembered && !U.el('#li-user', r).value) U.el('#li-user', r).value = remembered;
      const rem = U.el('#li-remember', r);
      if (rem) rem.addEventListener('click', () => {
        const on = !rem.classList.contains('on');
        rem.classList.toggle('on', on);
        rem.innerHTML = on ? U.ico('check', 14) : '';
        localStorage.setItem('nh.remember', on ? '1' : '');
        if (!on) localStorage.removeItem('nh.remember_user');
      });
      const eye = U.el('#li-eye', r);
      if (eye) eye.addEventListener('click', () => {
        const f = U.el('#li-pass', r);
        f.type = f.type === 'password' ? 'text' : 'password';
      });
      const forgot = U.el('#li-forgot', r);
      if (forgot) forgot.addEventListener('click', (e) => {
        e.preventDefault();
        U.openSheet(`<h2>نسيت كلمة المرور</h2>
          <p class="small muted">الحسابات هنا يعملها المسؤول، فمفيش استرجاع تلقائي. كلّم بيتر وهو يعمل لك كلمة مرور جديدة من لوحة التحكم، وتدخل بيها.</p>
          <button class="btn" id="fg-ok" style="margin-top:10px">تمام</button>`, (sheet) => {
          sheet.querySelector('#fg-ok').addEventListener('click', () => U.closeSheet());
        });
      });
      const submit = async () => {
        const err = U.el('#li-err', r);
        err.innerHTML = '';
        const username = U.el('#li-user', r).value.trim();
        const pass = U.el('#li-pass', r).value;
        let res = null;
        if (navigator.onLine) {
          try {
            const s = await C.signIn(username, pass);
            // Anything written while the old session was dead goes up first, so
            // a message he typed before signing out is never lost.
            await C.flushAll().catch(() => {});
            const rows = C.toLocal(await C.pull());
            C.suspend(true);
            await S.applyCloudRows(rows, await C.outboxIds());
            C.suspend(false);
            C.hookWrites();
            C.startSync(async (data) => {
              C.suspend(true);
              const rows = C.toLocal(data);
              const queued = await C.outboxIds();
              await S.applyCloudRows(rows, queued);
              await S.pruneToServer(rows, queued);
              C.suspend(false);
              S.retryAudioUploads().catch(() => {});
              repaintFromRemote();
            });
            clearAuthLost();
            const me = S.state.users.find(u => u.id === s.user.id);
            if (me && me.disabled) { await C.signOut(); res = { error: 'هذا الحساب موقوف. كلّم المشرف.' }; }
            else {
              if (me) await S.rememberPassword(me.id, pass);
              res = me ? { user: S.setSession(me.id) } : { error: 'الحساب على الخادم لكن لا ملف مستخدم له. كلّم المشرف.' };
            }
          } catch (e) {
            // no connection to the server: fall back to the copy on this device
            res = await S.login(username, pass);
          }
        } else {
          res = await S.login(username, pass);
        }
        if (!res || res.error) {
          err.innerHTML = `<div class="err">${U.esc((res && res.error) || 'تعذّر الدخول')}</div>`;
          return;
        }
        U.unlockAudio();
        announce();
        if (localStorage.getItem('nh.remember')) {
          const uname = U.el('#li-user', r).value.trim();
          if (uname) localStorage.setItem('nh.remember_user', uname);
        }
        C.beat().catch(() => {});
        const pending = localStorage.getItem('nh.join_pending');
        U.go(pending ? '#/join/' + pending : '#/home');
      };
      U.el('#li-go', r).addEventListener('click', submit);
      U.el('#li-pass', r).addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    }
  };
}

// ---------- home ----------
function arCount(n, one, two, many) {
  const num = new Intl.NumberFormat('ar-EG').format(n);
  if (n === 1) return one;
  if (n === 2) return two;
  return num + ' ' + many;
}

// ---------- home ----------
// The approved screen: greeting over the sky, a floating projects card, the
// filter chips, two project tiles, the next projects as rows, the activity
// feed and the room card. Everything below reads the real store.
let homeFilter = 'all';

function homeFeed(projects) {
  const ids = new Set(projects.map(p => p.id));
  const rows = [];
  for (const n of S.state.notes) {
    if (n.deletedAt || !ids.has(n.projectId)) continue;
    const edited = (n.updatedAt || 0) - (n.createdAt || 0) > 4000;
    rows.push({ kind: 'notes', userId: n.createdBy, text: edited ? 'عدّل ملاحظة' : 'أضاف ملاحظة', title: n.title, at: n.updatedAt || n.createdAt });
  }
  for (const t of (S.state.tasks || [])) {
    if (!ids.has(t.projectId)) continue;
    rows.push({ kind: 'tasks', userId: t.createdBy || t.assigneeId, text: 'أضاف مهمة', title: t.title, at: t.createdAt || 0 });
  }
  for (const m of (S.state.meetings || [])) {
    if (!ids.has(m.projectId)) continue;
    rows.push({ kind: 'meetings', userId: m.createdBy, text: 'جدول اجتماع', title: m.title, at: m.at || m.createdAt || 0 });
  }
  for (const m of S.state.messages) {
    if (!ids.has(m.projectId)) continue;
    const p = projects.find(x => x.id === m.projectId);
    rows.push({ kind: 'room', userId: m.userId, text: 'كتب في الغرفة', title: (p ? p.name + ' · ' : '') + String(m.text || '').slice(0, 26), at: m.at });
  }
  return rows.filter(r => r.at).sort((a, b) => b.at - a.at);
}

function viewHome() {
  const me = S.currentUser();
  const projects = S.myProjects();
  const notes = S.state.notes.filter(n => !n.deletedAt && projects.some(p => p.id === n.projectId));
  const feed = homeFeed(projects);
  const shown = homeFilter === 'all' ? feed : feed.filter(r => r.kind === homeFilter);
  const unread = S.unreadCount();

  // the two projects touched most recently get a tile, the next ones a row
  const ranked = projects.slice().sort((a, b) => {
    const sa = S.projectStats(a).last, sb = S.projectStats(b).last;
    return (sb || 0) - (sa || 0);
  });
  const tiles = ranked.slice(0, 2);
  const rows = ranked.slice(2, 3);

  // the room card follows the newest message in any project the user is in
  let room = null;
  for (const p of projects) {
    const ms = S.roomMessages(p.id);
    const last = ms[ms.length - 1];
    if (last && (!room || last.at > room.last.at)) room = { p, last, count: ms.length };
  }

  const chips = [['all', 'الكل'], ['notes', 'ملاحظات'], ['tasks', 'مهام'], ['meetings', 'اجتماعات']];

  const tile = (p) => {
    const st = S.projectStats(p);
    return `<button class="htile" style="background:${p.color}" data-nav="#/project/${p.id}">
      <span class="htile-ico">${U.ico(p.icon || 'doc', 22)}</span>
      <b class="htile-name">${U.esc(p.name)}</b>
      <span class="htile-sub">${st.notes ? arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات') : 'لا ملاحظات لسه'}</span>
    </button>`;
  };
  const row = (p) => {
    const st = S.projectStats(p);
    return `<button class="hrow-p card" data-nav="#/project/${p.id}">
      <span class="hrow-ico" style="background:${p.color}1F;color:${p.color}">${U.ico(p.icon || 'doc', 20)}</span>
      <span class="grow">
        <b class="hrow-name">${U.esc(p.name)}</b>
        <span class="hrow-sub">${st.notes ? arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات') : 'لا ملاحظات لسه'}</span>
      </span>
      <span class="hrow-go">‹</span>
    </button>`;
  };
  const feedRow = (a) => {
    const u = S.user(a.userId);
    const initial = u ? (u.name || '؟').trim().charAt(0) : '؟';
    const hue = u && u.avatar === 'woman' ? 'blue' : (u && u.avatar === 'man' ? 'orange' : 'navy');
    return `<div class="hfeed-row">
      <span class="hfeed-av ${hue}">${U.esc(initial)}</span>
      <span class="grow">
        <span class="hfeed-t"><b>${U.esc(u ? u.name : '')}</b> ${U.esc(a.text)}</span>
        <span class="hfeed-s">${U.esc(a.title)} · ${S.fmtWhen(a.at)}</span>
      </span>
    </div>`;
  };

  const body = `
  <div class="hero2 home-hero">
    <div class="h-scene">${U.sceneSVG(190)}</div>
    <div class="hrow">
      <button class="iconbtn navy" data-nav="#/notifications" style="position:relative" aria-label="الإشعارات">${U.bellIcon}
        ${unread ? `<span class="badge red" style="position:absolute;top:-3px;inset-inline-end:-3px">${unread}</span>` : ''}
      </button>
      <span class="grow"></span>
      ${U.themeBtn()}
    </div>
    <div class="greet greet2">
      <p class="gsub">${greeting()}</p>
      <h1>${U.esc(me.name.split(' ')[0])}</h1>
    </div>
  </div>
  <div class="page home-page">
    <button class="hsum" data-nav="#/projects">
      <span class="hsum-t"><b>مشاريع</b><em>${notes.length ? arCount(notes.length, 'ملاحظة واحدة مفتوحة', 'ملاحظتان مفتوحتان', 'ملاحظات مفتوحة') : 'مفيش ملاحظات مفتوحة'}</em></span>
      <span class="hsum-n">${new Intl.NumberFormat('ar-EG').format(projects.length)}</span>
      <span class="hsum-go">‹</span>
    </button>

    <div class="hchips">${chips.map(([k, label]) => `<button class="chip ${homeFilter === k ? 'on' : ''}" data-hfilter="${k}">${label}</button>`).join('')}</div>

    ${tiles.length ? `<div class="htiles">${tiles.map(tile).join('')}</div>` : ''}
    ${rows.length ? `<div class="hrowlist">${rows.map(row).join('')}</div>` : ''}
    ${!projects.length ? U.emptyState('▦', 'لا مشروع بعد', 'أنشئ أول مشروع وابدأ بملاحظة.', `<button class="btn orange" data-nav="#/new-project" style="margin-top:14px">مشروع جديد</button>`) : ''}

    <div class="card hact">
      <div class="hact-head"><b>آخر النشاط</b><button class="seeall" id="hact-all">الكل</button></div>
      ${shown.length ? shown.slice(0, 2).map(feedRow).join('') : '<p class="small muted" style="padding:8px 2px">مفيش نشاط في القسم ده لسه.</p>'}
    </div>

    ${room ? `<button class="hroom card" data-nav="#/project/${room.p.id}?tab=room">
      <span class="hroom-ico">${U.ico('chat', 20)}</span>
      <span class="grow"><b class="hroom-t">غرفة ${U.esc(room.p.name)}</b>
        <span class="hroom-s">${U.esc(S.userName(room.last.userId))}: ${U.esc(String(room.last.text || '').slice(0, 46))}</span></span>
      <span class="hroom-mic">${U.ico('mic', 19)}</span>
    </button>` : ''}
  </div>`;
  return {
    html: page(body, 'home'),
    mount(r) {
      U.els('[data-hfilter]', r).forEach(b => b.addEventListener('click', () => {
        homeFilter = b.dataset.hfilter;
        if (window.__nhRender) window.__nhRender();
      }));
      const all = U.el('#hact-all', r);
      if (all) all.addEventListener('click', () => {
        U.openSheet(`<h2>آخر النشاط</h2>
          <div style="max-height:60vh;overflow:auto">${(homeFilter === 'all' ? feed : shown).slice(0, 30).map(feedRow).join('') || '<p class="small muted">مفيش نشاط لسه.</p>'}</div>`);
      });
    }
  };
}

// One project: go straight to the form. Several: ask which project first.
function pickProjectForMeeting() {
  const projects = S.myProjects();
  if (!projects.length) return U.toast('لا مشروع بعد');
  if (projects.length === 1) { openCreateMeeting(projects[0].id, () => render()); return; }
  U.openSheet(`<h2>اجتماع جديد</h2>
    <p class="small muted" style="margin-bottom:10px">في أي مشروع؟</p>
    ${projects.map(p => `<button class="menu-item" data-mt-proj="${p.id}">${U.projectDot(p)}<span class="grow">${U.esc(p.name)}</span></button>`).join('')}`,
  (sheet) => {
    sheet.querySelectorAll('[data-mt-proj]').forEach(b => b.addEventListener('click', () => {
      U.closeSheet();
      openCreateMeeting(b.dataset.mtProj, () => render());
    }));
  });
}

// The project's own photo when it has one, otherwise the drawn cover.
function projPhoto(p) { return p && p.photo ? C.coverUrlNow(p.photo) : ''; }

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'سهرة موفقة';
  if (h < 12) return 'صباح الخير';
  if (h < 17) return 'نهارك سعيد';
  return 'مساء الخير';
}
// The two-column coloured cards are the approved design; until he signs off on
// it the home keeps the list card it shipped with.
const NEW_HOME_CARDS = true;

function projectCard(p) {
  if (!NEW_HOME_CARDS) {
    const st = S.projectStats(p);
    return `<button class="tile" data-nav="#/project/${p.id}">
      ${U.projectDot(p)}
      <div class="grow">
        <div class="row between"><b class="ellipsis">${U.esc(p.name)}</b></div>
        <div class="small muted ellipsis">${U.esc(p.desc || '')}</div>
        <div class="pill-row" style="margin-top:6px">
          <span class="chip">${st.notes ? arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات') : 'لا ملاحظات'}</span>
          <span class="chip">${arCount(st.members, 'عضو واحد', 'عضوان', 'أعضاء')}</span>
          <span class="chip">${st.last ? S.fmtWhen(st.last) : 'جديد'}</span>
        </div>
      </div>
    </button>`;
  }
  return coloredProjectCard(p);
}

function coloredProjectCard(p) {
  const st = S.projectStats(p);
  const faces = (p.memberIds || []).slice(0, 3).map(S.user).filter(Boolean);
  return `<button class="hcard" data-nav="#/project/${p.id}">
    <span class="hc-top" style="background:${p.color}">
      <span class="hc-ico">${U.ico(p.icon || 'doc', 30)}</span>
      <span class="hc-name">${U.esc(p.name)}</span>
    </span>
    <span class="hc-foot" style="background:${p.color}1A">
      <span class="hc-count">${arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات')}</span>
      <span class="hc-avs">${faces.map(u => U.avatar(u, 'xs')).join('')}<span class="hc-plus">${U.ico('plus', 12)}</span></span>
    </span>
  </button>`;
}
function noteRow(n) {
  const p = S.project(n.projectId);
  const cover = projPhoto(p) || S.coverSrc(p || {});
  return `<button class="note-item" data-nav="#/note/${n.id}">
    ${cover ? `<img class="note-thumb" src="${cover}" alt="">` : ''}
    <div class="grow">
      <div class="row" style="gap:6px"><b class="ellipsis">${U.esc(n.title)}</b>${n.pinned ? '<span class="pin">📌</span>' : ''}</div>
      <div class="small muted ellipsis">${U.esc(p ? p.name : '')} · ${n.paragraphs.length} فقرة · ${S.fmtWhen(n.updatedAt)}</div>
    </div>
    <span class="muted">›</span>
  </button>`;
}
function activityRow(a) {
  const u = S.user(a.userId);
  return `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">
    ${U.avatar(u, 'sm')}
    <div class="grow"><div class="small"><b>${U.esc(u ? u.name : '')}</b> ${U.esc(a.text)}</div>
    <div class="tiny muted">${S.fmtWhen(a.at)}</div></div>
  </div>`;
}

// ---------- projects ----------
// One project as a row in the list: the colour is a spine and a small square,
// the name carries the hierarchy, and one muted line says what is inside.
function projectRow(p) {
  const st = S.projectStats(p);
  const faces = (p.memberIds || []).slice(0, 3).map(S.user).filter(Boolean);
  const meta = [
    st.notes ? arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات') : 'لا ملاحظات',
    arCount(st.members, 'عضو واحد', 'عضوان', 'أعضاء'),
    st.last ? 'آخر تعديل ' + S.fmtWhen(st.last) : 'جديد'
  ].join(' · ');
  return `<button class="prow" data-nav="#/project/${p.id}" style="--c:${p.color}">
    <span class="prow-sq">${U.ico(p.icon || 'doc', 19)}</span>
    <span class="prow-g"><span class="prow-nm ellipsis">${U.esc(p.name)}</span><span class="prow-mt ellipsis">${U.esc(meta)}</span></span>
    <span class="prow-faces">${faces.map(u => U.avatar(u, 'xs')).join('')}</span>
    <span class="prow-ch">‹</span>
  </button>`;
}

function viewProjects() {
  const projects = S.myProjects();
  const body = `${U.topBar('مشاريعي')}
  <div class="page pscreen">
    <button class="psearch" data-nav="#/search"><span>بحث في المشاريع</span>${U.ico('search', 17)}</button>
    ${projects.length ? `<div class="pcount"><b>${arCount(projects.length, 'مشروع واحد', 'مشروعان', 'مشاريع')}</b>${S.can('createProject') ? '<button class="pnew" data-nav="#/new-project">+ مشروع جديد</button>' : ''}</div>` : ''}
    ${projects.length ? `<div class="plist">${projects.map(projectRow).join('')}</div>`
      : U.emptyState('▦', 'لا مشروع بعد', S.can('createProject') ? 'أنشئ أول مشروع للفريق.' : 'المشرف لم يضفك إلى مشروع بعد.',
        S.can('createProject') ? `<button class="btn orange" data-nav="#/new-project" style="margin-top:14px">مشروع جديد</button>` : '')}
  </div>`;
  return { html: page(body, 'projects') };
}

function viewNewProject() {
  if (!S.can('createProject')) return { html: page(U.topBar('مشروع جديد', { back: '#/projects' }) + `<div class="page">${U.emptyState('🔒', 'غير مسموح', 'إنشاء المشاريع للمسؤول فقط.')}</div>`, 'projects') };
  const others = S.state.users.filter(u => !u.isAI);
  return {
    html: page(`${U.topBar('مشروع جديد', { back: '#/projects' })}
    <div class="page">
      <div class="card">
        <div class="field"><label>اسم المشروع</label><input class="input" id="p-name" placeholder="خطة إيطاليا"></div>
        <div class="field"><label>وصف مختصر</label><input class="input" id="p-desc" placeholder="خطة تعلم اللغة والسفر"></div>
        <div class="field"><label>لون المشروع</label>
          <div class="swatches" id="p-colors">${S.COLORS.map((c, i) => `<button class="swatch ${i === 0 ? 'on' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}</div>
        </div>
        <div class="field"><label>غلاف المشروع</label>
          <div class="covers" id="p-covers">${S.COVERS.map((c, i) => `<button class="cover-pick ${i === 0 ? 'on' : ''}" data-cover="${c}">${c ? `<img src="./icons/cover-${c}.svg" alt="">` : '<span class="none">بدون</span>'}</button>`).join('')}</div>
        </div>
        <div class="field"><label>بنر المشروع</label>
          <div class="banners" id="p-banners">${S.BANNERS.map((b, i) => `<button class="bn-pick banner bn-${b} ${i === 0 ? 'on' : ''}" data-banner="${b}" style="background-color:${S.COLORS[0]}" aria-label="${b}"></button>`).join('')}</div>
        </div>
        <div class="field"><label>أيقونة المشروع</label>
          <div class="icons-grid" id="p-icons">${S.ICONS.map((ic, i) => `<button class="${i === 0 ? 'on' : ''}" data-icon="${ic}">${U.ico(ic, 20)}</button>`).join('')}</div>
        </div>
        <div class="field"><label>الأعضاء</label>
          ${others.map(u => `<label class="check-row"><span class="check" data-uid="${u.id}"></span>${U.avatar(u, 'sm')}<span class="grow">${U.esc(u.name)}</span><span class="chip">${S.ROLES[u.role].ar}</span></label>`).join('')}
        </div>
        <p class="small muted">أنت المسؤول عن المشروع تلقائياً.</p>
        <button class="btn orange" id="p-save" style="margin-top:12px">إنشاء المشروع</button>
      </div>
    </div>`, 'projects'),
    mount(r) {
      let color = S.COLORS[0], icon = S.ICONS[0], banner = S.BANNERS[0], cover = '';
      U.on('[data-color]', 'click', e => {
        U.els('[data-color]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); color = e.currentTarget.dataset.color;
        U.els('[data-banner]', r).forEach(b => { b.style.backgroundColor = color; });
      }, r);
      U.on('[data-banner]', 'click', e => {
        U.els('[data-banner]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); banner = e.currentTarget.dataset.banner;
      }, r);
      U.on('[data-cover]', 'click', e => {
        U.els('[data-cover]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); cover = e.currentTarget.dataset.cover;
      }, r);
      U.on('[data-icon]', 'click', e => {
        U.els('[data-icon]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); icon = e.currentTarget.dataset.icon;
      }, r);
      U.on('[data-cover]', 'click', e => {
        U.els('[data-cover]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); cover = e.currentTarget.dataset.cover;
      }, r);
      U.on('[data-uid]', 'click', e => e.currentTarget.classList.toggle('on'), r);
      U.el('#p-save', r).addEventListener('click', async () => {
        const name = U.el('#p-name', r).value.trim();
        if (!name) return U.toast('اكتب اسم المشروع');
        const memberIds = U.els('[data-uid].on', r).map(x => x.dataset.uid);
        const p = await S.createProject({ name, desc: U.el('#p-desc', r).value.trim(), color, icon, banner, cover, memberIds });
        announce();
        U.go('#/project/' + p.id);
      });
    }
  };
}

// ---------- project page ----------
function viewProject(id, tab, folderId) {
  const p = S.project(id);
  if (!p) return { html: page(U.topBar('مشروع', { back: '#/projects' }) + `<div class="page">${U.emptyState('🔎', 'المشروع غير موجود', '')}</div>`, 'projects') };
  if (!S.isMember(p)) return { html: page(U.topBar(p.name, { back: '#/projects' }) + `<div class="page">${U.emptyState('🔒', 'لا وصول', 'لست عضواً في هذا المشروع.')}</div>`, 'projects') };
  const st = S.projectStats(p);
  const members = (p.memberIds || []).map(S.user).filter(Boolean);
  const tabs = [['notes', 'الملاحظات'], ['tasks', 'المهام'], ['report', 'تقرير اليوم'], ['files', 'الملفات'], ['trash', 'المحذوفات'], ['room', 'النقاش'], ['activity', 'النشاط'], ['members', 'الأعضاء'], ['settings', 'الإعدادات']];
  // The cover picture that used to sit above the coloured header is gone: Peter
  // asked for it to be taken off. The stored cover value stays on the project, so
  // the picture still shows on cards and lists and nothing had to be deleted.
  const head = `<div class="proj-head banner bn-${S.bannerOf(p)}" style="background-color:${p.color}">
    <div class="row" style="gap:8px">
      <button class="iconbtn" style="color:#fff" data-nav="#/projects" aria-label="رجوع">‹</button>
      <div class="grow"></div>
      ${S.can('writeNote') ? `<button class="chip" id="proj-new-note" style="background:#fff;color:${p.color};border:0;font-weight:700">${U.ico('note', 14)} ملاحظة جديدة</button>` : ''}
      <button class="chip" id="proj-new-meeting" style="background:rgba(255,255,255,.22);color:#fff;border:0">${U.ico('calendar', 14)} اجتماع جديد</button>
      <button class="iconbtn" style="color:#fff" data-nav="#/project/${p.id}?tab=settings" aria-label="إعدادات">⋯</button>
      ${U.themeBtn()}
    </div>
    <div class="row" style="gap:12px">
      <span class="proj-dot" style="background:rgba(255,255,255,.22)">${U.ico(p.icon || 'doc', 19)}</span>
      <div class="grow" style="min-width:0">
        <h1 class="ellipsis">${U.esc(p.name)}</h1>
        <div class="small ellipsis" style="opacity:.9">${U.esc(p.desc || '')}</div>
      </div>
    </div>
    <div class="row" style="margin-top:12px;gap:8px">
      <div class="stack">${members.slice(0, 4).map(u => U.avatar(u, 'sm')).join('')}</div>
      <span class="small" style="opacity:.9">${arCount(st.members, 'عضو واحد', 'عضوان', 'أعضاء')} · المسؤول ${U.esc(S.userName(p.ownerId))}</span>
    </div>
    <div class="row" style="margin-top:10px;gap:12px;flex-wrap:wrap">
      <span class="small"><b>${arCount(st.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات')}</b></span>
      <span class="small"><b>${arCount(S.roomMessages(p.id).length, 'رسالة واحدة', 'رسالتان', 'رسائل')}</b> في الغرفة</span>
      <span class="small" style="opacity:.9">آخر تعديل ${st.last ? S.fmtWhen(st.last) : '—'}</span>
    </div>
  </div>
  <div class="tabs">${tabs.map(([k, label]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/project/${p.id}?tab=${k}">${label}</a>`).join('')}</div>`;

  // In the discussion the project chrome goes away: the room is chat, so only a
  // slim bar with the project's colour and name stays at the top.
  const slimHead = `<div class="room-head" style="background:${p.color}">
    <button class="iconbtn" style="color:#fff" data-nav="#/project/${p.id}" aria-label="رجوع">‹</button>
    <div class="grow" style="min-width:0">
      <div class="rh-name ellipsis">${U.esc(p.name)}</div>
      <div class="rh-sub">${arCount(st.members, 'عضو واحد', 'عضوان', 'أعضاء')} · ${arCount(S.roomMessages(p.id).length, 'رسالة واحدة', 'رسالتان', 'رسائل')}</div>
    </div>
    <button class="iconbtn" style="color:#fff" id="room-menu" aria-label="خيارات">${U.ico('more', 20)}</button>
    ${U.themeBtn()}
  </div>`;

  let body = '', mount = null;
  if (tab === 'room') { const v = viewRoom(p); body = v.html; mount = v.mount; }
  else if (tab === 'tasks') { body = viewProjectTasks(p); mount = (r) => mountProjectTasks(p, r); }
  else if (tab === 'report') { const v = viewProjectReport(p); body = v.html; mount = v.mount; }
  else if (tab === 'files') { const v = viewProjectFiles(p); body = v.html; mount = v.mount; }
  else if (tab === 'trash') { const v = viewProjectTrash(p); body = v.html; mount = v.mount; }
  else if (tab === 'activity') body = viewProjectActivity(p);
  else if (tab === 'members') body = viewProjectMembers(p);
  else if (tab === 'settings') { const v = viewProjectSettings(p); body = v.html; mount = v.mount; }
  else { body = viewProjectNotes(p, folderId); mount = (r) => mountProjectNotes(p, r, folderId); }

  return {
    html: page((tab === 'room' ? slimHead : head) + `<div class="page${tab === 'room' ? ' has-composer room-page' : ''}">${body}</div>`, 'projects'),
    mount(r) {
      const rm = U.el('#room-menu', r);
      if (rm) rm.addEventListener('click', () => U.openSheet(`<h2>${U.esc(p.name)}</h2>
        <button class="menu-item" data-nav="#/project/${p.id}?tab=notes"><span class="ico">${U.ico('note', 18)}</span> الملاحظات</button>
        <button class="menu-item" data-nav="#/project/${p.id}?tab=tasks"><span class="ico">${U.ico('check', 18)}</span> المهام</button>
        <button class="menu-item" data-nav="#/project/${p.id}?tab=files"><span class="ico">${U.ico('folder', 18)}</span> الملفات</button>
        <button class="menu-item" data-nav="#/project/${p.id}?tab=members"><span class="ico">${U.ico('users', 18)}</span> الأعضاء</button>
        <button class="menu-item" data-nav="#/project/${p.id}?tab=settings"><span class="ico">${U.ico('gear', 18)}</span> الإعدادات</button>`));
      const nm = U.el('#proj-new-meeting', r);
      if (nm) nm.addEventListener('click', () => openCreateMeeting(p.id, () => render()));
      const nn = U.el('#proj-new-note', r);
      if (nn) nn.addEventListener('click', () => U.go('#/new-note?project=' + p.id + (folderId ? '&folder=' + folderId : '')));
      if (mount) mount(r);
    }
  };
}

// The pinned summary sits at the top of every notes view: what was agreed, and
// what is still open. It is written by the owner or an editor, in two fields.
function summaryCard(p) {
  const canEdit = p.ownerId === S.currentUser().id || S.can('manageProject');
  const has = (p.agreed || '').trim() || (p.openPoints || '').trim();
  if (!has && !canEdit) return '';
  return `<div class="card summary">
    <div class="row between"><b>${U.ico('pin', 15)} ملخص المشروع</b>
      ${canEdit ? `<button class="btn sm ghost" id="sum-edit">${has ? 'تعديل' : 'إضافة'}</button>` : ''}</div>
    ${has ? `<div class="sum-block"><div class="tiny muted">ما اتفقنا عليه</div><div class="small">${U.esc(p.agreed || '—')}</div></div>
    <div class="sum-block"><div class="tiny muted">ما زال مفتوحاً</div><div class="small">${U.esc(p.openPoints || '—')}</div></div>`
      : `<p class="small muted" style="margin-top:6px">اكتب هنا اللي اتفقتوا عليه واللي لسه مفتوح، يفضل مثبت فوق الملاحظات.</p>`}
  </div>`;
}

function openSummarySheet(p) {
  U.openSheet(`<h2>ملخص المشروع</h2>
    <div class="field"><label>ما اتفقنا عليه</label><textarea class="input" id="sum-agreed" rows="3" placeholder="مثلاً: نبدأ بجمع الأوراق قبل نهاية الشهر.">${U.esc(p.agreed || '')}</textarea></div>
    <div class="field"><label>ما زال مفتوحاً</label><textarea class="input" id="sum-open" rows="3" placeholder="مثلاً: مين يتابع موعد السفارة؟">${U.esc(p.openPoints || '')}</textarea></div>
    <button class="btn orange" id="sum-save" style="margin-top:10px">حفظ الملخص</button>`, (sheet) => {
    sheet.querySelector('#sum-save').addEventListener('click', async () => {
      await S.updateProject(p.id, {
        agreed: sheet.querySelector('#sum-agreed').value.trim(),
        openPoints: sheet.querySelector('#sum-open').value.trim()
      });
      U.closeSheet(); U.toast('تم حفظ الملخص'); render();
    });
  });
}

function viewProjectNotes(p, folderId = null) {
  const notes = folderId ? S.folderNotes(folderId) : S.projectNotes(p.id).filter(n => !n.folderId);
  const folders = S.projectFolders(p.id, folderId);
  const canWrite = S.can('writeNote');
  const path = folderId ? S.folderPath(folderId) : [];
  const crumb = path.length ? `<div class="crumbs">${['<button class="crumb" data-folder="">المشروع</button>']
      .concat(path.map(f => `<button class="crumb" data-folder="${f.id}">${U.esc(f.name)}</button>`)).join('<span class="sep">/</span>')}</div>` : '';
  const folderRows = folders.length ? `<div class="col">${folders.map(f => {
    const count = S.folderNotes(f.id).length;
    return `<button class="tile" data-folder="${f.id}">
      <span class="proj-dot" style="background:${p.color}">${U.ico('folder', 18)}</span>
      <div class="grow"><b class="ellipsis">${U.esc(f.name)}</b>
      <div class="tiny muted">${arCount(count, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات')}</div></div>
      <span class="chev">›</span></button>`;
  }).join('')}</div>` : '';
  return `${folderId ? '' : summaryCard(p)}
    ${crumb}
    ${notes.length + folders.length > 0 ? `<div class="proj-tools">
      <label class="searchbar sm" data-expand>${U.ico('search', 16)}<input id="proj-q" placeholder="ابحث في ملاحظات المشروع" autocomplete="off"></label>
      <div class="sortrow" id="proj-sort">
        <button class="chip on" data-sort="new">الأحدث</button>
        <button class="chip" data-sort="old">الأقدم</button>
        <button class="chip" data-sort="name">الاسم</button>
      </div>
    </div>` : ''}
    ${folderRows}
    <div class="section-title"><h2>${folderId ? 'ملاحظات المجلد' : 'الملاحظات'}</h2>
      <span class="row" style="gap:6px">
        ${canWrite ? `<button class="btn sm ghost" id="proj-new-folder">${U.ico('folder', 14)} مجلد</button>` : ''}
        ${canWrite ? `<button class="btn sm orange" data-nav="#/new-note?project=${p.id}${folderId ? '&folder=' + folderId : ''}">${U.ico('plus', 14)} ملاحظة جديدة</button>` : ''}
      </span>
    </div>
    <div id="proj-notes">${notes.length ? `<div class="col">${notes.map(noteRow).join('')}</div>`
      : U.emptyState('note', folderId ? 'المجلد فاضي' : 'لا ملاحظات بعد', canWrite ? 'ابدأ أول ملاحظة هنا.' : 'لا يوجد محتوى بعد.')}</div>`;
}

// Filter and sort stay on the device: the project's notes are already loaded.
function mountProjectNotes(p, root, folderId = null) {
  const box = U.el('#proj-notes', root);
  const q = U.el('#proj-q', root);
  U.on('[data-folder]', 'click', e => {
    const id = e.currentTarget.dataset.folder;
    U.go('#/project/' + p.id + '?tab=notes' + (id ? '&folder=' + id : ''));
  }, root);
  const se = U.el('#sum-edit', root);
  if (se) se.addEventListener('click', () => openSummarySheet(p));
  const nf = U.el('#proj-new-folder', root);
  if (nf) nf.addEventListener('click', () => {
    U.openSheet(`<h2>مجلد جديد</h2>
      <div class="field"><label>اسم المجلد</label><input class="input" id="fd-name" placeholder="مثلاً: أوراق السفر"></div>
      <button class="btn orange" id="fd-save">إنشاء المجلد</button>`);
    U.el('#fd-save').addEventListener('click', async () => {
      const name = U.el('#fd-name').value.trim();
      if (!name) return U.toast('اكتب اسم المجلد');
      await S.createFolder({ projectId: p.id, name, parentId: folderId });
      U.closeSheet(); U.toast('تم إنشاء المجلد'); render();
    });
  });
  if (!box) return;
  let sort = 'new';
  const paint = () => {
    const term = (q && q.value || '').trim();
    let rows = folderId ? S.folderNotes(folderId) : S.projectNotes(p.id).filter(n => !n.folderId);
    if (term) {
      const t = S.normalizeAr(term);
      rows = rows.filter(n => S.normalizeAr(n.title || '').includes(t)
        || (n.paragraphs || []).some(par => S.normalizeAr(par.text || '').includes(t) || S.normalizeAr(par.html || '').includes(t)));
    }
    if (sort === 'old') rows = rows.slice().sort((a, b) => a.updatedAt - b.updatedAt);
    else if (sort === 'name') rows = rows.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '', 'ar'));
    box.innerHTML = rows.length ? `<div class="col">${rows.map(noteRow).join('')}</div>`
      : U.emptyState('search', term ? 'لا نتائج' : 'لا ملاحظات بعد', term ? 'جرّب كلمة أقصر.' : 'ابدأ أول ملاحظة في هذا المشروع.');
    U.bindNav(box);
  };
  if (q) q.addEventListener('input', paint);
  U.on('[data-sort]', 'click', e => {
    U.els('[data-sort]', root).forEach(b => b.classList.remove('on'));
    e.currentTarget.classList.add('on'); sort = e.currentTarget.dataset.sort; paint();
  }, root);
}

// Tasks: a person, a date and a reminder. Anyone in the project can tick one off.
let taskFilter = 'all';
const TASK_STATES = [['todo', 'لم تبدأ'], ['doing', 'قيد التنفيذ'], ['done', 'تمت']];
const PRIORITIES = [['high', 'عالية'], ['normal', 'عادية'], ['low', 'منخفضة']];

function viewProjectTasks(p) {
  const rows = S.projectTasks(p.id);
  const me = S.currentUser();
  const today = new Date().toISOString().slice(0, 10);
  const open = rows.filter(t => !t.done).length;
  const canWrite = S.can('writeNote');
  const filters = [['all', 'الكل'], ['mine', 'مهامي'], ['today', 'اليوم'], ['late', 'المتأخرة'], ['done', 'المنجزة']];
  const shown = rows.filter(t => {
    if (taskFilter === 'mine') return t.assigneeId === me.id && !t.done;
    if (taskFilter === 'today') return !t.done && t.dueDate === today;
    if (taskFilter === 'late') return !t.done && t.dueDate && t.dueDate < today;
    if (taskFilter === 'done') return t.done;
    return true;
  });
  return `<div class="section-title"><h2>المهام</h2>
      ${canWrite ? `<button class="btn sm orange" id="task-add">${U.ico('plus', 14)} مهمة</button>` : ''}
    </div>
    <div class="pill-row" style="margin-bottom:10px">
      ${filters.map(([k, label]) => `<button class="chip ${taskFilter === k ? 'navy' : ''}" data-tfilter="${k}">${label}</button>`).join('')}
    </div>
    ${open ? `<p class="tiny muted" style="margin:-6px 0 10px">${open} مهمة مفتوحة</p>` : ''}
    ${shown.length ? `<div class="col">${shown.map(t => {
      const u = t.assigneeId ? S.user(t.assigneeId) : null;
      const late = t.dueDate && !t.done && t.dueDate < today;
      const status = t.status || (t.done ? 'done' : 'todo');
      return `<div class="task ${t.done ? 'done' : ''}" data-task="${t.id}">
        <button class="check ${t.done ? 'on' : ''}" data-toggle="${t.id}" aria-label="إنهاء المهمة">${t.done ? U.ico('check', 14) : ''}</button>
        <div class="grow" style="min-width:0">
          <div class="t-title">${t.priority === 'high' ? '<span class="prio high" title="عالية"></span>' : t.priority === 'low' ? '<span class="prio low"></span>' : ''}${U.esc(t.title)}</div>
          ${t.description ? `<div class="tiny muted" style="margin-top:2px">${U.esc(t.description)}</div>` : ''}
          <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap">
            ${u ? `<span class="tiny" style="color:${S.userColor(u.id)};font-weight:700">${U.esc(u.name)}</span>` : '<span class="tiny muted">بدون إسناد</span>'}
            ${t.dueDate ? `<span class="tiny ${late ? 'late' : 'muted'}">${U.esc(t.dueDate)}</span>` : ''}
            ${t.remindAt ? `<span class="tiny muted">تذكير ${S.fmtWhen(t.remindAt)}</span>` : ''}
          </div>
          <div class="pill-row" style="margin-top:6px">
            ${TASK_STATES.map(([k, label]) => `<button class="chip sm ${status === k ? 'navy' : ''}" data-tstatus="${k}" data-task-id="${t.id}">${label}</button>`).join('')}
          </div>
        </div>
      </div>`;
    }).join('')}</div>` : U.emptyState('check', 'لا مهام هنا', canWrite ? 'أضف مهمة وحدد لها شخصاً وتاريخاً.' : 'لا يوجد شيء بعد.')}`;
}

function openTaskSheet(p, prefill = {}) {
  const members = (p.memberIds || []).map(S.user).filter(Boolean);
  const today = new Date().toISOString().slice(0, 10);
  U.openSheet(`<h2>مهمة جديدة</h2>
    <div class="field"><label>المهمة</label><input class="input" id="tk-title" placeholder="مثلاً: تجهيز الأوراق للسفارة" value="${U.esc(prefill.title || '')}"></div>
    <div class="field"><label>المسند إليه</label>
      <select class="input" id="tk-who"><option value="">بدون</option>${members.map(u => `<option value="${u.id}">${U.esc(u.name)}</option>`).join('')}</select></div>
    <div class="field"><label>وصف (اختياري)</label><input class="input" id="tk-desc" placeholder="تفاصيل قصيرة" value="${U.esc(prefill.desc || '')}"></div>
    <div class="field"><label>الأولوية</label>
      <div class="pill-row" id="tk-prio">${PRIORITIES.map(([k, label], i) => `<button class="chip ${i === 1 ? 'navy' : ''}" data-prio="${k}">${label}</button>`).join('')}</div></div>
    <div class="field"><label>الحالة</label>
      <div class="pill-row" id="tk-state">${TASK_STATES.map(([k, label], i) => `<button class="chip ${i === 0 ? 'navy' : ''}" data-state="${k}">${label}</button>`).join('')}</div></div>
    <div class="field"><label>التاريخ</label><input class="input" id="tk-date" type="date" value="${today}"></div>
    <label class="check-row"><span class="check on" id="tk-remind-on">${U.ico('check', 14)}</span><span class="grow">تذكير في نفس اليوم صباحاً</span></label>
    <button class="btn orange" id="tk-save" style="margin-top:12px">إضافة المهمة</button>`, (sheet) => {
    let remind = true;
    sheet.querySelector('#tk-remind-on').addEventListener('click', (e) => {
      remind = !remind; e.currentTarget.classList.toggle('on', remind);
      e.currentTarget.innerHTML = remind ? U.ico('check', 14) : '';
    });
    let priority = 'normal', status = 'todo';
    sheet.querySelectorAll('[data-prio]').forEach(b => b.addEventListener('click', () => {
      sheet.querySelectorAll('[data-prio]').forEach(x => x.classList.remove('navy'));
      b.classList.add('navy'); priority = b.dataset.prio;
    }));
    sheet.querySelectorAll('[data-state]').forEach(b => b.addEventListener('click', () => {
      sheet.querySelectorAll('[data-state]').forEach(x => x.classList.remove('navy'));
      b.classList.add('navy'); status = b.dataset.state;
    }));
    sheet.querySelector('#tk-save').addEventListener('click', async () => {
      const title = sheet.querySelector('#tk-title').value.trim();
      if (!title) return U.toast('اكتب المهمة');
      const due = sheet.querySelector('#tk-date').value || null;
      await S.createTask({
        projectId: p.id, title,
        description: sheet.querySelector('#tk-desc').value,
        priority, status,
        assigneeId: sheet.querySelector('#tk-who').value || null,
        dueDate: due,
        remindAt: remind && due ? new Date(due + 'T09:00:00').getTime() : null
      });
      U.closeSheet(); U.toast('تمت إضافة المهمة'); render();
    });
  });
}

function mountProjectTasks(p, root) {
  const add = U.el('#task-add', root);
  if (add) add.addEventListener('click', () => openTaskSheet(p));
  U.els('[data-tfilter]', root).forEach(b => b.addEventListener('click', () => { taskFilter = b.dataset.tfilter; render(); }));
  U.els('[data-tstatus]', root).forEach(b => b.addEventListener('click', async (e) => {
    e.stopPropagation();
    await S.setTaskStatus(b.dataset.taskId, b.dataset.tstatus);
    render();
  }));
  U.els('[data-toggle]', root).forEach(b => b.addEventListener('click', async () => {
    await S.toggleTask(b.dataset.toggle);
    render();
  }));
}

// Files live in the room today (voice notes), so the tab lists what the project
// actually holds rather than an empty promise.
let fileCat = 'all';
let fileQuery = '';

// Deleted notes stay 30 days, with the days left on every row.
function viewProjectTrash(p) {
  const rows = S.state.notes.filter(n => n.projectId === p.id && n.deletedAt)
    .sort((a, b) => b.deletedAt - a.deletedAt);
  const canRestore = S.can('trash') || S.isMember(p);
  return {
    html: `<div class="section-title"><h2>المحذوفات</h2><span class="chip">${rows.length}</span></div>
      <p class="tiny muted" style="margin:-6px 0 10px">المحذوف يفضل ٣٠ يوم وبعدها بيتشال نهائياً.</p>
      ${rows.length ? `<div class="card">${rows.map(n => {
        const left = Math.max(0, 30 - Math.floor((Date.now() - n.deletedAt) / 86400000));
        return `<div class="filerow" data-trash-note="${n.id}">
          <span class="file-ico">${U.ico('trash', 18)}</span>
          <div class="grow" style="min-width:0">
            <div class="small ellipsis"><b>${U.esc(n.title)}</b></div>
            <div class="tiny muted">${n.paragraphs.length} فقرة · متبقي ${left} يوم</div>
          </div>
          ${canRestore ? `<button class="btn sm ghost" data-restore-note="${n.id}">استعادة</button>` : ''}
        </div>`;
      }).join('')}</div>` : U.emptyState('trash', 'المحذوفات فاضية', 'أي ملاحظة تحذفها تظهر هنا ٣٠ يوم.')}`,
    mount(r) {
      U.els('[data-restore-note]', r).forEach(b => b.addEventListener('click', async () => {
        await S.trashNote(b.dataset.restoreNote, false);
        U.toast('الملاحظة رجعت');
        render();
      }));
    }
  };
}

function viewProjectFiles(p) {
  const rows = S.projectFiles(p.id);
  const voice = S.roomMessages(p.id).filter(m => m.type === 'voice' && m.audioPath).sort((a, b) => b.at - a.at);
  const trash = S.trashedFiles(p.id).sort((a, b) => b.deletedAt - a.deletedAt);
  const canWrite = S.can('writeNote');
  const shown = rows.filter(f =>
    (fileCat === 'all' || f.category === fileCat) &&
    (!fileQuery || S.normalizeAr(f.name).includes(S.normalizeAr(fileQuery))));
  return {
    html: `<div class="section-title"><h2>الملفات</h2>
        ${canWrite ? `<button class="btn sm orange" id="file-add">${U.ico('plus', 14)} رفع ملف</button>` : ''}
      </div>
      <input type="file" id="file-input" hidden>
      <div class="field"><input class="input" id="file-find" placeholder="ابحث باسم الملف" value="${U.esc(fileQuery)}"></div>
      <div class="pill-row" style="margin-bottom:10px">
        <button class="chip ${fileCat === 'all' ? 'navy' : ''}" data-fcat="all">الكل</button>
        ${S.FILE_CATS.map(([k, label]) => `<button class="chip ${fileCat === k ? 'navy' : ''}" data-fcat="${k}">${label}</button>`).join('')}
      </div>
      ${shown.length ? `<div class="card">${(() => {
        // One row per file name+category; older uploads fold under it.
        const groups = {};
        for (const f of shown) (groups[f.groupKey || f.id] = groups[f.groupKey || f.id] || []).push(f);
        return Object.values(groups).map(list => {
          list.sort((a, b) => (b.version || 1) - (a.version || 1));
          const f = list[0];
          const older = list.slice(1);
          const u = S.user(f.uploadedBy);
          return `<div class="filerow" data-file="${f.id}">
          <span class="file-ico">${U.ico('doc', 18)}</span>
          <div class="grow" style="min-width:0">
            <div class="small ellipsis"><b>${U.esc(f.name)}</b>${f.version > 1 ? ` <span class="chip">نسخة ${f.version}</span>` : ''}</div>
            <div class="tiny muted">${S.catName(f.category)} · ${Math.round((f.size || 0) / 1024)} كيلوبايت · ${U.esc(u ? u.name : '')} · ${S.fmtWhen(f.createdAt)}</div>
            ${older.length ? `<button class="tiny linkish" data-fold="${f.groupKey || f.id}">عرض النسخ القديمة (${older.length})</button>
            <div class="col" id="old-${f.groupKey || f.id}" hidden style="margin-top:6px">${older.map(o => `<div class="row between" style="gap:8px">
              <span class="tiny muted">نسخة ${o.version} · ${S.fmtWhen(o.createdAt)}</span>
              <button class="btn sm ghost" data-fopen="${o.id}">فتح</button>
            </div>`).join('')}</div>` : ''}
          </div>
          <button class="btn sm ghost" data-fopen="${f.id}">فتح</button>
          ${canWrite ? `<button class="btn sm ghost" data-ftrash="${f.id}" data-hold style="color:var(--danger)">حذف</button>` : ''}
        </div>`;
        }).join('');
      })()}</div>` : U.emptyState('folder', rows.length ? 'مفيش ملفات بالفلتر ده' : 'لا ملفات بعد', canWrite ? 'ارفع أول ملف للمشروع.' : '')}
      ${trash.length ? `<div class="section-title"><h2>المحذوفات</h2></div>
      <div class="card">${trash.map(f => {
        const left = Math.max(0, 30 - Math.floor((Date.now() - f.deletedAt) / 86400000));
        return `<div class="filerow">
          <span class="file-ico">${U.ico('trash', 18)}</span>
          <div class="grow" style="min-width:0">
            <div class="small ellipsis"><b>${U.esc(f.name)}</b></div>
            <div class="tiny muted">${S.catName(f.category)} · متبقي ${left} يوم</div>
          </div>
          ${canWrite ? `<button class="btn sm ghost" data-frestore="${f.id}">استعادة</button>` : ''}
        </div>`;
      }).join('')}</div>` : ''}
      ${voice.length ? `<div class="section-title"><h2>تسجيلات الغرفة</h2></div>
      <div class="card">${voice.map(m => {
        const u = S.user(m.userId);
        return `<div class="filerow">
          ${U.avatar(u, 'sm')}
          <div class="grow" style="min-width:0">
            <div class="small"><b>${U.esc(u ? u.name : '')}</b> · تسجيل صوتي</div>
            <div class="tiny muted">${S.fmtWhen(m.at)}</div>
            <audio controls preload="metadata" playsinline data-audio-msg="${m.id}" style="width:100%;margin-top:6px"></audio>
          </div>
        </div>`;
      }).join('')}</div>` : ''}`,
    mount(r) {
      const input = U.el('#file-input', r);
      const add = U.el('#file-add', r);
      if (add && input) add.addEventListener('click', () => input.click());
      if (input) input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) return;
        openFileUpload(p, file);
      });
      const find = U.el('#file-find', r);
      if (find) find.addEventListener('input', () => { fileQuery = find.value; render(); });
      U.els('[data-fcat]', r).forEach(b => b.addEventListener('click', () => { fileCat = b.dataset.fcat; render(); }));
      U.els('[data-fopen]', r).forEach(b => b.addEventListener('click', async () => {
        const f = S.projectFiles(p.id).find(x => x.id === b.dataset.fopen);
        if (!f) return;
        const url = await C.fileLink(f.path, 300).catch(() => '');
        if (!url) { U.toast('مش قادر أفتح الملف دلوقتي'); return; }
        window.open(url, '_blank', 'noopener');
      }));
      U.els('[data-fold]', r).forEach(b => b.addEventListener('click', () => {
        const box = document.getElementById('old-' + b.dataset.fold);
        if (!box) return;
        box.hidden = !box.hidden;
      }));
      U.els('[data-frestore]', r).forEach(b => b.addEventListener('click', async () => {
        await S.restoreFile(b.dataset.frestore);
        U.toast('الملف رجع');
        render();
      }));
      U.els('[data-ftrash]', r).forEach(b => b.addEventListener('click', async () => {
        await S.trashFile(b.dataset.ftrash);
        U.toast('الملف راح للمحذوفات');
        render();
      }));
      U.els('[data-audio-msg]', r).forEach(async (audio) => {
        const m = S.state.messages.find(x => x.id === audio.dataset.audioMsg);
        if (!m) return;
        const url = await S.messageAudioURL(m);
        if (url) audio.src = url;
      });
    }
  };
}

// The upload sheet asks for the category and the name before the file leaves the
// device, so the row is complete the moment it lands.
function openFileUpload(p, file) {
  const guessed = (file.name || 'ملف').replace(/\.[^.]+$/, '');
  U.openSheet(`<h2>رفع ملف</h2>
    <div class="field"><label>اسم الملف</label><input class="input" id="fu-name" value="${U.esc(guessed)}"></div>
    <div class="field"><label>النوع</label>
      <div class="pill-row" id="fu-cats">${S.FILE_CATS.map(([k, label], i) => `<button class="chip ${i === S.FILE_CATS.length - 1 ? 'navy' : ''}" data-fu-cat="${k}">${label}</button>`).join('')}</div>
    </div>
    <p class="tiny muted">الحجم: ${Math.round((file.size || 0) / 1024)} كيلوبايت</p>
    <button class="btn orange" id="fu-save" style="margin-top:10px">رفع</button>`, (sheet) => {
    let cat = 'other';
    sheet.querySelectorAll('[data-fu-cat]').forEach(b => b.addEventListener('click', () => {
      sheet.querySelectorAll('[data-fu-cat]').forEach(x => x.classList.remove('navy'));
      b.classList.add('navy'); cat = b.dataset.fuCat;
    }));
    sheet.querySelector('#fu-save').addEventListener('click', async () => {
      const name = sheet.querySelector('#fu-name').value.trim() || guessed;
      const btn = sheet.querySelector('#fu-save');
      btn.disabled = true; btn.textContent = 'بنرفع…';
      try {
        const path = await C.uploadFile(p.id, file, name);
        await S.addFile({ projectId: p.id, name, category: cat, path, size: file.size, mime: file.type });
        U.closeSheet(); U.toast('الملف اترفع'); render();
      } catch (e) {
        btn.disabled = false; btn.textContent = 'رفع';
        U.toast('الملف مش راضي يترفع. جرّب تاني.');
      }
    });
  });
}

function viewProjectActivity(p) {
  const rows = S.projectActivity(p.id, 60);
  if (!rows.length) return U.emptyState('🕘', 'لا نشاط بعد', 'كل تعديل ورسالة تظهر هنا.');
  return `<div class="card">${rows.map(a => {
    const u = S.user(a.userId);
    return `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">
      ${U.avatar(u, 'sm')}
      <div class="grow"><div class="small"><b>${U.esc(u ? u.name : '')}</b> ${U.esc(a.text)}</div>
      <div class="tiny muted">${S.fmtWhen(a.at)}</div></div>
    </div>`;
  }).join('')}</div>`;
}

function viewProjectMembers(p) {
  const members = (p.memberIds || []).map(S.user).filter(Boolean);
  return `<div class="card">
    ${members.map(u => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">
      ${U.avatar(u)}
      <div class="grow"><b>${U.esc(u.name)}</b><div class="tiny muted"><span dir="ltr">@${U.esc(u.username)}</span>${u.isAI ? ' · AI' : ''}</div></div>
      <span class="chip ${u.isAI ? 'ai' : ''}">${S.ROLES[u.role].ar}</span>
    </div>`).join('')}
  </div>
  <p class="small muted" style="margin-top:12px">كل عضو يكتب فقراته بنفسه. لا أحد يعدّل كلام غيره، والتاريخ يحفظ من غيّر ماذا.</p>`;
}

// ---------- daily report ----------
function viewProjectReport(p) {
  const today = S.todayKey();
  const mine = S.reportFor(p.id, today);
  const canWrite = S.can('writeNote') || S.isMember(p);
  const mineIsMine = !mine || mine.userId === S.currentUser().id || p.ownerId === S.currentUser().id;
  const history = S.reportsFor(p.id, 14);
  const dayLabel = (d) => {
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString(S.locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  };
  return {
    html: `<div class="card">
      <div class="row between" style="margin-bottom:10px">
        <b>تقرير ${dayLabel(today)}</b>
        ${mine ? `<span class="chip">${U.esc(S.userName(mine.userId))}</span>` : ''}
      </div>
      ${canWrite ? `<div class="field"><label>ما تم</label><textarea class="input" id="rp-done" rows="3" ${mineIsMine ? '' : 'disabled'}>${U.esc((mine && mine.done) || '')}</textarea></div>
      <div class="field"><label>ما توقف</label><textarea class="input" id="rp-blocked" rows="2" ${mineIsMine ? '' : 'disabled'}>${U.esc((mine && mine.blocked) || '')}</textarea></div>
      <div class="field"><label>سبب التوقف</label><textarea class="input" id="rp-reason" rows="2" ${mineIsMine ? '' : 'disabled'}>${U.esc((mine && mine.reason) || '')}</textarea></div>
      <div class="field"><label>ملاحظات الغد</label><textarea class="input" id="rp-tomorrow" rows="2" ${mineIsMine ? '' : 'disabled'}>${U.esc((mine && mine.tomorrow) || '')}</textarea></div>
      ${mineIsMine ? `<button class="btn" id="rp-save">حفظ التقرير</button>` : `<p class="small muted">التقرير ده مكتوب بواسطة ${U.esc(S.userName(mine.userId))} — تقدر تقراه بس.</p>`}
      <div class="divider"></div>
      ${[['before', 'صور قبل'], ['after', 'صور بعد']].map(([cat, label]) => {
        const photos = S.projectFiles(p.id).filter(f => f.category === cat && f.reportDay === today);
        return `<div class="field"><label>${label}</label>
          <div class="pill-row">${photos.map(ph => `<img class="rp-thumb" data-fpath="${U.esc(ph.path)}" alt="" style="width:64px;height:64px;border-radius:10px;object-fit:cover;background:var(--bg)">`).join('')}
            <button class="btn sm ghost" data-rp-photo="${cat}">${U.ico('plus', 13)} صورة</button></div>
        </div>`;
      }).join('')}`
      : `<p class="small muted">دورك مشاهد — تقدر تقرأ التقرير فقط.</p>`}
    </div>

    <div class="section-title"><h2>آخر ١٤ يوم</h2></div>
    <div class="field"><input class="input" id="rp-find" placeholder="ابحث بالتاريخ (مثال 2026-12-28)"></div>
    <div id="rp-list">${history.length ? history.map(r => `<div class="card" data-day="${r.day}" style="margin-bottom:8px">
      <div class="row between"><b class="small">${dayLabel(r.day)}</b><span class="tiny muted">${U.esc(S.userName(r.userId))}</span></div>
      ${r.done ? `<div class="small" style="margin-top:6px"><b>ما تم: </b>${U.esc(r.done)}</div>` : ''}
      ${r.blocked ? `<div class="small" style="margin-top:4px"><b>ما توقف: </b>${U.esc(r.blocked)}</div>` : ''}
      ${r.reason ? `<div class="small muted" style="margin-top:2px">السبب: ${U.esc(r.reason)}</div>` : ''}
      ${r.tomorrow ? `<div class="small" style="margin-top:4px"><b>بكرة: </b>${U.esc(r.tomorrow)}</div>` : ''}
    </div>`).join('') : '<p class="small muted">مفيش تقارير لسه.</p>'}</div>`,
    mount(r) {
      const save = U.el('#rp-save', r);
      if (save) save.addEventListener('click', async () => {
        const fields = {
          done: U.el('#rp-done', r).value,
          blocked: U.el('#rp-blocked', r).value,
          reason: U.el('#rp-reason', r).value,
          tomorrow: U.el('#rp-tomorrow', r).value
        };
        if (!fields.done && !fields.blocked && !fields.tomorrow) { U.toast('اكتب حاجة في التقرير الأول'); return; }
        const res = await S.saveReport(p.id, today, fields);
        if (res.error) { U.toast(res.error); return; }
        U.toast('التقرير اتحفظ');
        render();
      });
      // Photos for today's report: they are project files with the before/after
      // category and the day on them, so they show in the files tab too.
      const photoInput = document.createElement('input');
      photoInput.type = 'file'; photoInput.accept = 'image/*'; photoInput.hidden = true;
      r.appendChild(photoInput);
      let photoCat = 'before';
      U.els('[data-rp-photo]', r).forEach(b => b.addEventListener('click', () => { photoCat = b.dataset.rpPhoto; photoInput.click(); }));
      photoInput.addEventListener('change', async () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        U.toast('بنرفع الصورة…');
        try {
          const path = await C.uploadFile(p.id, file, 'photo-' + today);
          await S.addFile({ projectId: p.id, name: 'صورة ' + (photoCat === 'before' ? 'قبل' : 'بعد') + ' ' + today, category: photoCat, path, size: file.size, mime: file.type, reportDay: today });
          render();
        } catch (e) { U.toast('الصورة مش راضية تترفع'); }
      });
      U.els('[data-fpath]', r).forEach(async (img) => {
        const url = await C.fileLink(img.dataset.fpath, 600).catch(() => '');
        if (url) img.src = url;
      });
      const find = U.el('#rp-find', r);
      if (find) find.addEventListener('input', () => {
        const q = find.value.trim();
        U.els('[data-day]', r).forEach(card => {
          card.style.display = !q || card.dataset.day.includes(q) ? '' : 'none';
        });
      });
    }
  };
}

function viewProjectSettings(p) {
  const isOwner = p.ownerId === S.currentUser().id || S.can('manageProject');
  const others = S.state.users.filter(u => !u.isAI);
  return {
    html: `<div class="card">
      <div class="field"><label>اسم المشروع</label><input class="input" id="s-name" value="${U.esc(p.name)}" ${isOwner ? '' : 'disabled'}></div>
      <div class="field"><label>الوصف</label><input class="input" id="s-desc" value="${U.esc(p.desc || '')}" ${isOwner ? '' : 'disabled'}></div>
      ${isOwner ? `<div class="field"><label>اللون</label><div class="swatches" id="s-colors">${S.COLORS.map(c => `<button class="swatch ${c === p.color ? 'on' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <div class="field"><label>صورة الغلاف</label>
        <div class="row" style="gap:10px;align-items:center">
          <img id="s-photo-prev" src="${projPhoto(p)}" alt="" style="width:96px;height:64px;border-radius:10px;object-fit:cover;${projPhoto(p) ? '' : 'display:none'}">
          <input type="file" id="s-photo" accept="image/*" hidden>
          <button class="btn sm" id="s-photo-pick">${U.ico('plus', 14)} اختيار صورة</button>
          <button class="btn sm ghost" id="s-photo-clear">إزالة</button>
        </div>
        <p class="tiny muted" style="margin-top:6px">تظهر صورة المشروع في رأس المشروع وفي صفوف الملاحظات.</p>
      </div>
      <div class="field"><label>غلاف المشروع (رسم)</label><div class="covers" id="s-covers">${S.COVERS.map(c => `<button class="cover-pick ${c === S.coverOf(p) ? 'on' : ''}" data-cover="${c}">${c ? `<img src="./icons/cover-${c}.svg" alt="">` : '<span class="none">بدون</span>'}</button>`).join('')}</div></div>
      <div class="field"><label>بنر المشروع</label><div class="banners" id="s-banners">${S.BANNERS.map(b => `<button class="bn-pick banner bn-${b} ${b === S.bannerOf(p) ? 'on' : ''}" data-banner="${b}" style="background-color:${p.color}" aria-label="${b}"></button>`).join('')}</div></div>
      <div class="field"><label>أيقونة المشروع</label><div class="icons-grid" id="s-icons">${S.ICONS.map(ic => `<button class="${ic === (p.icon || 'doc') ? 'on' : ''}" data-icon="${ic}">${U.ico(ic, 20)}</button>`).join('')}</div></div>
      <div class="field"><label>الأعضاء</label>
        ${others.map(u => `<label class="check-row"><span class="check ${(p.memberIds || []).includes(u.id) ? 'on' : ''}" data-uid="${u.id}">✓</span>${U.avatar(u, 'sm')}<span class="grow">${U.esc(u.name)}</span></label>`).join('')}
      </div>
      <button class="btn" id="s-save">حفظ التعديلات</button>
      <button class="btn ghost" id="s-invite" style="margin-top:8px">${U.ico('link', 15)} رابط دعوة للمشروع</button>
      <p class="tiny muted" style="margin-top:6px">الرابط يدخّل حساباً انت عملته للمشروع، ولا ينشئ حساباً جديداً.</p>` : `<p class="small muted">الإعدادات للمسؤول فقط.</p>`}
    </div>`,
    mount(r) {
      if (!isOwner) return;
      let color = p.color, banner = S.bannerOf(p), icon = p.icon || 'doc', cover = S.coverOf(p);
      const photoInput = U.el('#s-photo', r);
      const pick = U.el('#s-photo-pick', r);
      if (pick) pick.addEventListener('click', () => photoInput.click());
      if (photoInput) photoInput.addEventListener('change', async () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        U.toast('بنرفع الصورة…');
        try {
          const blob = await shrinkImage(file);
          const path = await C.uploadCover(p.id, blob);
          await S.setProjectPhoto(p.id, path);
          await C.ensureCoverLinks(S.state.projects);
          U.toast('صورة الغلاف اتحفظت');
          render();
        } catch (e) {
          U.toast('الصورة مش راضية تترفع. جرّب صورة تانية.');
        }
      });
      const clear = U.el('#s-photo-clear', r);
      if (clear) clear.addEventListener('click', async () => {
        await S.setProjectPhoto(p.id, '');
        const prev = U.el('#s-photo-prev', r);
        if (prev) prev.style.display = 'none';
        U.toast('اتشالت');
        render();
      });

      U.on('[data-color]', 'click', e => {
        U.els('[data-color]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); color = e.currentTarget.dataset.color;
        U.els('[data-banner]', r).forEach(b => { b.style.backgroundColor = color; });
      }, r);
      U.on('[data-banner]', 'click', e => {
        U.els('[data-banner]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); banner = e.currentTarget.dataset.banner;
      }, r);
      U.on('[data-icon]', 'click', e => {
        U.els('[data-icon]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); icon = e.currentTarget.dataset.icon;
      }, r);
      U.on('[data-uid]', 'click', e => e.currentTarget.classList.toggle('on'), r);
      const inv = U.el('#s-invite', r);
      if (inv) inv.addEventListener('click', async () => {
        const res = await C.createInvite(p.id);
        if (res.error) return U.toast(res.error);
        const link = location.origin + location.pathname + '#/join/' + res.token;
        await U.copyText(link);
        U.openSheet(`<h2>رابط الدعوة</h2>
          <p class="small muted">ابعت الرابط ده لحد عنده حساب في NoteHub. أول ما يفتحه وهو داخل بحسابه، ينضم للمشروع. الرابط ينفع مرة واحدة وينتهي بعد ١٤ يوم.</p>
          <div class="card flat" style="word-break:break-all;direction:ltr;font-size:12px">${U.esc(link)}</div>
          <button class="btn" id="inv-copy" style="margin-top:10px">نسخ الرابط</button>`, (sheet) => {
          sheet.querySelector('#inv-copy').addEventListener('click', async () => { await U.copyText(link); U.toast('تم نسخ الرابط'); });
        });
      });
      U.el('#s-save', r).addEventListener('click', async () => {
        const memberIds = U.els('[data-uid].on', r).map(x => x.dataset.uid);
        await S.updateProject(p.id, {
          name: U.el('#s-name', r).value.trim() || p.name,
          desc: U.el('#s-desc', r).value.trim(), color, banner, icon, cover,
          memberIds: Array.from(new Set([p.ownerId, ...memberIds]))
        });
        announce(); U.toast('تم الحفظ'); render();
      });
    }
  };
}

// A join link only works for an account that already exists and is signed in.
function viewJoin(token) {
  if (!token) return { html: page(U.topBar('رابط دعوة', { back: '#/home' }) + `<div class="page">${U.emptyState('link', 'الرابط غير مكتمل', '')}</div>`, 'home') };
  if (!S.currentUser()) {
    localStorage.setItem('nh.join_pending', token);
    U.go('#/login');
    return { html: page(`<div class="page">${U.emptyState('lock', 'دخول مطلوب', 'ادخل بحسابك الأول، وبعدها الرابط يوديك للمشروع.')}</div>`, 'home') };
  }
  return {
    html: page(U.topBar('رابط دعوة', { back: '#/home' }) + `<div class="page"><div id="join-out">${U.emptyState('clock', 'بنجهّز الدعوة…', '')}</div></div>`, 'home'),
    async mount(r) {
      const out = U.el('#join-out', r);
      const res = await C.joinProject(token);
      if (res && res.ok) {
        localStorage.removeItem('nh.join_pending');
        await S.load(); announce();
        const p = S.project(res.project_id);
        out.innerHTML = U.emptyState('check', res.already ? 'انت عضو بالفعل' : 'تم الانضمام',
          p ? `المشروع: ${p.name}` : '', `<button class="btn orange" style="margin-top:12px" data-nav="#/project/${res.project_id}">افتح المشروع</button>`);
        U.bindNav(out);
        return;
      }
      const msg = res && res.error === 'used' ? 'الرابط استُخدم قبل كده.'
        : res && res.error === 'expired' ? 'الرابط انتهت مدته.'
          : res && res.error === 'revoked' ? 'الرابط ملغي.'
            : 'الرابط مش صحيح.';
      out.innerHTML = U.emptyState('lock', 'مش قادر أنضم', msg);
    }
  };
}

// ---------- admin ----------
function viewAdmin() {
  if (!S.can('manageUsers')) return { html: page(U.topBar('لوحة التحكم', { back: '#/me' }) + `<div class="page">${U.emptyState('🔒', 'غير مسموح', 'لوحة التحكم للمسؤول فقط.')}</div>`, 'me') };
  const users = S.state.users;
  const active = users.filter(u => !u.disabled).length;
  const ai = users.find(u => u.isAI);
  return {
    html: page(`${U.topBar('لوحة التحكم', { back: '#/me', right: `<button class="iconbtn" data-nav="#/add-user">+</button>` })}
    <div class="page">
      <div class="card flat">
        <b>أنت وحدك تُنشئ الحسابات</b>
        <p class="small muted">لا يوجد تسجيل ذاتي في NoteHub. تُنشئ الحساب، تضع كلمة المرور، وتُسلّمها لصاحبها.</p>
      </div>
      <div class="row" style="gap:8px;margin:12px 0">
        <span class="chip navy">الكل ${users.length}</span>
        <span class="chip">نشط ${active}</span>
        <span class="chip">موقوف ${users.length - active}</span>
      </div>
      <div class="card">
        ${users.map(u => `<div class="row" data-uid="${u.id}" style="padding:10px 0;border-bottom:1px solid var(--line)">
          ${U.avatar(u)}
          <div class="grow">
            <div class="row" style="gap:6px"><b>${U.esc(u.name)}</b>${u.isAI ? '<span class="chip ai">AI</span>' : ''}</div>
            <div class="tiny muted"><span dir="ltr">@${U.esc(u.username)}</span> · ${u.disabled ? 'موقوف' : 'نشط'}</div>
          </div>
          <span class="chip ${u.isAI ? 'ai' : ''}">${S.ROLES[u.role].ar}</span>
        </div>`).join('')}
      </div>
      ${ai ? `<div class="card">
        <div class="row between"><b>حساب Instinct</b><span class="chip ok">مفعّل</span></div>
        <p class="small muted">يشارك برأيه وأفكاره داخل المشاريع والنقاش، بدور مستشار.</p>
      </div>` : ''}
      <button class="btn orange" data-nav="#/add-user" style="margin-top:14px">إضافة مستخدم جديد</button>
      <p class="small muted center" style="margin-top:12px">اضغط على أي مستخدم لتغيير دوره أو مشاريعه، أو لإيقافه، أو لإعادة تعيين كلمة مروره.</p>
      <div class="card" style="margin-top:12px">
        <b>الأدوار</b>
        ${Object.entries(S.ROLES).filter(([k]) => k !== 'advisor').map(([k, v]) => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">
          <span class="chip">${v.ar}</span><span class="small muted grow">${S.ROLE_WHAT[k]}</span></div>`).join('')}
      </div>
    </div>`, 'me'),
    mount(r) {
      U.els('[data-uid]', r).forEach(row => row.addEventListener('click', () => openUserSheet(row.dataset.uid)));
    }
  };
}

function openUserSheet(uid) {
  const u = S.user(uid);
  if (!u) return;
  const projects = S.state.projects;
  const isMe = u.id === S.currentUser().id;
  U.openSheet(`<h2>${U.esc(u.name)}</h2>
    <p class="small muted" style="margin-bottom:10px"><span dir="ltr">@${U.esc(u.username)}</span>${u.isAI ? ' · حساب AI' : ''}</p>
    ${u.isAI ? `<p class="small muted">حساب Instinct يشارك بالرأي والأفكار بدور مستشار، ولا يسجّل الدخول بكلمة مرور.</p>` : `
    <div class="field"><label>الصورة الرمزية</label>
      <div class="avatar-pick" id="us-av">${C.AVATARS.map(a => `<button data-av="${a}" class="${a === (u.avatar || '') ? 'on' : ''}">${a}</button>`).join('')}</div>
    </div>
    <div class="field"><label>الدور</label>
      <select class="input" id="us-role">
        ${Object.entries(S.ROLES).map(([k, v]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${v.ar}</option>`).join('')}
      </select>
    </div>
    <div class="field"><label>المشاريع</label>
      ${projects.map(p => `<label class="check-row"><span class="check ${(p.memberIds || []).includes(u.id) ? 'on' : ''}" data-usp="${p.id}">✓</span>${U.projectDot(p)}<span class="grow">${U.esc(p.name)}</span></label>`).join('') || '<p class="small muted">لا مشاريع.</p>'}
    </div>
    <button class="btn" id="us-save">حفظ التعديلات</button>
    <div class="divider"></div>
    <button class="btn ghost" id="us-pass">إعادة تعيين كلمة المرور</button>
    <div id="us-pass-out"></div>
    ${isMe ? '' : `<button class="btn danger" id="us-toggle" style="margin-top:10px">${u.disabled ? 'تفعيل الحساب' : 'إيقاف الحساب'}</button>`}`}`,
  (sheet) => {
    sheet.querySelectorAll('[data-usp]').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
    sheet.querySelectorAll('#us-av [data-av]').forEach(b => b.addEventListener('click', async () => {
      const res = await C.setAvatar(u.id, b.dataset.av);
      if (res && res.error) { U.toast(res.error); return; }
      u.avatar = b.dataset.av;
      await S.persistUser(u);
      sheet.querySelectorAll('#us-av [data-av]').forEach(x => x.classList.toggle('on', x === b));
      U.toast('تم تغيير الصورة');
    }));
    const save = sheet.querySelector('#us-save');
    if (save) save.addEventListener('click', async () => {
      const role = sheet.querySelector('#us-role').value;
      const pids = Array.from(sheet.querySelectorAll('[data-usp].on')).map(x => x.dataset.usp);
      if (role !== u.role) await S.setUserRole(u.id, role);
      // The project list is hidden for the Instinct account, so saving its sheet
      // used to send an empty list and quietly untick it from every project.
      if (!u.isAI) await S.setUserProjects(u.id, pids);
      U.closeSheet(); announce(); U.toast('تم الحفظ'); render();
    });
    const pass = sheet.querySelector('#us-pass');
    if (pass) pass.addEventListener('click', async () => {
      const np = S.genPassword();
      const res = await S.resetPassword(u.id, np);
      if (res && res.error) { U.toast(res.error); return; }
      sheet.querySelector('#us-pass-out').innerHTML = `<div class="card flat" style="margin-top:10px">
        <div class="kv"><span class="k">اسم المستخدم</span><b dir="ltr">${U.esc(u.username)}</b></div>
        <div class="kv"><span class="k">كلمة المرور الجديدة</span><b dir="ltr">${U.esc(np)}</b></div>
        <button class="btn sm" id="us-copy" style="margin-top:10px">نسخ البيانات</button>
        <p class="tiny muted" style="margin-top:6px">تظهر مرة واحدة — انسخها وسلّمها له.</p></div>`;
      sheet.querySelector('#us-copy').addEventListener('click', () => {
        U.copyText(`NoteHub\nاسم المستخدم: ${u.username}\nكلمة المرور: ${np}`).then(() => U.toast('تم النسخ'));
      });
    });
    const toggle = sheet.querySelector('#us-toggle');
    if (toggle) toggle.addEventListener('click', async () => {
      const res = await S.setUserDisabled(u.id, !u.disabled);
      if (res && res.error) { U.toast(res.error); return; }
      U.closeSheet(); announce(); render();
      U.toast(u.disabled ? 'الحساب موقوف — لا يستطيع الدخول' : 'الحساب مفعّل');
    });
  });
}

function viewAddUser() {
  if (!S.can('manageUsers')) return { html: page(U.topBar('إضافة مستخدم', { back: '#/admin' }) + `<div class="page">${U.emptyState('🔒', 'غير مسموح', '')}</div>`, 'me') };
  const projects = S.state.projects;
  return {
    html: page(`${U.topBar('إضافة مستخدم', { back: '#/admin' })}
    <div class="page">
      <div class="card">
        <div class="field"><label>الاسم</label><input class="input" id="u-name" placeholder="مينا عبدالله"></div>
        <div class="field"><label>اسم المستخدم</label><input class="input" id="u-user" dir="ltr" placeholder="mina"></div>
        <div class="field"><label>الدور</label>
          <select class="input" id="u-role">
            <option value="editor">محرر — يكتب ويعلّق</option>
            <option value="viewer">مشاهد — يقرأ فقط</option>
            <option value="advisor">مستشار — رأي وأفكار بدون تعديل كلام الآخرين</option>
            <option value="owner">المسؤول — تحكم كامل</option>
          </select>
        </div>
        <div class="field"><label>كلمة المرور</label>
          <div class="row"><input class="input" id="u-pass" dir="ltr" value="${U.esc(S.genPassword())}">
          <button class="btn sm ghost" id="u-gen">توليد</button></div>
          <p class="tiny muted">تُسلّمها له بنفسك. لا توجد إعادة تعيين ذاتية.</p>
        </div>
        <div class="field"><label>المشاريع التي يفتحها</label>
          ${projects.length ? projects.map(p => `<label class="check-row"><span class="check" data-pid="${p.id}"></span>${U.projectDot(p)}<span class="grow">${U.esc(p.name)}</span></label>`).join('') : '<p class="small muted">لا مشاريع بعد.</p>'}
        </div>
        <div id="u-err"></div>
        <button class="btn orange" id="u-save">إنشاء الحساب</button>
      </div>
      <div id="u-done"></div>
    </div>`, 'me'),
    mount(r) {
      U.el('#u-gen', r).addEventListener('click', () => { U.el('#u-pass', r).value = S.genPassword(); });
      U.on('[data-pid]', 'click', e => e.currentTarget.classList.toggle('on'), r);
      U.el('#u-save', r).addEventListener('click', async () => {
        const name = U.el('#u-name', r).value.trim();
        const username = U.el('#u-user', r).value.trim();
        const password = U.el('#u-pass', r).value;
        const role = U.el('#u-role', r).value;
        const projectIds = U.els('[data-pid].on', r).map(x => x.dataset.pid);
        const err = U.el('#u-err', r);
        err.innerHTML = '';
        if (!name || !/^[a-z0-9._-]{3,}$/i.test(username)) return err.innerHTML = `<div class="err">اكتب الاسم واسم مستخدم إنجليزي (3 أحرف على الأقل).</div>`;
        if (password.length < 8) return err.innerHTML = `<div class="err">كلمة المرور 8 أحرف على الأقل.</div>`;
        const viaServer = C.signedIn();
        let res;
        if (viaServer) {
          try {
            const made = await C.adminUsers({ action: 'create', name, username, password, role });
            res = await S.adoptCloudUser({ id: made.id, name: made.name, username: made.username, role: made.role, password, projectIds });
          } catch (e) {
            return err.innerHTML = `<div class="err">${U.esc(e.message || 'تعذّر إنشاء الحساب على الخادم')}</div>`;
          }
        } else {
          res = await S.createUser({ name, username, password, role, projectIds });
        }
        if (res.error) return err.innerHTML = `<div class="err">${U.esc(res.error)}</div>`;
        announce();
        U.el('#u-done', r).innerHTML = `<div class="card" style="border:1px solid var(--orange)">
          <b>تم إنشاء الحساب</b>
          <div class="kv"><span class="k">اسم المستخدم</span><b dir="ltr">${U.esc(username)}</b></div>
          <div class="kv"><span class="k">كلمة المرور</span><b dir="ltr">${U.esc(password)}</b></div>
          <div class="btn-row" style="margin-top:12px">
            <button class="btn sm" id="u-copy">نسخ البيانات</button>
            <button class="btn sm ghost" id="u-again">حساب آخر</button>
          </div>
          <p class="tiny muted" style="margin-top:8px">${viaServer
            ? 'الحساب على الخادم: يدخل به من أي جهاز. هذه الكلمة لن تظهر مرة أخرى — انسخها الآن وسلّمها له.'
            : 'هذا الحساب على هذا الجهاز فقط (لا اتصال بالخادم). هذه الكلمة لن تظهر مرة أخرى — انسخها الآن.'}</p>
        </div>`;
        U.el('#u-copy', r).addEventListener('click', () => {
          U.copyText(`NoteHub\nاسم المستخدم: ${username}\nكلمة المرور: ${password}\nالرابط: ${location.origin + location.pathname}`)
            .then(() => U.toast('تم النسخ'));
        });
        U.el('#u-again', r).addEventListener('click', () => render());
        U.el('#u-name', r).value = ''; U.el('#u-user', r).value = '';
        U.el('#u-pass', r).value = S.genPassword();
        U.els('[data-pid]', r).forEach(x => x.classList.remove('on'));
      });
    }
  };
}

// ---------- create sheet ----------
function openCreateSheet() {
  const projects = S.myProjects();
  U.openSheet(`<h2>إضافة جديدة</h2>
    <button class="menu-item" id="c-note"><span class="ico">${U.ico('note', 18)}</span> ملاحظة جديدة</button>
    ${S.can('createProject') ? `<button class="menu-item" id="c-proj"><span class="ico">${U.ico('projects', 18)}</span> مشروع جديد</button>` : ''}
    ${projects.length ? `<div class="divider"></div><div class="tiny muted" style="margin-bottom:6px">ملاحظة داخل مشروع</div>
      ${projects.map(p => `<button class="menu-item" data-note-in="${p.id}">${U.projectDot(p)} ${U.esc(p.name)}</button>`).join('')}` : ''}`,
  (sheet) => {
    const n = sheet.querySelector('#c-note');
    if (n) n.addEventListener('click', () => { U.closeSheet(); U.go('#/new-note' + (projects.length === 1 ? '?project=' + projects[0].id : '')); });
    const pj = sheet.querySelector('#c-proj');
    if (pj) pj.addEventListener('click', () => { U.closeSheet(); U.go('#/new-project'); });
    sheet.querySelectorAll('[data-note-in]').forEach(b => b.addEventListener('click', () => {
      U.closeSheet(); U.go('#/new-note?project=' + b.dataset.noteIn);
    }));
  });
}


// ---------- keeping the installed app up to date ----------
function watchUpdates() {
  if (!('serviceWorker' in navigator)) return;
  // On the very first visit there is no controller yet; taking control then is
  // not an update, so do not reload the page for it.
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    const busy = document.querySelector('.sheet-back') || (document.activeElement && document.activeElement.isContentEditable);
    if (busy) { U.toast('فيه تحديث جديد — هيتم تحميله بعد ما تخلص'); return; }
    reloading = true;
    location.reload();
  });
  const check = async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    } catch (e) { /* offline */ }
  };
  check();
  // A phone that sits on an old cached build looks exactly like a broken screen,
  // so the app asks for a new build more often than the browser would.
  setInterval(check, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
}

// ---------- phone notifications on first open ----------
const PUSH_ASKED = 'nh.push.asked';
async function askPushOnce() {
  if (!S.currentUser()) return;
  try {
    const P = await import('./push.js');
    const { VAPID_PUBLIC } = await import('./config.js');
    if (!P.supported()) return;
    const st = await P.status();
    // Already on: still hand the server this device's subscription, so a row it
    // dropped is put back instead of the phone going quiet without a word.
    if (st === 'on') { await P.sync(VAPID_PUBLIC); return; }
    if (Notification.permission === 'granted') { await P.enable(VAPID_PUBLIC); return; }
    if (Notification.permission === 'denied') return;
    const last = Number(localStorage.getItem(PUSH_ASKED) || 0);
    if (Date.now() - last < 3 * 24 * 60 * 60 * 1000) return;
    setTimeout(() => {
      U.openSheet(`<h2>إشعارات على الموبايل</h2>
        <p class="small muted" style="margin-bottom:14px">لما حد يكتب في مشروعك، يوصلك تنبيه على الموبايل. تقدر توقفها في أي وقت من الإشعارات.</p>
        <button class="btn orange" id="push-yes">تفعيل</button>
        <button class="btn ghost" id="push-later" style="margin-top:8px">مش دلوقتي</button>`, (sheet) => {
        sheet.querySelector('#push-yes').addEventListener('click', async () => {
          localStorage.setItem(PUSH_ASKED, String(Date.now()));
          const res = await P.enable(VAPID_PUBLIC);
          U.closeSheet();
          U.toast(res && res.error ? res.error : 'تم تفعيل الإشعارات');
        });
        sheet.querySelector('#push-later').addEventListener('click', () => {
          localStorage.setItem(PUSH_ASKED, String(Date.now()));
          U.closeSheet();
        });
      });
    }, 2500);
  } catch (e) { /* push unavailable */ }
}


// ---------- presence heartbeat ----------
function startHeartbeat() {
  const beat = async () => {
    if (document.visibilityState !== 'visible') return;
    if (!S.currentUser() || !C.signedIn()) return;
    S.markSeen();
    await C.beat();
  };
  beat();
  setInterval(beat, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') beat(); });
}

// ---------- boot ----------
(async function boot() {
  L.initLang();
  showSplash();
  await S.load();
  applyTheme();
  // Queue writes from the very first screen, even with no live session: what he
  // writes while the session is being fixed has to be waiting afterwards.
  C.hookWrites();
  if (C.signedIn() && navigator.onLine) {
    try {
      // The first screen comes from the copy on this device; the server copy
      // arrives behind it. Waiting for every table here left the phone on the
      // loading line for as long as the network took.
      const pulled = await Promise.race([
        C.pull(),
        new Promise(res => setTimeout(() => res(null), 2500))
      ]);
      if (pulled) {
        const rows = C.toLocal(pulled);
        const queued = await C.outboxIds();
        C.suspend(true);
        await S.applyCloudRows(rows, queued);
        await S.pruneToServer(rows, queued);
        C.suspend(false);
        C.hookWrites();
      }
      C.hookWrites();
      C.startSync(async (data) => {
        C.suspend(true);
        const rows = C.toLocal(data);
        const queued = await C.outboxIds();
        await S.applyCloudRows(rows, queued);
        await S.pruneToServer(rows, queued);
        C.suspend(false);
        S.retryAudioUploads().catch(() => {});
        repaintFromRemote();
        C.ensureCoverLinks(S.state.projects).then(ok => { if (ok) repaintFromRemote(); }).catch(() => {});
        C.ensureCoverLinks(S.state.projects).then(ok => { if (ok) repaintFromRemote(); }).catch(() => {});
      });
    } catch (e) {
      // stay on the device copy; the next login or reload retries
      console.warn('cloud unavailable', e.message);
    }
  }
  if (!location.hash) {
    if (S.currentUser()) location.hash = '#/home';
    else if (S.isSetupNeeded() && !navigator.onLine) location.hash = '#/setup';
    // Three slides, once per device. Set nh.welcome_on to 0 to keep it away.
    else if (localStorage.getItem('nh.welcome_on') !== '0' && !localStorage.getItem('nh.onboarded')) location.hash = '#/welcome';
    else location.hash = '#/login';
  }
  try { await render(); }
  catch (e) { console.error('first render failed', e); }
  // Cover photos are private, so their links are signed on demand; repaint once
  // when the first batch comes back.
  C.ensureCoverLinks(S.state.projects).then(ok => { if (ok) render(); }).catch(() => {});
  hideSplash();
  U.updateBadge();
  setInterval(() => U.updateBadge(), 30000);
  watchUpdates();
  startHeartbeat();
  // Say it when the phone has no connection: work still saves and uploads later.
  const offlineBar = document.createElement('div');
  offlineBar.className = 'offline-bar';
  offlineBar.textContent = 'مفيش إنترنت — اللي بتكتبه بيتحفظ على الجهاز وهيرفع لوحده لما الاتصال يرجع';
  const syncOffline = () => {
    if (navigator.onLine) { if (offlineBar.parentNode) offlineBar.remove(); }
    else if (!offlineBar.parentNode) document.body.prepend(offlineBar);
  };
  window.addEventListener('online', syncOffline);
  window.addEventListener('offline', syncOffline);
  syncOffline();
  // Coming back to the app is the moment to pick up a new build, so a release
  // does not sit behind an old cache until the browser feels like checking.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
  });
  askPushOnce();
})();

export { render, announce as refresh };

// A phone photo is several megabytes; the cover only needs to look sharp on a
// phone screen, so it is scaled down before it leaves the device.
async function shrinkImage(file, max = 1400) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.85));
    return blob || file;
  } catch (e) {
    return file;
  }
}
