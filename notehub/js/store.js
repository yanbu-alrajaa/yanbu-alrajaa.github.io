// NoteHub domain layer: users, projects, notes, paragraphs, the room.
import { db, uid, newSalt, hashPassword, genPassword } from './db.js';
import * as C from './cloud.js';

export const ROLES = {
  owner: { ar: 'المسؤول', en: 'Admin' },
  manager: { ar: 'مدير', en: 'Manager' },
  editor: { ar: 'محرر', en: 'Editor' },
  viewer: { ar: 'مشاهد', en: 'Viewer' },
  advisor: { ar: 'مستشار', en: 'Advisor' }
};
// What each role can do, in the words the person sees in the panel.
export const ROLE_WHAT = {
  owner: 'كل حاجة: الحسابات، المشاريع، الإعدادات، والسلة.',
  manager: 'يدير مشاريعه: الإعدادات والأعضاء والملاحظات والملفات، من غير حذف المشروع.',
  editor: 'يكتب ملاحظاته ومهامه ويرد في النقاش، من غير إدارة المشروع.',
  viewer: 'يقرأ ويتابع بس، ما يكتبش ولا يعدّل.',
  advisor: 'يكتب ملاحظاته ويشارك في النقاش، من غير إدارة المشروع.'
};
export const COLORS = ['#16233F', '#F2870E', '#1FA463', '#7C5CFC', '#2F6FE4', '#EF5C8B', '#0FA0A8', '#B4453F'];
export const ICONS = ['doc', 'note', 'idea', 'folder', 'calendar', 'users', 'sparkle', 'chat', 'gear', 'lock', 'projects', 'ai'];
// A drawn banner per project. No uploads: the pattern is painted over the project colour.
export const BANNERS = ['waves', 'dots', 'grid', 'arcs', 'stripes', 'plain'];
// A drawn scene for the project's cover. No uploads, nothing to fail loading.
export const COVERS = ['', 'duomo', 'colosseum', 'venice'];
export const coverOf = (p) => (p && COVERS.includes(p.cover) ? p.cover : '');
export const coverSrc = (p) => (coverOf(p) ? './icons/cover-' + coverOf(p) + '.svg' : '');
// The photo, when a project has one, wins over the drawn cover everywhere.
export const photoOf = (p) => (p && p.photo) || '';
export const bannerOf = (p) => (p && BANNERS.includes(p.banner) ? p.banner : BANNERS[0]);

export const state = {
  user: null, users: [], projects: [], folders: [], notes: [], tasks: [], messages: [],
  meetings: [], activity: [], votes: [], reports: [], files: [], reactions: [], settings: {}
};

const SESSION_KEY = 'nh.session';
const THEME_KEY = 'nh.theme';
const LANG_KEY = 'nh.lang';

// ---------- helpers ----------
// One way to write a date anywhere in the app: Arabic names with Latin digits in
// Arabic (people read ٢٠٢٦ and 2026 the same way, but mixing them in one screen
// looks broken), and English names in English.
export function locale() { return lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn'; }
export function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
}
export function fmtWhen(ts) {
  const now = Date.now(), diff = now - ts;
  const day = 86400000;
  // A time still to come is not "now": show the day it lands on.
  if (diff < 0) {
    const d = new Date(ts), today = new Date();
    if (d.toDateString() === today.toDateString()) return `اليوم ${fmtTime(ts)}`;
    if (d.toDateString() === new Date(now + day).toDateString()) return `غداً ${fmtTime(ts)}`;
    return d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  }
  if (diff < 60000) return 'الآن';
  if (diff < 3600000) return `قبل ${Math.round(diff / 60000)} دقيقة`;
  const d = new Date(ts), today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return `اليوم ${fmtTime(ts)}`;
  const y = new Date(now - day);
  if (d.toDateString() === y.toDateString()) return `أمس ${fmtTime(ts)}`;
  if (diff < 7 * day) return d.toLocaleDateString(locale(), { weekday: 'long' });
  return d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
}
export function fmtFull(ts) {
  return new Date(ts).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
export function initials(name = '') {
  const parts = name.trim().split(/\s+/);
  return (parts[0] || '?').slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : '');
}
// Every member gets their own colour: no two people share one while the
// palette lasts, so a face is recognisable at a glance.
export function userColor(id = '') {
  const ids = state.users.map(u => u.id).sort();
  const i = ids.indexOf(id);
  if (i >= 0) return COLORS[i % COLORS.length];
  return colorFor(id);
}

