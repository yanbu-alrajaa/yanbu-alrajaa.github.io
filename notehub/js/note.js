// Note editor, paragraph history and compare.
import * as S from './store.js';
import * as U from './ui.js';
import * as C from './cloud.js';
import { diffWords, diffStats } from './diff.js';

const SAVE_IDLE_MS = 30000;

export function viewNewNote(projectId, folderId = null) {
  const projects = S.myProjects();
  const pid = projectId || (projects[0] || {}).id;
  const p = S.project(pid);
  if (!S.can('writeNote')) return { html: U.topBar('ملاحظة جديدة', { back: '#/projects' }) + `<div class="page">${U.emptyState('🔒', 'غير مسموح', 'دورك لا يسمح بإنشاء ملاحظات.')}</div>` };
  if (!p) return { html: U.topBar('ملاحظة جديدة', { back: '#/projects' }) + `<div class="page">${U.emptyState('▦', 'لا مشروع', 'أنشئ مشروعاً أولاً.')}</div>` };
  return {
    html: `${U.topBar('ملاحظة جديدة', { back: '#/project/' + p.id + (folderId ? '?tab=notes&folder=' + folderId : '') })}
    <div class="page">
      <div class="card">
        <div class="field"><label>المشروع</label>
          <select class="input" id="n-project">${projects.map(x => `<option value="${x.id}" ${x.id === pid ? 'selected' : ''}>${U.esc(x.name)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>عنوان الملاحظة</label><input class="input" id="n-title" placeholder="خطة التعلم خلال 3 أشهر"></div>
        <div class="field"><label>الفقرة الأولى</label><textarea class="input" id="n-first" placeholder="ابدأ الكتابة…"></textarea></div>
        <button class="btn orange" id="n-save">إنشاء الملاحظة</button>
      </div>
    </div>`,
    mount(r) {
      U.el('#n-save', r).addEventListener('click', async () => {
        const title = U.el('#n-title', r).value.trim();
        if (!title) return U.toast('اكتب عنوان الملاحظة');
        const pid2 = U.el('#n-project', r).value;
        const n = await S.createNote({
          projectId: pid2, folderId: pid2 === pid ? folderId : null, title,
          firstText: U.el('#n-first', r).value
        });
        U.go('#/note/' + n.id);
      });
    }
  };
}

export function viewNote(id) {
  const n = S.note(id);
  if (!n) return { html: U.topBar('ملاحظة', { back: '#/home' }) + `<div class="page">${U.emptyState('🔎', 'الملاحظة غير موجودة', '')}</div>` };
  const p = S.project(n.projectId);
  const me = S.currentUser();
  const canWrite = S.can('writeNote');

  const head = `<header class="top">
    <button class="iconbtn" data-nav="#/project/${n.projectId}">‹</button>
    <div class="grow">
      <h1 class="ellipsis">${U.esc(p ? p.name : 'ملاحظة')}</h1>
      <div class="small muted">ملاحظة · <span id="save-state" class="save-state">${n.updatedAt ? 'آخر حفظ ' + S.fmtWhen(n.updatedAt) : ''}</span></div>
    </div>
    <button class="iconbtn" id="note-menu">⋯</button>
  </header>`;

  const body = `<div class="editor">
    <input class="note-title" id="note-title" value="${U.esc(n.title)}" ${canWrite ? '' : 'readonly'}>
    <div class="row small muted" style="gap:8px;margin:2px 0 14px">
      <span>${n.paragraphs.length} فقرة</span>
      <span>·</span>
      <span>${n.paragraphs.reduce((k, x) => k + x.comments.length, 0)} تعليق</span>
      <span>·</span>
      <span>أنشأها ${U.esc(S.userName(n.createdBy))}</span>
      ${n.pinned ? '<span class="chip orange">مثبّتة</span>' : ''}
    </div>
    <div id="paras">
      ${n.paragraphs.map(par => paraHTML(par, n, canWrite)).join('')}
    </div>
    ${canWrite ? `<button class="btn ghost" id="add-para" style="margin-top:14px">+ فقرة جديدة</button>` : ''}
    ${noteMeetingsBlock(n)}
  </div>
  ${canWrite ? `<div class="editor-bar">
    <button data-cmd="undo" title="تراجع">${U.ico('restore', 17)}</button>
    <button data-cmd="redo" title="إعادة" style="transform:scaleX(-1)">${U.ico('restore', 17)}</button>
    <button data-fmt="bold" title="عريض"><b>B</b></button>
    <button data-fmt="italic" title="مائل"><i>I</i></button>
    <button data-fmt="underline" title="تسطير"><u>U</u></button>
    <button data-fmt="strikeThrough" title="شطب"><s>S</s></button>
    <button id="bar-format" title="تنسيق الفقرة">${U.ico('alignStart', 17)}<span class="bar-more">▾</span></button>
    <button id="bar-insert" title="إدراج">${U.ico('plus', 17)}<span class="bar-more">▾</span></button>
    <button id="bar-para" title="فقرة جديدة">¶+</button>
  </div>` : ''}`;

  return {
    html: head + body,
    mount(r) {
      bindEditor(r, n);
      // Photo paragraphs: the link is signed per device, so it is fetched here.
      paintFileChips(r);
      const nm = U.el('#note-meeting-new', r);
      if (nm) nm.addEventListener('click', () => {
        import('./meeting.js').then(M => M.openCreateMeeting(n.projectId, (m) => {
          U.toast('الاجتماع اتجدول');
          U.go('#/meeting/' + m.id);
        }, { note: n }));
      });
      U.els('[data-para-img]', r).forEach(async (img) => {
        const url = await C.fileLink(img.dataset.paraImg, 3600).catch(() => '');
        if (url) img.src = url;
      });
      U.els('[data-img-del]', r).forEach(b => b.addEventListener('click', async () => {
        await S.setParagraphImage(n.id, b.dataset.imgDel, '');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }));
      // Arriving from a notification: land on the paragraph it is about.
      const m = location.hash.match(/[?&]para=([^&]+)/);
      const want = m && m[1];
      if (want) {
        const node = r.querySelector(`[data-para="${want}"]`);
        if (node) {
          node.scrollIntoView({ block: 'center' });
          node.classList.add('para-flash');
          setTimeout(() => node.classList.remove('para-flash'), 2400);
        }
      }
    }
  };
}

// The meetings that belong to this note: scheduled from here, opened from here.
function noteMeetingsBlock(n) {
  const rows = S.noteMeetings(n.id);
  const canWrite = S.can('writeNote');
  return `<div class="card" id="note-meetings" style="margin-top:18px">
    <div class="row between">
      <b>اجتماعات الملاحظة</b>
      ${canWrite ? `<button class="chip" id="note-meeting-new">${U.ico('calendar', 14)} اجتماع من الملاحظة</button>` : ''}
    </div>
    ${rows.length ? rows.map(m => {
      const when = new Date(m.at);
      const live = m.status === 'live';
      const done = m.status === 'done';
      return `<button class="menu-item" data-nav="#/meeting/${m.id}${done ? '/summary' : ''}" style="border-bottom:1px solid var(--line)">
        <span class="ico">${U.ico('calendar', 18)}</span>
        <div class="grow" style="text-align:start">
          <div class="small"><b>${U.esc(m.title)}</b></div>
          <div class="tiny muted">${U.esc(when.toLocaleDateString(S.locale(), { weekday: 'short', day: 'numeric', month: 'short' }))} · ${U.esc(when.toLocaleTimeString(S.locale(), { hour: '2-digit', minute: '2-digit' }))}</div>
        </div>
        <span class="chip ${live ? 'orange' : done ? '' : 'navy'}">${live ? 'جارٍ' : done ? 'خلص' : 'مجدول'}</span>
      </button>`;
    }).join('') : `<p class="small muted" style="margin-top:8px">مفيش اجتماعات على الملاحظة دي لسه. لو محتاجين نتكلم فيها، اعمله من هنا وهو هيفضل مربوط بيها.</p>`}
  </div>`;
}

function paraHTML(par, n, canWrite) {
  const mine = par.authorId === S.currentUser().id;
  const editable = canWrite && mine && !par.locked;
  const fmt = par.format || 'normal';
  const imageHtml = par.image
    ? `<div class="pimg"><img data-para-img="${U.esc(par.image)}" alt=""><button class="pimg-del" data-img-del="${par.id}" title="إزالة الصورة">✕</button></div>`
    : '';
  return `<div class="para fmt-${fmt} align-${par.align || 'start'}" data-para="${par.id}" data-author="${par.authorId}">
    ${imageHtml}
    <div class="ptext" contenteditable="${editable}" spellcheck="false">${par.html ? cleanHtml(par.html) : U.esc(par.text)}</div>
    <button class="pmenu" data-menu="${par.id}" aria-label="خيارات الفقرة">⋯</button>
    <div class="pmeta">
      ${par.locked ? `<span class="chip lock">${U.ico('lock', 11)} مقفولة</span>` : ''}
      ${par.versions.length ? `<span class="chip ver">v${par.versions.length}</span>` : ''}
      ${!mine ? `<span>· كتبها ${U.esc(S.userName(par.authorId))}</span>` : ''}
      ${par.comments.length ? `<span>· 💬 ${par.comments.length}</span>` : ''}
    </div>
    ${par.comments.length ? `<div class="col" style="gap:6px;margin-top:6px">${(() => {
      const roots = par.comments.filter(c => !c.parentId);
      const kids = (id) => par.comments.filter(c => c.parentId === id);
      const line = (c, depth) => `<div class="crow" style="margin-inline-start:${depth * 14}px">
          ${U.avatar(S.user(c.userId), 'sm')}
          <div class="grow" style="min-width:0">
            <div class="small"><b style="color:${S.userColor(c.userId)}">${U.esc(S.userName(c.userId))}</b> ${U.esc(c.text)}</div>
            <button class="creply" data-reply="${c.id}">رد</button>
          </div>
        </div>${kids(c.id).map(k => line(k, depth + 1)).join('')}`;
      return roots.map(c => line(c, 0)).join('');
    })()}</div>` : ''}
  </div>`;
}

function bindPara(r, n, paraNode) {
  const node = paraNode.querySelector('.ptext');
  const paraId = paraNode.dataset.para;
  const saveState = U.el('#save-state', r);
  let timer = null;
  let original = node.innerText;
  const save = async () => {
    clearTimeout(timer); timer = null;
    const text = node.innerText.replace(/\n+$/, '');
    const html = cleanHtml(node.innerHTML);
    const res = await S.saveParagraph(n.id, paraId, text, { html });
    if (res.error) { U.toast(res.error); node.innerText = original; node.dataset.dirty = ''; return; }
    original = text;
    node.dataset.dirty = '';
    const par = S.note(n.id).paragraphs.find(x => x.id === paraId);
    const meta = paraNode.querySelector('.pmeta');
    if (meta && par) meta.innerHTML = `${par.versions.length ? `<span>${par.versions.length} إصدار</span>` : ''}`;
    if (saveState) saveState.textContent = 'تم الحفظ ' + S.fmtTime(Date.now());
  };
  node.addEventListener('input', () => {
    if (!node.isContentEditable) return;
    node.dataset.dirty = '1';
    if (saveState) saveState.textContent = 'يكتب…';
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_IDLE_MS);
  });
  node.addEventListener('blur', save);
  node.addEventListener('paste', e => {
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });
  bindSlash(node, n, r);
  U.longPress(paraNode, () => { if (document.activeElement !== node) openParaMenu(n, paraId); });
  paraNode.querySelectorAll('[data-reply]').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation();
    openComment(n, paraId, b.dataset.reply);
  }));
}

function bindEditor(r, n) {
  const saveState = U.el('#save-state', r);
  let lastSaved = n.updatedAt;

  // title
  const title = U.el('#note-title', r);
  if (title && !title.readOnly) {
    title.addEventListener('change', async () => {
      if (!title.value.trim()) return;
      await S.renameNote(n.id, title.value.trim());
      U.toast('تم حفظ العنوان');
      refreshSaveState();
    });
  }

  // paragraph editing: save on blur, or after 30s idle
  U.els('.para', r).forEach(node => bindPara(r, n, node));
  U.els('[data-menu]', r).forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); openParaMenu(n, b.dataset.menu);
  }));

  function refreshSaveState() {
    lastSaved = Date.now();
    if (!saveState) return;
    saveState.textContent = 'تم الحفظ ' + S.fmtTime(lastSaved);
  }
  setInterval(() => {
    if (!saveState || !lastSaved) return;
    const sec = Math.round((Date.now() - lastSaved) / 1000);
    if (sec > 5 && sec < 600) saveState.textContent = `آخر حفظ قبل ${sec} ثانية`;
  }, 10000);

  // add paragraph
  const add = async (afterId = null) => {
    const par = await S.addParagraph(n.id, '', afterId);
    if (!par) return;
    // The server sync can repaint this screen while the paragraph is being made,
    // which leaves the old list on screen. Repaint from state, then focus the new
    // paragraph so writing can start straight away.
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    setTimeout(() => {
      const node = document.querySelector(`[data-para="${par.id}"] .ptext`);
      if (node) { node.focus(); const sel = window.getSelection(); const rg = document.createRange(); rg.selectNodeContents(node); rg.collapse(false); sel.removeAllRanges(); sel.addRange(rg); }
    }, 80);
  };
  const addBtn = U.el('#add-para', r);
  if (addBtn) addBtn.addEventListener('click', () => add());
  const barPara = U.el('#bar-para', r);
  if (barPara) barPara.addEventListener('click', () => add());

  // undo / redo act on the paragraph being written
  U.els('[data-cmd]', r).forEach(b => b.addEventListener('mousedown', e => {
    e.preventDefault();
    document.execCommand(b.dataset.cmd === 'undo' ? 'undo' : 'redo', false, null);
  }));
  // Paragraph formats belong to the paragraph the cursor is in. One delegated
  // listener, so a repaint can never leave a dead format button behind.
  if (!r.dataset.fmtBound) {
    r.dataset.fmtBound = '1';
    r.addEventListener('mousedown', async (e) => {
      const b = e.target.closest && e.target.closest('[data-fmtp]');
      if (!b) return;
      e.preventDefault();
      const host = document.activeElement && document.activeElement.closest && document.activeElement.closest('.para');
      const target = host || r.querySelector('.para');
      if (!target) return;
      await S.setParagraphFormat(n.id, target.dataset.para, b.dataset.fmtp);
      target.className = target.className.replace(/fmt-\S+/g, '').trim() + ' fmt-' + b.dataset.fmtp;
    });
  }
  // Alignment belongs to the paragraph the cursor is in, like the formats.
  if (!r.dataset.alignBound) {
    r.dataset.alignBound = '1';
    r.addEventListener('mousedown', async (e) => {
      const b = e.target.closest && e.target.closest('[data-align]');
      if (!b) return;
      e.preventDefault();
      const host = document.activeElement && document.activeElement.closest && document.activeElement.closest('.para');
      const target = host || r.querySelector('.para');
      if (!target) return;
      await S.setParagraphAlign(n.id, target.dataset.para, b.dataset.align);
      target.className = target.className.replace(/align-\S+/g, '').trim() + ' align-' + b.dataset.align;
    });
  }
  const fmtBtn = U.el('#bar-format', r);
  if (fmtBtn) fmtBtn.addEventListener('mousedown', (e) => { e.preventDefault(); openFormatSheet(n, r); });
  const insBtn = U.el('#bar-insert', r);
  if (insBtn) insBtn.addEventListener('mousedown', (e) => { e.preventDefault(); openInsertSheet(n, r); });

  // formatting bar
  U.els('[data-fmt]', r).forEach(b => b.addEventListener('mousedown', e => {
    e.preventDefault();
    document.execCommand(b.dataset.fmt, false, null);
  }));
  U.els('[data-insert]', r).forEach(b => b.addEventListener('mousedown', e => {
    e.preventDefault();
    document.execCommand('insertText', false, b.dataset.insert);
  }));

  // note menu
  U.el('#note-menu', r).addEventListener('click', () => openNoteMenu(n));
}

const COLORS = ['#16233F', '#2563EB', '#12A150', '#F2870E', '#D93025', '#7C5CFC'];
const HILITES = ['#FFF3C4', '#DBEAFE', '#DCFCE7', '#FFE4E6', '#F3E8FF', 'transparent'];

function openFormatSheet(n, r) {
  const host = document.activeElement && document.activeElement.closest && document.activeElement.closest('.para');
  const paraId = host ? host.dataset.para : null;
  U.openSheet(`<h2>تنسيق الفقرة</h2>
    <div class="field"><label>النوع</label>
      <div class="pill-row">
        <button class="chip" data-fp="heading">H2 عنوان</button>
        <button class="chip" data-fp="h3">H3 عنوان صغير</button>
        <button class="chip" data-fp="quote">❝ اقتباس</button>
        <button class="chip" data-fp="bullet">• نقط</button>
        <button class="chip" data-fp="number">1. مرقمة</button>
        <button class="chip" data-fp="task">[ ] مهمة</button>
        <button class="chip" data-fp="normal">¶ نص عادي</button>
      </div>
    </div>
    <div class="field"><label>المحاذاة</label>
      <div class="pill-row">
        <button class="chip" data-fa="start">${U.ico('alignStart', 16)} البداية</button>
        <button class="chip" data-fa="center">${U.ico('alignCenter', 16)} وسط</button>
        <button class="chip" data-fa="end">${U.ico('alignEnd', 16)} النهاية</button>
      </div>
    </div>
    <div class="field"><label>لون النص (للمحدد)</label>
      <div class="swatches">${COLORS.map(c => `<button class="swatch" data-color="${c}" style="background:${c}"></button>`).join('')}</div>
    </div>
    <div class="field"><label>تظليل</label>
      <div class="swatches">${HILITES.map(c => `<button class="swatch" data-hilite="${c}" style="background:${c}"></button>`).join('')}</div>
    </div>
    <p class="tiny muted">اللون والتظليل بيطبقوا على الكلام المحدد جوه الفقرة. لو مفيش تحديد، حدد الأول.</p>`, (sheet) => {
    const apply = (cmd, val) => {
      const node = paraId ? document.querySelector(`[data-para="${paraId}"] .ptext`) : document.querySelector('.ptext[contenteditable="true"]');
      if (!node) { U.toast('افتح فقرة الأول'); return; }
      node.focus();
      document.execCommand('styleWithCSS', false, true);
      document.execCommand(cmd, false, val);
      node.dispatchEvent(new Event('input', { bubbles: true }));
      U.closeSheet();
    };
    U.els('[data-fp]', sheet).forEach(b => b.addEventListener('click', async () => {
      const target = paraId ? document.querySelector(`[data-para="${paraId}"]`) : document.querySelector('.para');
      if (!target) { U.toast('افتح فقرة الأول'); return; }
      await S.setParagraphFormat(n.id, target.dataset.para, b.dataset.fp);
      target.className = target.className.replace(/fmt-\S+/g, '').trim() + ' fmt-' + b.dataset.fp;
      U.closeSheet();
    }));
    U.els('[data-fa]', sheet).forEach(b => b.addEventListener('click', async () => {
      const target = paraId ? document.querySelector(`[data-para="${paraId}"]`) : document.querySelector('.para');
      if (!target) { U.toast('افتح فقرة الأول'); return; }
      await S.setParagraphAlign(n.id, target.dataset.para, b.dataset.fa);
      target.className = target.className.replace(/align-\S+/g, '').trim() + ' align-' + b.dataset.fa;
      U.closeSheet();
    }));
    U.els('[data-color]', sheet).forEach(b => b.addEventListener('click', () => apply('foreColor', b.dataset.color)));
    U.els('[data-hilite]', sheet).forEach(b => b.addEventListener('click', () => apply('hiliteColor', b.dataset.hilite)));
  });
}

function openInsertSheet(n, r) {
  U.openSheet(`<h2>إدراج</h2>
    <button class="menu-item" id="ins-image"><span class="ico">${U.ico('doc', 18)}</span> صورة من الجهاز</button>
    <button class="menu-item" id="ins-link"><span class="ico">${U.ico('link', 18)}</span> رابط</button>
    <button class="menu-item" id="ins-emoji"><span class="ico">${U.ico('smile', 18)}</span> رموز</button>
    <button class="menu-item" id="ins-file"><span class="ico">${U.ico('doc', 18)}</span> ملف من المشروع</button>
    <button class="menu-item" id="ins-table"><span class="ico">${U.ico('list', 18)}</span> جدول</button>
    <button class="menu-item" id="ins-quote"><span class="ico">❝</span> علامة اقتباس</button>
    <button class="menu-item" id="ins-at"><span class="ico">@</span> إشارة لعضو</button>`, (sheet) => {
    const insert = (txt) => {
      const node = document.querySelector('.ptext[contenteditable="true"]');
      if (!node) { U.toast('افتح فقرة الأول'); return; }
      node.focus();
      document.execCommand('insertText', false, txt);
      node.dispatchEvent(new Event('input', { bubbles: true }));
      node.blur();
    };
    sheet.querySelector('#ins-image').addEventListener('click', () => {
      U.closeSheet();
      openImageInsert(n, r);
    });
    sheet.querySelector('#ins-table').addEventListener('click', () => { U.closeSheet(); openTableSheet(n); });
    sheet.querySelector('#ins-file').addEventListener('click', () => { U.closeSheet(); openFilePickSheet(n); });
    sheet.querySelector('#ins-quote').addEventListener('click', () => { U.closeSheet(); insert('«»'); });
    sheet.querySelector('#ins-at').addEventListener('click', () => { U.closeSheet(); insert('@'); });
    sheet.querySelector('#ins-emoji').addEventListener('click', () => { U.closeSheet(); openEmojiSheet(n); });
    sheet.querySelector('#ins-link').addEventListener('click', () => {
      const url = prompt('الرابط (يبدأ بـ https://)');
      if (!url) return;
      if (!/^https?:\/\//i.test(url)) { U.toast('الرابط لازم يبدأ بـ http أو https'); return; }
      U.closeSheet();
      const node = document.querySelector('.ptext[contenteditable="true"]');
      if (!node) { U.toast('افتح فقرة الأول'); return; }
      node.focus();
      document.execCommand('styleWithCSS', false, true);
      document.execCommand('createLink', false, url);
      node.dispatchEvent(new Event('input', { bubbles: true }));
      node.blur();
    });
  });
}

// A file already in the project goes into the note as a chip with its name. The
// chip holds the file's id; the download link is signed when the note opens, so
// it never goes stale and a deleted file shows as gone instead of a dead link.
function openFilePickSheet(n) {
  const list = S.projectFiles(n.projectId);
  if (!list.length) { U.toast('مفيش ملفات في المشروع لسه'); return; }
  const rows = list.map(f => `<button class="menu-item" data-pick="${f.id}">
      <span class="ico">${U.ico('doc', 18)}</span>
      <span style="flex:1;text-align:start">${U.esc(f.name)}<br><span class="small muted">${S.catName(f.category)}${f.version > 1 ? ' · نسخة ' + f.version : ''}</span></span>
    </button>`).join('');
  U.openSheet(`<h2>ملف من المشروع</h2><p class="small muted">ينزل في المكان اللي فيه المؤشر، والناس تفتحه من الملاحظة.</p>${rows}`, (sheet) => {
    U.els('[data-pick]', sheet).forEach(b => b.addEventListener('click', () => {
      const f = list.find(x => x.id === b.dataset.pick);
      if (!f) return;
      const node = document.querySelector('.ptext[contenteditable="true"]');
      if (!node) { U.toast('افتح فقرة الأول'); return; }
      node.focus();
      const html = `<a class="filechip" data-file="${f.id}" contenteditable="false">${U.esc(f.name)}</a>&nbsp;`;
      const sel = window.getSelection();
      if (sel && sel.rangeCount && node.contains(sel.anchorNode)) {
        const r = sel.getRangeAt(0);
        r.deleteContents();
        r.insertNode(r.createContextualFragment(html));
        sel.removeAllRanges();
      } else {
        node.insertAdjacentHTML('beforeend', html);
      }
      node.dispatchEvent(new Event('input', { bubbles: true }));
      U.closeSheet();
      U.toast('الملف اتحط في الملاحظة');
      paintFileChips(node);
    }));
  });
}

// Sign the download link behind every file chip on the screen.
async function paintFileChips(root) {
  const chips = U.els('[data-file]', root || document);
  for (const a of chips) {
    if (a.dataset.ready === '1') continue;
    a.dataset.ready = '1';
    const f = (S.state.files || []).find(x => x.id === a.dataset.file);
    if (!f || f.deletedAt) { a.classList.add('gone'); a.removeAttribute('href'); a.title = 'الملف اتشال من المشروع'; continue; }
    a.textContent = f.name;
    a.title = 'افتح ' + f.name;
    a.target = '_blank'; a.rel = 'noopener';
    const url = await C.fileLink(f.path, 3600).catch(() => '');
    if (url) a.href = url; else { a.classList.add('gone'); a.title = 'مش قادر أفتح الملف دلوقتي'; }
  }
}

// A table goes inside the paragraph the cursor is in, as real rows and cells, so
// the words around it keep flowing and it stays editable cell by cell.
function tableHtml(rows, cols) {
  const head = '<tr>' + Array.from({ length: cols }, (_, c) => `<th>عنوان ${c + 1}</th>`).join('') + '</tr>';
  const body = Array.from({ length: Math.max(0, rows - 1) }, () =>
    '<tr>' + Array.from({ length: cols }, () => '<td><br></td>').join('') + '</tr>').join('');
  return `<table><thead>${head}</thead><tbody>${body}</tbody></table><br>`;
}

function openTableSheet(n) {
  const host = document.activeElement && document.activeElement.closest && document.activeElement.closest('.para');
  const paraId = host ? host.dataset.para : null;
  const opts = (max, sel) => Array.from({ length: max }, (_, i) => `<option value="${i + 1}"${i + 1 === sel ? ' selected' : ''}>${i + 1}</option>`).join('');
  U.openSheet(`<h2>جدول</h2>
    <p class="small muted">الصفوف والأعمدة، وتقدر تزوّد أو تقلل بعدين.</p>
    <div class="row-2">
      <label class="field"><span>صفوف</span><select id="tb-rows">${opts(8, 3)}</select></label>
      <label class="field"><span>أعمدة</span><select id="tb-cols">${opts(5, 2)}</select></label>
    </div>
    <button class="btn primary wide" id="tb-go">إدراج الجدول</button>`, (sheet) => {
    sheet.querySelector('#tb-go').addEventListener('click', () => {
      const rows = +sheet.querySelector('#tb-rows').value;
      const cols = +sheet.querySelector('#tb-cols').value;
      const node = paraId ? document.querySelector(`[data-para="${paraId}"] .ptext`) : document.querySelector('.ptext[contenteditable="true"]');
      if (!node) { U.toast('افتح فقرة الأول'); return; }
      node.focus();
      const html = tableHtml(rows, cols);
      const sel = window.getSelection();
      if (sel && sel.rangeCount && node.contains(sel.anchorNode)) {
        const r = sel.getRangeAt(0);
        r.deleteContents();
        const frag = r.createContextualFragment(html);
        r.insertNode(frag);
        sel.removeAllRanges();
      } else {
        node.insertAdjacentHTML('beforeend', html);
      }
      node.dispatchEvent(new Event('input', { bubbles: true }));
      U.closeSheet();
      U.toast('الجدول اتضاف');
    });
  });
}

// A photo from the device becomes a paragraph of its own, so the words around it
// stay words and the picture can be removed without touching them.
function openImageInsert(n, r) {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
  document.body.appendChild(input);
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    if (!file) { input.remove(); return; }
    U.toast('بنرفع الصورة…');
    try {
      const p = S.project(n.projectId);
      const path = await C.uploadFile(n.projectId, file, 'note-' + n.id);
      const par = await S.addParagraph(n.id, '', null);
      if (par) await S.setParagraphImage(n.id, par.id, path);
      U.toast('الصورة اتضافت');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } catch (e) {
      U.toast('الصورة مش راضية تترفع');
    }
    input.remove();
  });
  input.click();
}

// Typing "/" in an empty paragraph is the command menu.
function bindSlash(node, n, r) {
  node.addEventListener('input', () => {
    if (!node.isContentEditable) return;
    if (node.innerText.trim() !== '/') return;
    document.execCommand('selectAll', false, null);
    document.execCommand('delete', false, null);
    openInsertSheet(n, r);
  });
}

// Only the tags the editor can make survive a save: bold, italic, underline,
// strike, line breaks, links and coloured/highlighted spans. Everything else is
// flattened to its text, so nothing unexpected can come back from a paste.
function cleanHtml(html) {
  if (!html) return '';
  const box = document.createElement('div');
  box.innerHTML = html;
  const allowed = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, BR: 1, DIV: 1, SPAN: 1, A: 1, TABLE: 1, TBODY: 1, THEAD: 1, TR: 1, TD: 1, TH: 1 };
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) continue;
      if (child.nodeType !== 1) { child.remove(); continue; }
      const tag = child.tagName;
      if (!allowed[tag]) {
        const text = document.createTextNode(child.textContent || '');
        child.replaceWith(text);
        continue;
      }
      // A file chip keeps only its id: the signed link it carries on screen
      // expires, so it must never be written down.
      const isChip = tag === 'A' && /^[0-9a-fA-F-]{8,40}$/.test(child.getAttribute('data-file') || '');
      if (isChip) { child.removeAttribute('href'); child.removeAttribute('target'); child.removeAttribute('rel'); child.removeAttribute('title'); child.setAttribute('class', 'filechip'); }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        if (tag === 'A' && name === 'href' && /^https?:\/\//i.test(attr.value)) continue;
        if ((tag === 'TD' || tag === 'TH') && (name === 'colspan' || name === 'rowspan') && /^[1-9]\d?$/.test(attr.value)) continue;
        // A link to a file already in the project is stored as the file's id,
        // never as a link: the real link is signed fresh on every device.
        if (tag === 'A' && name === 'data-file' && /^[0-9a-fA-F-]{8,40}$/.test(attr.value)) continue;
        if (tag === 'A' && name === 'class' && attr.value === 'filechip') continue;
        if (name === 'style' && /^(color|background-color):/i.test(attr.value.replace(/\s+/g, ''))) continue;
        child.removeAttribute(attr.name);
      }
      walk(child);
    }
  };
  walk(box);
  return box.innerHTML;
}

const EMOJI = ['😀','😄','😊','🙂','😉','😍','🤝','👏','👍','🙏','💪','🎉','🔥','✨','⭐','❤️','🧡','💚','💙','💡','📌','📎','📝','📅','⏰','✅','❌','⚠️','📣','🎯','🚀','☕','🍽️','🏛️','🎨','🎵','☀️','🌙','🌍','📈','💬','🤔','😅','🙌','👌','🫶'];

function openEmojiSheet(n) {
  const host = document.activeElement && document.activeElement.closest && document.activeElement.closest('.para');
  const paraId = host ? host.dataset.para : null;
  U.openSheet(`<h2>رموز</h2>
    <p class="small muted">تنزل في المكان اللي فيه المؤشر.</p>
    <div class="emoji-grid">${EMOJI.map(e => `<button class="emoji-pick" data-emoji="${e}">${e}</button>`).join('')}</div>`, (sheet) => {
      U.els('[data-emoji]', sheet).forEach(b => b.addEventListener('click', () => {
        const node = paraId ? document.querySelector(`[data-para="${paraId}"] .ptext`) : document.querySelector('.ptext[contenteditable="true"]');
        if (!node) { U.toast('افتح فقرة الأول'); return; }
        node.focus();
        document.execCommand('insertText', false, b.dataset.emoji);
        node.dispatchEvent(new Event('input', { bubbles: true }));
        U.closeSheet();
        // The idle save waits 30s; a picked symbol should reach the server now.
        node.blur();
      }));
    });
}

function openParaMenu(n, paraId) {
  const par = n.paragraphs.find(x => x.id === paraId);
  if (!par) return;
  const mine = par.authorId === S.currentUser().id;
  const canEdit = S.can('editParagraph', { authorId: par.authorId });
  const items = [
    canEdit ? `<button class="menu-item" data-act="edit"><span class="ico">✏️</span> تعديل الفقرة</button>` : '',
    `<button class="menu-item" data-act="history"><span class="ico">🕘</span> سجل التعديلات${par.versions.length ? ` (${par.versions.length})` : ''}</button>`,
    par.versions.length ? `<button class="menu-item" data-act="compare"><span class="ico">⇄</span> مقارنة الإصدارات</button>` : '',
    `<button class="menu-item" data-act="comment"><span class="ico">💬</span> إضافة تعليق</button>`,
    `<button class="menu-item" data-act="task"><span class="ico">${U.ico('check', 18)}</span> قرار إلى مهمة</button>`,
    `<button class="menu-item" data-act="link"><span class="ico">🔗</span> نسخ رابط الفقرة</button>`,
    mine ? `<button class="menu-item" data-act="lock"><span class="ico">${U.ico('lock', 18)}</span> ${par.locked ? 'فتح الفقرة للتعديل' : 'قفل الفقرة'}</button>` : '',
    par.versions.length && canEdit ? `<button class="menu-item" data-act="restore"><span class="ico">↩︎</span> استعادة إصدار سابق</button>` : ''
  ].join('');
  const hint = !mine ? `<p class="small muted" style="margin-bottom:10px">هذه الفقرة كتبها ${U.esc(S.userName(par.authorId))}. لا أحد يعدّل كلام غيره — تقدر تعلّق أو تضيف فقرة جديدة، وصاحب الفقرة وحده يعدّلها.</p>` : '';
  U.openSheet(`<h2>الفقرة</h2>${hint}${items}`, (sheet) => {
    sheet.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const act = b.dataset.act;
      U.closeSheet();
      if (act === 'edit') {
        const node = document.querySelector(`[data-para="${paraId}"] .ptext`);
        if (node) { node.focus(); const r = document.createRange(); r.selectNodeContents(node); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      } else if (act === 'history') {
        U.go(`#/note/${n.id}/history/${paraId}`);
      } else if (act === 'compare') {
        const last = par.versions[par.versions.length - 1];
        U.go(`#/note/${n.id}/compare/${paraId}/${last.id}`);
      } else if (act === 'task') {
        const p = S.project(n.projectId);
        if (p && window.__nhTaskSheet) window.__nhTaskSheet(p, { title: (par.text || '').slice(0, 80), desc: 'من ملاحظة: ' + n.title });
      } else if (act === 'lock') {
        const want = !par.locked;
        await S.setParagraphLock(n.id, paraId, want);
        U.toast(want ? 'الفقرة اتقفلت' : 'الفقرة اتفتحت');
        // Repaint twice: once now, once after the write settles, so the lock
        // shows immediately and still shows after the sync.
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange')), 700);
      } else if (act === 'comment') {
        openComment(n, paraId);
      } else if (act === 'link') {
        await U.copyText(location.origin + location.pathname + `#/note/${n.id}?p=${paraId}`);
        U.toast('تم نسخ الرابط');
      } else if (act === 'restore') {
        openRestore(n, paraId);
      }
    }));
  });
}

