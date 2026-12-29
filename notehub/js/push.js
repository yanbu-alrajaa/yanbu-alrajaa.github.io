// Phone notifications. No third-party service: the browser's own push service
// (FCM for Chrome, Apple for Safari) plus our edge function as the sender.
import * as C from './cloud.js';

function b64ToU8(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const s = (base64 + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(s);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

export function supported() {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function status() {
  if (!supported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    return sub ? 'on' : 'off';
  } catch (e) { return 'off'; }
}

export async function enable(publicKey) {
  if (!supported()) return { error: 'المتصفح ده مش بيدعم إشعارات الهاتف' };
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return { error: 'الإشعارات مرفوضة من إعدادات المتصفح' };
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: b64ToU8(publicKey)
  });
  await C.savePush(sub.toJSON());
  return { ok: true };
}

// Called every time the app opens: keeps the server's copy of this device in
// step. Apple drops a device's subscription when it reports it gone, and the
// app used to stop at "I already have a subscription", so that device went
// quiet for good. This re-saves it, and replaces it if the key has changed.
export async function sync(publicKey) {
  if (!supported()) return { error: 'unsupported' };
  if (Notification.permission !== 'granted') return { error: 'no-permission' };
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const want = b64ToU8(publicKey);
      const got = sub.options && sub.options.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
      const same = got && got.length === want.length && got.every((b, i) => b === want[i]);
      if (same) { await C.savePush(sub.toJSON()); return { ok: true, kept: true }; }
      // A subscription made with another key can never be signed for again.
      await sub.unsubscribe();
      sub = null;
    }
    const fresh = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) });
    await C.savePush(fresh.toJSON());
    return { ok: true, fresh: true };
  } catch (e) { return { error: String(e && e.message || e) }; }
}

export async function disable() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await C.removePush(sub.endpoint);
      await sub.unsubscribe();
    }
    return { ok: true };
  } catch (e) { return { error: e.message }; }
}