export function colorFor(id = '') {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

// ---------- session / boot ----------
export async function load() {
  const [users, projects, folders, notes, tasks, messages, meetings, activity, reports, files, reactions, settings] = await Promise.all([
    db.all('users'), db.all('projects'), db.all('folders'), db.all('notes'), db.all('tasks'),
    db.all('messages'), db.all('meetings'), db.all('activity'), db.all('reports'), db.all('files'), db.all('reactions'), db.all('settings')
  ]);
  state.users = users;
  state.projects = projects.filter(p => !p.deletedAt);
  state.folders = folders.filter(f => !f.deletedAt);
  state.tasks = tasks.filter(t => !t.deletedAt);
  state.notes = notes;
  state.messages = messages;
  state.meetings = meetings;
  state.activity = activity.sort((a, b) => b.at - a.at);
  state.reports = (reports || []).sort((a, b) => (a.day < b.day ? 1 : -1));
  state.files = (files || []).sort((a, b) => b.createdAt - a.createdAt);
  state.reactions = reactions || [];
  state.settings = Object.fromEntries(settings.map(s => [s.key, s.value]));
  const sid = localStorage.getItem(SESSION_KEY);
  state.user = sid ? state.users.find(u => u.id === sid && !u.disabled) || null : null;
  if (sid && !state.user) localStorage.removeItem(SESSION_KEY);
  return state;
}
export function isSetupNeeded() { return state.users.length === 0; }
export function currentUser() { return state.user; }
export async function setSetting(key, value) {
  state.settings[key] = value;
  await db.put('settings', { key, value });
}
// Light is the designed look; dark and auto stay available in settings.
// Save one user row locally (used after a profile change, so the new picture
// shows at once on this device).
export async function persistUser(u) {
  await db.put('users', u);
  const i = state.users.findIndex(x => x.id === u.id);
  if (i >= 0) state.users[i] = u; else state.users.push(u);
  return u;
}

export function theme() { return localStorage.getItem(THEME_KEY) || 'auto'; }
export function setTheme(v) { localStorage.setItem(THEME_KEY, v); }
export function lang() { return localStorage.getItem(LANG_KEY) || 'ar'; }
export function setLang(v) { localStorage.setItem(LANG_KEY, v); }

// ---------- permissions ----------
export function can(action, ctx = {}) {
  const u = state.user;
  if (!u) return false;
  const r = u.role;
  switch (action) {
    case 'manageUsers': return r === 'owner';
    case 'manageProject': return r === 'owner' || r === 'manager';
    case 'manageMembers': return r === 'owner' || r === 'manager';
    case 'createProject': return r === 'owner' || r === 'manager';
    case 'deleteProject': return r === 'owner';
    case 'writeNote': return r === 'owner' || r === 'manager' || r === 'editor' || r === 'advisor';
    case 'comment': return r !== 'viewer';
    case 'postRoom': return r !== 'viewer';
    case 'approveIdea': return r === 'owner';
    // Nobody edits another person's words, the owner included.
    case 'editParagraph': return ctx.authorId === u.id;
    case 'restoreVersion': return ctx.authorId === u.id;
    case 'trash': return r === 'owner' || r === 'manager';
    default: return false;
  }
}
export function myProjects() {
  const u = state.user;
  if (!u) return [];
  return state.projects.filter(p => u.role === 'owner' || (p.memberIds || []).includes(u.id));
}
export function project(id) { return state.projects.find(p => p.id === id); }

// Presence: green only while the person's app has been open in the last minute.
export const ONLINE_MS = 60000;
export function isOnline(u) { return !!(u && u.lastSeen && (Date.now() - u.lastSeen) < ONLINE_MS); }
export function markSeen() {
  const me = state.user;
  if (!me) return;
  me.lastSeen = Date.now();
}

// Pull just the presence of these people and fold it into the local users.
export async function refreshPresence(ids) {
  if (!ids || !ids.length) return;
  const rows = await C.presenceOf(ids);
  for (const r of rows || []) {
    const u = state.users.find(x => x.id === r.id);
    if (u) u.lastSeen = r.last_seen ? Date.parse(r.last_seen) : null;
  }
}

export function projectMembers(pid) {
  const p = project(pid);
  if (!p) return [];
  return (p.memberIds || []).map(user).filter(Boolean);
}
export function user(id) { return state.users.find(u => u.id === id); }
export function userName(id) { return (user(id) || {}).name || 'عضو'; }
export function isMember(p) { return !!p && myProjects().some(x => x.id === p.id); }

// ---------- users ----------
export async function setupOwner({ name, username, password }) {
  const salt = newSalt();
  const owner = {
    id: uid('u_'), name, username: username.trim().toLowerCase(), role: 'owner',
    isAI: false, disabled: false, salt, hash: await hashPassword(password, salt),
    createdAt: Date.now(), projectIds: []
  };
  await db.put('users', owner);
  const ai = {
    id: uid('u_'), name: 'Instinct', username: 'instinct', role: 'advisor', isAI: true,
    disabled: false, salt: '', hash: '', createdAt: Date.now(), projectIds: []
  };
  await db.put('users', ai);
  state.users.push(owner, ai);
  await login(username, password);
  await setSetting('installedAt', Date.now());
  return owner;
}
export async function login(username, password) {
  const u = state.users.find(x => x.username === username.trim().toLowerCase());
  if (!u) return { error: 'الاسم غير موجود. الحسابات ينشئها المشرف فقط.' };
  if (u.disabled) return { error: 'هذا الحساب موقوف. كلّم المشرف.' };
  if (!u.hash) return { error: 'هذا الحساب لا يسجّل الدخول.' };
  const h = await hashPassword(password, u.salt);
  if (h !== u.hash) return { error: 'كلمة المرور غير صحيحة.' };
  state.user = u;
  localStorage.setItem(SESSION_KEY, u.id);
  return { user: u };
}
export function setSession(userId) {
  const u = state.users.find(x => x.id === userId) || null;
  state.user = u;
  if (u) localStorage.setItem(SESSION_KEY, u.id);
  return u;
}
export async function applyCloudRows(rows, queued) {
  const write = async (store, list) => {
    for (const row of list || []) await db.put(store, row);
  };
  // users pulled from the server carry no password hash: keep the one this
  // device already has so offline login keeps working after a sync
  for (const row of rows.users || []) {
    const prev = await db.get('users', row.id);
    await db.put('users', { ...(prev || {}), ...row, salt: (prev && prev.salt) || row.salt, hash: (prev && prev.hash) || row.hash });
  }
  await write('projects', rows.projects);
  // A paragraph whose write is still in the outbox keeps the words on this
  // device. Without this, a poll that lands before the flush puts the older
  // server text back on screen and the next keystroke is written over it.
  for (const row of rows.notes || []) {
    const prev = queued && queued.size ? await db.get('notes', row.id) : null;
    if (!prev || !prev.paragraphs || !prev.paragraphs.length) { await db.put('notes', row); continue; }
    const keep = (p) => prev.paragraphs.find(x => x.id === p.id);
    const merged = (row.paragraphs || []).map(p => {
      const lp = keep(p);
      return (lp && queued.has(p.id)) ? { ...p, text: lp.text, format: lp.format, align: lp.align, locked: lp.locked } : p;
    });
    for (const lp of prev.paragraphs) {
      if (queued.has(lp.id) && !merged.some(p => p.id === lp.id)) merged.push(lp);
    }
    await db.put('notes', { ...row, paragraphs: merged });
  }
  await write('messages', rows.messages);
  await write('meetings', rows.meetings);
  await write('activity', rows.activity);
  await write('reports', rows.reports);
  await write('files', rows.files);
  if (rows.reactions) state.reactions = rows.reactions;
  // Votes are small and only meaningful live: keep them in memory for this run.
  if (rows.votes) state.votes = rows.votes;
  return load();
}
export function logout() {
  state.user = null;
  localStorage.removeItem(SESSION_KEY);
}
export async function createUser({ name, username, password, role, projectIds = [] }) {
  if (state.users.some(u => u.username === username.trim().toLowerCase())) {
    return { error: 'الاسم المستخدم موجود بالفعل.' };
  }
  const salt = newSalt();
  const u = {
    id: uid('u_'), name, username: username.trim().toLowerCase(), role,
    isAI: false, disabled: false, salt, hash: await hashPassword(password, salt),
    createdAt: Date.now(), projectIds
  };
  await db.put('users', u);
  state.users.push(u);
  for (const pid of projectIds) {
    const p = project(pid);
    if (p && !(p.memberIds || []).includes(u.id)) {
      p.memberIds = [...(p.memberIds || []), u.id];
      await db.put('projects', p);
    }
  }
  await log(null, 'user.create', `أنشأ حساب ${name}`, u.id);
  return { user: u };
}
// A user the server just created: keep the server's uuid as the local id, and
// keep the password hash so this device can still open the app offline.
export async function adoptCloudUser({ id, name, username, role, password, projectIds = [] }) {
  const uname = username.trim().toLowerCase();
  const clash = state.users.find(u => u.username === uname && u.id !== id);
  if (clash) return { error: 'اسم المستخدم موجود بالفعل.' };
  const salt = newSalt();
  const rec = {
    id, name, username: uname, role, isAI: false, disabled: false,
    salt, hash: password ? await hashPassword(password, salt) : null,
    createdAt: Date.now(), projectIds, cloud: true
  };
  await db.put('users', rec);
  const existing = state.users.findIndex(u => u.id === id);
  if (existing >= 0) state.users[existing] = { ...state.users[existing], ...rec };
  else state.users.push(rec);
  for (const pid of projectIds) {
    const p = project(pid);
    if (p && !(p.memberIds || []).includes(id)) {
      p.memberIds = [...(p.memberIds || []), id];
      await db.put('projects', p);
    }
  }
  await log(null, 'user.create', `أنشأ حساب ${name}`, id);
  return { user: rec };
}

// Remember the password this device signed in with, for offline login later.
export async function rememberPassword(id, password) {
  const u = user(id);
  if (!u || !password) return;
  const salt = newSalt();
  u.salt = salt;
  u.hash = await hashPassword(password, salt);
  await db.put('users', u);
}

// Stopping someone's access happens on the server first: the flag in this
// device's copy is only the mirror of it.
export async function setUserDisabled(id, disabled) {
  const u = user(id);
  if (!u) return { error: 'المستخدم غير موجود' };
  if (C.signedIn()) {
    try {
      await C.adminUsers({ action: 'set-disabled', username: u.username, disabled });
    } catch (e) {
      return { error: e.message || 'تعذّر تحديث الحساب على الخادم' };
    }
  }
  u.disabled = disabled;
  await db.put('users', u);
  await log(null, 'user.disabled', `${disabled ? 'أوقف' : 'فعّل'} حساب ${u.name}`, u.id);
  return { user: u };
}
export async function resetPassword(id, password) {
  const u = user(id);
  if (!u) return { error: 'المستخدم غير موجود' };
  if (C.signedIn()) {
    try {
      await C.adminUsers({ action: 'reset-password', username: u.username, password });
    } catch (e) {
      return { error: e.message || 'تعذّر تغيير كلمة المرور على الخادم' };
    }
  }
  u.salt = newSalt();
  u.hash = await hashPassword(password, u.salt);
  await db.put('users', u);
  return { user: u };
}
export async function setUserRole(id, role) {
  const u = user(id);
  if (!u) return;
  u.role = role;
  await db.put('users', u);
  await log(null, 'user.role', `غيّر دور ${u.name}`, u.id);
}
export async function setUserProjects(id, projectIds) {
  const u = user(id);
  if (!u) return;
  u.projectIds = projectIds;
  await db.put('users', u);
  for (const p of state.projects) {
    const has = (p.memberIds || []).includes(id);
    const want = projectIds.includes(p.id);
    if (want && !has) { p.memberIds = [...(p.memberIds || []), id]; phoneNote(p.id, 'invite', '#/project/' + p.id); }
    if (!want && has) p.memberIds = p.memberIds.filter(x => x !== id);
    await db.put('projects', p);
  }
}

// ---------- projects ----------
export async function setProjectPhoto(projectId, path) {
  const p = project(projectId);
  if (!p) return { error: 'المشروع غير موجود' };
  p.photo = path || '';
  await db.put('projects', p);
  return { ok: true };
}
export async function createProject({ name, desc, color, icon, banner, cover, memberIds = [] }) {
  const p = {
    id: uid('p_'), name, desc, color: color || COLORS[0], icon: icon || ICONS[0], banner: banner || BANNERS[0], cover: cover || '',
    ownerId: state.user.id, memberIds: Array.from(new Set([state.user.id, ...memberIds])),
    createdAt: Date.now(), updatedAt: Date.now(), deletedAt: null
  };
  await db.put('projects', p);
  state.projects.push(p);
  // The project row and its members are queued separately, so a project save
  // can never take anyone's membership with it.
  C.queueMembers(p.id, p.memberIds).catch(() => {});
  await log(p.id, 'project.create', `أنشأ مشروع ${name}`, p.id);
  return p;
}
export async function updateProject(id, patch) {
  const p = project(id);
  if (!p) return;
  const before = new Set(p.memberIds || []);
  Object.assign(p, patch, { updatedAt: Date.now() });
  await db.put('projects', p);
  if (patch && patch.memberIds) {
    const after = new Set(p.memberIds || []);
    const added = [...after].filter(u => !before.has(u));
    const removed = [...before].filter(u => !after.has(u) && u !== p.ownerId);
    if (added.length) C.queueMembers(id, added).catch(() => {});
    for (const u of removed) C.removeMember(id, u).catch(() => {});
  }
}
export function projectStats(p) {
  const notes = state.notes.filter(n => n.projectId === p.id && !n.deletedAt);
  const last = Math.max(p.updatedAt || 0, ...notes.map(n => n.updatedAt || 0));
  return { notes: notes.length, members: (p.memberIds || []).length, last };
}

// ---------- notes ----------
export async function createNote({ projectId, folderId = null, title, firstText = '' }) {
  const now = Date.now();
  const note = {
    id: uid('n_'), projectId, folderId: folderId || null, title: title || 'ملاحظة بدون عنوان',
    paragraphs: firstText.trim() ? [newParagraph(firstText.trim())] : [],
    pinned: false, createdBy: state.user.id, createdAt: now, updatedAt: now, deletedAt: null
  };
  await db.put('notes', note);
  state.notes.push(note);
  const p = project(projectId);
  if (p) { p.updatedAt = now; await db.put('projects', p); }
  await log(projectId, 'note.create', `أنشأ ملاحظة «${note.title}»`, note.id);
  if (p) phoneNote(projectId, 'note', '#/note/' + note.id);
  return note;
}
export function newParagraph(text = '') {
  return {
    id: uid('par_'), text, format: 'normal', locked: false, authorId: state.user.id, createdAt: Date.now(),
    updatedAt: Date.now(), versions: [], comments: []
  };
}
export function note(id) { return state.notes.find(n => n.id === id); }
// ---------- tasks ----------
export function projectTasks(projectId, { includeDone = true } = {}) {
  return state.tasks
    .filter(t => t.projectId === projectId && !t.deletedAt && (includeDone || !t.done))
    .sort((a, b) => (a.done - b.done) || ((a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1) || a.createdAt - b.createdAt);
}
// ---------- project files ----------
export const FILE_CATS = [['drawing', 'مخطط'], ['contract', 'عقد'], ['photo', 'صورة'], ['invoice', 'فاتورة'], ['before', 'قبل'], ['after', 'بعد'], ['other', 'أخرى']];
export const catName = (k) => (FILE_CATS.find(c => c[0] === k) || [, 'أخرى'])[1];
export function projectFiles(projectId) {
  return (state.files || []).filter(f => f.projectId === projectId && !f.deletedAt);
}
export async function addFile({ projectId, name, category, path, size, mime, reportDay = null }) {
  const me = state.user;
  if (!me) return { error: 'لازم تسجل الدخول' };
  const groupKey = `${(name || '').trim().toLowerCase()}|${category || 'other'}`;
  const prev = (state.files || []).filter(f => f.projectId === projectId && f.groupKey === groupKey && !f.deletedAt);
  const version = prev.length ? Math.max(...prev.map(f => f.version || 1)) + 1 : 1;
  const f = {
    id: uid('f_'), projectId, name: (name || '').trim(), category: category || 'other',
    path, size: size || 0, mime: mime || '', version, groupKey,
    uploadedBy: me.id, createdAt: Date.now(), deletedAt: null, reportDay: reportDay || null
  };
  await db.put('files', f);
  state.files.unshift(f);
  await log(projectId, 'file.add', `رفع ملف «${f.name}»${version > 1 ? ' (نسخة ' + version + ')' : ''}`, f.id);
  return f;
}
export function trashedFiles(projectId) {
  return (state.files || []).filter(f => f.projectId === projectId && f.deletedAt);
}
export async function restoreFile(id) {
  const f = (state.files || []).find(x => x.id === id);
  if (!f) return;
  f.deletedAt = null;
  await db.put('files', f);
  state.files.unshift(f);
}
export async function trashFile(id) {
  const f = (state.files || []).find(x => x.id === id);
  if (!f) return;
  f.deletedAt = Date.now();
  await db.put('files', f);
  state.files = state.files.filter(x => x.id !== id);
}

// ---------- daily reports ----------
export function reportFor(projectId, day) {
  return (state.reports || []).find(r => r.projectId === projectId && r.day === day) || null;
}
export function reportsFor(projectId, limit = 14) {
  return (state.reports || []).filter(r => r.projectId === projectId).slice(0, limit);
}
export const todayKey = () => new Date().toISOString().slice(0, 10);
export async function saveReport(projectId, day, fields) {
  const me = state.user;
  if (!me) return { error: 'لازم تسجل الدخول' };
  if (!isMember(project(projectId))) return { error: 'لست عضواً في هذا المشروع' };
  let r = reportFor(projectId, day);
  if (r && r.userId !== me.id) {
    // One report per project per day: a teammate's report is theirs to edit,
    // unless this person owns the project.
    const p = project(projectId);
    if (!p || p.ownerId !== me.id) return { error: 'التقرير ده مكتوب بواسطة ' + userName(r.userId) };
  }
  if (!r) {
    r = { id: uid('r_'), projectId, userId: me.id, day, createdAt: Date.now(), updatedAt: Date.now() };
    state.reports.unshift(r);
  }
  Object.assign(r, {
    done: (fields.done || '').trim(),
    blocked: (fields.blocked || '').trim(),
    reason: (fields.reason || '').trim(),
    tomorrow: (fields.tomorrow || '').trim(),
    updatedAt: Date.now()
  });
  await db.put('reports', r);
  await log(projectId, 'report.save', 'كتب تقرير اليوم', r.id);
  return { report: r };
}
// A notification that reaches the phone carries no private words: a plain line
// about what kind of thing happened, and a link that opens the right screen
// after signing in. The content stays in the app.
function phoneNote(projectId, kind, url) {
  const p = project(projectId);
  const where = p ? p.name : '';
  const lines = {
    message: 'رسالة جديدة',
    voice: 'رسالة صوتية جديدة',
    file: 'ملف جديد',
    note: 'ملاحظة جديدة',
    edit: 'تعديل في ملاحظة',
    comment: 'تعليق جديد',
    mention: 'حد ذكرك في تعليق',
    task: 'مهمة جديدة',
    meeting: 'اجتماع مجدول',
    invite: 'دعوة لمشروع',
    role: 'تغيير صلاحية'
  };
  const body = lines[kind] || 'جديد في NoteHub';
  return C.notifyProject(projectId, where ? `${body} · ${where}` : body, body, url).catch(() => {});
}
export async function createTask({ projectId, title, assigneeId = null, dueDate = null, remindAt = null,
  status = 'todo', priority = 'normal', description = '' }) {
  const now = Date.now();
  const t = {
    id: uid('t_'), projectId, title: (title || '').trim() || 'مهمة',
    description: (description || '').trim(),
    assigneeId: assigneeId || null, dueDate: dueDate || null, remindAt: remindAt || null,
    status: status === 'doing' || status === 'done' ? status : 'todo',
    priority: priority === 'high' || priority === 'low' ? priority : 'normal',
    done: status === 'done', doneAt: status === 'done' ? now : null,
    createdBy: state.user.id, createdAt: now, updatedAt: now, deletedAt: null
  };
  await db.put('tasks', t);
  state.tasks.push(t);
  const who = t.assigneeId ? userName(t.assigneeId) : '';
  await log(projectId, 'task.create',
    t.assigneeId && t.assigneeId !== state.user.id
      ? `أسند مهمة «${t.title}» إلى ${who}`
      : `أضاف مهمة «${t.title}»`, t.id);
  // A task given to someone reaches their phone, like a room message does.
  const pj = project(projectId);
  if (pj && t.assigneeId && t.assigneeId !== state.user.id) {
    phoneNote(projectId, 'task', '#/project/' + projectId + '?tab=tasks');
  }
  return t;
}
export async function setTaskStatus(id, status) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  t.status = status === 'doing' || status === 'done' ? status : 'todo';
  t.done = t.status === 'done';
  t.doneAt = t.done ? (t.doneAt || Date.now()) : null;
  t.updatedAt = Date.now();
  await db.put('tasks', t);
  await log(t.projectId, 'task.status',
    t.status === 'done' ? `أنهى مهمة «${t.title}»` : t.status === 'doing' ? `بدأ العمل على «${t.title}»` : `أعاد مهمة «${t.title}» إلى لم تبدأ`, t.id);
}
export async function updateTask(id, patch) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  // Moving a task's reminder or date means it should ring again at the new
  // time, so the server's "already told them" mark is cleared.
  if (('remindAt' in patch && patch.remindAt !== t.remindAt) || ('dueDate' in patch && patch.dueDate !== t.dueDate)) {
    patch = { ...patch, remindedAt: null };
  }
  Object.assign(t, patch, { updatedAt: Date.now() });
  await db.put('tasks', t);
}
export async function toggleTask(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  await setTaskStatus(id, t.done ? 'todo' : 'done');
}
export async function deleteTask(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  t.deletedAt = Date.now(); t.updatedAt = t.deletedAt;
  await db.put('tasks', t);
  state.tasks = state.tasks.filter(x => x.id !== id);
}

