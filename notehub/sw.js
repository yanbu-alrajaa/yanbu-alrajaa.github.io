const CACHE = 'notehub-v36';
const SHELL = [
  './', './index.html', './css/app.css', './manifest.webmanifest',
  './reset.html',
  './js/app.js', './js/store.js', './js/db.js', './js/diff.js', './js/ui.js', './js/note.js', './js/room.js', './js/misc.js', './js/meeting.js', './js/cloud.js', './js/push.js', './js/i18n.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/mark.svg', './icons/logo.svg'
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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});

// Phone notifications: the edge function sends a small JSON payload.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'NoteHub';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    data: { url: d.url || './' }
  }));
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
