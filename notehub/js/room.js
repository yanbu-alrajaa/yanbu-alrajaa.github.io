// The discussion room: text ideas, replies, voice notes with transcript,
// and the pinned final idea.
import * as S from './store.js';
import * as U from './ui.js';
import * as C from './cloud.js';
import { meetingCardHTML, bindMeetingCard, openCreateMeeting } from './meeting.js';

let typesOpen = true;
let fmtOpen = false;
let replyToId = null;   // stays open across a repaint
const TYPES = [
  ['idea', 'فكرة', '💡'],
  ['question', 'سؤال', '❓'],
  ['edit', 'اقتراح تعديل', '✏️'],
  ['note', 'ملاحظة', '📝']
];

// Who is in the room: one thin line of names, each with a lamp that is green
// only while that person's app has been open in the last minute. It costs the
// room 24 pixels and never wraps; many members scroll sideways.
function presenceInner(p) {
  const list = S.projectMembers(p.id);
  const me = S.currentUser();
  const chip = u => {
    const live = S.isOnline(u);
    const mine = me && u.id === me.id;
    return `<span class="pchip${live ? ' on' : ''}${mine ? ' mine' : ''}">` +
      `<b>${U.esc(u.name)}${mine ? ' (أنت)' : ''}</b><i class="pdot2 ${live ? 'on' : 'off'}"></i></span>`;
  };
  // whoever is here first, then the rest, so the strip reads at a glance
  const on = list.filter(u => S.isOnline(u));
  const off = list.filter(u => !S.isOnline(u));
  return `<span class="plabel">في الدردشة الآن</span>` + on.concat(off).map(chip).join('');
}

