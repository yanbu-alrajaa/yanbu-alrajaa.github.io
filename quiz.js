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
.qz2 .ll{min-width:54px;padding:0 8px;height:36px;white-space:nowrap;border-radius:20px;border:2px solid #e5b73b;background:radial-gradient(#2b3ccc,#0b1257);color:#ffd873;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}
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


const SND=(()=>{let ctx=null,mute=false;try{mute=localStorage.getItem('yrqmute')==='1'}catch(e){}
 const unlock=()=>{try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){}};
 const tone=(f,t,d,type,g,f2)=>{if(!ctx)return;const o=ctx.createOscillator(),v=ctx.createGain(),n=ctx.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.linearRampToValueAtTime(f2,n+d);v.gain.setValueAtTime(0.0001,n);v.gain.exponentialRampToValueAtTime(g,n+0.02);v.gain.exponentialRampToValueAtTime(0.0001,n+d);o.connect(v);v.connect(ctx.destination);o.start(n);o.stop(n+d+0.05)};
 const P={q:()=>{tone(220,0,.3,'triangle',.06);tone(262,.22,.4,'triangle',.06)},
  tap:()=>tone(600,0,.07,'square',.03),
  ok:()=>{[523,659,784,1047].forEach((f,k)=>tone(f,k*.1,.35,'sine',.08))},
  soft:()=>{tone(392,0,.2,'sine',.06);tone(330,.18,.3,'sine',.06)},
  no:()=>tone(160,0,.5,'sawtooth',.04,80),
  ll:()=>tone(880,0,.18,'sine',.06,1320),
  end:()=>{[523,659,784,1047,1319].forEach((f,k)=>tone(f,k*.14,.5,'sine',.07))}};
 return{unlock,play:k=>{if(mute)return;unlock();try{P[k]()}catch(e){}},get mute(){return mute},toggle:()=>{mute=!mute;try{localStorage.setItem('yrqmute',mute?'1':'0')}catch(e){}return mute}}})();

if(!document.getElementById('qzcss3')){const s=document.createElement('style');s.id='qzcss3';s.textContent=`
.qz2 .pop{position:absolute;inset:0;background:rgba(2,3,26,.9);display:flex;flex-direction:column;justify-content:center;padding:18px 20px;z-index:5}
.qz2 .pop h3{margin:0 0 4px;font-size:25px;color:#ffd873}.qz2 .pop small{display:block;color:#c9d0ff;margin-bottom:14px;font-size:15px}
.qz2 .pop .hx{margin:7px 0}.qz2 .pop .hx>span{justify-content:space-between;padding:12px 24px}
.qz2 .pop .hx em{display:block}.qz2 .pop .hx em small{margin:2px 0 0;font-size:13px;color:#c9d0ff;font-style:normal}
.qz2 .pop .hx b{font-size:23px}
.qz2 .hx.soft{background:linear-gradient(180deg,#ffe2a8,#f0a33a)}.qz2 .hx.soft>span{background:linear-gradient(180deg,#e9a23d,#c87a14);color:#fff}.qz2 .hx.soft b{color:#fff}
.qz2 .fb{margin-top:12px;font-size:19px;font-weight:700;color:#ffd873;min-height:26px}
.qz2 .lv{display:inline-block;margin:0 0 6px;font-size:13px;color:#14186e;background:#ffd873;border-radius:12px;padding:2px 12px;font-weight:800}
.qz2 .nx.sec{background:transparent;color:#ffd873;border:2px solid #e5b73b;margin-top:10px}`;document.head.appendChild(s)}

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
   const n=document.createElement('button');n.className='nx';n.textContent=i<9?'التالي':'شوف النتيجة';n.onclick=()=>{i++;i<10?ask():end()};box.appendChild(n)},window.__qd===0?0:900)})}
 function end(){const easy=lv===1;
  const m=easy?(sc>=8?'برافو عليك! إنت شاطر جدًا':sc>=5?'حلو أوي! قربت تبقى بطل، العب تاني':'محاولة جميلة! كل مرة هتتعلم حاجة جديدة، يلا نجرّب تاني'):(sc>=9?'ممتاز! معلوماتك الكتابية قوية':sc>=6?'حلو أوي، كمّل وهتبقى أحسن':'محاولة حلوة، جرّب تاني وهتتحسن');
  box.innerHTML='<div class="em"><span>★</span></div><h2>خلصت الأسئلة</h2><div class="sc">'+ar(sc)+' / ١٠</div><p>'+m+'</p><button class="nx" id="a0">العب تاني</button><button class="nx sec" id="c0">غيّر المستوى</button>';mb();SND.play(easy||sc>=5?'end':'tap');
  box.querySelector('#a0').onclick=begin;box.querySelector('#c0').onclick=front}
 SND.__ready=1;front()}
})();
