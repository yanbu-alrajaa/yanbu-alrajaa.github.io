const $=document.getElementById('app');
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const IC={
book:'<rect x="12" y="8" width="24" height="32" rx="3"/><path d="M24 15v14M18 21h12"/>',
chalice:'<path d="M15 10h18c0 9-3 14-9 14s-9-5-9-14zM24 24v10M16 38h16"/>',
clock:'<circle cx="24" cy="24" r="15"/><path d="M24 14v10l7 5"/>',
saint:'<circle cx="24" cy="14" r="8"/><circle cx="24" cy="14" r="3"/><path d="M10 40c0-9 6-14 14-14s14 5 14 14"/>',
cal:'<rect x="9" y="12" width="30" height="27" rx="3"/><path d="M9 20h30M17 8v8M31 8v8M24 25v9M20 29h8"/>',
share:'<circle cx="15" cy="24" r="5"/><circle cx="34" cy="13" r="5"/><circle cx="34" cy="35" r="5"/><path d="M19 22l11-7M19 26l11 7"/>',
play:'<rect x="7" y="12" width="34" height="24" rx="7"/><path d="M20 18v12l10-6z"/>',
fb:'<path d="M28 40V26h5l1-6h-6v-4c0-2 1-3 3-3h3V8h-5c-5 0-7 3-7 7v5h-5v6h5v14"/>',
cam:'<rect x="9" y="9" width="30" height="30" rx="9"/><circle cx="24" cy="24" r="7"/><circle cx="33" cy="15" r="1.5"/>',
music:'<path d="M19 33V12l16-4v21"/><circle cx="14" cy="33" r="5"/><circle cx="30" cy="29" r="5"/>'};
Object.assign(IC,{"h_book": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"26\" height=\"36\" rx=\"3\" fill=\"#2f5688\"/><path d=\"M14.5 6v36\"/><path d=\"M25 13v15M19 19.5h12\" stroke-width=\"3\"/><path d=\"M28 36v8l3-2 3 2v-8\" fill=\"#e8c566\" stroke=\"none\"/></g>", "h_chalice": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 9h20c0 9-3 14-10 14S8 18 8 9z\" fill=\"#2f5688\"/><path d=\"M18 23v8M11 37h14M13 34h10\"/><ellipse cx=\"35\" cy=\"35\" rx=\"9\" ry=\"6\" fill=\"#2f5688\"/><path d=\"M35 31v8M31 35h8\" stroke-width=\"1.8\"/><path d=\"M18 12v6M15 15h6\" stroke-width=\"1.8\"/></g>", "h_clock": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"24\" cy=\"24\" r=\"17\" fill=\"#2f5688\"/><path d=\"M24 10v3M24 35v3M10 24h3M35 24h3\"/><path d=\"M24 15v10l7 4\" stroke-width=\"2.8\"/><circle cx=\"24\" cy=\"24\" r=\"1.6\" fill=\"#e8c566\"/></g>", "h_saint": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 42V19a14 14 0 0 1 28 0v23z\" fill=\"#2f5688\"/><circle cx=\"24\" cy=\"20\" r=\"8.5\" fill=\"#e8c566\" fill-opacity=\".25\"/><circle cx=\"24\" cy=\"20\" r=\"3.8\" fill=\"#e8c566\" stroke=\"none\"/><path d=\"M14.5 42c0-7 4-11.5 9.5-11.5S33.5 35 33.5 42\" stroke-width=\"2.6\"/><path d=\"M24 7.5v3\" /></g>", "h_rd": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12c7-2.500 14-1 19 3 5-4 12-5.500 19-3v26c-7-2.500-14-1-19 3-5-4-12-5.500-19-3z\" fill=\"#2f5688\"/><path d=\"M24 15v26M10 19h9M10 25h9M29 19h9M29 25h9M10 31h9M29 31h9\" stroke-width=\"1.8\"/></g>", "h_cal": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"11\" width=\"32\" height=\"29\" rx=\"4\" fill=\"#2f5688\"/><path d=\"M8 19h32M17 7v8M31 7v8\"/><path d=\"M24 23v13M18.500 29h11\" stroke-width=\"2.8\"/></g>", "h_game": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14\" width=\"38\" height=\"21\" rx=\"10\"/><path d=\"M15 20v9M10.500 24.500h9\"/><circle cx=\"31\" cy=\"23\" r=\"1.600\" fill=\"#e8c566\"/><circle cx=\"36\" cy=\"28\" r=\"1.600\" fill=\"#e8c566\"/></g>", "h_music": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 33V12l16-4v21\"/><circle cx=\"14\" cy=\"33\" r=\"5\" fill=\"#e8c566\"/><circle cx=\"30\" cy=\"29\" r=\"5\" fill=\"#e8c566\"/></g>", "h_play": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"11\" width=\"38\" height=\"27\" rx=\"9\" fill=\"#2f5688\"/><path d=\"M20 17.500v14l12-7z\" fill=\"#e8c566\"/></g>", "h_share": "<g stroke=\"#e8c566\" fill=\"none\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"14\" cy=\"24\" r=\"5.500\" fill=\"#e8c566\"/><circle cx=\"34\" cy=\"12\" r=\"5.500\" fill=\"#e8c566\"/><circle cx=\"34\" cy=\"36\" r=\"5.500\" fill=\"#e8c566\"/><path d=\"M19 21.500l11-7M19 26.500l11 7\"/></g>"});
const svg=(k,s=44)=>`<svg width="${s}" height="${s}" viewBox="0 0 48 48">${IC[k]}</svg>`;
const litCardShapes=(i)=>{
 const rite=['<path d="M12 3v5m-2-3h4"/>','<path d="M4.5 4.5h4m-3 2h3m8-2h4m-4 2h3"/>','<path d="M12 2.5 15 5l-3 3-3-3z"/>'][i];
 const bowl='<path d="M6 9h12v2.4c0 3.7-2.4 6.1-6 6.1s-6-2.4-6-6.1z"/><path d="M12 17.5V21m-4 0h8"/>';
 if(i<3)return rite+bowl;
 const time=i===3?'<circle cx="19" cy="5" r="2.1"/><path d="M19 1.3v.7m0 6v.7m-3.7-3.7h.7m6 0h.7"/>':'<path d="M18.8 2.7a3 3 0 1 0 3 4 3.4 3.4 0 0 1-3-4z"/>';
 return `<path d="M3 3.5 7 9h6l3-4m-5-1.5 2 5.5M7 9v3m6-3v3"/><path d="M5 12h10v1.5a5 5 0 1 1-10 0z"/><path d="M8 20h4m-5 2h6"/>${time}`;
};
const litCardIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${litCardShapes(['basil','gregory','cyril','incense','vespers'].indexOf(k))}</svg>`;
const litLandingArt=(()=>{
 const sh=(tag,prop,f='none',s='none',w=1)=>`<${tag} ${prop} style="--lit-f:${f};--lit-s:${s};--lit-w:${w}"/>`;
 const pa=(d,f,s,w)=>sh('path',`d="${d}"`,f,s,w);
 const ci=(x,y,r,f,s,w)=>sh('circle',`cx="${x}" cy="${y}" r="${r}"`,f,s,w);
 const el=(x,y,rx,ry,f,s,w)=>sh('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,f,s,w);
 const gold='#f7d487', shadow='#70431c';
 const ray=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${pa('M0 0v6m-3-3h6','none','#d19a41',1.2)}</g>`;
 const f=(d,key)=>pa(d,`url(#lit-polish-${key})`,shadow,1.15);
 const line=(d,c=gold,w=1.15)=>pa(d,'none',c,w);
 const censer=()=>`${ci(36,8,2.9,'none',shadow,1.05)}${ci(36,8,2,'none',gold,.9)}${line('M35 10 23 34m13-24v23m1-23 12 24',shadow,1.95)}${line('M35 10 23 34m13-24v23m1-23 12 24',gold,.85)}${f('M21 38q2-5 6-8h18q4 3 6 8Zm1 2h28c-1 9-7 13-14 13s-13-4-14-13Zm10 12h8l4 5H28Z','gregory')}${el(36,39,16,3,gold,shadow,1.15)}${line('M26 45q10 5 20 0')} ${[29,36,43].map(x=>ci(x,34,1.05,shadow)).join('')}`;
 const artworks={
 basil:()=>`${f('M15 19h32c-1 13-6 22-13 24v7l8 4v3H19v-3l9-4v-7c-8-2-12-10-13-24Z','basil')}${el(31,19,16,4.7,'#f8d185',shadow,1.3)}${el(31,19,12.4,2.6,'#9b5e24','#ffe4a0',.75)}${line('M19 25c1.3 7 4.7 13 8.2 14m3 5v8m-7 3h14','#fff3be',1.3)}${el(54,49,11.6,6.1,'#b9823d',shadow,1.05)}${el(54,47,11.6,5.4,'#f0cb7d',shadow,.85)}${line('M54 44v6m-3-3h6','#a8702d',.9)}`,
 gregory:censer,
 cyril:()=>`${[[-40,1],[-20,1],[0,1],[20,1],[40,1]].map(([a])=>`<g transform="rotate(${a} 36 30)">${line('M36 10v9','#c7994e',.8)}</g>`).join('')}${f('M36 26Q24 19 10 23L6 49q16-3 30 4 15-7 30-4l-4-26q-14-4-26 3Z','cyril')}${pa('M36 26q-10-8-23-5L9 46q16-3 27 4 11-7 27-4l-4-25q-13-3-23 5Z','#fff0b6',shadow,.85)}${line('M36 27v22M15 28q9-1 17 3m-18 1q10-1 18 3m-19 1q11-1 19 3m-20 1q11-1 20 3m25-15q-9-1-17 3m18 1q-10-1-18 3m19 1q-11-1-19 3m20 1q-11-1-20 3','#a8783c',.85)}`,
 incense:()=>`${[[-65,1],[-41,1],[-20,1],[0,1],[20,1],[41,1],[65,1]].map(([a])=>`<g transform="rotate(${a} 36 43)">${line('M36 11v8','#c38c40',1.65)}</g>`).join('')}${f('M17 43a19 19 0 0 1 38 0Z','incense')}${line('M12 43h48m-53 4h58M22 40a15 15 0 0 1 28 0','#b6803b',1.35)}`,
 vespers:()=>`${f('M40 13c-16-4-29 12-20 27 6 10 16 12 26 5-14-2-21-20-6-32Z','vespers')}${line('M34 16c-14 3-17 20-6 28','#fff3bd',1.45)}${ray(48,15,1.4)}${ray(56,24,1.05)}${ray(45,31,.77)}${ci(56,37,1.1,'#d29c46')}`
 };
 const trim=`<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M2 27C3.5 15 13.5 4.8 28 2M4.5 20c4-1.9 6.7-4.2 8.5-7.8M14 10.5c4 .1 7.4-2 9.3-5.1" stroke-linecap="round"/><path class="lit-flourish-taper" d="M5.1 17.8c.4-4.2 2.5-7.1 5.7-8.2-1 3.7-3.1 6.6-5.7 8.2ZM14.6 10.2c2.4-3.1 6.1-4.8 9.3-4.8-2.1 2.7-5.2 4.7-9.3 4.8Z"/></svg>`;
 const sprig=`<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M2.5 28.2C3.5 16 12.7 6.3 28.3 1.8M4.3 20.7c4.1-1.8 7.1-4.3 8.6-7.5M11.3 10.9c4.3-.5 8.6-3 11.5-6.6" stroke-linecap="round"/><path class="lit-flourish-taper" d="M4.3 20.9C3.2 16 4.7 12 8.2 8.6c.8 4.5-.9 8.8-3.9 12.3Zm3.6-6.2C9.1 9 13.4 5 18 3.8c-1.3 4.7-5.1 8.1-10.1 10.9Zm7.7-6.9c2.6-4.2 7-6 11.3-5.7-3 2.9-6.5 4.7-11.3 5.7Z"/><path class="lit-flourish-glint" d="M5 18.2c.1-3.6 1.2-5.5 2.6-7m3.1.4c1.6-2.2 3.5-4.1 5.4-5.1"/></svg>`;
 const frame=key=>{const office=key==='incense'||key==='vespers',top=office?sprig:trim;return `<span class="lit-art-frame lit-trim-${key}" aria-hidden="true"><span>${top}${top}</span><span>${key==='cyril'?sprig:'<i></i>'}${key==='basil'?sprig:key==='gregory'?trim:'<i></i>'}</span></span>`};
 return key=>`${frame(key)}<div class="c lit-art-medallion" aria-hidden="true"><svg class="lit-art-dial" viewBox="0 0 72 65" aria-hidden="true" focusable="false"><defs><linearGradient id="lit-polish-${key}" x1="5%" x2="94%" y1="12%" y2="70%"><stop stop-color="#fff0ac"/><stop offset=".37" stop-color="#c38132"/><stop offset=".58" stop-color="#ffe5a0"/><stop offset="1" stop-color="#a36022"/></linearGradient></defs>${artworks[key]?.()||''}</svg></div>`;

})();
const ybOccShapes={
 pascha:'<path d="M12 2v17m-5-12h10M8 21h8"/><path d="M9 3l3 2 3-2"/>',
 bap:'<path d="M12 2c2 4 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 3-5 5-9zM4 19c3 2 5 2 8 0 3 2 5 2 8 0"/>',
 crown:'<path d="m3 6 5 4 4-6 4 6 5-4-3 11H6L3 6zM7 20h10"/>',
 lakkan:'<path d="M3 13h18a9 6 0 0 1-18 0zM7 20h10M5 8q3-3 7 0t7 0"/>',
 funeral:'<path d="M9 11h6v10H9zM12 3c-1.6 2-3 3.3-3 5a3 3 0 0 0 6 0c0-1.7-1.4-3-3-5zM6 21h12"/>',
 unction:'<path d="M10 5h4v4l4 5v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5l4-5zm-1-3h6m-3 11v5m-2-2h4"/>',
 veneration:'<circle cx="12" cy="7" r="4"/><path d="M12 10a2.7 2.7 0 1 0 0-5 2.7 2.7 0 1 0 0 5zM5 21v-3c0-3 3-5 7-5s7 2 7 5v3z"/>',
 consecrations:'<path d="M4 21h16V10l-8-5-8 5zm5 0v-6h6v6m-3-16V1m-2 2h4"/>'
};
const ybOccIcon=k=>ybOccShapes[k]?`<svg viewBox="0 0 24 24" aria-hidden="true">${ybOccShapes[k]}</svg>`:svg('cal',26);
const HCK={Prime:6,Terce:9,Sext:12,None:3,Vespers:5,Compline:9,Midnight_1:12,Midnight_2:12,Midnight_3:12};
const agHourArt=(()=>{
 const shape=(tag,attrs,fill='none',stroke='none',width=1)=>`<${tag} ${attrs} style="--face-fill:${fill};--face-stroke:${stroke};--face-width:${width}"/>`;
 const path=(d,fill,stroke,width)=>shape('path',`d="${d}"`,fill,stroke,width);
 const circle=(cx,cy,r,fill,stroke,width)=>shape('circle',`cx="${cx}" cy="${cy}" r="${r}"`,fill,stroke,width);
 const fleuron=path('M36 7c2.4 4 3.8 5.2 6.3 5.8-2.2 2.2-3.7 5.2-4.1 10.7-1-.7-1.8-1.1-2.2-1.1s-1.2.4-2.2 1.1c-.4-5.5-1.9-8.5-4.1-10.7C32.2 12.2 33.6 11 36 7Z M36 10.8v10.1m-3.3-6.6 3.3 2.6 3.3-2.6m-4.9 5.2 1.6 1.7 1.6-1.7','none','#bfa978',.65)
  +path('M36 12.5c-.2 1-.7 1.5-1.3 2.1.6.1 1 .5 1.3 1 .3-.5.7-.9 1.3-1-.6-.6-1.1-1.1-1.3-2.1Z','#d7bf85','none');
 const flower=circle(36,14.8,4.1,'none','#ab9568',.45)+path('M36 11.4c.35 1.8.65 2.2 1.8 1.6-.6 1.2-.3 1.4 1.6 1.8-1.9.4-2.2.6-1.6 1.8-1.15-.6-1.45-.2-1.8 1.6-.35-1.8-.65-2.2-1.8-1.6.6-1.2.3-1.4-1.6-1.8 1.9-.4 2.2-.6 1.6-1.8 1.15.6 1.45.2 1.8-1.6Z','#a99563','#e6ce98',.25);
 function medallion(h,i){
  const id=`ag-hour-teal-${i}`;
  const theme=document.documentElement.dataset.th, holy=theme==='passion', risen=theme==='resurrection', paper=theme==='light';
  const stops=holy?['#812b31','#5b151d','#360a13']:risen?['#fffdfa','#fff3d2','#e6c58b']:paper?['#fff9e8','#f4dfb3','#d6ba83']:['#265e4a','#154534','#0e3124'];
  const brass=holy?'#d2a184':risen?'#a77730':paper?'#ae8b51':'#c2af78';
  const face=holy?'#4d1018':risen?'#fff9e5':paper?'#fcf1d7':'#153a2b';
  const hand=holy?'#ffe9cc':risen?'#69451a':paper?'#674a27':'#fef0bb';
  const minute=holy?'#ebba99':risen?'#a57637':paper?'#987346':'#deca90';
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  const indices=Array.from({length:12},(_,j)=>{const t=j*Math.PI/6;return `<text x="${36+18.5*Math.sin(t)}" y="${36-18.5*Math.cos(t)}" dy=".31em" text-anchor="middle" font-family="Georgia,serif" font-size="${j===0?4.2:3.65}" font-weight="700" style="--face-fill:#815b27;--face-stroke:none">${roman[j]}</text>`}).join('');
  const goldRing=Array.from({length:36},(_,j)=>{const t=j*Math.PI/18;return j%3===0?`<g transform="rotate(${j*10} 36 36)">${path('M36 5.1l1.55 2-1.55 2-1.55-2Z','#bb8c42','#9c6b2c',.3)}</g>`:circle(36+29*Math.sin(t),36-29*Math.cos(t),.65,'#b7873f')}).join('');
  const rays=Array.from({length:4},(_,j)=>`<g transform="rotate(${j*90} 36 36)">${fleuron}</g><g transform="rotate(${j*90+45} 36 36)">${flower}</g>`).join('');
  const a=(h??0)*Math.PI/6,x=36+5.25*Math.sin(a),y=36-5.25*Math.cos(a);
  const dial=h===null
   ?path('M36 30v12m-4.2-8h8.4M35.1 30.5h1.8m-1.8 11h1.8m-5.1-8.4v1.8m8.4-1.8v1.8','none',hand,1.3)
   :path('M36 36V28.95','none',minute,1.16)+path(`M36 36L${x.toFixed(2)} ${y.toFixed(2)}`,'none',hand,1.5)+circle(36,36,.8,hand);
  return `<svg class="ag-hour-dial" viewBox="0 0 72 72" aria-hidden="true" focusable="false"><defs><radialGradient id="${id}" cx="31%" cy="22%" r="78%"><stop stop-color="${stops[0]}"/><stop offset=".66" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></radialGradient></defs>${circle(36,36,33.4,`url(#${id})`,brass,1.5)}${circle(36,36,30.4,'none',risen||paper?'#976725a0':holy?'#e4ac8f99':'#dfca9377',.6)}${circle(36,36,27,'none',risen||paper?'#a3722b99':holy?'#ce937d80':'#bda27166',.47)}${risen?indices+goldRing:paper?rays.replaceAll('#bfa978','#a6824c').replaceAll('#d7bf85','#d2b47b'):holy?rays.replaceAll('#bfa978','#d49d81').replaceAll('#ab9568','#c88c76').replaceAll('#a99563','#bd715f').replaceAll('#e6ce98','#f1b291').replaceAll('#d7bf85','#e5a784'):rays}${circle(36,36,10.2,face,risen||paper?'#b48239':holy?'#e8bb98':'#d9c894',1.1)}${circle(36,36,8,'none',risen||paper?'#b6874a88':holy?'#e8bb9877':'#cbaa6866',.55)}${dial}</svg>`;
 }
 const corner=`<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1.5 16C2 9 2.7 4.8 6 3.8c3.8-1.1 5.9 4 2.8 5.1C6.2 9.8 4.6 7 6.4 5.9c1.25-.78 2.4.65 1.6 1.4M7.5 2.6c2 .3 4-1.3 8.6-1.2M3.4 9.5c-1.5.3-2.4 1.6-1.9 3.3M11 3.2c1.2.7 2.1.45 3.1-.8M2.2 3.1l1.5-.9.8 1.6-1.4.9Z" /></svg>`;
 const framed=`<span class="ag-hour-frame" aria-hidden="true"><div>${corner}${corner.replace('<svg ','<svg class="tr" ')}</div><div>${corner.replace('<svg ','<svg class="bl" ')}${corner.replace('<svg ','<svg class="br" ')}</div></span>`;
 return (key,i)=>{
  const theme=document.documentElement.dataset.th;
  const frame=theme==='passion'?framed.replaceAll(corner.match(/d="([^"]+)/)[1],'M1.5 16v-6h3V6h5V3h7m-13 12v-4h3V7h5v-3h5M4 5.5h3v3H4Zm4-3h3v3H8Z'):framed;
  return `${frame}<div class="c ag-hour-art" aria-hidden="true">${medallion(HCK[key]??null,i)}</div>`;
 };
})();


const VODV={0:'mMZAghmJrVI',1:'WY0KrP6nbaM',2:'7ab-h9CRa7w',3:'NfKAjXMzPfc',4:'L875pk862nE'};
const VODL=[['إشعياء',41,10],['يوحنا',14,27],['فيلبي',4,6],['المزامير',23,1],['رومية',15,13],['يوحنا',3,16],['فيلبي',4,13],['المزامير',46,1]];
async function getVOD(){const d=new Date(),n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),i=n%VODL.length;let r=VODL[i],v2=r[2],vid=VODV[i],ov='',rf='';const[S,V]=await Promise.all([dvJson('vodsched.json').catch(()=>({})),dvJson('vod.json').catch(()=>[])]);if(V[i]&&V[i].t)ov=V[i].t;const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),s=S[k];if(s){r=[s[0],s[1],s[2]];v2=s[3];vid=s[4];ov=s[5];rf=s[6]}let b=null;
if(!ov){try{await load();const bi=BIBLE.books.findIndex(x=>x.n===r[0]);if(bi>=0)b=await bookText(bi)}catch(e){}}
const ch=b&&b.ch?b.ch[r[1]-1]:null;let t=ov||'';if(!ov&&ch)for(let i=r[2];i<=v2;i++)if(ch[i-1])t+=(t?' ':'')+ch[i-1];
const ref=rf||(r[0]+' '+ar(r[1])+': '+ar(r[2])+(v2>r[2]?'-'+ar(v2):''));return {d,t,ref,vid,verseStart:r};}

const VODSI='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 16V3.6m0 0L7.9 7.7M12 3.6l4.1 4.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 12.6v6.2A1.6 1.6 0 0 0 6.2 20.4h11.6a1.6 1.6 0 0 0 1.6-1.6v-6.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
function vodPal(){
 const card=document.querySelector('.vod-day-card');
 const cs=card?getComputedStyle(card):null;
 const g=k=>cs?cs.getPropertyValue(k).trim():'';
 const col=sel=>{const e=card?card.querySelector(sel):null;return e?getComputedStyle(e).color:''};
 const bsel=card?card.querySelector('.vod-ref-overline span:first-child'):null;
 const bg=bsel?getComputedStyle(bsel).backgroundColor:'';
 const bgv=g('--vod-bg')||'';
 const cols=bgv.match(/#[0-9a-fA-F]{6}/g)||[];
 return {gold:g('--vod-card-gold')||'#c4a366',
  glint:g('--vod-card-glint')||'#efd599',
  dim:g('--vod-card-dim')||'#b18e4f',
  ink:col('.vod-day-text')||g('--vod-card-ink')||g('--vod-ink')||'#28363a',
  panel:g('--vod-card-panel')||'#fffbef',
  panel2:g('--vod-card-panel-end')||'#f5e5c9',
  ref:col('.vod-day-ref')||g('--vod-card-ref')||g('--vod-accent')||'#654927',
  title:col('.vod-ref-overline span:last-child')||g('--vod-card-title')||g('--vod-accent')||'#654927',
  band:bg||g('--vod-card-band')||'#f0d7a8',
  bandInk:col('.vod-ref-overline span:first-child')||g('--vod-card-title')||'#654927',
  date:col('.vod-day-date')||g('--vod-card-glint')||'#654927',
  foot:col('.vod-day-footer')||g('--vod-card-ref')||'#654927',
  bgA:cols[0]||'#fff9e9',bgB:cols[cols.length-1]||'#edd6b8'};
}
function vodLum(col){
 const s=String(col||'').trim();let r=0,g=0,b=0;
 if(s.charAt(0)==='#'){
  let h=s.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');
  if(h.length<6)return .5;
  r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);
 }else{
  const m=s.match(/[0-9]+(\.[0-9]+)?/g);if(!m||m.length<3)return .5;
  r=Number(m[0]);g=Number(m[1]);b=Number(m[2]);
 }
 const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};
 return .2126*f(r)+.7152*f(g)+.0722*f(b);
}
function vodContrast(a,b){const l1=vodLum(a),l2=vodLum(b);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)}
function vodRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function vodWrap(c,txt,maxW){
 const words=String(txt||'').split(/\s+/).filter(Boolean),lines=[];let cur='';
 for(const w of words){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}
 if(cur)lines.push(cur);return lines;
}
const VODCR1=new Path2D('M20 2l4 5-1 8h3l5-3 6 8-6 8-5-3h-3l1 8-4 5-4-5 1-8h-3l-5 3-6-8 6-8 5 3h3l-1-8Z');
const VODCR2=new Path2D('M20 10v20M10 20h20');
function vodCross(c,x,y,s,color){
 c.save();c.translate(x-s/2,y-s/2);c.scale(s/40,s/40);
 c.fillStyle=color;c.fill(VODCR1);
 c.strokeStyle=color;c.lineWidth=1.5;c.stroke(VODCR2);
 c.restore();
}
function vodCardCanvas(){
 const card=document.querySelector('.vod-day-card');
 if(!card)throw new Error('noc');
 const P=vodPal();
 const txt=(card.querySelector('.vod-day-text')||{}).textContent||'';
 const ref=(card.querySelector('.vod-day-ref')||{}).textContent||'';
 const dt=(card.querySelector('.vod-day-date')||{}).textContent||'';
 let foot='';card.querySelectorAll('.vod-day-footer span:not([aria-hidden])').forEach(sp=>{if(!foot&&sp.offsetParent!==null)foot=sp.textContent||''});
 const W=1080,H=1350;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const c=cv.getContext('2d');
 const FONT='"SF Arabic","Geeza Pro","Noto Naskh Arabic","Segoe UI",system-ui,sans-serif';
 c.direction='rtl';c.textAlign='center';c.textBaseline='middle';
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,P.bgA);bg.addColorStop(1,P.bgB);
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 const vg=c.createRadialGradient(W/2,-H*.08,0,W/2,-H*.08,W*1.1);vg.addColorStop(0,'#ffffff2e');vg.addColorStop(1,'#0000002e');
 c.fillStyle=vg;c.fillRect(0,0,W,H);
 vodRR(c,50,50,W-100,H-100,40);c.strokeStyle=P.gold;c.lineWidth=5;c.stroke();
 vodRR(c,68,68,W-136,H-136,30);c.strokeStyle=P.gold;c.lineWidth=1.6;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
 [[50,50],[W-50,50],[50,H-50],[W-50,H-50]].forEach(([x,y])=>{c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=P.gold;c.fillRect(-7,-7,14,14);c.restore()});
 vodCross(c,W/2,142,62,P.gold);
 c.font='700 29px '+FONT;
 const bandTxt='برنامج ينبوع الرجاء', bw=c.measureText(bandTxt).width+66;
 vodRR(c,W/2-bw/2,190,bw,52,26);c.fillStyle=P.band;c.fill();c.strokeStyle=P.dim;c.lineWidth=1.4;c.stroke();
 const bInk=vodContrast(P.bandInk,P.band)>=3?P.bandInk:(vodLum(P.band)>.45?'#3a2a10':'#fff4d8');
 c.fillStyle=bInk;c.fillText(bandTxt,W/2,217);
 c.font='800 64px '+FONT;c.fillStyle=P.title;c.fillText('آية اليوم',W/2,296);
 if(dt){c.font='700 25px '+FONT;c.fillStyle=P.date;c.fillText(dt,W/2,350)}
 const px=100,py=396,pw=W-200,ph=626;
 vodRR(c,px,py,pw,ph,22);
 const pg=c.createRadialGradient(W/2,py+ph*.2,0,W/2,py+ph*.2,pw*.9);
 pg.addColorStop(0,P.panel);pg.addColorStop(1,P.panel2);
 c.fillStyle=pg;c.fill();
 c.strokeStyle=P.gold;c.lineWidth=4;c.stroke();
 vodRR(c,px+13,py+13,pw-26,ph-26,14);c.strokeStyle=P.gold;c.lineWidth=1.3;c.globalAlpha=.72;c.stroke();c.globalAlpha=1;
 const vmax=pw-160;
 c.font='700 50px '+FONT;
 let lines=vodWrap(c,txt,vmax), lh=102;
 while(lines.length*lh>ph-210){lh-=6;if(lh<70){c.font='700 44px '+FONT;lines=vodWrap(c,txt,vmax+30);break}}
 const refZone=ref?118:0;
 const areaTop=py+34, areaBot=py+ph-34-refZone;
 const blockH=lines.length*lh;
 let ty=areaTop+(areaBot-areaTop)/2-blockH/2+lh/2;
 c.fillStyle=P.ink;
 for(const ln of lines){c.fillText(ln,W/2,ty);ty+=lh}
 if(ref){
  const ry=py+ph-70;
  c.strokeStyle=P.gold;c.lineWidth=1.4;c.globalAlpha=.8;
  c.beginPath();c.moveTo(W/2-150,ry-52);c.lineTo(W/2-22,ry-52);c.moveTo(W/2+22,ry-52);c.lineTo(W/2+150,ry-52);c.stroke();c.globalAlpha=1;
  c.save();c.translate(W/2,ry-52);c.rotate(Math.PI/4);c.fillStyle=P.gold;c.fillRect(-5,-5,10,10);c.restore();
  c.font='800 36px '+FONT;c.fillStyle=P.ref;c.fillText(ref,W/2,ry);
 }
 if(foot){
  c.font='700 24px '+FONT;
  let ft=foot;while(c.measureText(ft).width>pw-300&&ft.length>12)ft=ft.slice(0,-2);
  const fy=1102, tw=c.measureText(ft).width, cg=tw/2+50, bh=78;
  vodRR(c,px,fy-bh/2,pw,bh,12);
  c.fillStyle=P.panel;c.globalAlpha=.94;c.fill();c.globalAlpha=1;
  c.strokeStyle=P.gold;c.lineWidth=1.6;c.stroke();
  c.fillStyle=P.foot;c.fillText(ft,W/2,fy);
  vodCross(c,W/2-cg,fy,26,P.gold);vodCross(c,W/2+cg,fy,26,P.gold);
 }
 c.font='800 26px '+FONT;
 const wm='ينبوع الرجاء', ww=c.measureText(wm).width;
 c.fillStyle=vodContrast(P.ref,P.bgB)>=2.6?P.ref:(vodLum(P.bgB)>.45?P.ink:P.gold);c.globalAlpha=.9;c.fillText(wm,W/2,1216);c.globalAlpha=1;
 c.strokeStyle=P.gold;c.lineWidth=1.2;c.globalAlpha=.7;
 c.beginPath();c.moveTo(px+50,1216);c.lineTo(W/2-ww/2-36,1216);c.moveTo(W/2+ww/2+36,1216);c.lineTo(px+pw-50,1216);c.stroke();c.globalAlpha=1;
 return cv;
}
function vodShareFallback(url,name){
 const ov=document.createElement('div');ov.className='vod-sh-fb';
 ov.innerHTML=`<div class="vod-sh-in" role="dialog" aria-label="مشاركة آية اليوم"><img src="${url}" alt="آية اليوم"><p>اضغط مطوّلًا على الصورة لحفظها أو مشاركتها</p><div class="vod-sh-b"><a href="${url}" download="${name}">حفظ الصورة</a><button type="button" data-x="1">إغلاق</button></div></div>`;
 document.body.appendChild(ov);
 ov.addEventListener('click',ev=>{if(ev.target===ov||ev.target.dataset.x){ov.remove();URL.revokeObjectURL(url)}});
}
async function vodShare(btn){
 if(btn&&btn.dataset.busy)return;
 if(btn){btn.dataset.busy='1';btn.classList.add('on')}
 try{
  const cv=vodCardCanvas();
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  if(!blob)throw new Error('blob');
  const file=new File([blob],'ayah-'+Date.now()+'.png',{type:'image/png'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:'آية اليوم'})}catch(e){if(!e||e.name!=='AbortError')throw e}
   return;
  }
  vodShareFallback(URL.createObjectURL(blob),file.name);
 }catch(e){try{if(btn){btn.classList.add('err');setTimeout(()=>btn.classList.remove('err'),1600)}}catch(x){}}
 finally{if(btn){delete btn.dataset.busy;btn.classList.remove('on')}}
}

