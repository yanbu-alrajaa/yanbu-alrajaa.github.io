window.YBKiahkDays=(()=>{
 const BASE='#/occ/kiahk-psalmody';
 let D=null, loading=null;
 const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 function el(p,t,c,x){const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;p.append(n);return n}
 function load(){
  if(D)return Promise.resolve(D);
  if(loading)return loading;
  loading=fetch('kiahk-days-v1.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{D=d;return d});
  return loading;
 }
 function shell(parent,backHref,backLabel,path){
  const main=el(parent,'main','kpd kd');
  const top=el(main,'div','kpd-top');
  const back=el(top,'a','kpd-back',backLabel);back.href=backHref;
  el(top,'span','kpd-path',path);
  return main;
 }
 function sectionCount(list){return list.length}
 function rowLink(parent,href,title,count,icon){
  const a=el(parent,'a','kd-row');a.href=href;
  const ic=el(a,'span','kd-ic');ic.setAttribute('aria-hidden','true');
  ic.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><path d="'+icon+'"/></svg>';
  const tx=el(a,'span','kd-tx');el(tx,'span','kd-t',title);
  el(a,'span','kd-cnt',ar(count)+' قسمًا');
  const ch=el(a,'span','kd-ch','‹');ch.setAttribute('aria-hidden','true');
  return a;
 }
 const GLYPH_BOOK='M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2zm0 0v14';
 const GLYPH_LIST='M5 3h12a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm7 4v8m-3-5h6';
 const GLYPH_STAR='M12 3l2.6 6.1 6.4.5-4.9 4.2 1.5 6.2L12 16.7 6.4 20l1.5-6.2L3 9.6l6.4-.5z';
 function dayById(d,id){return d.days.find(x=>x.id===id)}
 function renderLanding(parent,d){
  const main=shell(parent,'#/occ','رجوع','الأعياد والمناسبات');
  const cover=el(main,'div','kpd-cover');
  const art=el(cover,'div','kpd-art');art.setAttribute('aria-hidden','true');
  const head=el(cover,'header','kpd-head');
  const mark=el(head,'div','kpd-mark','✥');mark.setAttribute('aria-hidden','true');
  el(head,'h1',null,'تسبحة كيهك').id='kpd-title';
  el(head,'p','kpd-cover-subtitle','الإبصلمودية الكيهكية');
  const list=el(cover,'ul','kpd-days kd-days');
  d.days.forEach(day=>{
   const li=el(list,'li');const a=el(li,'a','kpd-row');a.href=BASE+'/'+day.id;
   el(a,'span','kpd-name','إبصلمودية '+day.label.replace('إبصلمودية ',''));
   const icon=el(a,'span','kpd-icon');icon.setAttribute('aria-hidden','true');
   icon.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><path d="'+GLYPH_BOOK+'"/></svg>';
   el(a,'span','kpd-chevron','‹').setAttribute('aria-hidden','true');
  });
  const li=el(list,'li');const a=el(li,'a','kpd-row kd-commonrow');a.href=BASE+'/common';
  el(a,'span','kpd-name','المشترك بين كل الأيام');
  const icon=el(a,'span','kpd-icon');icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><path d="'+GLYPH_LIST+'"/></svg>';
  el(a,'span','kpd-chevron','‹').setAttribute('aria-hidden','true');
  parent.replaceChildren(main);
 }
 function renderDay(parent,d,day){
  const main=shell(parent,BASE,'الأيام',day.label);
  const cover=el(main,'div','kd-page');
  el(cover,'h1','kd-h1',day.label);
  const list=el(cover,'div','kd-rows');
  day.rows.forEach((row,i)=>{
   rowLink(list,BASE+'/'+day.id+'/r/'+i,row.title,row.sections.length,i===day.rows.length-1?GLYPH_STAR:GLYPH_LIST);
  });

  parent.replaceChildren(main);
 }
 function renderList(parent,d,title,sections,backHref){
  const main=shell(parent,backHref,'رجوع',title);
  const cover=el(main,'div','kd-page');
  el(cover,'h1','kd-h1',title);
  const ol=el(cover,'ol','kd-list');
  sections.forEach((s,i)=>{
   const li=el(ol,'li');
   const a=el(li,'a','kd-item');
   a.href=backHref+'/s/'+i;
   el(a,'span','kd-num',ar(s.n));
   el(a,'span','kd-name',s.t||'بدون عنوان');
  });
  parent.replaceChildren(main);
 }
 function renderSection(parent,title,s,i,list,backHref){
  const main=shell(parent,backHref,'رجوع',title);
  const bar=el(main,'div','kd-rbar');el(bar,'span','kd-rnum',ar(s.n));
  const art=el(main,'article','kd-art2');
  el(art,'h2',null,s.t||'بدون عنوان');
  if(!s.l||!s.l.length)el(art,'p','kd-empty','لا يوجد نص لهذا القسم في الملف.');
  else s.l.forEach(line=>el(art,'p','kd-line',line));
  const nav=el(main,'nav','kd-pn');
  const prev=el(nav,'a',null,i>0?'‹ السابق':'');
  if(i>0)prev.href=backHref+'/s/'+(i-1);else prev.setAttribute('aria-disabled','true');
  const next=el(nav,'a',null,i<list.length-1?'التالي ›':'');
  if(i<list.length-1)next.href=backHref+'/s/'+(i+1);else next.setAttribute('aria-disabled','true');
  parent.replaceChildren(main);
 }
 function route(parent,parts){
  load().then(d=>{
   if(!parts.length||parts[0]==='')return renderLanding(parent,d);
   if(parts[0]==='common'){
    const cs=d.common.sections;
    if(parts[1]==='s')return renderSection(parent,d.common.label,cs[+parts[2]],+parts[2],cs,BASE+'/common');
    return renderList(parent,d,d.common.label,cs,BASE+'/common');
   }
   const day=dayById(d,parts[0]);
   if(!day)return renderLanding(parent,d);
   if(parts[1]==='r'){
    const row=day.rows[+parts[2]];
    if(!row)return renderDay(parent,d,day);
    if(parts[3]==='s')return renderSection(parent,row.title,row.sections[+parts[4]],+parts[4],row.sections,BASE+'/'+day.id+'/r/'+parts[2]);
    return renderList(parent,d,row.title,row.sections,BASE+'/'+day.id+'/r/'+parts[2]);
   }
   return renderDay(parent,d,day);
  }).catch(()=>{
   const p=document.createElement('div');p.style.padding='24px';p.style.fontSize='15px';
   p.textContent='تعذر تحميل النص. اقفل التطبيق وافتحه تاني.';
   parent.replaceChildren(p);
  });
 }
 return {route,load};
})();
