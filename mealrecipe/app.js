/* Хоолны жор: жагсаалт, порц, хүнсээр хайх, алхам алхмаар хийх дэлгэц. Хадгалалт: localStorage lessons-meal */
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='lessons-meal',R=Object.fromEntries(RECIPES.map(r=>[r.id,r]));
let S={sel:{},pan:[],got:{},extra:[],st:true,cook:null,timer:null},flt='all',open=null,tmp=4,at=-1,ticked=new Set();
const start=d=>{let o=d&&d.sel?d:null;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(o&&o.sel)S={...S,...o};
 for(const k in S.sel)if(!R[k])delete S.sel[k];if(S.cook&&!R[S.cook.id])S.cook=null;if(S.timer&&(!R[S.timer.id]||Date.now()-S.timer.end>36e5))S.timer=null;S.pan=S.pan.filter(i=>ING[i]);all();route()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const num=x=>String(Math.round(x*10)/10).replace('.',',');
// Хэмжээг уншигдахуйц болгох. shop=true бол дэлгүүрт зориулж дээш бүхэлдэнэ
function amt(id,q,shop){const g=ING[id];
 if(g.u==='ш')return[(shop?Math.ceil(q-1e-6):num(q))+' ш',''];
 if(shop&&q>=50)q=Math.ceil(q/10-1e-6)*10;else if(q>=20)q=Math.round(q/5)*5;
 const main=q>=1000?String(Math.round(q/10)/100).replace('.',',')+(g.u==='мл'?' л':' кг'):num(q)+' '+g.u;
 let s='';if(g.pc)s=shop?'≈ '+Math.ceil(q/g.pc-1e-6)+' ш':(q/g.pc>=.5?'≈ '+num(Math.round(q/g.pc*2)/2)+' ш':'');
 else if(g.sp&&q<60){const t=q/g.sp;s=t<.25?'чимх':t>=3?'≈ '+num(Math.round(t/3*2)/2)+' хоолны халбага':'≈ '+num(Math.round(t*2)/2||.5)+' цайны халбага'}
 return[main,s]}
const amtH=(id,q,s)=>{const[a,b]=amt(id,q,s);return`<b>${a}${b?`<small>${b}</small>`:''}</b>`};
const staple=id=>S.st&&STAPLE.includes(id),has=id=>id==='water'||staple(id)||S.pan.includes(id);
const swap=id=>(ALT[id]||[]).find(a=>S.pan.includes(a));
const setN=(id,n)=>{n=Math.max(0,Math.min(200,n));if(n)S.sel[id]=n;else delete S.sel[id]};
const step=(id,n,w='sel')=>`<div class="st"><button id="${w}m-${id}" data-${w}="${id}" data-d="-1" aria-label="Порц хасах">−</button><span>${n} порц</span><button id="${w}p-${id}" data-${w}="${id}" data-d="1" aria-label="Порц нэмэх">+</button></div>`;

function dishes(){const q=$('q').value.trim().toLowerCase();
 $('filt').innerHTML=[['all','Бүгд'],['mn','Монгол'],['ff','Гадаад'],['fast','30 минутад']].map(([k,t])=>`<button id="f-${k}" data-f="${k}" aria-pressed="${flt===k}">${t}</button>`).join('');
 const L=RECIPES.filter(r=>(flt==='all'||flt==='mn'&&r.mn||flt==='ff'&&!r.mn||flt==='fast'&&r.t<=30)&&(!q||(r.n+' '+r.o+' '+r.i.map(x=>ING[x[0]].n).join(' ')).toLowerCase().includes(q)));
 $('dishes').innerHTML=L.map(r=>{const n=S.sel[r.id];return`<div class="c${n?' on':''}"><button class="o" id="o-${r.id}" data-open="${r.id}">${photo(r)}<span>${r.n}</span><small>${r.o}, ${r.t} мин</small></button>${n?step(r.id,n):`<button class="a" id="a-${r.id}" data-add="${r.id}" aria-label="${r.n} сонгох">Сонгох</button>`}</div>`}).join('')||'<p>Ийм хоол олдсонгүй. Өөр үгээр хайгаад үз.</p>'}

function need(){const m={};for(const id in S.sel)for(const[i,q]of R[id].i)if(i!=='water')m[i]=(m[i]||0)+q*S.sel[id];return m}
function list(){const ids=Object.keys(S.sel),m=need(),buy=Object.keys(m).filter(i=>!has(i)),home=Object.keys(m).filter(has);
 const ex=S.extra.map((e,i)=>`<li class="${e.ok?'x':''}"><label><input type="checkbox" id="e-${i}" data-ex="${i}" ${e.ok?'checked':''}><span>${esc(e.t)}</span></label></li>`).join('');
 const own=`<h3>Нэмэлт</h3>${ex?`<ul class="li">${ex}</ul>`:''}<form id="exf" class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="ext" maxlength="60" placeholder="Өөр авах юм" aria-label="Өөр авах юм"><button style="flex:none">Нэмэх</button></form>`;
 if(!ids.length){$('s-jagsaalt').innerHTML=`<div class="big"><h2 style="margin-top:0">Жагсаалт хоосон байна</h2><p>Хоол сонгоход авах зүйлс энд өөрөө бодогдоно.</p><button class="k" data-tab="hool" style="margin-top:8px">Хоол сонгох</button></div>${own}`;return}
 $('s-jagsaalt').innerHTML=`<h2>Хийх хоол</h2><div class="pick">${ids.map(i=>`<div><button class="n" id="l-${i}" data-open="${i}">${R[i].n}</button>${step(i,S.sel[i])}</div>`).join('')}</div>
 <h2>Авах зүйлс</h2>${buy.length?CATS.map(([c,t])=>{const a=buy.filter(i=>ING[i].c===c);return a.length?`<h3>${t}</h3><ul class="li">${a.map(i=>{const ok=S.got[i]>=m[i]-1e-6;return`<li class="${ok?'x':''}"><label><input type="checkbox" id="g-${i}" data-got="${i}" ${ok?'checked':''}><span>${ING[i].n}</span>${amtH(i,m[i],true)}</label></li>`}).join('')}</ul>`:''}).join(''):'<p>Бүх орц гэрт чинь байна.</p>'}${own}
 <div class="row" style="margin-top:18px"><button class="k" id="copy">Жагсаалт хуулах</button><button id="clr">Цэвэрлэх</button></div><p id="msg" role="status"></p>
 ${home.length?`<h2>Гэрт байгаа гэж тооцсон</h2><p>Хэмжээ нь хүрэх эсэхийг шалгаарай.</p><ul class="li">${home.map(i=>`<li><div class="p"><span>${ING[i].n}</span>${amtH(i,m[i])}</div></li>`).join('')}</ul>`:''}`}

function pantry(){const q=$('pq').value.trim().toLowerCase();
 $('pan').innerHTML=`<div class="chips" style="margin-top:12px"><button id="stb" aria-pressed="${S.st}">Давс, тос, элсэн чихэр, перец байгаа</button></div>`+CATS.map(([c,t])=>{const a=Object.keys(ING).filter(i=>ING[i].c===c&&!STAPLE.includes(i)&&i!=='water'&&ING[i].n.toLowerCase().includes(q));return a.length?`<h3>${t}</h3><div class="chips">${a.map(i=>`<button id="p-${i}" data-pan="${i}" aria-pressed="${S.pan.includes(i)}">${ING[i].n}</button>`).join('')}</div>`:''}).join('')+(S.pan.length?`<div style="margin-top:14px"><button id="pclr">Бүгдийг болих</button></div>`:'');
 if(!S.pan.length){$('res').innerHTML='';return}
 const a=RECIPES.map(r=>{const ii=r.i.map(x=>x[0]).filter(i=>i!=='water'&&!staple(i)),miss=[],sw=[];let h=0;for(const i of ii){if(S.pan.includes(i))h++;else{const s=swap(i);if(s){h++;sw.push(`${ING[i].n} оронд ${ING[s].n.toLowerCase()}`)}else miss.push(i)}}return{r,miss,sw,h}}).filter(x=>x.h).sort((x,y)=>x.miss.length-y.miss.length||y.h-x.h);
 const card=x=>`<button id="r-${x.r.id}" class="${x.miss.length?'':'ok'}" data-open="${x.r.id}">${photo(x.r)}<span>${x.r.n}<small>${x.miss.length?'Дутуу: '+x.miss.map(i=>ING[i].n.toLowerCase()).join(', '):x.r.t+' мин'}</small>${x.sw.length?`<small>${x.sw.join('. ')}</small>`:''}</span></button>`;
 const ok=a.filter(x=>!x.miss.length);let nr=a.filter(x=>x.miss.length&&x.miss.length<=3),t='Цөөн юм дутуу';if(!ok.length&&!nr.length){nr=a.slice(0,6);t='Хамгийн ойр нь'}
 $('res').innerHTML=`<h2>Одоо хийж болно: ${ok.length}</h2>${ok.length?`<div class="res">${ok.map(card).join('')}</div>`:'<p>Бүрэн таарсан хоол алга. Хүнсээ нэмж тэмдэглэ.</p>'}${nr.length?`<h2>${t}</h2><div class="res">${nr.slice(0,12).map(card).join('')}</div>`:''}`}

/* Хийх дэлгэц. at: -1 орц, 0… алхам, сүүлийнх нь «Бэлэн» */
const FIRE=['','Бага гал','Дунд гал','Их гал'];
function cook(dir=0){const el=$('cook'),r=R[open];el.hidden=!r;document.querySelectorAll('header,nav,main').forEach(x=>x.inert=!!r);document.body.classList.toggle('lock',!!r);awake(!!r&&at>=0);if(!r){el.innerHTML='';pill();return}
 if(at<0){const on=S.sel[open],res=S.cook&&S.cook.id===open&&S.cook.at>0;
  el.innerHTML=`<div class="cov"><div class="top"><button class="lnk" data-close>Жорууд</button><div class="ph">${photo(r,true)}</div><p class="by">${by(r.id)}</p><h1 id="dn">${r.n}</h1><p>${r.o}, ${r.t} мин, ${r.s.length} алхам</p></div><div class="in">${step(open,tmp,'tmp')}<ul class="li">${r.i.map(([i,q])=>`<li><div class="p"><span>${ING[i].n}</span>${amtH(i,q*tmp)}</div></li>`).join('')}</ul>${tmp>8?'<p>Олон порц хийхэд хугацаа уртасна. Хэсэгчилж хийгээрэй.</p>':''}</div><div class="foot"><div><button class="k" id="begin">${res?'Үргэлжлүүлэх':'Хийж эхлэх'}</button><button id="dadd">${on?(on===tmp?'Жагсаалтаас хасах':'Порц шинэчлэх'):'Жагсаалтад нэмэх'}</button></div></div></div>`}
 else{const end=at>=r.s.length,s=end?{sc:'serve',fire:0,min:0,h:'Бэлэн боллоо',p:`${r.n}, ${tmp} порц. Сайхан хооллоорой.`,i:[]}:r.s[at];
  el.innerHTML=`<div class="go ${dir>0?'in-n':dir<0?'in-p':''}"><div class="stage"><div class="bar"><button class="lnk" data-close>Жорууд</button><div id="seg" role="img" aria-label="${r.s.length} алхмаас ${Math.min(at+1,r.s.length)} дэх нь">${r.s.map((_,i)=>`<i class="${i<=at?'on':''}"></i>`).join('')}</div><button id="next" aria-label="Дараагийн алхам"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M12 4v15M5 12l7 7 7-7"/></svg></button></div><div class="ask" id="ask"></div><div class="view">${film(s,r)}${!clip(s,r)&&PHOTO["_"+s.sc]?`<p class="by">${by("_"+s.sc)}</p>`:""}</div><div class="ings">${s.i.map(([i,q])=>{const[a]=amt(i,q*tmp);return`<button id="n-${i}" data-tick="${i}" aria-pressed="${ticked.has(i)}">${ING[i].n} <small>${a}</small></button>`}).join('')}</div></div><div class="txt"><h2 tabindex="-1" id="sh">${s.h}</h2><p>${s.p}</p><div class="nav"><button id="back">Буцах</button><button class="k" id="fwd">${end?'Дуусгах':'Цааш'}</button></div></div></div>`;const v=el.querySelector('video');if(v){v.muted=true;v.play().catch(()=>{})}ask()}
 pill()}
const cur=()=>open&&at>=0&&at<R[open].s.length?R[open].s[at]:null,left=()=>S.timer?Math.max(0,Math.ceil((S.timer.end-Date.now())/1000)):0,mmss=n=>`${n>=3600?Math.floor(n/3600)+':':''}${String(Math.floor(n%3600/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
/* Тайзны цагаан мөр: цаг, эсвэл орцоо тэмдэглэх заавар */
function ask(){const s=cur(),b=$('ask');if(!b)return;const f=s&&s.fire?FIRE[s.fire]:'',mine=S.timer&&S.timer.id===open&&S.timer.at===at,all=s&&s.i.length&&s.i.every(x=>ticked.has(x[0]));
 b.classList.toggle('done',!!(!s||mine&&!left()||!mine&&all&&!s.min));
 b.innerHTML=!s?'<span>Бүх алхам дууслаа</span>':mine?(left()?`<span id="time">${mmss(left())}</span><button id="tstop">Болих</button>`:'<span>Цаг боллоо. Болсон эсэхийг шалгаарай</span><button id="tstop">За</button>'):s.min?`<span>${f?f+', ':''}${s.min} минут</span><button id="tgo">Цаг асаах</button>`:`<span>${all?'Орцоо бүгдийг нь хийлээ':s.i.length?'Хийсэн орцоо дараад явна':f||'Зургийг хараад хий'}</span>`}
/* Цаг өөр алхам, хуудас руу шилжсэн ч явсаар байна */
let ring=false,ac=null;
function pill(){const p=$('pill'),t=S.timer;p.hidden=!t||open===t.id&&at===t.at;if(!t||!R[t.id])return;const n=left();p.classList.toggle('end',!n);p.textContent=`${R[t.id].n}: ${n?mmss(n):'цаг боллоо'}`}
function beep(){try{for(let i=0;i<6;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.4;o.frequency.value=880;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3)}}catch{}try{navigator.vibrate?.([400,200,400,200,400])}catch{}}
setInterval(()=>{if(!S.timer)return;const n=left();if(!n&&ring){ring=false;beep();ask()}const e=$('time');if(e&&n)e.textContent=mmss(n);else if(e)ask();pill()},500);
/* Хийж байхад дэлгэц унтрахгүй */
let lock=null,want=false;const awake=async on=>{want=on;try{if(on&&!lock){lock=await navigator.wakeLock?.request('screen')||null;lock?.addEventListener('release',()=>lock=null);if(!want)lock?.release()}else if(!on)lock?.release()}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&want)awake(true)});
const move=n=>{const L=R[open].s.length;if(n>L){S.cook=null;if(S.timer&&(!R[S.timer.id]||Date.now()-S.timer.end>36e5))S.timer=null;save();return shut()}n=Math.max(-1,n);const d=Math.sign(n-at);at=n;ticked=new Set();if(n>=0)S.cook={id:open,at:n>=L?0:n,n:tmp};save();cook(d);if(n>=0)$('sh')?.focus({preventScroll:true})};
const shut=()=>{location.hash=back;route()};let back='hool';
function all(){const id=document.activeElement?.id;dishes();list();pantry();if(open)cook();const n=Object.keys(S.sel).length;$('t-jagsaalt').textContent='Жагсаалт'+(n?` (${n})`:'');if(id&&document.activeElement?.id!==id)$(id)?.focus({preventScroll:true});save()}
function route(){const h=location.hash.slice(1);if(R[h]){if(open!==h){open=h;at=-1;tmp=S.cook&&S.cook.id===h?S.cook.n:S.sel[h]||4;cook()}return}open=null;cook();const t=['hool','jagsaalt','huns'].find(x=>'#'+x===location.hash)||'hool';back=t;for(const x of['hool','jagsaalt','huns']){$('s-'+x).hidden=x!==t;$('t-'+x).setAttribute('aria-current',x===t)}}
const go=t=>{location.hash=t;route();scrollTo(0,0)};
addEventListener('hashchange',route);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab)return go(d.tab);
 if(d.f)flt=d.f;
 else if(d.add)setN(d.add,4);
 else if(d.sel)setN(d.sel,(S.sel[d.sel]||0)+ +d.d);
 else if('close' in d)return shut();
 else if(d.tick){ticked.has(d.tick)?ticked.delete(d.tick):ticked.add(d.tick);b.setAttribute('aria-pressed',ticked.has(d.tick));return ask()}
 else if(d.tmp)tmp=Math.max(1,Math.min(200,tmp+ +d.d));
 else if(d.pan)S.pan=S.pan.includes(d.pan)?S.pan.filter(i=>i!==d.pan):[...S.pan,d.pan];
 else if(b.id==='stb')S.st=!S.st;else if(b.id==='pclr')S.pan=[];
 else if(d.open){location.hash=d.open;return route()}
 else if(b.id==='begin')return move(S.cook&&S.cook.id===open?S.cook.at:0);
 else if(b.id==='fwd'||b.id==='next')return move(at+1);else if(b.id==='back')return move(at-1);
 else if(b.id==='tgo'){try{ac=ac||new AudioContext();ac.resume()}catch{}S.timer={id:open,at,end:Date.now()+cur().min*6e4};ring=true;save();return ask()}
 else if(b.id==='tstop'){S.timer=null;ring=false;save();ask();return pill()}
 else if(b.id==='pill'){const t=S.timer;if(!left()){S.timer=null;save();return pill()}location.hash=t.id;route();return move(t.at)}
 else if(b.id==='dadd')setN(open,S.sel[open]===tmp?0:tmp);
 else if(b.id==='clr'){S.sel={};S.got={};S.extra=[]}
 else if(b.id==='copy'){const m=need(),t=Object.keys(m).filter(i=>!has(i)&&!(S.got[i]>=m[i]-1e-6)).map(i=>`${ING[i].n}: ${amt(i,m[i],true).filter(Boolean).join(' ')}`).concat(S.extra.filter(x=>!x.ok).map(x=>x.t)).join('\n');try{await navigator.clipboard.writeText(t);$('msg').textContent='Хуулсан. Чатдаа буулгаж явуулаарай.'}catch{$('msg').textContent='Хуулж чадсангүй. Дэлгэцийн зураг аваарай.'}return}
 else return;all()});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.got){if(e.target.checked)S.got[d.got]=need()[d.got];else delete S.got[d.got]}else if(d.ex)S.extra[d.ex].ok=e.target.checked;else return;all()});
document.addEventListener('submit',e=>{e.preventDefault();const t=$('ext').value.trim();if(t){S.extra.push({t,ok:false});all();$('ext').focus()}});
$('q').addEventListener('input',dishes);$('pq').addEventListener('input',pantry);
/* Шудрах, сумаар алхам солих */
let from=null;$('cook').addEventListener('touchstart',e=>{from=at>=0&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
$('cook').addEventListener('touchend',e=>{if(!from)return;const dx=e.changedTouches[0].clientX-from[0],dy=e.changedTouches[0].clientY-from[1],box=e.target.closest('.txt,.ings');from=null;const d=Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.3?-dx:Math.abs(dy)>60&&!(box&&box.scrollHeight>box.clientHeight+2)?-dy:0;if(d)move(at+Math.sign(d))},{passive:true});
addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape')return shut();const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d&&at>=0){e.preventDefault();move(at+d)}});
$('src').innerHTML=RECIPES.filter(r=>PHOTO[r.id]).map(r=>`<li>${r.n}. ${by(r.id)}</li>`).join('')+['_pinch','_steam'].filter(k=>PHOTO[k]).map(k=>`<li>${k==='_pinch'?'Чимхэх':'Жигнэх'} алхам. ${by(k)}</li>`).join('');
start();if(S.timer&&left())ring=true;
}