export function viewRoom(p) {
  const canPost = S.can('postRoom');
  return {
    html: `<div class="room" id="room-wrap">
      <div class="presence" id="presence-strip">${presenceInner(p)}</div>
      <div id="meeting-slot"></div>
      <div id="pinned-idea"></div>
      <div class="room" id="room-list"></div>
    </div>
    ${canPost ? `<div class="composer inpage">
      <div class="types" id="types-row" ${typesOpen ? '' : 'hidden'}>
        ${TYPES.map(([k, label, ico], i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-type="${k}">${ico} ${label}</button>`).join('')}
        <button class="chip" id="new-meeting">${U.ico('calendar', 14)} اجتماع</button>
        <button class="chip poll" id="new-poll">${U.ico('poll', 14)} تصويت</button>
        ${S.can('approveIdea') ? `<button class="chip navy" id="approve-btn">اعتماد الفكرة النهائية</button>` : ''}
      </div>
      <div id="fmt-row" class="fmtrow" ${fmtOpen ? '' : 'hidden'}>
        <button class="chip" data-wrap="**" aria-label="عريض"><b>B</b></button>
        <button class="chip" data-wrap="_" aria-label="مائل"><i>I</i></button>
        <button class="chip" data-wrap="__" aria-label="تسطير"><u>U</u></button>
        <span class="tiny muted" style="margin-inline-start:4px">حدّد كلام واختار التنسيق</span>
      </div>
      <div id="reply-bar" hidden></div>
      <div id="rec-slot"></div>
      <div class="box">
        <div class="tools">
          <button class="tool" id="mic" aria-label="تسجيل صوتي">${U.ico('mic', 20)}</button>
          <button class="tool" id="composer-attach" aria-label="إرفاق ملف">${U.ico('doc', 20)}</button>
          <button class="tool" id="composer-fmt" aria-label="تنسيق">Aa</button>
          <button class="tool" id="composer-more" aria-label="خيارات">${U.ico('more', 20)}</button>
        </div>
        <div class="brow">
          <textarea id="msg-text" rows="1" placeholder="اكتب رسالة…"></textarea>
          <button class="send" id="send" data-prog>إرسال</button>
        </div>
      </div>
    </div>` : `<div class="composer inpage"><p class="small muted center">دورك مشاهد — تقدر تقرأ الغرفة فقط.</p></div>`}`,
    mount(r) { bindRoom(r, p); }
  };
}

// The poll form: the question, then numbered choices. It scrolls inside the
// sheet, so «انشر التصويت» stays reachable on a short phone.
function openPollSheet(p) {
  U.openSheet(`<h2>تصويت جديد</h2>
    <p class="small muted" style="margin:0 0 12px">السؤال فوق، والاختيارات مرقّمة. كل عضو يختار واحد.</p>
    <div class="field"><label>السؤال</label>
      <input class="input" id="poll-q" placeholder="سؤال ……….؟" autocomplete="off"></div>
    <div class="field"><label>الاختيارات</label>
      <div id="poll-opts">
        <div class="poptrow"><span class="pnum">١</span><input class="input" placeholder="……….؟"></div>
        <div class="poptrow"><span class="pnum">٢</span><input class="input" placeholder="……….؟"></div>
        <div class="poptrow"><span class="pnum">٣</span><input class="input" placeholder="……….؟"></div>
      </div>
      <button class="linkbtn" id="poll-add">+ اختيار كمان</button>
    </div>
    <div class="sheet-actions">
      <button class="btn" id="poll-cancel">إلغاء</button>
      <button class="btn orange" id="poll-go" data-prog>انشر التصويت</button>
    </div>`, (sheet) => {
    const opts = () => U.els('#poll-opts .input', sheet);
    sheet.querySelector('#poll-add').addEventListener('click', () => {
      const box = sheet.querySelector('#poll-opts');
      const n = box.children.length;
      if (n >= 9) return;
      const row = document.createElement('div');
      row.className = 'poptrow';
      row.innerHTML = `<span class="pnum">${OPT_NUM[n] || n + 1}</span><input class="input" placeholder="……….؟">`;
      box.appendChild(row);
      const inputs = U.els('#poll-opts .input', sheet);
      if (inputs[inputs.length - 1]) inputs[inputs.length - 1].focus();
    });
    sheet.querySelector('#poll-cancel').addEventListener('click', () => U.closeSheet());
    sheet.querySelector('#poll-go').addEventListener('click', async () => {
      const q = sheet.querySelector('#poll-q').value;
      const list = opts().map(i => i.value);
      const res = await S.createPoll(p.id, q, list);
      if (res && res.error) { U.toast(res.error); return; }
      U.closeSheet();
      repaintRoom(p.id);
    });
  });
}

function typeChip(t) {
  // A note is a plain message: documents and reports read as text, with no chip
  // and no vote button.
  if (t === 'note') return '';
  const found = TYPES.find(x => x[0] === t);
  if (t === 'voice') return `<span class="chip orange">🎙 صوتية</span>`;
  return found ? `<span class="chip">${found[2]} ${found[1]}</span>` : '';
}

// A vote on an idea: one per person, pressing again takes it back, and the
// count carries the names so nobody has to ask who voted for what.
function voteHTML(m) {
  if (m.type === 'note') return '';
  const vs = S.votesFor(m.id);
  const me = S.currentUser();
  const mine = vs.some(v => v.userId === (me && me.id));
  const names = vs.map(v => S.userName(v.userId)).join('، ');
  return `<div class="votebar">
    <button class="vote${mine ? ' on' : ''}" data-vote="${m.id}" aria-pressed="${mine ? 'true' : 'false'}">
      <span>👍</span><b>${vs.length}</b><span class="vote-label">${mine ? 'صوّتت' : 'صوّت'}</span>
    </button>
    ${names ? `<span class="voters">${U.esc(names)}</span>` : ''}
  </div>`;
}

// Room text is plain, with three markers: **bold**, _italic_, __underline__.
// Everything is escaped first, so nothing a member types can become markup.
function formatRoomText(text) {
  let out = U.esc(text || '');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  out = out.replace(/__([^_]+)__/g, '<u>$1</u>');
  out = out.replace(/(^|[^_])_([^_]+)_/g, '$1<i>$2</i>');
  return out.replace(/\n/g, '<br>');
}

// A poll in the room. Before you answer you only see the question and the
// numbered choices; after you answer, every choice becomes a bar whose length is
// its share of the room's members (not of the people who voted) with that share
// and the number of voices written beside it.
const AR_DIGITS = (n) => new Intl.NumberFormat('ar-EG').format(n);
const OPT_NUM = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function voiceText(n) {
  if (n === 0) return 'مفيش أصوات';
  if (n === 1) return 'صوت واحد';
  if (n === 2) return 'صوتان';
  return AR_DIGITS(n) + ' أصوات';
}
function pollHTML(m, p) {
  const opts = S.pollOptions(m);
  const votes = S.pollVotes(m.id);
  const mine = S.myPollVote(m.id);
  const members = Math.max(1, S.projectMembers(p.id).length);
  const shown = !!mine;
  return `<div class="pollbox">
    <div class="pq">${U.esc(m.text || '')}</div>
    ${opts.map((o, i) => {
      const n = votes.filter(v => (v.optionIndex || 0) === i).length;
      const pct = Math.round((n / members) * 100);
      const chosen = mine && (mine.optionIndex || 0) === i;
      return `<button class="popt${chosen ? ' mine' : ''}" data-poll="${m.id}" data-opt="${i}">
        ${shown ? `<span class="pbar" style="width:${pct}%"></span>` : ''}
        <span class="pn">${OPT_NUM[i] || AR_DIGITS(i + 1)}</span>
        <span class="pt">${U.esc(o)}</span>
        ${shown ? `<span class="pc">${AR_DIGITS(pct)}٪ (${voiceText(n)})</span>` : ''}
      </button>`;
    }).join('')}
    <div class="pf">
      <span>${shown ? `${AR_DIGITS(votes.length)} من ${AR_DIGITS(members)} صوّتوا` : 'اضغط على اختيارك'}</span>
      ${mine ? `<span>اختيارك: ${U.esc(opts[mine.optionIndex || 0] || '')}</span>` : ''}
    </div>
  </div>`;
}

function messageHTML(m, p) {
  const u = S.user(m.userId);
  const mine = m.userId === S.currentUser().id;
  const isVoice = m.type === 'voice' || !!m.audioId;
  return `<div class="msg ${mine ? 'mine' : ''} ${u && u.isAI ? 'ai' : ''}" data-msg="${m.id}">
    ${U.avatar(u)}
    <div class="bubble">
      <div class="meta">
        <b style="color:${u ? S.userColor(u.id) : 'inherit'}">${U.esc(u ? u.name : 'عضو')}</b>
        ${u && u.isAI ? '<span class="chip ai">AI</span>' : ''}
        ${typeChip(m.type)}
        <span>${S.fmtTime(m.at)}</span>
      </div>
      ${m.replyTo ? (() => {
        const orig = S.state.messages.find(x => x.id === m.replyTo);
        const ou = orig ? S.user(orig.userId) : null;
        return `<div class="quoted" data-jump="${m.replyTo}"><b style="color:${ou ? S.userColor(ou.id) : 'inherit'}">${U.esc(ou ? ou.name : '')}</b> ${U.esc(((orig && orig.text) || 'رسالة صوتية').slice(0, 70))}</div>`;
      })() : ''}
      ${m.type === 'poll' ? pollHTML(m, p) : (m.text ? `<div class="body">${formatRoomText(m.text)}</div>` : '')}
      ${m.filePath ? (String(m.fileMime || '').startsWith('image/')
        ? `<div class="msg-img"><img data-msg-img="${m.id}" alt=""></div>`
        : `<button class="msg-file" data-msg-file="${m.id}">${U.ico('doc', 16)} ${U.esc(m.fileName || 'ملف')}</button>`) : ''}
      ${isVoice ? `<div class="voice">
        <span>▶︎</span>
        <audio controls preload="metadata" playsinline data-audio-msg="${m.id}"></audio>
      </div>
      ${m.transcript ? `<details class="transcript"><summary>النص المستخرج</summary><div>${U.esc(m.transcript)}</div></details>` : ''}` : ''}
      <div class="react-row">
        ${Object.entries(S.reactionsFor(m.id).reduce((acc, r) => { acc[r.emoji] = (acc[r.emoji] || 0) + 1; return acc; }, {}))
          .map(([emo, n]) => `<button class="react ${S.reactionsFor(m.id).some(r => r.emoji === emo && r.userId === S.currentUser().id) ? 'on' : ''}" data-react="${m.id}" data-emoji="${emo}">${emo} ${n}</button>`).join('')}
        <button class="react add" data-react-pick="${m.id}">+</button>
      </div>
      <button class="replymsg" data-reply-msg="${m.id}">رد</button>
      ${m.text ? `<button class="totask" data-to-task="${m.id}">إلى مهمة</button>` : ''}
      ${mine && m.text ? `<button class="editmsg" data-edit-msg="${m.id}">تعديل</button>` : ''}
      ${voteHTML(m)}
      ${m.approved ? '<div style="margin-top:8px"><span class="chip ok">✓ الفكرة المعتمدة</span></div>' : ''}
    </div>
  </div>`;
}

// An incoming message repaints the list in place: the composer keeps its text
// and the keyboard stays open, which a full page render would destroy.
let lastRoomSig = '';
function roomSig(projectId) {
  return S.roomMessages(projectId).map(m => `${m.id}:${m.editedAt || 0}:${m.text ? m.text.length : 0}:${S.reactionsFor(m.id).length}`).join('|');
}

export function repaintRoom(projectId) {
  // Repainting an unchanged list every few seconds throws away the node under
  // the user's finger, so a repaint only happens when something really changed.
  const sig = roomSig(projectId);
  if (sig === lastRoomSig) return true;
  lastRoomSig = sig;
  const r = document.getElementById('app');
  const p = S.project(projectId);
  if (!r || !p) return false;
  const list = r.querySelector('#room-list');
  if (!list || !document.body.contains(list)) return false;
  const box0 = U.scroller();
  const nearBottom = box0 ? (box0.scrollTop + box0.clientHeight) >= (box0.scrollHeight - 160)
    : (window.innerHeight + window.scrollY) >= (document.body.scrollHeight - 160);
  paint(r, p);
  bindMedia(r);
  if (nearBottom) U.toEnd();
  return true;
}

// Photos and files in the room need a signed link per device, and a repaint
// replaces the nodes, so this runs after every paint, not only on mount.
function bindMedia(r) {
  U.els('[data-msg-img]', r).forEach(async (img) => {
    if (img.src) return;
    const m = S.state.messages.find(x => x.id === img.dataset.msgImg);
    if (!m || !m.filePath) return;
    const url = await C.fileLink(m.filePath, 3600).catch(() => '');
    if (url) img.src = url;
  });
  U.els('[data-msg-file]', r).forEach(b => b.addEventListener('click', async () => {
    const m = S.state.messages.find(x => x.id === b.dataset.msgFile);
    if (!m || !m.filePath) return;
    const url = await C.fileLink(m.filePath, 300).catch(() => '');
    if (url) window.open(url, '_blank', 'noopener');
    else U.toast('مش قادر أفتح الملف دلوقتي');
  }));
}

function paint(r, p) {
  const list = U.el('#room-list', r);
  const msgs = S.roomMessages(p.id);
  list.innerHTML = msgs.length
    ? msgs.map(m => messageHTML(m, p)).join('')
    : `<div class="empty"><div class="ico">💬</div><h3>الغرفة فاضية</h3><p class="small">ابدأ بفكرة، وسياق المشروع يتبني هنا مع الفريق.</p></div>`;

  U.emojiSweep(list);
  const slot = U.el('#meeting-slot', r);
  if (slot) {
    const mt = S.nextMeeting(p.id);
    slot.innerHTML = mt ? meetingCardHTML(mt, p.id) : '';
    U.bindNav(slot);
    bindMeetingCard(slot);
  }

  const pinned = S.pinnedIdea(p.id);
  const host = U.el('#pinned-idea', r);
  host.innerHTML = pinned ? `<div class="pinned">
    <div class="row between"><b>الفكرة المعتمدة نهائياً</b><span class="chip orange">مثبّتة</span></div>
    <p class="small muted">اعتمدها ${U.esc(S.userName(pinned.approval.byId))} · ${U.esc(S.fmtWhen(pinned.approval.at))}</p>
    <div style="margin-top:8px">${U.esc(pinned.text || pinned.transcript || '')}</div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn sm ghost" id="idea-to-note">تحويلها إلى ملاحظة</button>
      <button class="btn sm orange" id="idea-to-tasks">تحويلها إلى مهام</button>
    </div>
  </div>` : '';

  // The approved idea becomes tasks: one line each, one person and one date.
  const toTasks = U.el('#idea-to-tasks', r);
  if (toTasks) toTasks.addEventListener('click', () => {
    const members = (p.memberIds || []).map(S.user).filter(Boolean);
    const today = new Date().toISOString().slice(0, 10);
    U.openSheet(`<h2>مهام من الفكرة المعتمدة</h2>
      <p class="small muted" style="margin-bottom:10px">كل سطر مهمة. حدد المسند إليه والتاريخ لكل المهام، وتقدر تعدلهم بعدين.</p>
      <div class="field"><label>المهام</label><textarea class="input" id="it-lines" rows="4">${U.esc(pinned.text || pinned.transcript || '')}</textarea></div>
      <div class="field"><label>المسند إليه</label><select class="input" id="it-who"><option value="">بدون</option>${members.map(u => `<option value="${u.id}">${U.esc(u.name)}</option>`).join('')}</select></div>
      <div class="field"><label>التاريخ</label><input class="input" id="it-date" type="date" value="${today}"></div>
      <button class="btn orange" id="it-save" style="margin-top:12px">إنشاء المهام</button>`, (sheet) => {
      sheet.querySelector('#it-save').addEventListener('click', async () => {
        const lines = sheet.querySelector('#it-lines').value.split('\n').map(x => x.trim()).filter(Boolean);
        if (!lines.length) return U.toast('اكتب مهمة واحدة على الأقل');
        const who = sheet.querySelector('#it-who').value || null;
        const due = sheet.querySelector('#it-date').value || null;
        for (const line of lines.slice(0, 20)) {
          await S.createTask({ projectId: p.id, title: line, assigneeId: who, dueDate: due, remindAt: due ? new Date(due + 'T09:00:00').getTime() : null });
        }
        U.closeSheet(); U.toast(`تم إنشاء ${lines.length} مهمة`);
        U.go('#/project/' + p.id + '?tab=tasks');
      });
    });
  });

  // wire audio sources
  U.els('[data-audio-msg]', r).forEach(async (audio) => {
    const m = S.state.messages.find(x => x.id === audio.dataset.audioMsg);
    if (!m) return;
    const url = await S.messageAudioURL(m);
    if (url) audio.src = url;
    audio.addEventListener('error', () => {
      const note = document.createElement('div');
      note.className = 'tiny muted';
      note.textContent = 'التسجيل ده مش بيتشغل على الجهاز ده (صيغته مش مدعومة هنا).';
      audio.after(note);
    }, { once: true });
  });

  U.els('[data-react]', r).forEach(b => b.addEventListener('click', async () => {
    await S.toggleReaction(b.dataset.react, b.dataset.emoji);
    const still = S.reactionsFor(b.dataset.react).some(x => x.emoji === b.dataset.emoji && x.userId === S.currentUser().id);
    if (still) C.addReaction(b.dataset.react, b.dataset.emoji);
    else C.removeReaction(b.dataset.react, b.dataset.emoji);
    repaintRoom(p.id);
  }));
  U.els('[data-react-pick]', r).forEach(b => b.addEventListener('click', () => {
    const set = ['👍', '❤️', '😂', '🎉', '👏', '🙏'];
    U.openSheet(`<h2>تفاعل</h2><div class="emoji-grid">${set.map(e => `<button class="emoji-pick" data-pick="${e}" data-msg-id="${b.dataset.reactPick}">${e}</button>`).join('')}</div>`, (sheet) => {
      U.els('[data-pick]', sheet).forEach(x => x.addEventListener('click', async () => {
        await S.toggleReaction(x.dataset.msgId, x.dataset.pick);
        const on = S.reactionsFor(x.dataset.msgId).some(r => r.emoji === x.dataset.pick && r.userId === S.currentUser().id);
        if (on) C.addReaction(x.dataset.msgId, x.dataset.pick);
        else C.removeReaction(x.dataset.msgId, x.dataset.pick);
        U.closeSheet();
        repaintRoom(p.id);
      }));
    });
  }));
  U.els('[data-reply-msg]', r).forEach(b => b.addEventListener('click', () => {
    replyToId = b.dataset.replyMsg;
    const m = S.state.messages.find(x => x.id === replyToId);
    const bar = document.getElementById('reply-bar');
    if (bar && m) {
      bar.hidden = false;
      bar.innerHTML = `<span class="grow ellipsis">رد على: ${U.esc((m.text || 'رسالة صوتية').slice(0, 50))}</span><button id="reply-cancel">✕</button>`;
      bar.querySelector('#reply-cancel').addEventListener('click', () => { replyToId = null; bar.hidden = true; });
    }
    const box = document.getElementById('msg-text');
    if (box) box.focus();
  }));
  U.els('[data-to-task]', r).forEach(btn => btn.addEventListener('click', () => {
    const m = S.state.messages.find(x => x.id === btn.dataset.toTask);
    const proj = S.project(p.id);
    if (m && proj && window.__nhTaskSheet) window.__nhTaskSheet(proj, { title: (m.text || '').slice(0, 80), desc: 'من غرفة النقاش' });
  }));
  U.els('[data-edit-msg]', r).forEach(btn => btn.addEventListener('click', () => {
    const m = S.state.messages.find(x => x.id === btn.dataset.editMsg);
    if (!m) return;
    U.openSheet(`<h2>تعديل الرسالة</h2>
      <p class="small muted" style="margin-bottom:10px">تقدر تعدل رسالتك انت بس، لتصليح أي غلطة إملائية. النسخة القديمة تفضل في السجل.</p>
      <textarea class="input" id="em-text" rows="5">${U.esc(m.text || '')}</textarea>
      <button class="btn orange" id="em-save" style="margin-top:12px">حفظ التعديل</button>`, (sheet) => {
      sheet.querySelector('#em-save').addEventListener('click', async () => {
        const v = sheet.querySelector('#em-text').value.trim();
        if (!v) { U.toast('الرسالة فاضية'); return; }
        await S.editMessage(m.id, v);
        U.closeSheet();
        paint(r, p);
        U.toast('تم تعديل الرسالة');
      });
    });
  }));

  U.els('[data-vote]', r).forEach(btn => btn.addEventListener('click', async () => {
    const id = btn.dataset.vote;
    const me = S.currentUser();
    const on = !S.votesFor(id).some(v => v.userId === (me && me.id));
    btn.disabled = true;
    const res = await S.toggleVote(p.id, id, on);
    if (res && res.error) U.toast(res.error);
    paint(r, p);
  }));

  const toNote = U.el('#idea-to-note', r);
  if (toNote) toNote.addEventListener('click', async () => {
    const n = await S.ideaToNote(p.id, pinned, (pinned.text || '').slice(0, 40));
    U.go('#/note/' + n.id);
  });
}

function bindRoom(r, p) {
  // Opening the room lands on the newest message, the way a chat should.
  requestAnimationFrame(() => U.toEnd());
  U.els('[data-wrap]', r).forEach(b => b.addEventListener('click', () => {
    const box = r.querySelector('#msg-text');
    if (!box) return;
    const mark = b.dataset.wrap;
    const start = box.selectionStart || 0, end = box.selectionEnd || 0;
    const sel = box.value.slice(start, end) || 'نص';
    box.value = box.value.slice(0, start) + mark + sel + mark + box.value.slice(end);
    box.focus();
    box.selectionStart = start + mark.length;
    box.selectionEnd = start + mark.length + sel.length;
  }));
  const attach = r.querySelector('#composer-attach');
  if (attach) attach.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file'; input.hidden = true; document.body.appendChild(input);
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      if (!file) { input.remove(); return; }
      U.toast('بنرفع الملف…');
      try {
        const path = await C.uploadFile(p.id, file, file.name);
        await S.postMessage(p.id, {
          type: String(file.type || '').startsWith('image/') ? 'image' : 'file',
          text: '', filePath: path, fileName: file.name, fileMime: file.type, replyTo: replyToId
        });
        replyToId = null;
        U.toast('الملف اتبعت');
        repaintRoom(p.id);
      } catch (e) { U.toast('الملف مش راضي يترفع'); }
      input.remove();
    });
    input.click();
  });
  bindMedia(r);
  // Formatting lives behind one small button, so the message field keeps its
  // width on a phone instead of being squeezed to a sliver.
  const fmtBtn = r.querySelector('#composer-fmt');
  const fmtRow = r.querySelector('#fmt-row');
  if (fmtBtn && fmtRow) {
    fmtBtn.classList.toggle('on', fmtOpen);
    fmtBtn.addEventListener('click', () => {
      fmtOpen = !fmtOpen;
      fmtRow.hidden = !fmtOpen;
      fmtBtn.classList.toggle('on', fmtOpen);
    });
  }
  const pollBtn = r.querySelector('#new-poll');
  if (pollBtn) pollBtn.addEventListener('click', () => openPollSheet(p));
  U.els('[data-poll]', r).forEach(b => b.addEventListener('click', async () => {
    const id = b.dataset.poll;
    const opt = parseInt(b.dataset.opt, 10) || 0;
    const res = await S.votePoll(p.id, id, opt);
    if (res && res.error) { U.toast(res.error); return; }
    repaintRoom(p.id);
  }));
  const moreBtn = r.querySelector('#composer-more');
  const typesRow = r.querySelector('#types-row');
  if (moreBtn && typesRow) {
    moreBtn.classList.toggle('on', typesOpen);
    moreBtn.addEventListener('click', () => {
      typesOpen = !typesOpen;
      typesRow.hidden = !typesOpen;
      moreBtn.classList.toggle('on', typesOpen);
    });
  }
  paint(r, p);
  const canPost = S.can('postRoom');
  if (!canPost) return;

  let type = 'idea';
  U.els('[data-type]', r).forEach(b => b.addEventListener('click', () => {
    U.els('[data-type]', r).forEach(x => x.classList.remove('on'));
    b.classList.add('on'); type = b.dataset.type;
  }));

  const text = U.el('#msg-text', r);
  // The field grows with what is typed, up to a point, so a three-line message
  // is readable while it is being written instead of scrolling inside one row.
  if (text) {
    const grow = () => {
      text.style.height = 'auto';
      text.style.height = Math.min(120, Math.max(44, text.scrollHeight)) + 'px';
    };
    text.addEventListener('input', grow);
    grow();
  }
  const send = async () => {
    const body = text.value.trim();
    if (!body) return;
    await S.postMessage(p.id, { type, text: body, replyTo: replyToId });
    replyToId = null;
    const rb = document.getElementById('reply-bar');
    if (rb) { rb.hidden = true; rb.innerHTML = ''; }
    text.value = '';
    paint(r, p);
    U.chime('send');
    window.dispatchEvent(new CustomEvent('nh:changed'));
    U.toEnd(true);
  };
  U.el('#send', r).addEventListener('click', send);
  text.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
  });

  // ----- presence strip -----
  const strip = U.el('#presence-strip', r);
  if (strip) {
    const paint = async () => {
      if (!document.body.contains(strip)) return;
      await S.refreshPresence(S.projectMembers(p.id).map(u => u.id));
      strip.innerHTML = presenceInner(p);
    };
    // Paint at once (the local heartbeat may be a few seconds old), then keep it
    // fresh while the room is open, and again the moment the app comes back.
    paint();
    const timer = setInterval(() => {
      if (!document.body.contains(strip)) { clearInterval(timer); return; }
      paint();
    }, 12000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') paint(); });
  }

  // ----- voice notes -----
  const mic = U.el('#mic', r);
  const recSlot = U.el('#rec-slot', r);
  let recorder = null, chunks = [], stream = null, tick = null, startedAt = 0, recog = null, liveText = '';

  async function startRecording() {
    if (!window.MediaRecorder) {
      U.toast('المتصفح ده مش بيدعم التسجيل. على iPhone: ضيف البرنامج للشاشة الرئيسية وافتحه من الأيقونة.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      U.toast('التسجيل محتاج اتصال آمن (https). افتح البرنامج من اللينك بتاعه.');
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      const name = (e && e.name) || '';
      U.toast(name === 'NotAllowedError' ? 'لازم توافق على الميكروفون من إعدادات الموقع في المتصفح'
        : name === 'NotFoundError' ? 'مفيش ميكروفون متاح على الجهاز ده'
        : 'المتصفح منع الوصول للميكروفون');
      return;
    }
    const mime = pickMime();
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (err) {
      try { recorder = new MediaRecorder(stream); }
      catch (err2) {
        stream.getTracks().forEach(t => t.stop());
        U.toast('التسجيل مش شغال في المتصفح ده. جرّب تفتح البرنامج من أيقونته على الشاشة الرئيسية.');
        return;
      }
    }
    chunks = [];
    recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = onRecorded;
    recorder.start();
    startedAt = Date.now();
    mic.classList.add('rec');
    liveText = '';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        recog = new SR();
        recog.lang = 'ar-EG';
        recog.continuous = true;
        recog.interimResults = true;
        recog.onresult = (ev) => {
          let t = '';
          for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript + ' ';
          liveText = t.trim();
          const tNode = U.el('#rec-transcript');
          if (tNode) tNode.textContent = liveText;
        };
        recog.start();
      } catch (e) { recog = null; }
    }
    recSlot.innerHTML = `<div class="rec-bar"><span class="dot"></span>
      <b id="rec-time">0:00</b>
      <span class="grow" id="rec-transcript" style="font-size:12px;opacity:.85">${recog ? 'يتعرّف على الكلام…' : 'جارٍ التسجيل'}</span>
      <button class="btn sm" id="rec-stop">إيقاف</button></div>`;
    tick = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      const tNode = U.el('#rec-time');
      if (tNode) tNode.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }, 500);
    U.el('#rec-stop', r).addEventListener('click', stopRecording);
  }

  function stopRecording() {
    clearInterval(tick);
    mic.classList.remove('rec');
    if (recog) { try { recog.stop(); } catch (e) {} recog = null; }
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
  }

  async function onRecorded() {
    const blob = new Blob(chunks, { type: (recorder && recorder.mimeType) || 'audio/mp4' });
    recSlot.innerHTML = '';
    if (!blob.size) {
      U.toast('التسجيل طلع فاضي — جرّب تسجل تاني، ولو اتكرر اقفل البرنامج وافتحه من أيقونته');
      return;
    }
    const audioId = await S.saveAudio(blob);
    const url = URL.createObjectURL(blob);
    U.openSheet(`<h2>ملاحظة صوتية</h2>
      <audio controls src="${url}" style="width:100%;margin-bottom:12px"></audio>
      <div class="field"><label>النص المستخرج (تقدر تعدّله)</label>
        <textarea class="input" id="v-text" placeholder="اكتب النص أو سيبه فاضي…">${U.esc(liveText)}</textarea></div>
      <p class="tiny muted" style="margin-bottom:12px">${liveText ? 'النص اتكتب تلقائياً من التسجيل.' : 'المتصفح ده مش بيدعم التحويل التلقائي — اكتب النص لو تحب، والتسجيل يتبعت زي ما هو.'}</p>
      <button class="btn orange" id="v-send">إرسال إلى الغرفة</button>`, (sheet) => {
      sheet.querySelector('#v-send').addEventListener('click', async () => {
        const t = sheet.querySelector('#v-text').value.trim();
        await S.postMessage(p.id, { type: 'voice', text: '', audioId, transcript: t });
        U.closeSheet();
        paint(r, p);
        window.dispatchEvent(new CustomEvent('nh:changed'));
      });
    });
  }

  mic.addEventListener('click', () => {
    if (recorder && recorder.state === 'recording') stopRecording();
    else startRecording();
  });

  // ----- approve the final idea -----
  const newMeeting = U.el('#new-meeting', r);
  if (newMeeting) newMeeting.addEventListener('click', () => openCreateMeeting(p.id, () => location.reload()));

  const approveBtn = U.el('#approve-btn', r);
  if (approveBtn) approveBtn.addEventListener('click', () => {
    const msgs = S.roomMessages(p.id).filter(m => m.text || m.transcript).reverse().slice(0, 8);
    U.openSheet(`<h2>اعتماد الفكرة النهائية</h2>
      <p class="small muted" style="margin-bottom:10px">تُثبَّت أعلى الغرفة ويظهر من اعتمدها ومتى.</p>
      ${msgs.length ? msgs.map(m => `<button class="menu-item" data-approve="${m.id}">
        <div class="grow"><div class="small">${U.esc(S.userName(m.userId))} · ${U.esc(S.fmtWhen(m.at))}</div>
        <div class="tiny muted">${U.esc((m.text || m.transcript || '').slice(0, 90))}</div></div>
      </button>`).join('') : '<p class="small muted">لا رسائل بعد.</p>'}`, (sheet) => {
      sheet.querySelectorAll('[data-approve]').forEach(b => b.addEventListener('click', async () => {
        await S.approveIdea(p.id, b.dataset.approve, true);
        U.closeSheet();
        paint(r, p);
        U.toast('تم اعتماد الفكرة');
      }));
    });
  });
}

// AAC/mp4 first: it is the only format an iPhone can play back, so recordings
// made on any phone play everywhere. webm is the fallback for browsers that
// cannot record mp4.
const MIME_ORDER = [
  'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac',
  'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'
];
function pickMime() {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  return MIME_ORDER.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
}

export { bindRoom };
