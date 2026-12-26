/* 6 дахь сэдэв «Вэб, апп хэрхэн бүтдэг вэ?»: дүр зургуудын логик (хөдөлгүүр нь stage.js). Бүх нэр, үнэ, ханш зохиомол жишээ */
const ORDERS = [['Бат', 'гутал', 8000], ['Сараа', 'талх', 1500], ['Дорж', 'цүнх', 6000], ['Номин', 'цай', 2500]];
const over = (x) => ORDERS.filter((o) => o[2] > x);
const API = [['Цаг агаар', 'хэм?', '-18', 'Гадаа -18 хэм'], ['Ханш', 'доллар?', '3500', '1 доллар: 3500 төгрөг'], ['Бусдын данс', 'Дорж, үлдэгдэл?', '403', 'Зөвшөөрөлгүй']];
const TRIP = ['Чи «Захиалах» товч дарна', 'Утсан дээрх код хүсэлт бэлдэнэ', 'Хүсэлт битүүд болж сервер рүү явна', 'Сервер шалгаад өгөгдлийн санд бичнэ', 'Хариу битүүд болж буцаж ирнэ', 'Дэлгэцийн пикселүүд солигдоно'];
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  let S, job = 0;
  const later = (ms, f) => { const id = job; setTimeout(() => { if (id === job) f(); }, ms); };

  const net = (c) => { $('net').setAttribute('class', c); };
  $('send').onclick = () => { job++; net(''); later(60, () => net('ask1')); later(900, () => net('ask1 busy')); later(1500, () => net('back')); later(2300, () => { net('back got'); S.say('Хүсэлт явж, хуудас буцаж ирлээ', true); }); };

  const on = new Set(); let hits = 0;
  const LAY = ['html', 'css', 'js'];
  const page = () => { all('#lay button').forEach((b, i) => press(b, on.has(LAY[i]))); $('mini').className = LAY.filter((x) => on.has(x)).join(' '); $('like').disabled = !on.has('html'); $('hits').textContent = hits; };
  all('#lay button').forEach((b, i) => { b.onclick = () => { if (!on.delete(LAY[i])) on.add(LAY[i]); page(); }; });
  $('like').onclick = () => { if (on.has('js')) hits++; page(); };

  $('rowsdb').innerHTML = ORDERS.map((o) => `<li>${o.map((x) => `<span>${x}</span>`).join('')}</li>`).join('');
  const find = () => { const x = +$('cut').value; $('cutv').textContent = x; all('#rowsdb li').forEach((r, i) => r.classList.toggle('on', ORDERS[i][2] > x)); };
  $('cut').oninput = find;

  let q = -1;
  const menu = () => { all('#menu button').forEach((b, i) => press(b, i === q)); $('req').textContent = q < 0 ? '' : API[q][1]; $('resp').textContent = q < 0 ? '' : API[q][2]; $('show').textContent = q < 0 ? '' : API[q][3]; };
  $('menu').innerHTML = API.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('');
  $('menu').onclick = (e) => { const i = e.target.dataset.i; if (i) { q = +i; menu(); } };

  let line = true;
  const wire = () => { $('duo').classList.toggle('off', !line); $('wifi').textContent = line ? 'Интернэтийг унтраах' : 'Интернэтийг асаах'; $('dw').textContent = line ? 'Шинэ мэдээ гарлаа' : 'Хуудас нээгдсэнгүй'; $('da').textContent = line ? 'Шинэ мэдээ гарлаа' : 'Нээгдлээ. Шинэ мэдээ алга'; };
  $('wifi').onclick = () => { line = !line; wire(); };

  let k = 0;
  $('trip').innerHTML = TRIP.map((t) => `<li>${t}</li>`).join('');
  const trip = () => { all('#trip li').forEach((x, i) => { x.classList.toggle('on', i === k - 1); x.classList.toggle('past', i < k - 1); }); $('step').textContent = k === 0 ? 'Захиалах' : k < 6 ? 'Дараагийн алхам' : 'Дахин үзэх'; };
  $('step').onclick = () => { k = k === 6 ? 0 : k + 1; trip(); };

  const reset = { hayag: () => net(''), gurav: () => { on.clear(); hits = 0; page(); }, ugugdul: () => { $('cut').value = 0; find(); }, api: () => { q = -1; menu(); }, apps: () => { line = true; wire(); }, zam: () => { k = 0; trip(); } };
  const ASK = {
    hayag: ['«Илгээх» дээр дараарай', '#send', () => undefined],
    gurav: ['Эхлээд HTML-ийг асаагаарай', () => (on.size === 3 ? '#like' : `#lay button:nth-child(${LAY.findIndex((x) => !on.has(x)) + 1})`), (t) => {
      if (hits) return `Товч ажиллаж байна: ${hits}. Үүнийг JavaScript хийлээ`;
      if (on.size === 3) return ['Гурвуулаа асаалттай. Одоо хуудсан дээрх товчийг дараарай', false];
      if (t.id === 'like') return ['Товч байгаа ч юу ч болохгүй. JavaScript хэрэгтэй', false];
      return on.has('css') && on.has('html') ? ['CSS: өнгө, хэлбэр орлоо. Одоо JavaScript', false] : on.has('html') ? ['HTML: үг, товч гарч ирлээ. Дараагийнхыг нь асаагаарай', false] : ['HTML байхгүй бол хуудас хоосон. HTML-ийг асаагаарай', false];
    }],
    ugugdul: ['Доорх гулсуурыг баруун тийш чирээрэй', '#cut', () => { const x = +$('cut').value, n = over(x).length; return n < 4 ? `«Үнэ > ${x}» гэж асуулаа. ${n} захиалга олдлоо` : ['Бүгд таарч байна. Цааш чирээрэй', false]; }],
    api: ['Цэснээс нэгийг сонгоорой', () => (q < 0 ? '#menu button:first-child' : '#menu button:last-child'), () => (q === 2 ? 'Өгсөнгүй. 403 гэдэг нь «чамд зөвшөөрөл алга»' : [`Хариу ирлээ: ${API[q][2]}. Одоо «Бусдын данс»-ыг асуугаад үзээрэй`, false])],
    apps: ['«Интернэтийг унтраах» дээр дараарай', '#wifi', () => (line ? null : 'Апп нээгдлээ, вэб нээгдсэнгүй. Шинэ мэдээ хоёуланд нь алга')],
    zam: ['«Захиалах» дээр дараарай', '#step', () => (k === 0 ? null : k === 6 ? '«Захиалга авлаа» гэж гарлаа. Бүх зам энэ' : [`${k}-р алхам. Дараагийнхыг үзээрэй`, false])],
  };
  S = Stage({ key: 'lessons-web', ask: ASK, tail: [[$('fin'), 'tugs']], prev: '/programming/san#hamaaral', next: '/programming/ai', enter: (s) => { job++; reset[s](); } });
  $('again').onclick = () => { location.href = '/programming#bit'; };
}
