const CACHE = 'notehub-v85';
const SHELL = [
  './', './index.html', './css/app.css', './css/design.css', './css/theme.css', './css/motion.css', './manifest.webmanifest',
  './reset.html',
  './js/app.js', './js/store.js', './js/db.js', './js/diff.js', './js/ui.js', './js/note.js', './js/room.js', './js/misc.js', './js/meeting.js', './js/motion.js', './js/cloud.js', './js/push.js', './js/i18n.js', './js/lock.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/mark.svg', './icons/logo.svg', './icons/welcome-1.svg', './icons/welcome-2.svg', './icons/welcome-3.svg'
];
self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's own HTTP cache, otherwise a new worker
  // can install the same stale files it was meant to replace.
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(SHELL.map(u => fetch(new Request(u, { cache: 'reload' }))
      .then(res => res.ok ? c.put(u, res) : null)
      .catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // The badge number is data, not a build: a new version must not wipe it.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'notehub-badge').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // A navigation asks the network first, so the next open gets the new build
  // instead of a page from the cache. Offline it falls back to the shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(new Request(req, { cache: 'reload' })).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Network first for the app's own files. Cache-first here is how a phone ended
  // up running an old app.js next to a new theme.css: the page came from the
  // network while its scripts came from the cache. The cache is now only the
  // offline copy, never the winner while there is a connection.
  e.respondWith(
    fetch(new Request(req, { cache: 'reload' })).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});

// ---------- the number on the app icon ----------
// The app writes the exact unread count here whenever it paints, and a push
// that arrives while the app is closed adds one. The next time the app opens it
// replaces the number with the exact count again.
const BADGE_CACHE = 'notehub-badge';
async function badgeGet() {
  try {
    const c = await caches.open(BADGE_CACHE);
    const r = await c.match('./badge');
    return r ? (parseInt(await r.text(), 10) || 0) : 0;
  } catch (e) { return 0; }
}
async function badgeSet(n) {
  const v = Math.max(0, Math.min(99, n | 0));
  try {
    const c = await caches.open(BADGE_CACHE);
    await c.put('./badge', new Response(String(v)));
  } catch (e) { /* no cache room */ }
  try {
    if (v > 0 && self.navigator.setAppBadge) await self.navigator.setAppBadge(v);
    else if (v === 0 && self.navigator.clearAppBadge) await self.navigator.clearAppBadge();
  } catch (e) { /* this browser has no icon badge */ }
  return v;
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'badge') e.waitUntil(badgeSet(d.n));
});

// Phone notifications: the edge function sends a small JSON payload.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'NoteHub';
  e.waitUntil((async () => {
    // Showing the notification can be refused (permission revoked, no icon
    // cache). The number on the icon must not depend on it.
    try {
      await self.registration.showNotification(title, {
        body: d.body || '',
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        dir: 'rtl',
        lang: 'ar',
        data: { url: d.url || './' }
      });
    } catch (err) { /* the badge below still goes up */ }
    // A push that says how many are waiting wins; otherwise one more than the
    // number already on the icon.
    const n = typeof d.badge === 'number' ? d.badge : (await badgeGet()) + 1;
    await badgeSet(n);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) {
      if (c.url.indexOf(location.origin) === 0 && 'focus' in c) { c.navigate(url); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
