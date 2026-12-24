{
const $=i=>document.getElementById(i);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* Ахиц */
const C0={age:1,lvl:0,like:0,how:0};
let P={L:{},W:{},M:{},T:0,N:0,D:{},C:{...C0}};
try{const s=JSON.parse(localStorage.getItem('english-kid-1'));if(s)P={...P,...s,C:{...C0,...s.C}}}catch{}
const put=()=>{try{localStorage.setItem('english-kid-1',JSON.stringify(P))}catch{}};
const save=()=>{P.U=Date.now();put();window.onProgress?.()};
const blank=()=>({L:{},W:{},M:{},T:0,N:0,D:{},C:{...C0}});
/* account.js ахицыг эндээс авч, тавина */
window.Lessons={get:()=>P,blank,set:p=>{P={...blank(),...p,C:{...C0,...p.C}};put();if(!$('home').hidden)home()}};

/* Дуу */
const speak=t=>{
 const y=window.speechSynthesis;if(!y||!window.SpeechSynthesisUtterance){$('mute').hidden=false;return}
 try{y.cancel();const u=new SpeechSynthesisUtterance(t),v=y.getVoices().filter(v=>/^en/i.test(v.lang));
  u.lang='en-GB';const p=v.find(v=>/GB/i.test(v.lang))||v[0];if(p){u.voice=p;u.lang=p.lang}u.rate=.8;
  let on=false;u.onstart=()=>{on=true;$('mute').hidden=true};y.speak(u);setTimeout(()=>{if(!on&&!y.speaking)$('mute').hidden=false},2500);
 }catch{$('mute').hidden=false}};
try{window.speechSynthesis?.getVoices()}catch{}

/* Дэлгэц */
const show=id=>{for(const s of ['home','letters','words','trap','prof','math','end'])$(s).hidden=s!==id;if(id==='home'){flow=null;home()}bar();scrollTo(0,0)};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>show('home'));

/* Өнөөдрийн хичээл: хүүхэд ганцаараа дарааллаар нь хийнэ */
let flow=null;
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function bar(){const f=$('fbar');f.hidden=!flow;if(flow){f.innerHTML=flow.steps.map((_,i)=>`<i class="${i<flow.i?'on':i===flow.i?'now':''}"></i>`).join('');f.setAttribute('aria-valuenow',flow.i);f.setAttribute('aria-valuemax',flow.steps.length)}}
function step(){const f=flow.steps[flow.i];if(!f){P.D[today()]=1;save();dayEnd();return}f()}
const next=()=>{flow.i++;step()};
function startDay(){
 const abc=G.map(x=>x[2]).join(''),fresh=[...abc].filter(c=>!letterDone(c)),ls=(fresh.length?fresh:shuffle([...abc])).slice(0,2);
 const pool=setOrder().flatMap(i=>S[i][1]),nw=pool.filter(w=>!P.W[w[0]]&&!P.M[w[0]]).slice(0,3),old=pool.filter(w=>P.M[w[0]]>0).slice(0,2);
 let ws=[...old,...nw];if(ws.length<3)ws=[...ws,...shuffle(pool.filter(w=>!ws.includes(w)))].slice(0,3);
 flow={i:0,steps:[...ls.map(c=>()=>{cur=c;g=G.findIndex(x=>x[2].includes(c));low=false;show('letters');letters();speak(c)}),
  ()=>{show('words');study(ws,'Өнөөдрийн үгс')},()=>{show('trap');trapStart(4)},()=>{show('math');mathStart(5)}]};
 step();
}
const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.400 4.700 1.700 7.200L12 17.600 5.700 21.500l1.700-7.200L2 9.600 9 9z" fill="${on?'#f2a900':'#fff'}" stroke="#1d2b53" stroke-width="1.500" stroke-linejoin="round"/></svg>`;
const stars=()=>{const n=Object.keys(P.D).length,k=n?(n-1)%8+1:0;return`<div class="stars" role="img" aria-label="${n} өдөр хичээллэсэн">${Array.from({length:8},(_,i)=>star(i<k)).join('')}</div>`};
function dayEnd(){
 const n=Object.keys(P.D).length;flow=null;show('end');
 $('endbody').innerHTML=`<img src="img/lion.png" alt="" style="width:150px;margin:auto"><h2>Өнөөдрийн хичээл дууслаа!</h2>${stars()}<p>Чи ${n} өдөр хичээллэлээ. Маргааш дахиад уулзъя!</p><button class="go" id="eh">Нүүр хуудас</button>`;
 $('eh').onclick=()=>show('home');
}
const letterDone=c=>P.L[c]&&P.L[c.toLowerCase()];
/* Хүүхдийн мэдээллээр дараалал, хүндийг тааруулна */
const order=()=>{const l=Object.keys(L).filter(letterDone).length,h=P.C.how,by=[['letters','words','trap'],['words','letters','trap'],['trap','letters','words']][h];
 if(P.C.lvl===0&&l<6)return['letters',...by.filter(k=>k!=='letters')];
 if(P.C.lvl===2)return['words','trap','letters'];return by};
