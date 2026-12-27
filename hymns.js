window.YBHymns=(()=>{
const V='355';
const L=['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
const LT={ا:'أ',ه:'هـ',و:'و',ي:'ي'};
const SUG=['a1','a2','a3','r5','r18','a20','r41','r16'];
const FK='hy-fav',RK='hy-rec';
let IDX=null;
const CACHE=new Map();
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const N=s=>String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه')
 .replace(/\s+/g,' ').trim();
const T=s=>String(s).replace(/\s*-\s*/g,' — ').replace(/\s*—\s*$/g,'').trim();

function store(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return []}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function isFav(id){return store(FK).includes(id)}
function toggleFav(id){const a=store(FK);const i=a.indexOf(id);if(i<0)a.unshift(id);else a.splice(i,1);save(FK,a);return i<0}
function pushRecent(id){const a=store(RK).filter(x=>x!==id);a.unshift(id);save(RK,a.slice(0,30))}
const DK='yh_rv_done';
const isRvDone=id=>store(DK).includes(id);
function setRvDone(id,on){const a=store(DK).filter(x=>x!==id);if(on)a.unshift(id);save(DK,a);return on}

async function index(){
 if(IDX)return IDX;
 const r=await fetch('hymns-data/idx.json?v='+V,{cache:'force-cache'});
 if(!r.ok)throw new Error('idx');
 IDX=await r.json();return IDX;
}
async function praise(id){
 if(CACHE.has(id))return CACHE.get(id);
 const r=await fetch('hymns-data/p/'+encodeURIComponent(id)+'.json?v='+V,{cache:'force-cache'});
 if(!r.ok)throw new Error('praise');
 const d=await r.json();CACHE.set(id,d);return d;
}

const SANT={a1:'abaskhiroun',a2:'abaskhiroun',a3:'abakragoun',r5:'george',r18:'mina',a20:'macarius',r41:'virgin',r16:'mark'};
function monogram(e){
 const f=SANT[e.i];
 if(f)return `<img class="hy-th" src="hy-saints/${f}.webp?v=${V}" alt="" loading="lazy" decoding="async">`;
 return `<span class="hy-th hy-thx" aria-hidden="true"><img class="hy-xi hy-xl" src="hy-saints/cross-gold.webp?v=${V}" alt="" loading="lazy" decoding="async"><img class="hy-xi hy-xg" src="hy-saints/cross-green.webp?v=${V}" alt="" loading="lazy" decoding="async"><img class="hy-xi hy-xr" src="hy-saints/cross-red.webp?v=${V}" alt="" loading="lazy" decoding="async"></span>`;
}
function itemHTML(e){
 const sub=e.s?`<i>${E(e.s)}</i>`:'';
 const rv=(e.rv&&!isRvDone(e.i))?`<span class="hy-rv">يحتاج مراجعة</span>`:'';
 return `<a class="hy-i" href="#/hymns/${E(e.i)}">${monogram(e)}<span class="hy-ib"><b>${E(T(e.t))}</b>${sub}${rv}</span><span class="hy-ch" aria-hidden="true">›</span></a>`;
}
function listHTML(items,grouped){
 if(!items.length)return `<div class="ve"><div class="c">${svg('h_music',30)}</div>مفيش نتيجة بالاسم ده<br>جرّب جزء من اسم القديس أو اختار حرف.</div>`;
 if(!grouped)return `<div class="hy-list">${items.map(itemHTML).join('')}</div>`;
 let out='',cur='';
 for(const e of items){
  if(e.l!==cur){cur=e.l;out+=`</div><h4 class="hy-l" id="hy-l-${cur}">${LT[cur]||cur}</h4><div class="hy-list">`;}
  out+=itemHTML(e);
 }
 return `<div class="hy-groups">${out}</div>`.replace('<div class="hy-groups"></div>','');
}
const ART={light:'hymns-art-gold.webp?v='+V,dark:'hymns-art-green.webp?v='+V,passion:'hymns-art-red.webp?v='+V,resurrection:'hymns-art-light.webp?v='+V};
const TH=()=>{const t=document.documentElement.dataset.th;return ART[t]?t:'light'};
function shell(body){return banner('تماجيد وترانيم','#/',undefined,ART[TH()])+body}
const HCROSS='<svg class="hy-cross" viewBox="0 0 24 30" aria-hidden="true" focusable="false"><path d="M10.4 1h3.2v7.2H20v3.2h-6.4V29h-3.2V11.4H4V8.2h6.4z"/></svg>';
function markNav(){
 const on=!!document.querySelector('#app .hy-bar,#app .hy-read,#app .hy-rvh');
 document.body.classList.toggle('hy-sec',on);
}
function gold($){
 markNav();
 const b=$.querySelector('.banner');if(!b)return;
 b.classList.add('hy-hd');
 const w=b.querySelector('.yb-words');
 if(w&&!w.querySelector('.hy-cross'))w.insertAdjacentHTML('afterbegin',HCROSS);
}

const MIC='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/></svg>';
const IC={all:'<svg class="hy-fi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.8V6.2l11-2.2v3l-9 1.8v9.7Z"/><path d="M20 16.5a3 3 0 1 1-2-2.8V4l2-.4Z"/></svg>',
 rec:'<svg class="hy-fi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a9.4 9.4 0 1 0 0 18.8 9.4 9.4 0 0 0 0-18.8Zm.9 4.2v4.7l3.5 2.1-1 1.6-4.3-2.6V6.8Z"/></svg>',
 fav:'<svg class="hy-fi" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 3 6.1 6.7 1-4.8 4.7 1.1 6.6-6-3.1-6 3.1 1.1-6.6L2.3 9.9l6.7-1Z"/></svg>'};

async function landing($){
 let idx;
 try{idx=await index()}catch(e){
  $.innerHTML=shell(`<div class="ve"><div class="c">${svg('h_music',30)}</div>مش قادر أفتح التماجيد دلوقتي<br>جرّب تاني بعد شوية.</div>`);return;
 }
 const counts={};
 idx.forEach(e=>counts[e.l]=(counts[e.l]||0)+1);
 const revN=idx.filter(e=>e.rv&&!isRvDone(e.i)).length;
 const chips=L.filter(l=>counts[l]).map(l=>
  `<button type="button" class="hy-c" data-l="${l}" aria-pressed="false">${LT[l]||l}</button>`).join('');
 $.innerHTML=shell(`
  <div class="hy-bar">
   <label class="hy-q">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg>
    <input id="hyq" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="ابحث باسم القديس أو الشهيد ..." aria-label="ابحث باسم القديس أو الشهيد">
    <button type="button" class="hy-mic" id="hymic" aria-label="ابحث بالصوت">${MIC}</button>
   </label>
   <div class="hy-strip">
    <button type="button" class="hy-ar" data-step="-1" aria-label="حروف تالية"><svg class="hy-arv" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="hy-abc" id="hyabc" role="group" aria-label="ترتيب أبجدي بالحرف">${chips}</div>
    <button type="button" class="hy-ar" data-step="1" aria-label="حروف سابقة"><svg class="hy-arv" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
   </div>
   <div class="hy-quick" role="group" aria-label="قوايم التماجيد">
    <button type="button" class="hy-qb" data-m="all">${IC.all}<span>جميع التماجيد</span></button>
    <button type="button" class="hy-qb" data-m="recent">${IC.rec}<span>الأخيرة</span></button>
    <button type="button" class="hy-qb" data-m="fav">${IC.fav}<span>المفضلة</span></button>
   </div>
   <div class="hy-meta"><span id="hyc"></span><span class="hy-mr"><a class="hy-rvb" href="#/hymns/review">يحتاج مراجعة<span class="hy-rvn">${num(revN)}</span></a><button type="button" class="hy-clear" id="hyclear" hidden>مسح البحث</button></span></div>
  </div>
  <div id="hyout"></div>`);
 gold($);
 const out=$.querySelector('#hyout');
 const q=$.querySelector('#hyq');
 const clear=$.querySelector('#hyclear');
 const meta=$.querySelector('#hyc');
 const chipsEls=[...$.querySelectorAll('.hy-c')];
 const qbs=[...$.querySelectorAll('.hy-qb')];
 let letter='',term='',mode='';
 const byId=id=>idx.find(e=>e.i===id);
 const draw=()=>{
  let items=idx,grouped=false;
  if(mode==='recent'){items=store(RK).map(byId).filter(Boolean);grouped=false}
  else if(mode==='fav'){items=store(FK).map(byId).filter(Boolean);grouped=false}
  else if(letter){items=idx.filter(e=>e.l===letter);grouped=true}
  else if(term){const t=N(term);items=idx.filter(e=>N(e.t).includes(t)||N(e.n).includes(t)||N(e.s).includes(t));grouped=false}
  else{items=SUG.map(byId).filter(Boolean)}
  const head=!letter&&!term&&!mode?`<div class="hy-sh"><span>${svg('h_music',18)} التماجيد المقترحة</span></div>`:'';
  if(mode==='recent'&&!items.length)out.innerHTML=head+`<div class="ve"><div class="c">${svg('h_music',30)}</div>لسه مفتحتش أي مديحة</div>`;
  else if(mode==='fav'&&!items.length)out.innerHTML=head+`<div class="ve"><div class="c">${svg('h_music',30)}</div>لسه مضفتش مدايح للمفضلة<br>افتح أي مديحة ودوس النجمة</div>`;
  else out.innerHTML=head+listHTML(items,grouped);
  const n=items.length;
  if(mode==='recent')meta.textContent=`${num(n)} مديحة أخيرة`;
  else if(mode==='fav')meta.textContent=`${num(n)} في المفضلة`;
  else if(term||letter)meta.textContent=`${num(n)} من ${num(idx.length)} مديحة`;
  else meta.textContent='';
  clear.hidden=!(term||letter||mode);
  chipsEls.forEach(b=>{
   const on=b.dataset.l===letter&&!mode;
   b.setAttribute('aria-pressed',String(on));
   if(on)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
  });
  qbs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode)));
 };
 q.addEventListener('input',()=>{term=q.value.trim();if(term){letter='';mode=''}draw()});
 clear.addEventListener('click',()=>{term='';letter='';mode='';q.value='';draw();q.focus()});
 chipsEls.forEach(b=>b.addEventListener('click',()=>{
  mode='';
  letter=letter===b.dataset.l?'':b.dataset.l;
  draw();
  if(letter){const h=out.querySelector('.hy-l');if(h)h.scrollIntoView({block:'nearest'})}
  else window.scrollTo({top:0,behavior:'smooth'});
 }));
 const strip=$.querySelector('#hyabc');
 [...$.querySelectorAll('.hy-ar')].forEach(b=>b.addEventListener('click',()=>{
  strip.scrollBy({left:Number(b.dataset.step)*160,behavior:'smooth'});
 }));
 qbs.forEach(b=>b.addEventListener('click',()=>{
  mode=mode===b.dataset.m?'':b.dataset.m;
  if(mode){letter='';term='';q.value=''}
  draw();
 }));
 const mic=$.querySelector('#hymic');
 mic.addEventListener('click',()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){mic.classList.add('hy-micno');setTimeout(()=>mic.classList.remove('hy-micno'),1200);return}
  try{
   const r=new SR();r.lang='ar-EG';r.interimResults=false;r.maxAlternatives=1;
   mic.classList.add('hy-micon');
   r.onresult=ev=>{const t=(ev.results[0][0].transcript||'').trim();if(t){q.value=t;term=t;letter='';mode='';draw()}};
   r.onend=()=>mic.classList.remove('hy-micon');
   r.onerror=()=>mic.classList.remove('hy-micon');
   r.start();
  }catch(e){mic.classList.remove('hy-micon')}
 });
 draw();
 window.scrollTo(0,0);
}

