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