// ---------- folders ----------
export function projectFolders(projectId, parentId = null) {
  return state.folders
    .filter(f => f.projectId === projectId && !f.deletedAt && (f.parentId || null) === (parentId || null))
    .sort((a, b) => (a.position || 0) - (b.position || 0) || (a.name || '').localeCompare(b.name || '', 'ar'));
}
export function folder(id) { return state.folders.find(f => f.id === id && !f.deletedAt); }
export function folderPath(id) {
  const out = [];
  let f = folder(id);
  let guard = 0;
  while (f && guard++ < 20) { out.unshift(f); f = f.parentId ? folder(f.parentId) : null; }
  return out;
}
export function folderNotes(folderId) {
  return state.notes.filter(n => !n.deletedAt && (n.folderId || null) === (folderId || null));
}
export async function createFolder({ projectId, name, parentId = null }) {
  const now = Date.now();
  const f = {
    id: uid('f_'), projectId, parentId: parentId || null, name: (name || '').trim() || 'مجلد جديد',
    createdBy: state.user.id, position: state.folders.filter(x => x.projectId === projectId).length,
    createdAt: now, updatedAt: now, deletedAt: null
  };
  await db.put('folders', f);
  state.folders.push(f);
  await log(projectId, 'folder.create', `أنشأ مجلد «${f.name}»`, f.id);
  return f;
}
export async function updateFolder(id, patch) {
  const f = folder(id);
  if (!f) return;
  Object.assign(f, patch, { updatedAt: Date.now() });
  await db.put('folders', f);
}
export async function deleteFolder(id) {
  const f = folder(id);
  if (!f) return;
  // The folder goes, its notes stay in the project: nothing is lost with it.
  for (const n of state.notes.filter(n => n.folderId === id && !n.deletedAt)) {
    n.folderId = null; await db.put('notes', n);
  }
  for (const child of state.folders.filter(x => x.parentId === id && !x.deletedAt)) await deleteFolder(child.id);
  f.deletedAt = Date.now(); f.updatedAt = f.deletedAt;
  await db.put('folders', f);
  state.folders = state.folders.filter(x => x.id !== id);
  await log(f.projectId, 'folder.delete', `حذف مجلد «${f.name}»`, f.id);
}
export async function moveNote(noteId, folderId = null) {
  const n = note(noteId);
  if (!n) return;
  n.folderId = folderId || null; n.updatedAt = Date.now();
  await db.put('notes', n);
  await log(n.projectId, 'note.move', `نقل ملاحظة «${n.title}»`, n.id);
}
export function projectNotes(projectId, includeDeleted = false) {
  return state.notes
    .filter(n => n.projectId === projectId && (includeDeleted || !n.deletedAt))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt);
}
async function touchNote(n) {
  n.updatedAt = Date.now();
  await db.put('notes', n);
  const p = project(n.projectId);
  if (p) { p.updatedAt = n.updatedAt; await db.put('projects', p); }
}
export async function renameNote(id, title) {
  const n = note(id);
  if (!n) return;
  n.title = title;
  await touchNote(n);
}
export async function addParagraph(noteId, text = '', afterParaId = null) {
  const n = note(noteId);
  if (!n) return null;
  const par = newParagraph(text);
  const idx = afterParaId ? n.paragraphs.findIndex(p => p.id === afterParaId) : -1;
  if (idx >= 0) n.paragraphs.splice(idx + 1, 0, par);
  else n.paragraphs.push(par);
  await touchNote(n);
  await log(n.projectId, 'para.add', `أضاف فقرة في «${n.title}»`, n.id);
  return par;
}
export async function setParagraphLock(noteId, paraId, locked) {
  const apply = (n) => { const p = n && n.paragraphs.find(x => x.id === paraId); if (p) p.locked = !!locked; };
  const n = note(noteId);
  if (!n) return;
  apply(n);
  await db.put('notes', n);
  const live = note(noteId);
  if (live && live !== n) { apply(live); await db.put('notes', live); }
  await touchNote(note(noteId) || n);
  await log(n.projectId, 'para.lock', `${locked ? 'قفل' : 'فتح'} فقرة في «${n.title}»`, n.id, paraId);
}
export async function setParagraphFormat(noteId, paraId, format) {
  // A sync can replace the note object under us; always write the live one.
  const apply = (n) => { const p = n && n.paragraphs.find(x => x.id === paraId); if (p) p.format = format; };
  const n = note(noteId);
  if (!n) return;
  apply(n);
  await db.put('notes', n);
  const live = note(noteId);
  if (live && live !== n) { apply(live); await db.put('notes', live); }
  await touchNote(note(noteId) || n);
}
export async function setParagraphImage(noteId, paraId, path) {
  const n = note(noteId);
  if (!n) return;
  const p = n.paragraphs.find(x => x.id === paraId);
  if (!p) return;
  p.image = path || '';
  p.format = path ? 'image' : 'normal';
  p.updatedAt = Date.now();
  await db.put('notes', n);
  await touchNote(n);
}
export async function setParagraphAlign(noteId, paraId, align) {
  const apply = (n) => { const p = n && n.paragraphs.find(x => x.id === paraId); if (p) p.align = align; };
  const n = note(noteId);
  if (!n) return;
  apply(n);
  await db.put('notes', n);
  const live = note(noteId);
  if (live && live !== n) { apply(live); await db.put('notes', live); }
  await touchNote(note(noteId) || n);
}
export async function saveParagraph(noteId, paraId, text, opts = {}) {
  const n = note(noteId);
  if (!n) return { error: 'الملاحظة غير موجودة' };
  const par = n.paragraphs.find(p => p.id === paraId);
  if (!par) return { error: 'الفقرة غير موجودة' };
  const next = text.replace(/\u00a0/g, ' ');
  const nextHtml = typeof opts.html === 'string' ? opts.html : (par.html || '');
  if (next === par.text) {
    // Same words, new look: save the formatting without a new version.
    if (nextHtml !== (par.html || '')) {
      par.html = nextHtml;
      par.updatedAt = Date.now();
      await touchNote(n);
    }
    return { unchanged: true };
  }
  if (!can('editParagraph', { authorId: par.authorId }) && !opts.force) {
    return { error: 'هذه الفقرة كتبها ' + userName(par.authorId) + '. لا يمكن تعديل كلام غيرك.' };
  }
  par.versions.push({
    id: uid('v_'), at: Date.now(), userId: state.user.id,
    before: par.text, after: next, kind: opts.kind || 'edit'
  });
  par.text = next;
  par.html = nextHtml;
  par.updatedAt = Date.now();
  await touchNote(n);
  await log(n.projectId, 'para.edit', `عدّل فقرة في «${n.title}»`, n.id, paraId);
  return { paragraph: par };
}
export async function restoreVersion(noteId, paraId, versionId) {
  const n = note(noteId);
  const par = n && n.paragraphs.find(p => p.id === paraId);
  if (!par) return { error: 'الفقرة غير موجودة' };
  const v = par.versions.find(x => x.id === versionId);
  if (!v) return { error: 'الإصدار غير موجود' };
  const target = v.before;
  par.versions.push({
    id: uid('v_'), at: Date.now(), userId: state.user.id,
    before: par.text, after: target, kind: 'restore'
  });
  par.text = target;
  par.updatedAt = Date.now();
  await touchNote(n);
  await log(n.projectId, 'para.restore', `استعاد إصداراً في «${n.title}»`, n.id, paraId);
  return { paragraph: par };
}
export async function addComment(noteId, paraId, text, parentId = null) {
  const n = note(noteId);
  const par = n && n.paragraphs.find(p => p.id === paraId);
  if (!par) return { error: 'الفقرة غير موجودة' };
  const c = { id: uid('c_'), userId: state.user.id, text, at: Date.now(), parentId: parentId || null };
  par.comments.push(c);
  await touchNote(n);
  await log(n.projectId, parentId ? 'comment.reply' : 'comment.add',
    `${parentId ? 'ردّ على تعليق' : 'علّق على فقرة'} في «${n.title}»`, n.id, paraId);
  // @name in a comment reaches that person as a notification.
  const p = project(n.projectId);
  const members = ((p && p.memberIds) || []).map(user).filter(Boolean);
  let mentioned = false;
  for (const u of members) {
    if (u.id === state.user.id) continue;
    const first = (u.name || '').split(' ')[0];
    if (first && text.includes('@' + first)) {
      await log(n.projectId, 'mention', `ذكرك في تعليق على «${n.title}»`, n.id, paraId);
      mentioned = true;
    }
  }
  // A comment reaches the phone only when someone was named in it: a note with
  // many comments would otherwise ring the whole team on every line.
  if (mentioned && p) {
    phoneNote(n.projectId, 'mention', '#/note/' + n.id + '?para=' + paraId);
  }
  return { paragraph: par, comment: c };
}
export async function togglePin(id) {
  const n = note(id);
  if (!n) return;
  n.pinned = !n.pinned;
  await touchNote(n);
}
export async function trashNote(id, on = true) {
  const n = note(id);
  if (!n) return;
  n.deletedAt = on ? Date.now() : null;
  await touchNote(n);
  await log(n.projectId, on ? 'note.trash' : 'note.restore',
    `${on ? 'حذف' : 'استعاد'} ملاحظة «${n.title}»`, n.id);
}

