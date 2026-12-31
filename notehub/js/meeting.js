// Meetings: scheduling card, the live voice thread, and the summary.
import * as S from './store.js';
import * as U from './ui.js';

export function meetingCardHTML(m, projectId) {
  if (!m) return '';
  const when = new Date(m.at);
  const live = m.status === 'live';
  const soon = m.at - Date.now() < 15 * 60000 && m.at > Date.now() - 3600000;
  return `<div class="card" style="border:1px solid ${live ? 'var(--orange)' : 'var(--line)'};margin-bottom:6px">
    <div class="row between">
      <div class="row" style="gap:8px">
        <span class="chip ${live ? 'orange' : 'navy'}">${live ? 'الاجتماع جارٍ' : 'اجتماع مجدول'}</span>
        ${soon && !live ? '<span class="chip">قريب</span>' : ''}
      </div>
      <span class="tiny muted">${U.esc(when.toLocaleDateString(S.locale(), { weekday: 'short', day: 'numeric', month: 'short' }))} · ${U.esc(when.toLocaleTimeString(S.locale(), { hour: '2-digit', minute: '2-digit' }))}</span>
    </div>
    <h3 style="margin-top:8px">${U.esc(m.title)}</h3>
    ${m.agenda ? `<p class="small muted" style="margin-top:4px">${U.esc(m.agenda)}</p>` : ''}
    <div class="row" style="margin-top:8px;gap:6px">
      <div class="stack">${(m.attendeeIds || []).slice(0, 4).map(id => U.avatar(S.user(id), 'sm')).join('')}</div>
      <span class="tiny muted">${(m.attendeeIds || []).length} أعضاء · تذكير قبل ${m.reminderMinutes} دقيقة</span>
    </div>
    <div class="btn-row" style="margin-top:10px">
      ${live ? `<button class="btn sm orange" data-nav="#/meeting/${m.id}">الانضمام الآن</button>`
        : `<button class="btn sm" id="start-meeting" data-id="${m.id}">الانضمام عند البدء</button>`}
      <button class="btn sm ghost" data-nav="#/meeting/${m.id}">التفاصيل</button>
    </div>
    ${m.status === 'done' ? `<button class="btn sm ghost" style="margin-top:8px" data-nav="#/meeting/${m.id}/summary">ملخص الاجتماع</button>` : ''}
  </div>`;
}

export function bindMeetingCard(root) {
  U.els('#start-meeting', root).forEach(b => b.addEventListener('click', async () => {
    await S.startMeeting(b.dataset.id);
    U.go('#/meeting/' + b.dataset.id);
  }));
}

