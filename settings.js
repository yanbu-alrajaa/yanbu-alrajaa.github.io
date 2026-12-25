(function(){
const D=document.documentElement,L=localStorage;
const FS=[['صغير',.9],['عادي',1],['كبير',1.15],['كبير جدا',1.3],['ضخم',1.5]];
const FF=[['sys','الافتراضي (خط الجهاز)',''],['naskh','نسخ','Noto Naskh Arabic'],['amiri','أميري','Amiri'],['cairo','كايرو','Cairo'],['taj','تجوال','Tajawal']];
const TH=[['light','فاتح','☀','#fffdf6','#1d3f66'],['dark','داكن','☾','#11271e','#5c987d'],['passion','أسبوع الآلام','<svg width="27" height="27" style="stroke:#c9a24a;fill:none" viewBox="0 0 48 48" fill="none" stroke="#c9a24a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6V28M18 12H30"/><path d="M11 16V30M7 20H15"/><path d="M37 16V30M33 20H41"/><path d="M4 40Q14 28 24 31Q34 28 44 40Z" fill="#a9791f" fill-opacity=".35"/></svg>','#000000','#a9596a'],['resurrection','القيامة','<svg width="27" height="27" style="stroke:#c9a24a;fill:none" viewBox="0 0 48 48" fill="none" stroke="#c9a24a" stroke-width="2.2" stroke-linecap="round"><path d="M6 34H42"/><path d="M14 34A10 10 0 0 1 34 34Z" fill="#a9791f" fill-opacity=".4"/><path d="M11.2 31.7L6.3 30.9M13.6 26.2L9.6 23.3M18.2 22.4L15.9 17.9M24.0 21.0L24.0 16.0M29.8 22.4L32.1 17.9M34.4 26.2L38.4 23.3M36.8 31.7L41.7 30.9" stroke-width="1.8"/><path d="M24 4V16M19 8H29" stroke-width="2.4"/></svg>','#fffcf3','#c9a24a']];
let fl=0;
function loadFonts(){if(fl)return;fl=1;const k=document.createElement('link');k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400..700&family=Cairo:wght@400..800&family=Tajawal:wght@400;700;800&display=swap';document.head.appendChild(k)}
const get=()=>({th:TH.some(x=>x[0]===L.yrth)?L.yrth:'light',sz:Math.max(0,Math.min(4,L.yrsz==null?1:+L.yrsz)),b:L.fbold==='1',ff:FF.some(x=>x[0]===L.yrff)?L.yrff:'sys'});
function apply(){const s=get();
 D.setAttribute('data-th',s.th);
 D.style.setProperty('--fw',s.b?'700':'400');D.toggleAttribute('data-b',s.b);
 const z=FS[s.sz][1];D.style.setProperty('--z',z);
 const f=FF.find(x=>x[0]===s.ff);
 if(f[2]){loadFonts();D.style.setProperty('--ff',"'"+f[2]+"'");D.setAttribute('data-ff','1')}else{D.removeAttribute('data-ff')}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content={light:'#f8f4e8',dark:'#081912',passion:'#000000',resurrection:'#fffcf3'}[s.th];
}

const TSHR=/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,TST=/[\u064B-\u065F\u0670\u06D6-\u06ED]/,TSM=new WeakMap();
function tsAll(root){const on=L.yrdt==='1';const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const a=[];let n;while(n=w.nextNode())a.push(n);a.forEach(n=>{const pn=n.parentNode&&n.parentNode.nodeName;if(pn==='SCRIPT'||pn==='STYLE'||n.parentElement?.closest('.lit-reading-verses'))return;if(on){const v=n.nodeValue;if(TST.test(v)){TSM.set(n,v);n.nodeValue=v.replace(TSHR,'')}}else if(TSM.has(n)){n.nodeValue=TSM.get(n);TSM.delete(n)}})}
let tb=0;const mo=new MutationObserver(ms=>{if(L.yrdt!=='1'||tb)return;tb=1;ms.forEach(m=>m.addedNodes.forEach(a=>{if(a.nodeType===1)tsAll(a);else if(a.parentNode)tsAll(a.parentNode)}));tb=0});
function tsSet(v){L.yrdt=v?'1':'0';tsAll(document.body);document.querySelectorAll('.rdp .tsh').forEach(b=>b.textContent=v?'إظهار التشكيل':'إلغاء التشكيل');document.querySelectorAll('#g-ts button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===!!v))}
const tsInit=()=>{mo.observe(document.body,{childList:true,subtree:true});if(L.yrdt==='1')tsAll(document.body)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tsInit);else tsInit();
apply();

function vodSw(el){
 const sw=el.querySelector('#vsw'),nt=el.querySelector('#vnote');if(!sw)return;
const sh=el.querySelector('#vsh'),sb=el.querySelector('#vsub');
 if(sh){sh.innerHTML=vodOpts();const cur=L.vodH||'9';sh.value=cur;
  const lab=()=>{const o=sh.selectedOptions[0];if(sb)sb.textContent='استقبال آية اليوم كل يوم الساعة '+(o?o.text.replace(':٠٠',''):'٩')};lab();
  sh.onchange=()=>{L.vodH=sh.value;lab();if(L.vodOn==='1'&&typeof osLoad==='function'){osLoad().then(OS=>{try{if(OS.User.PushSubscription.optedIn)vodTags(OS,L.vodH)}catch(x){}}).catch(()=>{})}}}
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),sa=navigator.standalone||matchMedia('(display-mode: standalone)').matches,can='Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window;
 const show=m=>{nt.textContent=m;nt.style.display=m?'block':'none'};
 const set=v=>{sw.setAttribute('aria-checked',v?'true':'false');sw.classList.toggle('on',!!v)};
 set(L.vodOn==='1'&&can&&Notification.permission==='granted');
 if(L.vodOn==='1'&&can&&Notification.permission==='granted'&&typeof osLoad==='function'){osLoad().then(OS=>{try{set(!!OS.User.PushSubscription.optedIn)}catch(x){}}).catch(()=>{})}
 let busy=0;
 sw.onclick=async()=>{if(busy)return;busy=1;show('');const want=sw.getAttribute('aria-checked')!=='true';
  try{
   if(want){
    if(!can){show(ios&&!sa?'علشان توصلك الإشعارات: افتح البرنامج من أيقونته على الشاشة الرئيسية الأول.':'المتصفح ده مش بيدعم الإشعارات.');return}
    if(Notification.permission==='denied'){show('الإشعارات مقفولة للبرنامج. فعّلها من إعدادات الجهاز > الإشعارات.');return}
    const OS=await osLoad();if(Notification.permission==='default')await OS.Notifications.requestPermission();
    if(Notification.permission==='granted'){await OS.User.PushSubscription.optIn();L.vodOn='1';set(1);try{vodTags(OS,L.vodH||9)}catch(x){}}else{set(0)}
   }else{
    L.vodOn='0';set(0);
    if(typeof osLoad==='function'){const OS=await osLoad();await OS.User.PushSubscription.optOut()}
   }
  }catch(x){show('حصلت مشكلة. جرب تاني.')}finally{busy=0}
 };
}
function page(el){
 loadFonts();
 const s=get();
 const seg=(arr,cur,k)=>arr.map((x,i)=>`<button data-k="${k}" data-v="${i}" class="${i===cur?'on':''}">${x[0]}</button>`).join('');
 el.innerHTML=`<header class="yr-settings-hero"><h1>إعدادات البرنامج</h1><a class="st-back" href="#/" aria-label="رجوع"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5m7-7-7 7 7 7"/></svg></a><button type="button" class="st-menu" aria-label="القائمة"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></header><div class="stg yr-settings">
<div class="st-notify-heading"><h3>إشعارات آية اليوم</h3><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg></div>
<div class="sg nt"><div class="ntr"><div class="ntx"><small id="vsub">استقبال آية اليوم كل يوم</small></div><button class="swt" id="vsw" role="switch" aria-checked="false" aria-label="إشعارات آية اليوم"><i></i></button></div><div class="ntm" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#d9c391)"><label for="vsh" style="font-weight:700;color:var(--navy)">ميعاد التنبيه كل يوم</label><select id="vsh" style="font:inherit;font-size:16px;color:var(--navy,#1d3f66);background:var(--card,#fffdf6);border:1.5px solid var(--gold,#c9a24a);border-radius:10px;padding:7px 8px"></select></div><p class="note" id="vnote" style="display:none"></p></div>
  <div class="sg"><h3>المظهر</h3><div class="th" id="g-th">${[TH[0],TH[1],TH[2],TH[3]].map(x=>`<button data-k="th" data-v="${x[0]}" aria-pressed="${x[0]===s.th}" class="${x[0]===s.th?'on':''}"><img src="settings-art/theme-${x[0]}.webp" alt=""><span>${x[1]}</span></button>`).join('')}</div></div>
 <div class="sg"><h3>إعداد النص</h3><h4>حجم الخط</h4><div class="seg wrap" id="g-sz">${seg(FS,s.sz,'sz')}</div><h4>سمك الخط</h4><div class="seg"><button data-k="b" data-v="0" class="${!s.b?'on':''}">عادي</button><button data-k="b" data-v="1" class="${s.b?'on':''}" style="font-weight:900">B عريض</button></div><h4>التشكيل</h4><div class="seg" id="g-ts"><button data-k="ts" data-v="0" class="${L.yrdt!=='1'?'on':''}">بالتشكيل</button><button data-k="ts" data-v="1" class="${L.yrdt==='1'?'on':''}">إلغاء التشكيل</button></div><h4>نوع الخط</h4><div class="fl" id="g-ff">${FF.map(x=>`<button data-k="ff" data-v="${x[0]}" class="${x[0]===s.ff?'on':''}" style="${x[2]?"font-family:'"+x[2]+"'":''}">${x[1]}<small>بسم الآب والابن والروح القدس إله واحد</small></button>`).join('')}</div></div>
 <button type="button" class="sg abt" style="display:flex;align-items:center;justify-content:space-between;text-align:start;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:800;color:var(--navy);cursor:pointer;padding:18px 18px" onclick="abOpen()"><span style="display:flex;align-items:center;gap:12px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c9a24a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle style="stroke:#a9791f!important;stroke-width:2!important" cx="12" cy="12" r="9.5"/><path style="stroke:#a9791f!important;stroke-width:2!important" d="M12 11v6"/><circle style="stroke:#a9791f!important;stroke-width:2!important" cx="12" cy="7.5" r=".6" fill="#a9791f"/></svg>من نحن</span><b>‹</b></button><button type="button" class="sg abt" style="display:flex;align-items:center;justify-content:space-between;text-align:start;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:800;color:var(--navy);cursor:pointer;margin-top:10px;padding:18px 18px" onclick="cfOpen()"><span style="display:flex;align-items:center;gap:12px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c9a24a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path style="stroke:#a9791f!important;stroke-width:2!important" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>اتصل بنا</span><b>‹</b></button>
 </div>`;
 vodSw(el);
 const bk=el.querySelector('.st-back');bk.onclick=e=>{e.preventDefault();closeS()};
 el.querySelector('.st-menu').onclick=()=>{if(typeof od==='function')od('m')};
 el.querySelector('.stg').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k,v=b.dataset.v;
  if(k==='th')L.yrth=v;else if(k==='sz')L.yrsz=v;else if(k==='b')L.fbold=v==='1'?'1':'0';else if(k==='ff')L.yrff=v;else if(k==='ts'){tsSet(v==='1')}
  apply();b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);if(k==='th')x.setAttribute('aria-pressed',String(x===b))});
 };
}
let prev='';
function track(){const h=location.hash;if(h.indexOf('#/settings')!==0)prev=h}
track();addEventListener('hashchange',track);
function closeS(){location.replace(location.pathname+location.search+(prev||'#/'))}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#n3');if(a&&location.hash.indexOf('#/settings')===0){e.preventDefault();closeS()}});
function abOpen(){if(document.getElementById('abm0'))return;const m=document.createElement('div');m.id='abm0';m.className='cfmod';m.onclick=e=>{if(e.target===m)abClose()};m.innerHTML='<div class="cfbox"><button class="cfx" onclick="abClose()" aria-label="إغلاق">✕</button><h3>من نحن؟</h3><div style="font-size:17px;line-height:1.95;color:var(--ink);text-align:start"><p style="margin:0 0 10px">نحن مجموعة من الشباب القبطي الأرثوذكسي، يجمعنا حب المسيح والانتماء لكنيستنا القبطية الأرثوذكسية، ونسعى بكل محبة أن نكون سبب بركة وخدمة لأبنائها.</p><p style="margin:0 0 10px">ومن هنا جاءت فكرة هذا التطبيق، ليكون وسيلة لخدمة الكنيسة وأولادها، ونشر الإيمان والتعاليم الأرثوذكسية، وتقديم محتوى روحي هادف يساعد الجميع على النمو في الحياة الروحية والارتباط بكنيستنا.</p><p style="margin:0;font-weight:700;color:var(--navy);text-align:center">هدفنا أن نخدم بمحبة، وننمو معًا في المسيح.</p></div></div>';document.body.appendChild(m);document.documentElement.style.overflow='hidden'}
function abClose(){const m=document.getElementById('abm0');if(m)m.remove();document.documentElement.style.overflow=''}
window.abOpen=abOpen;window.abClose=abClose;
window.YRS={page,apply,ts:tsSet,originalText:n=>TSM.get(n)??n.nodeValue,applyTashkeel:tsAll};
})();
