window.YBKiahkDayPreview=(()=>{
 const base='#/occ/kiahk-psalmody';
 const dayLabels=['إبصلمودية الأحد','إبصلمودية الاثنين','إبصلمودية الثلاثاء','إبصلمودية الأربعاء','إبصلمودية الخميس','إبصلمودية الجمعة','إبصلمودية السبت','الإبصلمودية الكيهكية'];
 const glyphs=[
  'M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2zm0 0v14',
  'M5 3h12a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm7 4v8m-3-5h6',
  'M4 5h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm3-2v5m10-5v5M3 10h18m-12 3v4m-2-2h4m4-2v4m-2-2h4',
  'M12 3c-1 0-2 2-3 4l-2 6-4 4 3 4 5-4 1-3m0-11c1 0 2 2 3 4l2 6 4 4-3 4-5-4-1-3m0-11v11',
  'M9 18V6l12-3v13M9 9l12-3M9 18c0 2-2 3-4 3s-3-1-3-2 2-3 4-3 3 1 3 2zm12-2c0 2-2 3-4 3s-3-1-3-2 2-3 4-3 3 1 3 2z',
  'M12 2v5m-2-3h4M3 22V13l9-6 9 6v9H3zm7 0v-5a2 2 0 0 1 4 0v5',
  'M12 2v20M5 8h14',
  'm3 7 4 4 5-6 5 6 4-4-2 11H5L3 7zm3 14h12'];
 const el=(parent,tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;parent.append(node);return node};
 function render(parent){
  const main=document.createElement('main');main.className='kpd';main.dir='rtl';main.setAttribute('aria-labelledby','kpd-title');
  const top=el(main,'div','kpd-top');const back=el(top,'a','kpd-back','رجوع');back.href='#/occ';back.setAttribute('aria-label','رجوع للأعياد والمناسبات');el(top,'span','kpd-path','الأعياد والمناسبات');
  const cover=el(main,'div','kpd-cover');const art=el(cover,'div','kpd-art');art.setAttribute('aria-hidden','true');
  const head=el(cover,'header','kpd-head');const mark=el(head,'div','kpd-mark','✥');mark.setAttribute('aria-hidden','true');el(head,'h1',null,'تسبحة كيهك').id='kpd-title';el(head,'p','kpd-cover-subtitle','الإبصلمودية الكيهكية');const lowerMark=el(head,'div','kpd-mark kpd-lower-mark','✥');lowerMark.setAttribute('aria-hidden','true');
  const list=el(cover,'ul','kpd-days');dayLabels.forEach((title,i)=>{const item=el(list,'li');const row=el(item,i===0?'a':'div','kpd-row');if(i===0)row.href=base+'/sunday';
    el(row,'span','kpd-name',title);const icon=el(row,'span','kpd-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML=`<svg viewBox="0 0 24 24" focusable="false"><path d="${glyphs[i]}"/></svg>`;
    if(i===0){const arrow=el(row,'span','kpd-chevron','‹');arrow.setAttribute('aria-hidden','true');}else row.classList.add('kpd-inactive');
  });
  el(cover,'p','kpd-note','الأحد فقط متاح في المعاينة');
  const picks=el(cover,'div','kpd-decoration');picks.setAttribute('aria-hidden','true');
  for(const name of ['tl','tr','bl','br'])el(picks,'span','kpd-corner kpd-'+name);
  el(picks,'span','kpd-lily');parent.replaceChildren(main);
 }
 return {render};
})();
