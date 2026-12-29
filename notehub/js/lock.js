// Fingerprint or face lock for this device. The key never leaves the phone: the
// browser keeps it, we keep only its id, and asking for it is what unlocks the
// app. It is a lock on this device, not a second password.
const KEY = 'nh.lock.id';
const OPEN = 'nh.lock.open';

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

export function savedId() { return localStorage.getItem(KEY) || ''; }

export async function supported() {
  try {
    if (!window.PublicKeyCredential) return false;
    if (!window.isSecureContext) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (e) { return false; }
}

export function isOn() { return !!savedId(); }

// A cold open of the app asks for the fingerprint; within the same open window
// it does not ask again.
export function needsUnlock() { return isOn() && sessionStorage.getItem(OPEN) !== '1'; }
export function markOpen() { try { sessionStorage.setItem(OPEN, '1'); } catch (e) { /* private mode */ } }
export function markClosed() { try { sessionStorage.removeItem(OPEN); } catch (e) { /* private mode */ } }

// A key belongs to a domain, never to a bare IP address: on 127.0.0.1 the
// browser rejects a stated rp id, so it is only stated for a real domain.
function rpId() {
  const h = location.hostname;
  if (!h || /^[0-9.]+$/.test(h) || h.includes(':') || h === 'localhost') return undefined;
  return h;
}
export async function enable(user) {
  const id = crypto.getRandomValues(new Uint8Array(16));
  const rp = { name: 'NoteHub' };
  const rid = rpId();
  if (rid) rp.id = rid;
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp,
      user: { id, name: (user && user.username) || 'notehub', displayName: (user && user.name) || 'NoteHub' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
      attestation: 'none'
    }
  }).catch(e => { throw new Error(e && e.name === 'NotAllowedError' ? 'ما تمش تسجيل البصمة' : 'الجهاز مش بيدعم القفل ده'); });
  if (!cred || !cred.rawId) throw new Error('ما تمش تسجيل البصمة');
  localStorage.setItem(KEY, b64(cred.rawId));
  markOpen();
  return true;
}

export function disable() { localStorage.removeItem(KEY); markClosed(); }

export async function unlock() {
  const id = savedId();
  if (!id) return true;
  const ok = await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: fromB64(id) }],
      userVerification: 'required',
      timeout: 60000
    }
  }).catch(() => null);
  if (!ok) return false;
  markOpen();
  return true;
}
