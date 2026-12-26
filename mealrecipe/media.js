/* Бодит зураг, бичлэг. Хоолны зураг photo/<id>.jpg (эх сурвалж, лиценз credits.js-ийн PHOTO-д), алхмын бичлэг clip/<нэр>.mp4 + .jpg.
   Зураггүй хоолонд art.js-ийн зурсан зураг гарна. Бичлэг нь үйлдлийг харуулсан ерөнхий бичлэг, тухайн хоолных биш */
const CLIPS='batter boil clock crepe deepfry dough egg fryegg greens kettle knead meat milk mince oven ovenpizza pot pour rice roll salad sauce season shak soup steak stir stirveg veg'.split(' ');
const photo=(r,big)=>PHOTO[r.id]?`<img src="/mealrecipe/photo/${r.id}.jpg" alt="${big?r.n:''}" width="800" height="534" ${big?'':'loading="lazy"'} decoding="async">`:pic(r);
/* Алхамд тохирох бичлэгийн нэр. pinch, steam: бичлэг биш зураг (PHOTO._pinch, _steam); serve: хоолны өөрийнх нь зураг */
const clip=(s,r)=>{const h=(...a)=>a.some(x=>s.i.some(i=>i[0]===x)),raw=h('beef','mutton','mince','liver','breast','thigh','rib','sausage'),n=r.s.indexOf(s),later=r.s.slice(0,n).some(p=>p.sc==='boil'||p.sc==='cover');
 switch(s.sc){
 case'knead':case'roll':return s.sc;
 case'rest':return h('borts','glass')||r.k==='salad'?'clock':'dough';
 case'chop':return h('cabbage')&&!raw?'greens':h('beef','liver','sausage')||/Мах/.test(s.h)?'meat':'veg';
 case'mix':return h('mince')?'mince':h('breast')||/дарна/.test(s.h)?'meat':r.k==='salad'?'salad':h('egg')?'egg':h('tomato')?'sauce':'batter';
 case'pour':return'pour';
 case'season':return r.k==='salad'?'salad':'season';
 case'fry':return r.id==='omelette'||r.k==='bread'&&r.id!=='boortsog'?'crepe':h('egg')?'fryegg':r.k==='fry'||r.id==='boortsog'?'deepfry':'steak';
 case'stir':return h('tomato')?'sauce':raw||/[Мм]ах|лгээ|ахиа|Их гал/.test(s.h)?'stir':'stirveg';
 case'boil':return h('tea')?'kettle':h('milk')?'milk':h('tomato')?'sauce':r.k==='soup'&&n>0&&later||r.k==='cup'&&n>2||h('tofu')?'soup':'boil';
 case'cover':return h('rice')?'rice':h('egg')?'shak':h('tomato','beans')?'sauce':'pot';
 case'steam':return r.k==='dump'?'':'pot';
 case'oven':return r.k==='pizza'?'ovenpizza':'oven'}
 return''};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const film=(s,r)=>{const c=clip(s,r),p='/mealrecipe/clip/'+c;
 if(c)return still?`<img src="${p}.jpg" alt="">`:`<video src="${p}.mp4" poster="${p}.jpg" muted loop autoplay playsinline disablepictureinpicture tabindex="-1" aria-hidden="true"></video>`;
 if(PHOTO['_'+s.sc])return`<img class="zoom" src="/mealrecipe/photo/_${s.sc}.jpg" alt="">`;
 return s.sc==='serve'&&PHOTO[r.id]?photo(r,true).replace('<img','<img class="zoom"'):scene(s,r)};
/* Зохиогчийн нэр, лиценз: CC зураг бүр дээр заавал */
const by=k=>{const p=PHOTO[k];return p?`Зураг: <a href="${p[3]}" target="_blank" rel="noopener">${p[0]}</a>, ${p[2]?`<a href="${p[2]}" target="_blank" rel="noopener">${p[1]}</a>`:p[1]}`:''};
