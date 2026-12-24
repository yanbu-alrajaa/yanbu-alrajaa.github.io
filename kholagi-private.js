// Notes and markers stay on this device. v1 is kept intact for rollback.
const KH_KEY='yr.kholagi.v1', KH_STORE='yr.kholagi.v2';
const KH_NAMES={basil:'القداس الباسيلي',gregory:'القداس الغريغوري',cyril:'القداس الكيرلسي'};
const KH_COLORS=[['teal','أخضر مائي'],['blue','أزرق'],['rose','وردي']];
const KH_ICON=path=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${path}</svg>`;
const KH_PEN=KH_ICON('<path d="M5 3h14v13l-5 5H5zM8 8h8M8 12h6m0 9v-5h5"/>');
const KH_BOOK=KH_ICON('<path d="M5 19a2 2 0 0 1 2-2h12V3H7a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h12v-4M9 7h6m-6 4h5"/>');
const KH_LOCK=KH_ICON('<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/>');
let khRite=null,khMode='',khPending=null,khDialog=null,khObserver=null,khFocus=null,khRoot=null,khById=new Map(),khByLine=new WeakMap(),khHeld=null,khSuppress=0,khToastTimer;
const khObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
function khReadKey(key){try{const x=JSON.parse(localStorage.getItem(key)||'{}');return khObject(x)?x:{}}catch{return {}}}
function khRead(){const s=khReadKey(KH_STORE);return {entries:khObject(s.entries)?s.entries:{},moved:khObject(s.moved)?s.moved:{}};}
function khWrite(s){try{localStorage.setItem(KH_STORE,JSON.stringify(s));return true}catch{return false}}
const khPlain=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();
const khBare=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'');
// Same fingerprints as v1 for looking up both display variants. New keys are namespaced.
const khKey=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;}return `${s.length}-${(a>>>0).toString(36)}-${(b>>>0).toString(36)}`;};
const khPreview=(s,n=135)=>s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…';
function khNodes(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(w.nextNode())nodes.push(w.currentNode);return nodes;}
const khCanonical=node=>window.YRS?.originalText?.(node)??node.nodeValue;
const khFull=el=>el?khNodes(el).map(khCanonical).join(''):'';
function khBuildIndex(){
 const ids=new Map(),found=new WeakMap(),seen=new Map(),legacy=[new Map(),new Map()];
 const old=khReadKey(KH_KEY),s=khRead();let changed=false;
 for(const line of khRoot.querySelectorAll('.basil-ar')){
  const sec=line.closest('.basil-sect[data-sid]');if(!sec||line.closest('.reading-content,.office-reading-review'))continue;
  const raw=khFull(line),quote=khPlain(raw);if(!quote)continue;
  const detail=line.closest('details'),summary=khFull(detail?.querySelector('summary'));
  const branch=detail?.dataset.season||khBare(khPlain(summary));
  const sid=sec.dataset.sid,stem=['k2',khRite,sid,khKey(branch+'|'+khBare(quote))].join(':');
  const n=(seen.get(stem)||0)+1;seen.set(stem,n);
  const id=stem+':'+n,part=khPlain(khFull(sec.querySelector('h3')));
  const item={id,rite:khRite,sid,part,quote:khPreview(quote),line};ids.set(id,item);found.set(line,item);
  for(const v of [0,1]){
   const f=t=>v?khBare(t):t;
   const verse=khPlain(f(raw)),d=f(summary).trim();
   const k=[khRite,sid,khKey(d+'|'+verse)].join(':');
   const arr=legacy[v].get(k)||[];arr.push({item,quote:khPreview(verse)});legacy[v].set(k,arr);
  }
 }
 // Only a unique, same-rite, same-section match whose original quote agrees can move.
 // Repeated fingerprints or multiple possible variants stay readable in the list, unattached.
 const owners=new Map();
 for(const [key,x] of Object.entries(old)){
  if(s.moved[key]||!khObject(x)||x.id!==key||x.rite!==khRite||typeof x.quote!=='string')continue;
  const cut=key.lastIndexOf(':'),stem=key.slice(0,cut),n=Number(key.slice(cut+1));
  if(n!==1)continue;
  const candidates=legacy.map(m=>m.get(stem)||[]);
  if(candidates.some(rows=>rows.length>1))continue;
  const matches=new Map(candidates.flat().filter(r=>r.item.sid===x.sid&&r.quote===x.quote).map(r=>[r.item.id,r.item]));
  if(matches.size!==1)continue;
  const item=matches.values().next().value, group=owners.get(item.id)||[];
  group.push({key,x,item});owners.set(item.id,group);
 }
 for(const group of owners.values()){
  if(group.length!==1)continue;
  const {key,x,item}=group[0];if(s.entries[item.id])continue;
  const note=typeof x.note==='string'?x.note:'';
  const legacyColor=['gold','sage','rose'].includes(x.color)?x.color:'';
  s.entries[item.id]={...khMeta(item),note,open:false,noteColor:x.color==='sage'?'teal':x.color==='rose'?'rose':'teal',legacyColor,date:Number(x.date)||0};
  s.moved[key]=true;changed=true;
 }
 if(changed)khWrite(s);
 khById=ids;khByLine=found;
 for(const item of ids.values())if(!item.line.dataset.khReady)khWrap(item.line);
}
const khMeta=({id,rite,sid,part,quote})=>({id,rite,sid,part,quote});
// The selected unit is a written sentence, or a source segment if it has no punctuation.
function khWrap(line){
 let i=0;
 for(const node of khNodes(line)){
  const source=khCanonical(node);if(!source.trim())continue;
  const chunks=source.match(/[^.!?؟؛…]+[.!?؟؛…]*|[.!?؟؛…]+/gu)||[source];
  const f=document.createDocumentFragment();
  for(const chunk of chunks){
   if(!chunk.trim()){f.append(document.createTextNode(chunk));continue;}
   const e=document.createElement('span');e.className='kh-sentence';e.dataset.khSentence=String(i++);e.textContent=chunk;f.append(e);
  }
  node.replaceWith(f);
 }
 line.dataset.khReady='1';
 // Keep the settings layer's original text mapping for both tashkeel views.
 if(localStorage.yrdt==='1')window.YRS?.applyTashkeel?.(line);
}
function khUpdate(item,change){
 const s=khRead();
 if(item.orphan){
  const old=khReadKey(KH_KEY)[item.id];const x=s.entries[item.id]||old;
  if(!x)return false;
  const row={...x,legacyColor:x.legacyColor??x.color,orphan:true,...change,date:Date.now()};
  if(row.note||row.marker||row.legacyColor||row.highlights?.length)s.entries[item.id]=row;else delete s.entries[item.id];
  s.moved[item.id]=true;
 }else{
  const x={...khMeta(item),...s.entries[item.id],...change,date:Date.now()};
  if(x.note||x.marker||x.legacyColor||x.highlights?.length)s.entries[item.id]=x;else delete s.entries[item.id];
 }
 return khWrite(s);
}
const khSet=(el,key,value)=>{if(value)el.dataset[key]=value;else delete el.dataset[key];};
const khUsableColor=x=>KH_COLORS.some(([k])=>k===x)?x:'teal';
function khPaint(){
 const {entries}=khRead();
 for(const item of khById.values()){
  const {id,line}=item,x=entries[id]||{},bubble=line.nextElementSibling?.classList.contains('kh-bubble')?line.nextElementSibling:null;
  khSet(line,'khLegacy',x.legacyColor);khSet(line,'khMarker',x.marker?'1':'');
  khSet(line,'khNote',x.note?'1':'');khSet(line,'khNoteColor',x.note?khUsableColor(x.noteColor):'');
  khSet(line,'khNoteOpen',x.note&&x.open?'1':'');
  if(x.note||khMode==='note'||khMode==='marker'){line.tabIndex=0;line.setAttribute('role','button');}else{line.removeAttribute('tabindex');line.removeAttribute('role');}
  if(x.note){line.setAttribute('aria-expanded',String(!!x.open));if(x.open)line.setAttribute('aria-controls',id+'-note');else line.removeAttribute('aria-controls');}
  else{line.removeAttribute('aria-expanded');line.removeAttribute('aria-controls');}
  for(const e of line.querySelectorAll('.kh-sentence'))e.classList.toggle('kh-gold',Array.isArray(x.highlights)&&x.highlights.includes(+e.dataset.khSentence));
  if(!x.note||!x.open){bubble?.remove();continue;}
  const el=bubble||khMakeBubble(item);const c=khUsableColor(x.noteColor);
  khSet(el,'khNoteColor',c);
  const text=el.querySelector('.kh-bubble-text');if(text.dataset.value!==x.note){text.dataset.value=x.note;text.textContent=x.note;}
  for(const b of el.querySelectorAll('[data-kh-choice]'))b.setAttribute('aria-pressed',String(b.dataset.khChoice===c));
 }
}
function khMakeBubble(item){
 const {id,line}=item,el=document.createElement('aside');el.className='kh-bubble';el.id=id+'-note';el.setAttribute('aria-labelledby',id+'-title');
 el.innerHTML=`<div class="kh-bubble-head"><strong>ملاحظتك</strong><div class="kh-dots" role="group" aria-label="لون الملاحظة">${KH_COLORS.map(([k,n])=>`<button type="button" data-kh-choice="${k}" data-kh-note-color="${k}" aria-label="${n}" aria-pressed="false"></button>`).join('')}</div><button type="button" class="kh-bubble-close" aria-label="إغلاق الملاحظة">×</button></div><div class="kh-bubble-scroll"><button type="button" class="kh-bubble-text" dir="auto"></button></div><small>${KH_PEN} اضغط على نص الملاحظة للتعديل</small>`;
 el.querySelector('strong').id=id+'-title';
 line.after(el);el.querySelector('.kh-bubble-close').onclick=()=>{if(khUpdate(item,{open:false})){khPaint();line.focus({preventScroll:true});}else khNotify('مش قادرين نحفظ التغيير.');};
 el.querySelector('.kh-bubble-text').onclick=()=>khEditor(item);
 for(const b of el.querySelectorAll('[data-kh-choice]'))b.onclick=()=>{if(khUpdate(item,{noteColor:b.dataset.khChoice}))khPaint();else khNotify('مش قادرين نحفظ اللون.');};
 return el;
}
function khReveal(item){requestAnimationFrame(()=>{const el=document.getElementById(item.id+'-note');if(!el)return;const end=document.querySelector('.app-nav')?.getBoundingClientRect().top||innerHeight;const top=$.querySelector('.basil-sticky')?.getBoundingClientRect().bottom||0;const r=el.getBoundingClientRect();if(r.bottom>end-12)scrollBy(0,Math.min(r.bottom-end+12,Math.max(0,r.top-top-13)));});}
function khNotify(text){const t=$.querySelector('.kh-toast');if(!t)return;clearTimeout(khToastTimer);t.textContent=text;t.hidden=false;khToastTimer=setTimeout(()=>t.hidden=true,2700);}
function khSelect(mode=''){
 if(khMode==='copy'&&mode!=='copy')window.getSelection()?.removeAllRanges();
 khMode=mode;khHeld=null;$.classList.toggle('kh-selecting',mode==='note'||mode==='marker');$.classList.toggle('kh-copying',mode==='copy');
 const b=$.querySelector('.kh-note-plus');if(!b)return;b.innerHTML=mode==='note'?'+':KH_PEN;b.setAttribute('aria-pressed',String(mode==='note'));
 const tip=$.querySelector('.kh-hint');tip.hidden=!mode;tip.querySelector('span').textContent={note:'اضغط على المقطع اللي عايز تضيف له ملاحظة',marker:'اضغط على المقطع اللي عايز تحط عنده ماركر',copy:'اضغط مطوّل لتحديد النص ونسخه. اضغط «إلغاء» لما تخلص.'}[mode]||'';
 khPaint();
}
const khPrivacy=()=>`<p class="kh-privacy">${KH_LOCK}<span>ملاحظاتك وعلاماتك على الجهاز ده بس، من غير حساب.</span></p>`;
function khClose(){if(khDialog?.open)khDialog.close();}
function khSheet(title,sub,body){if(!khDialog){khDialog=document.createElement('dialog');khDialog.className='kh-sheet';khDialog.dir='rtl';khDialog.setAttribute('aria-labelledby','kh-sheet-title');document.body.append(khDialog);khDialog.addEventListener('close',()=>{document.documentElement.classList.remove('kh-open');if(khFocus?.isConnected)khFocus.focus({preventScroll:true});});khDialog.onclick=e=>{if(e.target===khDialog){const r=khDialog.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)khClose();}};}if(!khDialog.open)khFocus=document.activeElement;khDialog.innerHTML=`<div class="kh-grip" aria-hidden="true"></div><header class="kh-head"><div><h2 id="kh-sheet-title">${title}</h2><p>${sub}</p></div><button type="button" class="kh-close" aria-label="إغلاق" autofocus>×</button></header>${body}`;khDialog.querySelector('.kh-close').onclick=khClose;if(!khDialog.open){document.documentElement.classList.add('kh-open');khDialog.showModal();}return khDialog;}
function khEditor(item,back=null){
 const state=khRead(),row=state.entries[item.id]||(item.orphan?khReadKey(KH_KEY)[item.id]:null)||{},old=!!row.note;
 const d=khSheet(old?'عدّل الملاحظة':'ملاحظة جديدة',esc(KH_NAMES[item.rite]+' · '+item.part),`<blockquote class="kh-quote">${esc(item.quote)}</blockquote><label class="kh-note-label" for="kh-note">ملاحظتك</label><textarea id="kh-note" dir="auto" rows="3" maxlength="1500" placeholder="اكتب ملاحظتك هنا…"></textarea><div class="kh-actions"><button type="button" class="kh-primary kh-save">${old?'احفظ التعديل':'احفظ الملاحظة'}</button><button type="button" class="kh-cancel">إلغاء</button>${old?'<button type="button" class="kh-delete kh-note-remove">حذف الملاحظة</button>':''}</div><p class="kh-message" role="status" hidden></p>${khPrivacy()}`);
 const field=d.querySelector('textarea');field.value=row.note||'';
 const stop=()=>back?khList('notes',back.query,back.allowAdd):khClose();
 const err=text=>{const n=d.querySelector('.kh-message');n.textContent=text;n.hidden=false;};
 d.querySelector('.kh-cancel').onclick=stop;
 const remove=d.querySelector('.kh-note-remove');
 if(remove)remove.onclick=()=>{
  if(remove.dataset.confirm!=='1'){remove.dataset.confirm='1';remove.textContent='أكد الحذف';err('هتتحذف الملاحظة بس. أي ماركر أو تظليل هيفضل زي ما هو.');return;}
  if(!khUpdate(item,{note:'',open:false,noteColor:''})){err('مش قادرين نحذف الملاحظة دلوقتي.');return;}
  khPaint();stop();if(!back)khNotify('اتحذفت الملاحظة');
 };
 d.querySelector('.kh-save').onclick=()=>{
  const note=field.value.trim();if(!note){err('اكتب ملاحظة عشان تحفظها.');return;}
  if(!khUpdate(item,{note,open:old?!!row.open:true,noteColor:khUsableColor(row.noteColor)})){err('مش قادرين نحفظ على الجهاز. جرّب تاني.');return;}
  khPaint();stop();if(!back)khReveal(item);
 };
}
function khRows(){
 const {entries,moved}=khRead();
 const usable=x=>khObject(x)&&Object.hasOwn(KH_NAMES,x.rite)&&typeof x.id==='string'&&typeof x.quote==='string'&&typeof x.part==='string';
 const old=Object.entries(khReadKey(KH_KEY)).filter(([key,x])=>!moved[key]&&usable(x)).map(([,x])=>({...x,legacyColor:x.color,orphan:true}));
 return [...Object.values(entries).filter(usable),...old].sort((a,b)=>(+b.date||0)-(+a.date||0));
}
const khFindText=t=>khPlain(khBare(String(t??''))).toLocaleLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
function khList(tab='markers',query='',allowAdd=!!khRite){
 cd();khSelect();
 const isNotes=tab==='notes';
 const d=khSheet('خولاجيي الخاص','علاماتك وملاحظاتك في القداسات',`<div class="kh-tabs" role="group" aria-label="نوع المحفوظات"><button type="button" data-kh-tab="markers" aria-pressed="${!isNotes}">الماركرات</button><button type="button" data-kh-tab="notes" aria-pressed="${isNotes}">ملاحظاتي</button></div><input type="search" class="kh-search" aria-label="${isNotes?'دور في ملاحظاتك':'دور في الماركرات'}" placeholder="${isNotes?'دور في نص ملاحظاتك…':'دور بالقسم أو من نص المقطع…'}">${allowAdd&&!isNotes?'<div class="kh-actions"><button type="button" class="kh-primary kh-add">+ ماركر في القداس ده</button></div>':''}<div class="kh-list"></div><p class="kh-message" role="status" hidden></p>${khPrivacy()}`);
 const search=d.querySelector('.kh-search'),list=d.querySelector('.kh-list');search.value=query;
 for(const b of d.querySelectorAll('[data-kh-tab]'))b.onclick=()=>{if(b.dataset.khTab!==tab)khList(b.dataset.khTab,'',allowAdd);};
 const add=d.querySelector('.kh-add');if(add)add.onclick=()=>{khClose();khSelect('marker');};
 function draw(){
  const q=khFindText(search.value);
  const rows=khRows().filter(x=>isNotes?!!x.note:!!(x.marker||x.legacyColor||x.highlights?.length)).filter(x=>!q||khFindText([x.part,x.quote,x.note,KH_NAMES[x.rite]].join(' ')).includes(q));
  if(!rows.length){list.innerHTML=`<div class="kh-empty">${q?'مفيش نتائج للبحث ده.':isNotes?'لسه مفيش ملاحظات.':'لسه مفيش ماركرات أو تظليل.'}</div>`;return;}
  const order=[...new Set(rows.map(x=>x.rite))];
  list.innerHTML=order.map(rite=>`<section class="kh-group"><h3>${KH_NAMES[rite]}</h3>${rows.map((x,i)=>x.rite!==rite?'':`<article class="kh-item"><h4>${esc(x.part)}</h4><blockquote>${esc(x.quote)}</blockquote>${isNotes?`<p>${esc(x.note)}</p>`:x.marker?'':'<p class="kh-kind">تظليل</p>'}${x.orphan?'<p class="kh-orphan">المقطع القديم مش متاح في مكانه. المحفوظات لسه هنا.</p>':''}<div class="kh-item-actions">${!x.orphan?`<button type="button" data-kh-jump="${i}">ارجع للمقطع</button>`:''}${isNotes?`<button type="button" data-kh-edit="${i}">تعديل</button>`:''}<button type="button" class="kh-delete" data-kh-delete="${i}">حذف</button></div></article>`).join('')}</section>`).join('');
  for(const b of list.querySelectorAll('[data-kh-jump]'))b.onclick=()=>khJump(rows[+b.dataset.khJump]);
  for(const b of list.querySelectorAll('[data-kh-edit]'))b.onclick=()=>khEditor(rows[+b.dataset.khEdit],{query:search.value,allowAdd});
  for(const b of list.querySelectorAll('[data-kh-delete]'))b.onclick=()=>{
   if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='أكد الحذف';return;}
   const item=rows[+b.dataset.khDelete];
   const change=isNotes?{note:'',open:false}:item.marker?{marker:false}:{highlights:[],legacyColor:''};
   if(khUpdate(item,change)){khPaint();draw();}
   else{const m=d.querySelector('.kh-message');m.hidden=false;m.textContent='مش قادرين نحذف دلوقتي.';}
  };
 }
 search.oninput=draw;draw();
}
function khJump(item){khPending=item;khClose();if(khRite===item.rite)khFinishJump();else location.hash='#/lit/'+item.rite;}
function khFinishJump(){
 if(!khPending||khPending.rite!==khRite)return;
 const mark=khPending;khPending=null;
 const found=khById.get(mark.id);
 if(!found){khNotify('المقطع مش موجود في مكانه. المحفوظات لسه في خولاجيي الخاص.');return;}
 for(let p=found.line.parentElement;p&&p!==khRoot;p=p.parentElement)if(p.tagName==='DETAILS'){if(p.matches('.seasonal-slot')&&!p.open)litSeasonOpenOnly(p);else p.open=true;}
 litSeasonScroll(found.line,13);found.line.classList.add('kh-jumped');setTimeout(()=>found.line.classList.remove('kh-jumped'),1600);
}
function khPick(e){
 const line=e.target.closest('.basil-ar'),item=line&&khByLine.get(line);
 if(!item||khMode==='copy'||!window.getSelection()?.isCollapsed)return;
 if(performance.now()<khSuppress&&e.detail){e.preventDefault();return;}
 if(khMode==='marker'){
  if(!khUpdate(item,{marker:true})){khNotify('مش قادرين نحفظ الماركر.');return;}
  khSelect();khNotify('اتحفظ الماركر');return;
 }
 if(khMode==='note'){khSelect();khEditor(item);return;}
 const {entries}=khRead(),row=entries[item.id];if(!row?.note)return;
 const open=!row.open;
 if(khUpdate(item,{open})){khPaint();if(open)khReveal(item);}
 else khNotify('مش قادرين نحفظ التغيير.');
}
function khToggleGold(item,sentence){
 const s=khRead(),old=s.entries[item.id];
 const highlights=new Set(Array.isArray(old?.highlights)?old.highlights:[]);
 if(highlights.has(sentence))highlights.delete(sentence);else highlights.add(sentence);
 if(khUpdate(item,{highlights:[...highlights]}))khPaint();else khNotify('مش قادرين نحفظ التظليل.');
}
function khGestures(root){
 root.addEventListener('pointerdown',e=>{
  if(khHeld){khHeld=null;return;}
  if(khMode==='copy'||!e.isPrimary||e.button!==0||!window.getSelection()?.isCollapsed)return;
  const target=e.target.closest('.kh-sentence');if(!target)return;
  const item=khByLine.get(target.closest('.basil-ar'));if(!item)return;
  khHeld={id:e.pointerId,x:e.clientX,y:e.clientY,sc:scrollY,at:performance.now(),mode:khMode,item,n:+target.dataset.khSentence};
 },{passive:true});
 root.addEventListener('pointermove',e=>{if(khHeld?.id===e.pointerId&&Math.hypot(e.clientX-khHeld.x,e.clientY-khHeld.y)>10)khHeld=null;},{passive:true});
 root.addEventListener('pointercancel',()=>khHeld=null,{passive:true});
 root.addEventListener('pointerup',e=>{
  if(khHeld?.id!==e.pointerId)return;const h=khHeld;khHeld=null;
  if(khMode!==h.mode||!h.item.line.isConnected||!window.getSelection()?.isCollapsed||Math.abs(scrollY-h.sc)>4||performance.now()-h.at<510||Math.hypot(e.clientX-h.x,e.clientY-h.y)>10)return;
  khSuppress=performance.now()+650;if(!khMode)khToggleGold(h.item,h.n);
 });
 root.addEventListener('contextmenu',e=>{if(khMode!=='copy'&&e.target.closest('.basil-ar[data-kh-ready]'))e.preventDefault();});
 root.addEventListener('click',khPick);
 root.addEventListener('keydown',e=>{
  const line=e.target.closest('.basil-ar');if(!line||e.target!==line)return;
  if(e.key==='Escape'&&khMode){e.preventDefault();khSelect();return;}
  if((e.key==='Enter'||e.key===' ')&&line.getAttribute('role')==='button'){e.preventDefault();line.click();}
 });
}
function khRoute(rite){
 khObserver?.disconnect();khSelect();if(khDialog?.open)khClose();
 khRite=Object.hasOwn(KH_NAMES,rite)?rite:null;khRoot=null;khById=new Map();khByLine=new WeakMap();khSuppress=0;
 if(!khRite){
  if(nz(location.hash)==='#/lit'&&!$.querySelector('.kh-entry')){
   const b=document.createElement('button');b.type='button';b.className='kh-entry';b.innerHTML=`${KH_BOOK}<span><b>خولاجيي الخاص</b><small>ملاحظاتي وعلاماتي في القداسات</small></span><span aria-hidden="true">‹</span>`;b.onclick=()=>khList('markers','',false);$.querySelector('.banner')?.after(b);
  }
  return;
 }
 const tools=$.querySelector('.basil-tools');khRoot=$.querySelector('.basil-draft');if(!tools||!khRoot)return;
 tools.classList.add('kh-tools');tools.querySelectorAll('.lit-size')[1].insertAdjacentHTML('afterend',`<button type="button" class="kh-note-plus" aria-label="إضافة ملاحظة" aria-pressed="false">${KH_PEN}</button>`);
 tools.insertAdjacentHTML('afterend','<div class="kh-hint" hidden><span role="status"></span><button type="button">إلغاء</button></div>');
 $.insertAdjacentHTML('beforeend','<div class="kh-toast" role="status" hidden></div>');
 tools.querySelector('.kh-note-plus').onclick=()=>khSelect(khMode==='note'?'':'note');$.querySelector('.kh-hint button').onclick=()=>khSelect();
 const title=DP.querySelector('h4');if(title){
  title.insertAdjacentHTML('afterend',`<div class="kh-sections"><button type="button" class="kh-private">${KH_BOOK} خولاجيي الخاص</button><button type="button" class="kh-copy">تحديد النص للنسخ</button></div>`);
  DP.querySelector('.kh-private').onclick=()=>khList();DP.querySelector('.kh-copy').onclick=()=>{cd();khSelect('copy');};
 }
 khBuildIndex();khGestures(khRoot);khPaint();khFinishJump();
 khObserver=new MutationObserver(rows=>{if(rows.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.basil-ar')||n.querySelector('.basil-ar'))))){khBuildIndex();khPaint();}});
 khObserver.observe(khRoot,{subtree:true,childList:true});
}
