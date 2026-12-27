// Offline core: only the app shell is precached. Everything else (images, section data,
// games, Bible books) is cached the first time it is opened, in the runtime cache.
// Bump C and R together with the app version; keep CORE in step with index.html.
const C='yr-v360',R='yr-rt-v360';
const CORE=['./','index.html','settings.css?v=247','lit-reader.css?v=198','swipe-hint.css','app-nav.css?v=248','pascha.css?v=198','section-banners.css?v=307','kiahk-psalmody.css?v=286','coloring-game.css?v=302','tree-game.css?v=312','bible-search.css','kholagi-private.css?v=198','home-bento.css?v=247','kiahk-day-preview.css?v=291','hymns.css?v=360','settings.js?v=245','bible-search.js?v=198','kholagi-private.js?v=225','home-bento.js?v=247','kiahk-psalmody.js?v=314','kiahk-day-preview.js?v=291','hymns.js?v=360','app.js?v=360','coptic.css','manifest.webmanifest','icon-border-v240-180.png','icon-border-v240-192.png','33-logo.jpg','34-banner.jpg','home-tiles/cairo-arabic.woff2','lit-reader-assets/amiri-regular.woff2','lit-reader-assets/amiri-bold.woff2','kiahk-psalmody-assets/NotoNaskhArabic-Regular.ttf'];
const CORE_SET=new Set(CORE.map(x=>new URL(x,location).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==R).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='yr-cache-version')e.ports[0]?.postMessage(C)});
const isJSON=u=>/\.json$/.test(u.pathname);
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 const root=new URL('./',location).pathname;
 const nav=r.mode==='navigate'&&(u.pathname===root||u.pathname===root+'index.html');
 if(nav){e.respondWith(caches.match('./',{cacheName:C}).then(m=>m||caches.match('index.html',{cacheName:C})).then(m=>m||fetch(r)));return}
 if(CORE_SET.has(u.href)){e.respondWith(caches.match(r,{cacheName:C}).then(m=>m||fetch(r)));return}
 if(r.cache==='no-store'||r.cache==='reload'){
  e.respondWith(fetch(r).catch(()=>caches.match(r,{cacheName:R}).then(m=>m||Response.error())));
  return;
 }
 if(isJSON(u)){
  e.respondWith(caches.match(r,{cacheName:R}).then(m=>{
   const net=fetch(r,{cache:'no-store'}).then(x=>{if(x.ok){const cp=x.clone();caches.open(R).then(c=>c.put(r,cp))}return x}).catch(()=>null);
   if(m){net.catch(()=>{});return m}
   return net.then(x=>x||Response.error());
  }));
  return;
 }
 e.respondWith(caches.match(r,{cacheName:R}).then(m=>m||fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(R).then(c=>c.put(r,cp))}return x})));
});