// ---------- room ----------
// ---------- polls ----------
// A poll is a message whose type is 'poll': the question in its text, the
// numbered choices in its poll.options. Answers live in the votes store, one row
// per person, carrying the option they picked.
export function pollOptions(m) {
  return (m && m.poll && Array.isArray(m.poll.options)) ? m.poll.options : [];
}
export function pollVotes(messageId) {
  return (state.votes || []).filter(v => v.messageId === messageId);
}
export function myPollVote(messageId) {
  const me = state.user;
  return (state.votes || []).find(v => v.messageId === messageId && v.userId === (me && me.id)) || null;
}
export async function createPoll(projectId, question, options) {
  const clean = (options || []).map(o => String(o || '').trim()).filter(Boolean);
  if (!String(question || '').trim() || clean.length < 2) return { error: 'اكتب سؤال واختيارين على الأقل' };
  const m = await postMessage(projectId, { type: 'poll', text: String(question).trim(), poll: { options: clean } });
  return { message: m };
}
export async function votePoll(projectId, messageId, optionIndex) {
  const me = state.user;
  if (!me) return { error: 'لازم تدخل الأول' };
  const before = myPollVote(messageId);
  state.votes = (state.votes || []).filter(v => !(v.messageId === messageId && v.userId === me.id));
  state.votes.push({ messageId, userId: me.id, projectId, optionIndex, at: Date.now() });
  const res = await C.setPollVote(projectId, messageId, optionIndex);
  if (res && res.error) {
    // the server refused: put the previous answer back rather than show a vote
    // that nobody else will ever see
    state.votes = (state.votes || []).filter(v => !(v.messageId === messageId && v.userId === me.id));
    if (before) state.votes.push(before);
  }
  return res;
}

