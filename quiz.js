(function(){
  function popper(host){const cv=document.createElement('canvas');const W=host.clientWidth,Hh=host.clientHeight,dp=Math.min(2,window.devicePixelRatio||1);cv.width=W*dp;cv.height=Hh*dp;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:8px';host.appendChild(cv);const x=cv.getContext('2d');x.scale(dp,dp);
   const P=[],cols=['#ff4d6d','#ffd23f','#3bc9db','#69db7c','#b197fc','#ff922b','#ffffff','#f783ac'];let t0=performance.now(),fired=0;
   function pop(sx,dir){for(let i=0;i<46;i++){const an=-Math.PI/2+dir*(0.15+Math.random()*0.75),sp=7+Math.random()*9,rib=i%3==0;P.push({x:sx,y:Hh+4,vx:Math.cos(an)*sp*dir*-1*-1*(dir>0?-1:1)*-1,vy:Math.sin(an)*sp,rib,c:cols[(Math.random()*cols.length)|0],w:5+Math.random()*6,h:3+Math.random()*3,r:Math.random()*6,vr:(Math.random()-.5)*.4,ph:Math.random()*6,tr:[]})}}
   function fire(){pop(8,1);pop(W-8,-1)}
   (function fr(now){const e=now-t0;x.clearRect(0,0,W,Hh);
    while(fired<3&&e>fired*650){fire();fired++}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.22;p.vx*=.975;p.vy*=.985;p.r+=p.vr;p.ph+=.2;if(p.vy>3)p.vy=3;p.x+=Math.sin(p.ph)*.6;
     if(p.rib){p.tr.push([p.x,p.y]);if(p.tr.length>14)p.tr.shift();x.strokeStyle=p.c;x.lineWidth=3;x.lineCap='round';x.beginPath();p.tr.forEach((q,k)=>{const o=Math.sin(k*.9+p.ph)*3;k?x.lineTo(q[0]+o,q[1]):x.moveTo(q[0]+o,q[1])});x.stroke()}
     else{x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.abs(Math.cos(p.ph)));x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
     if(p.y>Hh+30||e>7000)P.splice(i,1)}
    if((e<7000&&P.length)||fired<3){if(cv.isConnected)requestAnimationFrame(fr)}else cv.remove()})(t0)}

window.yrCel=function(host,st,top){st=st||window.__cs||['stars','trophy','balloons','poppers'][Math.floor(Math.random()*4)];top=top||42;if(st=='poppers')return popper(host);const W=host.clientWidth,H=host.clientHeight,dp=Math.min(2,devicePixelRatio||1);
 const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:8px;z-index:5';host.appendChild(wrap);
 const cv=document.createElement('canvas');cv.width=W*dp;cv.height=H*dp;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';wrap.appendChild(cv);const x=cv.getContext('2d');x.scale(dp,dp);
 const t0=performance.now(),D=7500,P=[];
 function star(cx,cy,r,rot){x.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath()}
 if(st=='trophy'){const ry=document.createElement('div');ry.style.cssText='position:absolute;left:50%;top:'+top+'%;width:'+Math.max(W,H)*1.6+'px;height:'+Math.max(W,H)*1.6+'px;margin:-'+Math.max(W,H)*.8+'px 0 0 -'+Math.max(W,H)*.8+'px;background:repeating-conic-gradient(from 0deg,rgba(255,222,110,.55) 0 7deg,rgba(255,222,110,0) 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%);animation:yrsp 9s linear infinite;opacity:0;transition:opacity .8s';wrap.appendChild(ry);requestAnimationFrame(()=>ry.style.opacity=1);
  const tr=document.createElement('div');tr.style.cssText='position:absolute;left:50%;top:'+top+'%;width:150px;height:170px;margin:-85px 0 0 -75px;transform:scale(.1);transition:transform .9s cubic-bezier(.2,1.6,.4,1);filter:drop-shadow(0 0 22px #ffd54a)';
  tr.innerHTML='<svg viewBox="0 0 100 114" width="150" height="170"><defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs><path d="M26 8h48v30c0 18-11 30-24 30S26 56 26 38z" fill="url(#tg)"/><path d="M26 16H10c0 20 8 30 20 32M74 16h16c0 20-8 30-20 32" fill="none" stroke="url(#tg)" stroke-width="6" stroke-linecap="round"/><rect x="44" y="66" width="12" height="20" fill="url(#tg)"/><path d="M28 98c0-10 10-14 22-14s22 4 22 14z" fill="url(#tg)"/><rect x="24" y="98" width="52" height="10" rx="3" fill="#8a6508"/><path d="M50 18l4.5 9.5 10 1.2-7.4 6.9 2 10-9.1-5-9.1 5 2-10-7.4-6.9 10-1.2z" fill="#fff6c8"/></svg>';wrap.appendChild(tr);requestAnimationFrame(()=>tr.style.transform='scale('+(top<30?.72:1)+')');
  if(!document.getElementById('yrspk')){const s=document.createElement('style');s.id='yrspk';s.textContent='@keyframes yrsp{to{transform:rotate(360deg)}}';document.head.appendChild(s)}
  for(let i=0;i<40;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:2+Math.random()*4,ph:Math.random()*6,sp:.04+Math.random()*.06})}
 if(st=='stars')for(let i=0;i<70;i++)P.push({x:Math.random()*W,y:-Math.random()*H*1.2,vy:1.6+Math.random()*2.4,r:6+Math.random()*10,rot:Math.random()*3,vr:(Math.random()-.5)*.1,c:['#ffd23f','#ffe27a','#f5b82e','#fff3b0'][i%4],ph:Math.random()*6});
 if(st=='balloons')for(let i=0;i<16;i++)P.push({x:20+Math.random()*(W-40),y:H+40+Math.random()*H*.9,vy:-(1.4+Math.random()*1.6),r:20+Math.random()*10,c:['#ff4d6d','#ffd23f','#3bc9db','#69db7c','#b197fc','#ff922b'][i%6],ph:Math.random()*6});
 (function fr(now){const e=now-t0;x.clearRect(0,0,W,H);
  if(st=='stars'){x.shadowColor='#ffd23f';x.shadowBlur=10;P.forEach(p=>{p.y+=p.vy;p.rot+=p.vr;p.ph+=.05;const px=p.x+Math.sin(p.ph)*14;if(p.y>H+20&&e<5500){p.y=-20}x.fillStyle=p.c;star(px,p.y,p.r,p.rot);x.fill()})}
  if(st=='trophy'){P.forEach(p=>{p.ph+=p.sp;const a=Math.max(0,Math.sin(p.ph));x.fillStyle='rgba(255,236,150,'+a+')';star(p.x,p.y,p.r*1.6*a+1,0);x.fill()})}
  if(st=='balloons'){P.forEach(p=>{p.y+=p.vy;p.ph+=.04;const px=p.x+Math.sin(p.ph)*10;x.strokeStyle='rgba(120,120,120,.7)';x.lineWidth=1;x.beginPath();x.moveTo(px,p.y+p.r*1.2);x.quadraticCurveTo(px+6,p.y+p.r*1.2+18,px,p.y+p.r*1.2+36);x.stroke();x.fillStyle=p.c;x.beginPath();x.ellipse(px,p.y,p.r*.8,p.r,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.ellipse(px-p.r*.3,p.y-p.r*.35,p.r*.15,p.r*.28,0,0,7);x.fill();x.fillStyle=p.c;x.beginPath();x.moveTo(px,p.y+p.r);x.lineTo(px-4,p.y+p.r+6);x.lineTo(px+4,p.y+p.r+6);x.fill()})}
  if(e<D)requestAnimationFrame(fr);else wrap.remove()})(t0);
};
})();
(function(){
const QM=[
['من هو أول إنسان خلقه الله؟','آدم','نوح','موسى','إبراهيم'],
['من بنى الفلك؟','نوح','موسى','داود','سليمان'],
['من هو النبي الذي ابتلعه الحوت؟','يونان','إيليا','إرميا','دانيال'],
['من قتل جليات الجبار؟','داود','شمشون','يشوع','جدعون'],
['في أي مدينة وُلد السيد المسيح؟','بيت لحم','الناصرة','أورشليم','كفرناحوم'],
['من الذي أُلقي في جب الأسود؟','دانيال','يوسف','إيليا','أيوب'],
['من هو الابن الذي بيع عبدًا إلى مصر؟','يوسف','بنيامين','يهوذا','رأوبين'],
['من أخذ الوصايا العشر على الجبل؟','موسى','هارون','يشوع','إيليا'],
['كم يومًا صام السيد المسيح في البرية؟','أربعين يومًا','سبعة أيام','ثلاثة أيام','اثني عشر يومًا'],
['من هو أول شهيد في المسيحية؟','استفانوس','بطرس','يعقوب','بولس'],
['من أنكر المسيح ثلاث مرات؟','بطرس','يهوذا','توما','يوحنا'],
['من التلميذ الذي شكّ في قيامة المسيح؟','توما','فيلبس','أندراوس','متى'],
['ما هي أول معجزة صنعها السيد المسيح؟','تحويل الماء إلى خمر','إشباع الجموع','شفاء الأعمى','إقامة لعازر'],
['من دعاه الله ليترك أرضه ويذهب إلى أرض يريه؟','إبراهيم','إسحق','نوح','موسى'],
['ما اسم أم السيد المسيح؟','العذراء مريم','مرثا','أليصابات','حنة'],
['من عمّد السيد المسيح في نهر الأردن؟','يوحنا المعمدان','بطرس','إيليا','زكريا'],
['من بنى الهيكل في أورشليم؟','سليمان','داود','موسى','حزقيا'],
['كم يومًا بقي لعازر في القبر؟','أربعة أيام','ثلاثة أيام','يومًا واحدًا','سبعة أيام'],
['أي تلميذ كان عشّارًا؟','متى','بطرس','يوحنا','فيلبس'],
['من ضرب الصخرة فخرج الماء؟','موسى','هارون','يشوع','إيليا'],
['ما اسم الجبل الذي استلم عليه موسى الوصايا؟','سيناء','الكرمل','صهيون','الزيتون'],
['من رأى سلّمًا يصل الأرض بالسماء؟','يعقوب','إسحق','يوسف','نوح'],
['من اشتُهر بقوته الخارقة وشعره الطويل؟','شمشون','داود','يشوع','جدعون'],
['من هو راعي الغنم الذي صار ملكًا؟','داود','شاول','سليمان','يهوشافاط'],
['من فقد كل شيء وصبر على التجربة؟','أيوب','إرميا','إيليا','حزقيال'],
['ما هو أول سفر في الكتاب المقدس؟','التكوين','الخروج','المزامير','متى'],
['ما معنى اسم «عمانوئيل»؟','الله معنا','الله يسمع','الرب يخلّص','أمير السلام'],
['من أخرج شعب إسرائيل من عبودية مصر؟','موسى','يشوع','داود','صموئيل'],
['ما كان اسم الرسول بولس قبل إيمانه؟','شاول','سيلا','برنابا','تيطس']
];

const QE=[
['من هي أم يسوع؟','العذراء مريم','حواء','سارة','مرثا'],
['في أي مدينة وُلد يسوع؟','بيت لحم','روما','القاهرة','الإسكندرية'],
['كم عدد تلاميذ يسوع؟','اثنا عشر','ثلاثة','خمسة','مئة'],
['من بنى الفلك؟','نوح','داود','بطرس','يونان'],
['من قتل جليات الجبار؟','داود','آدم','يوحنا','بطرس'],
['من ابتلعه الحوت؟','يونان','نوح','داود','متى'],
['من أُلقي في جب الأسود؟','دانيال','يوسف','موسى','بطرس'],
['من أخذ الوصايا العشر على الجبل؟','موسى','داود','بطرس','يونان'],
['ما علامة العهد التي وضعها الله بعد الطوفان؟','قوس قزح','نجمة','قمر','برق'],
['كم يومًا صام السيد المسيح في البرية؟','أربعين يومًا','عشرة أيام','ثلاثة أيام','مئة يوم'],
['من عمّد يسوع في نهر الأردن؟','يوحنا المعمدان','بطرس','داود','آدم'],
['من هو أول إنسان خلقه الله؟','آدم','نوح','موسى','إبراهيم'],
['ماذا صنع يسوع في عرس قانا؟','حوّل الماء إلى خمر','أقام ميتًا','أشبع الجموع','شفى أعمى'],
['بماذا أشبع يسوع الجموع؟','خمسة أرغفة وسمكتين','عشرة أرغفة','رغيف واحد','ثلاث سمكات'],
['ما اسم الجنة التي عاش فيها آدم وحواء؟','جنة عدن','جنة الحيوان','بستان الزيتون','أرض سيناء'],
['من قال: «دعوا الأولاد يأتون إليّ»؟','يسوع','نوح','يونان','موسى']
];
const QH=[
['كم عدد أسفار العهد الجديد؟','٢٧ سفرًا','٢٥ سفرًا','٣٩ سفرًا','٤٦ سفرًا'],
['من كتب سفر أعمال الرسل؟','لوقا','يوحنا','بطرس','بولس'],
['من هو الملك الذي فسّر له دانيال حلم التمثال العظيم؟','نبوخذنصر','داريوس','بيلشاصر','كورش'],
['من صعد إلى السماء في مركبة نارية؟','إيليا','إليشع','إشعياء','حزقيال'],
['من رافق بولس في رحلته التبشيرية الأولى؟','برنابا','سيلا','تيموثاوس','تيطس'],
['من هما ابنا إسحق التوأم؟','عيسو ويعقوب','قايين وهابيل','أفرايم ومنسى','فارص وزارح'],
['من هو الكاهن الذي ربّى صموئيل؟','عالي','هارون','صادوق','زكريا'],
['من قالت لحماتها: «شعبك شعبي وإلهك إلهي»؟','راعوث','أستير','دبورة','حنة'],
['من اختاره التلاميذ ليحلّ محل يهوذا؟','متياس','برنابا','بولس','سيلا'],
['ما اسم والد يوحنا المعمدان؟','زكريا','يواقيم','عالي','يوسف'],
['في أي مدينة اهتدى شاول؟ (على الطريق إليها)','دمشق','أورشليم','أنطاكية','روما'],
['أي رسول كتب أكثر رسائل العهد الجديد؟','بولس','بطرس','يوحنا','يعقوب'],
['ما أول ضربة من ضربات مصر؟','تحوّل الماء إلى دم','الضفادع','البرد','الظلام'],
['على أي جبل واجه إيليا أنبياء البعل؟','الكرمل','سيناء','حرمون','جرزيم'],
['من هو أطول الناس عمرًا في الكتاب المقدس؟','متوشالح','نوح','آدم','أخنوخ']
];
const LV={1:{n:'سهل',a:'للأطفال',q:QE,ll:2},2:{n:'متوسط',a:'للناشئة والشباب',q:QM,ll:1},3:{n:'صعب',a:'للكبار ولمن يحب التحدي',q:QH,ll:1}};


if(!document.getElementById('qzcss2')){const s=document.createElement('style');s.id='qzcss2';s.textContent=`
.qz2{margin:10px auto 90px;max-width:560px;padding:14px 12px 20px;border-radius:22px;text-align:center;color:#fff;background:radial-gradient(ellipse at 50% 20%,#3a2fb0 0%,#14186e 38%,#070a3a 75%,#02031a 100%);box-shadow:0 6px 18px #0008;min-height:470px;position:relative;overflow:hidden}
.qz2 .hx{display:block;width:100%;border:0;font:inherit;color:inherit;cursor:pointer;padding:2.5px;background:linear-gradient(180deg,#fbe9a0,#c9972a 55%,#8a6212);clip-path:polygon(5% 0,95% 0,100% 50%,95% 100%,5% 100%,0 50%)}
.qz2 .hx>span{display:flex;align-items:center;gap:10px;padding:13px 22px;min-height:52px;background:linear-gradient(180deg,#2433b8,#0b1257 60%,#060a3c);clip-path:polygon(5% 0,95% 0,100% 50%,95% 100%,5% 100%,0 50%);font-size:19px;font-weight:700;text-align:start}
.qz2 .hx b{color:#f5a623;font-size:21px;font-weight:800}
.qz2 .qq .hx>span{justify-content:center;text-align:center;font-size:21px;line-height:1.55;padding:20px 26px;min-height:90px}
.qz2 .ag{display:grid;grid-template-columns:1fr 1fr;gap:10px 8px;margin-top:14px}
.qz2 .hx.sel{background:linear-gradient(180deg,#ffd27a,#f5a623)}.qz2 .hx.sel>span{background:linear-gradient(180deg,#f7b733,#e08e0b);color:#1a1200}.qz2 .hx.sel b{color:#1a1200}
.qz2 .hx.ok{background:linear-gradient(180deg,#b9f5c4,#2e9e4a)}.qz2 .hx.ok>span{background:linear-gradient(180deg,#34b95a,#1b7a38);color:#fff}.qz2 .hx.ok b{color:#fff}
.qz2 .hx.no{background:linear-gradient(180deg,#ffb3ac,#c0392b)}.qz2 .hx.no>span{background:linear-gradient(180deg,#d9483a,#98271c);color:#fff}.qz2 .hx.no b{color:#fff}
.qz2 .hx.gone{visibility:hidden}
.qz2 .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding:0 4px}
.qz2 .ll{width:54px;height:36px;border-radius:50%/60%;border:2px solid #e5b73b;background:radial-gradient(#2b3ccc,#0b1257);color:#ffd873;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}
.qz2 .ll.used{opacity:.35;text-decoration:line-through;cursor:default}
.qz2 .lls{display:flex;gap:8px}.qz2 .aud{margin-top:14px;display:flex;justify-content:center;align-items:flex-end;gap:14px;height:96px}.qz2 .aud div{width:54px;text-align:center;font-size:13px;color:#ffd873;font-weight:700}.qz2 .aud div i{display:block;width:100%;background:linear-gradient(180deg,#ffd27a,#f5a623);border-radius:4px 4px 0 0;margin-top:2px}.qz2 .aud div u{display:block;text-decoration:none;color:#fff;font-size:15px;margin-top:3px}.qz2 .mu{position:absolute;left:12px;bottom:12px;width:38px;height:38px;border-radius:50%;border:2px solid #e5b73b;background:radial-gradient(#2b3ccc,#0b1257);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}.qz2 .lad{display:flex;gap:5px;align-items:center}
.qz2 .lad i{width:13px;height:13px;transform:rotate(45deg);border:1.5px solid #e5b73b;background:#0b1257}
.qz2 .lad i.dn{background:#f5a623}.qz2 .lad i.cu{background:#fff;box-shadow:0 0 8px #fff}
.qz2 .tt{font-size:14px;color:#c9d0ff;margin:2px 0 10px}
.qz2 .nx{margin:16px auto 0;width:70%;padding:12px;font:inherit;font-size:19px;font-weight:800;color:#2a1c00;border:2px solid #fbe9a0;border-radius:30px;background:linear-gradient(180deg,#ffd873,#d99a14);cursor:pointer}
.qz2 h2{font-size:28px;margin:30px 0 8px;color:#ffd873}.qz2 p{color:#d9defc;font-size:18px;margin:0 0 22px;line-height:1.7}
.qz2 .sc{font-size:54px;font-weight:800;color:#ffd873;margin:10px 0}
.qz2 .em{width:92px;height:92px;margin:22px auto 6px;transform:rotate(45deg);border:3px solid #e5b73b;background:radial-gradient(#3a4fe0,#0b1257);display:flex;align-items:center;justify-content:center;border-radius:12px}
.qz2 .em span{transform:rotate(-45deg);font-size:40px;color:#ffd873;font-weight:800}`;document.head.appendChild(s)}


const SND=(()=>{let mute=false,ready=0;try{mute=localStorage.getItem('yrqmute')==='1'}catch(e){}
 const SR=22050,E={};
 // render a list of tones [f,start,dur,type,gain,f2] to a WAV blob url
 const wav=(tn)=>{let L=0;tn.forEach(t=>L=Math.max(L,t[1]+t[2]));const n=Math.ceil((L+.1)*SR),d=new Float32Array(n);
  tn.forEach(([f,t,du,ty,g,f2])=>{const s0=Math.floor(t*SR),m=Math.floor(du*SR);let ph=0;for(let i=0;i<m&&s0+i<n;i++){const x=i/m,fr=f2?f+(f2-f)*x:f;ph+=2*Math.PI*fr/SR;let w=ty==='square'?(Math.sin(ph)>0?1:-1):ty==='sawtooth'?((ph/Math.PI)%2-1):ty==='triangle'?(2/Math.PI)*Math.asin(Math.sin(ph)):Math.sin(ph);
   const env=Math.min(1,i/(.015*SR))*Math.pow(1-x,1.5);d[s0+i]+=w*env*Math.min(.5,g*6)}});
  const o=new DataView(new ArrayBuffer(44+n*2));const W=(p,v)=>{for(let i=0;i<v.length;i++)o.setUint8(p+i,v.charCodeAt(i))};
  W(0,'RIFF');o.setUint32(4,36+n*2,true);W(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,1,true);o.setUint32(24,SR,true);o.setUint32(28,SR*2,true);o.setUint16(32,2,true);o.setUint16(34,16,true);W(36,'data');o.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)o.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32000,true);
  return URL.createObjectURL(new Blob([o.buffer],{type:'audio/wav'}))};
 const D={q:[[220,0,.3,'triangle',.06],[262,.22,.4,'triangle',.06]],
  tap:[[600,0,.07,'square',.03]],
  ok:[523,659,784,1047].map((f,k)=>[f,k*.1,.35,'sine',.08]),
  soft:[[392,0,.2,'sine',.06],[330,.18,.3,'sine',.06]],
  no:[[160,0,.5,'sawtooth',.04,80]],
  ll:[[880,0,.18,'sine',.06,1320]],
  end:[523,659,784,1047,1319].map((f,k)=>[f,k*.14,.5,'sine',.07])};
 const init=()=>{if(ready)return;ready=1;try{for(const k in D){const a=new Audio(wav(D[k]));a.preload='auto';a.setAttribute('playsinline','');a.volume=1;E[k]=a}}catch(e){}};
 // must run inside a tap: primes every element so later (non-tap) plays work on iOS
 const unlock=()=>{init();if(unlock.d)return;unlock.d=1;for(const k in E){const a=E[k];try{a.muted=true;const p=a.play();const fin=()=>{if(a._w){a.muted=false;return}a.pause();a.currentTime=0;a.muted=false};p&&p.then?p.then(fin,()=>{a.muted=false;unlock.d=0}):fin()}catch(e){unlock.d=0}}};
 const play=k=>{if(mute)return;init();const a=E[k];if(!a)return;try{a._w=1;a.muted=false;a.currentTime=0;const p=a.play();p&&p.catch&&p.catch(()=>{});setTimeout(()=>{a._w=0},300)}catch(e){}};
 window.yrSND={unlock,play,toggle:()=>{mute=!mute;try{localStorage.setItem('yrqmute',mute?'1':'0')}catch(e){}return mute},get mute(){return mute}};return{unlock,play,get mute(){return mute},toggle:()=>{mute=!mute;try{localStorage.setItem('yrqmute',mute?'1':'0')}catch(e){}return mute}}})();

