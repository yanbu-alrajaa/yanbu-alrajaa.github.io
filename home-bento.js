(function(){'use strict';
const DEFAULT=['bible','agpeya','lit','syn','rd','occ','hymns','media','games','social'];
const splitAt={primary:[0,3],second:[3,7],third:[7,10]};
const STORE='yr.homeCardOrder.v1';
const PALETTE={bible:['#173f43','#fff2d8'],agpeya:['#347579','#fff2d8'],lit:['#dfb470','#382819'],syn:['#f6ecd4','#45372a'],rd:['#e2f0f0','#234449'],occ:['#f8e5da','#51372e'],hymns:['#f8eed4','#523f28'],media:['#f6e0da','#5b3930'],games:['#e9e1f1','#473656'],social:['#e7efde','#38513a']};
const bell='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 18h8m-6 2a2 2 0 0 0 4 0m-8-3h12l-1.7-2.1V10a4.3 4.3 0 0 0-8.6 0v4.9Z"/></svg>';
const search='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg>';
const arrow='<svg class="pm-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6"/></svg>';
const kind=(i)=>i===0?'tall':i<7?'wide':'small';
function readOrder(){try{const d=JSON.parse(localStorage.getItem(STORE));if(Array.isArray(d)&&d.length===DEFAULT.length&&new Set(d).size===DEFAULT.length&&d.every(k=>DEFAULT.includes(k)))return d;}catch(_){}return DEFAULT.slice();}
// January 8 at midnight in the viewer's time zone.
const christmasEnd=()=>new Date(2027,0,8).getTime();
let treeExpiryTimer;
function checkTreeExpiry(){
 clearTimeout(treeExpiryTimer);
 const tree=document.querySelector('.pm-home .pm-christmas-tree');
 if(!tree)return;
 const remaining=christmasEnd()-Date.now();
 if(remaining<=0)tree.remove();
 else treeExpiryTimer=setTimeout(checkTreeExpiry,Math.min(remaining,2147483647));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkTreeExpiry();});
window.addEventListener('pageshow',checkTreeExpiry);
function addChristmasTree(home){
 if(Date.now()>=christmasEnd())return;
 const decor=document.createElement('div');decor.className='pm-christmas-tree';decor.setAttribute('aria-hidden','true');
  decor.innerHTML=`<svg viewBox="0 0 96 98" aria-hidden="true">
   <defs><linearGradient id="pm-tree-pine" x2="1" y2="1"><stop stop-color="#3d8e65"/><stop offset="1" stop-color="#164a38"/></linearGradient></defs>
   <ellipse cx="48" cy="93" rx="30" ry="3.5" fill="#785e41" opacity=".17"/>
   <path d="M43 79h10v12a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2Z" fill="#795036"/>
   <path d="M48 15Q42 29 30 40l10-1Q32 54 24 58l9-1Q24 74 13 81q8 5 23 0 12 5 24 0 15 5 23 0-10-7-20-24l9 1q-9-7-16-19l10 1Q55 29 48 15Z" fill="url(#pm-tree-pine)" stroke="#245540" stroke-width="1"/>
   <path d="M35 37q15 5 24-5M29 57q24 3 36-10M22 73q32 2 49-10" fill="none" stroke="#e1bb60" stroke-width="1.3" stroke-linecap="round"/>
   ${[[35,37],[44,39],[53,36],[30,57],[41,57],[52,54],[63,49],[23,73],[36,73],[48,72],[60,69],[70,64]].map(([x,y],i)=>`<circle class="pm-tree-light" cx="${x}" cy="${y}" r="1.8" fill="${['#ffdf78','#ffedac','#ffd0ba'][i%3]}" style="--lamp-delay:${-(i%4)*.52}s"/>`).join('')}
   ${[[47,29,'#ce655e'],[55,44,'#edc261'],[39,48,'#cf6963'],[56,63,'#d87c76'],[35,66,'#edc261'],[67,76,'#eab965'],[48,78,'#da766f']].map(([x,y,t])=>`<g><path d="M${x} ${y-5}v3" stroke="#ffe2a2" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="3.5" fill="${t}" stroke="#522f2a" stroke-opacity=".28" stroke-width=".8"/><circle cx="${x-1}" cy="${y-1}" r=".9" fill="#fff4da" opacity=".85"/></g>`).join('')}
   <path d="m48 4 2.8 5.4 6 .9-4.3 4.2 1 6-5.5-2.8-5.5 2.8 1-6-4.3-4.2 6-.9Z" fill="#f8dc8b" stroke="#a9722d" stroke-width="1" stroke-linejoin="round"/>
  </svg>`;
 home.querySelector('.pm-arrange').after(decor);
}
function render(host,sections,svg,readVerse){
 const routes=new Map(sections.map(([label,icon,href])=>[href.slice(2),{label,icon,href}]));
 const home=document.createElement('div');home.className='pm-home';home.innerHTML=`<div class="pm-header"><span></span><h1>ينبوع الرجاء</h1><a class="pm-iconlink" href="#/settings" aria-label="إعدادات التنبيهات">${bell}</a></div><div class="pm-greet"><span>أهلاً بك في ينبوع الرجاء</span><a class="pm-iconlink" href="#/bible/search" aria-label="البحث في الكتاب المقدس">${search}</a></div><div class="pm-panes"><a href="#/vod" class="pm-verse"><strong>آية اليوم</strong><b></b><span class="pm-vref"></span>${arrow}</a><a href="#/agpeya/prayers" class="pm-reads pm-prayers" aria-label="افتح قسم صلوات"><img src="home-tiles/prayers-candle.webp" alt="" width="79" height="71" draggable="false"><strong>صلوات</strong><small>من الأجبية</small></a></div><div class="pm-dots" aria-hidden="true"><i></i><span></span></div><div class="pm-arrange"><div class="pm-cards pm-primary"></div><div class="pm-cards pm-second"></div><div class="pm-cards pm-third"></div></div><div role="status" class="pm-sr"></div><div class="pm-drag-tip" aria-hidden="true">اسحب البطاقة للمكان اللي يناسبك</div>`;
 addChristmasTree(home);
 host.replaceChildren(home);
 checkTreeExpiry();
 const wrapper=home.querySelector('.pm-arrange'), status=home.querySelector('[role=status]');
 let order=readOrder(), active=null, suppressUntil=0;
 const normalSlot=new Map(DEFAULT.map((k,i)=>[k,kind(i)]));
 function paint(){for(const [layout,[first,last]] of Object.entries(splitAt)){
  const g=home.querySelector('.pm-'+layout);g.replaceChildren();
  for(let i=first;i<last;i++){const key=order[i], t=routes.get(key);if(!t)continue;
   const a=document.createElement('a');a.href=t.href;a.className='pm-tile';a.dataset.slot=String(i);a.dataset.key=key;a.setAttribute('aria-label',t.label);a.setAttribute('aria-keyshortcuts','Shift+ArrowLeft Shift+ArrowRight');if(i===0)a.classList.add('pm-bible');
   if(normalSlot.get(key)===kind(i)){const img=document.createElement('img');img.src='home-tiles/'+key+'.svg';img.alt='';img.draggable=false;const span=document.createElement('b');span.className='pm-tile-label';span.textContent=t.label;a.append(img,span);}else{a.classList.add('pm-tile-adapt');a.style.setProperty('--tile-bg',PALETTE[key][0]);a.style.setProperty('--tile-ink',PALETTE[key][1]);const art=document.createElement('i');art.setAttribute('aria-hidden','true');art.innerHTML=svg('h_'+t.icon,44);const span=document.createElement('b');span.textContent=t.label;a.append(art,span);}
   g.append(a);
  }
 }}
 paint();
 function swap(from,to,focus=false){if(from===to||!Number.isInteger(to)||to<0||to>=order.length)return false;const moved=order[from];[order[from],order[to]]=[order[to],order[from]];try{localStorage.setItem(STORE,JSON.stringify(order));}catch(_){}paint();if(focus)wrapper.querySelector(`[data-key="${moved}"]`)?.focus();status.textContent='تم تغيير مكان '+routes.get(moved).label;return true;}
 function card(target){const a=target instanceof Element?target.closest('.pm-tile'):null;return a&&wrapper.contains(a)?a:null;}
 function begin(a,x,y,id){if(active||!a)return;active={a,x,y,id,i:+a.dataset.slot,to:null,drag:false,timer:null,ghost:null};a.classList.add('pm-pressing');active.timer=setTimeout(()=>activate(active),390);}
 function activate(d){if(!d||d!==active||!d.a.isConnected)return;d.drag=true;d.a.classList.remove('pm-pressing');d.a.classList.add('pm-lifted');home.classList.add('pm-rearranging');const ghost=d.a.cloneNode(true);ghost.removeAttribute('href');ghost.setAttribute('aria-hidden','true');ghost.className+=' pm-ghost';const rect=d.a.getBoundingClientRect();ghost.style.width=Math.min(rect.width,110)+'px';ghost.style.height=Math.min(rect.height,72)+'px';home.append(ghost);d.ghost=ghost;move(d.x,d.y);}
 function targetAt(x,y){const direct=card(document.elementFromPoint(x,y));return direct||null;}
 function move(x,y){if(!active)return false;const d=active;if(!d.drag){if(Math.hypot(x-d.x,y-d.y)>9)finish(false);return false;}
  d.ghost.style.left=x+'px';d.ghost.style.top=y+'px';const target=targetAt(x,y);if(target!==d.to){d.to?.classList.remove('pm-drop');d.to=target;target?.classList.add('pm-drop');}return true;
 }
 function finish(commit){if(!active)return false;const d=active;active=null;clearTimeout(d.timer);d.a.classList.remove('pm-pressing','pm-lifted');d.to?.classList.remove('pm-drop');home.classList.remove('pm-rearranging');d.ghost?.remove();if(d.drag){suppressUntil=performance.now()+600;if(commit&&d.to)swap(d.i,+d.to.dataset.slot);return true;}return false;}
 function touchFrom(list,id){return [...list].find(t=>t.identifier===id);}
 wrapper.addEventListener('touchstart',e=>{if(e.touches.length!==1){finish(false);return;}const t=e.changedTouches[0];begin(card(e.target),t.clientX,t.clientY,t.identifier);},{passive:true});
 wrapper.addEventListener('touchmove',e=>{if(!active)return;const t=touchFrom(e.touches,active.id);if(t&&move(t.clientX,t.clientY)&&e.cancelable)e.preventDefault();},{passive:false});
 wrapper.addEventListener('touchend',e=>{if(!active)return;const t=touchFrom(e.changedTouches,active.id);if(!t)return;if(active.drag)move(t.clientX,t.clientY);if(finish(true)&&e.cancelable)e.preventDefault();},{passive:false});
 wrapper.addEventListener('touchcancel',()=>finish(false),{passive:true});
 wrapper.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0){begin(card(e.target),e.clientX,e.clientY,e.pointerId);if(active)e.target.closest('.pm-tile')?.setPointerCapture?.(e.pointerId);}});
 wrapper.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&active?.id===e.pointerId)move(e.clientX,e.clientY);});
 wrapper.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'&&active?.id===e.pointerId){if(active.drag)move(e.clientX,e.clientY);if(finish(true))e.preventDefault();}});
 wrapper.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')finish(false);});
 wrapper.addEventListener('contextmenu',e=>{if(card(e.target))e.preventDefault();});
 wrapper.addEventListener('dragstart',e=>e.preventDefault());
 wrapper.addEventListener('click',e=>{if(performance.now()<suppressUntil&&card(e.target)){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
 wrapper.addEventListener('keydown',e=>{const a=card(e.target);if(!a||!e.shiftKey)return;const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];if(delta){e.preventDefault();swap(+a.dataset.slot,+a.dataset.slot+delta,true);}});
 readVerse().then(({t,ref})=>{if(!home.isConnected||!t)return;const first=t.match(/«([^،»]+)،/);const plain=t.split(/(?<=[،؛.])\s+/)[0];const shortened=first?.[1]||plain;home.querySelector('.pm-verse b').textContent=shortened.length<t.length?'«'+shortened.replace(/[«»،.]+$/,'')+'…»':t;const m=ref.match(/^(.+?) ([٠-٩0-9].*)$/),dest=home.querySelector('.pm-vref');if(m){const n=document.createElement('bdi');n.dir='ltr';n.textContent=m[2];dest.append(m[1]+' ',n);}else dest.textContent=ref;}).catch(()=>{});
}
window.PMHome={render};})();