// One changeable vote per person per idea.
export function votesFor(messageId) {
  return (state.votes || []).filter(v => v.messageId === messageId);
}
export async function toggleVote(projectId, messageId, on) {
  const me = state.user && state.user.id;
  if (!me) return { error: 'سجّل الدخول الأول' };
  state.votes = (state.votes || []).filter(v => !(v.messageId === messageId && v.userId === me));
  if (on) state.votes.push({ messageId, userId: me, projectId, at: Date.now() });
  const res = await C.setVote(projectId, messageId, on);
  if (res && res.error) {
    state.votes = (state.votes || []).filter(v => !(v.messageId === messageId && v.userId === me));
    if (!on) state.votes.push({ messageId, userId: me, projectId, at: Date.now() });
  }
  return res;
}

export function roomMessages(projectId) {
  // Same-millisecond messages (a batch, or two people posting together) would
  // otherwise land in whatever order the server returned them.
  return state.messages.filter(m => m.projectId === projectId)
    .sort((a, b) => (a.at - b.at) || String(a.id).localeCompare(String(b.id)));
}
export function reactionsFor(messageId) {
  return (state.reactions || []).filter(r => r.messageId === messageId);
}
export async function toggleReaction(messageId, emoji) {
  const me = state.user;
  if (!me) return;
  const have = (state.reactions || []).find(r => r.messageId === messageId && r.userId === me.id && r.emoji === emoji);
  if (have) {
    state.reactions = state.reactions.filter(r => r !== have);
    await db.del('reactions', [messageId, me.id, emoji].join('|'));
    return;
  }
  const r = { id: [messageId, me.id, emoji].join('|'), messageId, userId: me.id, emoji };
  state.reactions.push(r);
  await db.put('reactions', r);
}
export async function postMessage(projectId, { type = 'idea', text = '', audioId = null, transcript = '', meetingId = null, replyTo = null, filePath = null, fileName = null, fileMime = null, poll = null }) {
  const m = {
    id: uid('m_'), projectId, type, text, audioId, transcript, meetingId, replyTo, filePath, fileName, fileMime, poll,
    userId: state.user.id, at: Date.now(), approved: false, approval: null
  };
  await db.put('messages', m);
  state.messages.push(m);
  if (type === 'voice' && audioId) await uploadVoice(m);
  const p = project(projectId);
  if (p) { p.updatedAt = m.at; await db.put('projects', p); }
  await log(projectId, 'room.message', `كتب ${type === 'voice' ? 'رسالة صوتية' : 'رسالة'} في الغرفة`, m.id);
  // let the rest of the project hear about it on their phones
  const me = state.user;
  const pj = project(projectId);
  if (me && pj) {
    const kind = type === 'voice' ? 'voice' : (type === 'file' || type === 'image') ? 'file' : 'message';
    phoneNote(projectId, kind, '#/project/' + projectId + '?tab=room');
  }
  return m;
}
// Editing your own message keeps the old text in the paragraph history of that
// message, so nothing is rewritten silently.
export async function editMessage(id, text) {
  const m = state.messages.find(x => x.id === id);
  if (!m) return { error: 'الرسالة مش موجودة' };
  if (!state.user || m.userId !== state.user.id) return { error: 'تقدر تعدل رسالتك انت بس' };
  const before = m.text || '';
  if (before === text) return { ok: true };
  m.text = text;
  m.editedAt = Date.now();
  await db.put('messages', m);
  const p = project(m.projectId);
  if (p) { p.updatedAt = m.editedAt; await db.put('projects', p); }
  await log(m.projectId, 'room.edit', 'عدّل رسالته', m.id);
  return { ok: true };
}