function verseLine(row){
 let ref=false;
 const parts=row.map(c=>{
  let t=c.trim();
  if(/^\+/.test(t)){ref=true;t=t.replace(/^\+\s*/,'');}
  return t.replace(/\s*\+\s*/g,' ');
 }).filter(Boolean);
 return {t:parts.join(' ').replace(/\s+/g,' ').trim(),ref};
}

async function reader($,id){
 let d;
 try{d=await praise(id)}catch(e){location.replace('#/hymns');return}
 pushRecent(id);
 const lines=d.rows.map(verseLine).filter(x=>x.t);
 const body=lines.map(x=>x.ref
  ?`<p class="hy-v hy-r"><span class="hy-m" aria-hidden="true">❧</span>${E(x.t)}</p>`
  :`<p class="hy-v">${E(x.t)}</p>`).join('');
 const full=T(d.t), short=(full.split('—')[0]||full).trim();
 const fav=isFav(id);
 $.innerHTML=banner(short,'#/hymns',undefined,ART[TH()])+`
  <div class="hy-head">
   <a class="hy-bk" href="#/hymns" aria-label="رجوع للتماجيد"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></a>
   <button type="button" class="hy-favb${fav?' on':''}" id="hyfav" aria-pressed="${fav?'true':'false'}" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg></button>
   ${full!==short?`<h2 class="hy-t">${E(full)}</h2>`:''}
   ${d.s?`<div class="hy-sub">${E(d.s)}</div>`:''}
   <div class="hy-n">${num(lines.length)} بيت</div>
   ${(d.rv&&!isRvDone(id))?`<div class="hy-rvw"><b>يحتاج مراجعة</b> — النص ده محتاج مراجعة قبل الاعتماد عليه.</div>`:''}
  </div>
  <div class="hy-read" dir="rtl">${body}</div>
  <div class="hy-foot"><a class="hy-back" href="#/hymns">كل التماجيد</a></div>`;
 gold($);
 const fb=$.querySelector('#hyfav');
 fb.addEventListener('click',()=>{const on=toggleFav(id);fb.classList.toggle('on',on);fb.setAttribute('aria-pressed',String(on))});
 window.scrollTo(0,0);
}

