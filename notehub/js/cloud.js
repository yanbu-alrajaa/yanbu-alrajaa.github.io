// Supabase connection for NoteHub.
//
// The app keeps working from the local store (IndexedDB) and this module syncs
// it to Postgres. Nothing here is wired into the UI yet: it is the layer the
// next step plugs in.
//
// Model:
//   - sign in with username + password (username is mapped to an internal
//     address, because accounts are created by the owner, never by sign-up)
//   - pull every row this user may see into the local store on start and on
//     reconnect
//   - every local write goes through an outbox; when the connection is there it
//     is pushed, when it is not it stays queued and retries (no conflict screen,
//     both versions survive in paragraph history because every edit is a row)
//   - a light poll keeps two devices in step; realtime can replace it later
import { db } from './db.js';

// Tables whose primary key is not a single "id" column need their own conflict
// target, or PostgREST rejects the upsert.
const CONFLICT = { project_members: 'project_id,user_id' };

export const CLOUD = {
  url: 'https://svmethjuojmhgxvkntez.supabase.co',
  key: 'sb_publishable_IhW7zkznbvv-v8G2f7htDg_MDqfbZlw',
  domain: 'notehub.users' // username -> <username>@notehub.users
};

const SESSION = 'nh.cloud.session';
const OUTBOX = 'outbox';

export function session() {
  try { return JSON.parse(localStorage.getItem(SESSION) || 'null'); } catch (e) { return null; }
}
export function signedIn() { return !!session(); }
function saveSession(s) {
  if (s) localStorage.setItem(SESSION, JSON.stringify(s));
  else localStorage.removeItem(SESSION);
}

async function call(path, { method = 'GET', body, token, prefer, retry = true } = {}) {
  const s = session();
  const auth = token || (s && s.access_token) || CLOUD.key;
  const headers = {
    apikey: CLOUD.key,
    Authorization: 'Bearer ' + auth,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(CLOUD.url + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error_description || data.error)) || res.statusText;
    const err = new Error(msg || 'cloud error');
    err.status = res.status;
    err.body = data;
    // An expired access token is normal once an hour: renew and repeat the call
    // once, so a signed-in person never sees a silent dead app.
    if (res.status === 401 && retry && !token) {
      const s2 = await refresh();
      if (s2 && s2.access_token) {
        return call(path, { method, body, token: s2.access_token, prefer, retry: false });
      }
    }
    throw err;
  }
  return data;
}

// ---------- auth ----------
export async function signIn(username, password) {
  const email = username.includes('@') ? username : `${username.toLowerCase()}@${CLOUD.domain}`;
  const data = await call('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password }
  });
  saveSession(data);
  return data;
}

// A single renewal at a time: the poll, the presence beat and a write can all
// hit an expired token together, and Supabase rotates the refresh token, so a
// second concurrent renewal would spend an already-used token and fail.
let refreshInFlight = null;
let authLostCb = null;

export function onAuthLost(cb) { authLostCb = cb; }
function authLost(reason) { try { if (authLostCb) authLostCb(reason); } catch (e) {} }

// Renew before the token actually expires, so most calls never see a 401.
function expiringSoon() {
  const s = session();
  if (!s || !s.access_token) return true;
  try {
    const part = s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(part));
    return !payload.exp || (payload.exp * 1000 - Date.now()) < 120000;
  } catch (e) { return false; }
}

export async function ensureSession() {
  const s = session();
  if (!s) return null;
  if (!expiringSoon()) return s;
  return (await refresh()) || session();
}

export async function refresh() {
  const s = session();
  if (!s || !s.refresh_token) return null;
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const data = await call('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: { refresh_token: s.refresh_token },
        retry: false
      });
      saveSession(data);
      return data;
    } catch (e) {
      // Only a real "this refresh token is no good" answer ends the session, and
      // only after a second try: Supabase rotates the token on every refresh, so
      // two refreshes racing (a reload during a refresh, a second tab) make the
      // loser look exactly like an expired login.
      const dead = e.status === 400 || e.status === 401;
      if (dead) {
        await new Promise(r => setTimeout(r, 800));
        try {
          const again = await call('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST', body: { refresh_token: s.refresh_token }, retry: false
          });
          saveSession(again);
          return again;
        } catch (e2) { /* really dead */ }
        saveSession(null); authLost('expired');
      }
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function signOut() {
  try { await call('/auth/v1/logout', { method: 'POST' }); } catch (e) { /* offline */ }
  saveSession(null);
}

export function userId() {
  const s = session();
  return s && s.user ? s.user.id : null;
}

// ---------- voice notes in Storage ----------
// The recording lives on the device that made it; this puts a copy in the
// private "voice" bucket so everyone else in the project can play it.
const BUCKET = 'voice';

export async function uploadAudio(path, blob) {
  const s = session();
  if (!s) throw new Error('offline');
  // Store a clean content type: Safari rejects "audio/mp4;codecs=..." on playback.
  const raw = String(blob.type || '');
  const type = raw.indexOf('audio/mp4') === 0 ? 'audio/mp4'
    : raw.indexOf('audio/webm') === 0 ? 'audio/webm'
    : raw.indexOf('audio/ogg') === 0 ? 'audio/ogg'
    : (raw || 'audio/mp4');
  const res = await fetch(`${CLOUD.url}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': type,
      'x-upsert': 'true'
    },
    body: blob
  });
  if (!res.ok) throw new Error('upload ' + res.status);
  return path;
}

// A short-lived link the browser can play directly.
export async function audioLink(path) {
  const s = session();
  if (!s || !path) return '';
  const res = await fetch(`${CLOUD.url}/storage/v1/object/sign/${BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ expiresIn: 3600 })
  });
  if (!res.ok) return '';
  const data = await res.json();
  if (!data || !data.signedURL) return '';
  return CLOUD.url + '/storage/v1' + data.signedURL;
}