if(!document.getElementById('qzcss3')){const s=document.createElement('style');s.id='qzcss3';s.textContent=`
.qz2 .pop{position:absolute;inset:0;background:rgba(2,3,26,.9);display:flex;flex-direction:column;justify-content:center;padding:18px 20px;z-index:5}
.qz2 .pop h3{margin:0 0 4px;font-size:25px;color:#ffd873}.qz2 .pop small{display:block;color:#c9d0ff;margin-bottom:14px;font-size:15px}
.qz2 .pop .hx{margin:7px 0}.qz2 .pop .hx>span{justify-content:space-between;padding:12px 24px}
.qz2 .pop .hx em{display:block}.qz2 .pop .hx em small{margin:2px 0 0;font-size:13px;color:#c9d0ff;font-style:normal}
.qz2 .pop .hx b{font-size:23px}
.qz2 .hx.soft{background:linear-gradient(180deg,#ffe2a8,#f0a33a)}.qz2 .hx.soft>span{background:linear-gradient(180deg,#e9a23d,#c87a14);color:#fff}.qz2 .hx.soft b{color:#fff}
.qz2 .vs{margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(255,216,115,.1);border:1px solid rgba(255,216,115,.45);text-align:right;line-height:1.7}.qz2 .vs b{display:block;color:#ffd873;font-size:14px}.qz2 .vs span{display:block;color:#e8ecff;font-size:14px}
.qz2 .fb{margin-top:12px;font-size:19px;font-weight:700;color:#ffd873;min-height:26px}
.qz2 .lv{display:inline-block;margin:0 0 6px;font-size:13px;color:#14186e;background:#ffd873;border-radius:12px;padding:2px 12px;font-weight:800}
.qz2 .nx.sec{background:transparent;color:#ffd873;border:2px solid #e5b73b;margin-top:10px}`;document.head.appendChild(s)}

