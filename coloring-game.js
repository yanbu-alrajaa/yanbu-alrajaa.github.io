/* Yanbu coloring game. No analytics, accounts, or network saving. */
(function(){
"use strict";
// Fill-mask corrections for visibly open, otherwise separate shapes in the Nativity art.
// These strokes are never drawn on the visible illustration.
const nativityCloudContours = [
    [[141,181],[144,185],[143,188],[137,190],[126,191],[107,191],[98,190]],
    [[586,160],[589,165],[590,168],[585,170],[551,172],[528,171],[519,170],[515,169]],
    [[634,407],[637,410],[640,413],[641,416],[640,419],[637,420]],
    [[61,433],[63,437],[65,441],[65,445],[62,446],[54,448],[43,448],[37,448]]
];
// Additional targeted repairs: image dimensions and sparse [start pixel, length] wall runs.
// The artwork is not changed. These close selected, visually separate neighboring parts only.
const otherContourRepairs = Object.freeze({
    "هدايا العيد":[656,820,[375810,1,376466,2,377122,3,377778,4,378435,4,379092,3,379749,1,382377,1,383034,1,383691,1,384348,1,385003,1,385005,1,386277,1,386934,1,387590,2,387597,1,388246,3,388252,1,388901,5,388907,2,389550,3,389554,11,390206,15,390862,15,391517,17,392173,18,392828,20,393484,14,394139,11,394795,1,413510,2,414167,5,414824,7,415481,10,416138,10,416795,8,417452,6,418108,5,418765,3,419421,2,435153,1,435163,1,435808,2,435817,2,436463,3,436472,2,437118,4,437126,3,437773,5,437780,4,438428,11,439086,8,439745,6,440405,3,441064,1]],
    "دانيال في جب الأسود":[656,820,[62598,1,63253,3,63908,5,64563,7,65218,9,65873,11,66530,11,67188,10,67848,6,68501,1,68504,5,69157,7,69814,5,70471,3,71128,1,399364,1,400019,1,400673,2,401329,3,401986,3,402643,3,403300,3,403957,2,404614,1]],
    "يسوع الراعي الصالح":[656,820,[168177,1,168832,3,169489,3,170146,3,170803,3,170808,1,171460,6,172117,7,172774,7,173429,8,174084,9,174741,2,174744,6,175396,2,175400,6,176052,2,176056,5,176687,1,176707,3,176712,5,177342,1,177362,4,177368,4,177997,1,178018,3,178024,4,178652,1,178673,4,178680,4,179307,3,179328,5,179336,5,179962,5,179983,5,179992,6,180617,7,180638,6,180647,8,181272,9,181293,6,181303,8,181928,10,181947,8,181958,9,182583,12,182602,8,182614,9,183239,8,183256,10,183269,2,183272,7,183895,6,183910,11,183929,6,184551,5,184562,14,184586,5,185207,4,185214,17,185243,3,185863,4,185868,18,185900,2,186519,22,187176,19,187832,18,188490,13,189151,3]],
    "يونان والحوت":[656,820,[287528,1,288184,2,288841,2,289498,2,290155,2,290812,2,291469,1]],
    "القديسة رفقة":[656,820,[303189,2,303843,5,304497,8,305154,8,305809,8,306464,6,307119,5,307774,3,308429,1]],
    "مارمرقس كاروز الديار المصرية":[656,820,[52863,10,53516,16,54170,8,54182,7,54825,5,54842,5,55480,4,55500,4,56135,4,56157,4,56790,4,56814,4,57445,4,57471,4,58101,3,58128,3,58756,3,58784,4,59412,3,59441,3,60068,2,60098,3,60723,3,60754,3,61379,2,61411,2,61565,8,62035,2,62067,2,62073,5,62217,7,62227,5,62691,2,62723,12,62871,4,62887,2,63338,7,63346,3,63379,14,63526,2,63546,1,63992,13,64035,5,64046,4,64180,3,64202,2,64646,10,64657,4,64691,2,64703,4,64835,3,64860,1,65301,4,65315,3,65360,3,65490,2,65516,2,65956,4,66017,3,66145,2,66173,2,66611,3,66674,2,66800,2,66830,2,67267,2,67330,2,67456,2,67487,2,67923,2,67986,3,68111,2,68143,2,68642,7,68766,2,68800,1,69299,8,69422,2,69456,2,69891,1,69893,1,69954,11,70078,1,70113,1,70611,1,70618,4,70733,2,70769,1,70773,8,71275,4,71389,2,71425,4,71436,3,71861,1,71932,3,72045,1,72081,2,72094,2,72518,1,72589,3,72701,1,72737,1,72751,2,73246,2,73357,1,73408,1,73902,2,74004,10,74064,2,74488,1,74557,3,74657,13,74720,2,75140,1,75212,4,75312,3,75325,1,75376,2,75797,1,75807,5,75856,15,75967,2,76032,9,76458,1,76461,64,76622,2,76688,2,76696,4,77110,1,77116,1,77119,59,77277,2,77354,3,77771,1,77791,12,77816,1,77933,1,78012,2,78419,1,78428,1,78430,1,78588,2,78669,2,79076,1,79080,1,79087,1,79244,1,79326,1,79741,1,79743,1,79899,2,79982,2,80389,1,80393,1,80555,2,80639,1,81043,1,81048,1,81054,1,81056,1,81211,1,81295,1,81702,1,81706,1,81866,2,81951,1,82522,3,82606,1,83179,8,83260,2,83838,14,83896,18,84504,18,84541,23,85169,1,85174,25,111446,10,112100,15,112755,6,112765,7,113410,4,113423,1,113425,5,114064,4,114082,4,114719,4,114739,4,115374,4,115396,4,116029,4,116053,3,116059,1,116685,3,116710,3,117341,3,117366,3,117370,1,117372,1,117996,3,118023,10,118652,3,118678,12,119302,9,119334,13,119956,11,119991,1,120000,4,120610,13,120657,4,121265,6,121275,4,121314,3,121921,4,121971,3,122576,3,122627,4,123231,3,123286,2,123887,3,123943,1,124542,3,124599,1,125198,3,125854,6,126511,22,126563,5,127168,54,127828,46,128503,1,128505,14]],
});
function sections(image, width, height, closeGaps = false, contours = null, extraRuns = null) {
    const raster = document.createElement('canvas');
    raster.width = width;
    raster.height = height;
    const c = raster.getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0, width, height);
    if (contours) {
        c.strokeStyle = '#000'; c.lineWidth = 3; c.lineJoin = 'round'; c.lineCap = 'round';
        for (const [first, ...rest] of contours) {
            c.beginPath(); c.moveTo(...first);
            for (const point of rest) c.lineTo(...point);
            c.stroke();
        }
    }
    const raw = c.getImageData(0, 0, width, height).data;
    const length = width * height;
    const walls = new Uint8Array(length), wide = new Uint8Array(length);
    for (let i = 0; i < length; i++)
        walls[i] = raw[i * 4] < 175 ? 1 : 0;
    if (contours) {
        // These four outlines use pale gray, unlike the main illustration's black ink.
        for (const [left, top, right, bottom] of [[45,145,153,202],[503,125,603,180],[578,384,649,428],[12,421,71,452]]) {
            for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
                const i = y * width + x;
                if (raw[i * 4] < 225) walls[i] = 1;
            }
        }
    }
    if (extraRuns) {
        for (let j = 0; j < extraRuns.length; j += 2) walls.fill(1, extraRuns[j], extraRuns[j] + extraRuns[j + 1]);
    }
    if (closeGaps) {
        // The outside is large: seal small breaks in its outlines before it can be painted.
        // Close the raster mask, not the visible art. Leave the normal interior map unchanged.
        const radius = 6;
        function expand(src, dst) {
            for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
                const i = y * width + x;
                dst[i] = src[i] | (x > 0 ? src[i-1] : 0) | (x < width-1 ? src[i+1] : 0)
                    | (y > 0 ? src[i-width] : 0) | (y < height-1 ? src[i+width] : 0);
            }
        }
        let from = walls.slice(), to = new Uint8Array(length);
        for (let r = 0; r < radius; r++) { expand(from, to); [from, to] = [to, from]; }
        for (let i = 0; i < length; i++) from[i] ^= 1;
        for (let r = 0; r < radius; r++) { expand(from, to); [from, to] = [to, from]; }
        for (let i = 0; i < length; i++) walls[i] |= from[i] ^ 1;
    }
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
    // A tap on ink belongs to neither side. Never jump over a line to a different region.
    return map.labels[y * map.width + x];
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
    const contours=title==='الميلاد في المغارة'&&w===657&&h===820?nativityCloudContours:null;
    const repair=otherContourRepairs[title],extraRuns=repair?.[0]===w&&repair[1]===h?repair[2]:null;
    let color=0,mode='bucket',map=null,outside=null,tap=null,prior=null,painted=boards.get(i)?.painted??false;
    let history=[];
    host.innerHTML=`<section class="yr-play"><div class="yr-topline"><button type="button" class="yr-back">‹ كتاب التلوين</button><span>رسمة ${ar(i+1)} من ${ar(items.length)}</span></div><h1 tabindex="-1" class="yr-draw-title">${title}</h1><div class="yr-editor"><div class="yr-controls"><div class="yr-palette-title"><b>الألوان</b><span></span></div><div class="yr-colors" aria-label="اختار لون">${palette.map(([label,hex],j)=>`<button type="button" aria-label="${label}" title="${label}" data-color="${j}" aria-pressed="${j===0}" class="yr-swatch" style="--yr-swatch:${hex}"><span></span></button>`).join('')}</div><div class="yr-mode" aria-label="طريقة التلوين"><button type="button" data-mode="bucket" aria-pressed="true">${icon('bucket')} لوّن بلمسة</button><button type="button" data-mode="brush" aria-pressed="false">${icon('brush')} فرشة</button></div><p class="yr-hint" aria-live="polite">بنجهّز الرسمة…</p></div><div class="yr-paper" style="aspect-ratio:${w}/${h}"><canvas width="${w}" height="${h}" class="yr-canvas" aria-label="لوحة تلوين: ${title}"></canvas><img src="${art}" alt="" width="${w}" height="${h}" draggable="false"></div><div class="yr-actions"><button type="button" data-undo>${icon('undo')} تراجع</button><button type="button" data-reset>${icon('reset')} ابدأ من جديد</button></div><div class="yr-reset" hidden><b>تمسح الألوان وتبدأ من جديد؟</b><div><button type="button" class="yr-confirm">امسح الألوان</button><button type="button" class="yr-ghost">لأ، كمّل</button></div></div><div class="yr-finish"><button type="button">${finished.has(i)?'خلصت تلوين تاني!':'خلصت التلوين!'}</button><span>سيب اللي إنت عايز تسيبه أبيض. دي رسمتك!</span></div></div></section>`;
    const cv=q('canvas'),layer=cv.getContext('2d',{willReadFrequently:true}),line=q('.yr-paper img'),undo=q('[data-undo]'),reset=q('[data-reset]'),finish=q('.yr-finish button'),resetBox=q('.yr-reset'),editor=q('.yr-play');
    const swatches=[...host.querySelectorAll('[data-color]')];
    const help=message=>q('.yr-hint').textContent=message||(mode==='bucket'?'اختار لون والمس جزء من الرسمة أو الخلفية.':'حرّك الفرشة بصباعك على الرسمة.');
    function controls(){undo.disabled=!history.length;reset.disabled=!painted;finish.disabled=!painted;}
    function select(j){color=j;swatches.forEach((b,k)=>{b.setAttribute('aria-pressed',k===j?'true':'false');b.firstElementChild.textContent=k===j?'✓':'';});q('.yr-palette-title span').textContent=palette[j][0];}
    function ready(){if(map||!line.isConnected||!line.naturalWidth)return;try{map=sections(line,w,h,false,contours,extraRuns);const saved=boards.get(i);if(saved)layer.putImageData(saved.data,0,0);help();}catch{help('الرسمة ما فتحتش. ارجع للرسومات وجرب تاني.');}}
    line.onload=ready;line.onerror=()=>help('الرسمة ما فتحتش. ارجع للرسومات وجرب تاني.');if(line.complete)ready();
    const snap=()=>layer.getImageData(0,0,w,h);
    function record(){history.push({data:snap(),painted});if(history.length>10)history.shift();}
    function commit(value=true){painted=value;boards.set(i,{data:snap(),painted});controls();}
    function xy(e){const r=cv.getBoundingClientRect();return {x:Math.max(0,Math.min(w-1,Math.floor((e.clientX-r.left)*w/r.width))),y:Math.max(0,Math.min(h-1,Math.floor((e.clientY-r.top)*h/r.height)))};}
    const hex=()=>palette[color][1];
    function bucket(x,y){
      let target=map,region=sectionAt(target,x,y);
      if(region&&target.outer[region]){
        outside??=sections(line,w,h,true,contours,extraRuns);
        target=outside;region=sectionAt(target,x,y);
      }
      if(!region){help('المس جوّه المساحة اللي عايز تلوّنها، بعيد عن الخط.');return;}
      record();const frame=snap();fill(target,frame,region,hex());layer.putImageData(frame,0,0);commit();help();
    }
    cv.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!map)return;
      const p=xy(e);
      if(mode==='bucket'){
        tap={...p,id:e.pointerId,clientX:e.clientX,clientY:e.clientY,scrollX:window.scrollX,scrollY:window.scrollY};
      }else{
        try{cv.setPointerCapture(e.pointerId);}catch{}
        record();prior={...p,id:e.pointerId};layer.beginPath();layer.fillStyle=hex();layer.arc(p.x,p.y,7,0,Math.PI*2);layer.fill();
      }
    };
    const moved=(e,p)=>Math.hypot(e.clientX-p.clientX,e.clientY-p.clientY)>9||Math.abs(scrollX-p.scrollX)>3||Math.abs(scrollY-p.scrollY)>3;
    cv.onpointermove=e=>{if(tap?.id===e.pointerId&&moved(e,tap))tap=null;if(prior?.id!==e.pointerId)return;const p=xy(e);layer.lineWidth=14;layer.lineCap='round';layer.strokeStyle=hex();layer.beginPath();layer.moveTo(prior.x,prior.y);layer.lineTo(p.x,p.y);layer.stroke();prior={...p,id:e.pointerId};};
    cv.onpointerup=e=>{
      if(tap?.id===e.pointerId){const p=tap;tap=null;if(mode==='bucket'&&!moved(e,p))bucket(p.x,p.y);}
      if(prior?.id===e.pointerId){prior=null;commit();}
    };
    cv.onpointercancel=cv.onlostpointercapture=e=>{if(tap?.id===e.pointerId)tap=null;if(prior?.id===e.pointerId){prior=null;commit();}};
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