export async function approveIdea(projectId, messageId, approved = true) {
  const m = state.messages.find(x => x.id === messageId);
  if (!m) return { error: 'الرسالة غير موجودة' };
  if (approved) {
    for (const other of state.messages.filter(x => x.projectId === projectId)) {
      if (other.approved && other.id !== messageId) { other.approved = false; await db.put('messages', other); }
    }
  }
  m.approved = approved;
  m.approval = approved ? { byId: state.user.id, at: Date.now() } : null;
  await db.put('messages', m);
  await log(projectId, 'idea.approve', approved ? 'اعتمد الفكرة النهائية' : 'ألغى اعتماد الفكرة', m.id);
  return { message: m };
}
export function pinnedIdea(projectId) {
  return state.messages.filter(m => m.projectId === projectId && m.approved)
    .sort((a, b) => (b.approval?.at || 0) - (a.approval?.at || 0))[0] || null;
}
export async function ideaToNote(projectId, message, title) {
  const text = (message.text || message.transcript || '').trim();
  return createNote({ projectId, title: title || text.slice(0, 40), firstText: text });
}


// How much of this device's work is still waiting to reach the server. The
// strip on every screen reads this, so nobody has to wonder whether a write
// landed.
export async function pendingWrites() {
  try { return (await C.outbox()).length; } catch (e) { return 0; }
}
export async function pendingBreakdown() {
  try { return await C.outboxSummary(); } catch (e) { return []; }
}
export async function flushNow() {
  try { return await C.flushAll(); } catch (e) { return { pushed: 0, pending: 0 }; }
}

// ---------- meetings ----------
export function meeting(id) { return state.meetings.find(m => m.id === id); }
export function noteMeetings(noteId) {
  return state.meetings.filter(m => m.noteId === noteId).sort((a, b) => a.at - b.at);
}
export function projectMeetings(projectId) {
  return state.meetings.filter(m => m.projectId === projectId).sort((a, b) => a.at - b.at);
}
export function nextMeeting(projectId) {
  return projectMeetings(projectId).find(m => m.status === 'scheduled' || m.status === 'live') || null;
}
export async function createMeeting(projectId, { title, agenda, at, attendeeIds = [], reminderMinutes = 15, noteId = null }) {
  const m = {
    id: uid('mt_'), projectId, title: title || 'اجتماع', agenda: agenda || '', at,
    attendeeIds: attendeeIds.length ? attendeeIds : (project(projectId).memberIds || []),
    reminderMinutes, status: 'scheduled', createdBy: state.user.id,
    createdAt: Date.now(), startedAt: null, endedAt: null, summary: null,
    // A meeting can belong to a note, so the note keeps its own record of what
    // was decided about it.
    noteId: noteId || null
  };
  await db.put('meetings', m);
  state.meetings.push(m);
  await log(projectId, 'meeting.create', `جدول اجتماع «${m.title}»`, m.id);
  if (project(projectId)) phoneNote(projectId, 'meeting', '#/meeting/' + m.id);
  return m;
}
export async function updateMeeting(id, patch) {
  const m = meeting(id);
  if (!m) return;
  Object.assign(m, patch);
  await db.put('meetings', m);
}
export async function startMeeting(id) {
  await updateMeeting(id, { status: 'live', startedAt: Date.now() });
  await log(meeting(id).projectId, 'meeting.start', 'بدأ الاجتماع', id);
}
export async function endMeeting(id) {
  await updateMeeting(id, { status: 'done', endedAt: Date.now() });
  await log(meeting(id).projectId, 'meeting.end', 'أنهى الاجتماع', id);
}
export function meetingMessages(id) {
  return state.messages.filter(m => m.meetingId === id).sort((a, b) => a.at - b.at);
}
// Whose turn it is: the attendee who has spoken least recently.
export function meetingTurn(m) {
  const speakers = meetingMessages(m.id).map(x => x.userId).filter(Boolean);
  const attendees = (m.attendeeIds || []).filter(id => {
    const u = user(id);
    return u && !u.disabled;
  });
  if (!attendees.length) return null;
  const last = speakers[speakers.length - 1];
  const idx = attendees.indexOf(last);
  return user(attendees[(idx + 1) % attendees.length]);
}
export async function saveSummary(id, summary) {
  await updateMeeting(id, { summary });
  await log(meeting(id).projectId, 'meeting.summary', 'حفظ ملخص الاجتماع', id);
}
export function summaryMarkdown(m) {
  const s = m.summary || {};
  const lines = [`# ${m.title}`, '', `الاجتماع: ${fmtFull(m.at)}`, ''];
  if (s.text) lines.push(s.text, '');
  if (s.decisions && s.decisions.length) {
    lines.push('## القرارات');
    for (const d of s.decisions) lines.push(`- [${d.done ? 'x' : ' '}] ${d.text}`);
    lines.push('');
  }
  if (s.tasks && s.tasks.length) {
    lines.push('## المهام');
    for (const t of s.tasks) lines.push(`- ${t.text} — ${userName(t.ownerId)}${t.days ? ` · ${t.days} يوم` : ''}`);
    lines.push('');
  }
  return lines.join('\n');
}