// Reactions are small and only meaningful live, so they go straight to the
// server instead of through the offline outbox.
export async function addReaction(messageId, emoji) {
  const s = session();
  if (!s || !s.user) return;
  await fetch(`${CLOUD.url}/rest/v1/message_reactions?on_conflict=message_id,user_id,emoji`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key, Authorization: 'Bearer ' + s.access_token,
      'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates'
    },
    body: JSON.stringify([{ message_id: messageId, user_id: s.user.id, emoji }])
  }).catch(() => {});
}

export async function removeReaction(messageId, emoji) {
  const s = session();
  if (!s || !s.user) return;
  await fetch(`${CLOUD.url}/rest/v1/message_reactions?message_id=eq.${messageId}&user_id=eq.${s.user.id}&emoji=eq.${encodeURIComponent(emoji)}`, {
    method: 'DELETE',
    headers: { apikey: CLOUD.key, Authorization: 'Bearer ' + s.access_token }
  }).catch(() => {});
}

// ---------- project files ----------
const FILES_BUCKET = 'files';
const fileCache = new Map();

export async function uploadFile(projectId, file, name) {
  const s = session();
  if (!s) throw new Error('offline');
  // The storage path stays ASCII: a name in Arabic is kept in the database row,
  // but an encoded path is rejected by the storage API.
  const raw = String(name || file.name || 'file');
  const ext = (raw.match(/\.([A-Za-z0-9]{1,6})$/) || [, ''])[1].toLowerCase();
  const path = `${projectId}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}${ext ? '.' + ext : ''}`;
  const res = await fetch(`${CLOUD.url}/storage/v1/object/${FILES_BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: file
  });
  if (!res.ok) throw new Error('upload ' + res.status);
  fileCache.delete(path);
  return path;
}

export async function fileLink(path, expires = 300) {
  if (!path) return '';
  const hit = fileCache.get(path);
  if (hit && hit.until > Date.now()) return hit.url;
  const s = session();
  if (!s) return '';
  const res = await fetch(`${CLOUD.url}/storage/v1/object/sign/${FILES_BUCKET}/${path}`, {
    method: 'POST',
    headers: { apikey: CLOUD.key, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: expires })
  });
  if (!res.ok) return '';
  const data = await res.json();
  if (!data || !data.signedURL) return '';
  const url = CLOUD.url + '/storage/v1' + data.signedURL;
  // Sign again well before it expires, so a list opened later still works.
  fileCache.set(path, { url, until: Date.now() + Math.max(60, expires - 60) * 1000 });
  return url;
}

// ---------- project cover photos ----------
// The picture lives in the private "covers" bucket, one folder per project, so
// only that project's members can read it.
const COVERS = 'covers';
const coverCache = new Map();   // path -> { url, until }

export async function uploadCover(projectId, blob) {
  const s = session();
  if (!s) throw new Error('offline');
  const raw = String(blob.type || 'image/jpeg');
  const type = raw.indexOf('image/png') === 0 ? 'image/png'
    : raw.indexOf('image/webp') === 0 ? 'image/webp' : 'image/jpeg';
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${projectId}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const res = await fetch(`${CLOUD.url}/storage/v1/object/${COVERS}/${path}`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': type,
      'x-upsert': 'true'
    },
    body: blob
  });
  if (!res.ok) throw new Error('upload ' + res.status);
  coverCache.delete(path);
  return path;
}

export async function coverLink(path) {
  if (!path) return '';
  const hit = coverCache.get(path);
  if (hit && hit.until > Date.now()) return hit.url;
  const s = session();
  if (!s) return '';
  const res = await fetch(`${CLOUD.url}/storage/v1/object/sign/${COVERS}/${path}`, {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ expiresIn: 60 * 60 * 6 })
  });
  if (!res.ok) return '';
  const data = await res.json();
  if (!data || !data.signedURL) return '';
  const url = CLOUD.url + '/storage/v1' + data.signedURL;
  coverCache.set(path, { url, until: Date.now() + 5 * 60 * 60 * 1000 });
  return url;
}

// Signs every cover this device does not have a live link for yet. Returns true
// when something new came back, so the caller can repaint once.
const coverPending = new Set();
export async function ensureCoverLinks(projects) {
  let changed = false;
  const list = (projects || []).filter(p => p.photo);
  await Promise.all(list.map(async (p) => {
    const hit = coverCache.get(p.photo);
    if (hit && hit.until > Date.now()) return;
    if (coverPending.has(p.photo)) return;
    coverPending.add(p.photo);
    try {
      const url = await coverLink(p.photo).catch(() => '');
      if (url) changed = true;
    } finally { coverPending.delete(p.photo); }
  }));
  return changed;
}

export function coverUrlNow(path) {
  const hit = path && coverCache.get(path);
  return hit && hit.until > Date.now() ? hit.url : '';
}

// ---------- avatars ----------
// Everyone has a picture: a chosen symbol, or their initials on a colour when
// they have not picked one. The choice is a column on the profile, so it reaches
// every device and every member list.
// Drawn symbols, not emoji: they look the same on every phone and every browser.
export const AVATARS = ['person', 'woman', 'man', 'star', 'leaf', 'rocket', 'book', 'moon', 'target', 'heart', 'sun', 'flag'];

export async function setAvatar(userId, symbol) {
  const s = session();
  if (!s) return { error: 'سجّل الدخول الأول' };
  try {
    await call(`/rest/v1/profiles?id=eq.${userId}`, {
      method: 'PATCH', body: { avatar: symbol || null }, prefer: 'return=minimal'
    });
    return { ok: true };
  } catch (e) {
    return { error: 'الصورة مش راحت، جرّب تاني' };
  }
}

// ---------- votes ----------
// One vote per person per idea, changeable: pressing again removes it.
export async function setVote(projectId, messageId, on) {
  const s = session();
  if (!s) return { error: 'سجّل الدخول الأول عشان تصوّت' };
  try {
    if (on) {
      await call('/rest/v1/votes?on_conflict=message_id,user_id', {
        method: 'POST',
        body: { message_id: messageId, user_id: s.user.id, project_id: projectId },
        prefer: 'resolution=merge-duplicates,return=minimal'
      });
    } else {
      await call(`/rest/v1/votes?message_id=eq.${messageId}&user_id=eq.${s.user.id}`, { method: 'DELETE' });
    }
    return { ok: true };
  } catch (e) {
    return { error: 'التصويت مش راح، جرّب تاني' };
  }
}

// A poll answer: one row per person per poll, carrying the option they picked.
// Voting again on another option rewrites that row, which is why votes needed an
// UPDATE policy.
export async function setPollVote(projectId, messageId, optionIndex) {
  const s = session();
  if (!s) return { error: 'سجّل الدخول الأول عشان تصوّت' };
  try {
    await call('/rest/v1/votes?on_conflict=message_id,user_id', {
      method: 'POST',
      body: { message_id: messageId, user_id: s.user.id, project_id: projectId, option_index: optionIndex },
      prefer: 'resolution=merge-duplicates,return=minimal'
    });
    return { ok: true };
  } catch (e) {
    return { error: 'التصويت مش راح، جرّب تاني' };
  }
}

// ---------- presence ----------
// A beat while the app is open. Presence in the room is derived from this and
// nothing else, so a green dot always means the app was open seconds ago.
// A stable id for this browser, so the device list does not grow a row a day.
function deviceId() {
  let id = localStorage.getItem('nh.device');
  if (!id) { id = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('nh.device', id); }
  return id;
}
function deviceLabel() {
  const ua = navigator.userAgent;
  const os = /iPhone|iPad/.test(ua) ? 'iPhone / iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'جهاز';
  const br = /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : '';
  return br ? `${os} · ${br}` : os;
}

export async function listDevices() {
  const s = session();
  if (!s || !s.user) return [];
  try {
    const rows = await call(`/rest/v1/devices?select=id,label,last_seen&user_id=eq.${s.user.id}&order=last_seen.desc`);
    return (rows || []).map(r => ({ id: r.id, label: r.label || 'جهاز', lastSeen: Date.parse(r.last_seen), current: r.id === deviceId() }));
  } catch (e) { return []; }
}

export async function forgetDevice(id) {
  try { await call(`/rest/v1/devices?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', prefer: 'return=minimal' }); return { ok: true }; }
  catch (e) { return { error: 'مش عارف أشيله' }; }
}

export async function beat() {
  const s = session();
  if (!s || !navigator.onLine) return false;
  if (!(await ensureSession())) return false;
  try {
    await call(`/rest/v1/profiles?id=eq.${s.user.id}`, {
      method: 'PATCH',
      body: { last_seen: new Date().toISOString() },
      prefer: 'return=minimal'
    });
    // This device is one of the ones he is signed in on.
    await call('/rest/v1/devices', {
      method: 'POST',
      body: [{ id: deviceId(), user_id: s.user.id, label: deviceLabel(), last_seen: new Date().toISOString() }],
      prefer: 'resolution=merge-duplicates,return=minimal'
    }).catch((e) => { console.warn('device beat failed', e && e.message); });
    return true;
  } catch (e) { return false; }
}

// Just the presence column, for the room's strip: cheap and frequent.
export async function presenceOf(ids) {
  if (!ids || !ids.length) return [];
  const q = ids.map(i => `id.eq.${i}`).join(',');
  try { return await call(`/rest/v1/profiles?select=id,last_seen&or=(${q})`); } catch (e) { return []; }
}

// ---------- phone notifications ----------
export async function savePush(sub) {
  const s = session();
  if (!s) return;
  await call('/rest/v1/push_subscriptions?on_conflict=endpoint', {
    method: 'POST',
    body: { user_id: s.user.id, endpoint: sub.endpoint, keys: sub.keys },
    prefer: 'resolution=merge-duplicates,return=minimal'
  });
}

export async function removePush(endpoint) {
  await call(`/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: 'DELETE' });
}

// Ask the sender to notify the other members of a project. Fire and forget:
// a failed notification must never block posting a message.
export async function notifyProject(projectId, title, body, url) {
  const s = session();
  if (!s) return;
  try {
    await fetch(CLOUD.url + '/functions/v1/notify', {
      method: 'POST',
      headers: { apikey: CLOUD.key, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ project_id: projectId, title, body, url })
    });
  } catch (e) { /* silent */ }
}

// ---------- accounts (owner only, handled on the server) ----------
// Account creation needs the service-role key, which only the edge function
// holds. This just forwards the signed-in owner's request with their token.
export async function adminUsers(payload) {
  const s = session();
  if (!s) throw new Error('لست مسجلاً على الخادم');
  const res = await fetch(CLOUD.url + '/functions/v1/admin-users', {
    method: 'POST',
    headers: {
      apikey: CLOUD.key,
      Authorization: 'Bearer ' + s.access_token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = { error: text }; }
  if (!res.ok) {
    const err = new Error((data && data.error) || 'تعذّر إنشاء الحساب');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------- reading ----------
const TABLES = ['profiles', 'projects', 'project_members', 'folders', 'notes', 'paragraphs', 'tasks',
  'paragraph_versions', 'comments', 'meetings', 'messages', 'activity', 'votes', 'daily_reports', 'project_files', 'message_reactions'];

export async function pull() {
  // Never pull without a session: an anonymous request returns empty rows,
  // and empty rows would reconcile away the copy on this device.
  if (!signedIn()) return null;
  if (!(await ensureSession())) return null;
  const out = {};
  // One round trip per table, all at once: one after another took long enough
  // on a phone network that the app sat on the loading line.
  await Promise.all(TABLES.map(async (t) => {
    out[t] = await call(`/rest/v1/${t}?select=*`);
  }));
  return out;
}

// ---------- writing ----------
// Rows are queued with the table they belong to; ids are uuids generated on the
// device, so a queued row keeps its identity when it finally reaches the server.
async function readOutbox() {
  const rec = await db.get(OUTBOX, 'outbox');
  return (rec && rec.items) || [];
}
async function writeOutbox(items) {
  await db.put(OUTBOX, { id: 'outbox', items });
}

// One writer at a time: a note write queues several rows, and two interleaved
// read-modify-write cycles would silently drop one of them.
let chain = Promise.resolve();
function serial(fn) {
  const next = chain.then(fn, fn);
  chain = next.catch(() => {});
  return next;
}

// After a local write, push soon instead of waiting for the next 20s poll, so
// a message or a paragraph shows up for the other person in seconds.
let flushTimer = null;
function scheduleFlush() {
  if (!signedIn() || !navigator.onLine) return;
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushAll().catch(() => {});
  }, 1200);
}

function enqueueMany(items) {
  items = (items || []).filter(pushable);
  if (!items.length) return Promise.resolve();
  const p = serial(async () => {
    const cur = await readOutbox();
    for (const item of items) {
      const i = cur.findIndex(x => x.id === item.id);
      if (i >= 0) cur[i] = { ...cur[i], ...item };
      else cur.push(item);
    }
    await writeOutbox(cur);
  });
  p.then(scheduleFlush, () => {});
  return p;
}

// An activity row written by another member can never be pushed from this
// account: the server only accepts a row whose user_id is the caller. Those rows
// arrive with the pull, and queueing them put a permanent "13 changes" on the
// screen that no tap could ever clear. They are derived history, not the
// person's work, so they are not queued at all.
function pushable(item) {
  const s = session();
  const me = s && s.user ? s.user.id : null;
  if (!item || item.table !== 'activity' || !item.row || !me) return true;
  return !item.row.user_id || item.row.user_id === me;
}

function enqueue(item) {
  if (!pushable(item)) return Promise.resolve();
  const p = serial(async () => {
    const items = await readOutbox();
    const same = items.findIndex(x => x.id === item.id);
    if (same >= 0) items[same] = { ...items[same], ...item };
    else items.push(item);
    await writeOutbox(items);
  });
  p.then(scheduleFlush, () => {});
  return p;
}

export async function queue(table, row) {
  return enqueue({ id: table + ':' + row.id, table, row, at: Date.now() });
}

export async function queueDelete(table, id) {
  return enqueue({ id: table + ':del:' + id, table, op: 'delete', row: { id }, at: Date.now() });
}

export async function queueDeleteWhere(table, filter) {
  return enqueue({ id: table + ':delwhere:' + filter, table, op: 'delete', filter, row: {}, at: Date.now() });
}


// Ids of rows still waiting to be pushed: pruning must not delete those.
export async function outboxIds() {
  const items = await readOutbox();
  const out = new Set();
  for (const it of items) {
    if (it.row && it.row.id) out.add(it.row.id);
  }
  return out;
}

// What is still queued, grouped by table, with the last reason each table's
// rows were refused. The strip on every screen shows the total; this is what it
// answers when someone taps it instead of guessing why the number does not move.
export async function outboxSummary() {
  await chain.catch(() => {});
  const items = await readOutbox();
  const by = new Map();
  for (const it of items) {
    const k = it.table || '?';
    const cur = by.get(k) || { table: k, count: 0, err: '', authors: [] };
    cur.count++;
    if (it.err && !cur.err) cur.err = it.err;
    // Whose name is on the row, so a report from a phone can say whether the
    // stuck work is the person's own or history that came from the server.
    const uid = it.row && it.row.user_id;
    if (uid && cur.authors.length < 3 && !cur.authors.includes(uid)) cur.authors.push(uid);
    by.set(k, cur);
  }
  return [...by.values()].sort((a, b) => b.count - a.count);
}

export function sessionUserId() { const s = session(); return s && s.user ? s.user.id : null; }

export async function outbox() {
  await chain.catch(() => {});
  return readOutbox();
}

export async function flush() { return flushAll(); }

export async function flushAll() {
  if (!navigator.onLine) return { pushed: 0, pending: (await readOutbox()).length };
  // A dead cloud session used to end here: the queue sat still for ever while
  // the app looked signed in, because the account on the device and the session
  // on the server are two different things. Try once to renew it, and if that
  // fails say so instead of going quiet.
  if (!signedIn()) {
    const renewed = await refresh();
    if (!renewed) return { pushed: 0, pending: (await readOutbox()).length, authLost: true };
  }
  await chain.catch(() => {});
  const items = await readOutbox();
  const done = new Set();
  const sentAt = new Map();   // the version that actually went up
  const failed = new Set();
  const errs = new Map();     // why an item is still here, so the app can say it
  let pushed = 0;
  const me = session() && session().user ? session().user.id : null;
  for (const item of items) {
    // Rows written by another account on this device stay queued for that
    // account instead of being pushed (and rejected) under this session.
    // A membership row is the exception: its user_id is the member being added,
    // not the person adding them, so the owner's save was being skipped here and
    // members never landed on the server.
    // History that came down from the server with someone else's name on it has
    // nothing to push: it is dropped from the queue only, and the row stays in
    // the local history. Everything else is offered to the server and the server
    // decides. A client-side guess about whose row it is was parking real work:
    // rows that look like another member's but are fine were never even tried.
    if (item.table === 'activity' && item.row && item.row.user_id && me && item.row.user_id !== me) {
      sentAt.set(item.id, item.at || 0);
      done.add(item.id);
      continue;
    }
    sentAt.set(item.id, item.at || 0);
    try {
      if (item.op === 'delete') {
        const q = item.filter ? item.filter : `id=eq.${item.row.id}`;
        await call(`/rest/v1/${item.table}?${q}`, { method: 'DELETE' });
      } else {
        await call(`/rest/v1/${item.table}?on_conflict=${CONFLICT[item.table] || 'id'}`, {
          method: 'POST', body: item.row, prefer: 'resolution=merge-duplicates,return=minimal'
        });
      }
      done.add(item.id);
      pushed++;
    } catch (e) {
      if (e.status === 400 || e.status === 409) {
        console.warn('dropped', item.table, e.message);
        done.add(item.id);
      } else {
        // One repair attempt: everything in this queue was written on this
        // device, so if the server refuses the row because of the name on it,
        // the stamp is wrong, not the work. Send it again as the signed-in
        // person, and only accept that if the server accepts it.
        const row = item.row;
        let healed = false;
        if (row && row.user_id && me && row.user_id !== me && (e.status === 403 || e.status === 401) && item.op !== 'delete') {
          // First: is this row already on the server? History that came down with
          // the pull can end up queued as if it were new. Re-stamping one of those
          // would put someone else's message in this person's name, so a row that
          // already exists is simply taken out of the queue.
          let onServer = false;
          if (row.id) {
            try {
              const found = await call(`/rest/v1/${item.table}?select=id&id=eq.${encodeURIComponent(row.id)}&limit=1`);
              onServer = Array.isArray(found) && found.length > 0;
            } catch (e3) { onServer = false; }
          }
          if (onServer) { done.add(item.id); continue; }
          try {
            await call(`/rest/v1/${item.table}?on_conflict=${CONFLICT[item.table] || 'id'}`, {
              method: 'POST', body: { ...row, user_id: me }, prefer: 'resolution=merge-duplicates,return=minimal'
            });
            healed = true;
          } catch (e2) { healed = false; }
        }
        if (healed) { done.add(item.id); pushed++; }
        else { failed.add(item.id); errs.set(item.id, whyFailed(e)); }
      }
    }
  }
  await serial(async () => {
    const now = await readOutbox();
    // A newer write of the same row may have arrived while this one was in the
    // air. Keep it: dropping it by id alone loses the last change silently.
    await writeOutbox(now
      .filter(x => !(done.has(x.id) && (x.at || 0) <= (sentAt.get(x.id) || 0)))
      .map(x => errs.has(x.id) ? { ...x, err: errs.get(x.id) } : (x.err ? { ...x, err: '' } : x)));
  });
  // The queue after the rewrite is the honest number: failed items are still in
  // it, so adding them again double-counted and the strip showed more work than
  // there was.
  return { pushed, pending: (await readOutbox()).length };
}

// ---------- mapping between the app's shape and Postgres ----------
export const map = {
  profile: (p) => ({
    id: p.id, name: p.name, username: p.username, role: p.role,
    is_ai: !!p.isAI, disabled: !!p.disabled
  }),
  project: (p) => ({
    id: p.id, name: p.name, description: p.desc || '', color: p.color, icon: p.icon,
    banner: p.banner || 'waves', cover: p.cover || null, photo: p.photo || null,
    agreed: p.agreed || null, open_points: p.openPoints || null,
    owner_id: p.ownerId, created_at: new Date(p.createdAt).toISOString(),
    updated_at: new Date(p.updatedAt).toISOString(),
    deleted_at: p.deletedAt ? new Date(p.deletedAt).toISOString() : null
  }),
  task: (t) => ({
    id: t.id, project_id: t.projectId, title: t.title, assignee_id: t.assigneeId || null,
    due_date: t.dueDate || null, remind_at: t.remindAt ? new Date(t.remindAt).toISOString() : null,
    done: !!t.done, done_at: t.doneAt ? new Date(t.doneAt).toISOString() : null,
    status: t.status || (t.done ? 'done' : 'todo'), priority: t.priority || 'normal',
    description: t.description || '',
    reminded_at: t.remindedAt ? new Date(t.remindedAt).toISOString() : null,
    created_by: t.createdBy || null,
    created_at: new Date(t.createdAt || Date.now()).toISOString(),
    updated_at: new Date(t.updatedAt || Date.now()).toISOString(),
    deleted_at: t.deletedAt ? new Date(t.deletedAt).toISOString() : null
  }),
  folder: (f) => ({
    id: f.id, project_id: f.projectId, parent_id: f.parentId || null, name: f.name,
    created_by: f.createdBy || null, position: f.position || 0,
    created_at: new Date(f.createdAt || Date.now()).toISOString(),
    updated_at: new Date(f.updatedAt || Date.now()).toISOString(),
    deleted_at: f.deletedAt ? new Date(f.deletedAt).toISOString() : null
  }),
  note: (n) => ({
    id: n.id, project_id: n.projectId, folder_id: n.folderId || null, title: n.title, pinned: !!n.pinned,
    created_by: n.createdBy, created_at: new Date(n.createdAt).toISOString(),
    updated_at: new Date(n.updatedAt).toISOString(),
    deleted_at: n.deletedAt ? new Date(n.deletedAt).toISOString() : null
  }),
  paragraph: (p, noteId, position) => ({
    id: p.id, note_id: noteId, author_id: p.authorId, body: p.text,
    format: p.format || 'normal', locked: !!p.locked, align: p.align || 'start', html: p.html || null, image: p.image || null,
    position, updated_at: new Date(p.updatedAt).toISOString()
  }),
  reaction: (r) => ({ message_id: r.messageId, user_id: r.userId, emoji: r.emoji }),
  fileRow: (f) => ({
    id: f.id, project_id: f.projectId, name: f.name, category: f.category || 'other',
    path: f.path, size: f.size || 0, mime: f.mime || '', version: f.version || 1,
    group_key: f.groupKey || '', uploaded_by: f.uploadedBy || null, report_day: f.reportDay || null,
    created_at: new Date(f.createdAt || Date.now()).toISOString(),
    deleted_at: f.deletedAt ? new Date(f.deletedAt).toISOString() : null
  }),
  report: (r) => ({
    id: r.id, project_id: r.projectId, user_id: r.userId, day: r.day,
    done: r.done || '', blocked: r.blocked || '', reason: r.reason || '', tomorrow: r.tomorrow || '',
    created_at: new Date(r.createdAt || Date.now()).toISOString(),
    updated_at: new Date(r.updatedAt || Date.now()).toISOString()
  }),
  version: (v, paragraphId) => ({
    id: v.id, paragraph_id: paragraphId, user_id: v.userId,
    before: v.before || '', after: v.after || '', kind: v.kind || 'edit',
    created_at: new Date(v.at).toISOString()
  }),
  message: (m) => ({
    id: m.id, project_id: m.projectId, meeting_id: m.meetingId || null,
    user_id: m.userId, type: m.type, body: m.text || '', transcript: m.transcript || '',
    approved: !!m.approved, reply_to: m.replyTo || null, file_path: m.filePath || null, file_name: m.fileName || null, file_mime: m.fileMime || null, edited_at: m.editedAt ? new Date(m.editedAt).toISOString() : null,
    approved_by: m.approval ? m.approval.byId : null,
    approved_at: m.approval ? new Date(m.approval.at).toISOString() : null,
    audio_path: m.audioPath || null,
    poll_options: m.poll && m.poll.options ? m.poll.options : null,
    created_at: new Date(m.at).toISOString()
  }),
  meeting: (m) => ({
    id: m.id, project_id: m.projectId, title: m.title, agenda: m.agenda || '',
    starts_at: new Date(m.at).toISOString(), attendee_ids: m.attendeeIds || [],
    reminder_minutes: m.reminderMinutes || 15, status: m.status,
    started_at: m.startedAt ? new Date(m.startedAt).toISOString() : null,
    ended_at: m.endedAt ? new Date(m.endedAt).toISOString() : null,
    summary: m.summary || null, created_by: m.createdBy, note_id: m.noteId || null,
    reminded_at: m.remindedAt ? new Date(m.remindedAt).toISOString() : null
  }),
  activity: (a) => ({
    id: a.id, project_id: a.projectId, user_id: a.userId, type: a.type,
    body: a.text || '', target_id: a.targetId || null, para_id: a.paraId || null,
    created_at: new Date(a.at).toISOString()
  })
};

// The server's own words are English and mean nothing to the person holding the
// phone, so the three cases that actually happen get a sentence in Arabic.
function whyFailed(e) {
  const msg = String(e && e.message || '');
  if (e && e.status === 401) return 'الجلسة خلصت — لازم تدخل تاني';
  if (/row-level security|42501/i.test(msg) || (e && e.status === 403)) return 'السيرفر رفض: صلاحية ناقصة على الجدول (403)';
  if (e && e.status >= 500) return 'السيرفر مش رادّ دلوقتي (' + e.status + ')';
  return (e && e.status ? e.status + ' · ' : '') + (msg || 'مش عارف يطلع');
}

// ---------- keeping two devices in step ----------
let timer = null;
export function startSync(onChange, everyMs = 20000) {
  stopSync();
  // In the discussion room we poll quickly so a live conversation keeps up;
  // everywhere else the slower poll is enough and cheaper.
  const inRoom = () => /#\/project\/[^?]+\?tab=room/.test(location.hash || '');
  // An open room checks every 3 seconds so messages land live; elsewhere the
  // slower poll is enough and cheaper.
  const schedule = () => { clearTimeout(timer); timer = setTimeout(tick, inRoom() ? 3000 : everyMs); };
  const tick = async () => {
    if (signedIn() && navigator.onLine) {
      try {
        const flushed = await flushAll();
        // The strip above the page counts what is still queued. After a flush
        // that count changed, so let it repaint now instead of up to 20 seconds
        // later, when it would still claim changes that already went up.
        if (flushed && flushed.pushed) window.dispatchEvent(new Event('nh:synced'));
        const data = await pull();
        if (data && onChange) onChange(data);
      } catch (e) {
        if (e.status === 401) await refresh();
      }
    }
    schedule();
  };
  window.addEventListener('online', tick);
  // Opening a project's room, or leaving it, changes how often we check: do it
  // at once instead of waiting out the slow timer that was already running.
  window.addEventListener('hashchange', () => { if (signedIn()) { clearTimeout(timer); tick(); } });
  tick();
  return stopSync;
}
export function stopSync() {
  if (timer) clearTimeout(timer);
  timer = null;
}

// ---------- mirroring the local store into Postgres ----------
// Every local write is turned into the row it belongs to. Notes carry their
// paragraphs, versions and comments with them, so writing a note re-upserts its
// whole subtree; that is chatty but idempotent and never loses a version.
import { hooks } from './db.js';

const STORE_TABLE = {
  projects: 'projects', folders: 'folders', notes: 'notes', tasks: 'tasks',
  messages: 'messages', meetings: 'meetings', activity: 'activity', reports: 'daily_reports', files: 'project_files', reactions: 'message_reactions'
};

let suspended = false;
export function suspend(v) { suspended = v; }

export function hookWrites() {
  hooks.onWrite = (name, value) => {
    // Queue even with no session: a message written while the session is dead
    // must still be waiting when the person signs back in, not silently local.
    if (suspended) return;
    const p = name === 'users' ? null
      : name === 'projects' ? queueProject(value)
      : name === 'folders' ? queue('folders', map.folder(value))
      : name === 'notes' ? queueNote(value)
      : STORE_TABLE[name] ? queue(STORE_TABLE[name], map[singular(name)](value))
      : null;
    if (p && p.catch) p.catch(e => console.warn('queue failed', name, e.message));
    return p;
  };
  hooks.onDelete = (name, key) => {
    if (suspended) return;
    if (STORE_TABLE[name]) queueDelete(STORE_TABLE[name], key);
  };
}

function singular(store) {
  return { users: 'profile', projects: 'project', folders: 'folder', notes: 'note', tasks: 'task', messages: 'message', meetings: 'meeting', activity: 'activity', reports: 'report', files: 'fileRow', reactions: 'reaction' }[store];
}

// Saving a project writes the project row and nothing else. Membership is added
// and removed one row at a time: rewriting the whole member list from whatever
// this device happens to hold is how three members vanished from «خطه مشروع».
async function queueProject(p) {
  // Only the project's owner may write the project row; an editor's copy stays
  // local, otherwise every message they post pushes a write the server rejects.
  const s = session();
  if (!s || !s.user || p.ownerId !== s.user.id) return;
  await enqueueMany([{ id: 'projects:' + p.id, table: 'projects', row: map.project(p), at: Date.now() }]);
}

export function queueMembers(projectId, userIds) {
  return enqueueMany((userIds || []).map(uid => ({
    id: 'project_members:' + projectId + ':' + uid, table: 'project_members',
    row: { project_id: projectId, user_id: uid }, at: Date.now()
  })));
}

// Removal goes through a checked function on the server: the app cannot delete a
// membership row directly, and the owner can never be removed.
export async function removeMember(projectId, userId) {
  try {
    await call('/rest/v1/rpc/remove_project_member', {
      method: 'POST', body: { p_project: projectId, p_user: userId }
    });
    return { ok: true };
  } catch (e) {
    return { error: 'مش راح، جرّب تاني' };
  }
}

// ---------- invite links ----------
// A link never creates an account: it can only put an account the owner already
// made into the project it was made for, once.
export async function createInvite(projectId, { maxUses = 1, days = 14 } = {}) {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(9))).map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 12);
  const s = session();
  if (!s || !s.user) return { error: 'لازم تدخل الأول' };
  try {
    await call('/rest/v1/invites', {
      method: 'POST',
      body: [{ token, project_id: projectId, created_by: s.user.id, max_uses: maxUses, expires_at: new Date(Date.now() + days * 86400000).toISOString() }],
      prefer: 'return=minimal'
    });
    return { token };
  } catch (e) {
    return { error: 'مش عارف أعمل الرابط، جرّب تاني' };
  }
}

export async function joinProject(token) {
  try {
    const res = await call('/rest/v1/rpc/join_project', { method: 'POST', body: { p_token: token } });
    const row = Array.isArray(res) ? res[0] : res;
    return row || { error: 'bad_link' };
  } catch (e) {
    return { error: 'bad_link' };
  }
}

async function queueNote(n) {
  const items = [{ id: 'notes:' + n.id, table: 'notes', row: map.note(n), at: Date.now() }];
  (n.paragraphs || []).forEach((par, i) => {
    items.push({ id: 'paragraphs:' + par.id, table: 'paragraphs', row: map.paragraph(par, n.id, i), at: Date.now() });
    for (const v of par.versions || []) {
      items.push({ id: 'paragraph_versions:' + v.id, table: 'paragraph_versions', row: map.version(v, par.id), at: Date.now() });
    }
    for (const c of par.comments || []) {
      items.push({
        id: 'comments:' + c.id, table: 'comments',
        row: { id: c.id, paragraph_id: par.id, user_id: c.userId, body: c.text, parent_id: c.parentId || null, created_at: new Date(c.at).toISOString() },
        at: Date.now()
      });
    }
  });
  await enqueueMany(items);
}

// ---------- server rows back into the app's shape ----------
export function toLocal(data) {
  const users = (data.profiles || []).map(p => ({
    id: p.id, name: p.name, username: p.username, role: p.role, avatar: p.avatar || '',
    isAI: !!p.is_ai, disabled: !!p.disabled, createdAt: Date.parse(p.created_at),
    lastSeen: p.last_seen ? Date.parse(p.last_seen) : null
  }));
  const members = {};
  for (const m of data.project_members || []) (members[m.project_id] = members[m.project_id] || []).push(m.user_id);
  const projects = (data.projects || []).map(p => ({
    id: p.id, name: p.name, desc: p.description || '', color: p.color, icon: p.icon,
    banner: p.banner || 'waves', cover: p.cover || '', photo: p.photo || '', agreed: p.agreed || '', openPoints: p.open_points || '',
    ownerId: p.owner_id, memberIds: members[p.id] || [p.owner_id],
    createdAt: Date.parse(p.created_at), updatedAt: Date.parse(p.updated_at),
    deletedAt: p.deleted_at ? Date.parse(p.deleted_at) : null
  }));
  const tasks = (data.tasks || []).map(t => ({
    id: t.id, projectId: t.project_id, title: t.title, assigneeId: t.assignee_id || null,
    dueDate: t.due_date || null, remindAt: t.remind_at ? Date.parse(t.remind_at) : null,
    done: !!t.done, doneAt: t.done_at ? Date.parse(t.done_at) : null,
    status: t.status || (t.done ? 'done' : 'todo'), priority: t.priority || 'normal',
    description: t.description || '', createdBy: t.created_by,
    createdAt: Date.parse(t.created_at), updatedAt: Date.parse(t.updated_at),
    deletedAt: t.deleted_at ? Date.parse(t.deleted_at) : null
  }));
  const folders = (data.folders || []).map(f => ({
    id: f.id, projectId: f.project_id, parentId: f.parent_id || null, name: f.name,
    createdBy: f.created_by, position: f.position || 0,
    createdAt: Date.parse(f.created_at), updatedAt: Date.parse(f.updated_at),
    deletedAt: f.deleted_at ? Date.parse(f.deleted_at) : null
  }));
  const byNote = {};
  for (const par of (data.paragraphs || []).sort((a, b) => a.position - b.position)) {
    (byNote[par.note_id] = byNote[par.note_id] || []).push(par);
  }
  const versionsByPar = {};
  for (const v of data.paragraph_versions || []) (versionsByPar[v.paragraph_id] = versionsByPar[v.paragraph_id] || []).push(v);
  const commentsByPar = {};
  for (const c of data.comments || []) (commentsByPar[c.paragraph_id] = commentsByPar[c.paragraph_id] || []).push(c);
  const notes = (data.notes || []).map(n => ({
    id: n.id, projectId: n.project_id, folderId: n.folder_id || null, title: n.title, pinned: !!n.pinned,
    createdBy: n.created_by, createdAt: Date.parse(n.created_at), updatedAt: Date.parse(n.updated_at),
    deletedAt: n.deleted_at ? Date.parse(n.deleted_at) : null,
    paragraphs: (byNote[n.id] || []).map(par => ({
      id: par.id, text: par.body, html: par.html || '', image: par.image || '', authorId: par.author_id, format: par.format || 'normal', locked: !!par.locked, align: par.align || 'start',
      createdAt: Date.parse(par.created_at), updatedAt: Date.parse(par.updated_at),
      versions: (versionsByPar[par.id] || []).map(v => ({
        id: v.id, at: Date.parse(v.created_at), userId: v.user_id,
        before: v.before, after: v.after, kind: v.kind
      })),
      comments: (commentsByPar[par.id] || []).map(c => ({
        id: c.id, userId: c.user_id, text: c.body, at: Date.parse(c.created_at), parentId: c.parent_id || null
      }))
    }))
  }));
  const reactions = (data.message_reactions || []).map(r => ({
    messageId: r.message_id, userId: r.user_id, emoji: r.emoji
  }));
  const files = (data.project_files || []).map(f => ({
    id: f.id, projectId: f.project_id, name: f.name, category: f.category || 'other',
    path: f.path, size: Number(f.size || 0), mime: f.mime || '', version: f.version || 1,
    groupKey: f.group_key || '', uploadedBy: f.uploaded_by, reportDay: f.report_day || null,
    createdAt: Date.parse(f.created_at), deletedAt: f.deleted_at ? Date.parse(f.deleted_at) : null
  }));
  const reports = (data.daily_reports || []).map(r => ({
    id: r.id, projectId: r.project_id, userId: r.user_id, day: r.day,
    done: r.done || '', blocked: r.blocked || '', reason: r.reason || '', tomorrow: r.tomorrow || '',
    createdAt: Date.parse(r.created_at), updatedAt: Date.parse(r.updated_at)
  }));
  const messages = (data.messages || []).map(m => ({
    id: m.id, projectId: m.project_id, meetingId: m.meeting_id, userId: m.user_id,
    type: m.type, text: m.body, transcript: m.transcript, at: Date.parse(m.created_at),
    approved: !!m.approved,
    replyTo: m.reply_to || null,
    audioPath: m.audio_path || null,
    filePath: m.file_path || null, fileName: m.file_name || null, fileMime: m.file_mime || null,
    approval: m.approved_by ? { byId: m.approved_by, at: Date.parse(m.approved_at) } : null,
    poll: m.poll_options ? { options: m.poll_options } : null
  }));
  const meetings = (data.meetings || []).map(m => ({
    id: m.id, projectId: m.project_id, title: m.title, agenda: m.agenda,
    at: Date.parse(m.starts_at), attendeeIds: m.attendee_ids || [],
    reminderMinutes: m.reminder_minutes, status: m.status, remindedAt: m.reminded_at ? Date.parse(m.reminded_at) : null,
    startedAt: m.started_at ? Date.parse(m.started_at) : null,
    endedAt: m.ended_at ? Date.parse(m.ended_at) : null,
    summary: m.summary, createdBy: m.created_by, noteId: m.note_id || null
  }));
  const activity = (data.activity || []).map(a => ({
    id: a.id, projectId: a.project_id, userId: a.user_id, type: a.type,
    text: a.body, targetId: a.target_id, paraId: a.para_id, at: Date.parse(a.created_at)
  }));
  const votes = (data.votes || []).map(v => ({
    optionIndex: v.option_index || 0,
    messageId: v.message_id, userId: v.user_id, projectId: v.project_id, at: Date.parse(v.created_at)
  }));
  return { users, projects, folders, notes, tasks, messages, meetings, activity, votes, reports, files, reactions };
}