function openComment(n, paraId, parentId = null) {
  const p = S.project(n.projectId);
  const members = ((p && p.memberIds) || []).map(S.user).filter(u => u && u.id !== S.currentUser().id);
  U.openSheet(`<h2>${parentId ? 'رد على تعليق' : 'تعليق على الفقرة'}</h2>
    <div class="field"><textarea class="input" id="c-text" placeholder="اكتب تعليقك…"></textarea></div>
    ${members.length ? `<div class="mention-row">${members.map(u => `<button class="chip mention" data-mention="${U.esc((u.name || '').split(' ')[0])}">@${U.esc((u.name || '').split(' ')[0])}</button>`).join('')}</div>
    <p class="tiny muted" style="margin:-4px 0 8px">لو كتبت @اسم حد، هيوصله إشعار بالتعليق.</p>` : ''}
    <button class="btn orange wide" id="c-save">${parentId ? 'إرسال الرد' : 'إضافة التعليق'}</button>`, (sheet) => {
    const box = sheet.querySelector('#c-text');
    sheet.querySelectorAll('[data-mention]').forEach(b => b.addEventListener('click', () => {
      box.value = (box.value ? box.value.replace(/\s+$/, '') + ' ' : '') + '@' + b.dataset.mention + ' ';
      box.focus();
    }));
    sheet.querySelector('#c-save').addEventListener('click', async () => {
      const text = box.value.trim();
      if (!text) return;
      await S.addComment(n.id, paraId, text, parentId);
      U.closeSheet();
      // The comment is already in the local state; repaint from it instead of
      // reloading, so the new comment cannot vanish while the sync is in flight.
      U.go('#/note/' + n.id);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  });
}

function openRestore(n, paraId) {
  const par = n.paragraphs.find(x => x.id === paraId);
  const list = [...par.versions].reverse();
  U.openSheet(`<h2>استعادة إصدار</h2>
    <p class="small muted" style="margin-bottom:10px">الاستعادة تُسجَّل كتعديل جديد، ولا تمسّ باقي الفقرات.</p>
    ${list.map(v => `<button class="menu-item" data-v="${v.id}">
      <div class="grow"><div class="small">${U.esc(S.fmtFull(v.at))} · ${U.esc(S.userName(v.userId))}</div>
      <div class="tiny muted ellipsis">${U.esc((v.before || '—').slice(0, 70))}</div></div>
    </button>`).join('')}`, (sheet) => {
    sheet.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', async () => {
      const res = await S.restoreVersion(n.id, paraId, b.dataset.v);
      U.closeSheet();
      if (res.error) return U.toast(res.error);
      U.toast('تمت الاستعادة');
      location.reload();
    }));
  });
}

