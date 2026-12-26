/* 3 дахь сэдэв «Бараг бүх хэлэнд байдаг ойлголтууд»: дүр зургуудын логик (хөдөлгүүр нь stage.js) */
const GOODS = [['талх', 1500], ['сүү', 3200], ['өндөг', 900], ['цай', 2500]], FEE = 2000, FREE = 5000;
/* Мөр бүрийг энгийн үгээр: k мөр, n одоогийн niit, x нэмж буй үнэ */
const tell = ([k, n, x]) => ['sags: сонгосон үнүүд нэг жагсаалтад орлоо', 'niit хайрцагт эхлээд 0 хийлээ', `Жагсаалтаас дараагийн үнийг авлаа: ${x}`, `${n - x} дээр ${x} нэмээд ${n} боллоо`, `${n} нь 5000-аас бага уу? ${n < FREE ? 'Тийм' : 'Үгүй'}`, `Тиймээс хүргэлт нэмлээ: ${n - FEE} + ${FEE} = ${n}`, `Дэлгэцэд гаргалаа: ${n}`][k];
/* Сагсны код мөр мөрөөр: [мөрийн дугаар, niit, үнэ]. Мөр: 0 sags, 1 niit = 0, 2 for, 3 нэмэх, 4 if, 5 хүргэлт, 6 print */
const trace = (sags) => {
  const out = [[0, null], [1, 0]]; let n = 0;
  for (const x of sags) { out.push([2, n, x]); n += x; out.push([3, n, x]); }
  out.push([4, n]); if (n < FREE) { n += FEE; out.push([5, n]); } out.push([6, n]); return out;
};
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  const mark = (id, k) => [...$(id).children].forEach((x, i) => x.classList.toggle('on', i === k));

  const cold = () => { const t = +$('hem').value, on = t < 0; $('hemv').textContent = t; mark('ifc', on ? 1 : 3); $('hat').classList.toggle('on', on); };
  $('hem').oninput = cold;

  $('flock').innerHTML = '<img src="/img/sheep.png" alt="">'.repeat(24);
  const flock = () => { const n = +$('times').value; $('timesv').textContent = n; [...$('flock').children].forEach((x, i) => x.classList.toggle('on', i < n)); };
  $('times').oninput = flock;

  let at = -1;
  const shelf = () => { all('#shelf button').forEach((b, i) => { press(b, i === at); b.nextElementSibling.textContent = i === at ? i : ''; }); $('idx').textContent = at < 0 ? '?' : at; };
  $('shelf').innerHTML = GOODS.map(([n], i) => `<li><button data-i="${i}">${n}</button><span></span></li>`).join('');
  $('shelf').onclick = (e) => { const i = e.target.dataset.i; if (i) { at = +i; shelf(); } };

  let price = 0;
  const fn = () => { all('#fin button').forEach((b) => press(b, +b.dataset.v === price)); $('fa').textContent = $('fc').textContent = price || '?'; $('fb').textContent = price ? price + FEE : '?'; mark('fnc', price ? 2 : -1); };
  $('fin').onclick = (e) => { const v = e.target.dataset.v; if (v) { price = +v; fn(); } };

  let bag = new Set([0, 1]), step = -1;
  const sags = () => GOODS.filter((_, i) => bag.has(i)).map((x) => x[1]);
  $('goods').innerHTML = GOODS.map(([n, p], i) => `<button data-i="${i}">${n}<br>${p}</button>`).join('');
  const cart = () => { all('#goods button').forEach((b, i) => press(b, bag.has(i))); $('sagsv').textContent = sags().join(', '); const tr = trace(sags()), s = tr[step]; mark('allc', s ? s[0] : -1); $('tot').textContent = s?.[1] ?? '?'; $('run5').textContent = step < 0 ? 'Ажиллуулах' : step < tr.length - 1 ? 'Дараагийн мөр' : 'Дахин ажиллуулах'; };
  $('goods').onclick = (e) => { const i = e.target.dataset.i; if (!i) return; step = -1; if (!bag.delete(+i)) bag.add(+i); cart(); };
  $('run5').onclick = () => { step = step >= trace(sags()).length - 1 ? 0 : step + 1; cart(); };

  const reset = { nohtsol: () => { $('hem').value = 10; cold(); }, davtalt: () => { $('times').value = 1; flock(); }, jagsaalt: () => { at = -1; shelf(); }, funkts: () => { price = 0; fn(); }, niilbel: () => { bag = new Set([0, 1]); step = -1; cart(); } };
  const ASK = {
    nohtsol: ['Гулсуурыг зүүн тийш чирж, 0-ээс доош болгоорой', '#hem', () => { const t = +$('hem').value; return t < 0 ? `${t} бол 0-ээс бага. Тиймээс малгайтай` : [`${t} бол 0-ээс бага биш. Зүүн тийш чирээрэй`, false]; }],
    davtalt: ['Гулсуурыг баруун тийш чирээрэй', '#times', () => { const n = +$('times').value; return n < 6 ? ['Хонь нэмэгдэж байна. Цааш чирээрэй', false] : `${n} хонь. Код хоёр мөр хэвээр, зөвхөн тоо нь өөр`; }],
    jagsaalt: ['Эхний зүйл, «талх» дээр дараарай', () => (at < 0 ? '#shelf li:first-child button' : '#none'), () => (at === 2 ? 'Зөв. Гурав дахь зүйл боловч дугаар нь 2' : at === 0 ? ['Эхнийх нь 0 дугаар, 1 биш. Одоо 2 дугаартайг нь олоорой', false] : [`«${GOODS[at][0]}» бол ${at} дугаар. 2 дугаартайг нь олоорой`, false])],
    funkts: ['Нэг үнэ сонгож өгөөрэй', '[data-v="5000"]', () => `nemeh жорыг дуудлаа: ${price} өгөөд ${price + FEE} авлаа`],
    niilbel: ['«Ажиллуулах» дээр дараарай', '#run5', (t) => (t.id === 'run5' ? [tell(trace(sags())[step]), step === trace(sags()).length - 1] : ['Сагс өөрчлөгдлөө. «Ажиллуулах» дээр дараарай', false])],
  };
  Stage({ key: 'lessons-oilgolt', ask: ASK, tail: [], prev: '/programming/kod#anh', next: '/programming/hel', demo: { davtalt: ['times', 5] }, enter: (s) => reset[s]() });
}