export function openCreateMeeting(projectId, onDone, opts = {}) {
  const p = S.project(projectId);
  const members = (p.memberIds || []).map(S.user).filter(Boolean);
  const now = new Date(Date.now() + 3600000);
  const dateVal = now.toISOString().slice(0, 10);
  const timeVal = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  // Coming from a note: the meeting is about that note, so both fields start
  // filled from it and the meeting remembers which note it belongs to.
  const note = opts.note || null;
  const defTitle = note ? 'اجتماع: ' + (note.title || 'ملاحظة') : '';
  const defAgenda = note ? 'مراجعة «' + (note.title || '') + '»' : '';
  U.openSheet(`<h2>${note ? 'اجتماع من الملاحظة' : 'اجتماع جديد'}</h2>
    ${note ? `<p class="small muted" style="margin:-6px 0 10px">الاجتماع هيتسجل تحت الملاحظة «${U.esc(note.title || '')}».</p>` : ''}
    <div class="field"><label>عنوان الاجتماع</label><input class="input" id="mt-title" placeholder="مراجعة الأسبوع" value="${U.esc(defTitle)}"></div>
    <div class="field"><label>جدول الأعمال</label><textarea class="input" id="mt-agenda" placeholder="ما الذي نناقشه؟">${U.esc(defAgenda)}</textarea></div>
    <div class="row" style="gap:10px">
      <div class="field grow"><label>التاريخ</label><input class="input" type="date" id="mt-date" value="${dateVal}"></div>
      <div class="field grow"><label>الوقت</label><input class="input" type="time" id="mt-time" value="${timeVal}"></div>
    </div>
    <div class="field"><label>الحاضرون</label>
      ${members.map(u => `<label class="check-row"><span class="check ${u.isAI ? '' : 'on'}" data-mt-user="${u.id}">✓</span>${U.avatar(u, 'sm')}<span class="grow">${U.esc(u.name)}</span>${u.isAI ? '<span class="chip ai">AI</span>' : ''}</label>`).join('')}
    </div>
    <label class="check-row"><span class="check on" id="mt-remind">✓</span><span class="grow">تذكير قبل 15 دقيقة</span></label>
    <button class="btn orange" id="mt-save" data-prog style="margin-top:12px">جدولة الاجتماع</button>`, (sheet) => {
    sheet.querySelectorAll('[data-mt-user]').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
    sheet.querySelector('#mt-remind').addEventListener('click', e => e.currentTarget.classList.toggle('on'));
    sheet.querySelector('#mt-save').addEventListener('click', async () => {
      const title = sheet.querySelector('#mt-title').value.trim();
      if (!title) return U.toast('اكتب عنوان الاجتماع');
      const d = sheet.querySelector('#mt-date').value;
      const t = sheet.querySelector('#mt-time').value || '20:00';
      const at = new Date(`${d}T${t}`).getTime();
      const attendeeIds = Array.from(sheet.querySelectorAll('[data-mt-user].on')).map(x => x.dataset.mtUser);
      const reminderMinutes = sheet.querySelector('#mt-remind').classList.contains('on') ? 15 : 0;
      const m = await S.createMeeting(projectId, { title, agenda: sheet.querySelector('#mt-agenda').value.trim(), at, attendeeIds, reminderMinutes, noteId: note ? note.id : null });
      U.closeSheet();
      if (onDone) onDone(m);
    });
  });
}

export function viewMeeting(id, part) {
  const m = S.meeting(id);
  if (!m) return { html: U.topBar('اجتماع', { back: '#/home' }) + `<div class="page">${U.emptyState('📅', 'الاجتماع غير موجود', '')}</div>` };
  const p = S.project(m.projectId);
  if (part === 'summary') return viewSummary(m, p);

  const live = m.status === 'live';
  const turn = S.meetingTurn(m);
  const msgs = S.meetingMessages(m.id);
  const canPost = S.can('postRoom');

  const head = `<header class="top">
    <button class="iconbtn" data-nav="#/project/${m.projectId}?tab=room">‹</button>
    <div class="grow">
      <h1 class="ellipsis">${U.esc(m.title)}</h1>
      <div class="small muted">${live ? `جارٍ الآن · الدور: ${U.esc(turn ? turn.name : '—')}` : (m.status === 'done' ? 'انتهى' : 'لم يبدأ بعد')}</div>
    </div>
    ${m.createdBy === S.currentUser().id ? `<button class="iconbtn" id="mt-edit" aria-label="تعديل الاجتماع" style="color:#fff">✎</button>` : ''}
    ${live ? `<button class="btn sm danger" id="end-meeting">إنهاء</button>` : ''}
  </header>`;

  const fromNote = m.noteId ? S.note(m.noteId) : null;
  const body = `<div class="page has-composer">
    ${fromNote ? `<button class="chip" data-nav="#/note/${fromNote.id}" style="margin-bottom:10px">${U.ico('note', 14)} من ملاحظة: ${U.esc(fromNote.title)}</button>` : ''}
    ${m.agenda ? `<div class="card flat"><b class="small">جدول الأعمال</b><p class="small muted">${U.esc(m.agenda)}</p></div>` : ''}
    ${!live && m.status === 'scheduled' ? `<button class="btn orange" id="start-now" style="margin-top:12px">بدء الاجتماع الآن</button>` : ''}
    <div class="row" style="gap:8px;margin:14px 0 6px">
      <span class="chip navy">${msgs.length} مداخلة</span>
      <span class="chip">${(m.attendeeIds || []).length} حاضرين</span>
      ${turn && live ? `<span class="chip orange">الدور: ${U.esc(turn.name)}</span>` : ''}
    </div>
    <div class="room" id="mt-list">
      ${msgs.length ? msgs.map(x => meetingMessageHTML(x)).join('') : '<div class="empty"><div class="ico">🎙</div><h3>الاجتماع صامت</h3><p class="small">كل عضو يبعت مداخلته صوتاً أو كتابة، وبعدها الدور على اللي بعده.</p></div>'}
    </div>
    ${m.status === 'done' ? `<button class="btn" data-nav="#/meeting/${m.id}/summary" style="margin-top:14px">ملخص الاجتماع</button>` : ''}
  </div>
  ${canPost && live ? `<div class="composer inpage">
    <div id="mt-rec"></div>
    <div class="box">
      <div class="brow">
        <span class="grow"></span>
        <button class="mic" id="mt-mic" aria-label="مداخلة صوتية">🎙</button>
        <button class="send" id="mt-send" aria-label="إرسال">➤</button>
      </div>
      <textarea id="mt-text" rows="1" placeholder="مداخلة كتابية…"></textarea>
    </div>
  </div>` : ''}`;

  return {
    html: head + body,
    mount(r) { bindMeeting(r, m); }
  };
}

