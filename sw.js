// Offline core: only the app shell is precached. Everything else (images, section data,
// games, Bible books) is cached the first time it is opened, in the runtime cache, and the
// app prefetches the rest in the background after first paint.
// Cache names are deliberately NOT versioned: a version bump must never wipe what the
// device already has, nor re-download files that did not change. On install we copy every
// entry from the previous version's caches into these two (local copy, no network), then
// refresh only the shell, with conditional requests so unchanged files cost a 304.
// Bump V together with the app version; keep CORE in step with index.html.
const V='v485';
const C='yr-shell',R='yr-rt';
const CORE=['./','index.html','settings.css?v=247','lit-reader.css?v=198','swipe-hint.css','app-nav.css?v=248','pascha.css?v=445','section-banners.css?v=446','coloring-game.css?v=302','tree-game.css?v=312','bible-search.css','kholagi-private.css?v=198','home-bento.css?v=247','kiahk-day-preview.css?v=366','hymns.css?v=361','settings.js?v=245','bible-search.js?v=198','kholagi-private.js?v=225','home-bento.js?v=247','kiahk-day-preview.js?v=291','kiahk-days.js?v=366','kiahk-days-v1.json','hymns.js?v=361','app.js?v='+V.replace('v',''),'coptic.css','manifest.webmanifest','icon-border-v240-180.png','icon-border-v240-192.png','33-logo.jpg','34-banner.jpg','home-tiles/cairo-arabic.woff2','lit-reader-assets/amiri-regular.woff2','lit-reader-assets/amiri-bold.woff2','kiahk-psalmody-assets/NotoNaskhArabic-Regular.ttf'];
// Minimal shell precached during install: install must be FAST, because Chrome holds a
// navigation in scope until the installing worker settles. The rest of CORE is refreshed
// in activate, after the page has been served, so a phone's first launch is not blocked
// by ~35 downloads.
const CORE_MIN=['index.html','app.js?v='+V.replace('v',''),'manifest.webmanifest','app-nav.css?v=248','settings.css?v=247','pascha.css?v=445','section-banners.css?v=446','settings.js?v=245','icon-border-v240-192.png'];
async function precacheShell(){
 const cs=await caches.open(C);
 await Promise.all(CORE_MIN.map(async u=>{
  try{
   const prev=await cs.match(u);if(prev)return;
   const res=await fetch(new Request(u,{cache:'no-store'}));
   if(res&&res.ok){try{const t=await res.clone().text();if(t.trim().length<200)return}catch(_){return}await cs.put(u,res)}
  }catch(_){}
 }));
}
const CORE_SET=new Set(CORE.map(x=>new URL(x,location).href));
const CORE_PATH=new Set(CORE.map(x=>new URL(x,location).pathname));
let migrated=false;
async function migrate(){
 const cs=await caches.open(C),rs=await caches.open(R);
 for(const name of await caches.keys()){
  if(name===C||name===R)continue;
  const old=await caches.open(name),rt=/-rt/.test(name)?rs:cs;
  for(const req of await old.keys()){
   if(await rt.match(req))continue;
   const res=await old.match(req);if(res)await rt.put(req,res);
  }
 }
 migrated=true;
}
async function refreshCore(){
 const cs=await caches.open(C);
 await Promise.all(CORE.map(async u=>{
  const prev=await cs.match(u),et=prev&&prev.headers.get('ETag');
  try{
   const res=await fetch(new Request(u,{cache:'no-store',headers:et?{'If-None-Match':et}:{}}));
   if(res.status===304)return;
   if(res&&res.ok){try{const t=await res.clone().text();if(t.trim().length<200)return}catch(_){return}return cs.put(u,res);}
  }catch(_){}
  if(prev)await cs.put(u,prev);
 }));
 for(const req of await cs.keys()){if(CORE_PATH.has(new URL(req.url).pathname)&&!CORE_SET.has(req.url))await cs.delete(req)}
}
self.addEventListener('install',e=>{e.waitUntil((async()=>{try{await migrate()}catch(_){}await precacheShell();await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 try{await clients.claim()}catch(_){}
 await new Promise(r=>setTimeout(r,8000));
 try{await migrate()}catch(_){}
 if(migrated){const keep=new Set([C,R]);for(const k of await caches.keys())if(!keep.has(k))await caches.delete(k)}
 try{
  const cs=await caches.open(C);
  if(!(await cs.match('self-heal-'+V))){
   await refreshCore();
   await cs.put('self-heal-'+V,new Response('1'))
  }
 }catch(_){}
})())});
self.addEventListener('message',e=>{if(e.data==='yr-cache-version')e.ports[0]?.postMessage(V)});
const isJSON=u=>/\.json$/.test(u.pathname);
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;if(u.pathname.indexOf('/notehub/')===0)return; /* NoteHub has its own worker and cache */
 const root=new URL('./',location).pathname;
 const nav=r.mode==='navigate'&&(u.pathname===root||u.pathname===root+'index.html');
 if(nav){e.respondWith((async()=>{
  const m=(await caches.match('./',{cacheName:C}))||(await caches.match('index.html',{cacheName:C}));
  if(m){try{const t=await m.clone().text();if(t.trim().length>200)return m}catch(_){}}
  try{const x=await fetch(r);if(x&&x.ok){try{const t=await x.clone().text();if(t.trim().length>200)return x}catch(_){}}return x||m}catch(_){return m||Response.error()}
 })());return}
 if(CORE_SET.has(u.href)){e.respondWith(caches.match(r,{cacheName:C}).then(m=>m||fetch(r)).catch(()=>fetch(r)));return}
 if(r.cache==='no-store'||r.cache==='reload'){
  e.respondWith(fetch(r).then(x=>{
   if(x&&x.ok&&u.pathname.endsWith('data-ver.json'))caches.open(R).then(c=>c.put(u.href,x.clone())).catch(()=>{});
   return x;
  }).catch(()=>caches.match(r,{cacheName:R}).then(m=>m||caches.match(u.href,{cacheName:R})).then(m=>m||Response.error())));
  return;
 }
 if(isJSON(u)){
  e.respondWith(caches.match(r,{cacheName:R}).then(async m=>{
   if(m){
    const d=Date.parse(m.headers.get('date')||'')||0;
    if(Date.now()-d>43200000)fetch(r).then(async x=>{if(x.ok)await (await caches.open(R)).put(r,x.clone())}).catch(()=>{});
    return m;
   }
   try{const x=await fetch(r);if(x.ok)await (await caches.open(R)).put(r,x.clone());return x}catch(_){return Response.error()}
  }));
  return;
 }
 e.respondWith(caches.match(r,{cacheName:R}).then(async m=>{
  if(m)return m;
  try{const x=await fetch(r);if(x.ok)await (await caches.open(R)).put(r,x.clone());return x}catch(_){return Response.error()}
 }));
});
