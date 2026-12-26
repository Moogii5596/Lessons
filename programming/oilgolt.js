/* 3 дахь сэдэв «Бараг бүх хэлэнд байдаг ойлголтууд»: дүр зургуудын логик (хөдөлгүүр нь stage.js) */
const GOODS = [['талх', 1500], ['сүү', 3200], ['өндөг', 900], ['цай', 2500]], FEE = 2000, FREE = 5000;
/* Сагсны код мөр мөрөөр: [мөрийн дугаар, niit]. Мөр: 0 sags, 1 niit = 0, 2 for, 3 нэмэх, 4 if, 5 хүргэлт, 6 print */
const trace = (sags) => {
  const out = [[0, null], [1, 0]]; let n = 0;
  for (const x of sags) { out.push([2, n]); n += x; out.push([3, n]); }
  out.push([4, n]); if (n < FREE) { n += FEE; out.push([5, n]); } out.push([6, n]); return out;
};
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  let S, job = 0;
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
  const fn = () => { all('#fin button').forEach((b) => press(b, +b.dataset.v === price)); $('fa').textContent = price || '?'; $('fb').textContent = price ? price + FEE : '?'; mark('fnc', price ? 1 : -1); };
  $('fin').onclick = (e) => { const v = e.target.dataset.v; if (v) { price = +v; fn(); } };

  let bag = new Set([0, 1]);
  const sags = () => GOODS.filter((_, i) => bag.has(i)).map((x) => x[1]);
  $('goods').innerHTML = GOODS.map(([n, p], i) => `<button data-i="${i}">${n}<br>${p}</button>`).join('');
  const cart = () => { all('#goods button').forEach((b, i) => press(b, bag.has(i))); $('sagsv').textContent = sags().join(', '); mark('allc', -1); $('tot').textContent = '?'; };
  $('goods').onclick = (e) => { const i = e.target.dataset.i; if (!i) return; job++; if (!bag.delete(+i)) bag.add(+i); cart(); };
  $('run5').onclick = () => {
    const id = ++job, tr = trace(sags());
    tr.forEach(([k, n], i) => setTimeout(() => { if (id !== job) return; mark('allc', k); $('tot').textContent = n ?? '?'; if (i === tr.length - 1) S.say(tr.some((x) => x[0] === 5) ? `5000-аас бага байсан тул хүргэлт нэмэгдлээ: ${n}` : `5000 хүрсэн тул хүргэлт үнэгүй: ${n}`, true); }, 200 + i * 420));
  };

  const reset = { nohtsol: () => { $('hem').value = 10; cold(); }, davtalt: () => { $('times').value = 1; flock(); }, jagsaalt: () => { at = -1; shelf(); }, funkts: () => { price = 0; fn(); }, niilbel: () => { bag = new Set([0, 1]); cart(); } };
  const ASK = {
    nohtsol: ['Гулсуурыг зүүн тийш чирж, 0-ээс доош болгоорой', '#hem', () => { const t = +$('hem').value; return t < 0 ? `${t} бол 0-ээс бага. Тиймээс малгайтай` : [`${t} бол 0-ээс бага биш. Зүүн тийш чирээрэй`, false]; }],
    davtalt: ['Гулсуурыг баруун тийш чирээрэй', '#times', () => { const n = +$('times').value; return n < 6 ? ['Хонь нэмэгдэж байна. Цааш чирээрэй', false] : `${n} хонь. Код хоёр мөр хэвээр, зөвхөн тоо нь өөр`; }],
    jagsaalt: ['Эхний зүйл, «талх» дээр дараарай', '#shelf li:first-child button', () => (at === 0 ? 'Эхнийх нь 0 дугаар, 1 биш' : `«${GOODS[at][0]}» бол ${at} дугаар. Эхний зүйлээс хэдэн алхам зайтайг заана`)],
    funkts: ['Нэг үнэ сонгож өгөөрэй', '[data-v="5000"]', () => `${price} өгсөн, ${price + FEE} буцаж ирлээ. Жор нь нэг л удаа бичигдсэн`],
    niilbel: ['«Ажиллуулах» дараад мөр мөрөөр нь дагаарай', '#run5', (t) => (t.id === 'run5' ? undefined : ['Сагс өөрчлөгдлөө. «Ажиллуулах» дээр дараарай', false])],
  };
  S = Stage({ key: 'lessons-oilgolt', ask: ASK, tail: [], prev: '/programming/kod#anh', next: '/programming/hel', demo: { davtalt: ['times', 5] }, enter: (s) => { job++; reset[s](); } });
}