// Send a recording to Storage and remember where it landed on the message.
// If there is no connection the blob stays local and the next sync retries it.
export async function uploadVoice(m) {
  if (!C.signedIn()) return false;
  const rec = m.audioId ? await db.get('blobs', m.audioId) : null;
  if (!rec || !rec.blob) return false;
  const kind = String(rec.blob.type || '');
  const ext = kind.includes('mp4') ? 'm4a' : kind.includes('ogg') ? 'ogg' : 'webm';
  const path = `${m.projectId}/${m.id}.${ext}`;
  try {
    await C.uploadAudio(path, rec.blob);
    m.audioPath = path;
    await db.put('messages', m);
    return true;
  } catch (e) {
    return false;
  }
}

// Called after a sync: any voice note that never reached Storage goes now.
export async function retryAudioUploads() {
  if (!C.signedIn()) return 0;
  let n = 0;
  for (const m of state.messages) {
    if (m.type === 'voice' && !m.audioPath && m.audioId) {
      if (await uploadVoice(m)) n++;
    }
  }
  return n;
}

// Play from this device when the recording is here, otherwise from a link.
export async function messageAudioURL(m) {
  if (!m) return '';
  if (m.audioId) {
    const local = await audioURL(m.audioId);
    if (local) return local;
  }
  if (m.audioPath) {
    try { return await C.audioLink(m.audioPath); } catch (e) { return ''; }
  }
  return '';
}


// The server is the truth for what exists. Anything this device still holds
// that the server did not return is stale (a deleted project, a note removed
// elsewhere); drop it, unless it is still waiting in the outbox to be uploaded.
export async function pruneToServer(rows, queued) {
  if (!rows) return 0;
  const ids = (list) => new Set((list || []).map(x => x.id));
  const keepP = ids(rows.projects), keepN = ids(rows.notes), keepM = ids(rows.messages), keepT = ids(rows.meetings);
  const keepU = ids(rows.users);
  const isQueued = (id) => queued && queued.has(id);
  let removed = 0;
  // People too: an account deleted on the server must disappear from this
  // device's member and user lists, not linger in the pickers forever.
  const meId = state.user && state.user.id;
  for (const u of [...state.users]) {
    if (u.id === meId) continue;
    if (!keepU.has(u.id) && !isQueued(u.id)) { await db.del('users', u.id); removed++; }
  }
  for (const pj of [...state.projects]) {
    if (!keepP.has(pj.id) && !isQueued(pj.id)) { await db.del('projects', pj.id); removed++; }
  }
  for (const n of [...state.notes]) {
    if (!keepN.has(n.id) && !isQueued(n.id)) { await db.del('notes', n.id); removed++; }
  }
  for (const m of [...state.messages]) {
    if (!keepM.has(m.id) && !isQueued(m.id)) { await db.del('messages', m.id); removed++; }
  }
  for (const mt of [...state.meetings]) {
    if (!keepT.has(mt.id) && !isQueued(mt.id)) { await db.del('meetings', mt.id); removed++; }
  }
  if (removed) await load();
  return removed;
}

// Everything this device holds, thrown away and pulled again from the server.
export async function resetLocalData() {
  for (const s of ['projects', 'notes', 'messages', 'meetings', 'activity']) await db.clear(s);
  await load();
  return true;
}

// ---------- audio ----------
export async function saveAudio(blob) {
  const id = uid('a_');
  await db.put('blobs', { id, blob, at: Date.now() });
  return id;
}
export async function audioURL(id) {
  if (!id) return '';
  const row = await db.get('blobs', id);
  if (!row) return '';
  if (row.url) return row.url;
  row.url = URL.createObjectURL(row.blob);
  return row.url;
}

// ---------- activity / notifications ----------
export async function log(projectId, type, text, targetId = null, paraId = null) {
  const a = {
    id: uid('a_'), projectId, type, text, targetId, paraId,
    userId: state.user ? state.user.id : null, at: Date.now()
  };
  await db.put('activity', a);
  state.activity.unshift(a);
  return a;
}
export function projectActivity(projectId, limit = 40) {
  return state.activity.filter(a => a.projectId === projectId).slice(0, limit);
}
// What is new to ME, and only that. A notification is not "someone wrote
// something": it is work that landed while I was not in it. Anything I wrote
// myself, anything in a project I opened after it happened, and anything from a
// meeting I was in, is not news to me. Everything in one project in one stretch
// is a single line, not one line per message.
const KINDS = {
  'room.message': 'نقاش في الغرفة',
  'note.create': 'ملاحظة جديدة',
  'note.update': 'تعديل في ملاحظة',
  'comment.add': 'تعليق',
  'comment.reply': 'رد على تعليق',
  'mention': 'إشارة ليك',
  'task.create': 'مهمة جديدة',
  'task.update': 'تحديث مهمة',
  'file.upload': 'ملف جديد',
  'file.delete': 'حذف ملف',
  'meeting.create': 'اجتماع مجدول',
  'meeting.summary': 'ملخص اجتماع',
  'meeting.start': 'اجتماع بدأ',
  'meeting.end': 'اجتماع انتهى'
};
const KIND_ORDER = ['mention', 'comment.add', 'comment.reply', 'note.create', 'note.update', 'file.upload', 'task.create', 'task.update', 'room.message', 'meeting.create', 'meeting.summary', 'meeting.start', 'meeting.end'];