function meetingMessageHTML(x) {
  const u = S.user(x.userId);
  const mine = x.userId === S.currentUser().id;
  return `<div class="msg ${mine ? 'mine' : ''} ${u && u.isAI ? 'ai' : ''}">
    ${U.avatar(u)}
    <div class="bubble">
      <div class="meta"><b>${U.esc(u ? u.name : 'عضو')}</b>${u && u.isAI ? '<span class="chip ai">AI</span>' : ''}
        <span>${S.fmtTime(x.at)}</span></div>
      ${x.text ? `<div class="body">${U.esc(x.text)}</div>` : ''}
      ${x.audioId ? `<div class="voice"><span>▶︎</span><audio controls preload="none" data-audio-msg="${x.id}"></audio></div>` : ''}
      ${x.transcript ? `<details class="transcript"><summary>النص المستخرج</summary><div>${U.esc(x.transcript)}</div></details>` : ''}
    </div>
  </div>`;
}

function bindMeeting(r, m) {
  U.els('[data-audio-msg]', r).forEach(async a => {
    const m = S.state.messages.find(x => x.id === a.dataset.audioMsg);
    const url = m ? await S.messageAudioURL(m) : '';
    if (url) a.src = url;
  });
  // The title and the time belong to whoever created the meeting: everyone else
  // can add to the meeting, nobody moves it.
  const editBtn = U.el('#mt-edit', r);
  if (editBtn) editBtn.addEventListener('click', () => {
    const d = new Date(m.at);
    const dateVal = d.toISOString().slice(0, 10);
    const timeVal = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    U.openSheet(`<h2>تعديل الاجتماع</h2>
      <div class="field"><label>عنوان الاجتماع</label><input class="input" id="me-title" value="${U.esc(m.title)}"></div>
      <div class="row" style="gap:10px">
        <div class="field grow"><label>التاريخ</label><input class="input" type="date" id="me-date" value="${dateVal}"></div>
        <div class="field grow"><label>الوقت</label><input class="input" type="time" id="me-time" value="${timeVal}"></div>
      </div>
      <p class="tiny muted" style="margin:-4px 0 10px">العنوان والوقت بيتغيروا من صاحب الاجتماع بس. أي حد يقدر يضيف نصوص ومداخلات.</p>
      <button class="btn orange" id="me-save">حفظ</button>`, (sheet) => {
      sheet.querySelector('#me-save').addEventListener('click', async () => {
        const title = sheet.querySelector('#me-title').value.trim();
        const dv = sheet.querySelector('#me-date').value;
        const tv = sheet.querySelector('#me-time').value;
        const at = new Date(dv + 'T' + tv).getTime();
        await S.updateMeeting(m.id, { title: title || m.title, at: at || m.at });
        U.closeSheet();
        U.go('#/meeting/' + m.id);
      });
    });
  });

  const startBtn = U.el('#start-now', r);
  if (startBtn) startBtn.addEventListener('click', async () => { await S.startMeeting(m.id); location.reload(); });
  const startFromCard = U.el('#start-meeting', r);
  if (startFromCard) startFromCard.addEventListener('click', async () => {
    await S.startMeeting(startFromCard.dataset.id);
    U.go('#/meeting/' + startFromCard.dataset.id);
  });
  const endBtn = U.el('#end-meeting', r);
  if (endBtn) endBtn.addEventListener('click', async () => {
    await S.endMeeting(m.id);
    U.go('#/meeting/' + m.id + '/summary');
  });

  const send = U.el('#mt-send', r);
  if (!send) return;
  const text = U.el('#mt-text', r);
  // The field grows with what is typed, like the room's.
  if (text) {
    const grow = () => { text.style.height = 'auto'; text.style.height = Math.min(120, Math.max(44, text.scrollHeight)) + 'px'; };
    text.addEventListener('input', grow);
    grow();
  }
  send.addEventListener('click', async () => {
    const body = text.value.trim();
    if (!body) return;
    await S.postMessage(m.projectId, { type: 'note', text: body, meetingId: m.id });
    location.reload();
  });

  // voice in the meeting
  const mic = U.el('#mt-mic', r);
  const slot = U.el('#mt-rec', r);
  let rec = null, chunks = [], stream = null, tick = null, startedAt = 0, recog = null, liveText = '';
  mic.addEventListener('click', async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { return U.toast('المتصفح منع الوصول للميكروفون'); }
    const mime = pickMime();
    rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearInterval(tick);
      mic.classList.remove('rec');
      slot.innerHTML = '';
      const blob = new Blob(chunks, { type: (rec && rec.mimeType) || 'audio/mp4' });
      if (!blob.size) return;
      const audioId = await S.saveAudio(blob);
      await S.postMessage(m.projectId, { type: 'voice', audioId, transcript: liveText, meetingId: m.id });
      location.reload();
    };
    rec.start();
    startedAt = Date.now();
    liveText = '';
    mic.classList.add('rec');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        recog = new SR(); recog.lang = 'ar-EG'; recog.continuous = true; recog.interimResults = true;
        recog.onresult = ev => {
          let t = '';
          for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript + ' ';
          liveText = t.trim();
          const n = U.el('#mt-live');
          if (n) n.textContent = liveText;
        };
        recog.start();
      } catch (e) { recog = null; }
    }
    slot.innerHTML = `<div class="rec-bar"><span class="dot"></span><b id="mt-time">0:00</b>
      <span class="grow" id="mt-live" style="font-size:12px">${recog ? 'يتعرّف على الكلام…' : 'جارٍ التسجيل'}</span>
      <button class="btn sm" id="mt-stop">إيقاف وإرسال</button></div>`;
    tick = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      const n = U.el('#mt-time');
      if (n) n.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }, 500);
    U.el('#mt-stop', r).addEventListener('click', () => {
      if (recog) { try { recog.stop(); } catch (e) {} }
      if (stream) stream.getTracks().forEach(t => t.stop());
      rec.stop();
    });
  });
}

