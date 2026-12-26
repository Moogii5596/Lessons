/* /programming: мод, бит хүртэл задлах, суурь хичээл. Ахиц зөвхөн localStorage «lessons-programming» */
(() => {
const $=i=>document.getElementById(i),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const deep=i=>X[i].map((g,n)=>{const [k,v]=g.split('|'),t=K[k]||[k,''];
 return `<details ${n?'':'open'}><summary><b>${t[0]}</b><span>${t[1]}</span></summary><ul>${v.split(';').map(x=>{const j=x.indexOf('=');const a=esc(x.slice(0,j)),b=esc(x.slice(j+1)),y=Y[x.slice(0,j)];return y?`<li data-o><details><summary><b>${a}</b><span>${b}</span></summary>${y.map(q=>`<div class="part"><b>${esc(q[0])}</b><span>${esc(q[1])}</span><pre>${esc(q[2])}</pre></div>`).join('')}</details></li>`:`<li><b>${a}</b><span>${b}</span></li>`}).join('')}</ul></details>`}).join('');
let goal=0,open='1-js';
const draw=()=>{
 const set=goal<0?null:G[goal][1].split(' ');
 $('goals').innerHTML=G.map((g,i)=>`<button id="g${i}" data-g="${i}" aria-pressed="${i===goal}">${g[0]}</button>`).join('');
 $('tip').textContent=goal<0?'':G[goal][2];
 $('tree').innerHTML=T.map(([n,s],r)=>{
  const ids=s.split(' '),o=ids.find(i=>r+'-'+i===open),l=o&&L[o];
  return `<div class="row"><b>${n}</b><div class="chips">${ids.map(i=>`<button id="l${r}-${i}" data-l="${r}-${i}" aria-expanded="${i===o}" class="${set&&!set.includes(i)&&i!==o?'off':''}">${L[i][0]}</button>`).join('')}</div>${l?`<div class="info"><div><h3>${l[0]}</h3><p>${l[2]}</p><dl><dt>Хэрэглээ</dt><dd>${l[3]}</dd><dt>Анх гарсан</dt><dd>${l[1]} он</dd></dl></div><pre>${esc(l[5])}</pre><div class="deep">${deep(o)}</div></div>`:''}</div>`}).join('')};
$('map').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.g){const g=+b.dataset.g;goal=g===goal?-1:g}else open=open===b.dataset.l?'':b.dataset.l;
 draw();$(b.id).focus({preventScroll:true})});
draw();

let zl=0,zt=0,zc=0;
const zoom=()=>{const [,tk,line]=Z[zl],t=tk[zt],ch=[...t[0]],c=ch[zc],by=[...new TextEncoder().encode(c)];
 const lv=(h,s,b)=>`<div class="lv"><div><h3>${h}</h3><span>${s}</span></div><div>${b}</div></div>`;
 const bt=(k,a,i,x)=>`<button id="z${k}${i}" data-k="${k}" data-i="${i}" aria-pressed="${a===i}">${esc(x)}</button>`;
 $('zm').innerHTML=lv('Мөр','нэг бүтэн тушаал',`<div class="opt" style="margin-bottom:10px">${Z.map((z,i)=>bt('l',zl,i,z[0])).join('')}</div><pre>${esc(line)}</pre>`)
 +lv('Токен','утгатай хамгийн бага хэсэг',`<div class="opt code">${tk.map((x,i)=>bt('t',zt,i,x[0])).join('')}</div><p><strong>${t[1]}:</strong> ${t[2]}</p>`)
 +lv('Тэмдэгт','нэг үсэг, тоо, тэмдэг',`<div class="opt code">${ch.map((x,i)=>bt('c',zc,i,x)).join('')}</div><p>«${esc(c)}» тэмдэгтийн Unicode дугаар: <strong>${c.codePointAt(0)}</strong></p>`)
 +lv('Байт ба бит','1 байт = 8 бит',by.map((b,n)=>`<div><strong>${by.length>1?n+1+'-р байт: ':'Байт: '}${b}</strong><div class="bits">${[...b.toString(2).padStart(8,'0')].map((x,i)=>`<div><i class="${x==='1'?'on':''}" style="display:block;font-style:normal">${x}</i><small>${128>>i}</small></div>`).join('')}</div></div>`).join('')
 +`<p>Улаан нүдний доорх тоонуудыг нэмбэл байтын утга гарна. ${by.length>1?`Кирилл үсэг UTF-8 кодчилолд ${by.length} байт эзэлдэг.`:'Энэ тэмдэгт UTF-8 кодчилолд 1 байт эзэлнэ.'} Бит бол хамгийн бага нэгж: 0 эсвэл 1.</p>`)};
$('zoom').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,k=b.dataset.k;
 if(k==='l'){zl=i;zt=0;zc=0}else if(k==='t'){zt=i;zc=0}else zc=i;zoom();$(b.id).focus({preventScroll:true})});
zoom();
let cur=0,lang='js',pick=null,done=[];
try{const d=JSON.parse(localStorage.getItem('lessons-programming'));if(Array.isArray(d))done=d}catch(e){}
const les=()=>{const c=C[cur],ok=pick===c.k,n=C.filter(x=>done.includes(x.id)).length;
 $('score').textContent=`${n}/5 зөв хариулсан.`;
 $('steps').innerHTML=C.map((x,i)=>`<button id="s${i}" data-s="${i}" class="${done.includes(x.id)?'ok':''}" aria-current="${i===cur}">${x.n}</button>`).join('');
 $('les').innerHTML=`<div><h3>${c.n}</h3><p>${c.t}</p><div class="tabs" style="margin-top:18px"><button id="tjs" data-t="js" aria-pressed="${lang==='js'}">JavaScript</button><button id="tpy" data-t="py" aria-pressed="${lang==='py'}">Python</button></div><pre>${esc(c[lang])}</pre></div><div><h3>${c.q||'Дэлгэц дээр юу гарах вэ?'}</h3><div class="q">${c.a.map((a,i)=>`<button id="a${i}" data-a="${i}" class="${pick===i?(ok?'yes':'no'):''}">${a}</button>`).join('')}</div><p aria-live="polite">${pick===null?'':ok?'<strong>Зөв.</strong> '+c.w:'<strong>Буруу.</strong> Кодыг дээрээс нь мөр мөрөөр уншаад дахин сонгоорой.'}</p>${ok&&cur<4?'<button class="next" id="nx" data-s="'+(cur+1)+'">Дараагийнх: '+C[cur+1].n+'</button>':''}</div>`};
$('lessons').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.s){cur=+d.s;pick=null}else if(d.t)lang=d.t;else{pick=+d.a;if(pick===C[cur].k&&!done.includes(C[cur].id)){done.push(C[cur].id);try{localStorage.setItem('lessons-programming',JSON.stringify(done))}catch(x){}}}
 les();($(b.id)||$('s'+cur)).focus({preventScroll:true})});
les();
})();
