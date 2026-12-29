// NoteHub storage layer.
// Everything the app reads or writes goes through this module. Today it is
// IndexedDB on the device (works offline, no server needed). When the shared
// backend is connected, a remote adapter implements the same calls and the
// views do not change.

const DB_NAME = 'notehub';
const VER = 5;
const STORES = {
  users: 'id', projects: 'id', notes: 'id', messages: 'id', folders: 'id', tasks: 'id',
  meetings: 'id', activity: 'id', settings: 'key', blobs: 'id', outbox: 'id', reports: 'id', files: 'id', reactions: 'id'
};

let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, VER);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const [name, keyPath] of Object.entries(STORES)) {
        if (!d.objectStoreNames.contains(name)) d.createObjectStore(name, { keyPath });
      }
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
function req(r) {
  return new Promise((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function store(name, mode) {
  const d = await open();
  return d.transaction(name, mode).objectStore(name);
}

export const db = {
  async all(name) { return req((await store(name)).getAll()); },
  async get(name, key) { return req((await store(name)).get(key)); },
  async put(name, value) {
    const out = await req((await store(name, 'readwrite')).put(value));
    if (hooks.onWrite && name !== 'outbox') { try { hooks.onWrite(name, value); } catch (e) {} }
    return out;
  },
  async del(name, key) {
    const out = await req((await store(name, 'readwrite')).delete(key));
    if (hooks.onDelete && name !== 'outbox') { try { hooks.onDelete(name, key); } catch (e) {} }
    return out;
  },
  async clear(name) { return req((await store(name, 'readwrite')).clear()); }
};

// ---------- ids, crypto ----------
export function uid() {
  // uuid, so the local row and the server row are the same row
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}

// A write hook, so the cloud layer can mirror every row that changes.
export const hooks = { onWrite: null, onDelete: null };
export function b64(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
export function fromB64(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function newSalt() {
  return b64(crypto.getRandomValues(new Uint8Array(16)));
}
export async function hashPassword(password, saltB64) {
  const enc = new TextEncoder();
  if (crypto.subtle) {
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: fromB64(saltB64), iterations: 120000, hash: 'SHA-256' }, key, 256);
    return 'pbkdf2$' + b64(new Uint8Array(bits));
  }
  // Fallback for a page opened outside a secure context (file://). Weaker, and
  // only used there; the published app always runs on https.
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  const s = saltB64 + '|' + password;
  for (let i = 0; i < s.length; i++) {
    h1 = (h1 ^ s.charCodeAt(i)) * 16777619 >>> 0;
    h2 = (h2 + s.charCodeAt(i) * (i + 7)) >>> 0;
  }
  return 'fallback$' + h1.toString(36) + h2.toString(36) + password.length;
}
export function genPassword(len = 14) {
  const letters = 'abcdefghjkmnpqrstuvwxyz';
  const upper = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = letters + upper + digits + symbols;
  const pick = (set) => set[crypto.getRandomValues(new Uint32Array(1))[0] % set.length];
  let out = [pick(upper), pick(letters), pick(digits), pick(symbols)];
  while (out.length < len) out.push(pick(all));
  for (let i = out.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join('');
}
