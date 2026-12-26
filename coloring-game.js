/* Yanbu coloring game. No analytics, accounts, or network saving. */
(function(){
"use strict";
function sections(image, width, height) {
    const raster = document.createElement('canvas');
    raster.width = width;
    raster.height = height;
    const c = raster.getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0, width, height);
    const raw = c.getImageData(0, 0, width, height).data;
    const length = width * height;
    const walls = new Uint8Array(length), wide = new Uint8Array(length);
    for (let i = 0; i < length; i++)
        walls[i] = raw[i * 4] < 175 ? 1 : 0;
    // A one-pixel buffer joins tiny contour gaps and helps keep taps inside the lines.
    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
            const i = y * width + x;
            wide[i] = walls[i] | (x > 0 ? walls[i - 1] : 0) | (x < width - 1 ? walls[i + 1] : 0) | (y > 0 ? walls[i - width] : 0) | (y < height - 1 ? walls[i + width] : 0);
        }
    const labels = new Int32Array(length), pixels = new Int32Array(length);
    const offsets = [0, 0], outer = [0];
    let end = 0, id = 0;
    for (let p = 0; p < length; p++) {
        if (wide[p] || labels[p])
            continue;
        const start = end;
        labels[p] = ++id;
        pixels[end++] = p;
        let border = false;
        for (let head = start; head < end; head++) {
            const i = pixels[head], x = i % width, y = (i / width) | 0;
            if (x === 0 || x === width - 1 || y === 0 || y === height - 1)
                border = true;
            let j = i - 1;
            if (x > 0 && !wide[j] && !labels[j]) {
                labels[j] = id;
                pixels[end++] = j;
            }
            j = i + 1;
            if (x < width - 1 && !wide[j] && !labels[j]) {
                labels[j] = id;
                pixels[end++] = j;
            }
            j = i - width;
            if (y > 0 && !wide[j] && !labels[j]) {
                labels[j] = id;
                pixels[end++] = j;
            }
            j = i + width;
            if (y < height - 1 && !wide[j] && !labels[j]) {
                labels[j] = id;
                pixels[end++] = j;
            }
        }
        outer.push(border ? 1 : 0);
        offsets.push(end);
    }
    return { labels, pixels, offsets: Int32Array.from(offsets), outer: Uint8Array.from(outer), width, height };
}
function sectionAt(map, x, y) {
    const { labels, outer, width, height } = map;
    const direct = labels[y * width + x];
    if (direct)
        return outer[direct] ? 0 : direct;
    let best = 0, bestDist = 25;
    for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
            const nx = x + dx, ny = y + dy, d = dx * dx + dy * dy;
            if (d >= bestDist || nx < 0 || ny < 0 || nx >= width || ny >= height)
                continue;
            const id = labels[ny * width + nx];
            if (id && !outer[id]) {
                best = id;
                bestDist = d;
            }
        }
    return best;
}
function fill(map, snapshot, id, color) {
    const data = snapshot.data;
    const red = parseInt(color.slice(1, 3), 16), green = parseInt(color.slice(3, 5), 16), blue = parseInt(color.slice(5, 7), 16);
    const start = map.offsets[id], end = map.offsets[id + 1];
    for (let k = start; k < end; k++) {
        const pixel = map.pixels[k], at = 4 * pixel;
        data[at] = red;
        data[at + 1] = green;
        data[at + 2] = blue;
        data[at + 3] = 255;
        // Tint the inner edges of the ink so a white halo doesn't remain after filling.
        const x = pixel % map.width;
        for (const neighbor of [x ? pixel - 1 : -1, x < map.width - 1 ? pixel + 1 : -1, pixel - map.width, pixel + map.width]) {
            if (neighbor >= 0 && neighbor < map.labels.length && !map.labels[neighbor] && !data[4 * neighbor + 3]) {
                const n = 4 * neighbor;
                data[n] = red;
                data[n + 1] = green;
                data[n + 2] = blue;
                data[n + 3] = 255;
            }
        }
    }
}
const palette=[['أحمر','#ef5662'],['برتقالي','#fa923f'],['أصفر','#f9cb4c'],['أخضر','#4ab987'],['سماوي','#51c5e9'],['أزرق','#5a81e9'],['بنفسجي','#a47ae6'],['وردي','#ed8abb'],['بني','#aa7452'],['بيج','#f2c49d'],['رمادي','#a8b5c5'],['أبيض','#ffffff']];
const praise=['ألوانك خلّت الرسمة تنوّر!','شوف عملت إيه بألوانك! برافو عليك.','دي لوحتك، وإنت اللي خلّيتها كده حلوة!'];
const shapes={bucket:'M7 3 17 13l-5 5a2 2 0 0 1-3 0l-6-6 8-8m-7 9h12m4 2c-2 2-2 3-2 4a2 2 0 0 0 4 0c0-1-1-2-2-4Z',brush:'M8 16c3-5 7-10 13-13-2 6-6 11-11 15m-5-3a3 3 0 0 0-2 3l-1 3h5a3 3 0 1 0-2-6Z',undo:'M9 5 3 11l6 6m-6-6h11a5 5 0 1 1 0 10',reset:'M20 7v5h-5m5 0a8 8 0 1 0-2 6'};
const icon=(key)=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[key]}"/></svg>`;
const star='<svg viewBox="0 0 80 80" aria-hidden="true" class="yr-icon-star"><path d="m40 10 9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#ffc85e" stroke="#8f5409" stroke-width="2.5" stroke-linejoin="round"/><path d="m40 17-6.5 14-13 2" fill="none" stroke="#fff5d4" stroke-width="3" stroke-linecap="round"/><path d="M33 41h.1m13.9 0h.1m-10 7q3 4 6 0" fill="none" stroke="#6f440e" stroke-width="2.5" stroke-linecap="round"/><path d="M12 10v10m-5-5h10M69 7v12m-6-6h12M68 61v10m-5-5h10" fill="none" stroke="#a96b0c" stroke-width="2.3" stroke-linecap="round"/></svg>';
const ar=n=>n.toLocaleString('ar-EG');
const boards=new Map(), finished=new Set();
window.yrColoring=function(host){
  const items=window.yrColoringDrawings;
  if(!Array.isArray(items)||items.length!==23) throw new Error('Missing coloring drawings');
  const q=s=>host.querySelector(s);
  const top=()=>window.scrollTo(0,0);
  const heading=()=>q('h1')?.focus({preventScroll:true});
  let current = 0;
  function gallery(move=false){
    const chevron = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d === 1 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'}"/></svg>`;
    const pageHTML = i => {
      const [title,w,h,,thumb]=items[i];
      return `<small>صفحة ${ar(i+1)}</small>${finished.has(i)?'<b class="yr-page-star" aria-label="تم التلوين">★</b>':''}<img src="${thumb}" width="${w}" height="${h}" draggable="false" alt=""><h2>${title}</h2>`;
    };
    host.innerHTML=`<div class="yr-book-shell"><div class="yr-topline"><a class="yr-back" href="#/games">‹ كل الألعاب</a><span>${ar(items.length)} رسمة</span></div><div class="yr-hero"><div><small>ينبوع الرجاء · مسابقات وتسالي</small><h1 tabindex="-1">كتاب التلوين</h1><p>قلّب الصفحات واختار رسمة تلوّنها</p></div><img src="coloring-palette-brush.svg" alt="" class="yr-hero-icon"></div><div class="yr-book" aria-label="كتاب الرسومات"><div class="yr-book-cover" aria-hidden="true"></div><div class="yr-book-stack" aria-hidden="true"></div><article class="yr-book-sheet" aria-live="polite" aria-atomic="true"></article><div class="yr-book-spine" aria-hidden="true"></div></div><div class="yr-book-nav"><button type="button" data-page="-1">${chevron(-1)} السابقة</button><span class="yr-book-count" aria-hidden="true"></span><button type="button" data-page="1">التالية ${chevron(1)}</button></div><button type="button" class="yr-book-start">${icon('brush')} لوّن الرسمة</button><div class="yr-book-gauge" aria-hidden="true"><span></span></div><p class="yr-book-guide">اسحب على الورقة أو استخدم الأسهم</p></div>`;
    const book=q('.yr-book'),sheet=q('article'),buttons=[...host.querySelectorAll('[data-page]')],start=q('.yr-book-start');
    const startTitle=start.innerHTML;
    let startPoint=null, turning=false;
    function fillPage(){
      sheet.innerHTML=pageHTML(current);
      buttons[0].disabled=current===0;
      buttons[1].disabled=current===items.length-1;
      q('.yr-book-count').textContent=`${ar(current+1)} من ${ar(items.length)}`;
      q('.yr-book-gauge span').style.width=`${(current+1)/items.length*100}%`;
      start.innerHTML=finished.has(current)?`${icon('brush')} كمّل التلوين`:startTitle;
      for(const offset of [-1,1]) if(items[current+offset]) new Image().src=items[current+offset][4];
    }
    async function turn(step){
      const target=current+step;
      if(turning||!items[target])return;
      if(typeof sheet.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches){current=target;fillPage();return;}
      turning=true;
      const copy=document.createElement('div');copy.className='yr-book-sheet yr-sheet-copy';copy.setAttribute('aria-hidden','true');
      copy.innerHTML=pageHTML(step>0?current:target);
      book.append(copy);
      if(step>0){current=target;fillPage();}
      const flat={transform:'rotateY(0deg)',filter:'brightness(1)',boxShadow:'0 0 0 transparent'};
      const curl={transform:'rotateY(44deg) skewY(-1deg)',filter:'brightness(.96)',boxShadow:'-11px 9px 15px #725b466b'};
      const edge={transform:'rotateY(90deg) skewY(-3deg)',filter:'brightness(.83)',boxShadow:'0 0 0 transparent'};
      const flip=copy.animate(step>0?[flat,curl,edge]:[edge,curl,flat],{duration:590,easing:'cubic-bezier(.26,.58,.35,1)',fill:'both'});
      try{await flip.finished;}catch{}
      if(!book.isConnected)return;
      if(step<0){current=target;fillPage();}
      copy.remove();turning=false;
    }
    buttons.forEach(b=>b.onclick=()=>turn(Number(b.dataset.page)));
    start.onclick=()=>{if(!turning)play(current);};
    book.onpointerdown=e=>{if(e.isPrimary&&e.button===0){startPoint={x:e.clientX,y:e.clientY,id:e.pointerId};try{book.setPointerCapture(e.pointerId);}catch{}}};
    book.onpointercancel=()=>{startPoint=null;};
    book.onpointerup=e=>{if(startPoint?.id!==e.pointerId)return;const dx=e.clientX-startPoint.x,dy=e.clientY-startPoint.y;startPoint=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.28) turn(dx>0?1:-1);};
    q('.yr-book-shell').onkeydown=e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?1:-1);}};
    fillPage();
    if(move){top();heading();}
  }
  function play(i){
    current=i;
    const [title,w,h,art]=items[i];
    let color=0,mode='bucket',map=null,prior=null,painted=boards.get(i)?.painted??false;
    let history=[];
    host.innerHTML=`<section class="yr-play"><div class="yr-topline"><button type="button" class="yr-back">‹ كتاب التلوين</button><span>رسمة ${ar(i+1)} من ${ar(items.length)}</span></div><h1 tabindex="-1" class="yr-draw-title">${title}</h1><div class="yr-editor"><div class="yr-controls"><div class="yr-palette-title"><b>الألوان</b><span></span></div><div class="yr-colors" aria-label="اختار لون">${palette.map(([label,hex],j)=>`<button type="button" aria-label="${label}" title="${label}" data-color="${j}" aria-pressed="${j===0}" class="yr-swatch" style="--yr-swatch:${hex}"><span></span></button>`).join('')}</div><div class="yr-mode" aria-label="طريقة التلوين"><button type="button" data-mode="bucket" aria-pressed="true">${icon('bucket')} لوّن بلمسة</button><button type="button" data-mode="brush" aria-pressed="false">${icon('brush')} فرشة</button></div><p class="yr-hint" aria-live="polite">بنجهّز الرسمة…</p></div><div class="yr-paper" style="aspect-ratio:${w}/${h}"><canvas width="${w}" height="${h}" class="yr-canvas" aria-label="لوحة تلوين: ${title}"></canvas><img src="${art}" alt="" width="${w}" height="${h}" draggable="false"></div><div class="yr-actions"><button type="button" data-undo>${icon('undo')} تراجع</button><button type="button" data-reset>${icon('reset')} ابدأ من جديد</button></div><div class="yr-reset" hidden><b>تمسح الألوان وتبدأ من جديد؟</b><div><button type="button" class="yr-confirm">امسح الألوان</button><button type="button" class="yr-ghost">لأ، كمّل</button></div></div><div class="yr-finish"><button type="button">${finished.has(i)?'خلصت تلوين تاني!':'خلصت التلوين!'}</button><span>سيب اللي إنت عايز تسيبه أبيض. دي رسمتك!</span></div></div></section>`;
    const cv=q('canvas'),layer=cv.getContext('2d',{willReadFrequently:true}),line=q('.yr-paper img'),undo=q('[data-undo]'),reset=q('[data-reset]'),finish=q('.yr-finish button'),resetBox=q('.yr-reset'),editor=q('.yr-play');
    const swatches=[...host.querySelectorAll('[data-color]')];
    const help=message=>q('.yr-hint').textContent=message||(mode==='bucket'?'اختار لون واضغط جوّه أي مساحة مقفولة.':'حرّك الفرشة بصباعك على الرسمة.');
    function controls(){undo.disabled=!history.length;reset.disabled=!painted;finish.disabled=!painted;}
    function select(j){color=j;swatches.forEach((b,k)=>{b.setAttribute('aria-pressed',k===j?'true':'false');b.firstElementChild.textContent=k===j?'✓':'';});q('.yr-palette-title span').textContent=palette[j][0];}
    function ready(){if(map||!line.isConnected||!line.naturalWidth)return;try{map=sections(line,w,h);const saved=boards.get(i);if(saved)layer.putImageData(saved.data,0,0);help();}catch{help('الرسمة ما فتحتش. ارجع للرسومات وجرب تاني.');}}
    line.onload=ready;line.onerror=()=>help('الرسمة ما فتحتش. ارجع للرسومات وجرب تاني.');if(line.complete)ready();
    const snap=()=>layer.getImageData(0,0,w,h);
    function record(){history.push({data:snap(),painted});if(history.length>10)history.shift();}
    function commit(value=true){painted=value;boards.set(i,{data:snap(),painted});controls();}
    function xy(e){const r=cv.getBoundingClientRect();return {x:Math.max(0,Math.min(w-1,Math.floor((e.clientX-r.left)*w/r.width))),y:Math.max(0,Math.min(h-1,Math.floor((e.clientY-r.top)*h/r.height)))};}
    const hex=()=>palette[color][1];
    cv.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!map)return;
      const p=xy(e);help();
      if(mode==='bucket'){
        const region=sectionAt(map,p.x,p.y);if(!region){help('جرّب الفرشة للمساحة المفتوحة أو التفاصيل الصغيرة.');return;}
        record();const frame=snap();fill(map,frame,region,hex());layer.putImageData(frame,0,0);commit();
      }else{
        cv.setPointerCapture(e.pointerId);record();prior={...p,id:e.pointerId};layer.beginPath();layer.fillStyle=hex();layer.arc(p.x,p.y,7,0,Math.PI*2);layer.fill();
      }
    };
    cv.onpointermove=e=>{if(prior?.id!==e.pointerId)return;const p=xy(e);layer.lineWidth=14;layer.lineCap='round';layer.strokeStyle=hex();layer.beginPath();layer.moveTo(prior.x,prior.y);layer.lineTo(p.x,p.y);layer.stroke();prior={...p,id:e.pointerId};};
    cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(prior?.id===e.pointerId){prior=null;commit();}};
    undo.onclick=()=>{const last=history.pop();if(!last)return;layer.putImageData(last.data,0,0);painted=last.painted;boards.set(i,last);controls();help();};
    reset.onclick=()=>{resetBox.hidden=false;q('.yr-ghost').focus({preventScroll:true});};
    q('.yr-ghost').onclick=()=>{resetBox.hidden=true;reset.focus({preventScroll:true});};
    q('.yr-confirm').onclick=()=>{record();layer.clearRect(0,0,w,h);commit(false);resetBox.hidden=true;undo.focus({preventScroll:true});help();};
    swatches.forEach((b,j)=>b.onclick=()=>select(j));
    host.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;host.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cv.classList.toggle('yr-canvas-brush',mode==='brush');help();});
    q('.yr-play .yr-back').onclick=()=>gallery(true);
    finish.onclick=()=>{
      if(!painted||q('.yr-win'))return;
      finished.add(i);resetBox.hidden=true;editor.hidden=true;
      const win=document.createElement('section');win.className='yr-win';win.setAttribute('aria-label','احتفال بالرسمة');
      const confetti=Array.from({length:22},(_,k)=>`<i style="--yr-x:${(k*43+7)%100}%;--yr-delay:${(k%7)*65}ms;--yr-turn:${(k%2?1:-1)*(180+k*29)}deg;--yr-bit:${palette[k%10][1]};top:${(k*37)%86+8}%"></i>`).join('');
      win.innerHTML=`<div class="yr-confetti" aria-hidden="true">${confetti}</div>${star}<h1 tabindex="-1">برافو، أحسنت!</h1><p>${praise[i%praise.length]}</p><div class="yr-win-picture" style="aspect-ratio:${w}/${h}"><img src="${cv.toDataURL()}" alt=""><img class="yr-win-ink" src="${art}" alt="رسمة ${title} بعد التلوين"></div><div class="yr-unlock"><span aria-hidden="true">★</span> ${finished.size===items.length?'لوّنت كل الرسومات!':`جمعت ${ar(finished.size)} من ${ar(items.length)} نجوم`}</div><div class="yr-win-actions"><button type="button" class="yr-primary">${i+1<items.length?'الرسمة اللي بعدها':'كتاب التلوين'}</button><button type="button" data-continue>أكمّل في رسمتي</button>${i+1<items.length?'<button type="button" class="yr-back">كتاب التلوين</button>':''}</div>`;
      host.append(win);win.querySelector('.yr-primary').onclick=()=>i+1<items.length?play(i+1):gallery(true);
      win.querySelector('[data-continue]').onclick=()=>{win.remove();editor.hidden=false;finish.textContent='خلصت تلوين تاني!';top();heading();};
      const back=win.querySelector('.yr-back');if(back)back.onclick=()=>gallery(true);
      top();win.querySelector('h1').focus({preventScroll:true});
    };
    select(0);controls();top();heading();
  }
  gallery();
};
})();