export function notifications() {
  const me = state.user;
  if (!me) return [];
  const mine = new Set(myProjects().map(p => p.id));
  const seenAll = state.settings.lastSeenNotifications || 0;
  const seenIn = state.settings.seenProjects || {};
  const attending = new Set((state.meetings || [])
    .filter(m => (m.attendeeIds || []).includes(me.id))
    .map(m => m.id));
  const rows = state.activity.filter(a => {
    if (a.projectId !== null && !mine.has(a.projectId)) return false;
    if (a.userId === me.id) return false;
    if (a.at <= Math.max(seenAll, seenIn[a.projectId] || 0)) return false;
    // A meeting I was in is not news to me, whatever was written in it.
    if (a.targetId && attending.has(a.targetId)) return false;
    return true;
  });
  const byProject = new Map();
  for (const a of rows) {
    const key = a.projectId || 'none';
    if (!byProject.has(key)) byProject.set(key, []);
    byProject.get(key).push(a);
  }
  const out = [];
  for (const [key, list] of byProject) {
    const kinds = [];
    for (const k of KIND_ORDER) if (list.some(a => a.type === k)) kinds.push(KINDS[k]);
    const last = list.slice().sort((x, y) => y.at - x.at)[0];
    const types = new Set(list.map(a => a.type));
    let go = '#/project/' + key + '?tab=activity';
    if (types.has('room.message')) go = '#/project/' + key + '?tab=room';
    else if ([...types].some(t => t.startsWith('meeting'))) go = '#/project/' + key + '?tab=meetings';
    else if (types.has('file.upload') || types.has('file.delete')) go = '#/project/' + key + '?tab=files';
    else if (types.has('note.create') || types.has('note.update')) go = '#/project/' + key + '?tab=notes';
    const head = kinds.slice(0, 2).join(' و');
    const more = kinds.length > 2 ? ' وكمان ' + kinds.slice(2).join(' و') : '';
    out.push({
      id: key + ':' + last.at, projectId: key === 'none' ? null : key, userId: last.userId,
      type: last.type, at: last.at, unread: true, count: list.length,
      text: head + more, go
    });
  }
  return out.sort((a, b) => b.at - a.at);
}
export function unreadCount() { return notifications().filter(n => n.unread).length; }
export async function markNotificationsSeen() { await setSetting('lastSeenNotifications', Date.now()); }
// Opening a project is being present in it: what happened before that moment is
// not news any more, and what comes after it is.
// The app can look perfectly signed in and still be unable to reach the server:
// the local account and the cloud session are two different things. This is how
// the screen asks whether the cloud half is alive.
export function sessionUserId() { try { return C.sessionUserId(); } catch (e) { return null; } }
export function cloudSignedIn() { try { return C.signedIn(); } catch (e) { return false; } }
export async function cloudRefresh() { try { return !!(await C.refresh()); } catch (e) { return false; } }

export async function markProjectSeen(projectId) {
  if (!projectId) return;
  const map = { ...(state.settings.seenProjects || {}) };
  const now = Date.now();
  if ((map[projectId] || 0) > now - 30000) return;
  map[projectId] = now;
  await setSetting('seenProjects', map);
}

export function changesSinceVisit() {
  const since = state.settings.lastVisit || 0;
  const mine = new Set(myProjects().map(p => p.id));
  const rows = state.activity.filter(a => a.at > since && a.projectId && mine.has(a.projectId) && a.userId !== state.user?.id);
  const groups = {};
  for (const a of rows) (groups[a.projectId] = groups[a.projectId] || []).push(a);
  return { since, groups };
}
export async function markVisit() { await setSetting('lastVisit', Date.now()); }

// ---------- search ----------
export function normalizeAr(s = '') {
  return String(s)
    .replace(/[\u0617-\u061A\u064B-\u0652\u0670\u0640\u200C-\u200F\uFEFF]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/ک/g, 'ك').replace(/ی/g, 'ي')
    // Arabic-Indic and Persian digits count as the same digits as Latin ones, so
    // «٢٠٢٦» is found by «2026» and the other way round.
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .toLowerCase();
}

// Every Arabic letter has shapes people type without meaning any difference:
// hamza forms of alef, alef maqsura and yaa, taa marbuta and haa, the two kaafs,
// Arabic-Indic digits. This turns a search word into a pattern that matches all
// of them, so a highlight lands on the word as it was actually written.
const AR_CLASS = {
  'ا': 'اأإآٱ', 'أ': 'اأإآٱ', 'إ': 'اأإآٱ', 'آ': 'اأإآٱ', 'ٱ': 'اأإآٱ',
  'ي': 'يىیئ', 'ى': 'يىیئ', 'ی': 'يىیئ', 'ئ': 'يىیئ',
  'ه': 'هة', 'ة': 'هة',
  'و': 'وؤ', 'ؤ': 'وؤ',
  'ك': 'كک', 'ک': 'كک'
};
export function arPattern(q = '') {
  const clean = normalizeAr(q);
  let out = '';
  for (const ch of clean) {
    if (AR_CLASS[ch]) out += '[' + AR_CLASS[ch] + ']';
    else if (/[0-9]/.test(ch)) out += '[' + ch + String.fromCharCode(0x0660 + +ch) + String.fromCharCode(0x06F0 + +ch) + ']';
    else out += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return out;
}
export function searchAll(q, { ignoreDiacritics = true } = {}) {
  const raw = q.trim();
  if (!raw) return [];
  const n = (s) => ignoreDiacritics ? normalizeAr(s || '') : (s || '').toLowerCase();
  const needle = n(raw);
  const out = [];
  const mine = new Set(myProjects().map(p => p.id));
  for (const p of state.projects.filter(p => mine.has(p.id))) {
    if (n(p.name).includes(needle) || n(p.desc).includes(needle)) {
      out.push({ kind: 'project', id: p.id, projectId: p.id, title: p.name, sub: p.desc || 'مشروع' });
    }
  }
  for (const nt of state.notes.filter(x => !x.deletedAt && mine.has(x.projectId))) {
    if (n(nt.title).includes(needle)) {
      out.push({ kind: 'note', id: nt.id, projectId: nt.projectId, title: nt.title, sub: 'ملاحظة' });
    }
    for (const par of nt.paragraphs) {
      const idx = n(par.text).indexOf(needle);
      if (idx >= 0) {
        const from = Math.max(0, idx - 30);
        out.push({
          kind: 'paragraph', id: nt.id, paraId: par.id, projectId: nt.projectId,
          title: nt.title, sub: par.text.slice(from, from + 90).trim(), excerpt: true
        });
        break;
      }
    }
  }
  for (const m of state.messages.filter(m => mine.has(m.projectId))) {
    if (n(m.text || m.transcript).includes(needle)) {
      out.push({ kind: 'room', id: m.id, projectId: m.projectId, title: 'غرفة ' + (project(m.projectId) || {}).name, sub: (m.text || m.transcript || '').slice(0, 80) });
    }
  }
  for (const u of state.users) {
    if (n(u.name).includes(needle) || n(u.username).includes(needle)) {
      out.push({ kind: 'user', id: u.id, title: u.name, sub: '@' + u.username });
    }
  }
  return out.slice(0, 60);
}

// ---------- export ----------
export function noteMarkdown(n, { includeComments = false, includeHistory = false } = {}) {
  const p = project(n.projectId);
  const lines = [`# ${n.title}`, '', `المشروع: ${p ? p.name : ''}`, `آخر تعديل: ${fmtFull(n.updatedAt)}`, ''];
  for (const par of n.paragraphs) {
    lines.push(par.text, '');
    if (includeComments && par.comments.length) {
      for (const c of par.comments) lines.push(`> ${userName(c.userId)}: ${c.text}`);
      lines.push('');
    }
    if (includeHistory && par.versions.length) {
      lines.push(`<details><summary>سجل الفقرة (${par.versions.length})</summary>`, '');
      for (const v of par.versions) lines.push(`- ${fmtFull(v.at)} · ${userName(v.userId)}: ${v.before || '—'} ← ${v.after}`);
      lines.push('', '</details>', '');
    }
  }
  return lines.join('\n');
}
export { genPassword };