function openNoteMenu(n) {
  const p = S.project(n.projectId);
  U.openSheet(`<h2>${U.esc(n.title)}</h2>
    <button class="menu-item" data-act="pin"><span class="ico">📌</span> ${n.pinned ? 'إلغاء التثبيت' : 'تثبيت الملاحظة'}</button>
    <button class="menu-item" data-act="export"><span class="ico">⬇︎</span> تصدير الملاحظة</button>
    <button class="menu-item" data-act="link"><span class="ico">🔗</span> نسخ رابط الملاحظة</button>
    ${S.can('trash') ? `<button class="menu-item" data-act="trash" style="color:var(--danger)"><span class="ico">🗑</span> نقل إلى السلة</button>` : ''}`,
  (sheet) => {
    sheet.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const act = b.dataset.act;
      U.closeSheet();
      if (act === 'pin') { await S.togglePin(n.id); location.reload(); }
      if (act === 'link') { await U.copyText(location.origin + location.pathname + '#/note/' + n.id); U.toast('تم نسخ الرابط'); }
      if (act === 'trash') { await S.trashNote(n.id, true); U.go('#/project/' + n.projectId); }
      if (act === 'export') openExport(n, p);
    }));
  });
}

function openExport(n, p) {
  U.openSheet(`<h2>تصدير الملاحظة</h2>
    <label class="check-row"><span class="check" id="ex-comments"></span> تضمين التعليقات</label>
    <label class="check-row"><span class="check" id="ex-history"></span> تضمين سجل التعديلات</label>
    <div class="divider"></div>
    <button class="menu-item" data-act="md"><span class="ico">📄</span> Markdown (.md)</button>
    <button class="menu-item" data-act="pdf"><span class="ico">🖨</span> PDF (طباعة / مشاركة)</button>
    <button class="menu-item" data-act="link"><span class="ico">🔗</span> رابط الملاحظة</button>`,
  (sheet) => {
    const opts = () => ({
      includeComments: sheet.querySelector('#ex-comments').classList.contains('on'),
      includeHistory: sheet.querySelector('#ex-history').classList.contains('on')
    });
    sheet.querySelectorAll('.check').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
    sheet.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const act = b.dataset.act;
      if (act === 'md') {
        const md = S.noteMarkdown(n, opts());
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (n.title || 'note') + '.md';
        a.click();
        U.closeSheet();
        U.toast('تم تنزيل الملف');
      } else if (act === 'pdf') {
        U.closeSheet();
        printNote(n, opts());
      } else if (act === 'link') {
        U.closeSheet();
        U.copyText(location.origin + location.pathname + '#/note/' + n.id).then(() => U.toast('تم نسخ الرابط'));
      }
    }));
  });
}