async function review($){
 let idx;
 try{idx=await index()}catch(e){
  $.innerHTML=shell(`<div class="ve"><div class="c">${svg('h_music',30)}</div>مش قادر أفتح التماجيد دلوقتي<br>جرّب تاني بعد شوية.</div>`);return;
 }
 const all=idx.filter(e=>e.rv);
 let showDone=false;
 const CHK='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12.5l5 5L20 6.5"/></svg>';
 const row=(e,done)=>{
  const sub=e.s?`<i>${E(e.s)}</i>`:'';
  return `<div class="hy-iw"><a class="hy-i" href="#/hymns/${E(e.i)}">${monogram(e)}<span class="hy-ib"><b>${E(T(e.t))}</b>${sub}</span><span class="hy-ch" aria-hidden="true">›</span></a><button type="button" class="hy-ok${done?' on':''}" data-ok="${E(e.i)}" data-on="${done?0:1}" aria-pressed="${done}" aria-label="${done?'إرجاع للمراجعة':'تمت المراجعة'}">${CHK}</button></div>`;
 };
 const grouped=(list,done)=>{
  if(!list.length)return '';
  let out='',cur='';
  for(const e of list){
   if(e.l!==cur){cur=e.l;out+=`</div><h4 class="hy-l" id="hy-l-${cur}">${LT[cur]||cur}</h4><div class="hy-list">`;}
   out+=row(e,done);
  }
  return `<div class="hy-groups">${out}</div>`.replace('<div class="hy-groups"></div>','');
 };
 const draw=()=>{
  const left=all.filter(e=>!isRvDone(e.i));
  const done=all.filter(e=>isRvDone(e.i));
  const body=showDone
   ? (done.length?grouped(done,true):`<div class="ve"><div class="c">${svg('h_music',30)}</div>لسه مفيش مديحة اتعلّمت إنها اتمراجعت</div>`)
   : (left.length?grouped(left,false):`<div class="ve"><div class="c">${svg('h_music',30)}</div>خلصت مراجعة كل المدائح هنا<br>ابعتلنا اللي لقيته وأحنا نظبطه</div>`);
  $.innerHTML=banner('يحتاج مراجعة','#/hymns',undefined,ART[TH()])+`
  <div class="hy-head hy-rvh">
   <h2 class="hy-t">مدائح محتاجة مراجعة</h2>
   <div class="hy-sub">${num(left.length)} مديحة محتاجة مراجعة</div>
   <div class="hy-n">اقرأها واحدة واحدة، ولو لقيت مديحة مكررة قول لنا نحذفها.</div>
   ${done.length?`<button type="button" class="hy-rvt" id="hyrvt" aria-pressed="${showDone}">${showDone?'رجوع لقايمة المراجعة':'تمت مراجعتها'} <span>${num(done.length)}</span></button>`:''}
  </div>
  ${body}
  <div class="hy-foot"><a class="hy-back" href="#/hymns">كل التماجيد</a></div>`;
  gold($);
  const t=$.querySelector('#hyrvt');
  if(t)t.addEventListener('click',()=>{showDone=!showDone;draw();window.scrollTo(0,0)});
  $.querySelectorAll('[data-ok]').forEach(b=>b.addEventListener('click',ev=>{
   ev.preventDefault();ev.stopPropagation();
   const id=b.getAttribute('data-ok'),on=b.getAttribute('data-on')==='1';
   setRvDone(id,on);
   if(on)showDone=false;
   draw();
  }));
 };
 draw();
 window.scrollTo(0,0);
}

async function render($,p){
 if(p&&p[1]==='review')return review($);
 if(p&&p[1])return reader($,p[1]);
 return landing($);
}
const _ap=document.getElementById('app');
if(_ap)new MutationObserver(markNav).observe(_ap,{childList:true,subtree:true});
return {render};
})();