async function vodr(){const hash=location.hash,{d,t,ref,vid,verseStart}=await getVOD();if(location.hash!==hash)return;if(!t){$.innerHTML=banner('آية اليوم','#/','',IM.vd,'كلمة النهاردة')+'<p style="padding:20px">—</p>';return}
const [bookName,chapter,verse]=verseStart;
const bible=await load().catch(()=>null);if(location.hash!==hash)return;
const book=bible?.books.findIndex(b=>b.n===bookName)??-1;
const canLink=book>=0&&chapter<=((bible.books[book]||{}).c||0);
const verseHref=canLink?`#/book/${book}/${chapter}/${verse}`:'';
$.innerHTML=banner('آية اليوم','#/','',IM.vd,'كلمة النهاردة')+`<div style="padding:26px 22px"><div class="vod-day-card"><div class="vod-ref-overline" aria-hidden="true"><svg class="vod-ref-cross" viewBox="0 0 40 40"><path d="M20 2l4 5-1 8h3l5-3 6 8-6 8-5-3h-3l1 8-4 5-4-5 1-8h-3l-5 3-6-8 6-8 5 3h3l-1-8Z"/><path d="M20 10v20M10 20h20"/></svg><span>برنامج ينبوع الرجاء</span><span>آية اليوم</span></div><div class="vod-day-date">آية اليوم · ${ar(d.getDate())} / ${ar(d.getMonth()+1)}</div><div class="vod-day-panel"><div class="vod-day-text">${esc(t)}</div><div class="vod-day-ref">${ref}</div></div><div class="vod-day-footer" dir="rtl"><span aria-hidden="true">☩</span><span class="vod-footer-light">لِيَمْلَأْ كَلَامُ اللهِ يَوْمَكَ رَجَاءً وَسَلَامًا</span><span class="vod-footer-dark">لِيَكُنْ كَلَامُ اللهِ نُورًا لِطَرِيقِكَ وَسَلَامًا لِقَلْبِكَ</span><span class="vod-footer-passion">لِيَمْلَأْ صَلِيبُ الْمَسِيحِ قَلْبَكَ رَجَاءً وَثَبَاتًا</span><span class="vod-footer-resurrection">أَخِيرًا قَدْ قَامَ الرَّبُّ.. لِيَمْلَأَ حَيَاتَكَ بِالرَّجَاءِ وَالْفَرَحِ</span><span aria-hidden="true">☩</span></div><svg class="vod-frame-ornaments" viewBox="0 0 100 65" aria-hidden="true"><path d="M3 60C18 44 32 37 55 22M26 39C18 24 10 22 6 22c4 10 7 16 20 17Zm9-8c-4-12-9-17-18-20 2 8 9 16 18 20Zm10-6c0-11-4-17-11-22-1 9 3 17 11 22ZM22 44c11-1 18 1 22 6-10 3-18 1-22-6ZM34 35c10-2 19-1 25 5-12 4-19 1-25-5Zm12-8c11-5 21-5 29 0-11 6-21 6-29 0Zm8-5C67 9 80 8 84 9c-5 9-16 14-30 13Z"/></svg><svg class="vod-resurrection-lilies" viewBox="0 0 64 43" aria-hidden="true"><path fill="none" stroke="#687341" stroke-width="1.7" stroke-linecap="round" d="M3 36c19 1 33-8 51-22m-31 17C28 23 29 16 28 7m8 18c10 0 17 0 24-5"/><path fill="#829254" d="M9 35c-2-6-6-9-9-9 1 4 5 9 9 9Zm11-3c-4-7-10-11-17-10 2 5 9 10 17 10Zm4-2c7 2 13 1 19-3-9-2-14-1-19 3Zm16-8c-2-8-1-13 4-19 3 8 1 15-4 19Z"/><path fill="#fff9df" stroke="#a99150" stroke-width=".8" d="M29 12c-5 1-9-2-11-7 4 2 7 3 8 2-1-3 0-5 3-7 1 3 2 5 1 7 3-2 6-3 10-2-2 4-6 8-11 7Zm25 4c-4 0-7-1-8-5l6 2c-1-3 1-6 3-8 2 3 2 6 1 8 3-2 5-2 8-2-2 4-5 5-10 5Z"/><path fill="#cb9a3c" d="M27 9h4v2h-4zm25 4h4v2h-4z"/></svg><div class="vod-day-bottom" dir="ltr"><svg class="vod-day-book" viewBox="0 0 104 65" aria-hidden="true" focusable="false"><ellipse cx="52" cy="58" rx="41" ry="4.5" class="vod-book-shadow"/><path class="vod-book-cover" d="M7 21c16-8 33-6 45 2 12-8 29-10 45-2l4 32c-18-7-35-6-49 3-14-9-31-10-49-3z"/><path class="vod-book-leaf" d="M11 16c16-8 31-7 41 2 10-9 25-10 41-2l3 31c-15-6-31-5-44 4-13-9-29-10-44-4z"/><path class="vod-book-binding" d="M52 19v31M19 39c8-3 17-2 25 1m15-13c7-5 16-6 25-4m-25 10c7-5 16-6 25-4m-25 10c7-5 16-6 25-4"/><path class="vod-book-cross" d="M31 19v16m-6-11h12"/></svg><div class="vod-day-acts">${verseHref?`<a class="vod-day-read" href="${verseHref}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14M6 9l3 .5m-3 3 3 .5m6-3.5 3-.5m-3 4 3-.5"/></svg><span>شاهد الآية</span><span aria-hidden="true" class="vod-read-arrow">‹</span></a>`:''}<button type="button" class="vod-day-share" id="vodshare" aria-label="مشاركة الآية كصورة">${VODSI}</button></div></div>${vid?`<div style="margin:20px auto 0;width:270px;max-width:100%;border:3px solid var(--gold);border-radius:22px;overflow:hidden;background:#000"><div class="vt sh" style="background-image:url(https://i.ytimg.com/vi/${vid}/hqdefault.jpg)" onclick="ytp(this,'${vid}',1)"><span>▶</span></div></div>`:''}</div>`;const host=document.createElement('div');$.querySelector('.vod-day-card').parentElement.appendChild(host);vodAsk({card:host});const vsb=$.querySelector('#vodshare');if(vsb)vsb.addEventListener('click',()=>vodShare(vsb));
if(canLink){bookText(book).then(bb=>{const ok=!!(bb&&bb.ch&&bb.ch[chapter-1]&&bb.ch[chapter-1][verse-1]);if(!ok){const a=$.querySelector('.vod-day-read');if(a)a.remove()}}).catch(()=>{})}}

async function vodfill(){try{const V=await dvJson('vod.json'),d=new Date(),n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),r=V[n%V.length],e=document.getElementById('vodc');if(e&&r&&r.t){e.href='#/book/'+r.i+'/'+r.c+'/'+r.v;e.innerHTML='<small>✦ آية اليوم</small><span>'+esc(r.t)+'</span><small>'+r.n+' '+ar(r.c)+': '+ar(r.v)+'</small>'}}catch(x){}}
const SEC=[['الكتاب المقدس','book','#/bible'],['القداسات','chalice','#/lit'],['الأجبية','clock','#/agpeya'],['السنكسار','saint','#/syn'],['القراءات اليومية','rd','#/rd'],['الأعياد والمناسبات','cal','#/occ'],['آية اليوم','vd','#/vod'],['ميديا','play','#/media'],['تماجيد وترانيم','music','#/hymns'],['مسابقات وتسالي','game','#/games'],['سوشيال ميديا','share','#/social']];
const chapWord=n=>n===1?'إصحاح واحد':n===2?'إصحاحان':(n>=3&&n<=10)?ar(n)+' إصحاحات':ar(n)+' إصحاحًا';
const CREDIT='<div class="credit">نص الكتاب المقدس: ترجمة سميث-فان دايك (١٨٦٥)، ملك عام.<br>المصدر: eBible.org (arb-vd)</div>';
let idx=null;
let BIBLE=null;
/* Per-file data versions (data-ver.json): a data file whose content changed gets a new
   ?v= hash, so the service worker refreshes exactly the files that changed and every other
   cached file keeps its old URL. Without this, returning users keep stale data for 12h. */