function printNote(n, opts) {
  const p = S.project(n.projectId);
  const win = window.open('', '_blank');
  if (!win) return U.toast('المتصفح منع نافذة الطباعة');
  win.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
    <title>${U.esc(n.title)}</title>
    <style>body{font-family:'Cairo',Tahoma,sans-serif;padding:28px;line-height:1.9;color:#16233F}
    h1{font-size:24px;margin:0 0 4px}.meta{color:#7C8AA0;font-size:12px;margin-bottom:18px}
    p{margin:0 0 14px;white-space:pre-wrap}.c{color:#7C8AA0;font-size:12px;border-inline-start:3px solid #eee;padding-inline-start:8px}</style>
    </head><body><h1>${U.esc(n.title)}</h1>
    <div class="meta">${U.esc(p ? p.name : '')} · ${U.esc(S.fmtFull(n.updatedAt))}</div>
    ${n.paragraphs.map(par => `<p>${U.esc(par.text)}</p>${opts.includeComments ? par.comments.map(c => `<div class="c">${U.esc(S.userName(c.userId))}: ${U.esc(c.text)}</div>`).join('') : ''}`).join('')}
    </body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 350);
}

export function viewHistory(noteId, paraId) {
  const n = S.note(noteId);
  const par = n && n.paragraphs.find(p => p.id === paraId);
  if (!par) return { html: U.topBar('السجل', { back: '#/note/' + noteId }) + `<div class="page">${U.emptyState('🕘', 'لا سجل', '')}</div>` };
  const versions = [...par.versions].reverse();
  return {
    html: `${U.topBar('سجل الفقرة', { back: '#/note/' + n.id })}
    <div class="page">
      <div class="card flat"><div class="small muted">النص الحالي</div><div style="margin-top:6px">${U.esc(par.text)}</div></div>
      <div class="section-title"><h2>${versions.length} إصدار</h2></div>
      ${versions.length ? `<div class="card">${versions.map(v => `
        <div class="ver">
          <div class="grow">
            <div class="when">${U.esc(S.fmtFull(v.at))} · ${U.esc(S.userName(v.userId))} · ${v.kind === 'restore' ? 'استعادة' : 'تعديل'}</div>
            <div class="txt"><span class="diff-del">${U.esc(v.before || '—')}</span></div>
            <div class="txt"><span class="diff-add">${U.esc(v.after || '—')}</span></div>
          </div>
          <button class="btn sm ghost" data-cmp="${v.id}">مقارنة</button>
        </div>`).join('')}</div>`
      : U.emptyState('🕘', 'لا إصدارات بعد', 'يُحفظ الإصدار عند مغادرة الفقرة أو بعد 30 ثانية توقف.')}
    </div>`,
    mount(r) {
      U.els('[data-cmp]', r).forEach(b => b.addEventListener('click', () => {
        U.go(`#/note/${n.id}/compare/${paraId}/${b.dataset.cmp}`);
      }));
    }
  };
}

export function viewCompare(noteId, paraId, versionId) {
  const n = S.note(noteId);
  const par = n && n.paragraphs.find(p => p.id === paraId);
  if (!par) return { html: U.topBar('مقارنة', { back: '#/note/' + noteId }) + `<div class="page">${U.emptyState('⇄', 'لا شيء للمقارنة', '')}</div>` };
  const v = versionId ? par.versions.find(x => x.id === versionId) : par.versions[par.versions.length - 1];
  if (!v) return { html: U.topBar('مقارنة', { back: '#/note/' + n.id }) + `<div class="page">${U.emptyState('⇄', 'لا إصدارات', '')}</div>` };
  const stats = diffStats(v.before || '', v.after || '');
  const tokens = diffWords(v.before || '', v.after || '');
  return {
    html: `${U.topBar('مقارنة الإصدارات', { back: '#/note/' + n.id })}
    <div class="page">
      ${par.versions.length > 1 ? `<div class="verpick">${par.versions.slice().reverse().map(x => `
        <button class="chip ${x.id === v.id ? 'on' : ''}" data-ver="${x.id}">${U.esc(S.fmtWhen(x.at))} · ${U.esc(S.userName(x.userId))}</button>`).join('')}</div>` : ''}
      <div class="card">
        <div class="row between"><span class="chip ok">+${stats.added} كلمة</span><span class="chip" style="color:#B4453F">−${stats.removed} كلمة</span></div>
        <div class="divider"></div>
        <div class="row between small muted"><span>قبل · ${U.esc(S.fmtFull(v.at))}</span><span>${U.esc(S.userName(v.userId))}</span></div>
        <div class="divider"></div>
        <div class="side">
          <div class="side-box before"><div class="side-head"><span class="chip">قبل</span><span class="tiny muted">${U.esc(S.userName(v.userId))}</span></div><div class="side-text">${U.esc(v.before || '—')}</div></div>
          <div class="side-box after"><div class="side-head"><span class="chip ok">بعد</span><span class="tiny muted">${U.esc(S.fmtWhen(v.at))}</span></div><div class="side-text">${U.esc(v.after || '—')}</div></div>
        </div>
        <div class="divider"></div>
        <div class="diffline">${tokens.map(t =>
          t.op === 'same' ? U.esc(t.text)
            : t.op === 'add' ? `<span class="diff-add">${U.esc(t.text)}</span>`
              : `<span class="diff-del">${U.esc(t.text)}</span>`).join('')}</div>
        ${!stats.added && !stats.removed ? '<p class="small muted" style="margin-top:8px">الإصدار ده زي اللي قبله بالحرف.</p>' : ''}
      </div>
      <div class="card flat"><p class="small muted">الأخضر مضاف والأحمر محذوف، وعلامة +/− موجودة أيضاً لمن لا يميّز الألوان. الاستعادة تخصّ هذه الفقرة وحدها وتُسجَّل كتعديل جديد.</p></div>
      ${S.can('restoreVersion', { authorId: par.authorId }) ? `<button class="btn" id="do-restore" style="margin-top:12px">استعادة النص السابق لهذا الإصدار</button>` : ''}
    </div>`,
    mount(r) {
      U.els('[data-ver]', r).forEach(b => b.addEventListener('click', () => {
        U.go('#/note/' + n.id + '/compare/' + paraId + '/' + b.dataset.ver);
      }));
      const b = U.el('#do-restore', r);
      if (b) b.addEventListener('click', async () => {
        const res = await S.restoreVersion(n.id, paraId, v.id);
        if (res.error) return U.toast(res.error);
        U.toast('تمت الاستعادة');
        U.go('#/note/' + n.id);
      });
    }
  };
}
