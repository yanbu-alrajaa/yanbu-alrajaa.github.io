window.YBHymns=(()=>{
const V='320';
const L=['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
const LT={ا:'أ',ه:'هـ',و:'و',ي:'ي'};
let IDX=null;
const CACHE=new Map();
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const N=s=>String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه')
 .replace(/\s+/g,' ').trim();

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

const T=s=>String(s).replace(/\s*-\s*/g,' — ').replace(/\s*—\s*$/,'').trim();
function itemHTML(e){
 const sub=e.s?`<i>${E(e.s)}</i>`:'';
 const rv=e.rv?`<span class="hy-rv">يحتاج مراجعة</span>`:'';
 return `<a class="hy-i" href="#/hymns/${E(e.i)}"><b>${E(T(e.t))}</b>${sub}${rv}</a>`;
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

function shell(body){
 return banner('تماجيد وترانيم','#/')+body;
}

async function landing($){
 let idx;
 try{idx=await index()}catch(e){
  $.innerHTML=shell(`<div class="ve"><div class="c">${svg('h_music',30)}</div>مش قادر أفتح التماجيد دلوقتي<br>جرّب تاني بعد شوية.</div>`);return;
 }
 const counts={};
 idx.forEach(e=>counts[e.l]=(counts[e.l]||0)+1);
 const chips=L.map(l=>counts[l]
  ?`<button type="button" class="hy-c" data-l="${l}" aria-pressed="false">${LT[l]||l}<span class="hy-cn">${num(counts[l])}</span></button>`
  :`<button type="button" class="hy-c hy-off" disabled aria-disabled="true">${LT[l]||l}</button>`).join('');
 $.innerHTML=shell(`
  <div class="hy-bar">
   <label class="hy-q">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg>
    <input id="hyq" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="ابحث باسم القديس أو الشهيد" aria-label="ابحث باسم القديس أو الشهيد">
   </label>
   <div class="hy-abc" role="group" aria-label="ترتيب أبجدي بالحرف">${chips}</div>
   <div class="hy-meta"><span id="hyc">${num(idx.length)} مديحة</span><span class="hy-mr"><a class="hy-rvb" href="#/hymns/review">يحتاج مراجعة<span class="hy-rvn">${num(idx.filter(e=>e.rv).length)}</span></a><button type="button" class="hy-clear" id="hyclear" hidden>مسح البحث</button></span></div>
  </div>
  <div id="hyout"></div>`);
 const out=$.querySelector('#hyout');
 const q=$.querySelector('#hyq');
 const clear=$.querySelector('#hyclear');
 const meta=$.querySelector('#hyc');
 const chipsEls=[...$.querySelectorAll('.hy-c')];
 let letter='',term='';
 const draw=()=>{
  let items=idx;
  if(letter)items=items.filter(e=>e.l===letter);
  if(term){const t=N(term);items=items.filter(e=>N(e.t).includes(t)||N(e.n).includes(t)||N(e.s).includes(t));}
  out.innerHTML=listHTML(items,!letter&&!term);
  meta.textContent=term||letter?`${num(items.length)} من ${num(idx.length)} مديحة`:`${num(idx.length)} مديحة`;
  clear.hidden=!(term||letter);
  chipsEls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===letter)));
 };
 q.addEventListener('input',()=>{term=q.value.trim();if(term)letter='';draw()});
 clear.addEventListener('click',()=>{term='';letter='';q.value='';draw();q.focus()});
 chipsEls.forEach(b=>b.addEventListener('click',()=>{
  letter=letter===b.dataset.l?'':b.dataset.l;
  draw();
  if(letter){const h=out.querySelector('.hy-l');if(h)h.scrollIntoView({block:'nearest'})}
  else window.scrollTo({top:0,behavior:'smooth'});
 }));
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
 try{d=await praise(id)}catch(e){
  location.replace('#/hymns');return;
 }
 const lines=d.rows.map(verseLine).filter(x=>x.t);
 const body=lines.map(x=>x.ref
  ?`<p class="hy-v hy-r"><span class="hy-m" aria-hidden="true">❧</span>${E(x.t)}</p>`
  :`<p class="hy-v">${E(x.t)}</p>`).join('');
 const full=T(d.t), short=(full.split('—')[0]||full).trim();
 $.innerHTML=banner(short,'#/hymns')+`
  <div class="hy-head">
   ${full!==short?`<h2 class="hy-t">${E(full)}</h2>`:''}
   ${d.s?`<div class="hy-sub">${E(d.s)}</div>`:''}
   <div class="hy-n">${num(lines.length)} بيت</div>
   ${d.rv?`<div class="hy-rvw"><b>يحتاج مراجعة</b> — النص ده منقول من موقع تكلا ولسه محتاج مراجعة.</div>`:''}
  </div>
  <div class="hy-read" dir="rtl">${body}</div>
  <div class="hy-foot"><a class="hy-back" href="#/hymns">كل التماجيد</a></div>`;
 window.scrollTo(0,0);
}

async function review($){
 let idx;
 try{idx=await index()}catch(e){
  $.innerHTML=shell(`<div class="ve"><div class="c">${svg('h_music',30)}</div>مش قادر أفتح التماجيد دلوقتي<br>جرّب تاني بعد شوية.</div>`);return;
 }
 const items=idx.filter(e=>e.rv);
 $.innerHTML=banner('يحتاج مراجعة','#/hymns')+`
  <div class="hy-head hy-rvh">
   <h2 class="hy-t">مدائح محتاجة مراجعة</h2>
   <div class="hy-sub">${num(items.length)} مديحة منقولة من موقع تكلا بنص مختلف عن اللي عندنا</div>
   <div class="hy-n">اقرأها واحدة واحدة، ولو لقيت مديحة عندنا بالفعل قول لنا نحذفها.</div>
  </div>
  ${listHTML(items,true)}
  <div class="hy-foot"><a class="hy-back" href="#/hymns">كل التماجيد</a></div>`;
 window.scrollTo(0,0);
}

async function render($,p){
 if(p&&p[1]==='review')return review($);
 if(p&&p[1])return reader($,p[1]);
 return landing($);
}
return {render};
})();
