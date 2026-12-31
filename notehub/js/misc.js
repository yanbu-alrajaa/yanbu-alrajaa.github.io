// Notifications, profile, settings, search and the "what changed" summary.
import * as S from './store.js';
import * as LOCK from './lock.js';
import * as U from './ui.js';
import * as C from './cloud.js';
import * as P from './push.js';
import { VAPID_PUBLIC, BUILD } from './config.js';

// The build number travels with anything copied out of the app, so a report
// from a phone says which version produced it.
try { window.__nhBuild = BUILD; } catch (e) {}
import * as L from './i18n.js';

// app.js owns the renderer; this module asks it to repaint.
const render = () => (window.__nhRender ? window.__nhRender() : location.reload());

// ---------- notifications ----------
export function viewNotifications() {
  const rows = S.notifications();
  const muted = new Set(S.state.settings.mutedProjects || []);
  const visible = rows.filter(n => !n.projectId || !muted.has(n.projectId));
  const unread = visible.filter(n => n.unread).length;

  // Day by day, so "today" is easy to see.
  const dayKey = (ts) => new Date(ts).toDateString();
  const dayLabel = (ts) => {
    const d = new Date(ts), now = new Date();
    const same = (a, b) => a.toDateString() === b.toDateString();
    if (same(d, now)) return 'اليوم';
    const y = new Date(now.getTime() - 86400000);
    if (same(d, y)) return 'أمس';
    return d.toLocaleDateString(S.locale(), { day: 'numeric', month: 'long' });
  };
  const groups = [];
  for (const n of visible.slice(0, 80)) {
    const k = dayKey(n.at);
    if (!groups.length || groups[groups.length - 1].key !== k) groups.push({ key: k, label: dayLabel(n.at), rows: [] });
    groups[groups.length - 1].rows.push(n);
  }

  const FILTERS = [['all', 'الكل'], ['projects', 'المشاريع'], ['comments', 'التعليقات']];
  const body = `${U.topBar('الإشعارات', {
    right: `<button class="iconbtn" id="notif-settings">${U.ico('gear', 20)}</button>`,
    sub: unread ? `${unread} جديد` : 'لا جديد'
  })}
  <div class="page">
    <div class="sortrow" id="notif-filters" style="margin-bottom:10px">${FILTERS.map(([k, l], i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-nfilter="${k}">${l}</button>`).join('')}</div>
    <div id="notif-list">
    ${visible.length ? groups.map(g => `<div class="notif-day">${U.esc(g.label)}</div>
      <div class="card">${g.rows.map(n => {
        const u = S.user(n.userId);
        const p = n.projectId ? S.project(n.projectId) : null;
        return `<button class="menu-item notif-row" data-kind="${U.esc(n.type || '')}" data-go="${U.esc(n.go || '')}"
          style="align-items:flex-start;${p ? 'border-inline-start:3px solid ' + p.color + ';' : ''}">
          ${U.avatar(u, 'sm')}
          <div class="grow">
            <div class="small">${p ? `<b style="color:${p.color}">${U.esc(p.name)}</b>: ` : ''}${U.esc(n.text)}</div>
            <div class="tiny muted">${n.count > 1 ? `${n.count} تغيير · ` : ''}${U.esc(S.fmtWhen(n.at))}</div>
          </div>
          ${n.unread ? '<span class="dot" style="background:var(--orange);margin-top:6px"></span>' : ''}
        </button>`;
      }).join('')}</div>`).join('') : U.emptyState('bell', 'لا إشعارات', 'كل جديد في مشاريعك يظهر هنا.')}
    </div>
    ${visible.length ? `<button class="btn ghost" id="notif-read-all" style="margin-top:12px">تحديد الكل كمقروء</button>` : ''}
  </div>`;
  return {
    html: body + U.navHTML('notifications'),
    mount(r) {
      U.el('#notif-settings', r).addEventListener('click', openNotifSettings);
      const list = U.el('#notif-list', r);
      U.on('[data-nfilter]', 'click', e => {
        const rows = U.els('.notif-row', list || r);
        U.els('[data-nfilter]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on');
        const f = e.currentTarget.dataset.nfilter;
        rows.forEach(row => {
          const kind = row.dataset.kind || '';
          const talk = kind === 'room.message' || kind === 'comment.add' || kind === 'comment.reply' || kind === 'mention';
          const show = f === 'all' || (f === 'comments' && talk) || (f === 'projects' && !talk);
          row.style.display = show ? '' : 'none';
        });
      }, r);
      const readAll = U.el('#notif-read-all', r);
      if (readAll) readAll.addEventListener('click', async () => {
        await S.markNotificationsSeen();
        U.updateBadge(); render();
      });
      U.els('[data-go]', r).forEach(b => b.addEventListener('click', () => {
        if (b.dataset.go) { U.go(b.dataset.go); return; }
        const pid = b.dataset.open, paraId = b.dataset.para, target = b.dataset.target;
        // Straight to the paragraph the notification is about, when we know it.
        if (paraId) {
          const note = S.state.notes.find(n => (n.paragraphs || []).some(x => x.id === paraId));
          if (note) { U.go('#/note/' + note.id + '?para=' + paraId); return; }
        }
        if (target && S.note(target)) { U.go('#/note/' + target); return; }
        if (pid) U.go('#/project/' + pid + '?tab=activity');
      }));
      // Give the eye a moment to see what is new before it is marked read.
      setTimeout(() => { S.markNotificationsSeen().then(() => U.updateBadge()); }, 2500);
    }
  };
}

function openNotifSettings() {
  const projects = S.myProjects();
  const muted = new Set(S.state.settings.mutedProjects || []);
  const quiet = S.state.settings.quiet || { from: '23:00', to: '07:00', on: false };
  U.openSheet(`<h2>الإشعارات</h2>
    <p class="small muted" style="margin-bottom:8px">الإشعارات داخل التطبيق تشتغل وأنت فاتحه. لو فعّلت إشعار الهاتف، يوصلك تنبيه على الموبايل ولو التطبيق مقفول.</p>
    <div class="card flat" style="margin-bottom:12px">
      <div class="row between"><b>إشعارات على الموبايل</b>
        <button class="btn sm" id="push-toggle">…</button></div>
      <p class="tiny muted" id="push-note" style="margin-top:6px"></p>
    </div>
    <div class="section-title"><h2>إشعارات المشاريع</h2></div>
    <p class="tiny muted" style="margin:-4px 0 8px">العلامة ✓ معناها إن إشعارات المشروع شغالة. شيل العلامة لو مش عايز تنبيهات من مشروع معين.</p>
    ${projects.map(p => `<label class="check-row"><span class="check ${muted.has(p.id) ? '' : 'on'}" data-mute="${p.id}">✓</span>${U.projectDot(p)}<span class="grow">${U.esc(p.name)}</span></label>`).join('') || '<p class="small muted">لا مشاريع.</p>'}
    <div class="section-title"><h2>ساعات الهدوء</h2></div>
    <label class="check-row"><span class="check ${quiet.on ? 'on' : ''}" id="q-on">✓</span><span class="grow">إسكات الصوت في هذه الساعات</span></label>
    <div class="row" style="gap:10px;margin-top:10px">
      <input class="input" type="time" id="q-from" value="${quiet.from}">
      <input class="input" type="time" id="q-to" value="${quiet.to}">
    </div>
    <button class="btn orange" id="q-save" style="margin-top:14px">حفظ</button>`, (sheet) => {
    const pushBtn = sheet.querySelector('#push-toggle');
    const pushNote = sheet.querySelector('#push-note');
    const paintPush = async (st) => {
      const s2 = st || await P.status();
      pushBtn.textContent = s2 === 'on' ? 'إيقاف' : s2 === 'unsupported' ? 'غير مدعوم' : 'تفعيل';
      pushBtn.disabled = s2 === 'unsupported';
      pushNote.textContent = s2 === 'on' ? 'مفعّلة على هذا الجهاز.'
        : s2 === 'denied' ? 'المتصفح رافض الإشعارات — فعّلها من إعدادات الموقع.'
        : s2 === 'unsupported' ? 'المتصفح ده مش بيدعم إشعارات الهاتف. على iPhone لازم تضيف التطبيق للشاشة الرئيسية الأول.'
        : 'اضغط تفعيل وسيقول المتصفح هل توافق.';
    };
    paintPush();
    pushBtn.addEventListener('click', async () => {
      const st = await P.status();
      if (st === 'on') { await P.disable(); await paintPush('off'); U.toast('تم إيقاف إشعار الهاتف'); return; }
      const res = await P.enable(VAPID_PUBLIC);
      if (res && res.error) { U.toast(res.error); return; }
      await paintPush('on'); U.toast('تم تفعيل إشعار الهاتف');
    });
    sheet.querySelectorAll('[data-mute]').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
    sheet.querySelector('#q-on').addEventListener('click', e => e.currentTarget.classList.toggle('on'));
    sheet.querySelector('#q-save').addEventListener('click', async () => {
      const onIds = Array.from(sheet.querySelectorAll('[data-mute].on')).map(x => x.dataset.mute);
      const list = projects.map(p => p.id).filter(id => !onIds.includes(id));
      await S.setSetting('mutedProjects', list);
      await S.setSetting('quiet', {
        on: sheet.querySelector('#q-on').classList.contains('on'),
        from: sheet.querySelector('#q-from').value,
        to: sheet.querySelector('#q-to').value
      });
      U.closeSheet();
      U.toast('تم الحفظ');
    });
  });
}

export function inQuietHours() {
  const q = S.state.settings.quiet;
  if (!q || !q.on) return false;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const [fh, fm] = (q.from || '23:00').split(':').map(Number);
  const [th, tm] = (q.to || '07:00').split(':').map(Number);
  const from = fh * 60 + fm, to = th * 60 + tm;
  return from <= to ? (mins >= from && mins < to) : (mins >= from || mins < to);
}

// ---------- profile ----------
// What the phone reports about its own screen, in one short line: it turns a
// screenshot of this screen into a measurement instead of a guess.
function deviceLine() {
  const i = window.__nhInsets || {};
  const n = (v) => (typeof v === 'number' ? v : '?');
  return `screen ${n(i.screenH)} · inner ${n(i.innerH)} · sat ${n(i.sat)} · sab ${n(i.sab)}${i.standalone ? ' · standalone' : ''}`;
}

export function viewProfile() {
  const me = S.currentUser();
  const mine = S.myProjects();
  const body = `${U.topBar('حسابي')}
  <div class="page">
    <div class="card" style="text-align:center;padding:22px">
      ${U.avatar(me, 'lg')}
      <h2 style="margin-top:10px">${U.esc(me.name)}</h2>
      <div class="small muted" dir="ltr">@${U.esc(me.username)}</div>
      <div class="pill-row" style="justify-content:center;margin-top:10px">
        <span class="chip ${me.isAI ? 'ai' : 'navy'}">${S.ROLES[me.role].ar}</span>
        <span class="chip">${mine.length} مشروع</span>
      </div>
      <button class="btn sm ghost" id="pick-avatar" style="margin-top:12px">تغيير الصورة</button>
    </div>
    <div class="card" style="margin-top:12px">
      ${S.can('manageUsers') ? `<button class="menu-item" data-nav="#/admin"><span class="ico">👥</span> لوحة التحكم والحسابات</button>` : ''}
      <button class="menu-item" data-nav="#/settings"><span class="ico">⚙</span> الإعدادات</button>
      <button class="menu-item" id="add-home"><span class="ico">📲</span> أضف التطبيق إلى الشاشة الرئيسية</button>
      <button class="menu-item" id="logout" style="color:var(--danger)"><span class="ico">↩︎</span> تسجيل الخروج</button>
    </div>
    <p class="small muted center" style="margin-top:16px">NoteHub — نسخة الويب الأولى</p>
    <p class="tiny muted center" style="margin-top:4px">الإصدار <b dir="ltr">${U.esc(BUILD)}</b></p>
    <p class="tiny muted center" style="margin-top:2px" dir="ltr">${U.esc(deviceLine())}</p>
  </div>`;
  return {
    html: body + U.navHTML('me'),
    mount(r) {
      U.el('#pick-avatar', r).addEventListener('click', () => {
        const cur = S.currentUser().avatar || '';
        U.openSheet(`<h2>الصورة الرمزية</h2>
          <p class="small muted" style="margin-bottom:10px">اختار رمز يعبّر عنك، ويظهر لكل الأعضاء في كل المشاريع.</p>
          <div class="avatar-pick">${C.AVATARS.map(a => `<button data-av="${a}" class="${a === cur ? 'on' : ''}">${a}</button>`).join('')}</div>
          <button class="btn ghost" id="av-clear" style="margin-top:12px">بدون رمز (أول حرف من الاسم)</button>`, (sheet) => {
          sheet.querySelectorAll('[data-av]').forEach(b => b.addEventListener('click', async () => {
            const res = await C.setAvatar(S.currentUser().id, b.dataset.av);
            if (res && res.error) { U.toast(res.error); return; }
            const me2 = S.state.users.find(u => u.id === S.currentUser().id);
            if (me2) { me2.avatar = b.dataset.av; await S.persistUser(me2); }
            U.closeSheet(); U.toast('تم تغيير الصورة');
            location.reload();
          }));
          sheet.querySelector('#av-clear').addEventListener('click', async () => {
            await C.setAvatar(S.currentUser().id, '');
            const me2 = S.state.users.find(u => u.id === S.currentUser().id);
            if (me2) { me2.avatar = ''; await S.persistUser(me2); }
            U.closeSheet(); location.reload();
          });
        });
      });
      U.el('#logout', r).addEventListener('click', () => { S.logout(); U.go('#/login'); });
      U.el('#add-home', r).addEventListener('click', () => {
        const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
        U.openSheet(`<h2>تثبيت NoteHub</h2>
          <p class="small">${ios
            ? 'من سفاري: زر المشاركة ⤴︎ ثم «إضافة إلى الشاشة الرئيسية» ثم «إضافة».'
            : 'من كروم: القائمة ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p>
          <p class="small muted">بعد التثبيت يفتح التطبيق بحالته الخاصة، ويشتغل بدون إنترنت، ويظهر عليه عدّاد الإشعارات.</p>`);
      });
    }
  };
}

// ---------- settings ----------
export function viewSettings() {
  const me = S.currentUser();
  const theme = S.theme();
  const deleted = S.state.notes.filter(n => n.deletedAt && S.isMember(S.project(n.projectId)));
  const body = `${U.topBar('الإعدادات', { back: '#/me' })}
  <div class="page">
    <div class="section-title"><h2>اللغة</h2></div>
    <div class="card">
      <div class="pill-row">${L.LANGS.map(([k, label]) => `<button class="chip ${L.currentLang() === k ? 'navy' : ''}" data-lang="${k}">${label}</button>`).join('')}</div>
      <p class="tiny muted" style="margin-top:6px">العربية هي اللغة الأساسية، والإنجليزية تغطي شاشات التطبيق.</p>
    </div>

    <div class="section-title"><h2>المظهر</h2></div>
    <div class="card">
      <div class="pill-row">
        ${[['auto', 'تلقائي'], ['light', 'فاتح'], ['dark', 'داكن']].map(([k, label]) =>
          `<button class="chip ${theme === k ? 'navy' : ''}" data-theme="${k}">${label}</button>`).join('')}
      </div>
    </div>

    <div class="section-title"><h2>الإشعارات</h2></div>
    <div class="card"><button class="menu-item" id="set-notif"><span class="ico">🔔</span> إشعارات المشاريع وساعات الهدوء</button></div>

    <div class="section-title"><h2>الأجهزة المتصلة</h2></div>
    <div class="card" id="devices"><p class="small muted">بنجيب الأجهزة…</p></div>

    <div class="section-title"><h2>حالة التطبيق</h2></div>
    <div class="card"><button class="menu-item" id="set-status"><span class="ico">${U.ico('check', 18)}</span> قائمة اللي خلص واللي لسه</button></div>

    <div class="section-title"><h2>قفل الجهاز</h2></div>
    <div class="card" id="lock-card"><p class="small muted">بنجيب حالة القفل…</p></div>

    <div class="section-title"><h2>البيانات</h2></div>
    <div class="card"><button class="menu-item" id="set-refresh"><span class="ico">⟳</span> تحديث البيانات من الخادم</button></div>

    <div class="section-title"><h2>الحساب</h2></div>
    <div class="card">
      <button class="menu-item" id="set-pass"><span class="ico">🔑</span> تغيير كلمة المرور</button>
      ${S.can('manageUsers') ? `<button class="menu-item" data-nav="#/admin"><span class="ico">👥</span> لوحة التحكم</button>` : ''}
    </div>

    ${S.can('trash') ? `<div class="section-title"><h2>السلة</h2></div>
    <div class="card">
      ${deleted.length ? deleted.map(n => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">
        <div class="grow"><b class="small">${U.esc(n.title)}</b>
          <div class="tiny muted">${U.esc(S.fmtWhen(n.deletedAt))}</div></div>
        <button class="btn sm ghost" data-restore="${n.id}">استعادة</button>
      </div>`).join('') : '<p class="small muted">السلة فاضية. المحذوف يفضل 30 يوماً.</p>'}
    </div>` : ''}

    <div class="section-title"><h2>عن التطبيق</h2></div>
    <div class="card">
      <div class="kv"><span class="k">النسخة</span><span>1.0 — الويب</span></div>
      <div class="kv"><span class="k">التخزين</span><span>على هذا الجهاز</span></div>
      <div class="kv"><span class="k">المزامنة بين الأجهزة</span><span class="muted">تحتاج الخادم</span></div>
    </div>
    <p class="small muted" style="margin-top:12px">كل ما تكتبه يُحفظ على جهازك فوراً. لو النت قطع، الكتابة تكمل وتُرفع لوحدها لما يرجع — مفيش شاشة اختيار ولا خطوة يدوية.</p>
  </div>`;
  return {
    html: body + U.navHTML('me'),
    mount(r) {
      U.els('[data-theme]', r).forEach(b => b.addEventListener('click', () => {
        S.setTheme(b.dataset.theme);
        document.documentElement.dataset.theme =
          b.dataset.theme === 'dark' || (b.dataset.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
        U.els('[data-theme]', r).forEach(x => x.classList.toggle('navy', x.dataset.theme === b.dataset.theme));
        if (window.__nhRender) window.__nhRender();
      }));
      U.els('[data-lang]', r).forEach(b => b.addEventListener('click', () => {
        L.setLang(b.dataset.lang);
        render();
      }));
      U.el('#set-notif', r).addEventListener('click', openNotifSettings);
      paintLockCard(r);
      const st = U.el('#set-status', r);
      if (st) st.addEventListener('click', () => U.go('#/status'));
      // Connected devices: every browser he signed in on, and which one this is.
      (async () => {
        const box = U.el('#devices', r);
        if (!box) return;
        const list = await C.listDevices();
        if (!list.length) { box.innerHTML = '<p class="small muted">مفيش أجهزة مسجلة بعد. هتظهر أول ما يتصل نت.</p>'; return; }
        box.innerHTML = list.map(d => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">
          <span class="ico">${U.ico('phone', 18)}</span>
          <div class="grow"><div class="small"><b>${U.esc(d.label)}</b> ${d.current ? '<span class="chip ok">هذا الجهاز</span>' : ''}</div>
          <div class="tiny muted">آخر ظهور ${U.esc(S.fmtWhen(d.lastSeen))}</div></div>
          ${d.current ? '' : `<button class="btn sm ghost" data-forget="${d.id}">إزالة</button>`}
        </div>`).join('');
        // Delegated, so a repaint cannot leave a dead button behind.
        box.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-forget]');
          if (!b) return;
          const res = await C.forgetDevice(b.dataset.forget);
          if (res.error) return U.toast(res.error);
          U.toast('اتشال من القائمة');
          render();
        });
      })();
      const rf = U.el('#set-refresh', r);
      if (rf) rf.addEventListener('click', async () => {
        U.toast('بنحدّث البيانات…');
        await S.resetLocalData();
        try {
          const data = await C.pull();
          const rows = C.toLocal(data);
          C.suspend(true); await S.applyCloudRows(rows); C.suspend(false);
          U.toast('تم التحديث');
        } catch (e) { U.toast('تعذّر التحديث — تحقق من الاتصال'); }
        render();
      });
      U.el('#set-pass', r).addEventListener('click', () => changePassword(me));
      U.els('[data-restore]', r).forEach(b => b.addEventListener('click', async () => {
        await S.trashNote(b.dataset.restore, false);
        U.toast('تمت الاستعادة'); location.reload();
      }));
    }
  };
}

function changePassword(me) {
  U.openSheet(`<h2>تغيير كلمة المرور</h2>
    <div class="field"><label>كلمة المرور الحالية</label><input class="input" type="password" id="cp-old"></div>
    <div class="field"><label>الجديدة</label><input class="input" type="password" id="cp-new"></div>
    <div id="cp-err"></div>
    <button class="btn orange" id="cp-save">حفظ</button>`, (sheet) => {
    sheet.querySelector('#cp-save').addEventListener('click', async () => {
      const oldP = sheet.querySelector('#cp-old').value;
      const newP = sheet.querySelector('#cp-new').value;
      const err = sheet.querySelector('#cp-err');
      const check = await S.login(me.username, oldP);
      if (check.error) return err.innerHTML = `<div class="err">كلمة المرور الحالية غير صحيحة.</div>`;
      if (newP.length < 8) return err.innerHTML = `<div class="err">الجديدة 8 أحرف على الأقل.</div>`;
      await S.resetPassword(me.id, newP);
      U.closeSheet();
      U.toast('تم تغيير كلمة المرور');
    });
  });
}

// ---------- search ----------
export function viewSearch() {
  const FILTERS = [['all', 'الكل'], ['project', 'المشاريع'], ['note', 'الملاحظات'], ['paragraph', 'الفقرات'], ['room', 'الغرف'], ['user', 'الناس']];
  return {
    html: `${U.topBar('البحث', { back: '#/home' })}
    <div class="page">
      <input class="input" id="q" placeholder="ابحث في المشاريع والملاحظات والغرف والأعضاء" autofocus>
      <div class="sortrow" id="q-filters" style="margin:10px 0">${FILTERS.map(([k, l], i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-filter="${k}">${l}</button>`).join('')}</div>
      <label class="check-row" style="border:0"><span class="check on" id="norm">${U.ico('check', 14)}</span>
        <span class="grow small">تجاهل التشكيل والهمزات</span></label>
      <div id="results"></div>
    </div>`,
    mount(r) {
      const input = U.el('#q', r);
      const norm = U.el('#norm', r);
      const out = U.el('#results', r);
      let filter = 'all';
      // The matched word is marked in the result, so the eye lands on it.
      const mark = (text, q) => {
        const esc = U.esc(text || '');
        const term = (q || '').trim();
        if (!term) return esc;
        const t = S.arPattern(term);
        if (!t) return esc;
        try { return esc.replace(new RegExp(t, 'gi'), m => `<mark>${m}</mark>`); } catch (e) { return esc; }
      };
      const run = () => {
        const q = input.value.trim();
        if (!q) { out.innerHTML = '<p class="small muted center" style="margin-top:24px">اكتب كلمة للبحث.</p>'; return; }
        let rows = S.searchAll(q, { ignoreDiacritics: norm.classList.contains('on') });
        // A paragraph hit is still a note hit for the person filtering.
        if (filter !== 'all') rows = rows.filter(x => x.kind === filter || (filter === 'note' && x.kind === 'paragraph'));
        if (!rows.length) { out.innerHTML = U.emptyState('search', 'لا نتائج', 'جرّب كلمة أقصر أو شيل التشكيل.'); return; }
        out.innerHTML = `<div class="card" style="margin-top:12px">${rows.map(x => `
          <button class="menu-item" data-kind="${x.kind}" data-id="${x.id}" data-proj="${x.projectId || ''}">
            <span class="ico">${U.ico(x.kind === 'project' ? 'projects' : x.kind === 'note' ? 'doc' : x.kind === 'room' ? 'chat' : x.kind === 'user' ? 'users' : 'note', 18)}</span>
            <div class="grow"><div class="small"><b>${mark(x.title, q)}</b></div>
            <div class="tiny muted ellipsis">${mark(x.sub || '', q)}</div></div>
          </button>`).join('')}</div>`;
        U.els('[data-kind]', out).forEach(b => b.addEventListener('click', () => {
          const k = b.dataset.kind;
          if (k === 'project') U.go('#/project/' + b.dataset.id);
          else if (k === 'note' || k === 'paragraph') U.go('#/note/' + b.dataset.id);
          else if (k === 'room') U.go('#/project/' + b.dataset.proj + '?tab=room');
          else if (k === 'user') U.go('#/admin');
        }));
      };
      input.addEventListener('input', run);
      norm.addEventListener('click', () => { norm.classList.toggle('on'); norm.innerHTML = norm.classList.contains('on') ? U.ico('check', 14) : ''; run(); });
      U.on('[data-filter]', 'click', e => {
        U.els('[data-filter]', r).forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on'); filter = e.currentTarget.dataset.filter; run();
      }, r);
      run();
    }
  };
}

// The fingerprint lock, as one switch. It is per device: a phone can be locked
// while a laptop is not.
async function paintLockCard(r) {
  const box = U.el('#lock-card', r);
  if (!box) return;
  const ok = await LOCK.supported();
  if (!ok) {
    box.innerHTML = '<p class="small muted">الجهاز أو المتصفح ده مش بيدعم القفل بالبصمة أو الوش. جرّب من تطبيق NoteHub على الموبايل.</p>';
    return;
  }
  const on = LOCK.isOn();
  box.innerHTML = `<div class="row between">
      <div class="grow"><b>افتح بالبصمة أو الوش</b><div class="tiny muted">${on ? 'مفعّل على الجهاز ده.' : 'مقفول.'}</div></div>
      <button class="chip ${on ? 'navy' : ''}" id="lock-toggle">${on ? 'مفعّل' : 'مقفول'}</button>
    </div>
    <p class="tiny muted" style="margin-top:8px">${on ? 'كل مرة تفتح التطبيق على الجهاز ده هيسألك بصمة أو وش قبل ما يبان أي حاجة.' : 'لما تفعّله، التطبيق على الجهاز ده مش هيفتح غير ببصمتك.'}</p>`;
  U.el('#lock-toggle', r).addEventListener('click', async () => {
    if (LOCK.isOn()) { LOCK.disable(); U.toast('القفل اتشال من الجهاز ده'); paintLockCard(r); return; }
    try {
      await LOCK.enable(S.currentUser());
      U.toast('القفل اتفعّل على الجهاز ده');
    } catch (e) { U.toast(String(e.message || 'ما قدرناش نفعّل القفل')); }
    paintLockCard(r);
  });
}

// ---------- the acceptance list ----------
// One line per thing the app is supposed to do, with what is actually true of
// it today. Kept in one place so it is easy to correct as work lands.
const ACCEPT = [
  ['done', 'الحسابات', 'المسؤول وحده ينشئ الحسابات، ولا يوجد تسجيل ذاتي.'],
  ['done', 'المشاريع', 'ألوان وأيقونات وأغلفة وصورة غلاف، وملخص مكتوب.'],
  ['done', 'الملاحظات والفقرات', 'كل عضو يكتب فقراته، ولا أحد يعدّل كلام غيره، والتاريخ محفوظ.'],
  ['done', 'التنسيق داخل الفقرة', 'عريض ومائل وتسطير وعناوين وقوائم وروابط وألوان.'],
  ['done', 'الإدراج داخل الملاحظة', 'صورة من الجهاز، جدول، وملف من ملفات المشروع.'],
  ['done', 'سلة المحذوفات', 'للملاحظات والملفات، ٣٠ يوم وعدّاد واستعادة.'],
  ['done', 'المهام', 'حالات وأولوية وفلاتر وإسناد وتنبيه لصاحب المهمة.'],
  ['done', 'تقرير اليوم', 'تقرير لكل عضو قبل وبعد، مع صور.'],
  ['done', 'ملفات المشروع', 'رفع وتصنيف وبحث ونسخ متعددة وروابط موقّعة.'],
  ['done', 'غرفة النقاش', 'نص وصوت ورد مقتبس وتفاعلات وملفات وتحديث لحظي وفتح على آخر رسالة.'],
  ['done', 'الاجتماعات', 'جدولة من الغرفة أو من داخل ملاحظة، وملخص بعد الاجتماع.'],
  ['done', 'البحث العربي', 'يتسامح مع الهمزات والتاء المربوطة والأرقام العربية.'],
  ['done', 'الأدوار', 'المسؤول ومدير ومحرر ومشاهد، والقواعد مطبقة في التطبيق والخادم.'],
  ['done', 'شارة الأيقونة', 'عدد غير المقروء يظهر على أيقونة التطبيق.'],
  ['done', 'قفل الجهاز', 'فتح بالبصمة أو الوش على الجهاز اللي تفعّله.'],
  ['done', 'العمل دون اتصال', 'الشغل محفوظ على الجهاز، وشريط يقول إن كان اتزامن أو لسه.'],
  ['done', 'الأرقام والتواريخ', 'أسماء عربية وأرقام لاتينية في العربي، وأسماء إنجليزية في الإنجليزي.'],
  ['part', 'الترجمة الإنجليزية', 'شاشات التطبيق مترجمة، وبعض نصوص المحتوى لسه عربي.'],
  ['done', 'رسومات شاشات الترحيب', 'الثلاث شاشات برسومات بنفس الستايل.'],
  ['later', 'تحويل الرسائل الصوتية لنص', 'مؤجل بطلبك لحد ما البرنامج يخلص.'],
  ['later', 'غرفة فريق عامة', 'مؤجلة بطلبك.'],
  ['off', 'القوالب', 'ملغية بطلبك.']
];
const ACCEPT_LABEL = { done: ['خلص', 'ok'], part: ['جزئي', 'orange'], later: ['مؤجل', ''], off: ['ملغي', ''] };

export function viewStatus() {
  const counts = ACCEPT.reduce((a, [k]) => (a[k] = (a[k] || 0) + 1, a), {});
  return {
    html: `${U.topBar('حالة التطبيق', { back: '#/settings' })}
    <div class="page">
      <div class="row" style="gap:8px;margin-bottom:12px">
        <span class="chip ok">خلص ${counts.done || 0}</span>
        <span class="chip orange">جزئي ${counts.part || 0}</span>
        <span class="chip">مؤجل ${counts.later || 0}</span>
        <span class="chip">ملغي ${counts.off || 0}</span>
      </div>
      <div class="card">
        ${ACCEPT.map(([k, title, line]) => `<div class="row" style="padding:9px 0;border-bottom:1px solid var(--line);align-items:flex-start">
          <span class="chip ${ACCEPT_LABEL[k][1]}" style="flex:none">${ACCEPT_LABEL[k][0]}</span>
          <div class="grow"><b class="small">${U.esc(title)}</b><div class="tiny muted">${U.esc(line)}</div></div>
        </div>`).join('')}
      </div>
      <p class="tiny muted" style="margin-top:10px">آخر تحديث مع نسخة التطبيق اللي على الجهاز. أي بند «جزئي» مكتوب فيه اللي ناقص بالضبط.</p>
      <p class="tiny muted center" style="margin-top:6px">النسخة اللي على الجهاز: <b>${U.esc(BUILD)}</b></p>
    </div>`
  };
}

// ---------- what changed since last visit ----------
export function viewChanges() {
  const { since, groups } = S.changesSinceVisit();
  const pids = Object.keys(groups);
  const body = `${U.topBar('ما الذي تغيّر', { back: '#/home' })}
  <div class="page">
    <p class="small muted">${since ? 'منذ آخر زيارة ' + U.esc(S.fmtWhen(since)) : 'كل النشاط حتى الآن'}</p>
    ${pids.length ? pids.map(pid => {
      const p = S.project(pid);
      const rows = groups[pid];
      return `<div class="card" style="margin-top:12px">
        <div class="row">${p ? U.projectDot(p) : ''}<b class="grow">${U.esc(p ? p.name : 'مشروع')}</b><span class="chip">${rows.length}</span></div>
        <div class="divider"></div>
        ${rows.map(a => `<div class="row" style="padding:8px 0">${U.avatar(S.user(a.userId), 'sm')}
          <div class="grow small"><b>${U.esc(S.userName(a.userId))}</b> ${U.esc(a.text)}</div>
          <span class="tiny muted">${U.esc(S.fmtWhen(a.at))}</span></div>`).join('')}
      </div>`;
    }).join('') : U.emptyState('✨', 'لا تغييرات', 'مفيش حاجة اتغيرت من آخر زيارة.')}
    <button class="btn ghost" id="mark-seen" style="margin-top:16px">تم الاطلاع</button>
  </div>`;
  return {
    html: body + U.navHTML('home'),
    mount(r) {
      U.el('#mark-seen', r).addEventListener('click', async () => {
        await S.markVisit(); U.go('#/home');
      });
    }
  };
}