const setOrder=()=>[[0,1,2,3],[2,3,0,1],[3,0,2,1]][P.C.like];
const F=[['age','Нас',['5–6','7–8','9–12']],['lvl','Англи хэлний түвшин',['Шинээр эхэлж байна','Үсгээ мэднэ','Зарим үг мэднэ']],['like','Юунд дуртай вэ?',['Амьтан','Эд зүйлс','Хаан, хатан']],['how','Юунаас эхлэх дуртай вэ?',['Бичих','Сонсох, цээжлэх','Тоглох']]];
function prof(){
 $('pform').innerHTML=F.map(f=>`<fieldset><legend>${f[1]}</legend><div class="row">${f[2].map((o,i)=>`<button aria-pressed="${P.C[f[0]]===i}" data-k="${f[0]}" data-i="${i}">${o}</button>`).join('')}</div></fieldset>`).join('')+'<p style="font-size:15px">Хүүхдийн нэр, төрсөн өдрийг асуухгүй.</p>';
 $('pform').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.k==='age'&&P.C.age!=b.dataset.i)P.N=0;P.C[b.dataset.k]=+b.dataset.i;save();prof()});
}
$('toprof').onclick=()=>{prof();show('prof')};
function home(){
 const l=Object.keys(L).filter(letterDone).length,w=ALL.filter(x=>P.W[x[0]]).length;
 const card={
  letters:['Aa','Үсэг бичих',`Бичсэн: ${l} / 26 үсэг`,l/26],
  words:['cat','Үг цээжлэх',`Цээжилсэн: ${w} / 24 үг`,w/24],
  trap:['B?','Андуурдаг үсэг',P.T?`Хамгийн өндөр оноо: ${P.T} / 8`:'«в» үү, «б» үү?',P.T/8],
  math:['7+5','Тоо бодох',P.N?`Түвшин: ${P.N} / 6`:'Насанд нь тохирсон бодлогууд',P.N/6]};
 const row=(k,first)=>{const x=card[k];return `<button data-go="${k}"><b style="${x[0].length>2?'font-size:22px':''}">${x[0]}</b><span>${x[1]}${first?' <small style="color:var(--ok);font-weight:700">Эндээс эхлээрэй</small>':''}<small>${x[2]}</small><span class="bar"><i style="width:${x[3]*100}%"></i></span></span></button>`};
 const en=order();
 $('menu').innerHTML='<h2>Англи хэл</h2>'+en.map((k,i)=>row(k,!i)).join('')+'<h2>Математик</h2>'+row('math');
 $('menu').querySelectorAll('button').forEach(b=>b.onclick=()=>{const g=b.dataset.go;show(g);g==='letters'?letters():g==='words'?sets():g==='math'?mathStart():trapStart()});
 $('day').innerHTML=`${stars()}<button class="go" id="sd">${P.D[today()]?'Дахиад хийе':'Өнөөдрийн хичээл'}</button><p style="font-size:16px">${P.D[today()]?'Өнөөдрийнхөө хичээлийг хийчихсэн байна. Сайн байна!':'2 үсэг, шинэ үгс, тоглоом, тоо. 15 минут орчим.'}</p>`;$('sd').onclick=startDay;
 const bad=Object.entries(P.M).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6).map(e=>e[0]);
 $('report').textContent=bad.length?'Одоогоор алддаг үгс: '+bad.join(', ')+'. Эдгээрийг хамт давтаарай.':'Алдсан үг одоогоор алга. Хүүхэд алдвал энд харагдана.';
}
let sure=0;$('reset').onclick=e=>{if(!sure){sure=1;e.target.textContent='Үнэхээр арилгах уу? Дахин дарна уу';setTimeout(()=>{sure=0;e.target.textContent='Ахицыг арилгах'},4000);return}sure=0;P={...blank(),C:P.C,R:Date.now()};save();home();e.target.textContent='Арилгалаа'};