const VS={"من هو أول إنسان خلقه الله؟": ["التكوين ٢:٧", "وَجَبَلَ ٱلرَّبُّ ٱلْإِلَهُ آدَمَ تُرَابًا مِنَ ٱلْأَرْضِ، وَنَفَخَ فِي أَنْفِهِ نَسَمَةَ حَيَاةٍ. فَصَارَ آدَمُ نَفْسًا حَيَّةً."], "من بنى الفلك؟": ["التكوين ٦:٢٢", "فَفَعَلَ نُوحٌ حَسَبَ كُلِّ مَا أَمَرَهُ بِهِ ٱللهُ. هَكَذَا فَعَلَ."], "من هو النبي الذي ابتلعه الحوت؟": ["يونان ١:١٧", "وَأَمَّا ٱلرَّبُّ فَأَعَدَّ حُوتًا عَظِيمًا لِيَبْتَلِعَ يُونَانَ. فَكَانَ يُونَانُ فِي جَوْفِ ٱلْحُوتِ ثَلَاثَةَ أَيَّامٍ وَثَلَاثَ لَيَالٍ."], "من ابتلعه الحوت؟": ["يونان ١:١٧", "وَأَمَّا ٱلرَّبُّ فَأَعَدَّ حُوتًا عَظِيمًا لِيَبْتَلِعَ يُونَانَ. فَكَانَ يُونَانُ فِي جَوْفِ ٱلْحُوتِ ثَلَاثَةَ أَيَّامٍ وَثَلَاثَ لَيَالٍ."], "من قتل جليات الجبار؟": ["صموئيل الأول ١٧:٥٠", "فَتَمَكَّنَ دَاوُدُ مِنَ ٱلْفِلِسْطِينِيِّ بِٱلْمِقْلَاعِ وَٱلْحَجَرِ، وَضَرَبَ ٱلْفِلِسْطِينِيَّ وَقَتَلَهُ. وَلَمْ يَكُنْ سَيْفٌ بِيَدِ دَاوُدَ."], "في أي مدينة وُلد السيد المسيح؟": ["متى ٢:١", "وَلَمَّا وُلِدَ يَسُوعُ فِي بَيْتِ لَحْمِ ٱلْيَهُودِيَّةِ، فِي أَيَّامِ هِيرُودُسَ ٱلْمَلِكِ، إِذَا مَجُوسٌ مِنَ ٱلْمَشْرِقِ قَدْ جَاءُوا إِلَى أُورُشَلِيمَ"], "في أي مدينة وُلد يسوع؟": ["متى ٢:١", "وَلَمَّا وُلِدَ يَسُوعُ فِي بَيْتِ لَحْمِ ٱلْيَهُودِيَّةِ، فِي أَيَّامِ هِيرُودُسَ ٱلْمَلِكِ، إِذَا مَجُوسٌ مِنَ ٱلْمَشْرِقِ قَدْ جَاءُوا إِلَى أُورُشَلِيمَ"], "من الذي أُلقي في جب الأسود؟": ["دانيال ٦:١٦", "حِينَئِذٍ أَمَرَ ٱلْمَلِكُ فَأَحْضَرُوا دَانِيآلَ وَطَرَحُوهُ فِي جُبِّ ٱلْأُسُودِ. أَجَابَ ٱلْمَلِكُ وَقَالَ لِدَانِيآلَ: «إِنَّ إِلَهَكَ ٱلَّذِي تَعْبُدُهُ دَائِمًا هُوَ يُنَجِّيكَ»."], "من أُلقي في جب الأسود؟": ["دانيال ٦:١٦", "حِينَئِذٍ أَمَرَ ٱلْمَلِكُ فَأَحْضَرُوا دَانِيآلَ وَطَرَحُوهُ فِي جُبِّ ٱلْأُسُودِ. أَجَابَ ٱلْمَلِكُ وَقَالَ لِدَانِيآلَ: «إِنَّ إِلَهَكَ ٱلَّذِي تَعْبُدُهُ دَائِمًا هُوَ يُنَجِّيكَ»."], "من هو الابن الذي بيع عبدًا إلى مصر؟": ["التكوين ٣٧:٢٨", "وَٱجْتَازَ رِجَالٌ مِدْيَانِيُّونَ تُجَّارٌ، فَسَحَبُوا يُوسُفَ وَأَصْعَدُوهُ مِنَ ٱلْبِئْرِ، وَبَاعُوا يُوسُفَ لِلْإِسْمَاعِيلِيِّينَ بِعِشْرِينَ مِنَ ٱلْفِضَّةِ. فَأَتَوْا بِيُوسُفَ إِلَى مِصْرَ."], "من أخذ الوصايا العشر على الجبل؟": ["الخروج ٣٤:٢٨", "وَكَانَ هُنَاكَ عِنْدَ ٱلرَّبِّ أَرْبَعِينَ نَهَارًا وَأَرْبَعِينَ لَيْلَةً، لَمْ يَأْكُلْ خُبْزًا وَلَمْ يَشْرَبْ مَاءً. فَكَتَبَ عَلَى ٱللَّوْحَيْنِ كَلِمَاتِ ٱلْعَهْدِ، ٱلْكَلِمَاتِ ٱلْعَشَرَ."], "كم يومًا صام السيد المسيح في البرية؟": ["متى ٤:٢", "فَبَعْدَ مَا صَامَ أَرْبَعِينَ نَهَارًا وَأَرْبَعِينَ لَيْلَةً، جَاعَ أَخِيرًا."], "من هو أول شهيد في المسيحية؟": ["أعمال الرسل ٧:٥٩", "فَكَانُوا يَرْجُمُونَ ٱسْتِفَانُوسَ وَهُوَ يَدْعُو وَيَقُولُ: «أَيُّهَا ٱلرَّبُّ يَسُوعُ، ٱقْبَلْ رُوحِي»."], "من أنكر المسيح ثلاث مرات؟": ["متى ٢٦:٧٥", "فَتَذَكَّرَ بُطْرُسُ كَلَامَ يَسُوعَ ٱلَّذِي قَالَ لَهُ: «إِنَّكَ قَبْلَ أَنْ يَصِيحَ ٱلدِّيكُ تُنْكِرُنِي ثَلَاثَ مَرَّاتٍ». فَخَرَجَ إِلَى خَارِجٍ وَبَكَى بُكَاءً مُرًّا."], "من التلميذ الذي شكّ في قيامة المسيح؟": ["يوحنا ٢٠:٢٥", "فَقَالَ لَهُ ٱلتَّلَامِيذُ ٱلْآخَرُونَ: «قَدْ رَأَيْنَا ٱلرَّبَّ!». فَقَالَ لَهُمْ: «إِنْ لَمْ أُبْصِرْ فِي يَدَيْهِ أَثَرَ ٱلْمَسَامِيرِ، وَأَضَعْ إِصْبِعِي فِي أَثَرِ ٱلْمَسَامِيرِ، وَأَضَعْ يَدِي فِي جَنْبِهِ، لَا أُومِنْ»."], "ما هي أول معجزة صنعها السيد المسيح؟": ["يوحنا ٢:١١", "هَذِهِ بِدَايَةُ ٱلْآيَاتِ فَعَلَهَا يَسُوعُ فِي قَانَا ٱلْجَلِيلِ، وَأَظْهَرَ مَجْدَهُ، فَآمَنَ بِهِ تَلَامِيذُهُ."], "من دعاه الله ليترك أرضه ويذهب إلى أرض يريه؟": ["التكوين ١٢:١", "وَقَالَ ٱلرَّبُّ لِأَبْرَامَ: «ٱذْهَبْ مِنْ أَرْضِكَ وَمِنْ عَشِيرَتِكَ وَمِنْ بَيْتِ أَبِيكَ إِلَى ٱلْأَرْضِ ٱلَّتِي أُرِيكَ."], "ما اسم أم السيد المسيح؟": ["لوقا ١:٢٧", "إِلَى عَذْرَاءَ مَخْطُوبَةٍ لِرَجُلٍ مِنْ بَيْتِ دَاوُدَ ٱسْمُهُ يُوسُفُ. وَٱسْمُ ٱلْعَذْرَاءِ مَرْيَمُ."], "من هي أم يسوع؟": ["لوقا ١:٢٧", "إِلَى عَذْرَاءَ مَخْطُوبَةٍ لِرَجُلٍ مِنْ بَيْتِ دَاوُدَ ٱسْمُهُ يُوسُفُ. وَٱسْمُ ٱلْعَذْرَاءِ مَرْيَمُ."], "من عمّد السيد المسيح في نهر الأردن؟": ["متى ٣:١٣", "حِينَئِذٍ جَاءَ يَسُوعُ مِنَ ٱلْجَلِيلِ إِلَى ٱلْأُرْدُنِّ إِلَى يُوحَنَّا لِيَعْتَمِدَ مِنْهُ."], "من عمّد يسوع في نهر الأردن؟": ["متى ٣:١٣", "حِينَئِذٍ جَاءَ يَسُوعُ مِنَ ٱلْجَلِيلِ إِلَى ٱلْأُرْدُنِّ إِلَى يُوحَنَّا لِيَعْتَمِدَ مِنْهُ."], "من بنى الهيكل في أورشليم؟": ["الملوك الأول ٦:١٤", "فَبَنَى سُلَيْمَانُ ٱلْبَيْتَ وَأَكْمَلَهُ."], "كم يومًا بقي لعازر في القبر؟": ["يوحنا ١١:٣٩", "قَالَ يَسُوعُ: «ٱرْفَعُوا ٱلْحَجَرَ!». قَالَتْ لَهُ مَرْثَا، أُخْتُ ٱلْمَيْتِ: «يَا سَيِّدُ، قَدْ أَنْتَنَ لِأَنَّ لَهُ أَرْبَعَةَ أَيَّامٍ»."], "أي تلميذ كان عشّارًا؟": ["متى ١٠:٣", "فِيلُبُّسُ، وَبَرْثُولَمَاوُسُ. تُومَا، وَمَتَّى ٱلْعَشَّارُ. يَعْقُوبُ بْنُ حَلْفَى، وَلَبَّاوُسُ ٱلْمُلَقَّبُ تَدَّاوُسَ."], "من ضرب الصخرة فخرج الماء؟": ["العدد ٢٠:١١", "وَرَفَعَ مُوسَى يَدَهُ وَضَرَبَ ٱلصَّخْرَةَ بِعَصَاهُ مَرَّتَيْنِ، فَخَرَجَ مَاءٌ غَزِيرٌ، فَشَرِبَتِ ٱلْجَمَاعَةُ وَمَوَاشِيهَا."], "ما اسم الجبل الذي استلم عليه موسى الوصايا؟": ["الخروج ١٩:٢٠", "وَنَزَلَ ٱلرَّبُّ عَلَى جَبَلِ سِينَاءَ، إِلَى رَأْسِ ٱلْجَبَلِ، وَدَعَا ٱللهُ مُوسَى إِلَى رَأْسِ ٱلْجَبَلِ. فَصَعِدَ مُوسَى."], "من رأى سلّمًا يصل الأرض بالسماء؟": ["التكوين ٢٨:١٢", "وَرَأَى حُلْمًا، وَإِذَا سُلَّمٌ مَنْصُوبَةٌ عَلَى ٱلْأَرْضِ وَرَأْسُهَا يَمَسُّ ٱلسَّمَاءَ، وَهُوَذَا مَلَائِكَةُ ٱللهِ صَاعِدَةٌ وَنَازِلَةٌ عَلَيْهَا."], "من اشتُهر بقوته الخارقة وشعره الطويل؟": ["القضاة ١٦:١٧", "فَكَشَفَ لَهَا كُلَّ قَلْبِهِ، وَقَالَ لَهَا: «لَمْ يَعْلُ مُوسَى رَأْسِي لِأَنِّي نَذِيرُ ٱللهِ مِنْ بَطْنِ أُمِّي، فَإِنْ حُلِقْتُ تُفَارِقُنِي قُوَّتِي وَأَضْعُفُ وَأَصِيرُ كَأَحَدِ ٱلنَّاسِ»."], "من هو راعي الغنم الذي صار ملكًا؟": ["صموئيل الثاني ٧:٨", "وَٱلْآنَ فَهَكَذَا تَقُولُ لِعَبْدِي دَاوُدَ: هَكَذَا قَالَ رَبُّ ٱلْجُنُودِ: أَنَا أَخَذْتُكَ مِنَ ٱلْمَرْبَضِ مِنْ وَرَاءِ ٱلْغَنَمِ لِتَكُونَ رَئِيسًا عَلَى شَعْبِي إِسْرَائِيلَ."], "من فقد كل شيء وصبر على التجربة؟": ["يعقوب ٥:١١", "هَا نَحْنُ نُطَوِّبُ ٱلصَّابِرِينَ. قَدْ سَمِعْتُمْ بِصَبْرِ أَيُّوبَ وَرَأَيْتُمْ عَاقِبَةَ ٱلرَّبِّ. لِأَنَّ ٱلرَّبَّ كَثِيرُ ٱلرَّحْمَةِ وَرَؤُوفٌ."], "ما هو أول سفر في الكتاب المقدس؟": ["التكوين ١:١", "فِي ٱلْبَدْءِ خَلَقَ ٱللهُ ٱلسَّمَاوَاتِ وَٱلْأَرْضَ."], "ما معنى اسم «عمانوئيل»؟": ["متى ١:٢٣", "«هُوَذَا ٱلْعَذْرَاءُ تَحْبَلُ وَتَلِدُ ٱبْنًا، وَيَدْعُونَ ٱسْمَهُ عِمَّانُوئِيلَ» ٱلَّذِي تَفْسِيرُهُ: ٱللهُ مَعَنَا."], "من أخرج شعب إسرائيل من عبودية مصر؟": ["الخروج ٣:١٠", "فَٱلْآنَ هَلُمَّ فَأُرْسِلُكَ إِلَى فِرْعَوْنَ، وَتُخْرِجُ شَعْبِي بَنِي إِسْرَائِيلَ مِنْ مِصْرَ»."], "ما كان اسم الرسول بولس قبل إيمانه؟": ["أعمال الرسل ١٣:٩", "وَأَمَّا شَاوُلُ، ٱلَّذِي هُوَ بُولُسُ أَيْضًا، فَٱمْتَلَأَ مِنَ ٱلرُّوحِ ٱلْقُدُسِ وَشَخَصَ إِلَيْهِ"], "كم عدد تلاميذ يسوع؟": ["متى ١٠:١", "ثُمَّ دَعَا تَلَامِيذَهُ ٱلِٱثْنَيْ عَشَرَ وَأَعْطَاهُمْ سُلْطَانًا عَلَى أَرْوَاحٍ نَجِسَةٍ حَتَّى يُخْرِجُوهَا، وَيَشْفُوا كُلَّ مَرَضٍ وَكُلَّ ضُعْفٍ."], "ما علامة العهد التي وضعها الله بعد الطوفان؟": ["التكوين ٩:١٣", "وَضَعْتُ قَوْسِي فِي ٱلسَّحَابِ فَتَكُونُ عَلَامَةَ مِيثَاقٍ بَيْنِي وَبَيْنَ ٱلْأَرْضِ."], "ماذا صنع يسوع في عرس قانا؟": ["يوحنا ٢:٩", "فَلَمَّا ذَاقَ رَئِيسُ ٱلْمُتَّكَإِ ٱلْمَاءَ ٱلْمُتَحَوِّلَ خَمْرًا، وَلَمْ يَكُنْ يَعْلَمُ مِنْ أَيْنَ هِيَ، لَكِنَّ ٱلْخُدَّامَ ٱلَّذِينَ كَانُوا قَدِ ٱسْتَقَوْا ٱلْمَاءَ عَلِمُوا، دَعَا رَئِيسُ ٱلْمُتَّكَإِ ٱلْعَرِيسَ"], "بماذا أشبع يسوع الجموع؟": ["متى ١٤:١٩", "فَأَمَرَ ٱلْجُمُوعَ أَنْ يَتَّكِئُوا عَلَى ٱلْعُشْبِ. ثُمَّ أَخَذَ ٱلْأَرْغِفَةَ ٱلْخَمْسَةَ وَٱلسَّمَكَتَيْنِ، وَرَفَعَ نَظَرَهُ نَحْوَ ٱلسَّمَاءِ وَبَارَكَ وَكَسَّرَ وَأَعْطَى ٱلْأَرْغِفَةَ لِلتَّلَامِيذِ، وَٱلتَّلَامِيذُ لِلْجُمُوعِ."], "ما اسم الجنة التي عاش فيها آدم وحواء؟": ["التكوين ٢:١٥", "وَأَخَذَ ٱلرَّبُّ ٱلْإِلَهُ آدَمَ وَوَضَعَهُ فِي جَنَّةِ عَدْنٍ لِيَعْمَلَهَا وَيَحْفَظَهَا."], "من قال: «دعوا الأولاد يأتون إليّ»؟": ["مرقس ١٠:١٤", "فَلَمَّا رَأَى يَسُوعُ ذَلِكَ ٱغْتَاظَ وَقَالَ لَهُمْ: «دَعُوا ٱلْأَوْلَادَ يَأْتُونَ إِلَيَّ وَلَا تَمْنَعُوهُمْ، لِأَنَّ لِمِثْلِ هَؤُلَاءِ مَلَكُوتَ ٱللهِ."], "من كتب سفر أعمال الرسل؟": ["أعمال الرسل ١:١", "اَلْكَلَامُ ٱلْأَوَّلُ أَنْشَأْتُهُ يَا ثَاوُفِيلُسُ، عَنْ جَمِيعِ مَا ٱبْتَدَأَ يَسُوعُ يَفْعَلُهُ وَيُعَلِّمُ بِهِ،"], "من هو الملك الذي فسّر له دانيال حلم التمثال العظيم؟": ["دانيال ٢:٣١", "«أَنْتَ أَيُّهَا ٱلْمَلِكُ كُنْتَ تَنْظُرُ وَإِذَا بِتِمْثَالٍ عَظِيمٍ. هَذَا ٱلتِّمْثَالُ ٱلْعَظِيمُ ٱلْبَهِيُّ جِدًّا وَقَفَ قُبَالَتَكَ، وَمَنْظَرُهُ هَائِلٌ."], "من صعد إلى السماء في مركبة نارية؟": ["الملوك الثاني ٢:١١", "وَفِيمَا هُمَا يَسِيرَانِ وَيَتَكَلَّمَانِ إِذَا مَرْكَبَةٌ مِنْ نَارٍ وَخَيْلٌ مِنْ نَارٍ فَفَصَلَتْ بَيْنَهُمَا، فَصَعِدَ إِيلِيَّا فِي ٱلْعَاصِفَةِ إِلَى ٱلسَّمَاءِ."], "من رافق بولس في رحلته التبشيرية الأولى؟": ["أعمال الرسل ١٣:٢", "وَبَيْنَمَا هُمْ يَخْدِمُونَ ٱلرَّبَّ وَيَصُومُونَ، قَالَ ٱلرُّوحُ ٱلْقُدُسُ: «أَفْرِزُوا لِي بَرْنَابَا وَشَاوُلَ لِلْعَمَلِ ٱلَّذِي دَعَوْتُهُمَا إِلَيْهِ»."], "من هما ابنا إسحق التوأم؟": ["التكوين ٢٥:٢٦", "وَبَعْدَ ذَلِكَ خَرَجَ أَخُوهُ وَيَدُهُ قَابِضَةٌ بِعَقِبِ عِيسُو، فَدُعِيَ ٱسْمُهُ «يَعْقُوبَ». وَكَانَ إِسْحَاقُ ٱبْنَ سِتِّينَ سَنَةً لَمَّا وَلَدَتْهُمَا."], "من هو الكاهن الذي ربّى صموئيل؟": ["صموئيل الأول ٢:١١", "وَذَهَبَ أَلْقَانَةُ إِلَى ٱلرَّامَةِ إِلَى بَيْتِهِ، وَكَانَ ٱلصَّبِيُّ يَخْدِمُ ٱلرَّبَّ أَمَامَ عَالِي ٱلْكَاهِنِ."], "من قالت لحماتها: «شعبك شعبي وإلهك إلهي»؟": ["راعوث ١:١٦", "فَقَالَتْ رَاعُوثُ: «لَا تُلِحِّي عَلَيَّ أَنْ أَتْرُكَكِ وَأَرْجِعَ عَنْكِ، لِأَنَّهُ حَيْثُمَا ذَهَبْتِ أَذْهَبُ وَحَيْثُمَا بِتِّ أَبِيتُ. شَعْبُكِ شَعْبِي وَإِلَهُكِ إِلَهِي."], "من اختاره التلاميذ ليحلّ محل يهوذا؟": ["أعمال الرسل ١:٢٦", "ثُمَّ أَلْقَوْا قُرْعَتَهُمْ، فَوَقَعَتِ ٱلْقُرْعَةُ عَلَى مَتِّيَاسَ، فَحُسِبَ مَعَ ٱلْأَحَدَ عَشَرَ رَسُولًا."], "ما اسم والد يوحنا المعمدان؟": ["لوقا ١:١٣", "فَقَالَ لَهُ ٱلْمَلَاكُ: «لَا تَخَفْ يَا زَكَرِيَّا، لِأَنَّ طِلْبَتَكَ قَدْ سُمِعَتْ، وَٱمْرَأَتُكَ أَلِيصَابَاتُ سَتَلِدُ لَكَ ٱبْنًا وَتُسَمِّيهِ يُوحَنَّا."], "في أي مدينة اهتدى شاول؟ (على الطريق إليها)": ["أعمال الرسل ٩:٣", "وَفِي ذَهَابِهِ حَدَثَ أَنَّهُ ٱقْتَرَبَ إِلَى دِمَشْقَ فَبَغْتَةً أَبْرَقَ حَوْلَهُ نُورٌ مِنَ ٱلسَّمَاءِ،"], "أي رسول كتب أكثر رسائل العهد الجديد؟": ["بطرس الثانية ٣:١٥", "وَٱحْسِبُوا أَنَاةَ رَبِّنَا خَلَاصًا، كَمَا كَتَبَ إِلَيْكُمْ أَخُونَا ٱلْحَبِيبُ بُولُسُ أَيْضًا بِحَسَبِ ٱلْحِكْمَةِ ٱلْمُعْطَاةِ لَهُ،"], "ما أول ضربة من ضربات مصر؟": ["الخروج ٧:٢٠", "فَفَعَلَ هَكَذَا مُوسَى وَهَارُونُ كَمَا أَمَرَ ٱلرَّبُّ. رَفَعَ ٱلْعَصَا وَضَرَبَ ٱلْمَاءَ ٱلَّذِي فِي ٱلنَّهْرِ أَمَامَ عَيْنَيْ فِرْعَوْنَ وَأَمَامَ عُيُونِ عَبِيدِهِ، فَتَحَوَّلَ كُلُّ ٱلْمَاءِ ٱلَّذِي فِي ٱلنَّهْرِ دَمًا."], "على أي جبل واجه إيليا أنبياء البعل؟": ["الملوك الأول ١٨:١٩", "فَٱلْآنَ أَرْسِلْ وَٱجْمَعْ إِلَيَّ كُلَّ إِسْرَائِيلَ إِلَى جَبَلِ ٱلْكَرْمَلِ، وَأَنْبِيَاءَ ٱلْبَعْلِ أَرْبَعَ ٱلْمِئَةِ وَٱلْخَمْسِينَ، وَأَنْبِيَاءَ ٱلسَّوَارِي أَرْبَعَ ٱلْمِئَةِ ٱلَّذِينَ يَأْكُلُونَ عَلَى مَائِدَةِ إِيزَابَلَ»."], "من هو أطول الناس عمرًا في الكتاب المقدس؟": ["التكوين ٥:٢٧", "فَكَانَتْ كُلُّ أَيَّامِ مَتُوشَالَحَ تِسْعَ مِئَةٍ وَتِسْعًا وَسِتِّينَ سَنَةً، وَمَاتَ."]};
window.yrQuiz=function(el){
 const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const L=['أ','ب','ج','د'];
 const box=document.createElement('div');box.className='qz2';el.appendChild(box);
 let lv=2,set,i,sc,fifty,aud;
 const hx=(t,l,c)=>'<button class="hx '+(c||'')+'"><span>'+(l?'<b>'+l+'</b>':'')+'<em style="font-style:normal">'+t+'</em></span></button>';
 const ico=m=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffd873" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>'+(m?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>')+'</svg>';
 function mb(){const b=document.createElement('button');b.className='mu';b.setAttribute('aria-label','الصوت');b.innerHTML=ico(SND.mute);b.onclick=()=>{const m=SND.toggle();b.innerHTML=ico(m);if(!m)SND.play('tap')};box.appendChild(b)}
 function pick(){
  const p=document.createElement('div');p.className='pop';
  p.innerHTML='<h3>اختار المستوى</h3><small>اللي يناسبك، وتقدر تغيّره بعدين</small>'+[1,2,3].map(k=>'<button class="hx" data-l="'+k+'"><span><b>'+ar(k)+'</b><em>'+LV[k].n+'<small>'+LV[k].a+'</small></em></span></button>').join('');
  box.appendChild(p);
  p.querySelectorAll('.hx').forEach(b=>b.onclick=()=>{SND.unlock();SND.play('tap');lv=+b.dataset.l;p.remove();begin()})}
 function front(){box.innerHTML='<div class="em"><span>؟</span></div><h2>اسأل الكتاب</h2><p>أسئلة من الكتاب المقدس</p>';mb();pick()}
 function begin(){set=sh(LV[lv].q).slice(0,10);i=0;sc=0;fifty=LV[lv].ll;aud=LV[lv].ll;ask()}
 const lab=(t,n)=>t+(n>1?' ×'+ar(n):'');
 function ask(){const q=set[i],o=sh(q.slice(1)),easy=lv===1;
  let lad='';for(let k=0;k<10;k++)lad+='<i class="'+(k<i?'dn':k==i?'cu':'')+'"></i>';
  box.innerHTML='<div class="top"><div class="lls"><button class="ll'+(fifty?'':' used')+'" id="f">'+lab('٥٠:٥٠',fifty)+'</button><button class="ll'+(aud?'':' used')+'" id="u">'+lab('الجمهور',aud)+'</button></div><div class="lad">'+lad+'</div></div><div class="tt"><span class="lv">'+LV[lv].n+'</span> سؤال '+ar(i+1)+' من ١٠ · النتيجة '+ar(sc)+'</div><div class="qq">'+hx(q[0],'')+'</div><div class="ag">'+o.map((x,k)=>hx(x,L[k])).join('')+'</div><div class="fb"></div>';
  const bs=[...box.querySelectorAll('.ag .hx')];let busy=0;mb();SND.play('q');
  box.querySelector('#f').onclick=()=>{if(!fifty||busy)return;fifty--;SND.play('ll');const f=box.querySelector('#f');f.textContent=lab('٥٠:٥٠',fifty);if(!fifty)f.classList.add('used');
   sh(bs.filter(b=>!b.classList.contains('gone')&&b.querySelector('em').textContent!==q[1])).slice(0,2).forEach(b=>b.classList.add('gone'))};
  box.querySelector('#u').onclick=()=>{if(!aud||busy)return;aud--;SND.play('ll');const u=box.querySelector('#u');u.textContent=lab('الجمهور',aud);if(!aud)u.classList.add('used');
   const old=box.querySelector('.aud');if(old)old.remove();
   const vis=bs.filter(b=>!b.classList.contains('gone'));const ri=vis.findIndex(b=>b.querySelector('em').textContent===q[1]);
   const top=45+Math.floor(Math.random()*36);const rest=100-top;
   const w=vis.map((_,k)=>k===ri?0:1+Math.random());const tw=w.reduce((a,b)=>a+b,0)||1;
   const pc=vis.map((_,k)=>k===ri?top:Math.round(rest*w[k]/tw));
   const sum=pc.reduce((a,b)=>a+b,0);pc[ri]+=100-sum;
   const p=document.createElement('div');p.className='aud';
   vis.forEach((b,k)=>{const l=b.querySelector('b').textContent;p.innerHTML+='<div><u>'+ar(pc[k])+'٪</u><i style="height:'+Math.max(4,pc[k]*0.7)+'px"></i>'+l+'</div>'});
   box.querySelector('.ag').after(p)};
  bs.forEach(b=>b.onclick=()=>{if(busy)return;busy=1;SND.play('tap');b.classList.add('sel');setTimeout(()=>{b.classList.remove('sel');const right=b.querySelector('em').textContent===q[1];if(right)sc++;SND.play(right?'ok':(easy?'soft':'no'));
   bs.forEach(x=>{const t=x.querySelector('em').textContent;if(t===q[1])x.classList.add('ok');else if(x===b)x.classList.add(easy?'soft':'no')});
   if(easy)box.querySelector('.fb').textContent=right?'برافو! إجابة صح':'قربت! الإجابة الصح باللون الأخضر';
   {const v=VS[q[0]];if(v){const d=document.createElement('div');d.className='vs';d.style.cssText='margin-top:12px;padding:10px 12px;border-radius:12px;background:#fff;border:2.5px solid #d4a84b;text-align:right;box-shadow:0 2px 8px rgba(0,0,0,.25)';d.innerHTML='<b style="display:block;color:#8a5a0a;font-size:15px;margin-bottom:4px">الشاهد: '+v[0]+'</b><span style="display:block;color:#1a1a2e;font-size:15px;line-height:1.8">«'+v[1]+'»</span>';box.appendChild(d)}}
   const n=document.createElement('button');n.className='nx';n.textContent=i<9?'التالي':'شوف النتيجة';n.onclick=()=>{i++;i<10?ask():end()};box.appendChild(n)},window.__qd===0?0:900)})}
 function end(){const easy=lv===1;
  const m=easy?(sc>=8?'برافو عليك! إنت شاطر جدًا':sc>=5?'حلو أوي! قربت تبقى بطل، العب تاني':'محاولة جميلة! كل مرة هتتعلم حاجة جديدة، يلا نجرّب تاني'):(sc>=9?'ممتاز! معلوماتك الكتابية قوية':sc>=6?'حلو أوي، كمّل وهتبقى أحسن':'محاولة حلوة، جرّب تاني وهتتحسن');
  box.innerHTML='<div class="em"><span>★</span></div><h2>★ برافو، أحسنت! ★</h2><div class="sc">'+ar(sc)+' / ١٠</div><p>'+m+'</p><button class="nx" id="a0">العب تاني</button><button class="nx sec" id="c0">غيّر المستوى</button>';mb();SND.play(easy||sc>=5?'end':'tap');try{box.style.position='relative';yrCel(box,null,17)}catch(e){}
  box.querySelector('#a0').onclick=begin;box.querySelector('#c0').onclick=front}
 SND.__ready=1;front()}
})();
;(function(){
const IM=[["الكنيسة"], ["الصليب"], ["الحمامة"], ["فلك نوح"], ["الراعي الصالح"], ["نجمة بيت لحم"], ["الكتاب المقدس"], ["الخبز والسمك"], ["المركب"], ["الصليب القبطي"]];
const LV=[[3,3,'سهل أوي','٩ قطع'],[3,4,'سهل','١٢ قطعة'],[4,4,'متوسط','١٦ قطعة'],[4,5,'صعب','٢٠ قطعة'],[5,6,'تحدي','٣٠ قطعة']];
const url=i=>"url('"+((window.__pzp&&window.__pzp[i])||('pz'+(i+1)+'.webp'))+"')";
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const css='.pz{padding:4px 0;direction:rtl;text-align:center;color:#1c3a63}.pz h3{margin:4px 0 10px;font-size:17px}.pz .pg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pz .th{border:3px solid #d4a84b;border-radius:14px;padding:0;background:#fff;cursor:pointer;overflow:hidden;font:inherit}.pz .th i{display:block;aspect-ratio:3/4;background-size:cover}.pz .th b{display:block;padding:5px;font-size:13px;color:#1c3a63}.pz .lvs button{display:block;width:100%;margin:8px 0;padding:13px;border:2px solid #d4a84b;border-radius:14px;background:linear-gradient(160deg,#1f2f7a,#0a0f33);color:#fff;font:inherit;font-size:16px;cursor:pointer}.pz .lvs button b{color:#f3cf6b}.pz .lvs button small{opacity:.85;margin-right:8px}.pz .bd{position:relative;margin:6px auto;width:100%;max-width:330px;aspect-ratio:3/4;display:grid;gap:2px;background:#0a0f33;padding:2px;border-radius:10px;border:3px solid #d4a84b;box-sizing:border-box}.pz .pc{background-color:#fff;border-radius:3px;cursor:pointer;transition:transform .15s}.pz .pc.sel{outline:3px solid #ff9f1c;transform:scale(.93);z-index:2}.pz .pc.ok{box-shadow:inset 0 0 0 2px #6bd36b}.pz .bar{display:flex;gap:8px;justify-content:center;align-items:center;margin:8px 0;flex-wrap:wrap}.pz .bn{padding:8px 14px;border:1px solid #d4a84b;border-radius:18px;background:#fff8e6;color:#1c3a63;font:inherit;font-size:13px;cursor:pointer}.pz .mv{font-size:13px;color:#7a6a45}.pz .msg{min-height:22px;font-weight:700;color:#b9770e;margin:4px}.pz .win{margin:10px 0;padding:16px;border-radius:16px;background:linear-gradient(160deg,#1f2f7a,#0a0f33);color:#ffd873}.pz .win h2{margin:4px 0;font-size:22px}.pz .win p{color:#fff;margin:6px 0 12px}.pz .win button{margin:4px;padding:10px 18px;border-radius:20px;border:2px solid #f3cf6b;background:#ffd873;color:#14186e;font:inherit;font-weight:800;cursor:pointer}';
window.yrPuzzle=function(el){
 if(!document.getElementById('yrpzcss')){const s=document.createElement('style');s.id='yrpzcss';s.textContent=css;document.head.appendChild(s)}
 const S=()=>window.yrSND||{play(){},unlock(){},toggle(){return 0},mute:0};
 let img=0;
 const root=()=>{el.innerHTML='<div class="pz"></div>';return el.firstChild};
 function pickImg(){const r=root();r.innerHTML='<h3>اختار صورة</h3><div class="pg">'+IM.map((m,i)=>'<button class="th" data-i="'+i+'"><i style="background-image:'+url(i)+'"></i><b>'+m[0]+'</b></button>').join('')+'</div>';
  r.querySelectorAll('.th').forEach(b=>b.onclick=()=>{S().unlock();S().play('tap');img=+b.dataset.i;pickLv()})}
 function pickLv(){const r=root();r.innerHTML='<h3>اختار المستوى</h3><div class="th" style="width:120px;margin:0 auto 8px;display:block"><i style="background-image:'+url(img)+'"></i></div><div class="lvs">'+LV.map((l,k)=>'<button data-l="'+k+'"><b>'+ar(k+1)+'</b> '+l[2]+'<small>'+l[3]+'</small></button>').join('')+'</div><button class="bn" id="bk">← صورة تانية</button>';
  r.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S().unlock();S().play('tap');play(+b.dataset.l)});r.querySelector('#bk').onclick=pickImg}
 function play(k){const [c,rw]=LV[k],n=c*rw,r=root();let ord=[...Array(n).keys()],sel=-1,mv=0,done=0;
  do{for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}}while(ord.every((v,i)=>v===i));
  r.innerHTML='<div class="bar"><span class="mv" id="mv">الحركات: ٠</span><button class="bn" id="pk">شوف الصورة</button><button class="bn" id="mu"></button></div><div class="msg" id="ms">اضغط قطعة وبعدين قطعة تانية عشان يتبدلوا</div><div class="bd" id="bd" style="grid-template-columns:repeat('+c+',1fr);grid-template-rows:repeat('+rw+',1fr)"></div><div class="bar"><button class="bn" id="lv">غيّر المستوى</button><button class="bn" id="im">صورة تانية</button></div>';
  const bd=r.querySelector('#bd'),ms=r.querySelector('#ms'),mu=r.querySelector('#mu');
  const ic=()=>mu.textContent=S().mute?'🔇 الصوت':'🔊 الصوت';ic();mu.onclick=()=>{S().toggle();ic();S().play('tap')};
  const bg=p=>{const x=p%c,y=Math.floor(p/c);return 'background-image:'+url(img)+';background-size:'+c*100+'% '+rw*100+'%;background-position:'+(c>1?x*100/(c-1):0)+'% '+(rw>1?y*100/(rw-1):0)+'%'};
  function draw(){bd.innerHTML='';ord.forEach((p,i)=>{const d=document.createElement('div');d.className='pc'+(p===i?' ok':'')+(i===sel?' sel':'');d.style.cssText=bg(p);d.onclick=()=>tap(i);bd.appendChild(d)})}
  function tap(i){if(done)return;if(sel<0){sel=i;S().play('tap');draw();return}
   if(sel===i){sel=-1;draw();return}
   const a=sel,was=ord[a]===a||ord[i]===i;[ord[a],ord[i]]=[ord[i],ord[a]];sel=-1;mv++;r.querySelector('#mv').textContent='الحركات: '+ar(mv);
   const hit=ord[a]===a||ord[i]===i;
   if(ord.every((v,j)=>v===j)){done=1;draw();win();return}
   S().play(hit?'ok':'tap');ms.textContent=hit?'برافو! قطعة في مكانها':'كمّل، إنت قربت';draw()}
  function fw(host){window.yrCel(host)}
  function win(){S().play('end');bd.style.pointerEvents='none';
   bd.style.cssText+=';display:block;padding:0';bd.innerHTML='<div style="width:100%;height:100%;border-radius:6px;background-size:cover;background-position:center;'+bg(0).replace(/background-size:[^;]*;background-position:.*/,'')+'background-size:cover;background-position:center"></div>';
   try{fw(bd)}catch(e){}
   ms.innerHTML='<span style="font-size:20px">★ برافو، أحسنت! ★</span>';
   const w=document.createElement('div');w.className='win';
   w.innerHTML='<h2>★ برافو، أحسنت!</h2><p>رتّبت الصورة في '+ar(mv)+' حركة</p><button id="ag">العب تاني</button><button id="nx">مستوى تاني</button>';
   r.insertBefore(w,r.querySelector('.bar:last-child'));w.querySelector('#ag').onclick=()=>play(k);w.querySelector('#nx').onclick=pickLv}
  let pv=0;r.querySelector('#pk').onclick=()=>{if(done)return;pv=!pv;if(pv){bd.innerHTML='<div class="pc" style="grid-column:1/-1;grid-row:1/-1;'+bg(0).replace(/background-size:[^;]*;background-position:.*/,'background-size:cover')+'"></div>';r.querySelector('#pk').textContent='كمّل اللعب';ms.textContent='بص كويس على الصورة'}else{r.querySelector('#pk').textContent='شوف الصورة';ms.textContent='';draw()}};
  r.querySelector('#lv').onclick=pickLv;r.querySelector('#im').onclick=pickImg;draw()}
 pickImg()};
})();
;(function(){
const G=[{id:'quiz',t:'مسابقة الكتاب المقدس',d:'١٠ أسئلة، تختار مستواك، ومعاك مساعدتين',ic:'؟'},{id:'puz',t:'ترتيب الصور',d:'رتّب القطع وكمّل الصورة، ١٠ صور و٥ مستويات',ic:'▦'}];
const css='.gl{padding:14px 16px 90px;direction:rtl}.gl h3{margin:6px 4px 12px;color:#1c3a63;font-size:16px}.gl .gc{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:14px;border:2px solid #d4a84b;border-radius:16px;background:linear-gradient(160deg,#1f2f7a,#0a0f33);color:#fff;font:inherit;text-align:right;cursor:pointer}.gl .gc i{flex:none;width:54px;height:54px;border-radius:50%;border:2px solid #f3cf6b;display:flex;align-items:center;justify-content:center;font:700 28px serif;color:#f3cf6b;font-style:normal}.gl .gc b{display:block;font-size:16px;color:#f3cf6b}.gl .gc span{font-size:12.5px;opacity:.85}.gl .gc.soon{background:#efe8d6;color:#7a6a45;border-color:#d9cba4;cursor:default}.gl .gc.soon b{color:#7a6a45}.gl .bk{display:inline-block;margin:0 0 10px;padding:7px 14px;border:1px solid #d4a84b;border-radius:18px;background:#fff8e6;color:#1c3a63;font:inherit;font-size:13px;cursor:pointer}';
window.yrGames=function(el){
 if(!document.getElementById('yrgcss')){const s=document.createElement('style');s.id='yrgcss';s.textContent=css;document.head.appendChild(s)}
 function list(){el.innerHTML='<div class="gl"><h3>اختار لعبة</h3>'+G.map(g=>'<button class="gc" data-g="'+g.id+'"><i>'+g.ic+'</i><div><b>'+g.t+'</b><span>'+g.d+'</span></div></button>').join('')+'<div class="gc soon"><i>+</i><div><b>ألعاب جديدة</b><span>قريبا</span></div></div></div>';
  el.querySelector('[data-g=quiz]').onclick=()=>game('yrQuiz');el.querySelector('[data-g=puz]').onclick=()=>game('yrPuzzle')}
 function game(f){el.innerHTML='<div class="gl"><button class="bk" id="gbk">← كل الألعاب</button><div id="gq"></div></div>';el.querySelector('#gbk').onclick=list;window[f](el.querySelector('#gq'))}
 list()};
})();