let DV_MAP=null,DV_JOB=null;
function dvLoad(){
 if(DV_MAP)return Promise.resolve(DV_MAP);
 if(DV_JOB)return DV_JOB;
 DV_JOB=fetch('data-ver.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(m=>{
  if(m&&typeof m==='object'){DV_MAP=m;try{localStorage.yrdv=JSON.stringify(m)}catch(e){}}
  else{try{DV_MAP=JSON.parse(localStorage.yrdv||'null')}catch(e){}}
  return DV_MAP;
 }).catch(()=>{try{DV_MAP=JSON.parse(localStorage.yrdv||'null')}catch(e){}return DV_MAP})
 .finally(()=>{DV_JOB=null});
 return DV_JOB;
}
async function dvUrl(path){
 let m=null;try{m=await dvLoad()}catch(e){}
 const v=m&&m[path]&&m[path].v;
 return path+'?v='+(v||'1');
}
async function dvJson(path){const r=await fetch(await dvUrl(path));if(!r.ok)throw new Error(path);return r.json()}
async function load(){
 if(!BIBLE){
  const r=await fetch(await dvUrl('bible/idx.json'));
  if(!r.ok)throw new Error('bible');
  const ix=await r.json();
  BIBLE={books:ix.map(b=>({n:b.n,t:b.t,c:b.c,nums:b.nums||null,nonum:!!b.nonum,ch:null}))};
 }
 idx=BIBLE.books.map(b=>({n:b.n,t:b.t,c:b.c,nums:b.nums,nonum:b.nonum}));
 return BIBLE;
}
const BOOK_JOBS=new Map();
async function bookText(i){
 const b=(await load()).books[i];
 if(!b)return null;
 if(b.ch)return b;
 let j=BOOK_JOBS.get(i);
 if(!j){
  j=dvUrl('bible/'+i+'.json').then(u=>fetch(u)).then(r=>{if(!r.ok)throw new Error('book');return r.json()})
   .then(d=>{b.ch=d.ch||[];if(d.n)b.n=d.n;if(d.t)b.t=d.t;return b})
   .finally(()=>BOOK_JOBS.delete(i));
  BOOK_JOBS.set(i,j);
 }
 return j;
}
async function bookTexts(ids){const u=[...new Set((ids||[]).filter(i=>Number.isInteger(i)&&i>=0))];await Promise.all(u.map(i=>bookText(i).catch(()=>null)));}
async function bibleAll(){const B=await load();await bookTexts(B.books.map((_,i)=>i));return B;}
async function index(){await load();return idx}
let PARTS=null;
const banner=(t,back,x,img,sub,options={})=>{
 const page=location.hash.split('/')[1]||'';
 const art=img||({games:'banner-games.svg',hymns:'banner-hymns.svg'})[page]||'34-banner.jpg';
 const partId=options.paschaParts?'pascha-drawer':options.readingsParts?'rd-drawer':'';
 const partLabel=page==='book'?'إصحاحات السفر':options.paschaParts?'أيام وساعات البصخة':options.readingsParts?'أقسام القراءات اليومية':'الأجزاء';
 const sectionArt=(page==='agpeya'&&art===IM.a)||(page==='lit'&&art===IM.l)||(page==='bible'&&options.bibleLanding&&art===IM.b)||(page==='rd'&&options.readingsParts&&art===IM.rd)?page:page==='book'&&art===IM.bb?'bible':'';
 const ornament=LIT_ORNAMENT.replace('lit-ornament','yb-ornament');
 const featureFlourish=options.featureLanding==='social'?`<svg class="feature-flourish" viewBox="0 0 180 28" aria-hidden="true" focusable="false"><path d="M2 14L49 12l16 2-16 2Zm176 0-47 2-16-2 16-2ZM90 2l5 7-5 5-5-5Zm0 24-5-7 5-5 5 5ZM90 14c-10-9-13-10-17-7-5 4 1 9 6 6-4 7-10 7-17 1m28 0c10-9 13-10 17-7 5 4-1 9-6 6 4 7 10 7 17 1"/><circle cx="90" cy="14" r="2.6"/></svg>`:options.featureLanding==='games'?`<svg class="feature-games-star" viewBox="0 0 34 34" aria-hidden="true" focusable="false"><path d="m17 2 4.5 9.4 10.5 1.5-7.5 7.4 1.8 10.4-9.3-4.9-9.3 4.9 1.8-10.4L2 12.9l10.5-1.5z"/><path d="m17 5 1 12 10-2-10 3-2 9 1-10-10-3 10 2z"/></svg>`:'';
 return `<header class="banner yb-fusion"${sectionArt?` data-section-art="${sectionArt}"`:``}${options.bibleLanding?' data-bible-landing':''}${options.litLanding?' data-lit-landing':''}${options.agLanding?' data-ag-landing':''}${options.synLanding?' data-syn-landing':''}${options.occLanding?' data-occ-landing':''}${options.baptismFrame?' data-bap-'+options.baptismFrame:''}${options.featureLanding?` data-feature-landing="${options.featureLanding}"`:''} data-art="${art}">${art===IM.l?'<img class="yb-censer" src="lit-reader-assets/censer.png" alt="" decoding="async">':''}<div class="yb-image" aria-hidden="true" style="--yb-photo:url('${art}')"></div>${back?`<a class="back" href="${back}" onclick="return gb()" aria-label="رجوع">›</a>`:''}<button class="mb yr-sidebar-opener" onclick="od('m')" aria-label="${page==='book'?'أسفار الكتاب المقدس':'القائمة'}">☰</button>${(PARTS||partId)&&!options.skipParts?`<button class="mb pb yr-sidebar-opener" onclick="od('p')" aria-label="${partLabel}"${partId?` aria-controls="${partId}" aria-expanded="false"`:''}>☷</button>`:''}<div class="yb-words">${['games','media'].includes(options.featureLanding)?'':(options.synLanding||options.occLanding)?synCross:ornament}${sub?`<p>${sub}</p>`:''}<h1>${options.occLanding?`<svg class="occ-title-frame" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="occ-frame-gold" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff1bf"/><stop offset=".46" stop-color="#d1a04e"/><stop offset=".75" stop-color="#a36b28"/><stop offset="1" stop-color="#e9c273"/></linearGradient><linearGradient id="occ-frame-face" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop class="occ-frame-top"/><stop class="occ-frame-bottom" offset="1"/></linearGradient></defs><path class="occ-frame-edge" d="M32 3H328C341 3 344 11 348 16C360 24 360 40 348 48C344 53 341 61 328 61H32C19 61 16 53 12 48C0 40 0 24 12 16C16 11 19 3 32 3Z" fill="url(#occ-frame-face)" stroke="url(#occ-frame-gold)"/><path class="occ-frame-inset" d="M32 8H328C338 8 340 14 345 20C354 26 354 38 345 44C340 50 338 56 328 56H32C22 56 20 50 15 44C6 38 6 26 15 20C20 14 22 8 32 8Z"/>${['games','media'].includes(options.featureLanding)?`<path class="game-frame-halo" d="M32 3H328C341 3 344 11 348 16C360 24 360 40 348 48C344 53 341 61 328 61H32C19 61 16 53 12 48C0 40 0 24 12 16C16 11 19 3 32 3Z"/><path class="game-frame-rail" d="M32 3H328C341 3 344 11 348 16C360 24 360 40 348 48C344 53 341 61 328 61H32C19 61 16 53 12 48C0 40 0 24 12 16C16 11 19 3 32 3Z"/><path class="game-frame-bulbs" d="M32 3H328C341 3 344 11 348 16C360 24 360 40 348 48C344 53 341 61 328 61H32C19 61 16 53 12 48C0 40 0 24 12 16C16 11 19 3 32 3Z" pathLength="240"/><g class="game-frame-studs"><circle cx="5.5" cy="32" r="4"/><circle cx="354.5" cy="32" r="4"/></g>`:''}</svg>`:''}${t}</h1>${featureFlourish}${options.occLanding?"":(options.agLanding||options.synLanding)?agLandingOrn:ornament}</div>${options.agLanding?agLandingQuick:options.synLanding?synJumpDate:''}</header>${x?`<div class="yb-tools">${x}</div>`:''}`;};
const IM={h:'1-banner-holyweek-5c3f6e0a.jpg',p:'2-banner-passion-96cffc8e.jpg',l:'3-banner-liturgy-0956fca7.jpg',b:'4-banner-bible-9bbad506.jpg',a:'5-banner-agpeya-e59da5ca.jpg',s:'6-banner-synaxarium-9787aed1.jpg',o:'1-about-banner.jpg',t:'2-settings-banner.jpg',ms:'7-banner-stories.webp',mv:'8-banner-verses.webp',oc:'9-banner-occasions.webp',bp:'10-banner-baptism.webp',bq:'11-banner-baptism-order.webp',cr:'16-banner-crown.webp',lk:'17-banner-lakkan.webp',un:'19-banner-unction.webp',bb:'22-banner-bible-book.webp',cn:'21-banner-consecration.webp',mm:'12-banner-media.webp',sc:'13-banner-social.webp',rd:'14-banner-readings.webp',vd:'15-banner-votd.webp',fn:'18-banner-funeral.webp',vn:'20-banner-veneration.webp'};
const OB={crown:[IM.cr,'سر الزيجة'],lakkan:[IM.lk,'غسل الأرجل'],unction:[IM.un,'سر مسحة المرضى'],consecrations:[IM.cn,'خدمة المسيح'],funeral:[IM.fn,'رجاء القيامة'],veneration:[IM.vn,'تماجيد']};
const st=document.createElement('style');st.textContent=`.dr{position:fixed;top:0;bottom:0;width:78%;max-width:320px;background:#fffdf6;z-index:30;overflow:auto;padding:calc(20px + env(safe-area-inset-top)) 12px 20px;transition:transform .25s;box-shadow:0 0 30px #0005}.dl{left:0;transform:translateX(-110%)}.dr2{right:0;transform:translateX(110%)}.dr.on{transform:none}#ov{position:fixed;inset:0;background:#0006;z-index:29;display:none}#ov.on{display:block}.dr a{display:block;padding:13px 10px;border-bottom:1px solid #e0d4b0;color:#2b2418;text-decoration:none;font-size:18px;font-weight:700}.dr h4{color:#1f3a5f;margin:0 0 8px;font-size:19px}.mb{position:absolute;left:12px;top:calc(14px + env(safe-area-inset-top));background:#0007;color:#fff;border:0;border-radius:12px;padding:2px 10px;font-size:24px;z-index:3}.pb{left:64px}.read>div{scroll-margin-top:190px}`;document.head.append(st);
const OV=document.createElement('div'),DM=document.createElement('div'),DP=document.createElement('div');OV.id='ov';DM.className='dr dl';DP.className='dr dr2';document.body.append(OV,DM,DP);
DM.innerHTML='<h4>الأقسام</h4><a href="#/">الرئيسية</a><a href="#/bible">الكتاب المقدس</a><a href="#/agpeya">الأجبية</a><a href="#/lit">القداسات</a><a href="#/syn">السنكسار</a><a href="#/rd">القراءات اليومية</a><a href="#/occ">الأعياد والمناسبات</a><a href="#/vod">آية اليوم</a><a href="#/media">ميديا</a><a href="#/social">سوشيال ميديا</a>';
DM.onclick=e=>{const a=e.target.closest('a');if(a&&!a.classList.contains('hm')&&!a.closest('.kp'))cd()};OV.onclick=()=>cd();
const DMB=DM.innerHTML.replace('<a href="#/">الرئيسية</a>','').replace(/<a href/g,'<a class="mn" href');const HM='<div class="hmr"><a class="hm" href="javascript:void 0" onclick="tgx(this.nextElementSibling,\'hmp\')">⌂ الصفحة الرئيسية</a><button class="pl" aria-label="expand" onclick="tgx(this,\'hmp\')">+</button></div>';
function tgx(a,id){const g=document.getElementById(id);const o=!g.classList.contains('o');a.textContent=o?'−':'+';const T=g._t;if(T)clearTimeout(T);
if(o){g.classList.add('o');g.style.height='0px';void g.offsetHeight;g.style.height=g.scrollHeight+'px';g._t=setTimeout(()=>{g.style.height='auto'},340)}
else{g.style.height=g.scrollHeight+'px';void g.offsetHeight;g.classList.remove('o');g.style.height='0px'}
if(id==='hmp'){const d=document.getElementById('dmb');if(d){if(o){d.style.transition='opacity .32s ease';d.style.opacity='0';setTimeout(()=>{if(g.classList.contains('o'))d.style.display='none'},330)}else{d.style.display='';void d.offsetHeight;d.style.opacity='1'}}}}
function hmTree(){const L=(h,t,c)=>`<a class="${c||''}" href="${h}" onclick="cd()">${t}</a>`;
const kids={'#/lit':LITM.filter(l=>l[2]).map(l=>['#/lit/'+l[0],l[1]]),'#/agpeya':HRS.map((h,i)=>['#/agpeya/'+i,'صلاة '+h[0]]),'#/occ':OCC_ENTRIES.map(o=>['#/occ/'+o[0],o[1]])};
let n=0;const items=SEC.map(x=>{const k=kids[x[2]];if(!k)return '<div class="kr">'+L(x[2],x[0],'mn')+'</div>';const id='ck'+(n++);return `<div class="kr kp" onclick="tgx(this.querySelector('.pl'),'${id}')"><a class="mn" href="javascript:void 0">${x[0]}</a><button class="pl" aria-label="expand">+</button></div><div class="gx" id="${id}"><div class="gi">${L(x[2],x[0],'sb')+k.map(y=>L(y[0],y[1],'sb')).join('')}</div></div>`}).join('');
return '<div class="gx" id="hmp"><div class="gi">'+L('#/','الصفحة الرئيسية','sb')+items+'</div></div>'}
const KIAHK_SUNDAY='#/occ/kiahk-psalmody/sunday';
function kiahkDayLinks(){
 const days=[['الأحد','sunday'],['الاثنين','monday'],['الثلاثاء','tuesday'],['الأربعاء','wednesday'],['الخميس','thursday'],['الجمعة','friday'],['السبت','saturday']];
 const cur=nz(location.hash);
 return '<nav class="kp-day-links" aria-label="أيام الإبصلمودية الكيهكية">'+days.map(([day,id])=>{const href=KIAHK_SUNDAY.replace('/sunday','/'+id);const on=cur===href;return `<a href="${href}"${on?' class="cur" aria-current="page"':''}><b>إبصلمودية ${day}</b>${on?'<i aria-hidden="true">✓</i>':''}</a>`}).join('')+'</nav><a class="kp-days-back" href="#/occ/kiahk-psalmody">رجوع لقائمة الإبصلمودية الكيهكية</a>';
}
function ctx(){const p=nz(location.hash).replace(/^#/,'').split('/').filter(Boolean);const a=(h,l,on)=>`<a href="${h}"${on?' class="cur"':''}>${l}</a>`;let o='';
 if(nz(location.hash)===KIAHK_SUNDAY)return kiahkDayLinks();
 if(p[0]==='lit'&&p[1]){
  const currentGroup=litGroup(p[1]);
  o='<h4>القداسات</h4>'+LITM.filter(l=>l[2]).map(([key,label])=>{
   const href='#/lit/'+key;
   if(key===p[1])return `<a class="cur" aria-current="page" href="${href}">${label}</a>`;
   const sameGroup=currentGroup&&litGroup(key)===currentGroup;
   return `<a href="${href}"${sameGroup?` onclick="sw('${key}');return false"`:''}>${label}</a>`;
  }).join('');
 }
 else if(p[0]==='agpeya'&&p[1]!==undefined)o='<h4>الأجبية: الساعات</h4>'+HRS.map((h,i)=>i===+p[1]?`<a class="cur" href="javascript:void 0">صلاة ${h[0]}</a>`:`<a href="javascript:void 0" onclick="swh(${i})">صلاة ${h[0]}</a>`).join('');
 else if(p[0]==='occ'&&p[1]==='pascha'){let lg='';o='<h4>البصخة</h4>'+OCC.find(x=>x[0]==='pascha')[2].map((x,i)=>(x[2]!==lg?(lg=x[2],`<h5 class="dg">${lg}</h5>`):'')+(p[2]!==undefined&&+p[2]===i?`<a class="cur" href="#/occ/pascha/${i}">${esc(x[0])}</a>`:`<a href="#/occ/pascha/${i}">${esc(x[0])}</a>`)).join('')}
 else if(p[0]==='book'&&p[1]!==undefined&&idx&&idx[+p[1]]){
  const i=+p[1],b=idx[i],testaments=b.t==='NT'?['NT','OT']:['OT','NT'];
  o='<h4>أسفار الكتاب المقدس</h4>'+testaments.map(t=>'<h5 class="dg">'+(t==='NT'?'العهد الجديد':'العهد القديم')+'</h5>'+idx.map((x,j)=>x.t===t?'<a href="#/book/'+j+'"'+(j===i?' class="cur" aria-current="true"':'')+'>'+esc(x.n)+'</a>':'').join('')).join('');
 }
 return o}
function cd(){const kDays=document.querySelector('[data-kp-days]');if(kDays&&DM.classList.contains('on')){kDays.setAttribute('aria-expanded','false');if(DM.contains(document.activeElement))kDays.focus({preventScroll:true})}DM.classList.remove('on');DP.classList.remove('on');OV.classList.remove('on');lockDrawerScroll(false);const drawer=DP.querySelector('#rd-drawer,#pascha-drawer,#kp-sunday-drawer'),trigger=drawer&&drawerTrigger(drawer);if(drawer?.contains(document.activeElement))trigger?.focus({preventScroll:true});if(drawer)drawer.inert=true;trigger?.setAttribute('aria-expanded','false')}
function hlp(sc){if(!PARTS)return;const hr=PARTS.some(x=>x.h);if(!hr&&!document.querySelector('.read>div[id^=s]'))return;const i=hr?-1:curPart(),L=DP.querySelectorAll('.dsc a'),H=nz(location.hash).replace(/^(#\/book\/\d+\/\d+)\/\d+$/, '$1');let el=null;L.forEach((x,k)=>{const on=hr?nz(x.getAttribute('href')||'')===H:k===i;x.classList.toggle('act',on);if(on)el=x});if(sc&&el){const d=DP.querySelector('.dsc');d.scrollTop=Math.max(0,el.offsetTop-d.clientHeight/2+el.offsetHeight/2)}}
window.addEventListener('scroll',()=>hlp(0),{passive:true});
function od(w){cd();const kpPicker=$.querySelector('.kiahk-psalmody details[open]');if(kpPicker&&nz(location.hash)===KIAHK_SUNDAY)kpPicker.open=false;const drawer=w==='p'&&customPartsDrawer();if(drawer){DP.classList.add('on');OV.classList.add('on');drawer.inert=false;drawerTrigger(drawer)?.setAttribute('aria-expanded','true');drawer.querySelector('.rd-drawer-close').focus({preventScroll:true});const current=drawer.querySelector('[aria-current="page"]');if(current?.getBoundingClientRect().bottom>drawer.getBoundingClientRect().bottom)drawer.scrollTop=current.offsetTop-Math.round(drawer.clientHeight/2);lockDrawerScroll(true);return}if(w==='p'&&!PARTS)return;if(w==='p')hlp(0);if(w==='m')DM.innerHTML=HM+'<div class="dsc">'+hmTree()+'<div id="dmb">'+(ctx()||DMB)+'</div>'+'<div class="ver">النسخة '+APPV+'</div></div>';(w==='p'?DP:DM).classList.add('on');if(w==='m'&&/#\/occ\/pascha/.test(location.hash))setTimeout(()=>{const c=DM.querySelector('a.cur');if(c)c.scrollIntoView({block:'center'})},60);OV.classList.add('on');if(w==='p')hlp(1);if(w==='m'&&nz(location.hash)===KIAHK_SUNDAY){const trigger=document.querySelector('[data-kp-days]');trigger?.setAttribute('aria-expanded','true');DM.querySelector('.cur')?.focus({preventScroll:true});const home=DM.querySelector('.hm'),plus=DM.querySelector('.hmr .pl');plus.setAttribute('aria-controls','hmp');plus.setAttribute('aria-expanded','false');plus.setAttribute('aria-label','أقسام الصفحة الرئيسية');const expand=()=>{tgx(plus,'hmp');plus.setAttribute('aria-expanded',String(document.getElementById('hmp').classList.contains('o')))};home.onclick=e=>{e.preventDefault();expand()};plus.onclick=expand}lockDrawerScroll(true)}
function to(i,f){const e=document.getElementById('s'+i);if(!e)return;const b=e.querySelector('.ob');if(!b)return;const o=f===undefined?b.hidden:f;b.hidden=!o;e.querySelector('.pm').textContent=o?'−':'+'}
function gp(i){const sect=document.getElementById('s'+i);if(sect?.dataset.sid){cd();litFallback=null;litPlace({sid:sect.dataset.sid,ratio:0});litSave(litCapture());return;}cd();to(i,true);smf();const e=document.getElementById('s'+i);if(e){const t=SEL={i,o:1,y:0};bannerJumpTo(e,matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth');const fin=()=>{if(SEL===t){t.o=0;t.y=scrollY;hlp(0)}};setTimeout(fin,1200);hlp(0)}}
const LN=s=>s.replace(/[\u064b-\u0652\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064a ]/g,' ').replace(/\s+/g,' ').trim();
const TG=[[/الانافورا|مستحق ?و ?عادل/,1],[/^الاعتراف/,2],[/كلمات التاسيس|لانك في الليله/,3],[/اجيوس|انت هو القيام/,4]];const tg=t=>{const x=LN(t);for(const [r,v] of TG)if(r.test(x))return v;return 0};
function tm(a,b){const g=tg(a);if(g&&g===tg(b))return 1;const pa=a.split('/').map(LN).filter(Boolean),pb=b.split('/').map(LN).filter(Boolean);for(const x of pa)for(const y of pb){if(x.replace(/ /g,'')===y.replace(/ /g,''))return 1;const wx=[...new Set(x.split(' ').filter(w=>w.length>1))],wy=[...new Set(y.split(' ').filter(w=>w.length>1))],i=wx.filter(w=>wy.includes(w)).length;if(i>=2&&i===Math.min(wx.length,wy.length))return 1;if(i>=2&&i/Math.max(wx.length,wy.length)>=.6)return 1}return 0}
function swmap(S,T,i){const n=S.length,m=T.length,best=(k)=>{const c=[];T.forEach((t,j)=>{if(tm(S[k].t,t.t))c.push(j)});if(!c.length)return -1;const rp=k/n;c.sort((x,y)=>Math.abs(x/m-rp)-Math.abs(y/m-rp));return c[0]};let j=best(i);if(j>=0)return {j,exact:1};for(let k=i-1;k>=0;k--){j=best(k);if(j>=0)return {j,exact:0}}return {j:0,exact:0}}
let bannerScrollY=0,bannerTravel=0,bannerCondensed=false,bannerFrame=0,bannerJumpUntil=0;
function setBannerScroll(compact){
 bannerScrollY=Math.max(0,scrollY);bannerTravel=0;bannerCondensed=compact;
 document.documentElement.classList.toggle('yr-banner-compact',compact);
}
function trackBannerScroll(){
 const y=Math.max(0,scrollY),delta=y-bannerScrollY;bannerScrollY=y;
 updateReadingStrip();
 if(litRestore||performance.now()<bannerJumpUntil||document.documentElement.classList.contains('yr-drawer-open'))return;
 if(y<=8){bannerTravel=0;bannerCondensed=false}
 else if(delta){if(Math.sign(delta)!==Math.sign(bannerTravel))bannerTravel=0;bannerTravel+=delta;
  if(bannerTravel>=24)bannerCondensed=true;
  if(bannerTravel<=-18)bannerCondensed=false;
 }
 if(document.documentElement.classList.contains('yr-banner-compact')!==bannerCondensed){document.documentElement.classList.toggle('yr-banner-compact',bannerCondensed);smf()}
}
addEventListener('scroll',()=>{if(!bannerFrame)bannerFrame=requestAnimationFrame(()=>{bannerFrame=0;trackBannerScroll()})},{passive:true});
for(const input of ['touchstart','wheel','keydown'])addEventListener(input,()=>{bannerJumpUntil=0},{passive:true});
function bannerJumpTo(el,behavior='instant'){
 smf();bannerTravel=0;bannerJumpUntil=behavior==='smooth'?performance.now()+1200:0;
 el.scrollIntoView({block:'start',behavior});bannerScrollY=Math.max(0,scrollY);
}
function pinnedBannerHeight(b){
 if(!b)return 0;
 if(bannerCondensed&&b.classList.contains('yb-fusion')){
  const style=getComputedStyle(b,'::after'),scale=b.currentCSSZoom??Number(getComputedStyle(document.documentElement).getPropertyValue('--z')||1);
  return parseFloat(style.height)*scale;
 }
 return b.getBoundingClientRect().height;
}

function pinBannerControls(){
 const b=$.querySelector('.yb-fusion');if(!b)return;
 const anchor=b.closest('.bp-search-banner')||b;
 if(anchor.nextElementSibling?.classList.contains('yr-section-rail'))return;
 const groups=[];
 const railClass='.yb-tools,.ctl,.view-toggle,.tabs,.bp-entry,.kh-entry';
 for(let el=anchor.nextElementSibling;el?.matches(railClass);el=el.nextElementSibling){
  const inner=el.matches('.yb-tools')?el.querySelector('.sw'):null;
  groups.push({el,group:inner||el});
 }
 const firstContent=groups.length?groups.at(-1).el.nextElementSibling:anchor.nextElementSibling;
 const mode=firstContent?.matches('.bp-shell')&&firstContent.querySelector(':scope > .bp-modes');
 const pas=firstContent?.matches('.pas-bar')&&firstContent;
 if(mode)groups.push({el:mode,group:mode});
 if(pas)groups.push({el:pas,group:pas});
 if(!groups.length)return;
 const rail=document.createElement('div'),strip=document.createElement('div');
 rail.className='yr-section-rail';strip.className='yr-section-strip';rail.append(strip);anchor.after(rail);
 for(const {el,group} of groups){group.classList.add('yr-strip-group');strip.append(group);if(el!==group)el.remove();}
}
function hbot(){
 const b=$.querySelector('.banner');if(!b)return 182;
 const tools=(b.closest('.bp-search-banner')||b).nextElementSibling;
 return Math.ceil(pinnedBannerHeight(b)+(tools?.classList.contains('yr-section-rail')?tools.getBoundingClientRect().height:0));
}
function updateReadingStrip(){
 const links=$.querySelectorAll('.yr-section-strip [data-rd-strip-section]');if(!links.length)return;
 const line=hbot()+28,headings=$.querySelectorAll('.rdp h2[id]');
 const current=(Array.from(headings).findLast(h=>h.getBoundingClientRect().top<=line)||headings[0])?.id;
 for(const link of links){if(link.dataset.rdStripSection===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
}
function smf(){
 pinBannerControls();
 const b=$.querySelector('.yb-fusion');
 if(b)$.style.setProperty('--banner-sticky-edge',`${pinnedBannerHeight(b)/(b.currentCSSZoom||Number(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1)}px`);
 else $.style.removeProperty('--banner-sticky-edge');
 const offset=(hbot()+8)/(b?.currentCSSZoom||Number(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1);
 let st=document.getElementById('smst');if(!st){st=document.createElement('style');st.id='smst';document.head.appendChild(st)}
 st.textContent='.read>div,.read>p[id^=v],.rdp h2,.bp-found{scroll-margin-top:'+offset+'px!important}';
 updateReadingStrip();
}
let SEL=null;
function curPart(){if(SEL){if(SEL.o||Math.abs(scrollY-SEL.y)<140)return SEL.i;SEL=null}let b=0;const h=hbot(),P=h+(innerHeight-h)*.6;document.querySelectorAll('.read>div[id^=s]').forEach(e=>{if(e.getBoundingClientRect().top<=P)b=+e.id.slice(1)});return b}
async function sw(to){const from=location.hash.split('/')[2];if(litGroup(from)&&litGroup(from)===litGroup(to)){litSwap(to);return}if(LIT_PAUSED.has(from)||LIT_PAUSED.has(to)){history.replaceState({n:N},'','#/lit/'+to);route();return}const S=LITC[from].parts,i=curPart();const T=(LITC[to]||(LITC[to]=await dvJson('lit-'+to+'.json'))).parts;const r=swmap(S,T,i),nm=LITM.find(x=>x[0]===to)[1];sessionStorage.swp=r.j;sessionStorage.swm=r.exact?'':'ما فيش الجزء ده («'+S[i].t+'») في '+nm+'، فوصلت لأقرب جزء: «'+T[r.j].t+'»';history.replaceState({n:N},'','#/lit/'+to);route()}
const SWB=cur=>'<div class="sw">'+[['basil','باسيلي'],['gregory','غريغوري'],['cyril','كيرلسي']].map(([k,t])=>{const on=LITM.find(x=>x[0]===k);return k===cur?`<b class="on">${t}</b>`:on&&on[2]?`<button onclick="sw('${k}')">${t}</button>`:`<button disabled>${t}</button>`}).join('')+'</div>';

function hk(s){const n=(s.t||s.c.slice(0,30)).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْ]/g,'').trim();if(/^(من )?المزمور الخمسون/.test(n))return 'p50';if(/^(من )?المزمور/.test(n))return 'psalm';if(/^(ال)?انجيل/.test(n))return 'gospel';if(/^(ال)?قطع/.test(n))return 'qata';if(/^تسبحة/.test(n))return 'tasbeha';if(/^بسم الاب/.test(n))return 'open';if(/^التحليل|^تحليل/.test(n))return 'absol';return n.split(/\s+/).slice(0,3).join(' ')}
async function swh(to){cd();const from=+location.hash.split('/')[2];AG=AG||await dvJson('39-agpeya.json');const S=AG[HRS[from][2]],T=AG[HRS[to][2]],i=curPart(),K=S.map(hk),TK=T.map(hk);let j=-1,ex=0;for(let k=i;k>=0&&j<0;k--){j=TK.indexOf(K[k]);if(j>=0&&k===i)ex=1}if(j<0)j=0;const lb=s=>s.t||(s.c.split(/\s+/).slice(0,4).join(' ')+'…');sessionStorage.swp=j;sessionStorage.swm=ex?'':'ما فيش «'+lb(S[i])+'» في صلاة '+HRS[to][0]+'، فوصلت لأقرب جزء: «'+lb(T[j])+'»';history.replaceState({n:N},'','#/agpeya/'+to);route()}
function g2c(dt){const y=dt.getFullYear(),m=dt.getMonth()+1,d=dt.getDate();const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;const jdn=d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;const n=jdn-1825030,st=k=>365*(k-1)+Math.floor(k/4);let cy=Math.floor(n/365.25)+1;while(st(cy+1)<=n)cy++;while(st(cy)>n)cy--;const z=n-st(cy);return {y:cy,m:Math.floor(z/30)+1,d:z%30+1}}

const synCross=`<svg class="syn-coptic-cross" viewBox="0 0 72 76" aria-hidden="true"><path d="M30 19c-9-3-5-13 1-11 0-8 10-8 10 0 7-2 10 8 1 11v12h12c2-9 12-6 11 0 8 0 8 10 0 10 1 6-9 9-11 0H42v14c8 2 7 12 0 12-1 9-11 9-12 0-7 0-8-10 0-12V41H18c-2 9-12 6-11 0-8 0-8-10 0-10-1-6 9-9 11 0h12Z"/><path d="M36 10v55M9 36h54m-27-7 7 7-7 7-7-7Z" class="syn-metal"/></svg>`;
const synJumpDate=`<button class="syn-jump-date" type="button" onclick="synOpenDate()" aria-label="اختيار تاريخ في السنكسار"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/></svg></button>`;
const synScrollCorner=`<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M2 34V12Q3 3 12 2h22M4 23c9 1 6-13 17-15 5-1 8 3 5 7-3 3-7-1-4-3M6 18q-5-7 3-10c6-2 8 5 3 6-2 1-3-3-1-3M13 10q3-8 13-6m3 0q0 7 10 3M8 25q9 1 9-8m-13 9q8 4 3 13m13-31q6 6 12 2m-16 9q3 8-6 12"/><path d="M19 6q5-7 11-1-5 2-11 1M6 20q9 3 4 9Q6 26 6 20m21-4q9-10 15-7-4 7-15 7M16 29q-4 8-7 12-2-6 7-12" class="syn-corner-leaf"/></svg>`;
const synStoryFrame='<span class="syn-corners" aria-hidden="true">'+synScrollCorner.repeat(4)+'</span>';
const synStoryMarkup=x=>{const [first='',...rest]=x.p;const split=first.match(/^(.+?)(?:\.\s+)(?=(?:كان|وكان|ولما|وكانت|فكان|وكانوا|وكانت|فقال|وبينما|وكانت|وهذا|وكان قد)\s)/u);const lead=split?split[1]+'.':first;const more=[...(split?[first.slice(split[0].length)]:[]),...rest];return `<article class="syn-story">${synStoryFrame}<h3>${esc(x.t)}</h3>${agLandingOrn}${lead?`<p class="syn-excerpt">${esc(lead)}</p>`:''}${more.length?`<details><summary><span>اقرأ السيرة كاملة</span><span>إخفاء بقية السيرة</span></summary>${more.map(q=>`<p>${esc(q)}</p>`).join('')}</details>`:''}</article>`};
const CM=['توت','بابه','هاتور','كيهك','طوبة','أمشير','برمهات','برمودة','بشنس','بؤونة','أبيب','مسرى','النسيء'];let SYN;
const cdn=(y,m)=>m<13?30:(y%4===3?6:5);
function synGregorian(y,m,d){const dt=new Date(1970,0,1,12);dt.setDate(dt.getDate()+1825030-2440588+365*(y-1)+Math.floor(y/4)+(m-1)*30+d-1);return dt}
function synParse(k){if(!/^\d{4}-\d\d-\d\d$/.test(k||''))return null;const [y,m,d]=k.split('-').map(Number);if(y<284)return null;const dt=new Date(y,m-1,d,12);return iso(dt)===k?dt:null}
function synRouteDate(dt){return '#/syn/'+iso(dt)}
const synDateText=dt=>`${ar(dt.getDate())} ${GMN[dt.getMonth()]} ${ar(dt.getFullYear())}`;
function synOpenDate(){const modal=document.getElementById('syn-date-dialog');if(modal&&!modal.open)modal.showModal()}
function synApplyDate(e){e.preventDefault();const dt=synParse(document.getElementById('syn-gregorian').value);if(!dt)return;document.getElementById('syn-date-dialog').close();if(location.hash!==synRouteDate(dt))location.hash=synRouteDate(dt)}
async function synr(p){
 const routeHash=location.hash;nav(0);PARTS=null;DP.innerHTML='';const now=new Date(),t=g2c(now);let dt=synParse(p[1])||now;
 const legacy=/^(\d{1,2})-(\d{1,2})$/.exec(p[1]||'');
 if(legacy){const [,mm,dd]=legacy,m=+mm,d=+dd;if(m>=1&&m<=13&&d>=1&&d<=(m<13?30:6)){let y=t.y;while(d>cdn(y,m))y++;dt=synGregorian(y,m,d)}}
 const {y,m,d}=g2c(dt),mx=cdn(y,m),k=iso(dt),isT=k===iso(now);
 try{if(!SYN?.[m+'-1'])SYN=Object.assign(SYN||{},await dvJson('syn-'+m+'.json'))}catch(x){}
 if(location.hash!==routeHash)return;
 const step=n=>{const shifted=new Date(dt);shifted.setDate(dt.getDate()+n);return synRouteDate(shifted)};
 const e=SYN?.[m+'-'+d]||[];
 const ms=CM.map((n,i)=>`<option value="${i+1}"${i+1===m?' selected':''}>${n}</option>`).join(''),ds=Array.from({length:mx},(_,i)=>`<option value="${i+1}"${i+1===d?' selected':''}>${ar(i+1)}</option>`).join('');
 const dateText=synDateText(dt);
 const controls=`<div class="syn-date-controls"><button type="button" class="syn-date-trigger" onclick="synOpenDate()">${rdCalendar} اختر تاريخًا</button>${isT?'':'<a class="syn-today" href="#/syn">اليوم</a>'}</div>`;
 const modal=`<dialog id="syn-date-dialog" dir="rtl" aria-labelledby="syn-date-heading"><form onsubmit="synApplyDate(event)"><button aria-label="إغلاق" type="button" class="syn-date-close" onclick="this.closest('dialog').close()" autofocus>×</button><div class="syn-date-icon">${rdCalendar}</div><h2 id="syn-date-heading">اختر تاريخًا</h2><p>اعرض تذكار أي يوم في السنكسار</p><label for="syn-gregorian">التاريخ الميلادي</label><input id="syn-gregorian" type="date" lang="ar" value="${k}" min="0284-08-29" max="9999-12-31" aria-describedby="syn-date-readable" oninput="const dt=synParse(this.value);document.getElementById('syn-date-readable').value=dt?synDateText(dt):''" required><output id="syn-date-readable" for="syn-gregorian">${dateText}</output><button class="syn-date-submit" type="submit">عرض السنكسار</button></form></dialog>`;
 $.innerHTML=banner('السنكسار','','',IM.s,'',{synLanding:true})+`<div class="syn"><div class="sd"><a href="${step(-1)}" class="sb" aria-label="اليوم السابق"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg></a><div class="sc"><b>${ar(d)} ${CM[m-1]}</b><i>${isT?'اليوم · ':''}${dateText}</i><span class="syn-coptic-year">${ar(y)} للشهداء</span></div><a href="${step(1)}" class="sb" aria-label="اليوم التالي"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m13 4-6 6 6 6"/></svg></a>${controls}</div>`+(e.length?e.map(synStoryMarkup).join(''):'<div class="soon">مفيش سنكسار متاح لليوم ده.</div>')+`<div class="sp" data-year="${y}"><select onchange="synp()" id="sm" aria-label="الشهر القبطي">${ms}</select><select onchange="synp(1)" id="sdd" aria-label="اليوم القبطي">${ds}</select></div><div class="credit">السنكسار: من مشروع Katameros (github.com/pierresaid/katameros-api)، رخصة MIT.</div>${modal}</div>`;window.scrollTo(0,0)
}
function synp(k){const sel=document.getElementById('sm'),m=+sel.value,y=+sel.parentElement.dataset.year,d=k?+document.getElementById('sdd').value:1;location.hash=synRouteDate(synGregorian(y,m,Math.min(d,cdn(y,m))))}
const _s3=document.createElement('style');_s3.textContent='.syn{padding:14px 18px 30px}.syn .sd{display:flex;align-items:center;justify-content:space-between;background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:10px 14px}.syn .sc{text-align:center}.syn .sc b{display:block;font-size:22px;color:#1b2f55}.syn .sc i{font-style:normal;font-size:13px;color:#8a7f66}.syn .sb{font-size:30px;text-decoration:none;color:#1b2f55;padding:0 12px}.syn .sp{display:flex;gap:8px;margin:12px 0;align-items:center}.syn select{font:inherit;padding:8px;border-radius:12px;border:1.5px solid var(--line);background:#fffdf6;color:#1b2f55;flex:1}.syn .sb2{background:#1b2f55;color:#fff;border-radius:12px;padding:8px 12px;text-decoration:none;font-size:14px}.syn h3{color:#1b2f55;margin:20px 0 6px;font-size:19px}.syn p{line-height:2;font-size:17px;margin:0 0 10px}';document.head.appendChild(_s3);

IC.h_vd='<g stroke="#e8c566" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="14" r="5.5" fill="#2f5688"/><path d="M24 3v3M24 22v3M12 14h3M33 14h3M15.500 5.500l2 2M32.500 5.500l-2 2M15.500 22.500l2-2M32.500 22.500l-2-2"/><path d="M6 31c7-2 12-1 18 2 6-3 11-4 18-2v12c-7-2-12-1-18 2-6-3-11-4-18-2z" fill="#2f5688"/><path d="M24 33v12" stroke-width="1.8"/></g>';
IC.rd='<path d="M24 12c-4-3-9-4-14-3v26c5-1 10 0 14 3 4-3 9-4 14-3V9c-5-1-10 0-14 3zM24 12v26M14 17h5M14 22h5M29 17h5M29 22h5"/>';
let RD={};const iso=dt=>dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
const DAYN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],GMN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function rdv(segs,ov,bi){const o=[];for(const [c,r] of segs){for(const x of r.split(',')){const [a,b]=x.split('-').map(Number);for(let n=a;n<=(b||a);n++){let t=ov&&ov[c+':'+n];if(!t&&BIBLE.books[bi]&&BIBLE.books[bi].ch[c-1])t=BIBLE.books[bi].ch[c-1][n-1];if(t)o.push('<sup>'+ar(n)+'</sup> '+esc(t))}}}return o.join(' ')}
const currentReadingDay=()=>iso(new Date(Date.now()+7*36e5));
const rdGlyph=(path,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const rdCorner='<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M2 28C2 10 10 2 28 2h10M6 31C6 17 11 9 21 7c6-1 9 3 7 7-2 3-7 3-8-1m-12 9c2-5 7-7 10-4 3 4 0 8-4 8m19-23c-1 4 0 7 6 9M4 33c3 1 5 4 5 7M12 14c1-4 3-6 8-7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="14" cy="13" r="1.3" fill="currentColor"/><circle cx="25" cy="11" r="1.15" fill="currentColor"/></svg>';
const rdCalendar=rdGlyph('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>');
const rdClock=rdGlyph('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
const rdCross=rdGlyph('<path d="m12 2 1.6 2-1 1v4h4l1-1 2 1.6-2 1.5-1-1h-4v8l1 1-1.6 2-1.6-2 1-1v-8h-4l-1 1-2-1.5 2-1.6 1 1h4V5l-1-1z" fill="currentColor"/>');
const rdSize=(d)=>`<button type="button" class="rd-size" dir="ltr" aria-label="${d>0?'تكبير':'تصغير'} خط القراءات" onclick="rdz(${d})">A${d>0?'+':'−'}</button>`;
function rdJump(id){const h=document.getElementById(id);if(!h)return;setBannerScroll(true);bannerJumpTo(h,matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth')}
const rdControls=()=>`<span class="rbs"><button type="button" class="rd-mark" role="switch" aria-checked="true" onclick="rdt()"><span class="rd-switch" aria-hidden="true"></span><span>إظهار التشكيل</span></button>${rdSize(1)}${rdSize(-1)}</span>`;

async function rdr(p){const routeHash=location.hash;nav(0);PARTS=null;DP.innerHTML='';await load();const td=currentReadingDay();let k=/^\d{4}-\d\d-\d\d$/.test(p[1]||'')?p[1]:td;const f=k<'2027-05-01'?'rd1':'rd2';
 try{if(!RD[f])RD[f]=await dvJson(f+'.json')}catch(x){}
 if(location.hash!==routeHash)return;
 const dt=new Date(k+'T12:00:00'),sh=n=>{const q=new Date(dt);q.setDate(q.getDate()+n);return iso(q)},e=(RD.rd1&&RD.rd1[k])||(RD.rd2&&RD.rd2[k]);const c=g2c(dt);
 if(e){try{await bookTexts(e.flatMap(s=>s[1].flatMap(u=>u[1].map(q=>q[0]))))}catch(x){}}
 let body='';if(e)body=e.map((s,i0)=>`<h2 id="rs${i0}"><span class="rd-section-name">${esc(s[0])}${rdCross}</span>${rdControls()}</h2>`+s[1].map(u=>(u[0]?`<h3>${esc(u[0])}</h3>`:'')+u[1].map(q=>{const bk=BIBLE.books[q[0]];const nm=bk?bk.n:'';const t=rdv(q[2],q[3],q[0]);return t?`<div class="rp"><b>${esc(nm)} ${ar(q[1])}</b><p>${t}</p></div>`:''}).join('')).join('')).join('');
 else body='<div class="soon">مفيش قراءات متاحة لليوم ده.</div>';
 const rbt=e?e.map((s,i0)=>[s[0]==='العشية'?'عشية':s[0]==='باكر'?'باكر':s[0]==='قداس'?'قداس':'',i0]).filter(x=>x[0]).map(x=>`<button data-rd-strip-section="rs${x[1]}" onclick="rdJump('rs${x[1]}')">${x[0]}</button>`).join(''):'';
 const dateLabel=`${DAYN[dt.getDay()]} ${ar(dt.getDate())} ${GMN[dt.getMonth()]} ${ar(dt.getFullYear())}`;
 const prev=rdGlyph('<path d="m14 5-7 7 7 7"/>'),next=rdGlyph('<path d="m10 5 7 7-7 7"/>');
 const dateCard=`<section class="rd-date-card" aria-label="القراءات المعروضة">${['tl','tr','bl','br'].map(c=>`<span class="rd-corner rd-${c}" aria-hidden="true">${rdCorner}</span>`).join('')}<div class="sd"><a href="#/rd/${sh(-1)}" class="sb" aria-label="قراءات اليوم السابق">${prev}</a><div class="sc" dir="rtl"><span class="rd-date-label">القراءات المعروضة</span><b>${dateLabel}</b><i>${ar(c.d)} ${CM[c.m-1]} ${ar(c.y)} للشهداء</i></div><a href="#/rd/${sh(1)}" class="sb" aria-label="قراءات اليوم التالي">${next}</a></div><p class="rd-rollover-note">${rdClock}<span>بعد الساعة ٥ مساءً، بتظهر قراءات اليوم التالي</span></p><div class="rd-date-actions"><label class="rd-calendar-pill"><span aria-hidden="true">${rdCalendar}</span><input type="date" id="rdd" aria-label="اختر يوم" value="${k}" min="2026-11-26" max="2027-12-30" onchange="if(this.value)location.hash='#/rd/'+this.value"></label><bdi class="rd-date-value" dir="ltr">${ar(k.replaceAll('-','/'))}</bdi>${k===td?'':'<a href="#/rd" class="sb2">اليوم</a>'}</div></section>`;
 $.innerHTML=banner('القراءات اليومية','#/',rbt?`<div class="sw rd-main-tools" aria-label="أقسام القراءات وحجم الخط">${rbt}${rdSize(-1)}${rdSize(1)}</div>`:'',IM.rd,'',{readingsParts:true})+`<div class="syn rdp" data-rd-date="${k}">${dateCard}${body}<div class="credit">جدول القراءات: من مشروع Katameros (github.com/pierresaid/katameros-api)، رخصة MIT. نص الكتاب المقدس: فان دايك.</div></div>`;
 setReadingParts(e||[],dateLabel,k);rda();window.scrollTo(0,0)
}
const TSHR=/[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
function rda(){const on=localStorage.yrdt==='1',z=+localStorage.yrrz||0;document.querySelectorAll('.rdp .rd-mark').forEach(b=>b.setAttribute('aria-checked',String(!on)));const r=document.querySelector('.rdp');if(r)r.style.setProperty('--rz',z+'px')}
function rdt(){YRS.ts(localStorage.yrdt!=='1');rda()}
function rdz(d){localStorage.yrrz=Math.max(-6,Math.min(14,(+localStorage.yrrz||0)+d*2));rda()}
const _s8=document.createElement('style');_s8.textContent='.dsc h5.dg{margin:14px 4px 4px;color:#9a7b1c;font-size:15px;border-bottom:1px solid #e3c77a;padding-bottom:3px}';document.head.appendChild(_s8);
const _s9=document.createElement('style');_s9.textContent='.ctl button{direction:ltr;unicode-bidi:isolate}.rdp .rp p{font-size:calc(var(--fs,24px) + var(--rz,0px))}.rdp .rbs{display:flex;gap:5px;flex:none}.rdp .rbs button{font:inherit;font-size:12px;font-weight:700;padding:4px 8px;border-radius:12px;border:1.5px solid #1b2f55;background:#fffdf6;color:#1b2f55;white-space:nowrap}.rdp h2 span:first-child{flex:1}';document.head.appendChild(_s9);
const _s4=document.createElement('style');_s4.textContent='.rdp .sd{padding:10px 6px;gap:2px}.rdp .sd .sb{min-width:44px;min-height:44px;padding:0 6px;display:grid;place-items:center}.rdp .sc{line-height:1.45;min-width:0}.rdp .sc b{font-size:1.25rem}.rdp .sc i{color:#645941;font-size:.875rem}.rdp .rd-date-label{display:block;font-family:PeterCairo,sans-serif;color:#4c493e;font-size:.75rem;font-weight:700;margin-bottom:2px}.rdp .rd-rollover-note{margin:6px 0 0;text-align:center;font-family:PeterCairo,sans-serif;font-size:.875rem;line-height:1.5;color:#51452b}.rdp .sp{margin-top:8px}.rdp h2{scroll-margin-top:calc(178px + env(safe-area-inset-top));display:flex;align-items:center;justify-content:space-between;gap:8px;color:#9a7b1c;margin:24px 0 4px;font-size:21px;border-bottom:1.5px solid #e3c77a}.rdp .rp{margin:8px 0 14px}.rdp .rp b{color:#1b2f55;font-size:16px}.rdp sup{color:#9a7b1c;font-size:11px;margin-left:2px}.rdp input[type=date]{font:inherit;flex:1;padding:8px;border-radius:12px;border:1.5px solid var(--line);background:#fffdf6;color:#1b2f55}';document.head.appendChild(_s4);
let SWP=null;
function swd(){if(sessionStorage.swp===undefined)return;const k=+sessionStorage.swp,m=sessionStorage.swm;sessionStorage.removeItem('swp');sessionStorage.removeItem('swm');SWP={k,m}}
function swgo(first){if(!SWP)return;const {k,m}=SWP;to(k,true);smf();const el=document.getElementById('s'+k);if(el){bannerJumpTo(el);SEL={i:k,o:0,y:scrollY};hlp(0)}if(first&&m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),5000)}}
function swfin(){if(!SWP)return;swgo(1);setTimeout(()=>swgo(0),150);setTimeout(()=>{swgo(0);SWP=null},450)}
const _st=document.createElement('style');_st.textContent='.stg a.abt,.ab .cfbtn{}.ab .cfbtn{display:flex;align-items:center;justify-content:space-between;width:100%;font:inherit;font-size:18px;font-weight:800;color:var(--navy);text-align:start;cursor:pointer}.ab .cfbtn b{font-size:24px;color:var(--gold)}.ab .cfbtn{justify-content:center;background:var(--navy);color:#fff6dc;border:2px solid var(--gold);border-radius:16px;padding:15px 12px;box-shadow:0 4px 12px #1d3f6655}.ab .cfbtn span{color:#fff6dc}.ab .cfbtn b{display:none}.cfmod{position:fixed;inset:0;z-index:60;background:#0008;display:flex;align-items:center;justify-content:center;padding:16px}.cfbox{position:relative;width:100%;max-width:420px;max-height:90vh;overflow:auto;background:var(--card);border-radius:22px;padding:20px 16px 16px;box-shadow:0 10px 40px #0007;animation:cfin .2s ease-out}.cfbox h3{margin:0 0 12px;text-align:center;color:var(--navy);font-size:20px}.cfx{position:absolute;top:8px;left:10px;border:0;background:none;font-size:22px;color:var(--soft);padding:6px 10px}@keyframes cfin{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}.cfbox #cft,.cfbox #cfn,.cfbox #cfm,.cfbox #cfp{width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:14px;padding:11px 12px;font:inherit;font-size:16px;background:#fffdf6;color:var(--ink);margin-bottom:10px;text-align:start}.cfbox #cft{resize:vertical;direction:rtl;text-align:right}.cfbox .cfs{width:100%;border:0;border-radius:14px;background:var(--navy);color:#fff6dc;font:inherit;font-size:18px;font-weight:800;padding:12px}.cfbox .cfs:disabled{opacity:.6}.cfbox .cfe{color:#a33;font-size:14px;margin:-4px 0 8px}.cfbox .cfok{padding:10px 4px;font-size:17px;line-height:1.9;text-align:center}.cfbox .cfok b{display:block;font-size:34px;color:var(--gold)}.cfbox #cfm::placeholder,.cfbox #cfp::placeholder{text-align:right}.ab{padding-bottom:110px}.ab #cft{width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:14px;padding:12px;font:inherit;font-size:16px;background:#fffdf6;color:var(--ink);resize:vertical;direction:rtl;text-align:right}.ab #cfn,.ab #cfm,.ab #cfp{width:100%;box-sizing:border-box;margin-bottom:10px;text-align:start;border:1.5px solid var(--line);border-radius:14px;padding:11px 12px;font:inherit;font-size:16px;background:#fffdf6;color:var(--ink)}.ab #cfm::placeholder,.ab #cfp::placeholder{text-align:right}.ab .cfs{margin-top:10px;width:100%;border:0;border-radius:14px;background:var(--navy);color:#fff6dc;font:inherit;font-size:18px;font-weight:800;padding:12px}.ab .cfs:disabled{opacity:.6}.ab .cfe{color:#a33;font-size:14px;margin-top:6px}.ab .cfok{padding:10px 4px;font-size:17px;line-height:1.9}.ab .cfok b{display:block;font-size:34px;color:var(--gold)}.ab .nm{margin:4px 0 2px;font-size:20px;font-weight:800;color:var(--ink)}.ab .sg.ai{text-align:right}.ab .ai h3{text-align:center;margin:0 0 10px}.ab .ai p.sig{margin:6px 0 0;text-align:left;font-weight:800;font-size:17px;color:var(--navy)}.ab .ai p{margin:0 0 12px;line-height:2;font-size:17px;color:var(--ink)}.stg a.abt{display:flex;align-items:center;justify-content:space-between;text-decoration:none;color:var(--navy);font-weight:800;font-size:18px}.stg a.abt b{font-size:24px;color:var(--gold)}.ab{padding:18px 16px 24px}.ab .sg{text-align:center}.ab .ph{border:2px dashed #c8a24a;border-radius:14px;padding:14px;margin:8px 0;color:#8a7f66;background:#fffaf0;font-size:16px}.ab .ph.lg{min-height:90px;text-align:right;line-height:1.8}@keyframes r4{0%{transform:scale(1);filter:drop-shadow(0 0 0 #e3c77a00)}40%{transform:scale(.88);filter:drop-shadow(0 0 6px #d4af37cc)}100%{transform:scale(1);filter:drop-shadow(0 0 0 #e3c77a00)}}@keyframes r5{0%{transform:scale(1);opacity:1}40%{transform:scale(.94);opacity:.7}100%{transform:scale(1);opacity:1}}.s,.t,nav a,.chs a,.tabs a{position:relative}.pr .c,nav a.pr span{animation:r4 .34s ease-out}.chs a.pr,.tabs a.pr,.mb.pr,.back.pr{animation:r5 .3s ease-out}@media(prefers-reduced-motion:reduce){.pr .c,nav a.pr span,.chs a.pr,.tabs a.pr,.mb.pr,.back.pr{animation:none}}.banner.im{position:relative;height:250px;background-size:cover;background-position:center;border-radius:0 0 34px 34px}.banner.im:before{display:none}.banner.im .bt{position:relative;z-index:1;width:100%;box-sizing:border-box;text-align:center;padding:40px 12px 14px;background:linear-gradient(transparent,rgba(0,0,0,.65))}.banner.im h1{font-size:30px;font-weight:700;margin:0 0 4px;color:#fff}.banner.im .bt p{margin:0;font-size:14px;color:#fff}.banner.im .sw{justify-content:center;margin:10px 0 0}.banner.hs{flex-direction:column;justify-content:flex-end;align-items:center}.banner.hs h1{font-size:30px;margin:0 0 8px}.banner .sw{position:relative;display:flex;gap:6px;z-index:3;white-space:nowrap;margin-bottom:14px}.banner .sw button,.banner .sw b{font:inherit;font-size:13px;font-weight:700;padding:6px 10px;border-radius:16px;border:1px solid #e3c77a99;background:#0008;color:#fff}.banner .sw b{background:#e3c77a;color:#1b2f55;border-color:#e3c77a}.banner .sw button:disabled{opacity:.4}.read>div{scroll-margin-top:182px}.dr a.act{background:#ead9a6;color:#14284a;font-weight:800;border-radius:10px;box-shadow:inset -4px 0 0 #1f3a5f,inset 0 2px 5px #0002}.dr a.cur{background:#e3c77a55;font-weight:800;border-radius:8px}.dr .ver{font-size:12px;color:#8a7f66;text-align:center;margin-top:22px}.dr hr{border:0;border-top:1px solid #e3c77a;margin:10px 0}.toast{position:fixed;bottom:84px;left:12px;right:12px;z-index:30;background:#1b2f55;color:#fff;padding:10px 14px;border-radius:14px;font-size:14px;text-align:center;box-shadow:0 4px 16px #0006}';document.head.appendChild(_st);
function setParts(title,items){PARTS=items;DP.innerHTML='<div class="dsc" style="padding-top:calc(20px + env(safe-area-inset-top))"><h4>'+title+'</h4>'+items.map((x,i)=>x.g?`<h5 class="dg">${x.g}</h5>`:x.h?`<a href="${x.h}" onclick="cd()">${x.l}</a>`:`<a href="javascript:void 0" onclick="gp(${i})">${x.l}</a>`).join('')+'</div>'}
const rdPartsReady=()=>{const drawer=DP.querySelector('#rd-drawer');return !!drawer&&/^#\/rd(?:\/|$)/.test(location.hash)&&drawer.dataset.date===document.querySelector('.rdp')?.dataset.rdDate};
function setReadingParts(items,date,k){
 const standard=[['باكر','باكر'],['العشية','عشية'],['قداس','قداسات']];
 const jump=(name,i)=>i<0?`<button type="button" disabled><span>${name}</span><small>غير متاح في اليوم ده</small></button>`:`<button type="button" data-rd-jump="${i}"><span>${name}</span><b aria-hidden="true">‹</b></button>`;
 const extras=items.map((s,i)=>[s[0],i]).filter(([name])=>!standard.some(([key])=>key===name));
 DP.innerHTML=`<section class="dsc rd-drawer" inert id="rd-drawer" data-date="${k}" aria-labelledby="rd-drawer-title"><div class="rd-drawer-top"><h4 id="rd-drawer-title">القراءات اليومية</h4><button type="button" class="rd-drawer-close" aria-label="إغلاق الأقسام">×</button></div><p>${date}</p><div class="rd-drawer-links">${standard.map(([key,label])=>jump(label,items.findIndex(x=>x[0]===key))).join('')}${extras.map(([label,i])=>jump(esc(label),i)).join('')}</div></section>`;
 DP.querySelector('.rd-drawer-close').onclick=()=>{cd();document.querySelector('[aria-controls=rd-drawer]')?.focus({preventScroll:true})};
 DP.querySelectorAll('[data-rd-jump]').forEach(b=>b.onclick=()=>{const h=document.getElementById('rs'+b.dataset.rdJump);if(!h||!rdPartsReady())return;cd();h.tabIndex=-1;h.focus({preventScroll:true});rdJump(h.id)});
}
const drawerTrigger=drawer=>document.querySelector(`button[aria-controls="${drawer.id}"]`);
function customPartsDrawer(){const kiahk=DP.querySelector('#kp-sunday-drawer');if(nz(location.hash)===KIAHK_SUNDAY&&kiahk&&drawerTrigger(kiahk))return kiahk;const pascha=DP.querySelector('#pascha-drawer');return rdPartsReady()?DP.querySelector('#rd-drawer'):pascha?.dataset.route===nz(location.hash)&&drawerTrigger(pascha)?pascha:null}
addEventListener('keydown',e=>{if(e.key==='Escape'&&((DP.classList.contains('on')&&customPartsDrawer())||(DM.classList.contains('on')&&nz(location.hash)===KIAHK_SUNDAY))){e.preventDefault();cd()}});
let tx=0,ty=0,drawerTouchY=0;
addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=drawerTouchY=e.touches[0].clientY},{passive:true});
function drawerOwnsScroll(target,dy){
 const pane=target instanceof Element?target.closest('.dr.on .dsc'):null;
 if(!pane)return false;
 if(dy>0)return pane.scrollTop+pane.clientHeight<pane.scrollHeight-1;
 if(dy<0)return pane.scrollTop>0;
 return true;
}
function drawerTouchMove(e){if(e.touches.length!==1)return;const y=e.touches[0].clientY,dy=drawerTouchY-y;drawerTouchY=y;if(e.cancelable&&!drawerOwnsScroll(e.target,dy))e.preventDefault()}
function drawerWheel(e){if(e.cancelable&&!drawerOwnsScroll(e.target,e.deltaY))e.preventDefault()}
function lockDrawerScroll(on){
 if(document.documentElement.classList.contains('yr-drawer-open')===on)return;
 document.documentElement.classList.toggle('yr-drawer-open',on);
 if(on){document.addEventListener('touchmove',drawerTouchMove,{passive:false});document.addEventListener('wheel',drawerWheel,{passive:false})}
 else{document.removeEventListener('touchmove',drawerTouchMove);document.removeEventListener('wheel',drawerWheel)}
}
addEventListener('touchend',e=>{
 if(e.touches.length||e.changedTouches.length!==1||document.querySelector('#yr-swipe-hint[open]')||e.target?.closest?.('.lit-rite-toolbar,.yr-section-strip,.maze-board,#yr-maze-root,#yr-coloring-root'))return;
 const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
 if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)/1.5)return;
 const left=DM.classList.contains('on'),right=DP.classList.contains('on'),custom=customPartsDrawer();
 if(tx<25||(tx>innerWidth-25&&!((dx<0||right)&&custom)))return;
 if(!left&&!right&&/^#\/book\/\d+\/\d+(?:\/\d+)?$/.test(location.hash)&&e.target?.closest?.('#app > .bible-chapter-text')){
  if(!window.getSelection()?.isCollapsed)return;
  const link=$.querySelector(`.bible-reader-tools [data-bible-chapter="${dx>0?'next':'previous'}"]`);
  if(link){if(e.cancelable)e.preventDefault();location.hash=link.hash}
  return;
 }
 if(dx<0&&!left&&!right&&!PARTS&&!custom)return;
 if(e.cancelable)e.preventDefault();
 if(dx<0){if(left)cd();else od('p')}
 else{if(right||left)cd();else od('m')}
},{passive:false});

{const lk=document.createElement('link');lk.rel='stylesheet';lk.href='coptic.css';document.head.append(lk)}
const st2=document.createElement('style');st2.textContent=`#app:has(>.logo){min-height:calc(100vh - env(safe-area-inset-top) - 8px)}.grid6{padding-top:14px!important;gap:14px 10px!important}.logo{margin-top:calc(env(safe-area-inset-top) + 8px)!important;width:auto!important;height:auto!important;max-width:78%!important;max-height:calc(100vh - 92px - env(safe-area-inset-bottom) - env(safe-area-inset-top) - 418px)!important;min-height:56px;object-fit:contain}.s:last-child:nth-child(3n+1){grid-column:2}.soc{display:flex;flex-direction:column;gap:14px;padding:22px 18px}.soc a,.soc div.n{display:flex;align-items:center;gap:14px;background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:12px 16px;text-decoration:none;color:var(--ink);font-weight:800;font-size:19px}.soc .c{width:56px;height:56px;border-radius:50%;background:var(--navy);border:3px solid var(--gold);display:flex;align-items:center;justify-content:center;flex:none}.soc .n{opacity:.6}.soc i{margin-inline-start:auto;font-style:normal;font-size:14px;color:var(--soft);font-weight:600}.lt{display:flex;gap:8px;justify-content:center;margin:12px 12px 0;flex-wrap:wrap}.lt button{border:1.5px solid var(--navy);background:#fffdf6;color:var(--navy);border-radius:20px;padding:7px 14px;font-size:15px;font-family:inherit;font-weight:700}.lt button.on{background:var(--navy);color:#fff6dc}.lt button:disabled{opacity:.45;border-style:dashed}.lr{display:grid;gap:12px;padding:8px 0;border-bottom:1px solid #e8dcb8}.lr .sp{grid-column:1/-1;font-size:.7em;color:var(--gold);font-weight:800;margin-bottom:-6px}.lr p{margin:0;line-height:1.9;font-size:var(--fs);font-weight:var(--fw)}.lr.c2 p{font-size:.8em}.lr.c3 p{font-size:.6em;line-height:1.7}.lr .cp{font-family:CopticYR,'Noto Sans Coptic','Antinoou',serif;direction:ltr;text-align:left}.lr .tr{font-size:.95em}.sc .lr p{color:#9b927a;font-size:calc(var(--fs) - 4px)}.sc .lr .rb{font-size:.9em}.rb{display:block;font-style:italic;color:#9a3b2e;font-size:.85em;font-weight:700}.oh{cursor:pointer;display:flex;align-items:center;gap:10px;background:#efe6cc;border-radius:12px;padding:8px 12px;margin:14px 0 6px}.oh small{margin-inline-start:auto;font-size:.6em;color:#7a6a3a;font-weight:600}.pm{flex:none;width:28px;height:28px;border-radius:50%;background:var(--navy);color:#fff6dc;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1}.lr.c2{gap:10px}.lr.c2 p.tr{border-inline-start:1.5px solid #e3c77a;padding-inline-start:10px;font-size:.8em}.lr p.ph{color:#cdb77a;text-align:center;align-self:center;font-size:1em;opacity:.8}.lnote{margin:14px 16px 0;padding:10px 14px;background:#efe6cc;border-radius:14px;font-size:15px;line-height:1.7}.lnote a{color:var(--navy);font-weight:800}`;document.head.append(st2);const _hs=document.createElement('style');_hs.textContent='.grid6 .s .c{width:80px;height:80px;background:radial-gradient(circle at 50% 30%,#2a4f80,#142a4c);border:3px solid #d9b45a;box-shadow:0 0 0 3px #fffdf6,0 0 0 4.5px #d9b45a88,0 5px 12px #0003}.grid6 .s .c svg{width:46px;height:46px;stroke:none}.grid6 .s{font-size:16px;line-height:1.35}';document.head.append(_hs);
const _h3=document.createElement('style');_h3.textContent='.ag.grid .t{text-align:center}.ag.grid .t b,.ag.grid .t i{display:block;width:100%;text-align:center;justify-content:center}.ag.grid .t i{line-height:1.5;white-space:nowrap;font-size:clamp(11.5px,3.05vw,13px)}';document.head.append(_h3);
const LCREDIT='';
const LIT_READERS={basil:['lit-basil-final-11eba89482d1.json', 45, 'القداس الباسيلي'],cyril:['lit-cyril-final-3f4bc6260d65.json', 39, 'القداس الكيرلسي'],gregory:['lit-gregory-final-9948689fe0dc.json',40,'القداس الغريغوري']};
const LIT_ANCHOR_FILE='lit-anchors-9e6cc652ceda.json';
const LIT_REVIEW_FILE='lit-review-v146.json';
// Keep the unselected portion of the Gregory 16 editorial note.
const LIT_REVIEW_DISPLAY={
  "cyril": {"reconciliation": ["صلاة الصلح المشتركة لا تُقال في الكيرلسي هنا؛ تُقرأ صلاة الصلح الكيرلسية. ترتيب الأواشي وقانون الإيمان قبل صلاة الصلح لسه محتاج مراجعة.", ""]},
  "gregory": {
    "reconciliation-shared": [
      "ملحوظة للمراجع: صلاة الصلح الخاصة بالقداس الغريغوري تأتي بعد صلاة الحجاب في القسم 20؛ هذا القسم هو صيغة الباسيلي المشتركة، فيُؤكَّد ما يُعرض للمستخدم حتى لا تتكرر صلاة الصلح. [؟]",
      ""
    ],
    "prothesis-absolution": [
      "في القداس الغريغوري: التحليل للابن الذي قبل تحليل الخدام يُستبدل بتحليل الآب. نص تحليل الآب يحتاج تأكيد المراجع لموضعه وصيغته هنا قبل العرض. [؟]",
      ""
    ]
  }
};
let litAnchorData,litAnchorLoading,litReviewData,litRenderId=0,litRendered='',litRestore=false,litFallback=null;
const litRite=()=>litRouteRite(location.hash);
const litRouteRite=hash=>/^#\/lit\/([^/?#]+)$/.exec(hash)?.[1];
const litGroup=rite=>Object.hasOwn(LIT_READERS,rite)?'liturgy':Object.hasOwn(OFFICE_REPLACEMENTS,rite)?'office':null;
const litOfficeOrder={
 incense:'opening thanksgiving cymbals secret-incense sick travelers-offerings procession doxologies creed efnouti-nai-nan fast-petition gospel small-litanies absolutions blessing-dismissal'.split(' '),
 vespers:'opening thanksgiving cymbals secret-incense departed procession doxologies creed efnouti-nai-nan gospel small-litanies absolutions blessing-dismissal'.split(' ')
};
const litOfficePrefix={incense:'matins-',vespers:'vespers-'};
const litPositionKeys={liturgy:'yrLiturgyPosition',office:'yrIncensePosition'};
const litMemory=new Map();
const litRead=async(url)=>fetch(await dvUrl(url)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const litLoadMap=()=>litAnchorData?Promise.resolve(litAnchorData):litAnchorLoading||=(litRead(LIT_ANCHOR_FILE).then(map=>litAnchorData=map).catch(()=>null).finally(()=>litAnchorLoading=null));
const litSection=(sid)=>Array.from($.querySelectorAll('.basil-sect')).find(s=>s.dataset.sid===sid);
function litOffset(){return Math.max(0,Math.ceil($.querySelector('.basil-sticky')?.getBoundingClientRect().bottom||0));}
const litReadingLine=()=>litOffset()+32;
function litCurrent(){
 const line=litReadingLine(), sections=Array.from($.querySelectorAll('.basil-sect'));
 return sections.findLast(s=>s.getBoundingClientRect().top<=line)||sections[0];
}
function litNotice(message){const node=$.querySelector('.basil-switch-note');if(node){node.textContent=message||'';node.hidden=!message}}
function litSaved(group){try{return litMemory.get(group)||JSON.parse(localStorage.getItem(litPositionKeys[group])||'null')}catch(e){return litMemory.get(group)||null}}
function litSave(pos){
 if(!pos)return;
 const group=litGroup(pos.rite),raw=JSON.stringify(pos);
 if(litMemory.has(group)&&JSON.stringify(litMemory.get(group))===raw)return;
 litMemory.set(group,pos);try{localStorage.setItem(litPositionKeys[group],raw)}catch(e){}
}
function litCapture(){
 const rite=litRendered,group=litGroup(rite),section=litCurrent();
 if(litRestore||!group||!section)return null;
 const sid=section.dataset.sid,rect=section.getBoundingClientRect(),line=litReadingLine();
 const ratio=Math.min(.999,Math.max(0,(line-rect.top)/Math.max(1,rect.height)));
 if(litFallback?.rite===rite&&litFallback.sid===sid&&Math.abs(litFallback.y-scrollY)<16)return {...litFallback.origin,displayRite:rite,displaySid:sid,displayRatio:ratio};
 const pos={rite,sid,ratio};
 if(group==='office')pos.anchor=sid.slice(litOfficePrefix[rite].length);
 else{
  pos.anchor=litAnchorData?.section_index[rite]?.[sid]?.primary_anchor||null;
  const season=litSeasonItem(litSeasonOpen),box=season?.getBoundingClientRect();
  if(box&&box.top<innerHeight-72&&box.bottom>line){pos.season=litSeasonOpen;pos.kind=season.dataset.kind;}
 }
 return pos;
}
function litResolve(pos,to){
 if(!pos||litGroup(pos.rite)!==litGroup(to)||!Number.isFinite(pos.ratio))return null;
 const {rite,sid,ratio}=pos;
 if((pos.displayRite||rite)===to)return {sid:pos.displaySid||sid,ratio:pos.displayRatio??ratio,season:pos.season,origin:pos.displayRite?pos:null};
 if(litGroup(to)==='office'){
  const key=pos.anchor||sid.slice(litOfficePrefix[rite].length),choices=litOfficeOrder[to];
  if(choices.includes(key))return {sid:litOfficePrefix[to]+key,ratio};
  const src=litOfficeOrder[rite],at=src.indexOf(key);
  const equivalent=key==='departed'?'sick':['sick','travelers-offerings'].includes(key)?'departed':null;
  const neighbor=equivalent||src.filter(x=>choices.includes(x)).sort((a,b)=>Math.abs(src.indexOf(a)-at)-Math.abs(src.indexOf(b)-at))[0];
  return neighbor?{sid:litOfficePrefix[to]+neighbor,ratio:0,origin:pos,message:'القسم ده مختلف بين الصلاتين. فتحنا أقرب قسم موجود.'}:null;
 }
 if(pos.kind&&pos.season&&LIT_SEASON_PLACES[to]?.[pos.kind])return {sid:LIT_SEASON_PLACES[to][pos.kind][0],ratio:0,season:pos.season};
 const map=litAnchorData,entry=map?.section_index[rite]?.[sid];
 const anchor=map?.anchors.find(a=>a.anchor===(pos.anchor||entry?.primary_anchor));
 if(!anchor)return null;
 const places=anchor.targets[rite]||[],index=places.findIndex(t=>t.id===sid),progress=index<0?ratio:(index+ratio)/places.length;
 const mapped=anchor.targets[to]?.length?anchor:map.anchors.find(a=>a.anchor===anchor.fallback_anchor);
 const choices=mapped?.targets[to];if(!choices?.length)return null;
 const scalar=progress*choices.length,j=Math.min(choices.length-1,Math.floor(scalar)),fallback=mapped!==anchor,t=choices[fallback?0:j];
 return {sid:t.id,ratio:fallback?0:scalar-j,origin:fallback?pos:null,message:fallback?'مفيش قسم مستقل لـ «'+anchor.title_ar+'» هنا. فتحنا أقرب موضع: «'+t.title_ar+'».':''};
}
function litPlace(jump){
 const el=jump&&litSection(jump.sid);if(!el)return false;
 litNotice(jump.message);
 const season=jump.season&&litSeasonItem(jump.season);
 if(season){if(!season.open)litSeasonOpenOnly(season);litSeasonScroll(season,12);}
 else{const rect=el.getBoundingClientRect();scrollTo({top:scrollY+rect.top+(jump.ratio>0?Math.min(.999,jump.ratio)*rect.height-litReadingLine():-litOffset()-6),behavior:'instant'});}
 bannerScrollY=Math.max(0,scrollY);bannerTravel=0;
 return true;
}
function litSwap(to){
 const from=litRite();if(litGroup(from)!==litGroup(to)||from===to)return;
 history.pushState({n:N+1,litTabBack:from},'','#/lit/'+to);route();
}
function litReaderBack(){
 if(litGroup(history.state?.litTabBack)===litGroup(litRite())&&history.state?.litTabBack){history.back();return false;}
 return true;
}
let litScrollFrame=0;
addEventListener('scroll',()=>{if(litScrollFrame)return;litScrollFrame=requestAnimationFrame(()=>{litScrollFrame=0;litSave(litCapture())});},{passive:true});
addEventListener('pagehide',()=>litSave(litCapture()));
function litReviewBlocks(rows,overlay,hideReviewerMarks=false,displayEdit){
 if(!overlay)return rows;
 const [notes,vars]=overlay;
 return rows.flatMap((b,i)=>{
  const visibleNotes=(notes[i]||[]).map(note=>note===displayEdit?.[0]?displayEdit[1]:note).filter(note=>note&&note!=='النص في هذا الموضع يحتاج مراجعة.'&&!(hideReviewerMarks&&note.includes('[؟]')));
  const prior=visibleNotes.map(arabic=>({type:'note',arabic}));
  if(!vars[i])return ['prayer','hymn','response'].includes(b.type)?[{...b,reviewNotes:visibleNotes}]:[...prior,b];
  const v=b.seasonal_variable;
  return [...prior,{...b,seasonal_variable:{...v,options:Object.fromEntries(Object.entries(v.options).map(([k,items])=>[k,litReviewBlocks(items,vars[i][k],hideReviewerMarks)]))}}];
 });
}

const BASIL_ROLES={priest:'الكاهن',people:'الشعب',deacon:'الشماس',reader:'القارئ',all:'الكل'};
const BASIL_READINGS={pauline:'البولس',catholic:'الكاثوليكون',praxis:'الإبركسيس',synaxarium:'السنكسار',psalm:'مزمور الإنجيل',gospel:'إنجيل القداس'};
const LIT_INLINE_READING={'pauline':'البولس','catholic':'الكاثوليكون','praxis':'الابركسيس','gospel':'المزمور والإنجيل'};
const litReadingStyle=document.createElement('style');
litReadingStyle.textContent=`.basil-draft .lit-reading-inline{margin:4px 0 10px;border:1px solid var(--bas-line);background:var(--bas-card);border-radius:9px;text-align:start;overflow:hidden;position:relative}.lit-reading-inline[open]{border-color:var(--bas-ctrl)}.lit-reading-inline summary{display:flex;align-items:center;gap:10px;list-style:none;min-height:48px;box-sizing:border-box;padding:7px 10px;cursor:pointer;text-align:start}.lit-reading-inline[open] summary{padding-inline-end:110px}.lit-reading-toggle{position:absolute;inset-block-start:2px;inset-inline-end:4px;display:grid;place-items:center;min-height:44px;padding:0 5px;border:0;background:transparent;color:var(--bas-blue);font-family:inherit;font-size:.73rem;font-weight:750;cursor:pointer}.lit-reading-toggle span{padding:4px 7px;border-radius:6px;border:1px solid var(--bas-line);background:var(--bas-soft);white-space:nowrap}.lit-reading-toggle:focus-visible{outline:2px solid var(--bas-ctrl);outline-offset:-2px;border-radius:6px}.lit-reading-toggle[hidden]{display:none}.lit-reading-inline summary::-webkit-details-marker{display:none}.lit-reading-sign{display:grid;place-items:center;width:25px;height:25px;border-radius:6px;background:var(--bas-soft);color:var(--bas-blue);font:800 19px system-ui;flex:none}.lit-reading-sign::before{content:'+'}.lit-reading-inline[open] .lit-reading-sign::before{content:'−'}.lit-reading-title{font-size:.9rem;color:var(--bas-blue);font-weight:750}.lit-reading-body{padding:8px 11px 12px;border-top:1px solid var(--bas-line)}.lit-reading-body .lit-reading-day{font-size:.8rem;color:var(--bas-cp);margin-bottom:8px;text-align:start}.lit-reading-body .lit-reading-ref{color:var(--bas-blue);font-size:.9rem;display:block;text-align:start;margin:8px 0 3px}.basil-draft .lit-reading-body p.lit-reading-verses{font-size:1em;line-height:1.75;text-align:start;color:var(--bas-ink);margin-bottom:10px}.lit-reading-verses sup{font:650 .68em system-ui;color:var(--bas-cp);margin-inline-end:2px}.lit-reading-body .lit-reading-status{font-size:.9rem;line-height:1.6;text-align:start}`;
document.head.append(litReadingStyle);
function litReadingMarkup(key,rubric,office=''){return `<aside class="basil-reading">${rubric}<details class="lit-reading-inline" data-read="${key}"${office?` data-office="${office}"`:``} ontoggle="litFillReading(this)"><summary><span class="lit-reading-sign" aria-hidden="true"></span><span class="lit-reading-title">${office?OFFICE_CARD_TITLES[key]:BASIL_READINGS[key]}</span></summary><button type="button" class="lit-reading-toggle" hidden onclick="litToggleMarks(this)"><span>إلغاء التشكيل</span></button><div class="lit-reading-body" aria-live="polite"></div></details></aside>`;}
const litOriginalVerseText=new WeakMap();
function litApplyMarks(card,off){
 const toggle=card.querySelector('.lit-reading-toggle');
 toggle.firstElementChild.textContent=off?'إظهار التشكيل':'إلغاء التشكيل';
 card.querySelectorAll('.lit-reading-verses').forEach(p=>{
  for(const n of p.childNodes)if(n.nodeType===Node.TEXT_NODE){
   if(!litOriginalVerseText.has(n))litOriginalVerseText.set(n,n.nodeValue);
   const text=litOriginalVerseText.get(n);
   n.nodeValue=off?text.replace(TSHR,''):text;
  }
 });
}
function litToggleMarks(button){
 const card=button.closest('.lit-reading-inline');
 const off=(card.dataset.marks??localStorage.yrdt)!=='1';
 card.dataset.marks=off?'1':'0';litApplyMarks(card,off);
}
async function litFillReading(card){
 if(!card.open)return;
 const day=currentReadingDay(), f=day<'2027-05-01'?'rd1':'rd2', k=card.dataset.read, body=card.querySelector('.lit-reading-body');
 if(card.dataset.day===day||card.dataset.loading===day)return;
 card.dataset.loading=day;card.querySelector('.lit-reading-toggle').hidden=true;body.innerHTML='<p class="lit-reading-status">جاري تحميل القراءة…</p>';
 try{
  const [calendar]=await Promise.all([RD[f]||litRead(f+'.json'),load()]); RD[f]=calendar;
  const office=OFFICE_READERS[card.dataset.office], service=office?.service||'قداس';
  const group=office?'المزمور والإنجيل':LIT_INLINE_READING[k];
  const selections=(calendar[day]||[]).filter(s=>s[0]===service).flatMap(s=>s[1].filter(u=>u[0]===group).flatMap(u=>u[1])).filter(q=>k==='office-psalm'?q[0]===18:k==='gospel'||k==='office-gospel'?[39,40,41,42].includes(q[0]):true);
  await bookTexts(selections.map(q=>q[0])).catch(()=>{});
  const passages=selections.map(q=>{const book=BIBLE.books[q[0]];const verses=book&&rdv(q[2],q[3],q[0]);return verses?`<b class="lit-reading-ref">${esc(book.n)} <bdo dir="ltr">${ar(q[1])}</bdo></b><p class="lit-reading-verses">${verses}</p>`:'';}).join('');
  const date=new Date(day+'T12:00:00');
  if(!card.isConnected||card.dataset.loading!==day)return;
  const dateTitle=`${DAYN[date.getDay()]} ${ar(date.getDate())} ${GMN[date.getMonth()]} ${ar(date.getFullYear())}`;
  body.innerHTML=`<p class="lit-reading-day">${esc(dateTitle)}</p>${passages||'<p class="lit-reading-status">القراءة دي مش موجودة في جدول اليوم.</p>'}`;
  litApplyMarks(card,(card.dataset.marks??localStorage.yrdt)==='1');
  card.querySelector('.lit-reading-toggle').hidden=!passages;
  card.dataset.day=day;
 }catch(e){if(card.isConnected&&card.dataset.loading===day)body.innerHTML='<p class="lit-reading-status">القراءة ما اتحمّلتش. اقفل الصف وافتحه تاني للمحاولة.</p>';}
 finally{if(card.dataset.loading===day)delete card.dataset.loading;}
}

const BASIL_OPTIONS={annual:'سنوي', 'watos-annual':'واطس سنوي', waters:'المياه', crops:'الزروع', fruits:'الثمار',combined:'المياه والزروع والثمار'};
const BReview={};
const LIT_SEASON_FILE='lit-seasonal-fractions-09db40e9b29d.json';
let litSeasonData,litSeasonLoading,litSeasonOpen=null;
function litSeasonLoad(){
 if(litSeasonData)return Promise.resolve(litSeasonData);
 if(!litSeasonLoading)litSeasonLoading=litRead(LIT_SEASON_FILE).then(data=>{
  const groups=['fractions','aspasmos'];
  if(!data||groups.some(k=>!Array.isArray(data[k])))throw new Error('Seasonal liturgy data mismatch');
  const rows=groups.flatMap(k=>data[k]);
  if(new Set(rows.map(x=>x?.id)).size!==rows.length||rows.some(x=>!x||typeof x.id!=='string'||!/^[-a-z0-9]+$/.test(x.id)||typeof x.title_ar!=='string'||!Array.isArray(x.blocks)))throw new Error('Seasonal liturgy data mismatch');
  return litSeasonData=data;
 }).catch(()=>null).finally(()=>{litSeasonLoading=null});
 return litSeasonLoading;
}
const litSeasonItem=id=>Array.from(document.querySelectorAll('.seasonal-slot')).find(d=>d.dataset.season===id);
const LIT_SEASON_PLACES={basil:{fractions:['fraction',37],aspasmos:['aspasmos',17]},gregory:{fractions:['fraction-son',38],aspasmos:['aspasmos',17]},cyril:{fractions:['submission-before-communion',36],aspasmos:['aspasmos',16]}};
const LIT_SEASON_LABELS={fractions:'قسمات المناسبات',aspasmos:'إسبسمسات المناسبات'};
const LIT_ORNAMENT=`<svg viewBox="0 0 112 22" class="lit-ornament" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".85"><path opacity=".65" d="M1 11h20m70 0h20M19 11c11 0 15-5 21-5 5 0 7 5 4 7-4 3-11-2-10-4 1-2 10 3 14 2m45 0c-11 0-15-5-21-5-5 0-7 5-4 7 4 3 11-2 10-4-1-2-10 3-14 2"/><path d="m56 1 2 3v3l2 2h3l3 2-3 2h-3l-2 2v3l-2 3-2-3v-3l-2-2h-3l-3-2 3-2h3l2-2V4z"/><path d="M56 6v10m-5-5h10"/><circle cx="25" cy="11" r="1.3"/><circle cx="87" cy="11" r="1.3"/></svg>`;
const LIT_ICON_PATHS={"menu":"<path d=\"M4 6h16M4 12h16M4 18h16\"/>","back":"<path d=\"m14 5-7 7 7 7m-7-7h13\"/>","search":"<circle cx=\"10\" cy=\"10\" r=\"6.2\"/><path d=\"m15.5 15.5 4.5 4.5\"/>","sections":"<path d=\"M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01\"/>","language":"<path d=\"M3 5h12M9 2v3m4 0C11 10 8 13 4 15m2-8c2 3 4 5 7 6m2 8 4-10 4 10m-6.5-3h5\"/>","branch":"<path d=\"M8 21c2-5 5-9 9-15m-3 5c-5 0-6-3-6-6 3 0 5 1 6 6zm2-2c0-4 1-6 5-7 1 4-1 6-5 7zm-5 7c-4 0-7-2-7-6 4 0 7 2 7 6zm2 0c2-4 5-5 8-4-1 4-3 5-8 4z\"/>"};
const litIcon=name=>`<svg class="lit-icon" viewBox="0 0 24 24" aria-hidden="true">${LIT_ICON_PATHS[name]}</svg>`;
const litSeasonStyle=document.createElement('style');litSeasonStyle.textContent=`.seasonal-list{margin:14px 0 18px}.seasonal-list h4{font-size:17px;color:var(--bas-blue);margin:0 0 8px}.seasonal-slot{border:1px solid var(--bas-line);border-radius:10px;background:var(--bas-card);margin:0 0 8px;padding:0 10px}.seasonal-slot summary{list-style:none;min-height:44px;padding:8px 0;display:grid;grid-template-columns:24px minmax(0,1fr);gap:2px 8px;cursor:pointer;line-height:1.45}.seasonal-slot summary::-webkit-details-marker{display:none}.seasonal-icon{display:grid;place-items:center;width:23px;height:23px;border-radius:6px;background:var(--bas-soft);color:var(--bas-blue);font-size:18px;font-weight:850;line-height:1}.seasonal-title{font-size:15px;color:var(--bas-blue);align-self:center}.seasonal-excerpt{grid-column:2;font-size:13.5px;color:var(--bas-cp);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-weight:500}.seasonal-slot[open] .seasonal-excerpt{display:none}.seasonal-slot[open]{border-color:var(--bas-ctrl)}.seasonal-slot[open] summary{border-bottom:1px solid var(--bas-line)}.seasonal-extra{padding:5px 0}.seasonal-list .basil-row{margin:5px 0 8px}.basil-find .seasonal-hit{width:100%;text-align:start;padding:6px 10px;justify-content:space-between}.seasonal-hit small{color:#665a50;font-size:12px;white-space:nowrap}.seasonal-place{margin:0 0 8px!important;color:var(--bas-cp);font-size:13px}`;document.head.append(litSeasonStyle);
const litSeasonScroll=(e,offset=10)=>{scrollBy(0,e.getBoundingClientRect().top-litOffset()-offset);};
function litSeasonOpenOnly(item){const should=!!item&&!item.open;document.querySelectorAll('.seasonal-slot').forEach(d=>{d.open=should&&d===item;d.querySelector('.seasonal-icon').textContent=d.open?'−':'+';});litSeasonOpen=should?item.dataset.season:null;}
function litSeasonRow(item,key){const d=document.createElement('details');d.className='seasonal-slot';d.dataset.season=item.id;d.dataset.kind=key;d.open=litSeasonOpen===item.id;
  const excerpt=item.preview_ar||item.blocks.find(b=>b.arabic)?.arabic||'';
  const meaning=item.id==='fraction-wageeza'?item.title_ar+' · سنوي':item.title_ar;
  d.innerHTML=`<summary><span class="seasonal-icon" aria-hidden="true">${d.open?'−':'+'}</span><strong class="seasonal-title">${esc(meaning)}</strong><span class="seasonal-excerpt">${esc(excerpt)}</span><span class="seasonal-branch" aria-hidden="true">${litIcon('branch')}</span></summary><div class="seasonal-extra">${item.blocks.map(b=>`${b.rubric?`<p class="basil-rubric">${esc(b.rubric)}</p>`:''}${(b.arabic||b.coptic_transliteration_arabic_letters)?`<div class="basil-row${b.speaker==='people'?' basil-response':''}">${BASIL_ROLES[b.speaker]?`<p class="basil-speaker basil-speaker-${b.speaker}">${BASIL_ROLES[b.speaker]}</p>`:''}${b.arabic?`<p class="basil-ar">${esc(b.arabic)}</p>`:''}${b.coptic_transliteration_arabic_letters?`<p class="basil-cp">${esc(b.coptic_transliteration_arabic_letters)}</p>`:''}</div>`:''}`).join('')}</div>`;
  d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();const anchor=e.currentTarget;const before=anchor.getBoundingClientRect().top;litSeasonOpenOnly(d);if(Math.abs(anchor.getBoundingClientRect().top-before)>10)litSeasonScroll(anchor,20);});return d;}
function litSeasonRender(rite,data){for(const key of ['fractions','aspasmos']){const [sid]=LIT_SEASON_PLACES[rite][key];const holder=litSection(sid);if(!holder||holder.querySelector('.seasonal-list'))continue;const el=document.createElement('div');el.className='seasonal-list';el.dataset.group=key;el.dataset.anchor=key==='fractions'?'fraction':'aspasmos';
  el.innerHTML=`<h4>${LIT_SEASON_LABELS[key]}</h4>${rite==='cyril'&&key==='fractions'?'<p class="seasonal-place">قبل القسم ٣٧ · الاعتراف والتوزيع</p>':''}`;
  for(const item of data[key])el.append(litSeasonRow(item,key));const annual=holder.querySelector('.basil-variants');if(annual)annual.after(el);else holder.append(el);}
}
function litSeasonSearch(panel,needle,hide){
 if(!litSeasonData||!document.querySelector('.seasonal-list'))return;
 for(const key of ['fractions','aspasmos'])for(const item of litSeasonData[key]){
  const terms=[item.occasion_ar,item.title_ar,item.preview_ar,...item.blocks.flatMap(b=>[b.arabic,b.rubric,hide?null:b.coptic_transliteration_arabic_letters])];
  if(!terms.some(t=>t&&LN(t).includes(needle)))continue;
  const btn=document.createElement('button');btn.type='button';btn.className='seasonal-hit';btn.innerHTML=`<span>${esc(item.title_ar)}</span><small>${LIT_SEASON_LABELS[key]}</small>`;
  btn.onclick=()=>{const row=litSeasonItem(item.id);if(!row)return;basilFind(false);if(!row.open)litSeasonOpenOnly(row);row.querySelector('summary').focus({preventScroll:true});litSeasonScroll(row,12);};panel.append(btn);
 }
}
const OFFICE_READERS={incense:{title:'رفع بخور باكر',tab:'باكر',service:'باكر'},vespers:{title:'رفع بخور عشية',tab:'عشية',service:'العشية'}};
const OFFICE_CARD_TITLES={'office-psalm':'مزمور اليوم','office-gospel':'إنجيل اليوم'};
const litReaderFrame=(displayTitle,sections,tabs,kicker,sectionName,tabsName)=>{
 const isLiturgy=tabsName==='نوع القداس';
 const stripClass=isLiturgy?'lit-rite-toolbar':'lit-rite-toolbar yr-office-strip';
 const choices=`<div class="basil-tabs" role="navigation" aria-label="${tabsName}">${tabs}</div>`;
 const tools=`<div class="basil-tools"><button class="lit-size" onclick="basilFont(-1)" aria-label="تصغير الخط">A−</button><button class="lit-size" onclick="basilFont(1)" aria-label="تكبير الخط">A+</button><button id="basil-lang" onclick="basilToggle()">${litIcon('language')}<span>القبطي</span></button><button onclick="basilFind()" id="basil-search" aria-expanded="false" aria-controls="basil-find-panel">${litIcon('search')}<span>بحث</span></button></div>`;
 return `<div class="basil-sticky"><header class="basil-top" data-section-art="lit" aria-label="${sectionName==='أقسام القداس'?'تنقّل القداس':sectionName}"><img class="lit-censer" src="lit-reader-assets/censer.png" alt="" decoding="async"><div class="lit-reader-nav"><a href="#/lit" onclick="return litReaderBack()" aria-label="الرجوع">${litIcon('back')}</a><button type="button" class="yr-sidebar-opener" onclick="od('m')" aria-label="القائمة">${litIcon('menu')}</button></div><div class="lit-reader-nav lit-reader-nav-right"><button type="button" class="yr-sidebar-opener" onclick="od('p')" aria-label="${sectionName}">${litIcon('sections')}</button></div><div class="lit-heading">${LIT_ORNAMENT}<div class="lit-kicker">${kicker}</div><h1>${displayTitle}</h1>${LIT_ORNAMENT}</div><div class="${stripClass}">${choices}${tools}</div></header><div class="basil-switch-note" role="status" hidden></div><div class="basil-find" id="basil-find-panel" hidden><label for="bas-q">ابحث في النص</label><input id="bas-q" type="search" oninput="basilResults(this.value)"><div class="basil-results" aria-live="polite"></div></div></div><article class="read basil-draft" dir="rtl">${sections}</article>`;;
};
function officeTabs(rite){return `<div class="sw office-tabs">${Object.entries(OFFICE_READERS).map(([key,o])=>key===rite?`<b class="on" aria-current="page">${o.tab}</b>`:`<button onclick="sw('${key}')">${o.tab}</button>`).join('')}</div>`;}
const OFFICE_REPLACEMENTS={incense:{url:'lit-matins-final-85c0239a7836.json',id:'matins',count:15,keys:{matins_psalm:'office-psalm',matins_gospel:'office-gospel'}},vespers:{url:'lit-vesper-final-5484d24fafce.json',id:'vesper',count:13,keys:{vespers_psalm:'office-psalm',vespers_gospel:'office-gospel'}}};
async function officeReplacementReview(rite,replacement,renderId){
 const o=OFFICE_READERS[rite];let d;
 try{d=BReview[rite]||=await litRead(replacement.url);if(d.id!==replacement.id||d.sections.length!==replacement.count)throw new Error('Office replacement mismatch');}
 catch(e){if(renderId===litRenderId&&litRite()===rite)$.innerHTML=banner(o.title,'#/lit','',IM.l,'رفع البخور')+'<div class="soon">لم نتمكن من تحميل نص الصلاة.</div>';return;}
 if(renderId!==litRenderId||litRite()!==rite)return;
 const p=(cls,t)=>t?`<p class="${cls}">${esc(t)}</p>`:'';
 const format=b=>{
  const rubric=p('basil-rubric',b.rubric);
  if(b.type==='rubric')return rubric;
  if(b.type==='variable'){
   const v=b.seasonal_variable, rows=v?.options?.[v.default_option];
   if(!Array.isArray(rows))return rubric;
   const title=(v.label_ar||'').replace(/^\+\s*/, '').split(' — ',1)[0];
   if(!rows.length)return rubric+p('basil-rubric',title);
   return `${rubric}<details class="office-doxology"><summary><span class="office-doxology-sign" aria-hidden="true"></span><span>${esc(title)}</span></summary><div class="office-doxology-text">${rows.map(format).join('')}</div></details>`;
  }
  if(b.type==='reading'){
   const key=replacement.keys[b.reading_key];
   if(key)return litReadingMarkup(key,rubric,rite);
   return `<aside class="basil-note office-reading-review">${rubric}<p class="basil-editorial">موضع القراءة مش متاح.</p></aside>`;
  }
  return `${rubric}<div class="basil-row${b.speaker==='people'?' basil-response':''}">${BASIL_ROLES[b.speaker]?p('basil-speaker basil-speaker-'+b.speaker,BASIL_ROLES[b.speaker]):''}${p('basil-ar',b.arabic)}${p('basil-cp',b.coptic_transliteration_arabic_letters)}</div>`;
 };
 setParts('أقسام '+o.title,d.sections.map(section=>({l:esc(ar(section.number)+' ـ '+section.title_ar)})));
 const sections=d.sections.map((sec,i)=>`<div class="basil-sect" id="s${i}" data-sid="${esc(sec.id)}" style="--bas-progress:${Math.round((i+1)/d.sections.length*100)}%"><h3>${esc(ar(sec.number)+' ـ '+sec.title_ar)}</h3><div class="basil-sequence">${sec.blocks.map(format).join('')}</div></div>`).join('');
 $.innerHTML=litReaderFrame(d.title_ar,sections,officeTabs(rite),'رفع البخور','أقسام '+o.title,'صلوات رفع البخور');basilPrefs();window.scrollTo(0,0);
}
async function basilReview(rite,renderId){
 const seasonal=litSeasonLoad();
 const [url,count,title]=LIT_READERS[rite];let d;
 try{d=BReview[rite]||(BReview[rite]=await fetch(await dvUrl(url)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}));if(d.id!==rite||d.sections.length!==count)throw new Error('Liturgy source mismatch');litReviewData||=await litRead(LIT_REVIEW_FILE);}
 catch(e){if(renderId===litRenderId&&litRite()===rite)$.innerHTML=banner(title,'#/lit',SWB(rite),IM.l,'القداسات')+'<div class="soon">لم نتمكن من تحميل نص القداس.</div>';return;}
 if(renderId!==litRenderId||litRite()!==rite)return;
 const text=x=>esc(x||'');
 const p=(cls,t)=>t?`<p class="${cls}">${text(t)}</p>`:'';
 const block=(b, flag)=>{
   const rub=p('basil-rubric',b.rubric);
   if(b.type==='note')return `<aside class="basil-note">${rub}${p('basil-editorial',b.arabic)}</aside>`;
   if(b.type==='rubric')return rub;
   if(b.type==='reading'){if(Object.hasOwn(LIT_INLINE_READING,b.reading_key))return litReadingMarkup(b.reading_key,rub);const title=BASIL_READINGS[b.reading_key];return `<aside class="basil-reading">${rub}${p('basil-editorial',title)}<a href="${b.reading_key==='synaxarium'?'#/syn':'#/rd'}">${b.reading_key==='synaxarium'?'افتح سنكسار اليوم':'افتح قراءات اليوم'}</a></aside>`}
   if(b.type==='variable'){const v=b.seasonal_variable;return `<div class="basil-variants">${rub}${p('basil-editorial',v.label_ar)}${Object.entries(v.options).map(([k,items],i)=>`<details${i===0?' open':''}><summary>${text(BASIL_OPTIONS[k]||k)}</summary>${sequence(items)}</details>`).join('')}</div>`;}
   const verify=[b.arabic,b.coptic_transliteration_arabic_letters].some(s=>s?.includes('[؟]'));
   return `${rub}<div class="basil-row${b.type==='response'?' basil-response':''}">${BASIL_ROLES[b.speaker]?p('basil-speaker basil-speaker-'+b.speaker,BASIL_ROLES[b.speaker]):''}${p('basil-ar',b.arabic)}${flag&&b.coptic_transliteration_arabic_letters?p('basil-cp basil-reviewlabel','القبطي في الملف · يحتاج مطابقة'):''}${p('basil-cp',b.coptic_transliteration_arabic_letters)}${verify?p('basil-check','نص معلّم للمراجعة في الملف'):''}</div>`;
 };
 setParts('أقسام القداس',d.sections.map(s=>({l:text(ar(s.number)+' ـ '+s.title_ar)})));
 const speaker=b=>BASIL_ROLES[b.speaker]?p('basil-speaker basil-speaker-'+b.speaker,BASIL_ROLES[b.speaker]):'';
 const sequence=rows=>{
   const turns=[];let tail=null;
   for(const b of rows){if(!['prayer','hymn','response'].includes(b.type)){tail=null;turns.push({struct:b});continue;}if(b.rubric){tail=null;turns.push({rubric:b.rubric});}if(!b.arabic&&!b.coptic_transliteration_arabic_letters)continue;
     if(!tail||tail.speaker!==b.speaker||tail.type!==b.type){tail={speaker:b.speaker,type:b.type,arabic:[],coptic:[],reviewNotes:[]};turns.push(tail);}
     if(b.reviewNotes)tail.reviewNotes.push(...b.reviewNotes);if(b.arabic)tail.arabic.push(b.arabic);if(b.coptic_transliteration_arabic_letters)tail.coptic.push(b.coptic_transliteration_arabic_letters);
   }
   const segments=(cls,lines)=>lines.length?`<p class="${cls}">${lines.map(t=>`<span class="basil-source-segment">${text(t)}</span>`).join(' ')}</p>`:'';
   return `<div class="basil-sequence">${turns.map(b=>b.struct?block(b.struct,false):b.rubric?p('basil-rubric',b.rubric):`<div class="basil-row${b.speaker==='people'?' basil-response':''}">${speaker(b)}${segments('basil-ar',b.arabic)}${segments('basil-cp',b.coptic)}${b.reviewNotes.map(t=>p('basil-check',t)).join('')}${[...b.arabic,...b.coptic].filter(t=>t.includes('[؟]')).map(()=>p('basil-check','نص محتاج مراجعة في الملف')).join('')}</div>`).join('')}</div>`;
 };
 const sections=d.sections.map((s,i)=>`<div class="basil-sect" id="s${i}" data-sid="${text(s.id)}" style="--bas-progress:${Math.round((i+1)/d.sections.length*100)}%"><h3>${text(ar(s.number)+' ـ '+s.title_ar)}</h3>${sequence(litReviewBlocks(s.blocks,litReviewData[rite][s.id],rite==='gregory'&&s.id==='distribution-thanksgiving-dismissal',LIT_REVIEW_DISPLAY[rite]?.[s.id]))}</div>`).join('');
 const displayTitle={basil:'القُدَّاس البَاسِيلِي',gregory:'القُدَّاس الغِرِيغُورِي',cyril:'القُدَّاس الكِيرِلِّسِي'}[rite];
 $.innerHTML=litReaderFrame(displayTitle,sections,SWB(rite),'القداسات','أقسام القداس','نوع القداس');basilPrefs();window.scrollTo(0,0);
 const seasonData=litSeasonData||await Promise.race([seasonal,new Promise(done=>setTimeout(()=>done(null),2500))]);
 if(renderId!==litRenderId||litRite()!==rite)return;
 if(seasonData)litSeasonRender(rite,seasonData);
 else seasonal.then(loaded=>{if(!loaded||renderId!==litRenderId||litRite()!==rite)return;const position=litCapture();litSeasonRender(rite,loaded);if(position)litPlace(litResolve(position,rite));});
}
function basilPrefs(){const el=document.querySelector('.basil-draft');if(!el)return;const hide=localStorage.yrBasilHide==='1';el.classList.toggle('basil-hide',hide);el.style.setProperty('--bsz',(+localStorage.yrBasilSize||20)+'px');const b=document.getElementById('basil-lang');b.setAttribute('aria-pressed',String(!hide));b.setAttribute('title','القبطي: '+(hide?'مخفي':'ظاهر'));}
function basilToggle(){localStorage.yrBasilHide=localStorage.yrBasilHide==='1'?'0':'1';basilPrefs();}
function basilFont(d){localStorage.yrBasilSize=Math.max(17,Math.min(28,(+localStorage.yrBasilSize||20)+d));basilPrefs();}
function basilFind(show){const panel=document.querySelector('.basil-find');if(!panel)return;panel.hidden=!(show??panel.hidden);document.getElementById('basil-search').setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('input').focus({preventScroll:true});}
function basilResults(q){
 const panel=document.querySelector('.basil-results');panel.replaceChildren();const needle=LN(q||'');if(needle.length<2)return;
 const source=[...document.querySelectorAll('.basil-sect')],hide=document.querySelector('.basil-draft').classList.contains('basil-hide');
 litSeasonSearch(panel,needle,hide);
 const matches=source.map((s,i)=>[s,i]).filter(([s])=>Array.from(s.querySelectorAll(hide?'h3,.basil-ar':'h3,.basil-ar,p.basil-cp')).some(p=>!p.closest('.seasonal-slot')&&LN(p.textContent).includes(needle)));
 for(const [s,i] of matches){const btn=document.createElement('button');btn.type='button';btn.textContent=s.querySelector('h3').textContent;btn.onclick=()=>{s.querySelectorAll('.office-doxology').forEach(d=>{if([...d.querySelectorAll(hide?'.basil-ar':'.basil-ar,.basil-cp')].some(p=>LN(p.textContent).includes(needle)))d.open=true;});basilFind(false);gp(i);};panel.append(btn);}
 if(!panel.childElementCount)panel.textContent='مفيش نتائج';
}
const basilStyle=document.createElement('style');basilStyle.textContent=`
.basil-tools{position:sticky;top:0;z-index:5;display:flex;gap:5px;flex-wrap:wrap;justify-content:center;padding:7px;background:var(--card);border-bottom:1px solid var(--line)}.basil-tools button,.basil-tools a{box-sizing:border-box;min-height:44px;display:inline-flex;align-items:center;padding:6px;color:var(--navy);border:1px solid var(--line);border-radius:9px;background:var(--card);text-decoration:none;font:700 13px inherit;font-size:13px;font-weight:700}.basil-draft{max-width:42rem;margin:0 auto;padding:12px 13px 38px;background:var(--card);color:var(--ink);font-size:var(--bsz,20px);line-height:1.95}.basil-sect{padding:0 2px 13px}.basil-draft .basil-sect h3{font-size:.95em;background:var(--card);color:var(--navy);line-height:1.5;padding:9px 10px;border-bottom:2px solid var(--gold);margin:0 0 12px}.basil-row{border-inline-start:3px solid var(--gold);margin:9px 0 16px;padding:2px 9px}.basil-draft p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.basil-draft .basil-ar{font-size:1em;font-weight:630}.basil-draft .basil-cp{font-size:.86em;color:var(--soft)}.basil-draft .basil-hide,.basil-draft.basil-hide .basil-cp{display:none}.basil-draft .basil-rubric,.basil-draft .basil-check{font-size:.78em;font-style:italic;color:var(--ink);margin:6px 0;padding-inline-start:6px;border-inline-start:2px solid #b91c1c}.basil-draft .basil-reviewlabel{font-weight:800;font-size:.7em}.basil-draft .basil-speaker{display:inline-block;font-size:.63em;font-weight:800;color:#fff;background:#0f766e;border-radius:999px;padding:1px 9px;margin-bottom:4px}.basil-draft .basil-speaker-deacon{background:#92400e}.basil-draft .basil-speaker-people{background:#1e3a5f}.basil-draft .basil-speaker-reader{background:#7c4a21}.basil-draft .basil-speaker-all{background:#4b5055}.basil-response .basil-ar{padding-inline-start:6px;font-weight:800;background:color-mix(in srgb,var(--navy) 9%,var(--card));border-radius:5px}.basil-sequence{border:1px solid var(--line);border-radius:9px;padding:8px;margin-bottom:8px}.basil-sequence p+p{margin-top:8px}.basil-sequence .basil-editorial{font-size:.86em;font-weight:750;color:var(--navy)}.basil-note,.basil-reading,.basil-variants{font-size:.83em;margin:0 0 12px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:9px}.basil-variants .basil-row{font-size:1.2em}.basil-variants details{padding:4px 2px}.basil-variants summary{cursor:pointer;font-weight:700}.basil-reading a{color:var(--navy);font-weight:750}.basil-draft .basil-note{font-weight:750}
.basil-top,.basil-guide,.basil-tabs,.basil-tools,.basil-find,.basil-draft{--bas-bg:#fff8ec;--bas-ink:#2b2118;--bas-cp:#665a50;--bas-blue:#1e3a5f;--bas-ctrl:#0f766e;--bas-soft:#eaf0e9;--bas-line:#d4c3a5;--bas-card:#fffaf1;--bas-rule:#b91c1c;--bas-track:#e9ddc4;--bas-warning:#fbefd3}
html[data-th=dark] :is(.basil-top,.basil-guide,.basil-tabs,.basil-tools,.basil-find,.basil-draft){--bas-bg:#14171c;--bas-ink:#ece4d0;--bas-cp:#b8afa2;--bas-blue:#8db7e0;--bas-ctrl:#a8cef4;--bas-soft:#2d3b4d;--bas-line:#3a4350;--bas-card:#1d2229;--bas-rule:#fca5a5;--bas-track:#3a4350;--bas-warning:#2d3b4d}
html[data-th=passion] :is(.basil-top,.basil-guide,.basil-tabs,.basil-tools,.basil-find,.basil-draft){--bas-bg:#1a0f12;--bas-ink:#f0e2e0;--bas-cp:#c5aeb0;--bas-blue:#e8909b;--bas-ctrl:#efb2ba;--bas-soft:#3a1d24;--bas-line:#5a2a33;--bas-card:#271519;--bas-rule:#fca5a5;--bas-track:#5a2a33;--bas-warning:#3a1d24}
html[data-th=resurrection] :is(.basil-top,.basil-guide,.basil-tabs,.basil-tools,.basil-find,.basil-draft){--bas-bg:#fffaf0;--bas-ink:#3b2a0a;--bas-cp:#6c5838;--bas-blue:#80590c;--bas-ctrl:#80590c;--bas-soft:#fff0bd;--bas-line:#ecd48a;--bas-card:#fff;--bas-track:#ecd48a}
.basil-top,.basil-guide,.basil-tabs,.basil-tools,.basil-find,.basil-draft{box-sizing:border-box;max-width:42rem;margin-inline:auto;background:var(--bas-bg);color:var(--bas-ink)}.basil-top,.basil-tools{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:10px 15px;border:0}.basil-top strong{font-size:14px;color:var(--bas-blue)}.basil-guide{font-weight:750;color:var(--bas-cp);font-size:12px;padding:2px 15px 8px}.basil-tabs .sw{display:flex;justify-content:start;gap:6px;padding:0 15px 8px}.basil-top button,.basil-top a,.basil-tabs .sw button,.basil-tabs .sw b,.basil-tools button,.basil-find button{border:1px solid var(--bas-line);border-radius:8px;min-height:44px;display:inline-flex;align-items:center;padding:0 10px;background:var(--bas-card);color:var(--bas-ctrl);text-decoration:none;font-size:13px;font-weight:750}.basil-tabs .sw b.on{background:#0f766e;color:#fff}.basil-draft{padding:0 15px 40px}.basil-draft .basil-sect h3{background:var(--bas-soft);color:var(--bas-blue);border-bottom:4px solid var(--bas-track);border-radius:9px;font-size:18px;position:relative;margin-block-end:10px}.basil-draft .basil-sect h3:after{content:"";position:absolute;inset-inline-start:0;bottom:-4px;width:var(--bas-progress,0%);border-bottom:4px solid #c9a227}.basil-draft .basil-cp{color:var(--bas-cp)}.basil-draft .basil-rubric,.basil-draft .basil-check{color:var(--bas-rule);border:0;padding:0;margin:8px 0}.basil-draft .basil-sequence{border:0;border-radius:0;padding:0}.basil-draft .basil-language-title{border-bottom:1px solid #c9a227;color:var(--bas-blue);font-size:14px;font-weight:800}.basil-draft .basil-alert{background:var(--bas-warning);color:var(--bas-ink);border-color:var(--bas-line)}.basil-draft .basil-response .basil-ar{background:var(--bas-soft)}.basil-find{padding:6px 15px}.basil-find input{width:100%;min-height:44px;border:1px solid var(--bas-line);border-radius:8px;font:inherit;padding:6px}.basil-results{display:flex;flex-wrap:wrap;gap:5px}.basil-top button:focus-visible,.basil-tools button:focus-visible,.basil-top a:focus-visible{outline:2px solid var(--bas-blue);outline-offset:2px}

html:has(.basil-sticky),body:has(.basil-sticky){overflow-x:clip}
.basil-sticky{position:sticky;top:env(safe-area-inset-top,0px);z-index:8;max-width:42rem;margin:auto;background:var(--card)}
.basil-sticky .basil-tools{position:static}.basil-sticky .basil-tabs button{min-height:44px}
.basil-switch-note{position:sticky;top:calc(var(--lit-tools-h,104px) + env(safe-area-inset-top,0px));z-index:7;max-width:42rem;margin:0 auto;padding:7px 12px;background:#fbefd3;color:#2b2118;font-size:14px;font-weight:700;border-block-end:1px solid #d4c3a5}.basil-switch-note[hidden]{display:none}
`;document.head.appendChild(basilStyle);

const LIT_PAUSED=new Set();
const LITM=[["basil","القداس الباسيلي",46],["gregory","القداس الغريغوري",46],["cyril","القداس الكيرلسي",49],["incense","رفع بخور باكر",15],["vespers","رفع بخور عشية",13]];
const LITC={};
const LC=()=>{try{return JSON.parse(localStorage.lc||'')}catch(e){return {a:1,c:1,t:0}}};
function lt(k){const c=LC();c[k]=c[k]?0:1;if(!c.a&&!c.c&&!c.t)c.a=1;localStorage.lc=JSON.stringify(c);route()}
// Start the new layout default on grid; remember choices made from this release onward.
{const _zt=document.createElement('style');_zt.textContent='#app .bbl-testaments[data-tabs="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}#app .bbl-testaments[data-tabs="3"] a{font-size:clamp(10.5px,3.1vw,14px);padding:0 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';document.head.append(_zt)}
{const _zb=document.createElement('style');_zb.textContent='html #app > .banner[data-section-art=bible] + .yr-section-rail .yr-section-strip:has(> .yr-font-only:only-child)::before{background:none;border:0;box-shadow:none}html #app > .banner[data-section-art=bible] + .yr-section-rail .yr-section-strip .yr-font-only button{color:var(--bbl-ink,#1d3f66)}';document.head.append(_zb)}
const VIEW_PREF='yr-view-layout-v2';
const VW=()=>localStorage.getItem(VIEW_PREF)==='list'?'list':'grid';
const VIEW_ICONS={grid:'<rect x="4" y="4" width="6" height="6" rx=".9"/><rect x="14" y="4" width="6" height="6" rx=".9"/><rect x="4" y="14" width="6" height="6" rx=".9"/><rect x="14" y="14" width="6" height="6" rx=".9"/>',list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".6"/><circle cx="4" cy="12" r=".6"/><circle cx="4" cy="18" r=".6"/>'};
const VT=()=>{const next=VW()==='list'?'grid':'list',label=next==='grid'?'عرض شبكي':'عرض قائمة';return `<button type="button" class="view-toggle vt-${next}" onclick="tv()" aria-label="${label}"><svg class="vt-icon" viewBox="0 0 24 24" aria-hidden="true">${VIEW_ICONS[next]}</svg><span>${label}</span></button>`;};
function tv(){localStorage.setItem(VIEW_PREF,VW()==='list'?'grid':'list');route()}
const bibleOpenBookIcon=`<svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path class="bbl-pages" d="M14 8c-3-2-6-2-10-1v13c4-1 7-1 10 1 3-2 6-2 10-1V7c-4-1-7-1-10 1Z"/><path class="bbl-book-detail" d="M14 8v13M6.8 10.5c1.7-.3 3.2-.1 4.9.5m-4.9 2.1c1.7-.3 3.2-.1 4.9.5m-4.9 2.1c1.7-.3 3.2-.1 4.9.5m4.6-5.2c1.7-.6 3.2-.8 4.9-.5m-4.9 3.1c1.7-.6 3.2-.8 4.9-.5m-4.9 3.1c1.7-.6 3.2-.8 4.9-.5"/></svg>`;
function bibleLanding(books,t){
 const tabs=[['OT','العهد القديم'],['NT','العهد الجديد'],['DC','الأسفار الثانية']].map(([id,label])=>`<a href="#/bible/${id}"${t===id?' aria-current="page"':''}>${label}</a>`).join('');
 const cards=books.map((b,i)=>b.t===t?`<a class="bbl-card" href="#/book/${i}"><span class="bbl-medallion" aria-hidden="true">${bibleOpenBookIcon}</span><strong>${esc(b.n)}</strong><small>${chapWord(b.c)}</small></a>`:'').join('');
 return `<div class="bbl-landing" dir="rtl"><a class="bbl-search" href="#/bible/search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.4"/><path d="m15.5 15.5 5 5"/></svg><span>ابحث في الكتاب المقدس...</span></a><div class="bbl-chooser"><nav class="bbl-testaments" data-tabs="3" aria-label="أسفار الكتاب المقدس">${tabs}</nav>${VT()}</div><div class="bbl-collection"><div class="books bible-books bbl-books ${VW()}">${cards}</div></div></div>`;
}


const HRS=[['باكر','الساعة الأولى، ٦ صباحا','Prime'],['الثالثة','الساعة الثالثة، ٩ صباحا','Terce'],['السادسة','الساعة السادسة، ١٢ ظهرا','Sext'],['التاسعة','الساعة التاسعة، ٣ عصرا','None'],['الغروب','الساعة الحادية عشرة، ٥ مساء','Vespers'],['النوم','الساعة الثانية عشرة، ٩ مساء','Compline'],['نصف الليل ١','الخدمة الأولى','Midnight_1'],['نصف الليل ٢','الخدمة الثانية','Midnight_2'],['نصف الليل ٣','الخدمة الثالثة','Midnight_3'],['الستار','صلاة الستار','Viel']];
const AG_LANDING_GLYPHS={
 Prime:'<path fill="currentColor" stroke="none" d="M29 16c-4-1-6 1-8 6-5-6-11-8-15-4-4 4-3 11 1 15-2-6-1-9 2-11 2-1 5 0 7 3-4-2-7 0-7 4 0 3 1 6 4 8-1-4 0-7 2-8 1 5 2 8 6 10q6 2 11-2c5-4 3-11 3-15l5-2-4-3-1-4-3 1-2-3-2 3-2-1 1 4z"/><path d="M24 38v4m-4 2h9m1-7 2 4m-1 1h7M13 18C9 9 2 12 2 19"/><path d="M31 19h.01" stroke="var(--ag-chip)" stroke-width="1.5"/><path d="M21 29c1 5 8 6 10 0" stroke="var(--ag-chip)" stroke-width="1.35"/>',
 Terce:'<path d="M6 39h36M10 36V20h5v16m6 0V15h6v21m6 0V20h5v16M12.5 17c-4-3 0-5 0-9 3 4 4 6 0 9ZM24 12c-4-3-1-6 0-10 3 4 5 7 0 10Zm11.5 5c-4-3 0-5 0-9 3 4 4 6 0 9Z"/><path d="M13 24v6m11-10v8m12-4v6" stroke-width="1.2"/>',
 Sext:'<path d="M9 34h30c-5-5-5-9-5-15a10 10 0 0 0-20 0c0 6 0 10-5 15Zm12 5a3 3 0 0 0 6 0m-3-30V6m-2 0a2 2 0 1 1 4 0m-8 14c0-4 2-6 4-7"/><path d="M9 34q-1 4 2 4h26q3 0 2-4"/>',
 None:'<path d="M5 39V25l9-7 10 7v14m0-10 9-7 10 7v10M14 18V9m-4 3h8m6 13V14l9-7 7 6v10M33 6V3m-3 1.5h6M4 39h41m-33 0v-7a3 3 0 0 1 6 0v7m12 0v-6a3 3 0 0 1 6 0v6"/>',
 Vespers:'<path d="M12 34a12 12 0 0 1 24 0ZM5 37h38M24 12v4M10 17l3 4m22 0 3-4M5 27l5 1m28 0 5-1"/><path d="M16 33a8 8 0 0 1 16 0" stroke-width="1.35"/>',
 Compline:'<path d="M4 14v21m40 0V23c0-3-2-5-5-5H17v11m-13 0h40M4 23h12m-8-6c0-2 6-2 6 1v5m8-2h14"/><path d="M4 31h40" stroke-width="1.2"/>',
 Midnight_1:'<path fill="currentColor" stroke="none" d="M27 6c-11-2-21 8-19 19 2 12 16 16 25 8C20 33 16 17 27 6Zm8 7 1.1 3.1 3.2 1.2-3.2 1.1L35 22l-1.1-3.6-3.2-1.1 3.2-1.2Z"/>',
 Viel:'<path d="M24 7v31M13 17h22m-15-7 4-4 4 4m3 3 4 4-4 4m-14-8-4 4 4 4m3 13 4 4 4-4"/>'
};
const agLandingGlyph=key=>`<svg class="ag-landing-glyph" viewBox="0 0 48 46" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">${AG_LANDING_GLYPHS[key]||AG_LANDING_GLYPHS.Midnight_1}</svg>`;
const agLandingOrn='<svg class="ag-landing-cross" viewBox="0 0 184 47" aria-hidden="true"><path fill="currentColor" d="M0 20.6 67 19l4-2 4 3-4 4-4-2L0 20.6Zm184 0L117 19l-4-2-4 3 4 4 4-2 67-1.4ZM92 2l4 4-2 2v10h10l2-2 4 4-4 4-2-2H94v17l2 2-4 5-4-5 2-2V22H80l-2 2-4-4 4-4 2 2h10V8l-2-2z"/></svg>';
const agLandingQuick='<a class="ag-landing-quick" href="#/agpeya/prayers" aria-label="صلوات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4zM12 7v5m-2.5-2.5h5"/></svg></a>';
const agLandingCard=(h,i)=>`<a class="t" href="#/agpeya/${i}">${agLandingGlyph(h[2])}<b>${i===2?'الساعة السادسة':h[0]}</b><i>${h[1].replace('، ','<br>')}</i></a>`;

let AG=null;
let AG_EXTRA=null;
const agExtraLoad=async()=>AG_EXTRA??=await dvJson('agpeya-extra-prayers.json');
const agExtraEntry=()=>`<div class="ag-extra-entry"><a href="#/agpeya/prayers" class="t"><span class="c" aria-hidden="true">${svg('book',25)}</span><b>صلوات</b><span class="ag-extra-arrow" aria-hidden="true">‹</span></a></div>`;
const AG_PRAYER_GRID_ART={
 "before-communion": "<g transform=\"translate(-1 4) scale(0.83)\"><circle cx=\"24\" cy=\"11\" r=\"7\" fill=\"#f8e7b2\" stroke=\"#976126\"></circle><path d=\"M24 7v8m-4-4h8\" stroke=\"#ac562c\"></path><path d=\"M12 20h24c0 10-5 15-10 16v5l7 2v2H15v-2l7-2v-5c-6-1-10-7-10-16Z\" fill=\"#c47829\" stroke=\"#633a1d\"></path><path d=\"M15 22h18c-1 4-3 7-5 8l-4-2-4 2c-3-2-4-5-5-8Z\" fill=\"#edb84a\"></path><path d=\"M24 22v9m-4-5h8\" stroke=\"#fff0ae\"></path></g><ellipse cx=\"35\" cy=\"36\" rx=\"11\" ry=\"6\" fill=\"#e9aa61\" stroke=\"#98572d\"></ellipse><path d=\"m31 33 2 3m2-4 2 3m2-4 2 3\" stroke=\"#fff1c6\" stroke-width=\"1.2\"></path>",
 "after-communion": "<path d=\"M24 2v4M10 6l3 4M38 6l-3 4M5 17l5 1m28 0 5-1M8 29l4-2m24 0 4 2M12 36l3-3m18 0 3 3\" stroke=\"#edbd60\" stroke-width=\"1.6\" stroke-linecap=\"round\"></path><g transform=\"translate(4 4) scale(0.84)\"><circle cx=\"24\" cy=\"11\" r=\"7\" fill=\"#f8e7b2\" stroke=\"#976126\"></circle><path d=\"M24 7v8m-4-4h8\" stroke=\"#ac562c\"></path><path d=\"M12 20h24c0 10-5 15-10 16v5l7 2v2H15v-2l7-2v-5c-6-1-10-7-10-16Z\" fill=\"#c47829\" stroke=\"#633a1d\"></path><path d=\"M15 22h18c-1 4-3 7-5 8l-4-2-4 2c-3-2-4-5-5-8Z\" fill=\"#edb84a\"></path><path d=\"M24 22v9m-4-5h8\" stroke=\"#fff0ae\"></path></g>",
 "before-confession": "<path d=\"M26 36V16a9 9 0 1 1 18 0v20Z\" fill=\"#ebbd72\" stroke=\"#694734\" stroke-width=\"1.4\"></path><path d=\"M30 32V17a5 5 0 1 1 10 0v15Z\" fill=\"#715244\"></path><circle cx=\"35\" cy=\"17\" r=\"3.4\" fill=\"#f9d596\"></circle><path d=\"M35 21q-4 2-4 9h8q0-7-4-9Z\" fill=\"#ad6379\"></path><circle cx=\"16\" cy=\"17\" r=\"4.5\" fill=\"#334d63\"></circle><path d=\"M13 23q-9 3-9 13c0 4 3 7 6 7h11v-5h-9l6-8 5-4-2-4-5 3Z\" fill=\"#334d63\"></path><circle cx=\"28\" cy=\"41\" r=\"2.7\" fill=\"#efc16c\" stroke=\"#80502b\"></circle><path d=\"M30 41h12m-2 0v3m-3-3v3\" stroke=\"#80502b\" stroke-width=\"1.7\"></path>",
 "after-confession": "<path d=\"M14 40C8 37 6 31 4 27l1-6 5 7-1-9 2-2 6 14 4 4-1 8Zm20 0c6-3 8-9 10-13l-1-6-5 7 1-9-2-2-6 14-4 4 1 8Z\" fill=\"#efb88e\" stroke=\"#a36b4c\" stroke-width=\"1.3\"></path><path d=\"M24 22C16 22 10 15 10 7c4 7 8 8 13 9 3-4 7-5 10-3l5 2-5 2c-1 5-4 9-9 10l-5 2 1-5Z\" fill=\"#f5f2e8\" stroke=\"#426071\" stroke-width=\"1.2\"></path><path d=\"m17 17 7 3m7-4h1\" stroke=\"#7892a1\"></path>",
 "before-meals": "<g transform=\"translate(13 0) scale(0.6)\"><path d=\"M23 5h5v7h8v5h-8v12h-5V17h-8v-5h8Z\" fill=\"#efd387\" stroke=\"#79522e\" stroke-width=\"1.3\"></path></g><g transform=\"translate(-1 5) scale(0.89)\"><path d=\"M7 22h34c-2 10-7 17-17 17S9 32 7 22Z\" fill=\"#bf563c\" stroke=\"#763123\"></path><path d=\"M12 23h24c-3 5-7 7-12 7s-9-2-12-7Z\" fill=\"#efad61\"></path><path d=\"M15 41h18\" stroke=\"#763123\" stroke-width=\"2.5\"></path><path d=\"M16 18c0-4 4-3 4-7m8 7c0-5 4-4 4-8\" fill=\"none\" stroke=\"#b36339\" stroke-width=\"2.2\" stroke-linecap=\"round\"></path></g>",
 "after-meals": "<g transform=\"translate(9 -2) scale(0.6)\"><path d=\"M23 5h5v7h8v5h-8v12h-5V17h-8v-5h8Z\" fill=\"#efd387\" stroke=\"#79522e\" stroke-width=\"1.3\"></path></g><g transform=\"translate(3 3) scale(0.88)\"><path d=\"M20 37C12 35 9 29 7 23L4 14c0-2 2-2 3 0l6 9-2-10c0-3 3-4 4-1l5 14 4 6Zm8 0c8-2 11-8 13-14l3-9c0-2-2-2-3 0l-6 9 2-10c0-3-3-4-4-1l-5 14-4 6Z\" fill=\"#e4a771\" stroke=\"#905a39\" stroke-width=\"1.2\"></path><path d=\"m10 31 10 5-3 7-10-6Zm28 0-10 5 3 7 10-6Z\" fill=\"#518b79\" stroke=\"#356553\"></path></g>",
 "before-studying": "<path d=\"M24 23c-8-6-14-5-19-3v19c7-2 13-2 19 4 6-6 12-6 19-4V20c-6-2-12-2-19 3Z\" fill=\"#ebd3a7\" stroke=\"#5d5743\" stroke-width=\"1.6\"></path><path d=\"M24 24v15m-13-14 7 2m-7 3 7 2m12-5 7-2m-7 7 7-2\" stroke=\"#997b52\" stroke-width=\"1.5\"></path><path d=\"M21 16h5v10h-5Z\" fill=\"#e4bd78\" stroke=\"#784c2a\"></path><path d=\"M24 7c4 6 3 8 0 8s-4-2 0-8Z\" fill=\"#e49140\" stroke=\"#915126\" stroke-width=\"1\"></path>",
 "after-studying": "<path d=\"M11 9h26v31H11c-3 0-4-2-4-5V13c0-3 1-4 4-4Z\" fill=\"#436b79\" stroke=\"#234453\" stroke-width=\"1.5\"></path><path d=\"M10 35h26v5H11q-4-2-1-5Z\" fill=\"#fff0cc\" stroke=\"#977c51\" stroke-width=\"1\"></path><path d=\"M23 15v13m-5-9h10\" stroke=\"#efc16c\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path><path d=\"M31 44q9-9 9-22m-1 10q-6-3-5-7 5 0 5 7Zm-3 6q3-7 9-5-1 5-9 5Z\" fill=\"#7f9d52\" stroke=\"#4c613c\" stroke-width=\"1.1\"></path>",
 "repentance": "<path d=\"M24 42 8 26C-1 16 11 5 24 16 37 5 49 16 40 26Z\" fill=\"#ab4354\" stroke=\"#662b4b\"></path><path d=\"M24 8v26m-9-17h18\" stroke=\"#663840\" stroke-width=\"6\"></path><path d=\"M24 8v26m-9-17h18\" stroke=\"#f5cd76\" stroke-width=\"3.8\"></path><path d=\"m12 21 4 4m20-4-4 4\" stroke=\"#f7a98d\" stroke-width=\"1.8\"></path><path d=\"M42 25q2-10 0-15m1 9q-7-2-7-7 6 0 7 7Zm0 4q1-7 5-7 1 5-5 7Z\" fill=\"#789764\" stroke=\"#496544\" stroke-width=\".8\"></path><path d=\"M8 28q-7 10 0 12 7-2 0-12Z\" fill=\"#8dbbce\" stroke=\"#517f98\"></path><g transform=\"translate(47 2) scale(-1 1)\"><path d=\"M8 28q-7 10 0 12 7-2 0-12Z\" fill=\"#8dbbce\" stroke=\"#517f98\"></path></g>",
 "arrow-prayers": "<path d=\"m4 36 14-13-4-2 12-4-3 12-2-3L7 40Zm11 8 17-15-5-1 13-6-3 14-3-3-15 15Z\" fill=\"#6fa5b0\" stroke=\"#335965\" stroke-width=\"1.2\"></path><path d=\"m14 31 19-21-5-2 15-4-4 15-2-5-20 21Z\" fill=\"#f1c066\" stroke=\"#926a38\" stroke-width=\"1.3\"></path>",
 "life-partner": "<path d=\"m6 8 4 4 4-6 4 6 4-3-2 9H8Zm20 0 4 4 4-6 4 6 4-3-2 9H28Z\" fill=\"#eeb853\" stroke=\"#8b4e2c\"></path><g transform=\"translate(3 7) scale(0.85)\"><circle cx=\"17\" cy=\"29\" r=\"10\" fill=\"none\" stroke=\"#8b4b36\" stroke-width=\"5\"></circle><circle cx=\"31\" cy=\"29\" r=\"10\" fill=\"none\" stroke=\"#75435c\" stroke-width=\"5\"></circle><path d=\"M7 29a10 10 0 0 1 20 0m-6 0a10 10 0 0 1 20 0\" fill=\"none\" stroke=\"#eeaf65\" stroke-width=\"2.2\"></path><path d=\"M24 7v14m-6-9h12\" stroke=\"#9b4666\" stroke-width=\"2\"></path></g>",
 "protection": "<path d=\"M15 29 4 14c0 9 2 16 13 20m16-5 11-15c0 9-2 16-13 20\" fill=\"#fff1d1\" stroke=\"#ab814d\"></path><g transform=\"translate(4 7) scale(0.82)\"><path d=\"M24 6c5 4 12 6 16 7v10c0 8-6 15-16 20C14 38 8 31 8 23V13c4-1 11-3 16-7Z\" fill=\"#27687b\" stroke=\"#173847\" stroke-width=\"1.7\"></path><path d=\"M24 10c4 3 9 4 12 5v8c0 6-4 12-12 16-8-4-12-10-12-16v-8c3-1 8-2 12-5Z\" fill=\"#378d87\" stroke=\"#eec789\" stroke-width=\"1.2\"></path><path d=\"M24 15v17m-7-11h14\" stroke=\"#ffedae\" stroke-width=\"3\"></path></g>",
 "guidance": "<path d=\"M20 7V6a4 4 0 0 1 8 0v1\" fill=\"none\" stroke=\"#896039\" stroke-width=\"1.6\"></path><circle cx=\"24\" cy=\"26\" r=\"16\" fill=\"#e9b866\" stroke=\"#684d39\" stroke-width=\"1.6\"></circle><circle cx=\"24\" cy=\"26\" r=\"12.8\" fill=\"#f9efd6\" stroke=\"#505c63\" stroke-width=\"1.2\"></circle><path d=\"M24 15v2m0 18v2m-11-11h2m18 0h2\" stroke=\"#394e5a\" stroke-width=\"1.2\"></path><path d=\"m31 19-4 10-10 4 4-10z\" fill=\"#487697\" stroke=\"#345061\" stroke-width=\"1.1\"></path><path d=\"m31 19-6 6-4-2Z\" fill=\"#b45159\"></path>"
};
const agExtraMenu=prayers=>`<section class="ag-extra" aria-label="الصلوات"><div class="ag-prayer-grid">${prayers.map(({key,title})=>{
 const kind=key.replace(/^(before|after)-/,'');
 return `<a class="ag-prayer-card ag-prayer-${kind}" href="#/agpeya/prayer/${encodeURIComponent(key)}"><span class="ag-prayer-art" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${AG_PRAYER_GRID_ART[key]||AG_PRAYER_GRID_ART['before-studying']}</svg></span><b>${esc(title)}</b></a>`;
 }).join('')}</div></section>`;
// Preserve the Agpeya's existing psalm numbering, rather than using a different Psalter.
const AG_PSALM_ORDINALS={الأول:1,الحادي:1,الثاني:2,الثالث:3,الرابع:4,الخامس:5,السادس:6,السابع:7,الثامن:8,التاسع:9,العاشر:10,عشر:10,العشرون:20,الثلاثون:30,الأربعون:40,الخمسون:50,الستون:60,الثمانون:80,التسعون:90,المائة:100};
function agpeyaPartLabel(section){
 const title=section.t.trim();
 const words=section.c.trim().split(/\s+/u);
 const ordinal=title.match(/^(?:من )?المزمور\s+(.+)$/u)?.[1];
 if(!ordinal)return esc(section.t||(section.c.split(/\s+/).slice(0,4).join(' ')+'…'));
 const values=ordinal.replace(/ى/g,'ي').split(/\s+/u).map(word=>AG_PSALM_ORDINALS[word.replace(/^و/u,'')]);
 if(values.some(n=>!Number.isInteger(n)))return esc(title);
 const psalm=values.reduce((sum,n)=>sum+n,0);
 if(psalm===50)return 'المزمور الخمسين';
 const number=ar(psalm);
 const opening=words.filter(word=>/\p{L}/u.test(word)).slice(0,2).join(' ').replace(/\p{P}+$/u,'');
 return `<span class="ag-psalm-row" aria-label="${esc(title+'، '+opening).replace(/"/g,'&quot;')}"><bdi class="ag-psalm-number">${number}</bdi><span class="ag-psalm-opening">${esc(opening)}…</span></span>`;
}
const ACREDIT='<div class="credit">نصوص الأجبية: النص التقليدي للكنيسة القبطية الأرثوذكسية.</div>';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function fb(){localStorage.fbold=localStorage.fbold==='1'?'0':'1';if(window.YRS)YRS.apply();else document.documentElement.style.setProperty('--fw',localStorage.fbold==='1'?'700':'400')}
document.documentElement.style.setProperty('--fw',localStorage.fbold==='1'?'700':'400');
function nav(){
 const root=location.hash.split('/')[1]||'',key=root==='book'?'bible':['lit','agpeya','bible','settings'].includes(root)?root:'home';
 const track=document.querySelector('.app-nav-track');
 if(!track){['home','bible','settings'].forEach((k,i)=>document.getElementById('n'+(i+1))?.classList.toggle('on',k===key));return;}
 Array.from(track.children).forEach((link,i)=>{
  const active=link.dataset.nav===key;
  link.classList.toggle('on',active);
  if(active){link.setAttribute('aria-current','page');track.style.setProperty('--nav-x',(90-i*20)+'%');}
  else link.removeAttribute('aria-current');
 });
}
const OCC=[['bap','المعمودية',[["تحليل المرأة (بعد ولادة ذكر)", "occ-bap-1.json"], ["تحليل المرأة (بعد ولادة أنثى)", "occ-bap-2.json"], ["ترتيب المعمودية المقدسة", "occ-bap-3.json"], ["تقديس ماء العماد", "occ-bap-4.json"], ["مسحة الميرون", "occ-bap-5.json"], ["صلاة حل زنار المعمدين", "occ-bap-6.json"], ["صلاة الحميم", "occ-bap-7.json"]]],['crown','الإكليل',[['الإكليل','occ-crown.json']]],["lakkan","اللقان",[["قداس لقان عيد الغطاس","occ-lak-1.json"],["قداس لقان الخميس الكبير","occ-lak-2.json"],["قداس لقان عيد الرسل","occ-lak-3.json"]]],["funeral","الجناز",[["تجنيز الرجال الكبار","occ-fun-1.json"],["تجنيز النساء الكبار","occ-fun-2.json"],["تجنيز النساء في حالة الوفاة عند الوضع","occ-fun-3.json"],["تجنيز الصبيان","occ-fun-4.json"],["تجنيز البنات","occ-fun-5.json"],["تجنيز الشمامسة","occ-fun-6.json"],["تجنيز القمامصة والقسوس","occ-fun-7.json"],["تجنيز البطاركة والمطارنة والأساقفة","occ-fun-8.json"],["تجنيز الرهبان الكهنة","occ-fun-9.json"],["تجنيز الرهبان","occ-fun-10.json"],["تجنيز الراهبات","occ-fun-11.json"],["صلاة الثالث والاربعين","occ-fun-12.json"],["قداس الكلمة (يوم الأربعين)","occ-fun-13.json"],["الصلاة على القبر","occ-fun-14.json"]]],["unction","المسحة",[["الصلاة الأولى","occ-un-1.json"],["الصلاة الثانية","occ-un-2.json"],["الصلاة الثالثة","occ-un-3.json"],["الصلاة الرابعة","occ-un-4.json"],["الصلاة الخامسة","occ-un-5.json"],["الصلاة السادسة","occ-un-6.json"],["الصلاة السابعة","occ-un-7.json"]]],["veneration","تمجيد",[["تمجيد","occ-ven-1.json"]]],["consecrations","التكريس",[["الكنيسة: الجزء الأول","occ-cm-1.json"],["الكنيسة: الجزء الثاني","occ-cm-2.json"],["الكنيسة: الجزء الثالث","occ-cm-3.json"],["الكنيسة: الجزء الرابع","occ-cm-4.json"],["الكنيسة: رفع بخور عشية","occ-cm-5.json"],["الكنيسة: قداس الكلمة","occ-cm-6.json"],["المذبح","occ-cm-7.json"],["أواني المذبح والمجامر والأيقونات","occ-cm-8.json"],["المعمودية المقدسة","occ-cm-9.json"],["حجر الأساس","occ-cm-10.json"],["إعداد الميرون المقدس","occ-cm-11.json"],["تقديس الميرون","occ-cm-12.json"],["تقديس الغاليلاون","occ-cm-13.json"],["إيداع الخميرة","occ-cm-14.json"],["رسامة الأبصلتس","occ-cm-15.json"],["إقامة الأغنسطس (القارئ)","occ-cm-16.json"],["إقامة الأيبوذياكون","occ-cm-17.json"],["إقامة الشماس","occ-cm-18.json"],["رئيس الشمامسة","occ-cm-19.json"],["سيامة القسيس","occ-cm-20.json"],["رسامة القمص","occ-cm-21.json"],["إقامة الأسقف","occ-cm-22.json"],["إقامة المطران","occ-cm-23.json"],["تنصيب بابا الإسكندرية","occ-cm-24.json"],["رسامة الرهبان","occ-cm-25.json"],["تكريس الراهبات","occ-cm-26.json"],["تكريس النساء (الرتبة الأولى)","occ-cm-27.json"],["طقس استقبال الكهنة","occ-cm-28.json"],["صلاة تبريك المنازل","occ-cm-29.json"]]],["pascha","البصخة",[["عشية أحد الشعانين","occ-pa-1.json","الأحد"],["تسبحة نصف الليل عشية أحد الشعانين","occ-pa-2.json","الأحد"],["باكر أحد الشعانين ودورة الشعانين والقداس والجناز العام","occ-pa-3.json","الأحد"],["الساعة السادسة من يوم أحد الشعانين","occ-pa-4.json","الأحد"],["الساعة التاسعة من يوم أحد الشعانين","occ-pa-5.json","الأحد"],["الساعة الحادية عشرة من يوم أحد الشعانين","occ-pa-6.json","الأحد"],["الساعة الأولى من ليلة الاثنين","occ-pa-7.json","الإثنين"],["الساعة الثالثة من ليلة الاثنين","occ-pa-8.json","الإثنين"],["الساعة السادسة من ليلة الاثنين","occ-pa-9.json","الإثنين"],["الساعة التاسعة من ليلة الاثنين","occ-pa-10.json","الإثنين"],["الساعة الحادية عشر من ليلة الاثنين","occ-pa-11.json","الإثنين"],["باكر يوم الاثنين","occ-pa-12.json","الإثنين"],["الساعة الثالثة من يوم الاثنين","occ-pa-13.json","الإثنين"],["الساعة السادسة من يوم الاثنين","occ-pa-14.json","الإثنين"],["الساعة التاسعة من يوم الاثنين","occ-pa-15.json","الإثنين"],["الساعة الحادية عشر من يوم الاثنين","occ-pa-16.json","الإثنين"],["الساعة الأولى من ليلة الثلاثاء","occ-pa-17.json","الثلاثاء"],["الساعة الثالثة من ليلة الثلاثاء","occ-pa-18.json","الثلاثاء"],["الساعة السادسة من ليلة الثلاثاء","occ-pa-19.json","الثلاثاء"],["الساعة التاسعة من ليلة الثلاثاء","occ-pa-20.json","الثلاثاء"],["الساعة الحادية عشر من ليلة الثلاثاء","occ-pa-21.json","الثلاثاء"],["باكر يوم الثلاثاء","occ-pa-22.json","الثلاثاء"],["الساعة الثالثة من يوم الثلاثاء","occ-pa-23.json","الثلاثاء"],["الساعة السادسة من يوم الثلاثاء","occ-pa-24.json","الثلاثاء"],["الساعة التاسعة من يوم الثلاثاء","occ-pa-25.json","الثلاثاء"],["الساعة الحادية عشر من يوم الثلاثاء","occ-pa-26.json","الثلاثاء"],["الساعة الأولى من ليلة الأربعاء","occ-pa-27.json","الأربعاء"],["الساعة الثالثة من ليلة الأربعاء","occ-pa-28.json","الأربعاء"],["الساعة السادسة من ليلة الأربعاء","occ-pa-29.json","الأربعاء"],["الساعة التاسعة من ليلة الأربعاء","occ-pa-30.json","الأربعاء"],["الساعة الحادية عشر من ليلة الأربعاء","occ-pa-31.json","الأربعاء"],["باكر يوم الأربعاء","occ-pa-32.json","الأربعاء"],["الساعة الثالثة من يوم الأربعاء","occ-pa-33.json","الأربعاء"],["الساعة السادسة من يوم الأربعاء","occ-pa-34.json","الأربعاء"],["الساعة التاسعة من يوم الأربعاء","occ-pa-35.json","الأربعاء"],["الساعة الحادية عشر من يوم الأربعاء","occ-pa-36.json","الأربعاء"],["الساعة الأولى من ليلة الخميس","occ-pa-37.json","الخميس"],["الساعة الثالثة من ليلة الخميس","occ-pa-38.json","الخميس"],["الساعة السادسة من ليلة الخميس","occ-pa-39.json","الخميس"],["الساعة التاسعة من ليلة الخميس","occ-pa-40.json","الخميس"],["الساعة الحادية عشر من ليلة الخميس","occ-pa-41.json","الخميس"],["باكر يوم الخميس الكبير (خميس العهد)","occ-pa-42.json","الخميس"],["الساعة الثالثة من يوم الخميس الكبير","occ-pa-43.json","الخميس"],["الساعة السادسة من يوم الخميس الكبير","occ-pa-44.json","الخميس"],["الساعة التاسعة من يوم الخميس الكبير","occ-pa-45.json","الخميس"],["طقس لقان خميس العهد","occ-pa-46.json","الخميس"],["قداس يوم الخميس الكبير (خميس العهد)","occ-pa-47.json","الخميس"],["الساعة الحادية عشر من يوم الخميس الكبير","occ-pa-48.json","الخميس"],["الساعة الأولى من ليلة الجمعة العظيمة","occ-pa-49.json","الجمعة"],["الساعة الثالثة من ليلة الجمعة العظيمة","occ-pa-50.json","الجمعة"],["الساعة السادسة من ليلة الجمعة العظيمة","occ-pa-51.json","الجمعة"],["الساعة التاسعة من ليلة الجمعة العظيمة","occ-pa-52.json","الجمعة"],["الساعة الحادية عشر من ليلة الجمعة العظيمة","occ-pa-53.json","الجمعة"],["باكر يوم الجمعة العظيمة","occ-pa-54.json","الجمعة"],["الساعة الثالثة من يوم الجمعة العظيمة","occ-pa-55.json","الجمعة"],["الساعة السادسة من يوم الجمعة العظيمة","occ-pa-56.json","الجمعة"],["الساعة التاسعة من يوم الجمعة العظيمة","occ-pa-57.json","الجمعة"],["الساعة الحادية عشر من يوم الجمعة العظيمة","occ-pa-58.json","الجمعة"],["الساعة الثانية عشر من يوم الجمعة العظيمة","occ-pa-59.json","الجمعة"],["ليلة سبت الفرح | ترتيب سحر سبت النور | الأبوغلمسيس","occ-pa-60.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 1: التسبحة الثانية لموسى النبي: تث 32: 1-43: أنصتي أيتها السماء","occ-pa-61.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 2: صلاة حنة أم صموئيل النبي: 1 مل: 2: 1-11: اعتز قلبي بالرب","occ-pa-62.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 3: صلاة حبقوق النبي: حب 3: 2-19: يا رب سمعت صوتك","occ-pa-63.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 4: صلاة يونان النبي: يون 2: 2-10: وصلى يونان للرب إلهه","occ-pa-64.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 5: صلاة حزقيا ملك يهوذا حين مرض وقام من مرضه: أش 38: 10-20: أنا قلت في ارتفاع أيامي","occ-pa-65.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 6: صلاة منسى الملك: يا رب ضابط الكل","occ-pa-66.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 7: صلاة أشعياء النبي الأولى: 26: 9-20: من الليل روحي تبكر إليك","occ-pa-67.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 8: تسبحة أشعياء النبي الثانية: 5: 1-12: أيها الرب إلهي أمجدك","occ-pa-68.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 9: تسبحة أشعياء النبي الثالثة: 26: 1-9: في ذلك اليوم يسبحون","occ-pa-69.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 10: تسبحة أرميا النبي: مرا 5: 16-22: ويل لنا لأننا أخطأنا","occ-pa-70.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 11: تسبحة باروخ النبي: با 2: 11-16: والآن أيها الرب","occ-pa-71.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 12: تسبحة إيليا النبي: 1 مل 18: 36-39: وكان عند إصعاد التقدمة","occ-pa-72.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 13: صلاة داود النبي: 1 أخ: 29: 10-13: مبارك أنت أيها الرب","occ-pa-73.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 14: صلاة الملك سليمان: 1 مل8: 22-30: ووقف سليمان","occ-pa-74.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 15: صلاة دانيال النبي: دا 9: 4-19: وصليت إلى الرب إلهي","occ-pa-75.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 16: رؤيا دانيال النبي من أجل الثلاث فتية القديسين: دا 2: 1-10: في السنة الثامنة عشر","occ-pa-76.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 17: صلاة عزاريا: دا 3: 25-51: ووقف عزاريا وصلى","occ-pa-77.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلمسيس) 18: دا 3: 91-97: وأن نبوخذ نصر الملك","occ-pa-78.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلامسيس) 19: تسبحة العذراء مريم: لو 1: 46-55: فقالت مريم: تعظم نفسي الرب","occ-pa-79.json","السبت"],["تسابيح ليلة سبت الفرح (الأبوغلامسيس) 20: صلاة زكريا الكاهن: لو 1: 68-79: مبارك الرب إله إسرائيل","occ-pa-80.json","السبت"],["قصة سوسَنَّة ابنة حلقيا زوجة يواقيم الإسرائيلي، ورؤيا دانيال النبي بخصوصها","occ-pa-81.json","السبت"],["طقس باكر يوم سبت الفرح | ترتيب سبت النور | السبت الكبير","occ-pa-82.json","السبت"],["إبصالية واطس تُقال في سبت الفرح: الرب أكثر الصنيع معنا: آإبشويش تاشي إيري نيمان","occ-pa-83.json","السبت"],["نبوة باكر سبت الفرح: أش 55: 2-13: اسمعوا لي فتأكلوا الخيرات","occ-pa-84.json","السبت"],["عظة لأبينا القديس أنبا أثناسيوس الرسولي في باكر سبت الفرح: قد حان وقت العيد","occ-pa-85.json","السبت"],["البولس في باكر سبت الفرح: 1 كو 5: 7-13: تطهروا من الخمير العتيق","occ-pa-86.json","السبت"],["مزمور باكر سبت الفرح: مز 87: 3؛ 43: 19، 22: صرت مثل إنسان","occ-pa-87.json","السبت"],["إنجيل باكر سبت الفرح: مت 27: 63-66: وفي الغد الذي يعد الجمعة","occ-pa-88.json","السبت"],["طرح آدام باكر سبت الفرح: صلبوا مخلصنا على خشبة الصليب","occ-pa-89.json","السبت"],["لحن قانون باكر السبت الكبير: يا رب إن كنت صرت مثل الأموات: إبشويس إيسجي إيكوي","occ-pa-90.json","السبت"],["الساعة الثالثة من يوم سبت الفرح | سبت النور | السبت الكبير","occ-pa-91.json","السبت"],["نبوة الساعة الثالثة من يوم سبت الفرح: أر 13: 15-22","occ-pa-92.json","السبت"],["مزمور الساعة الثالثة من يوم سبت الفرح: مز 10، 11: لأنك لا تترك نفسي","occ-pa-93.json","السبت"],["إنجيل الساعة الثالثة من يوم سبت الفرح: مت 16: 24-28: حينئذ قال يسوع","occ-pa-94.json","السبت"],["الساعة السادسة من يوم سبت الفرح | سبت النور | السبت الكبير","occ-pa-95.json","السبت"],["نبوة الساعة السادسة من يوم سبت الفرح: أش 50: 10، 11؛ 51: 1-8: من منكم يخشى الرب","occ-pa-96.json","السبت"],["مزمور الساعة السادسة من يوم سبت الفرح: مز 129: 1؛ 141: 7: من الأعماق صرخت","occ-pa-97.json","السبت"],["إنجيل الساعة السادسة من يوم سبت الفرح: مت 5: 3-13: طوبى للمساكين بالروح","occ-pa-98.json","السبت"],["الأبوغلمسيس: سفر الرؤيا: طقس صلاة أبوغلامسيس يوم سبت النور: سبت الفرح","occ-pa-99.json","السبت"],["لحن مقدمة سفر الرؤيا ليلة الأبوغالمسيس: بركة اللاهوتي الإنجيلي: إيري بي إزمو","occ-pa-100.json","السبت"],["الساعة التاسعة من يوم سبت الفرح | سبت النور | السبت الكبير","occ-pa-101.json","السبت"],["نبوة الساعة التاسعة من يوم سبت النور 1: أش 45: 15-20: أنت هو الله","occ-pa-102.json","السبت"],["نبوة الساعة التاسعة من يوم سبت النور 2: أر 31: 31-34: هوذا ستأتي أيام","occ-pa-103.json","السبت"],["مزمور الساعة التاسعة من يوم سبت النور: مز 40: 9، 5: وأنت يا رب ارحمني","occ-pa-104.json","السبت"],["إنجيل الساعة التاسعة من يوم سبت النور: يو 5: 21-30: لأنه كما أن الآب","occ-pa-105.json","السبت"],["قداس يوم سبت الفرح: قداس سبت النور | السبت الكبير","occ-pa-106.json","السبت"],["البولس في قداس سبت الفرح: 1 كو 15: 1-22: وأنا أعلمكم يا أخوتي","occ-pa-107.json","السبت"],["الكاثوليكون في قداس سبت النور: 1 بط 1: 1-9: بطرس رسول يسوع المسيح","occ-pa-108.json","السبت"],["الإبركسيس في قداس السبت الكبير: أع 3: 12-21: فلما رأى بطرس","occ-pa-109.json","السبت"],["مزمور قداس سبت الفرح: مز 3: 4، 2؛ 81: 6: أنا اضطجعت ونمت","occ-pa-110.json","السبت"],["إنجيل قداس سبت الفرح: مت 28: 1-20: وفي عشية السبوت","occ-pa-111.json","السبت"],["فصول توزيع قداس يوم سبت الفرح | السبت الكبير | سبت النور","occ-pa-112.json","السبت"],["مزمور توزيع قداس سبت الفرح: مز 67: 1: ليقم الله","occ-pa-113.json","السبت"],["إنجيل توزيع قداس سبت الفرح: لو 24: 1-12: ثم في فجر أول الأسبوع","occ-pa-114.json","السبت"],["قطع مُنْتَخَبة من المزامير في توزيع قداس سبت النور: إلهي إلهي لماذا تركتني","occ-pa-115.json","السبت"],["ترتيب ليلة عيد القيامة المجيد","occ-pa-116.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 1: تث 32: 39-43: انظروا انظروا","occ-pa-117.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 2: أش 60: 1-8: استنيري ونوري يا أورشليم","occ-pa-118.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 3: أش 42: 5-17: هذا ما يقوله الرب","occ-pa-119.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 4: أش 49: 13-23: افرحي أيتها السموات","occ-pa-120.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 5: أر 31: 23-28: هكذا قال رب الجنود","occ-pa-121.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 6: حب 3: 2-19: يا رب سمعت صوتك","occ-pa-122.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 7: زك 2: 10-13: افرحي وابتهجي","occ-pa-123.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 8: أش 49: 6-11: إني قد جعلتك نورًا للأمم","occ-pa-124.json","القيامة"],["نبوة ليلة عيد القيامة المجيد 9: سي 5: 1-7: عند ذلك يوم البار","occ-pa-125.json","القيامة"],["الهوس الكبير في عيد القيامة المجيد: قم يا ربي وإلهي: تونك إبشويس بانوتي","occ-pa-126.json","القيامة"],["إبصالية آدام للقيامة على الهوس الأول: ملك الرب واشتمل بالبهاء: آبتشويس إيرو أورو","occ-pa-127.json","القيامة"],["إبصالية آدام للقيامة على الهوس الثاني: المسيح إلهنا كمل خلاصنا: إبيخريستوس بينوتي","occ-pa-128.json","القيامة"],["إبصالية آدام للقيامة على الهوس الثالث: رتلوا اليوم بصوت الابتهاج: أريبسالين إميفؤو","occ-pa-129.json","القيامة"],["إبصالية واطس للقيامة تُقال على المجمع: رتلوا للرب بفهم: أريبصالين بخرستوس خين أوكاتي","occ-pa-130.json","القيامة"],["إبصالية آدام للقيامة على الهوس الرابع: قام الله مثل النائم: أفتونف إنجي إفنوتي","occ-pa-131.json","القيامة"],["إبصالية آدام للقيامة على ثيؤطوكية الأحد (على تداكية الأحد): قد قام الله مثل النائم: أفتونف إنجي إفنوتي","occ-pa-132.json","القيامة"],["ترتيب رفع بخور باكر ليلة عيد القيامة المجيد","occ-pa-133.json","القيامة"],["مزمور باكر يوم أحد عيد القيامة المجيد: مز 78: 65، 60: استيقظ الله كالنائم","occ-pa-134.json","القيامة"],["إنجيل باكر يوم أحد عيد القيامة المجيد: مر 16: 2-11: وفي أحد السبوت باكرًا جدًا","occ-pa-135.json","القيامة"],["مرد إنجيل باكر عيد القيامة المجيد: قدوس أنت يا رب: إكؤواب إبشويس أوه إكإزماروؤوت","occ-pa-136.json","القيامة"],["مرد بعد مرد إنجيل باكر عيد القيامة: يا رب إن كنت وقفت: إبشويس إيس إيه أكأوهي","occ-pa-137.json","القيامة"],["ترتيب قداس عيد القيامة المجيد: طقس قداس عيد الفصح المسيحي","occ-pa-138.json","القيامة"],["البولس في قداس عيد القيامة المجيد: 1 كو 15: 23-49: فالمسيح هو البدء","occ-pa-139.json","القيامة"],["الكاثوليكون في قداس عيد القيامة المجيد: 1 بط 3: 15-22؛ 4: 1-6: كونوا مستعدين دائمًا","occ-pa-140.json","القيامة"],["الإبركسيس في قداس عيد القيامة المجيد: أع 2: 22-35: أيها الرجال الإسرائيليون","occ-pa-141.json","القيامة"],["دورة القيامة المجيدة وتمثيلية القيامة","occ-pa-142.json","القيامة"],["مرد إنجيل قداس عيد القيامة المجيد: هلليلويا. يسوع المسيح ملك المجد قام: الليلويا إيسوس بخرستوس","occ-pa-143.json","القيامة"],["مزمور قداس عيد القيامة المجيد: مز 118: 23-25: هذا هو اليوم الذي صنعه الرب","occ-pa-144.json","القيامة"],["إنجيل قداس عيد القيامة المجيد: يو 20: 1-18: في أول الأسبوع جاءت مريم المجدلية","occ-pa-145.json","القيامة"],["طرح ليلة عيد القيامة: نور نور يا جبل الزيتون","occ-pa-146.json","القيامة"],["برلكس يُقال في عيد القيامة: كل الصفوف والطقوس السمائية","occ-pa-147.json","القيامة"],["ترتيب صلاة مساء أحد عيد القيامة المجيد | عشية أحد القيامة","occ-pa-148.json","القيامة"],["إبصالية آدام للقيامة: المسيح إلهنا قام من الأموات: آبيخريستوس بينوتي تونف إيفول","occ-pa-149.json","القيامة"],["إبصالية واطس للقيامة: قام الله بقوة واقتدار: آفأوهي إيراتف إنجي إفنوتي","occ-pa-150.json","القيامة"],["إبصالية آدام للقيامة: رتلوا اليوم بصوت لا يسكت: أريبسالين إيمفو خين أوإزمو","occ-pa-151.json","القيامة"],["طلبة أسبوع الآلام: أيها الرب الإله الأزلي الدائم إلى الأبد","occ-pa-152.json","القيامة"],["طقس عيد القيامة المجيد (صفحة طقس الكنيسة القبطية الأرثوذكسية - الأنبا تكلا)","occ-pa-153.json","القيامة"]]]];let OD={};
// Keep existing direct links to the text, but remove the duplicate from Occasions navigation.
const OCC_ENTRIES=OCC.filter(([key])=>key!=='veneration');
const kpEntry=['kiahk-psalmody','تسبحة كيهك',[],'الإبصلمودية الكيهكية'];
const cpt=t=>/[\u2C80-\u2CFF]/.test(t)?`<span class="cp">${esc(t)}</span>`:esc(t);
const PASCHA_NAMES={'الأحد':'أحد الشعانين','الإثنين':'الإثنين','الثلاثاء':'الثلاثاء','الأربعاء':'الأربعاء','الخميس':'الخميس الكبير','الجمعة':'الجمعة العظيمة','السبت':'سبت الفرح','القيامة':'أحد القيامة'};
const PASCHA_CROSS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2 2-1 1v4h4l1-1 2 2-2 2-1-1h-4v7l1 1-2 3-2-3 1-1v-7H7l-1 1-2-2 2-2 1 1h4V5l-1-1z"/></svg>';
function paschaHero(title,back,sub){return banner(esc(title),back,'',IM.h,esc(sub),{paschaParts:true,featureLanding:'pascha'})}
function setPaschaParts(entries,current=-1){
 const days=new Map();
 entries.forEach(([title,,day],i)=>{if(!days.has(day))days.set(day,[]);days.get(day).push({title,i})});
 const groupMarkup=items=>{
  let html='',group=null;
  items.forEach(({title,i})=>{
   const split=title.indexOf(': '),head=split<0?'':title.slice(0,split),short=split<0?title:title.slice(split+2);
   const name=/^(ليلة|يوم) /.test(head)?head:'';
   if(group!==name){if(group!==null)html+='</div>';group=name;if(name)html+=`<h5>${esc(name)}</h5>`;html+='<div class="pascha-hours">'}
   html+=`<a class="pascha-jump${short.startsWith('الساعة ')?' is-hour':''}" href="#/occ/pascha/${i}" aria-label="${esc(title)}"${i===current?' aria-current="page"':''}>${esc(short)}</a>`;
  });
  return html+'</div>';
 };
 DP.innerHTML=`<section class="dsc rd-drawer pascha-drawer" inert id="pascha-drawer" data-route="${current<0?'#/occ/pascha':'#/occ/pascha/'+current}" aria-labelledby="pascha-drawer-title"><div class="rd-drawer-top"><h4 id="pascha-drawer-title">أيام البصخة</h4><button type="button" class="rd-drawer-close" aria-label="إغلاق الأقسام">×</button></div><p>افتح اليوم واختار الساعة أو الصلاة</p><div class="pascha-drawer-days">${[...days].map(([day,items],i)=>{const open=items.some(x=>x.i===current);return `<section class="pascha-drawer-day"><button type="button" class="pascha-day-toggle" aria-controls="pascha-hours-${i}" aria-expanded="${open}"><span>${esc(PASCHA_NAMES[day]||day)}</span><span class="pascha-day-sign" aria-hidden="true">${open?'−':'+'}</span></button><div class="pascha-day-content" id="pascha-hours-${i}"${open?'':' hidden'}>${groupMarkup(items)}</div></section>`}).join('')}</div></section>`;
 DP.querySelector('.rd-drawer-close').onclick=cd;
 DP.querySelector('#pascha-drawer').onclick=e=>{
  const b=e.target.closest('.pascha-day-toggle');
  if(b){const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));b.lastElementChild.textContent=open?'−':'+';document.getElementById(b.getAttribute('aria-controls')).hidden=!open;if(open&&b.offsetTop+155>DP.querySelector('.dsc').scrollTop+DP.querySelector('.dsc').clientHeight)b.scrollIntoView({block:'start'});return}
  if(e.target.closest('.pascha-jump'))cd();
 };
}
function paschaIndex(entries){let groups='';for(let i=0;i<entries.length;){const day=entries[i][2],start=i;let links='';while(i<entries.length&&entries[i][2]===day){links+=`<a href="#/occ/pascha/${i}" class="pas-card"><span class="pas-mark">${PASCHA_CROSS}</span><b>${esc(entries[i][0])}</b><span class="pas-next" aria-hidden="true">‹</span></a>`;i++;}groups+=`<section class="pas-day" aria-labelledby="pas-day-${start}"><h2 id="pas-day-${start}">${esc(PASCHA_NAMES[day]||day)}</h2><div class="pas-grid">${links}</div></section>`;}
 return `<main class="pas-shell">${paschaHero('البصخة المقدسة','#/occ','أسبوع الآلام')}<div class="pas-bar"><p>صلوات وقراءات البصخة</p>${VT()}</div><div class="pas-days ${VW()}">${groups}</div></main>`;}
const OCC_LANDING_GLYPHS={bap:'<path d="M16 3c-4 7-9 12-9 18a9 9 0 0 0 18 0c0-6-5-11-9-18zm-10 24a13 13 0 0 0 20 0"/>',crown:'<path d="m3 9 6 7 7-11 7 11 6-7-5 17H8z" fill="var(--oc-icon-accent)"/>',lakkan:'<rect x="4" y="6" width="24" height="23" rx="3"/><path d="M4 13h24M10 3v7m12-7v7M9 18h2m4 0h2m4 0h2M9 23h2m4 0h2m4 0h2"/>',funeral:'<path d="M16 3c1 4 5 6 4 9a4 4 0 1 1-8 0c0-3 3-5 4-9zM8 28h16m-12 0V17h8v11"/>',unction:'<path d="M12 4h8v5h-8zm0 5-3 7v12h14V16l-3-7m-4 9v7m-3-3h6"/>',veneration:'<circle cx="16" cy="9" r="6"/><path d="M3 30a13 13 0 0 1 26 0"/>',consecrations:'<path d="M4 28h24M6 26V14l10-6 10 6v12m-10-18V2m-3 2h6m-6 22v-6a3 3 0 0 1 6 0v6"/>',pascha:'<path d="M14 3h4v8h9v4h-9v14h-4V15H5v-4h9z"/>'};
OCC_LANDING_GLYPHS['kiahk-psalmody']='<path d="M7 17V7l18-4v19M7 9l18-4M7 17c-6-1-7 6-2 7 3 0 5-2 5-4V9m15 13c-6-1-7 6-2 7 3 0 5-2 5-4V5"/>';
const occLandingGlyph=k=>`<svg class="occ-glyph" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${OCC_LANDING_GLYPHS[k]}</svg>`;
const occLandingCard=o=>`<a class="t" href="#/occ/${o[0]}">${occLandingGlyph(o[0])}<b>${o[1]}${o[3]?`<span class="kpd-card-subtitle">${esc(o[3])}</span>`:''}</b>${o[2].length>1?`<i>${ar(o[2].length)} أجزاء</i>`:''}</a>`;
const BAP_GLYPHS=[
 '<path class="bap-gold" d="M6 9h20c-.4 8-4.4 12-10 12S6.4 17 6 9z"/><ellipse class="bap-water" cx="16" cy="9" rx="10" ry="3.5"/><path d="M16 21v6m-6 2h12m-6-17v6m-3-3h6"/>',
 '<path class="bap-water" d="M16 3c-4 7-9 12-9 18a9 9 0 0 0 18 0c0-6-5-11-9-18Z"/><path d="M12 22c0 2 1 3 3 4"/>',
 '<path class="bap-gold" d="M3 28h26M5 28V17l5-4 6-5 6 5 5 4v11M13 28v-7a3 3 0 0 1 6 0v7M16 8V1m-3 3h6M8 20v3m16-3v3"/>',
 '<path class="bap-gold" d="M14 3h4v6h6v4h-6v7h-4v-7H8V9h6z"/><path class="bap-wave" d="M3 24c3 4 5-2 9 0s5 3 8 0 5 3 9 0m-26 5c3 4 5-2 9 0s5 3 8 0 5 3 9 0"/>',
 '<path class="bap-gold" d="M13 4h6v5l-1 2 3 5c5 5 4 12-5 12s-10-7-5-12l3-5-1-2V4Z"/><path d="M13 8h6m-3 8v8m-3-5h6"/>',
 '<path class="bap-dove" d="M26 9c-2-3-6-2-7 2l-1 3C13 7 8 4 2 4c0 5 2 9 7 12-4-1-7-1-8 2 3 5 8 7 14 5l-3 5 8-3c4-1 6-5 6-10l4-2-4-1Z"/><path class="bap-olive" d="M27 14c1-4 2-7 4-9m-2 5-2-4m2 3 2 1"/>'
];
const bapGlyph=i=>`<svg class="occ-glyph bap-glyph" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${BAP_GLYPHS[[0,0,1,2,3,4,5][i]]}</svg>`;
const bapHero=(title,reading=false)=>banner(title,reading?'#/occ/bap':'#/occ','',IM.bp,'',{occLanding:true,baptismFrame:reading?'reader':'landing'});
function bapIndex(o){const v=VW();const card=([label],i)=>`<a class="t" href="#/occ/bap/${i}">${bapGlyph(i)}<b>${esc(label)}</b></a>`;return bapHero(o[1])+`<div class="occ-view bap-view">${VT()}</div><div class="books occ-landing-grid bap-grid ${v}">${o[2].slice(0,6).map(card).join('')}</div><div class="books occ-landing-grid occ-landing-extras bap-extra ${v}">${card(o[2][6],6)}</div>`;}
const LAKKAN_RULE=`<svg class="lakkan-rule" viewBox="0 0 160 20" aria-hidden="true"><path d="M2 10h61m34 0h61M80 2c-9 9-12 13-17 8s8-8 17 8c9-16 22-13 17-8s-8 1-17-8Zm-24 8 5-4 4 4-4 4zm39 0 4-4 5 4-5 4z"/></svg>`;
const lakkanHero=(title,reading=false)=>{const th=document.documentElement.dataset.th;const subtitle=th==='passion'?'أسبوع الآلام':th==='resurrection'?'قيامة السيد المسيح':'غسل الأرجل';return banner(esc(title),reading?'#/occ/lakkan':'#/occ','',IM.lk,LAKKAN_RULE+esc(subtitle),{occLanding:true,featureLanding:'lakkan'})};
function lakkanIndex(o){const t=['light','dark','passion','resurrection'].includes(document.documentElement.dataset.th)?document.documentElement.dataset.th:'light';return lakkanHero(o[1])+`<div class="occ-view lakkan-view">${VT()}</div><div class="books occ-landing-grid lakkan-grid ${VW()}">${o[2].map(([name],i)=>`<a class="t" href="#/occ/lakkan/${i}"><img class="lakkan-medallion" alt="" src="lakkan-icon-${t}-${i}.webp"><b>${esc(name)}</b></a>`).join('')}</div>`}
const FUNERAL_RULE=`<svg class="funeral-rule" viewBox="0 0 160 20" aria-hidden="true"><path d="M2 10h61m34 0h61M80 2c-9 9-12 13-17 8s8-8 17 8c9-16 22-13 17-8s-8 1-17-8Zm-24 8 5-4 4 4-4 4zm39 0 4-4 5 4-5 4z"/></svg>`;
const funeralHero=(title,reading=false)=>{const th=document.documentElement.dataset.th;const subtitle=th==='passion'?'أسبوع الآلام':th==='resurrection'?'قيامة السيد المسيح':'رجاء القيامة';return banner(esc(title),reading?'#/occ/funeral':'#/occ','',IM.fn,FUNERAL_RULE+esc(subtitle),{occLanding:true,featureLanding:'funeral'})};
function funeralIndex(o){const t=['light','dark','passion','resurrection'].includes(document.documentElement.dataset.th)?document.documentElement.dataset.th:'light';return funeralHero(o[1])+`<div class="occ-view funeral-view">${VT()}</div><div class="books occ-landing-grid funeral-grid ${VW()}">${o[2].map(([name],i)=>`<a class="t" href="#/occ/funeral/${i}"><img class="funeral-medallion" alt="" src="funeral-icon-${t}.webp"><b>${esc(name)}</b></a>`).join('')}</div>`}
const UNCTION_RULE=`<svg class="unction-rule" viewBox="0 0 160 20" aria-hidden="true"><path d="M2 10h61m34 0h61M80 2c-9 9-12 13-17 8s8-8 17 8c9-16 22-13 17-8s-8 1-17-8Zm-24 8 5-4 4 4-4 4zm39 0 4-4 5 4-5 4z"/></svg>`;
const unctionHero=(title,reading=false)=>{const subtitle='سر مسحة المرضى';return banner(esc(title),reading?'#/occ/unction':'#/occ','',IM.un,UNCTION_RULE+esc(subtitle),{occLanding:true,featureLanding:'unction'})};
function unctionIndex(o){const t=['light','dark','passion','resurrection'].includes(document.documentElement.dataset.th)?document.documentElement.dataset.th:'light';return unctionHero(o[1])+`<div class="occ-view unction-view">${VT()}</div><div class="books occ-landing-grid unction-grid ${VW()}">${o[2].map(([name],i)=>`<a class="t" href="#/occ/unction/${i}"><img class="unction-medallion" alt="" src="unction-icon-${t}.webp"><b>${esc(name)}</b></a>`).join('')}</div>`}
const CONSECRATION_RULE=`<svg class="consecrations-rule" viewBox="0 0 160 20" aria-hidden="true"><path d="M2 10h61m34 0h61M80 2c-9 9-12 13-17 8s8-8 17 8c9-16 22-13 17-8s-8 1-17-8Zm-24 8 5-4 4 4-4 4zm39 0 4-4 5 4-5 4z"/></svg>`;
const consecrationsHero=(title,reading=false)=>{const subtitle='خدمة المسيح';return banner(esc(title),reading?'#/occ/consecrations':'#/occ','',IM.cn,CONSECRATION_RULE+esc(subtitle),{occLanding:true,featureLanding:'consecrations'})};
function consecrationsIndex(o){const t=['light','dark','passion','resurrection'].includes(document.documentElement.dataset.th)?document.documentElement.dataset.th:'light';return consecrationsHero(o[1])+`<div class="occ-view consecrations-view">${VT()}</div><div class="books occ-landing-grid consecrations-grid ${VW()}">${o[2].map(([name],i)=>`<a class="t" href="#/occ/consecrations/${i}"><img class="consecrations-medallion" alt="" src="consecrations-icon-${t}.webp"><b>${esc(name)}</b></a>`).join('')}</div>`}
async function occr(p){nav(0);PARTS=null;DP.innerHTML='';
 if(!p[1]){const v=VW();$.innerHTML=banner('الأعياد والمناسبات','','',IM.oc,'',{occLanding:true})+`<div class="occ-view">${VT()}</div><div class="books occ-landing-grid ${v}">${OCC_ENTRIES.slice(0,6).map(occLandingCard).join('')}</div><div class="books occ-landing-grid occ-landing-extras ${v}">${[...OCC_ENTRIES.slice(6),kpEntry].map(occLandingCard).join('')}</div>`;return}
 if(p[1]==='kiahk-psalmody'){if(window.YBKiahkDays){window.YBKiahkDays.route($,p.slice(2))}else{window.YBKiahkDayPreview.render($)}window.scrollTo(0,0);return}
 const o=OCC.find(x=>x[0]===p[1]);if(!o){location.hash='#/occ';return}
 const one=o[2].length===1;
 if(o[0]==='pascha'&&p[2]===undefined){$.innerHTML=paschaIndex(o[2]);setPaschaParts(o[2]);return}
 if(o[0]==='bap'&&p[2]===undefined){$.innerHTML=bapIndex(o);return}
 if(o[0]==='lakkan'&&p[2]===undefined){$.innerHTML=lakkanIndex(o);return}
 if(o[0]==='funeral'&&p[2]===undefined){$.innerHTML=funeralIndex(o);return}
 if(o[0]==='unction'&&p[2]===undefined){$.innerHTML=unctionIndex(o);return}
 if(o[0]==='consecrations'&&p[2]===undefined){$.innerHTML=consecrationsIndex(o);return}
 if(!one&&p[2]===undefined){$.innerHTML=(OB[o[0]]?banner(o[1],'#/occ','',OB[o[0]][0],OB[o[0]][1]):banner(o[1],'#/occ'))+VT()+`<div class="books ${VW()}">${o[2].map((d,i)=>`<a class="t" href="#/occ/${o[0]}/${i}"><div class="c">${ybOccIcon(o[0])}</div><b>${esc(d[0])}</b></a>`).join('')}</div>`;return}
 const di=one?0:+p[2],dd=o[2][di];if(!dd){location.hash='#/occ/'+o[0];return}
 const back=one?'#/occ':'#/occ/'+o[0],ttl=one?o[1]:dd[0],PI=o[0]==='pascha'?(dd[2]==='الجمعة'?IM.p:IM.h):(o[0]==='bap'?(di===2?IM.bq:IM.bp):OB[o[0]]?OB[o[0]][0]:''),PS=PI?(o[0]==='bap'?'سر العماد':OB[o[0]]?OB[o[0]][1]:dd[2]):'';
 if(!OD[dd[1]])try{OD[dd[1]]=await dvJson(dd[1])}catch(e){}
 if(o[0]==='pascha'){if(nz(location.hash)!=='#/occ/pascha/'+di)return;setPaschaParts(o[2],di)}
 const d=OD[dd[1]];if(!d){$.innerHTML=(o[0]==='pascha'?paschaHero(ttl,back,PASCHA_NAMES[dd[2]]||dd[2]):o[0]==='bap'?bapHero(esc(ttl),true):o[0]==='lakkan'?lakkanHero(ttl,true):o[0]==='funeral'?funeralHero(ttl,true):o[0]==='unction'?unctionHero(ttl,true):o[0]==='consecrations'?consecrationsHero(ttl,true):banner(ttl,back,'',PI,PS))+'<div class="soon">تعذر تحميل النص. جرب تاني.</div>';return}
 if(o[0]!=='pascha') setParts('أجزاء: '+ttl,d.map(x=>({l:x.t?cpt(x.t):'المقدمة'})));
 const body=d.map((s,k)=>`<div id="s${k}">`+(s.t?`<h3>${cpt(s.t)}</h3>`:'')+s.p.map(q=>`<p class="${q[0]==='r'?'rl':q[0]==='cp'?'cp':''}">${esc(q[1])}</p>`).join('')+'</div>').join('');
 const reader=`<div class="ctl yr-font-only"><button onclick="fs(-2)">A-</button><button onclick="fs(2)">A+</button><button onclick="fb()" style="font-weight:900">B</button></div><div class="read">${body}</div>`;
 $.innerHTML=o[0]==='pascha'?`<main class="pas-shell pas-reader">${paschaHero(ttl,back,PASCHA_NAMES[dd[2]]||dd[2])}${reader}</main>`:(o[0]==='bap'?bapHero(esc(ttl),true):o[0]==='lakkan'?lakkanHero(ttl,true):o[0]==='funeral'?funeralHero(ttl,true):o[0]==='unction'?unctionHero(ttl,true):o[0]==='consecrations'?consecrationsHero(ttl,true):banner(ttl,back,'',PI,PS))+reader;window.scrollTo(0,0)}
const _s5=document.createElement('style');_s5.textContent='.dr{padding:0!important;overflow:hidden!important;display:flex;flex-direction:column}.dsc{overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1 1 auto;min-height:0;padding:14px 12px 28px}.dr a.hm{flex:none;position:relative;z-index:5;display:block;background:#fffdf6;margin:0 12px;padding:calc(20px + env(safe-area-inset-top)) 10px 13px;border-bottom:1px solid #e0d4b0}.dr a.hm{display:flex!important;align-items:center;gap:10px}.dr a.hm .pl,.dr a.mn .pl{font-size:22px;color:#0f5c6e}.dr a.mn{color:#0f5c6e}.dr a.kp{display:flex;align-items:center;justify-content:space-between}.dr a.hm{justify-content:flex-start}.dr a.sb{font-size:16px;font-weight:600;padding:11px 22px 11px 10px;color:#2b2418}.gx{height:0;overflow:hidden;opacity:0;transition:height .32s ease,opacity .32s ease}.gx.o{opacity:1}.hmr{flex:none;display:flex;align-items:center;margin:0 12px;padding-top:calc(20px + env(safe-area-inset-top));border-bottom:1px solid #e0d4b0;background:#fffdf6;position:relative;z-index:5}.dr .hmr a.hm{flex:0 1 auto;margin:0;padding:0 10px 13px;border:0;background:none}.pl{background:none;border:0;font:inherit;font-size:24px;font-weight:700;color:#0f5c6e;padding:0 14px 13px;cursor:pointer;line-height:1}.kr{display:flex;align-items:center;border-bottom:1px solid #e0d4b0}.dr .kr a.mn{flex:1;border:0}.kr .pl{padding:10px 16px}.read p.rl{color:#9a7b1c;font-weight:700;margin:14px 0 0}.read .cp,.dr .cp{font-family:CopticYR,\'Noto Sans Coptic\',serif;direction:ltr}';document.head.append(_s5);
function vclose(){document.querySelectorAll('.vk.on').forEach(k=>{k.classList.remove('on');const id=k.dataset.id,t=k.querySelector('.vtt').textContent;k.innerHTML='<div class="vth" onclick="vopen(this.parentNode)" style="background-image:url(https://i.ytimg.com/vi/'+id+'/hqdefault.jpg)"><span>▶</span></div><div class="vtt"></div>';k.querySelector('.vtt').textContent=t})}
function vopen(k){vclose();const id=k.dataset.id,sh=k.dataset.s==='1',t=k.querySelector('.vtt').textContent;k.classList.add('on');k.innerHTML='<div class="vpl"><iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&cc_load_policy=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe></div><div class="vtt"></div><div class="vls"><a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">فتح في يوتيوب ›</a><button onclick="vclose()">إغلاق ✕</button></div>';k.querySelector('.vtt').textContent=t;setTimeout(()=>k.scrollIntoView({behavior:'smooth',block:'center'}),50)}
const _vs=document.createElement('style');_vs.textContent='.vg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px;padding:16px 12px;align-items:start}.vk{background:var(--card);border:1.5px solid var(--line);border-radius:14px;overflow:hidden}.vth{position:relative;aspect-ratio:9/16;background:#000 center/cover no-repeat;display:flex;align-items:center;justify-content:center;cursor:pointer}.vk:not(.sh) .vth{aspect-ratio:16/9}.vth span{width:32px;height:32px;border-radius:50%;background:#000a;color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center;padding-left:2px}.vtt{padding:6px 7px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.vk.on{grid-column:1/-1;border-color:var(--gold,#c9a24a)}.vk.on .vtt{font-size:17px;-webkit-line-clamp:unset;padding:10px 14px 4px}.vpl{position:relative;width:100%;aspect-ratio:16/9;background:#000}.vk.sh.on .vpl{aspect-ratio:9/16;max-width:290px;margin:0 auto}.vpl iframe{position:absolute;inset:0;width:100%;height:100%}.vls{display:flex;justify-content:space-between;align-items:center;padding:4px 14px 12px}.vls a{font-size:14px;color:var(--navy);text-decoration:none;font-weight:700}.vls button{font:inherit;font-size:14px;font-weight:700;border:1.5px solid var(--navy);background:#fffdf6;color:var(--navy);border-radius:14px;padding:4px 12px}';document.head.append(_vs);
function ytp(el,id,sh){el.outerHTML='<div class="vt vp'+(sh?' sh':'')+'"><iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&cc_load_policy=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe></div>'}
const _sm=document.createElement('style');_sm.textContent='.vds{padding:18px;display:flex;flex-direction:column;gap:16px}.vc{background:var(--card);border:1.5px solid var(--line);border-radius:18px;overflow:hidden}.vt{position:relative;aspect-ratio:16/9;background:#000 center/cover no-repeat;display:flex;align-items:center;justify-content:center;cursor:pointer}.vt span{width:58px;height:58px;border-radius:50%;background:#000a;color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;padding-left:4px}.vt.sh{aspect-ratio:9/16;max-width:270px;margin:0 auto}.vt.vp{cursor:default}.vt iframe{position:absolute;inset:0;width:100%;height:100%}.vi{padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}.vi b{font-size:18px;color:var(--ink)}.vi a{font-size:14px;color:var(--navy);text-decoration:none;font-weight:700;white-space:nowrap}.ve{text-align:center;color:var(--soft);padding:40px 20px;line-height:2;font-size:17px}.ve .c{width:56px;height:56px;border-radius:50%;background:var(--navy);border:3px solid var(--gold);display:flex;align-items:center;justify-content:center;margin:0 auto 12px}';document.head.appendChild(_sm);

const PGC={s:1,d:320,e:'cubic-bezier(.25,.9,.3,1)',p:0.2,dim:0.06,sh:0.14};let PGH=location.hash;let _pg0=1;let pgFinish=null;const _rm=matchMedia('(prefers-reduced-motion: reduce)');
function pgDepth(h){h=decodeURIComponent(h.replace(/^#/,''))||'/';return h.split('/').filter(Boolean).length}
function pgSnap(){try{if(_pg0||_rm.matches)return null;const a=document.getElementById('app');if(!a)return null;const w=document.createElement('div');w.className='pgs';w.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;z-index:3;pointer-events:none;background:'+getComputedStyle(document.body).backgroundColor;const c=a.cloneNode(true);c.style.cssText='position:absolute;left:'+a.getBoundingClientRect().left+'px;top:'+(-scrollY)+'px;width:'+a.offsetWidth+'px;margin:0';w.appendChild(c);return w}catch(e){return null}}
function pgAnim(w,d0){if(_pg0){_pg0=0;return}if(!w||_rm.matches)return;const a=document.getElementById('app');if(!a)return;const d1=pgDepth(location.hash),S=PGC.s,k=PGC.d,E=PGC.e,P=PGC.p;const bg=getComputedStyle(document.body).backgroundColor;
 document.body.appendChild(w);const dim=document.createElement('div');dim.style.cssText='position:fixed;inset:0;background:#000;opacity:0;z-index:1;pointer-events:none';document.body.appendChild(dim);
 const animations=[];const A=(el,kf,o)=>{const x=el.animate(kf,Object.assign({duration:k,easing:E,fill:'both'},o||{}));x.id='pg';animations.push(x);return x};
 const hx=document.documentElement,original=a.style.cssText,overflow=hx.style.overflowX;hx.style.overflowX='hidden';
 const end=()=>{if(pgFinish!==end)return;pgFinish=null;animations.forEach(anim=>anim.cancel());w.remove();dim.remove();a.style.cssText=original;hx.style.overflowX=overflow};pgFinish=end;
 const afterAnimation=()=>Promise.allSettled(animations.map(anim=>anim.finished)).then(end);
 if(d1===d0){w.style.zIndex=3;A(w,[{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'});afterAnimation();return}
 const fwd=d1>d0;const sh='0 0 28px rgba(0,0,0,'+PGC.sh+')';
 if(fwd){a.style.cssText+=';position:relative;z-index:2;background:'+bg;dim.style.zIndex=1;a.style.boxShadow=sh;
  A(a,[{transform:'translate3d('+(S*100)+'%,0,0)'},{transform:'translate3d(0,0,0)'}]);
  A(w,[{transform:'translate3d(0,0,0)'},{transform:'translate3d('+(-S*P*100)+'%,0,0)'}]);w.style.zIndex=0;
  A(dim,[{opacity:0},{opacity:PGC.dim}])}
 else{a.style.cssText+=';position:relative;z-index:2;background:'+bg;dim.style.zIndex=2;w.style.zIndex=3;w.style.boxShadow=sh;
  A(a,[{transform:'translate3d('+(-S*P*100)+'%,0,0)'},{transform:'translate3d(0,0,0)'}]);
  A(w,[{transform:'translate3d(0,0,0)'},{transform:'translate3d('+(S*100)+'%,0,0)'}]);
  A(dim,[{opacity:PGC.dim},{opacity:0}])}
 afterAnimation()}
function pgFade(){
 if(_pg0||_rm.matches||typeof $.animate!=='function')return;
 // Only the newly rendered screen fades; there is no outgoing overlay.
 const fade=$.animate([{opacity:.58},{opacity:1}],{duration:180,easing:'ease-out',fill:'both'});
 fade.id='pg-home-fade';
 const end=()=>{if(pgFinish!==end)return;pgFinish=null;fade.cancel()};
 pgFinish=end;fade.finished.then(end,end);
}
const SOCIAL_BRAND={play:'<rect x="3" y="6" width="26" height="20" rx="6" fill="#f70018"/><path d="M13 11l9 5-9 5z" fill="white"/>',fb:'<path d="M19 29V18h4l.7-5H19v-2.4c0-1.5.5-2.6 2.7-2.6h2.6V3.6c-.9-.1-2.3-.3-3.9-.3-4.1 0-6.9 2.5-6.9 7.2V13h-4v5h4v11z" fill="#fff"/>',music:'<path d="M17 5h4a7 7 0 0 0 6 6v4c-2.3 0-4.3-.7-6-2v9a7 7 0 1 1-7-7h1v4h-1a3 3 0 1 0 3 3V5z" fill="#fff" stroke="#36e5db" stroke-width=".8"/>',cam:'<rect x="5" y="5" width="22" height="22" rx="6" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="16" cy="16" r="5.2" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="22.4" cy="9.8" r="1.45" fill="#fff"/>'};
const socialBrand=k=>`<span class="soc-brand soc-brand-${k}"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">${SOCIAL_BRAND[k]}</svg></span>`;
const socialRow=([label,k,url])=>url?`<a href="${url}" target="_blank" rel="noopener"><span class="soc-action" aria-hidden="true">فتح <svg viewBox="0 0 16 16"><path d="m10 3-5 5 5 5"/></svg></span><b dir="ltr">${label}</b>${socialBrand(k)}</a>`:`<div class="n"><span>قريبا</span><b dir="ltr">${label}</b>${socialBrand(k)}</div>`;
const MEDIA_TAGLINE={a:'مقاطع قصيرة .. كلمات عظيمة',b:'قصص ملهمة .. وروحانية عالية'};
const mediaHero=(c)=>banner(c?esc(c.title):'فيديوهات <span class="media-title-tail">ميديا</span>',c?'#/media':'#/','',IM.mm,'',{occLanding:true,featureLanding:'media'});
const mediaRow=c=>`<a href="#/media/${encodeURIComponent(c.id)}"><span class="media-icon" aria-hidden="true">${MEDIA_TAGLINE[c.id]?'':svg(c.icon,30)}</span><span class="media-copy"><b>${esc(c.title)}</b><small>${MEDIA_TAGLINE[c.id]||(c.videos.length?ar(c.videos.length)+' فيديو':'قريبا')}</small></span><span class="media-arrow" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m10 3-5 5 5 5"/></svg></span></a>`;
let previousSection=null;
let undoMazeGame=null,mazeGameScript=null,coloringScripts=null;
let treeGameScript;
function loadGamePart(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('game load failed'));};document.head.append(script);});}
function loadColoringPart(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('coloring load failed'))};document.head.append(script)})}
async function route(renderId){
 if(undoMazeGame){undoMazeGame();undoMazeGame=null;}
 hfix();nav();PARTS=null;cd();
 const h=decodeURIComponent(location.hash.slice(1))||'/';const p=h.split('/').filter(Boolean);
 const reopeningSyn=p[0]==='syn'&&p[1]&&previousSection!==null&&previousSection!=='syn';
 previousSection=p[0]||'';
 if(reopeningSyn){history.replaceState(history.state,'','#/syn');p.length=1}
 if(!p.length){nav(1);PMHome.render($,SEC,svg,async()=>{const {t,ref}=await getVOD();return {t,ref};});return}

 if(p[0]==='settings'&&p[1]==='about'){nav(3);$.innerHTML=banner('من نحن','#/settings','',IM.o)+'<div class="ab"><div class="sg ai"><h3>من نحن؟</h3><p>نحن مجموعة من الشباب القبطي الأرثوذكسي، يجمعنا حب المسيح والانتماء لكنيستنا القبطية الأرثوذكسية، ونسعى بكل محبة أن نكون سبب بركة وخدمة لأبنائها.</p><p>ومن هنا جاءت فكرة هذا التطبيق، ليكون وسيلة لخدمة الكنيسة وأولادها، ونشر الإيمان والتعاليم الأرثوذكسية، وتقديم محتوى روحي هادف يساعد الجميع على النمو في الحياة الروحية والارتباط بكنيستنا.</p><p>هدفنا أن نخدم بمحبة، وننمو معًا في المسيح.</p></div></div>';window.scrollTo(0,0);return}if(p[0]==='settings'){nav(3);YRS.page($);return}
 if(p[0]==='media'){nav(0);let M=[];try{M=await (await fetch('media.json?x='+Date.now())).json()}catch(e){}
  if(renderId!==litRenderId)return;
  if(!Array.isArray(M))M=[];if(!M.some(x=>x.id==='a'))M.unshift({id:'a',title:'آيات وكلمات منفعة',icon:'book',videos:[{id:'mMZAghmJrVI',title:'آية اليوم: إشعياء ٤١: ١٠',s:1}]});
  if(!p[1]){$.innerHTML=mediaHero()+`<div class="media-list" role="navigation" aria-label="فيديوهات ميديا">${M.map(mediaRow).join('')}</div>`;return}
  const c=M.find(x=>x.id===p[1]);if(!c){location.hash='#/media';return}
  $.innerHTML=mediaHero(c)+`<div class="vg">${c.videos.length?c.videos.map(v=>`<div class="vk${v.s?' sh':''}" data-id="${v.id}" data-s="${v.s?1:0}"><div class="vth" onclick="vopen(this.parentNode)" style="background-image:url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)"><span>▶</span></div><div class="vtt">${esc(v.title)}</div></div>`).join(''):'<div class="ve" style="grid-column:1/-1"><div class="c">'+svg('play',30)+'</div>لسه مفيش فيديوهات في المجموعة دي.<br>هتتضاف قريب.</div>'}</div>`;return}

 if(p[0]==='games'&&p[1]==='tree'){
  nav(0);$.innerHTML='<div id="yr-tree-root" class="yr-tree" lang="ar" dir="rtl"><p role="status" class="yt-load">بنجهّز لعبة تزيين الشجرة…</p></div>';window.scrollTo(0,0);
  const treeHost=$.querySelector('#yr-tree-root');
  try{
   if(!treeGameScript)treeGameScript=loadGamePart('tree-game.js?v=312').catch(error=>{treeGameScript=null;throw error;});
   await treeGameScript;
   if(renderId===litRenderId&&treeHost.isConnected)window.yrTreeGame(treeHost);
  }catch(_error){if(treeHost.isConnected)treeHost.innerHTML='<p class="yt-load" role="alert">مش قادر أفتح لعبة تزيين الشجرة دلوقتي.</p><a class="yt-back" href="#/games">ارجع للألعاب وجرّب تاني</a>';}
  return;
 }
 if(p[0]==='games'&&p[1]==='coloring'){
  nav(0);$.innerHTML='<div id="yr-coloring-root" class="yr-game" lang="ar" dir="rtl"><div role="status" class="soon">بنجهّز لعبة التلوين…</div></div>';window.scrollTo(0,0);
  const coloringHost=$.querySelector('#yr-coloring-root');
  try{
   if(!coloringScripts)coloringScripts=Promise.all([loadColoringPart('coloring-game.js?v=302'),loadColoringPart('coloring-drawings.js?v=300')]).catch(error=>{coloringScripts=null;throw error;});
   await coloringScripts;if(renderId===litRenderId&&coloringHost.isConnected)window.yrColoring(coloringHost);
  }catch(_error){if(coloringHost.isConnected)coloringHost.innerHTML='<p class="soon">مش قادر أفتح لعبة التلوين دلوقتي. ارجع للألعاب وجرّب تاني.</p><a class="yr-back" href="#/games">‹ كل الألعاب</a>';}
  return;
 }
 if(p[0]==='games'&&p[1]==='maze'){
  nav(0);$.innerHTML=banner('مسابقات وتسالي','#/games','','banner-games.svg','',{occLanding:true,featureLanding:'games'})+'<div style="padding:0 12px 36px"><a href="#/games" style="display:flex;min-height:44px;align-items:center;width:max-content;margin:8px auto;padding:0 14px;color:inherit">← كل الألعاب</a><div id="yr-maze-root"></div></div>';window.scrollTo(0,0);
  const mazeHost=$.querySelector('#yr-maze-root');
  try{
   if(!window.yrMaze){
    if(!mazeGameScript)mazeGameScript=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='maze-game.js?v=296';script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('maze load failed'));};document.head.append(script);}).catch(error=>{mazeGameScript=null;throw error;});
    await mazeGameScript;
   }
   if(renderId===litRenderId&&mazeHost.isConnected)undoMazeGame=window.yrMaze(mazeHost);
  }catch(_error){if(mazeHost.isConnected)mazeHost.textContent='مش قادر أفتح المتاهة دلوقتي. ارجع للقائمة وجرّب تاني.';}
  return;
 }
 if(p[0]==='games'&&p[1]==='screw'){location.replace('#/games');return;}
 if(p[0]==='games'){nav(0);$.innerHTML=banner('مسابقات وتسالي','#/','','banner-games.svg','',{occLanding:true,featureLanding:'games'})+'<div id="qzh"></div>';window.scrollTo(0,0);try{if(!window.yrGames)await new Promise((r,j)=>{const s=document.createElement('script');s.src='quiz.js?v=307';s.onload=r;s.onerror=j;document.head.appendChild(s)});const h=document.getElementById('qzh');if(h)yrGames(h)}catch(e){const h=document.getElementById('qzh');if(h)h.innerHTML='<div class="ve"><div class="c">'+svg('h_game',30)+'</div>مش قادر أفتح اللعبة دلوقتي<br>جرّب تاني بعد شوية.</div>'}return}
 if(p[0]==='hymns'){nav(0);await window.YBHymns.render($,p);return}
 if(p[0]==='social'){nav(0);const S=[['YouTube','play','https://www.youtube.com/@yanbu.alrajaa'],['Facebook','fb','https://www.facebook.com/profile.php?id=61596842011158'],['TikTok','music','https://www.tiktok.com/@yanbu.alrajaa'],['Instagram','cam','https://www.instagram.com/yanbualrajaa/']];
  $.innerHTML=banner('سوشيال ميديا','#/','',IM.sc,'',{occLanding:true,featureLanding:'social'})+`<div class="soc feature-social" aria-label="تابعنا">${S.map(socialRow).join('')}</div>`;return}
 if(p[0]==='lit'){nav(0);
  if(p.length===1){$.innerHTML=banner('القداسات','','',IM.l,'',{litLanding:true})+`<div class="books lit-entry-cards lit-entry-themed ${VW()}">${LITM.map(l=>l[2]?`<a class="t" href="#/lit/${l[0]}">${litLandingArt(l[0])}<b>${l[1]}</b></a>`:`<div class="t" style="opacity:.55">${litLandingArt(l[0])}<b>${l[1]}</b><i>قيد البحث عن مصدر نظيف</i></div>`).join('')}</div><div class="lit-landing-utils">${VT()}</div>`+LCREDIT;return}
  if(!LITM.find(x=>x[0]===p[1]&&x[2])){location.hash='#/lit';return}
  if(LIT_PAUSED.has(p[1])){const title=LITM.find(x=>x[0]===p[1])[1];$.innerHTML=banner(title,'#/lit',SWB(p[1]),IM.l,'القداسات')+'<div class="soon">محتوى القداس قيد التجهيز.</div>';window.scrollTo(0,0);return}
  if(Object.hasOwn(OFFICE_REPLACEMENTS,p[1])){await officeReplacementReview(p[1],OFFICE_REPLACEMENTS[p[1]],renderId);return}
  if(Object.hasOwn(LIT_READERS,p[1])){await basilReview(p[1],renderId);return}
  const l=LITC[p[1]]||(LITC[p[1]]=await dvJson('lit-'+p[1]+'.json'));
  setParts('أجزاء '+l.title,l.parts.map(x=>({l:esc(x.t)})));
  const hc=l.parts.some(s=>s.r.some(r=>r[2])),ht=l.parts.some(s=>s.r.some(r=>r[3]));
  const cols=ht?['a','t']:['a'];
  const fx=x=>esc(x||'').replace(/\n/g,'<br>').split('§').map((t,j)=>j?`<span class="rb">${t}</span>`:t).join('');
  const cell=(k,r)=>k==='t'&&!r[3]?'<p class="tr ph" aria-hidden="true">—</p>':`<p class="${k==='c'?'cp':k==='t'?'tr':''}">${fx(k==='a'?r[1]:k==='c'?r[2]:r[3])}</p>`;
  const rows=s=>{const o=[];for(let i=0;i<s.r.length;i++){let r=s.r[i];if(r[4]>1&&cols.includes('t')){const g=s.r.slice(i,i+r[4]);r=[r[0],g.map(x=>x[1]).join('\n'),g.map(x=>x[2]).filter(Boolean).join('\n'),r[3]];i+=g.length-1}o.push(r)}return o.map(r=>{const K=cols;return `<div class="lr c${K.length}" style="grid-template-columns:repeat(${K.length},1fr)">${r[0]?`<div class="sp">${esc(r[0])}</div>`:''}${K.map(k=>cell(k,r)).join('')}</div>`}).join('')};
  const body=l.parts.map((s,k)=>s.o?`<div id="s${k}" class="op${s.s?' sc':''}"><h3 class="oh" onclick="to(${k})"><span class="pm">+</span>${esc(s.t)}<small>اختياري</small></h3><div class="ob" hidden>${rows(s)}</div></div>`:`<div id="s${k}"${s.s?' class="sc"':''}><h3>${esc(s.t)}</h3>${rows(s)}</div>`).join('');
  const bt=(k,t,h)=>h?`<button class="${c[k]?'on':''}" onclick="lt('${k}')">${t}</button>`:`<button disabled title="قريبا">${t} · قريبا</button>`;
  $.innerHTML=banner(l.title,'#/lit',SWB(p[1]),IM.l,'القداسات')+`<div class="ctl yr-font-only"><button onclick="fs(-2)">A-</button><button onclick="fs(2)">A+</button><button onclick="fb()" style="font-weight:900">B</button></div>${l.note?`<div class="lnote">${l.note} <a href="#/lit/basil">القداس الباسيلي ›</a></div>`:''}<div class="read">${body}</div>`+LCREDIT;window.scrollTo(0,0);swd();return}
 if(p[0]==='vod'){await vodr();return}
 if(p[0]==='syn'){await synr(p);return}
 if(p[0]==='rd'){await rdr(p);return}
 if(p[0]==='occ'){await occr(p);return}
 if(p[0]==='soon'){nav(0);$.innerHTML=banner(p[1],'#/')+`<div class="soon">قسم ${p[1]} قيد الإعداد.<br>سيضاف قريبا.</div>`;return}

 if(p[0]==='agpeya'){nav(0);
  if(p.length===1){$.innerHTML=banner('الأجبية','','',IM.a,'',{agLanding:true})+`<div class="books ag ag-new-hours ${VW()}">${HRS.slice(0,9).map(agLandingCard).join('')}</div><div class="ag-landing-extras"><a href="#/agpeya/9">${agLandingGlyph('Viel')}<span>صلاة الستار</span></a><a href="#/agpeya/prayers">${svg('book',23)}<span>صلوات</span></a></div><div class="ag-landing-utils">${VT()}</div>`+ACREDIT;return}
  if(p[1]==='prayers'||p[1]==='prayer'){
   const routeHash=location.hash;let prayers;
   try{prayers=await agExtraLoad()}catch(e){if(location.hash===routeHash)$.innerHTML=banner('صلوات','#/agpeya','',IM.a,'الأجبية')+'<div class="soon">تعذّر تحميل الصلوات.</div>';return}
   if(location.hash!==routeHash)return;
   if(p[1]==='prayers'){$.innerHTML=banner('صلوات','#/agpeya','',IM.a,'الأجبية')+agExtraMenu(prayers);window.scrollTo(0,0);return}
   const prayer=prayers.find(x=>x.key===p[2]);if(!prayer){location.replace('#/agpeya/prayers');return}
   const prayerText=text=>{const parts=text.split(/\n\n+/);return prayer.bulletList?`<ul class="ag-prayer-bullets">${parts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:parts.map(x=>`<p>${esc(x)}</p>`).join('');};
   const versions=prayer.continuation?[prayer,prayer.continuation]:null;
   const selector=versions?`<div class="ag-prayer-switch" role="group" aria-label="اختيار الصلاة">${versions.map((part,index)=>`<button type="button" aria-pressed="${index===0}" aria-controls="ag-prayer-text"><b>${esc(part.label||(index===0?'الصلاة الأولى':'الصلاة الثانية'))}</b>${part.opening?`<span>${esc(part.opening)}</span>`:''}</button>`).join('')}</div>`:'';
   const credit=prayer.sourceLabel?`<div class="credit">مصدر النص: ${esc(prayer.sourceLabel)}</div>`:'';
   const diacritics=prayer.key==='protection'?`<button type="button" class="ag-prayer-diacritics" aria-controls="ag-prayer-text">إلغاء التشكيل</button>`:'';
   $.innerHTML=banner(prayer.title,'#/agpeya/prayers','',IM.a,'الأجبية')+`<div class="ctl yr-font-only">${diacritics}<button onclick="fs(-2)">A-</button><button onclick="fs(2)">A+</button><button onclick="fb()" style="font-weight:900">B</button></div>${selector}<div class="read ag-extra-reader" id="ag-prayer-text">${prayerText(prayer.text)}</div>${credit}`;
   if(versions){
    const buttons=[...$.querySelectorAll('.ag-prayer-switch button')], reader=$.querySelector('#ag-prayer-text');
    const toggle=$.querySelector('.ag-prayer-diacritics');
    let selected=0, plain=false;
    const render=()=>{
     const {text}=versions[selected];
     reader.innerHTML=prayerText(plain?text.replace(/[\u064b-\u0652\u0670]/gu,''):text);
    };
    toggle?.addEventListener('click',()=>{
     plain=!plain;
     toggle.textContent=plain?'إظهار التشكيل':'إلغاء التشكيل';
     render();
    });
    buttons.forEach((button,index)=>button.addEventListener('click',()=>{
     if(selected===index)return;
     selected=index;
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
     render();
    }));
   }
   window.scrollTo(0,0);return
  }
  const h=HRS[+p[1]];if(!h){location.hash='#/agpeya';return}
  if(!AG)AG=await dvJson('39-agpeya.json');
  const secs=AG[h[2]];
  setParts('أجزاء صلاة '+h[0],secs.map(s=>({l:agpeyaPartLabel(s)})));
  const body=secs.map((s,k)=>`<div id="s${k}">`+(s.t?`<h3>${esc(s.t)}</h3>`:'')+s.c.split(/\n\n+/).map(q=>`<p>${esc(q).replace(/\n/g,'<br>')}</p>`).join('')+'</div>').join('');
  $.innerHTML=banner('صلاة '+h[0],'#/agpeya','',IM.a,'الأجبية')+`<div class="ctl yr-font-only"><button onclick="fs(-2)">A-</button><button onclick="fs(2)">A+</button><button onclick="fb()" style="font-weight:900">B</button></div><div class="read">${body}</div>`+ACREDIT;window.scrollTo(0,0);swd();return}
 if(p[0]==='bible'){nav(2);const routeHash=location.hash;const I=await index();if(location.hash!==routeHash)return;
  if(p[1]==='search'&&typeof bpShow==='function'){bpShow(p[2],bpLast[p[2]||'verse']);return;}
  const t=p[1]==='NT'?'NT':p[1]==='DC'?'DC':'OT';
  $.innerHTML=banner('الكتاب المقدس','#/','',IM.b,'اقرأ وابحث في',{bibleLanding:true})+bibleLanding(I,t);return}
 if(p[0]==='book'){nav(2);const routeHash=location.hash,I=await index(),i=+p[1],b=I[i];if(location.hash!==routeHash)return;if(!b||p.length>2&&(!Number.isInteger(+p[2])||+p[2]<1||+p[2]>b.c)){location.replace('#/bible');return;}
  if(p.length===2){$.innerHTML=banner(b.n,'#/bible/'+b.t,'',IM.bb,'الكتاب المقدس')+`${VT()}<div class="chs bbl-chapters ${VW()}">${Array.from({length:b.c},(_,k)=>`<a href="#/book/${i}/${k+1}">${b.nonum?'الإصحاح':ar(b.nums?b.nums[k]:k+1)}</a>`).join('')}</div>`+(b.t==='DC'?'':CREDIT);return}
  const c=+p[2];setParts('الإصحاحات: '+b.n,Array.from({length:b.c},(_,k)=>({l:b.n+(b.nonum?'':' '+ar(b.nums?b.nums[k]:k+1)),h:'#/book/'+i+'/'+(k+1)})));const cno=b.nums?b.nums[c-1]:c;const btitle=b.nonum?b.n:`${b.n} ${ar(cno)}`;$.innerHTML=banner(btitle,'#/book/'+i,'',IM.bb,'الكتاب المقدس')+'<div class="soon">...</div>';
  await bookText(i);if(location.hash!==routeHash)return;const d=BIBLE.books[i].ch||[];
  const nx=c<b.c?`<a data-bible-chapter="next" href="#/book/${i}/${c+1}"><bdi dir="ltr" aria-hidden="true">→</bdi> التالي</a>`:'',pv=c>1?`<a data-bible-chapter="previous" href="#/book/${i}/${c-1}">السابق <bdi dir="ltr" aria-hidden="true">←</bdi></a>`:'';
  $.innerHTML=banner(btitle,'#/book/'+i,'',IM.bb,'الكتاب المقدس')+`<div class="ctl bible-reader-tools${pv||nx?'':' yr-font-only'}">${nx}<button onclick="fs(-2)">A-</button><button onclick="fs(2)">A+</button><button onclick="fb()" style="font-weight:900">B</button>${pv}</div><div class="read bible-chapter-text">${d[c-1].map((v,k)=>`<p id="v${k+1}"${+p[3]===k+1?' style="background:#e8c56640;border-radius:10px;padding:4px 6px"':''}><sup>${ar(k+1)}</sup>${v}</p>`).join('')}</div><div class="ctl bible-chapter-footer">${nx}${pv}</div>`+(b.t==='DC'?'':CREDIT);window.scrollTo(0,0);if(p[3]){const e=document.getElementById('v'+p[3]);if(e)setTimeout(()=>{if(e.isConnected)bannerJumpTo(e)},50)}return}
 location.hash='#/'}
function fs(d){const v=Math.max(18,Math.min(40,(+localStorage.fs||24)+d));localStorage.fs=v;document.documentElement.style.setProperty('--fs',v+'px')}
document.documentElement.style.setProperty('--fs',(localStorage.fs||24)+'px');
let N=-1,PH=null;
const nz=h=>(h&&h!=='#')?h:'#/';
function par(h){const p=nz(h).replace(/^#/,'').split('/').filter(Boolean);if(!p.length)return null;if(p[0]==='lit'&&p.length>1)return '#/lit';if(p[0]==='agpeya'&&p.length>1)return p[1]==='prayer'?'#/agpeya/prayers':'#/agpeya';if(p[0]==='occ'&&p.length>1)return p.length>2?'#/occ/'+p[1]:'#/occ';if(p[0]==='book'){if(p.length>2)return '#/book/'+p[1];return '#/bible/'+(idx&&idx[+p[1]]?idx[+p[1]].t:(+p[1]<39?'OT':'NT'))}return '#/'}
function hfix(){const st=history.state;let back=false;if(st&&typeof st.n==='number'){back=st.n<N;N=st.n}else{N++;history.replaceState({n:N},'')}
 const cur=nz(location.hash);if(back&&PH&&PH!=='#/'&&!cur.startsWith('#/bible/search')&&!(cur==='#/vod'&&PH.startsWith('#/book/'))&&cur!==par(PH)&&!litGroup(litRouteRite(cur)))history.replaceState({n:N},'',par(PH));PH=nz(location.hash)}
function gb(){const n=history.state&&history.state.n;if(n>0){history.back();return false}return true}
(function(){const h=nz(location.hash);if(h==='#/'||history.state)return;const ch=[];let x=par(h);while(x){ch.unshift(x);x=par(x)}history.replaceState({n:0},'',ch[0]);ch.slice(1).forEach((u,i)=>history.pushState({n:i+1},'',u));history.pushState({n:ch.length},'',h)})();
try{history.scrollRestoration='manual'}catch(e){}
const gTop=()=>{scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;if($)$.scrollTop=0};
let pgNavIntent;
document.querySelector('body > nav.app-nav')?.addEventListener('click',event=>{
 const link=event.target.closest?.('a[data-nav]');
 if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.href===location.href)return;
 pgNavIntent={from:location.href,to:link.href};
});
const route0=route;route=async function(event){
 const fromMainNav=event?.type==='hashchange'&&pgNavIntent?.from===event.oldURL&&pgNavIntent?.to===event.newURL;
 if(event?.type==='hashchange')pgNavIntent=null;
 const from=litRendered,to=litRite(),group=litGroup(to),request=++litRenderId;
 litSave(litCapture());litRendered='';litFallback=null;SEL=null;
 const previous=PGH,preserveCompact=!!group&&litGroup(from)===group&&bannerCondensed;PGH=location.hash;setBannerScroll(false);
 pgFinish?.();
 const outgoing=$.firstElementChild, home=outgoing?.matches('.pm-home'), toHome=nz(location.hash)==='#/';
 const fadeRoute=!!outgoing&&(fromMainNav||!!home!==toHome);
 // Only internal navigation can retain an outgoing sliding snapshot.
 const _w=(fromMainNav||home||toHome||(from&&group))?null:pgSnap(),_d0=pgDepth(previous);
 if(group){
  const saved=litSaved(group);
  litRestore=true;cd();PARTS=null;DP.replaceChildren();
  document.querySelectorAll('.pgs').forEach(el=>el.remove());
  $.replaceChildren();gTop();
  const waiting=document.createElement('div');waiting.className='soon';waiting.setAttribute('role','status');waiting.textContent='جاري تحميل الصلاة…';
  setTimeout(()=>{if(request===litRenderId&&!$.querySelector('.banner')&&!$.querySelector('.basil-sect'))try{$.append(waiting)}catch(e){}},260);
  $.style.visibility='visible';
  // Render below a hidden app until the destination and its reading position are ready.
  const hideNew=new MutationObserver(()=>{if(waiting.isConnected)return;if(request===litRenderId)$.style.visibility='hidden';hideNew.disconnect();});
  hideNew.observe($,{childList:true});
  try{
   await Promise.all([route0(request),group==='liturgy'?litLoadMap():null]);
   if(request!==litRenderId)return;
   await document.fonts.ready;
   if(request!==litRenderId)return;
   const target=litResolve(saved,to);
   if(target&&preserveCompact)setBannerScroll(true);
   if(litPlace(target)&&target.origin)litFallback={rite:to,sid:target.sid,y:scrollY,origin:target.origin};
   setBannerScroll(bannerCondensed&&scrollY>8);
   if($.querySelector('.basil-draft'))litRendered=to;
  }finally{
   hideNew.disconnect();
   if(request===litRenderId){$.style.removeProperty('visibility');khRoute(to);litRestore=false;if(fadeRoute)pgFade();_pg0=0;if(typeof bpPlace==='function')bpPlace();litSave(litCapture());yrSwipeHint();}
  }
  return;
 }
 $.style.removeProperty('visibility');litRestore=false;gTop();
 let waiting;
 try{
  const rendering=route0(request);
  // Synchronous routes already replaced the old screen; data-backed routes may still be waiting.
  if(fadeRoute&&outgoing.isConnected&&nz(location.hash)!=='#/'){
   waiting=document.createElement('div');waiting.className='soon';waiting.setAttribute('role','status');
   waiting.textContent='جاري التحميل…';$.replaceChildren(waiting);
  }
  await rendering;
 }catch(error){
  if(request!==litRenderId)return;
  if(!waiting?.isConnected)throw error;
  waiting.textContent='تعذّر تحميل القسم. ارجع للرئيسية وجرّب تاني.';
 }finally{
  if(request===litRenderId&&nz(PGH)===nz(location.hash)){khRoute(null);yrSwipeHint();gTop();smf();requestAnimationFrame(()=>{if(request===litRenderId){gTop();if(typeof bpPlace==='function')bpPlace()}});swfin();if(fadeRoute&&!_pg0)pgFade();else pgAnim(_w,_d0);}
 }
};
addEventListener('resize',smf);addEventListener('hashchange',route);addEventListener('pageshow',e=>{if(e.persisted&&!litRendered)gTop()});route();
const APPV='v367';
async function chk(){try{let remote=null;try{const t=await (await fetch('version.txt?x='+Date.now(),{cache:'no-store'})).text();const m=t.match(/v\d+/);if(m)remote=m[0]}catch(e){}
 if(!remote){const t=await (await fetch('app.js?x='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const APPV='([^']+)'/);if(m)remote=m[1]}
 if(remote&&remote!==APPV){const k=+sessionStorage.rl||0;if(Date.now()-k<60000)return;sessionStorage.rl=Date.now();try{await fetch('app.js',{cache:'reload'});await fetch('index.html',{cache:'reload'});const r=await navigator.serviceWorker.getRegistration();if(r){const changed=new Promise(res=>navigator.serviceWorker.addEventListener('controllerchange',res,{once:true}));await r.update();if(r.installing||r.waiting)await changed}}catch(e){}location.reload()}}catch(e){}}
addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});addEventListener('pageshow',e=>{if(e.persisted)chk()});chk();
async function yrSwCurrent(){
 try{
  if(!('serviceWorker'in navigator)||!navigator.serviceWorker.controller)return;
  const v=await new Promise(res=>{const mc=new MessageChannel();mc.port1.onmessage=e=>res(e.data);navigator.serviceWorker.controller.postMessage('yr-cache-version',[mc.port2]);setTimeout(()=>res(null),2000)});
  if(v&&v!==APPV)await new Promise(res=>{navigator.serviceWorker.addEventListener('controllerchange',res,{once:true});setTimeout(res,8000)});
 }catch(e){}
}
async function yrPrefetchAll(){
 try{
  if(!('caches'in window))return;
  if(navigator.connection&&navigator.connection.saveData)return;
  if(window.__yrPF)return;
  try{if(localStorage.yrpf===APPV)return}catch(e){}
  await yrSwCurrent();
  let list;
  try{const r=await fetch(await dvUrl('prefetch.json'));if(!r.ok)return;list=await r.json()}catch(e){return}
  if(!Array.isArray(list)||!list.length)return;
  const st=window.__yrPF={done:0,total:list.length,bytes:0,skipped:0,t0:Date.now(),finished:false};
  const waitHidden=()=>new Promise(res=>{const h=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',h);res()};document.addEventListener('visibilitychange',h)});
  for(const u of list){
   if(document.hidden)await waitHidden();
   try{
    const hit=await caches.match(u,{ignoreSearch:true});
    if(hit)st.skipped++;
    else{
     const vm=DV_MAP&&DV_MAP[u]&&DV_MAP[u].v;const ru=vm&&vm!=='1'?u+'?v='+vm:u;
     const r=await fetch(ru,{cache:'default'});
     st.bytes+=Number(r.headers.get('Content-Length')||0);
    }
   }catch(e){}
   st.done++;
   await new Promise(r=>setTimeout(r,st.done%6===0?0:32));
  }
  st.finished=true;
  try{localStorage.yrpf=APPV}catch(e){}
  try{yrWarmLiturgy()}catch(e){}
 }catch(e){}
}
async function yrWarmLiturgy(){
 try{
  if(window.__yrWarm)return;window.__yrWarm=1;
  for(const k of ['basil','gregory','cyril']){
   try{const [url]=LIT_READERS[k];if(!BReview[k])BReview[k]=await dvJson(url)}catch(e){}
  }
  try{litLoadMap()}catch(e){}
  try{litReviewData||=await litRead(LIT_REVIEW_FILE)}catch(e){}
  try{litSeasonLoad()}catch(e){}
 }catch(e){}
}
addEventListener('load',()=>{setTimeout(async()=>{
 /* warm the three liturgies into memory before the background prefetch, so the first tap on
    القداسات renders from memory instead of fetching and parsing the text */
 try{await yrWarmLiturgy()}catch(e){}
 if(document.hidden)addEventListener('visibilitychange',function h(){if(!document.hidden){removeEventListener('visibilitychange',h);yrPrefetchAll()}});
 else yrPrefetchAll();
},300)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(async r=>{
 if(!r.active||!('caches'in window))return;
 try{const v=await new Promise(res=>{const mc=new MessageChannel();mc.port1.onmessage=e=>res(e.data);r.active.postMessage('yr-cache-version',[mc.port2]);setTimeout(()=>res(null),2500)});if(v&&v!==APPV)await r.update()}catch(e){}
}).catch(()=>{});

{const _zf=document.createElement('style');_zf.textContent='html,body{overflow-x:hidden}.grid6{grid-template-columns:repeat(3,minmax(0,1fr))!important;padding-left:calc(14px/var(--z,1))!important;padding-right:calc(14px/var(--z,1))!important;gap:14px calc(8px/var(--z,1))!important}.grid6 .s{min-width:0;overflow-wrap:anywhere}.grid6 .s .c{width:min(80px,100%)!important;height:auto!important;aspect-ratio:1/1;box-sizing:border-box}.grid6 .s .c svg{width:56%!important;height:auto!important}';document.head.append(_zf)}

{const _zg=document.createElement('style');_zg.textContent='.books:not(.list){grid-template-columns:repeat(3,minmax(0,1fr))!important}.books .t{min-width:0;overflow:hidden}.books:not(.list) .t .c{width:min(74px,100%)!important;height:auto!important;aspect-ratio:1/1;box-sizing:border-box}.books:not(.list) .t .c svg{width:35%!important;height:auto!important}.books .t b{min-width:0;overflow-wrap:anywhere}html[data-big] .ag.grid .t i{white-space:normal!important}';document.head.append(_zg);const _bg=()=>{try{document.documentElement.toggleAttribute('data-big',parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))>1.15)}catch(e){}};_bg();setInterval(_bg,700)}

document.addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('.s,.t,nav a,.chs a,.tabs a,.mb,.back');if(!a)return;const r=a.getBoundingClientRect();a.style.setProperty('--x',(e.clientX-r.left)+'px');a.style.setProperty('--y',(e.clientY-r.top)+'px');a.classList.remove('pr');void a.offsetWidth;a.classList.add('pr');setTimeout(()=>a.classList.remove('pr'),400)},{passive:true});

/*WAKE*/let _wl=null,_nvv=null;const _NSV='data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANLbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAnV0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAHtbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAKABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABmG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAVhzdGJsAAAAuHN0c2QAAAAAAAAAAQAAAKhhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGP//AAAALmF2Y0MBQsAK/+EAFmdCwArZHsBEAAADAAQAAAMAUDxImSABAAVoy4PLIAAAABBwYXNwAAAAAQAAAAEAAAAUYnRydAAAAAAAABaoAAAWqAAAABhzdHRzAAAAAAAAAAEAAAAKAAAEAAAAABRzdHNzAAAAAAAAAAEAAAABAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAKAAAAAQAAADxzdHN6AAAAAAAAAAAAAAAKAAACgwAAAAkAAAAKAAAACQAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAABRzdGNvAAAAAAAAAAEAAAN7AAAAYnVkdGEAAABabWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAtaWxzdAAAACWpdG9vAAAAHWRhdGEAAAABAAAAAExhdmY1OC43Ni4xMDAAAAAIZnJlZQAAAt1tZGF0AAACcQYF//9t3EXpvebZSLeWLNgg2SPu73gyNjQgLSBjb3JlIDE2MyByMzA2MCA1ZGI2YWE2IC0gSC4yNjQvTVBFRy00IEFWQyBjb2RlYyAtIENvcHlsZWZ0IDIwMDMtMjAyMSAtIGh0dHA6Ly93d3cudmlkZW9sYW4ub3JnL3gyNjQuaHRtbCAtIG9wdGlvbnM6IGNhYmFjPTAgcmVmPTMgZGVibG9jaz0xOjA6MCBhbmFseXNlPTB4MToweDExMSBtZT1oZXggc3VibWU9NyBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MSA4eDhkY3Q9MCBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tMiB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz0wIHdlaWdodHA9MCBrZXlpbnQ9MjUwIGtleWludF9taW49MTAgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD00MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAKZYiED/JigADD7gAAAAVBmjgf6gAAAAZBmlQH+oAAAAAFQZpgP9QAAAAFQZqAP9QAAAAFQZqgP9QAAAAFQZrAP9QAAAAFQZrgP9QAAAAFQZsAO9QAAAAFQZsgN9Q=';
function _nv(){try{if(_nvv){if(_nvv.paused)_nvv.play().catch(()=>{});return}const v=document.createElement('video');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.muted=true;v.defaultMuted=true;v.loop=true;v.setAttribute('aria-hidden','true');v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';v.src=_NSV;document.body.appendChild(v);_nvv=v;const p=v.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
async function _wake(){if(document.visibilityState!=='visible')return;try{if(navigator.wakeLock){if(_wl)return;const l=await navigator.wakeLock.request('screen');_wl=l;l.addEventListener('release',()=>{if(_wl===l)_wl=null});if(_nvv)_nvv.pause();return}}catch(e){_wl=null}_nv()}
['visibilitychange','pageshow','focus'].forEach(t=>(t==='visibilitychange'?document:window).addEventListener(t,_wake));['pointerdown','click','touchend'].forEach(t=>document.addEventListener(t,_wake,{passive:true}));_wake();
/*ENDWAKE*/
const WF_KEY='f373471e-4154-4f62-b23f-6dd5a09aa6f0';
async function cfSend(){const g=i=>((document.getElementById(i)||{value:''}).value||'').trim(),t=document.getElementById('cft'),e=document.getElementById('cfe'),b=document.querySelector('.cfs');if(!t)return;const nm=g('cfn'),em=g('cfm'),ph=g('cfp'),m=g('cft');e.textContent='';if(!nm){e.textContent='اكتب اسمك';return}if(!m){e.textContent='اكتب رسالتك الأول';return}if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){e.textContent='الإيميل مش مظبوط';return}if(g('cfh'))return;const demo=/[?&]demo/.test(location.search);if(!WF_KEY&&!demo){e.textContent='الإرسال غير متاح دلوقتي';return}b.disabled=true;b.textContent='جاري الإرسال...';try{if(!demo){const d={access_key:WF_KEY,subject:'رسالة جديدة من تطبيق ينبوع الرجاء',from_name:'تطبيق ينبوع الرجاء',name:nm,message:m};if(em)d.email=em;if(ph)d.phone=ph;const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});const j=await r.json();if(!j.success)throw 0}document.getElementById('cfb').innerHTML='<div class="cfok"><b>✝</b>شكرًا على رسالتك. هنرد عليك في أقرب وقت.<button class="cfs" style="margin-top:14px" onclick="cfClose()">إغلاق</button></div>';clearTimeout(window.cfT);window.cfT=setTimeout(()=>{if(document.querySelector('#cfm0 .cfok'))cfClose()},12000)}catch(x){b.disabled=false;b.textContent='إرسال';e.textContent='حصلت مشكلة في الإرسال. جرب تاني بعد شوية.'}}

function cfOpen(){if(document.getElementById('cfm0'))return;const m=document.createElement('div');m.id='cfm0';m.className='cfmod';m.onclick=e=>{if(e.target===m)cfClose()};m.innerHTML='<div class="cfbox"><button class="cfx" onclick="cfClose()" aria-label="إغلاق">✕</button><h3>للتواصل</h3>'+'<div id="cfb"><input type="text" id="cfn" maxlength="80" autocomplete="name" placeholder="الاسم"><input type="email" id="cfm" maxlength="120" dir="ltr" autocomplete="email" placeholder="الإيميل (اختياري)"><input type="tel" id="cfp" maxlength="30" dir="ltr" autocomplete="tel" placeholder="رقم الهاتف (اختياري)"><textarea id="cft" maxlength="2000" rows="5" placeholder="اكتب رسالتك أو تعليقك هنا"></textarea><input type="text" id="cfh" tabindex="-1" autocomplete="off" style="display:none"><div class="cfe" id="cfe"></div><button class="cfs" onclick="cfSend()">إرسال</button></div>'+'</div>';document.body.appendChild(m);document.documentElement.style.overflow='hidden'}
function cfClose(){clearTimeout(window.cfT);const m=document.getElementById('cfm0');if(m)m.remove();document.documentElement.style.overflow=''}

const OSID='d4afa55f-eb6b-4ffc-8b70-f685c132edf9';
function osLoad(){if(window.__osp)return window.__osp;return window.__osp=new Promise(res=>{window.OneSignalDeferred=window.OneSignalDeferred||[];OneSignalDeferred.push(async function(OS){await OS.init({appId:OSID,serviceWorkerPath:'push/onesignal/OneSignalSDKWorker.js',serviceWorkerParam:{scope:'/push/onesignal/'},autoResubscribe:true});res(OS)});const x=document.createElement('script');x.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';x.defer=true;document.head.appendChild(x)})}
function vodTags(OS,h){try{h=+h;if(!(h>=0&&h<24))h=9;const off=-new Date().getTimezoneOffset()/60,u=((Math.ceil(h-off)%24)+24)%24;OS.User.addTags({vh:String(h),vu:String(u)})}catch(x){}}
const VODPICK=true;
function vodOpts(){const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);let o='';for(let h=5;h<=23;h++){const p=h<12?'صباحًا':'مساءً',x=h%12||12;o+='<option value="'+h+'"'+(h===9?' selected':'')+'>'+ar(x)+':٠٠ '+p+'</option>'}return o}
function vodAsk(T){try{
 T=T||{};const card=T.card;if(!card&&document.getElementById('vodpop'))return;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),sa=navigator.standalone||matchMedia('(display-mode: standalone)').matches,can='Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window;
 const waiting=Date.now()-(+localStorage.vodNo||0)<7*864e5;
 if(card){if(localStorage.vodOn==='1'||waiting||(can&&Notification.permission!=='default'))return}else if(!T.force){if(localStorage.vodOn==='1'){setTimeout(()=>osLoad().then(OS=>{if(VODPICK&&localStorage.vodH)vodTags(OS,localStorage.vodH)}),12000);return}
  if(waiting)return;
  if(can&&Notification.permission!=='default')return;if(sessionStorage.vodS)return}
 let hint=!!T.hint;if(!hint&&!can){if(ios&&!sa)hint=true;else return}
 if(!document.getElementById('vodcss')){const s=document.createElement('style');s.id='vodcss';s.textContent='@keyframes vodUp{from{transform:translateY(120%);opacity:0}to{transform:none;opacity:1}}#vodpop{position:fixed;left:0;right:0;bottom:0;z-index:50;padding:0 12px calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;pointer-events:none}:is(#vodpop,#vodcard) .vb{pointer-events:auto;width:100%;max-width:420px;background:var(--card,#fffdf6);border:2px solid var(--gold,#c9a24a);border-radius:22px;padding:16px 16px 12px;text-align:center;color:var(--navy,#1d3f66);box-shadow:0 10px 34px #0006;animation:vodUp .45s ease-out;position:relative}:is(#vodpop,#vodcard) .vi{width:46px;height:46px;margin:-34px auto 6px;border-radius:50%;background:var(--navy,#1d3f66);color:#f6d98a;border:2px solid var(--gold,#c9a24a);display:flex;align-items:center;justify-content:center;font-size:24px}#vodpop h3{margin:0 0 6px;font-size:19px}#vodpop p{margin:0 0 12px;font-size:15.5px;line-height:1.75;color:var(--ink,#4a3410)}:is(#vodpop,#vodcard) .vr{display:flex;gap:8px}:is(#vodpop,#vodcard) button{font:inherit;font-size:16.5px;border-radius:13px;padding:11px 8px;cursor:pointer}:is(#vodpop,#vodcard) #vy{flex:2;background:var(--navy,#1d3f66);color:#fff6dc;border:0;font-weight:700}:is(#vodpop,#vodcard) #vn{flex:1;background:none;border:1.5px solid var(--line,#d9c391);color:var(--soft,#7a6a4a)}:is(#vodpop,#vodcard) .vtm{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;font-size:15.5px;color:var(--ink,#4a3410)}:is(#vodpop,#vodcard) select{font:inherit;font-size:16px;color:var(--navy,#1d3f66);background:#fff;border:1.5px solid var(--gold,#c9a24a);border-radius:10px;padding:6px 8px}:is(#vodpop,#vodcard) .vs{text-align:right;background:#f3ecd6;border-radius:12px;padding:8px 12px;margin:0 0 12px;font-size:14.5px;line-height:1.9;color:var(--ink,#4a3410)}#vodcard{margin:34px auto 0;max-width:420px}#vodcard .vb{animation:none;box-shadow:0 4px 14px #0003}:is(html[data-th=dark],html[data-th=passion]) :is(#vodpop,#vodcard) :is(h3,p){color:var(--ink)}:is(html[data-th=dark],html[data-th=passion]) :is(#vodpop,#vodcard) :is(#vy,.vi){background:#1d3f66}';document.head.appendChild(s)}
 const e=document.createElement('div');e.id=card?'vodcard':'vodpop';
 e.innerHTML='<div class="vb" role="dialog" aria-label="تنبيه آية اليوم"><div class="vi">🔔</div><h3>فعّل التنبيهات لآية كل يوم</h3>'+(hint?'<p>عشان توصلك آية اليوم الساعة ٩ الصبح، لازم التطبيق يكون على الشاشة الرئيسية:</p><div class="vs">١) اضغط زر المشاركة <b>⬆︎</b> في Safari<br>٢) اختار «إضافة إلى الشاشة الرئيسية»<br>٣) افتح التطبيق من الأيقونة وفعّل التنبيهات</div> <div class="vr"><button id="vy">تمام، فهمت</button></div>':'<p>'+(VODPICK?'آية جميلة توصلك كل يوم في الوقت اللي يناسبك. تقدر تغيّره أو تقفلها في أي وقت.':'آية جميلة توصلك كل يوم الساعة ٩ الصبح. تقدر تقفلها في أي وقت.')+'</p>'+(VODPICK?'<div class="vtm"><label for="vh">الساعة</label><select id="vh">'+vodOpts()+'</select></div>':'')+'<div class="vr"><button id="vy">فعّل الآن</button><button id="vn">لاحقًا</button></div>')+'</div>';
 if(card)card.appendChild(e);else{const nav=document.querySelector('body > .app-nav');if(nav){e.style.bottom=Math.max(0,innerHeight-nav.getBoundingClientRect().top)+'px';e.firstElementChild.style.marginBottom='-6px'}document.body.appendChild(e);sessionStorage.vodS=1}
 const close=()=>e.remove(),no=()=>{localStorage.vodNo=Date.now();localStorage.vodN=(+localStorage.vodN||0)+1;close()};
 e.addEventListener('click',async ev=>{const id=ev.target.id;if(id==='vn'||(id==='vy'&&hint)){if(!T.force){no();if(card){card.innerHTML='<div id="vodcard"><div class="vb" role="status"><p>تمام، هنفكرك بعد أسبوع.</p></div></div>'}}else close();return}if(id!=='vy')return;if(!card)close();try{const OS=await osLoad();await OS.Notifications.requestPermission();if(OS.Notifications.permission){await OS.User.PushSubscription.optIn();localStorage.vodOn='1';const h=(e.querySelector('#vh')||{}).value||9;if(VODPICK)localStorage.vodH=h;if(VODPICK)vodTags(OS,h);if(card)e.innerHTML='<div class="vb" role="status"><h3>تم تفعيل تنبيه آية اليوم ✓</h3></div>'}else{no();close()}}catch(x){}});
}catch(x){}}
const YR_ASK_AFTER=180;
const yrAtHome=()=>!location.hash||location.hash==='#/';
function yrMaybeVodAsk(){if(!yrAtHome()||(+localStorage.yrUse||0)<YR_ASK_AFTER||document.querySelector('#yr-swipe-hint[open],#cfm0,.dr.on'))return;try{vodAsk()}catch(e){}}
setInterval(()=>{if(document.hidden)return;try{const used=+localStorage.yrUse||0;if(used<YR_ASK_AFTER)localStorage.yrUse=used+5;yrMaybeVodAsk()}catch(e){}},5000);
addEventListener('hashchange',()=>{if(!yrAtHome())document.getElementById('vodpop')?.remove();else yrMaybeVodAsk()});
function yrSwipeHint(){
 if(typeof HTMLDialogElement==='undefined')return;
 const [routeKey,entry]=location.hash.slice(2).split('/');
 const isOffice=routeKey==='lit'&&Object.hasOwn(OFFICE_READERS,entry);
 const key=isOffice?entry:routeKey==='lit'&&(!entry||Object.hasOwn(LIT_READERS,entry))?'lit':routeKey==='agpeya'&&(!entry||(PARTS&&HRS[+entry]))?'agpeya':'';
 const active=document.getElementById('yr-swipe-hint');
 if(active?.dataset.section===key)return;
 if(active){active.close();active.remove();}
 if(!key)return;
 const seenKey='yrSwipeHintSeen:'+key,offKey='yrSwipeHintOff:'+key;
 try{if(localStorage[offKey]==='1'||sessionStorage[seenKey]==='1')return;}catch(e){}
 const title=isOffice?OFFICE_READERS[entry].title:key==='agpeya'?(entry&&HRS[+entry]?'صلاة '+HRS[+entry][0]:'صلاة باكر'):LIT_READERS[entry]?.[2]||LIT_READERS.basil[2];
 const scope=entry?'قائمة أجزاء الصلاة.':key==='agpeya'?'قائمة الأجزاء بعد ما تفتح صلاة من الأجبية.':'قائمة الأجزاء بعد ما تفتح قداس.';
 const second=key==='agpeya'?'المزامير':isOffice?'المزمور والإنجيل':'القراءات';
 const dialog=document.createElement('dialog');dialog.id='yr-swipe-hint';dialog.dataset.section=key;dialog.setAttribute('aria-labelledby','yr-swipe-title');
 dialog.innerHTML=`<div class="yr-swipe-top"><span>ينبوع الرجاء</span><h2 id="yr-swipe-title" tabindex="-1" autofocus>افتح القوايم بالسحب</h2><p>اسحب من نص الشاشة، مش من الحافة.</p></div><div class="yr-swipe-demo"><div class="yr-swipe-demo-head"><b>شوف الحركة</b><button class="yr-demo-play" type="button">تشغيل المثال</button></div><div class="yr-demo-stage" aria-hidden="true"><div class="yr-demo-page"><b>${esc(title)}</b><i></i><i></i><i></i></div><div class="yr-demo-guide"></div><div class="yr-demo-drawer yr-demo-parts"><b>قائمة الأجزاء</b><span>صلاة الشكر</span><span>${second}</span><span>${key==='agpeya'?'الإنجيل':'الأواشي'}</span></div><div class="yr-demo-drawer yr-demo-main"><b>القائمة الرئيسية</b><span>الصفحة الرئيسية</span><span>الكتاب المقدس</span><span>القداسات</span></div><div class="yr-demo-dot"></div></div></div><ul class="yr-demo-key"><li><i aria-hidden="true">←</i><p><b>من اليمين للشمال:</b> ${scope}</p></li><li><i aria-hidden="true">→</i><p><b>من الشمال لليمين:</b> القائمة الرئيسية.</p></li></ul><form method="dialog" class="yr-swipe-actions"><button value="close">إغلاق</button><button value="never">عدم الإظهار مرة أخرى</button></form>`;
 const stage=dialog.querySelector('.yr-demo-stage'),play=dialog.querySelector('.yr-demo-play');
 const start=()=>{stage.classList.remove('run','pause');void stage.offsetWidth;stage.classList.add('run');play.textContent='إيقاف المثال';};
 play.addEventListener('click',()=>{
  if(!stage.classList.contains('run')){start();return;}
  const paused=stage.classList.toggle('pause');play.textContent=paused?'كمّل المثال':'إيقاف المثال';
 });
 stage.querySelector('.yr-demo-dot').addEventListener('animationend',()=>{stage.classList.remove('run','pause');play.textContent='إعادة المثال';});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>{if(dialog.open)start();});
 dialog.addEventListener('close',()=>{
  if(dialog.returnValue==='never'){try{localStorage[offKey]='1'}catch(e){}}
  dialog.remove();
 },{once:true});
 document.body.append(dialog);try{dialog.showModal();try{sessionStorage[seenKey]='1'}catch(e){}}catch(e){dialog.remove();}
}
window.addEventListener('load',()=>{if(localStorage.vodOn==='1')try{vodAsk()}catch(e){}});