/* Үсэг */
let g=0,cur='A',low=false,ink=[],line=null;
const pad=$('pad'),cx=pad.getContext('2d');
const ch=()=>low?cur.toLowerCase():cur;
function letters(){
 $('groups').innerHTML=G.map((x,i)=>`<button aria-pressed="${i===g}">${x[0]}</button>`).join('');
 [...$('groups').children].forEach((b,i)=>b.onclick=()=>{g=i;cur=G[i][2][0];low=false;letters()});
 $('gnote').textContent=G[g][1];
 $('az').innerHTML=[...G[g][2]].map(c=>`<button aria-pressed="${c===cur}" class="${letterDone(c)?'done':''}" aria-label="${c}${letterDone(c)?', бичсэн':''}">${c}</button>`).join('');
 [...$('az').children].forEach((b,i)=>b.onclick=()=>{cur=G[g][2][i];low=false;letters();speak(cur)});
 const d=L[cur],k=d[2].indexOf(cur.toLowerCase());
 $('lname').innerHTML=`<b style="font-size:30px;color:var(--blue)">${cur}${cur.toLowerCase()}</b> нэр: <b>${d[0]}</b>, авиа: <b>${d[1]}</b>`;
 $('lex').innerHTML=`${d[2].slice(0,k)}<b style="color:var(--blue)">${d[2][k]}</b>${d[2].slice(k+1)} (${d[3]})`;
 $('limg').hidden=!PIC.has(d[2]);if(PIC.has(d[2])){$('limg').src=`img/${d[2]}.png`;$('limg').alt=d[3]}
 $('lcase').textContent=low?'Том үсэг':'Жижиг үсэг';
 for(const i of ['groups','gnote','az'])$(i).hidden=!!flow;$('letters').classList.toggle('solo',!!flow);$('lcase').hidden=!!flow;
 nextLabel(false);clearPad();
}
function nextLabel(ok){const b=$('lnext');b.textContent=!flow?'Дараагийн үсэг':!ok?'Алгасах':low?'Дараах':'Одоо жижиг үсэг';b.className=flow&&!ok?'':'go';b.style.background=flow&&!ok?'var(--soft)':''}
function clearPad(){ink=[];line=null;$('lsay').className='say';$('lsay').textContent='Саарал үсгийг хуруугаараа давхарлаж бичээрэй';draw()}
const geo=()=>{const w=pad.clientWidth,h=pad.clientHeight,f=h*.86;return{w,h,f,b:h*.72}};
function glyph(c,o,fat,color){c.font=`${o.f}px Andika,"Comic Sans MS",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=c.strokeStyle=color;c.lineJoin='round';c.fillText(ch(),o.w/2,o.b);if(fat){c.lineWidth=fat;c.strokeText(ch(),o.w/2,o.b)}}
function strokes(c,o,color){c.strokeStyle=c.fillStyle=color;c.lineWidth=o.f*.085;c.lineCap=c.lineJoin='round';for(const s of ink){c.beginPath();s.forEach((p,i)=>i?c.lineTo(p[0]*o.w,p[1]*o.h):c.moveTo(p[0]*o.w,p[1]*o.h));if(s.length===1)c.lineTo(s[0][0]*o.w+.1,s[0][1]*o.h);c.stroke()}}
function draw(){
 const o=geo();if(!o.w)return;const r=devicePixelRatio||1;pad.width=o.w*r;pad.height=o.h*r;cx.scale(r,r);
 for(const [y,c,d] of [[.725,'#9dbbe3',[]],[.508,'#9dbbe3',[7,6]],[0,'#d4553a',[]],[-.25,'#9dbbe3',[]]]){cx.strokeStyle=c;cx.lineWidth=2;cx.setLineDash(d);cx.beginPath();cx.moveTo(0,o.b-y*o.f);cx.lineTo(o.w,o.b-y*o.f);cx.stroke()}
 cx.setLineDash([]);glyph(cx,o,0,'#c3c9d6');strokes(cx,o,'#1f5fbf');
}
function check(){
 const o=geo(),mk=fn=>{const c=document.createElement('canvas');c.width=o.w;c.height=o.h;const x=c.getContext('2d',{willReadFrequently:true});fn(x);return x.getImageData(0,0,c.width,c.height).data};
 const a=mk(x=>glyph(x,o,0,'#000')),n=mk(x=>glyph(x,o,o.f*.11,'#000')),u=mk(x=>strokes(x,o,'#000'));
 let all=0,hit=0,pen=0,out=0;for(let i=3;i<a.length;i+=16){if(a[i]>120){all++;if(u[i]>120)hit++}if(u[i]>120){pen++;if(n[i]<120)out++}}
 return{cover:hit/(all||1),stray:out/(pen||1)};
}
const at=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
pad.onpointerdown=e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch{}line=[at(e)];ink.push(line);draw()};
pad.onpointermove=e=>{if(line){line.push(at(e));draw()}};
pad.onpointerup=pad.onpointercancel=()=>{
 if(!line)return;line=null;const r=check(),m=$('lsay');
 if(r.stray>.3){m.className='say bad';m.textContent='Саарал үсгээс гарчихлаа. Арилгаад дахин бичээрэй'}
 else if(r.cover>.78){m.className='say good';m.textContent=low||flow?'Гоё бичлээ!':'Гоё бичлээ! Одоо жижиг үсгийг нь бичээрэй';nextLabel(true);if(!P.L[ch()]){P.L[ch()]=1;save();[...$('az').children].forEach((b,i)=>b.classList.toggle('done',!!letterDone(G[g][2][i])))}}
 else{m.className='say';m.textContent='Үргэлжлүүлээд дуустал нь бичээрэй'}
};
$('lclear').onclick=clearPad;$('lhear').onclick=()=>speak(cur);$('lcase').onclick=()=>{low=!low;letters()};
$('lnext').onclick=()=>{if(flow){if(!low){low=true;letters()}else next();return}const all=G.map(x=>x[2]).join(''),i=(all.indexOf(cur)+1)%26;cur=all[i];g=G.findIndex(x=>x[2].includes(cur));low=false;letters();speak(cur)};
const ro=new ResizeObserver(draw);ro.observe(pad);
document.fonts?.load('100px Andika').then(draw).catch(()=>{});

/* Үг */
let queue=[],total=0,miss=new Set(),backTo=null;
$('wback').onclick=()=>backTo?backTo():show('home');
const pic=(w,s)=>`<img src="img/${w[0]}.png" alt="${w[2]}" style="width:${s}px;height:${s}px">`;
function sets(){
 backTo=null;$('wtitle').textContent='Үг цээжлэх';
 $('wbody').innerHTML=`<div class="sets">${setOrder().map(i=>S[i]).map(s=>`<button><span>${s[0]}<br><small style="font-weight:400">Цээжилсэн: ${s[1].filter(w=>P.W[w[0]]).length} / 6</small></span>${s[1].slice(0,3).map(w=>pic(w,44)).join('')}</button>`).join('')}</div>`;
 $('wbody').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>study(S[setOrder()[i]][1],S[setOrder()[i]][0]));
}
let list=[],ltitle='';
function study(l,t){
 list=l;ltitle=t;backTo=flow?null:sets;$('wtitle').textContent=t;
 $('wbody').innerHTML=`<p>Зураг дээр дарж сонсоод, чангаар давтаж хэлээрэй.</p><div class="study">${l.map(w=>`<button>${pic(w,84)}<b>${w[0]}</b><i>[${w[1]}]</i><br>${w[2]}</button>`).join('')}</div><button class="go" id="start">Цээжээрээ бичье</button>`;
 $('wbody').querySelectorAll('.study img').forEach(x=>{x.style.width=x.style.height=''});
 $('wbody').querySelectorAll('.study button').forEach((b,k)=>b.onclick=()=>speak(l[k][0]));
 $('start').onclick=()=>quiz(l);scrollTo(0,0);
}
function quiz(list){queue=shuffle(list);total=queue.length;miss=new Set();backTo=()=>study(list,ltitle);ask();scrollTo(0,0)}
function ask(){
 if(!queue.length)return finish();
 const w=queue[0],word=w[0],extra=shuffle([...'abdeghiklmnoprstu'].filter(c=>!word.includes(c))).slice(0,[0,2,4][P.C.age]);
 const tiles=shuffle([...word,...extra]),fill=Array(word.length).fill(-1);let mark=false,ok=false,erred=false;
 $('wbody').innerHTML=`<div class="card" style="display:grid;gap:14px;justify-items:center"><p>${total-queue.length+1} / ${total}</p>${pic(w,130)}<p style="font-size:20px">${w[2]}</p><div class="slots" id="slots"></div><p class="say" id="wsay" role="status">Үсгүүдийг дарааллаар нь дараарай</p><div class="tiles" id="tiles"></div><div class="row" style="width:100%"><button id="wh" style="background:var(--soft)">Сонсох</button><button class="go" id="wn" hidden>Дараах</button></div></div>`;
 const paint=()=>{
  $('slots').innerHTML=fill.map((t,i)=>`<button class="${mark?(tiles[t]===word[i]?'yes':'no'):''}" aria-label="${t<0?'хоосон':tiles[t]}">${t<0?'':tiles[t]}</button>`).join('');
  $('tiles').innerHTML=tiles.map((c,i)=>`<button ${fill.includes(i)||ok?'disabled':''}>${c}</button>`).join('');
  [...$('slots').children].forEach((b,i)=>b.onclick=()=>{if(!ok&&fill[i]>=0){fill[i]=-1;mark=false;paint()}});
  [...$('tiles').children].forEach((b,i)=>b.onclick=()=>{const k=fill.indexOf(-1);if(k<0||ok)return;fill[k]=i;mark=false;if(!fill.includes(-1))judge();paint()});
 };
 const judge=()=>{
  mark=true;const m=$('wsay');
  if(fill.every((t,i)=>tiles[t]===word[i])){ok=true;m.className='say good';m.textContent=erred?'Одоо зөв боллоо!':'Зөв! Сайн байна!';if(!erred){P.W[word]=1;if(P.M[word])P.M[word]--}save();speak(word);$('wn').hidden=false}
  else{if(!erred){erred=true;miss.add(word);P.M[word]=(P.M[word]||0)+1;save()}m.className='say bad';m.textContent='Улаан үсгүүд дээр дарж буцаагаад засаарай'}
 };
 $('wh').onclick=()=>speak(word);$('wn').onclick=()=>{queue.shift();ask()};paint();
}
function finish(){
 const bad=list.filter(w=>miss.has(w[0]));
 $('wbody').innerHTML=`<div class="card" style="display:grid;gap:14px;text-align:center"><h2>Шууд зөв бичсэн: ${total-miss.size} / ${total}</h2>${bad.length?`<p>Эдгээрийг дахиад нэг давтъя:</p><div class="row" style="justify-content:center">${bad.map(w=>`<span>${pic(w,72)}<br><b>${w[0]}</b></span>`).join('')}</div><button class="go" id="again">Алдсанаа давтъя</button>`:`<p>Бүгдийг нь зөв бичлээ. Маш сайн!</p>`}<button id="other" class="${flow&&!bad.length?'go':''}" style="${flow&&!bad.length?'':'background:var(--soft)'}">${flow?'Дараах':'Өөр үгс сонгох'}</button></div>`;
 if(bad.length)$('again').onclick=()=>quiz(bad);$('other').onclick=()=>flow?next():sets();
}

/* Андуурдаг үсэг */
let tq=[],ti=0,pts=0;
function trapStart(n=8){tq=shuffle(T).slice(0,n);ti=0;pts=0;trapAsk()}
function trapAsk(){
 if(ti>=tq.length){if(flow)return next();const best=pts>P.T;if(best){P.T=pts;save()}
  $('tbody').innerHTML=`<h2 style="text-align:center">Зөв: ${pts} / 8</h2><p style="text-align:center">${pts===8?'Чамайг кирилл үсэг хуурч чадсангүй!':best?'Энэ бол чиний хамгийн өндөр оноо!':'Дахиад нэг оролдоод үзээрэй.'}</p><button class="go" id="tagain">Дахин тоглох</button>`;$('tagain').onclick=()=>trapStart();return}
 const [w,c,yes,no,mn]=tq[ti],k=w.indexOf(c),o=shuffle([yes,no]);
 $('tbody').innerHTML=`<p style="text-align:center">${ti+1} / ${tq.length}. Үүнийг яаж унших вэ?</p><div class="big">${w.slice(0,k)}<em>${c}</em>${w.slice(k+1)}</div><div class="opts">${o.map(x=>`<button>${x}</button>`).join('')}</div><p class="say" id="tsay" role="status"></p><button class="go" id="tn" hidden>Дараах</button>`;
 const bs=[...$('tbody').querySelectorAll('.opts button')];
 bs.forEach((b,i)=>b.onclick=()=>{const good=o[i]===yes;if(good)pts++;bs.forEach((x,j)=>{x.disabled=true;x.classList.add(o[j]===yes?'yes':'no')});
  const m=$('tsay');m.className='say '+(good?'good':'bad');m.textContent=(good?'Зөв! ':'Андуурчихлаа. ')+WHY[c]+` ${w} гэдэг нь «${mn}».`;$('tn').hidden=false;speak(w)});
 $('tn').onclick=()=>{ti++;trapAsk()};
}

/* Тоо бодох: 3 дараалан зөв бол хүндэрч, 2 дараалан буруу бол хөнгөрнө */
let mi=0,mp=0,up=0,dn=0,mt=10;
function mathStart(n=10){mt=n;mi=mp=up=dn=0;if(!P.N)P.N=[1,3,5][P.C.age];mathAsk()}
function mathAsk(){
 save();if(mi>=mt){if(flow)return next();$('mbody').innerHTML=`<h2 style="text-align:center">Зөв: ${mp} / ${mt}</h2><p style="text-align:center">Одоогийн түвшин: ${P.N} / ${MK.length}</p><button class="go" id="ma">Дахин бодох</button>`;$('ma').onclick=()=>mathStart();return}
 const [q,ans]=MK[P.N-1](),o=new Set([ans]);while(o.size<4){const d=ans+rnd(-6,6);if(d>=0)o.add(d)}const os=shuffle([...o]);
 $('mbody').innerHTML=`<p style="text-align:center">${mi+1} / ${mt}</p><div class="big">${q}</div><div class="opts">${os.map(x=>`<button>${x}</button>`).join('')}</div><p class="say" id="msay" role="status"></p><button class="go" id="mn" hidden>Дараах</button>`;
 const bs=[...$('mbody').querySelectorAll('.opts button')];
 bs.forEach((b,i)=>b.onclick=()=>{const ok=os[i]===ans;let t=ok?'Зөв!':`Зөв хариу нь ${ans}.`;
  if(ok){mp++;up++;dn=0;if(up===3){up=0;if(P.N<MK.length){P.N++;t+=' Бодлого арай хүндэрлээ.'}}}else{dn++;up=0;if(dn===2){dn=0;if(P.N>1){P.N--;t+=' Арай хялбарыг бодъё.'}}}
  bs.forEach((x,j)=>{x.disabled=true;if(os[j]===ans)x.classList.add('yes');else if(j===i)x.classList.add('no')});$('msay').className='say '+(ok?'good':'bad');$('msay').textContent=t;$('mn').hidden=false});
 $('mn').onclick=()=>{mi++;mathAsk()};
}
home();
}