// AAC/mp4 first so an iPhone can play what any device records.
function pickMime() {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  return ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac',
    'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
    .find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
}

function viewSummary(m, p) {
  const s = m.summary || { text: '', decisions: [], tasks: [] };
  const msgs = S.meetingMessages(m.id);
  const members = (m.attendeeIds || []).map(S.user).filter(Boolean);
  // Every decision and task carries who wrote it. Only that person can tick it,
  // edit it or take it off; everyone else sees it with their name on it. Items
  // written before this rule have no author and stay open to the room.
  const me = S.currentUser().id;
  const mine = (it) => !it.by || it.by === me;
  const byLine = (it) => (it.by ? `<div class="tiny muted">${U.esc(S.userName(it.by))}</div>` : '');
  const decHTML = (list) => list.length ? list.map((d, i) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start;gap:8px">
        <span class="check ${d.done ? 'on' : ''}" data-dec="${i}"${mine(d) ? '' : ' style="opacity:.5"'}>✓</span>
        <div class="grow"><div class="small">${U.esc(d.text)}</div>${byLine(d)}</div>
        ${mine(d) ? `<button class="iconbtn" data-dedit="${i}" aria-label="تعديل">✎</button><button class="iconbtn" data-ddel="${i}" aria-label="حذف">✕</button>` : ''}
      </div>`).join('') : '<p class="small muted">لا قرارات بعد.</p>';
  const taskHTML = (list) => list.length ? list.map((t, i) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start;gap:8px">
        ${U.avatar(S.user(t.ownerId), 'sm')}
        <div class="grow"><div class="small">${U.esc(t.text)}</div>${byLine(t)}</div>
        <span class="chip">${U.esc(S.userName(t.ownerId))} · ${t.days || 1} يوم</span>
        ${mine(t) ? `<button class="iconbtn" data-tedit="${i}" aria-label="تعديل">✎</button><button class="iconbtn" data-tdel="${i}" aria-label="حذف">✕</button>` : ''}
      </div>`).join('') : '<p class="small muted">لا مهام بعد.</p>';
  return {
    html: `${U.topBar('ملخص الاجتماع', { back: '#/meeting/' + m.id })}
    <div class="page">
      <div class="card">
        <h3>${U.esc(m.title)}</h3>
        <p class="small muted">${U.esc(S.fmtFull(m.at))} · ${msgs.length} مداخلة · ${members.length} حاضرين</p>
      </div>
      <div class="section-title"><h2>نصوص الاجتماع</h2></div>
      <div class="card">
        ${msgs.length ? msgs.map(x => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start">
          ${U.avatar(S.user(x.userId), 'sm')}
          <div class="grow"><div class="tiny muted">${U.esc(S.userName(x.userId))} · ${U.esc(S.fmtTime(x.at))}</div>
          <div class="small">${U.esc(x.text || x.transcript || 'تسجيل صوتي')}</div></div>
        </div>`).join('') : '<p class="small muted">لا مداخلات مسجلة.</p>'}
      </div>
      <div class="section-title"><h2>الملخص</h2></div>
      <div class="card">
        <textarea class="input" id="sum-text" placeholder="اكتب ملخص المناقشة…">${U.esc(s.text || '')}</textarea>
        <p class="tiny muted" style="margin-top:6px">ملخص Instinct التلقائي يحتاج ربط الخادم؛ لحد ساعتها الملخص مكتوب بإيدك من النصوص فوق.</p>
      </div>
      <div class="section-title"><h2>القرارات</h2><button class="btn sm ghost" id="add-dec">+ قرار</button></div>
      <div class="card" id="dec-list">${decHTML(s.decisions || [])}</div>
      <div class="section-title"><h2>المهام</h2><button class="btn sm ghost" id="add-task">+ مهمة</button></div>
      <div class="card" id="task-list">${taskHTML(s.tasks || [])}</div>
      <button class="btn orange" id="sum-save" style="margin-top:16px">حفظ الملخص</button>
      <button class="btn" id="sum-note" style="margin-top:10px">تحويل القرارات إلى ملاحظة</button>
      <button class="btn ghost" id="sum-room" style="margin-top:10px">إرسال الملخص إلى الغرفة</button>
    </div>`,
    mount(r) {
      let decisions = (s.decisions || []).map(d => ({ ...d }));
      let tasks = (s.tasks || []).map(t => ({ ...t }));
      const paintDec = () => {
        U.el('#dec-list', r).innerHTML = decHTML(decisions);
        U.els('[data-dec]', r).forEach(c => c.addEventListener('click', () => {
          const d = decisions[Number(c.dataset.dec)];
          if (!d || !mine(d)) { U.toast('القرار ده مش بتاعك'); return; }
          d.done = !d.done;
          paintDec();
        }));
        U.els('[data-ddel]', r).forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.ddel);
          if (!decisions[i] || !mine(decisions[i])) return;
          decisions.splice(i, 1);
          paintDec();
        }));
        U.els('[data-dedit]', r).forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.dedit);
          const d = decisions[i];
          if (!d || !mine(d)) return;
          U.openSheet(`<h2>تعديل القرار</h2><div class="field"><input class="input" id="d-text2" value="${U.esc(d.text)}"></div>
            <button class="btn orange" id="d-save2">حفظ</button>`, (sheet) => {
            sheet.querySelector('#d-save2').addEventListener('click', () => {
              const v = sheet.querySelector('#d-text2').value.trim();
              if (v) d.text = v;
              U.closeSheet(); paintDec();
            });
          });
        }));
      };
      const paintTask = () => {
        U.el('#task-list', r).innerHTML = taskHTML(tasks);
        U.els('[data-tdel]', r).forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.tdel);
          if (!tasks[i] || !mine(tasks[i])) return;
          tasks.splice(i, 1);
          paintTask();
        }));
        U.els('[data-tedit]', r).forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.tedit);
          const t = tasks[i];
          if (!t || !mine(t)) return;
          U.openSheet(`<h2>تعديل المهمة</h2>
            <div class="field"><input class="input" id="t-text2" value="${U.esc(t.text)}"></div>
            <div class="field"><label>المسند إليه</label><select class="input" id="t-owner2">
              ${members.map(u => `<option value="${u.id}"${u.id === t.ownerId ? ' selected' : ''}>${U.esc(u.name)}</option>`).join('')}</select></div>
            <div class="field"><label>المدة بالأيام</label><input class="input" id="t-days2" type="number" min="1" value="${t.days || 1}"></div>
            <button class="btn orange" id="t-save2">حفظ</button>`, (sheet) => {
            sheet.querySelector('#t-save2').addEventListener('click', () => {
              const v = sheet.querySelector('#t-text2').value.trim();
              if (v) t.text = v;
              t.ownerId = sheet.querySelector('#t-owner2').value;
              t.days = Number(sheet.querySelector('#t-days2').value) || 1;
              U.closeSheet(); paintTask();
            });
          });
        }));
      };
      paintDec(); paintTask();
      U.el('#add-dec', r).addEventListener('click', () => {
        U.openSheet(`<h2>قرار</h2><div class="field"><input class="input" id="d-text" placeholder="نص القرار"></div>
          <button class="btn orange" id="d-ok">إضافة</button>`, (sheet) => {
          sheet.querySelector('#d-ok').addEventListener('click', () => {
            const v = sheet.querySelector('#d-text').value.trim();
            if (v) decisions.push({ text: v, done: false, by: me });
            U.closeSheet(); paintDec();
          });
        });
      });
      U.el('#add-task', r).addEventListener('click', () => {
        U.openSheet(`<h2>مهمة</h2>
          <div class="field"><input class="input" id="t-text" placeholder="المهمة"></div>
          <div class="field"><label>المسند إليه</label><select class="input" id="t-owner">
            ${members.map(u => `<option value="${u.id}">${U.esc(u.name)}</option>`).join('')}</select></div>
          <div class="field"><label>المدة بالأيام</label><input class="input" id="t-days" type="number" value="3" min="1"></div>
          <button class="btn orange" id="t-ok">إضافة</button>`, (sheet) => {
          sheet.querySelector('#t-ok').addEventListener('click', () => {
            const text = sheet.querySelector('#t-text').value.trim();
            if (text) tasks.push({ text, ownerId: sheet.querySelector('#t-owner').value, days: Number(sheet.querySelector('#t-days').value) || 1, by: me });
            U.closeSheet(); paintTask();
          });
        });
      });
      const collect = () => ({ text: U.el('#sum-text', r).value.trim(), decisions, tasks });
      U.el('#sum-save', r).addEventListener('click', async () => {
        await S.saveSummary(m.id, collect()); U.toast('تم حفظ الملخص');
      });
      U.el('#sum-note', r).addEventListener('click', async () => {
        const sum = collect();
        await S.saveSummary(m.id, sum);
        const lines = [];
        if (sum.decisions.length) lines.push('القرارات:', ...sum.decisions.map(d => `- ${d.text}`), '');
        if (sum.tasks.length) lines.push('المهام:', ...sum.tasks.map(t => `- ${t.text} — ${S.userName(t.ownerId)} · ${t.days} يوم`));
        const n = await S.createNote({ projectId: m.projectId, title: 'قرارات ' + m.title, firstText: lines.join('\n') });
        U.go('#/note/' + n.id);
      });
      U.el('#sum-room', r).addEventListener('click', async () => {
        const sum = collect();
        await S.saveSummary(m.id, sum);
        await S.postMessage(m.projectId, { type: 'note', text: S.summaryMarkdown(m).replace(/^# /, 'ملخص «').replace(/\n/, '»\n') });
        U.toast('تم إرسال الملخص إلى الغرفة');
        U.go('#/project/' + m.projectId + '?tab=room');
      });
    }
  };
}
