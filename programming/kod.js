/* 2 дахь сэдэв «Код гэж юу вэ?»: дүр зургуудын логик. Дэлгэц солих, заавар, цонх нь stage.js-д.
   Төгсгөл (#try): нэр, насаа өөрчилж үзэх код. Бичсэн нэр хадгалагдахгүй, илгээгдэхгүй */
const byte = (n) => n.toString(2).padStart(8, '0');
/* x86: mov eax, n = B8 n 00 00 00; add eax, 3 = 83 C0 03 */
const machine = (n) => [0xB8, n, 0, 0, 0, 0x83, 0xC0, 3];
const flips = (a, b) => [...byte(a ^ b)].filter((x) => x === '1').length;
const acc = (n) => `${n}-${['ийг', 'ийг', 'ыг', 'ыг', 'ийг', 'ыг', 'г', 'г', 'ыг', 'ийг'][n % 10]}`;
/* Хаалга 4 алхмын зайд, хана 5 дахь нүдний ард */
const DOOR = 4, WALL = 5;
const walk = (n) => (n < DOOR ? `${n} гэсэн, ${n} алхлаа. Хаалганд ${DOOR - n} дутлаа. Тоог нь засаарай` : n === DOOR ? '4 гэсэн, 4 алхлаа. Хаалган дээр ирлээ' : n === WALL ? '5 гэсэн, 5 алхлаа. Хаалгыг өнгөрчихлөө. Тоог нь засаарай' : `${n} гэсэн тул хананд мөргөлөө. Тоог нь засаарай`);
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  let S, job = 0;
  const later = (ms, f) => { const id = job; setTimeout(() => { if (id === job) f(); }, ms); };

  /* жор: хоёр мөр, хоёр дараалал */
  let swapped = false, tried = false;
  const lines = () => { all('#two2 span').forEach((x, i) => { x.textContent = (i === 0) !== swapped ? 'Оймс өмс' : 'Гутал өмс'; x.parentElement.classList.remove('run'); }); $('foot').setAttribute('class', ''); };
  $('swap').onclick = () => { job++; swapped = !swapped; lines(); };
  $('run1').onclick = () => {
    job++; lines(); const li = all('#two2 li'), wear = swapped ? ['shoe', 'late'] : ['sock', 'shoe'];
    wear.forEach((w, i) => later(150 + i * 750, () => { li.forEach((x, k) => x.classList.toggle('run', k === i)); $('foot').classList.add(w); }));
    later(1500, () => { li.forEach((x) => x.classList.remove('run')); if (swapped) S.say('Гутал дээгүүр оймс! Үгс нь ижил, дараалал л өөр', true); else { tried = true; S.say('Зөв өмслөө. Одоо «Байрыг нь солих» дээр дараарай', false); } });
  };

  /* яг хэлснийг */
  let far = 3;
  const place = (k, hit) => { $('bot').style.setProperty('--k', k); $('bot').classList.toggle('hit', !!hit); };
  const setFar = (n) => { job++; far = Math.max(1, Math.min(6, n)); $('far').textContent = far; place(0); };
  $('less').onclick = () => setFar(far - 1); $('more1').onclick = () => setFar(far + 1);
  $('run2').onclick = () => {
    job++; place(0); const end = Math.min(far, WALL);
    for (let k = 1; k <= end; k++) later(k * 330, () => place(k));
    if (far > WALL) later((end + 1) * 330, () => place(WALL, true));
    later((far + 1) * 330 + 120, () => S.say(walk(far), far === DOOR));
  };

  /* нэг мөр */
  const PART = { une: 'une: хайрцгийн нэр. «Үнэ» гэдгийг латинаар бичсэн', '=': '=: баруун талынхыг зүүн талын хайрцагт хий', 1500: '1500: нэг талхны үнэ', '*': '*: үржих тэмдэг', 3: '3: хэдэн талх авсан бэ' }, got = new Set();
  const box = () => { all('#line button').forEach((b) => press(b, got.has(b.dataset.p))); const n = got.size === 5; $('boxv').textContent = n ? '4500' : ''; $('boxn').textContent = got.has('une') ? 'une' : '?'; $('box').classList.toggle('full', n); };
  $('line').onclick = (e) => { const p = e.target.dataset.p; if (p) { got.add(p); box(); } };

  /* орчуулга */
  let level = 0, num = 5, was = 5;
  $('mc').innerHTML = machine(5).map(() => `<div>${'<i></i>'.repeat(8)}</div>`).join('');
  const code = () => {
    $('num5').textContent = num; $('asm1').textContent = `${acc(num)} ав`;
    machine(num).forEach((b, r) => [...$('mc').children[r].children].forEach((c, k) => c.classList.toggle('on', byte(b)[k] === '1')));
    $('tr').dataset.level = level; $('go4').hidden = level > 1; $('dn4').disabled = level < 2 || num === 0; $('up4').disabled = level < 2 || num === 9;
  };
  $('go4').onclick = () => { level = Math.min(2, level + 1); code(); };
  const turn = (d) => { was = num; num = Math.max(0, Math.min(9, num + d)); code(); };
  $('dn4').onclick = () => turn(-1); $('up4').onclick = () => turn(1);

  /* алдаа */
  let look = new Set(), fixed = false;
  const bug = () => {
    all('#bug button').forEach((b, i) => { const on = look.has(i); press(b, on); b.lastElementChild.textContent = on ? [4500, 2000, fixed ? 6500 : 2500][i] : '?'; });
    $('sign').textContent = fixed ? '+' : '-'; $('sum').textContent = fixed ? 6500 : 2500; $('bugw').classList.toggle('ok', fixed);
  };
  let act = '';
  all('#bug button').forEach((b, i) => { b.onclick = () => { act = i < 2 ? i : look.has(2) ? 'fix' : 2; if (act === 'fix') fixed = true; look.add(i); bug(); }; });

  const reset = {
    jor: () => { swapped = tried = false; lines(); }, yag: () => setFar(3), mor: () => { got.clear(); box(); },
    hurv: () => { level = 0; num = was = 5; code(); }, aldaa: () => { look = new Set(); fixed = false; bug(); },
  };
  /* [заавар, анивчих зүйл, хариу]; хариу байхгүй (undefined) бол хөдөлгөөн дуусахад S.say хэлнэ */
  const ASK = {
    jor: ['«Ажиллуулах» дээр дараарай', () => (tried && !swapped ? '#swap' : '#run1'), (t) => (t.id === 'swap' ? ['Мөрүүд байраа сольлоо. «Ажиллуулах» дээр дараарай', false] : undefined)],
    yag: ['«Ажиллуулах» дараад хаалганд хүрэхийг нь хараарай', () => ($('ask').dataset.run ? (far < DOOR ? '#more1' : far > DOOR ? '#less' : '#run2') : '#run2'), (t) => { if (t.id === 'run2') { $('ask').dataset.run = 1; return undefined; } return [`Заавар одоо: ${far} алх. «Ажиллуулах» дээр дараарай`, false]; }],
    mor: ['Таван хэсэг дээр нэг нэгээр нь дараарай', () => { const b = all('#line button').find((x) => !got.has(x.dataset.p)); return b ? `[data-p="${b.dataset.p}"]` : '#none'; }, (t) => (got.size === 5 ? '1500-г 3-аар үржүүлээд une хайрцагт хийлээ: 4500' : [PART[t.dataset.p], false])],
    hurv: ['«Орчуулах» дээр дараарай', () => (level < 2 ? '#go4' : '#up4'), (t) => (t.id === 'go4' ? [level === 1 ? 'Процессорын мэддэг хоёр жижиг заавар боллоо. Дахин дараарай' : 'Битүүд боллоо. Одоо + дээр дарж тоогоо өөрчлөөрэй', false] : `Кодод ${was}-ын оронд ${num} гэсэн. ${flips(was, num)} бит солигдлоо`)],
    aldaa: ['Мөр бүр дээр дарж, хариуг нь шалгаарай', () => `#bug li:nth-child(${!look.has(0) ? 1 : !look.has(1) ? 2 : 3}) button`, () => (fixed ? 'Хасахыг нэмэх болголоо: 6500. Алдааг олоод засчихлаа' : [['1500 × 3 = 4500. Энэ мөр зөв', '2000. Энэ мөр ч зөв', 'Нэмэх ёстой байтал хасчихаж. Дахин дарж засаарай'][act], false])],
  };

  /* төгсгөл: кодоо өөрчлөх */
  const mine = () => { $('nasv').textContent = $('nas').value; $('o1').textContent = `Сайн уу, ${$('ner1').value}`; $('o2').textContent = `100 хүртэл ${100 - $('nas').value} жил`; };
  $('ner1').oninput = $('nas').oninput = mine; mine();

  S = Stage({ key: 'lessons-kod', ask: ASK, tail: [[$('try'), 'anh']], prev: '/programming#ner', next: '/programming/oilgolt', enter: (s) => { job++; delete $('ask').dataset.run; reset[s](); } });
  $('again').onclick = () => S.go(0); $('goon').onclick = () => S.go(S.at() + 1);
}
