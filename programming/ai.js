/* 7 дахь сэдэв, «AI ашиглан хөгжүүлэх» чиглэлийн эхнийх: «Хиймэл оюун хаанаас эхэлсэн бэ?» (хөдөлгүүр нь stage.js).
   Бүх яриа бэлэн жишээ: жинхэнэ AI дуудахгүй, юу ч илгээхгүй */
/* ELIZA маягийн дүрмүүд: [үг, дүрмийн бичиг, хариу]. Эхний таарсан нь ажиллана */
const RULES = [[/^Би (.+) байна$/, '«Би … байна»', (m) => `Яагаад ${m[1]} байна вэ?`], [/ээж|аав/i, '«ээж», «аав»', () => 'Гэр бүлийнхээ тухай ярина уу'], [/./, 'бусад бүх үг', () => 'Цааш яриарай']];
const answer = (s) => { const i = RULES.findIndex((r) => r[0].test(s)); return [i, RULES[i][2](s.match(RULES[i][0]))]; };
const SAID = ['Би ядарч байна', 'Ээж утасдсангүй', 'Өнөөдөр цас орлоо'];
/* Зураг, нэр, шовх чихтэй юу, муур уу */
const PETS = [['cat', 'муур', 1, 1], ['dog', 'нохой', 0, 0], ['fox', 'үнэг', 1, 0], ['owl', 'шар шувуу', 1, 0]];
const YEARS = [[1950, 'Тьюрингийн асуулт'], [1956, '«Хиймэл оюун» нэртэй болов'], [1966, 'ELIZA хүнтэй ярив'], [1974, 'Эхний «өвөл»'], [1987, 'Хоёр дахь «өвөл»'], [1997, 'Шатрын аваргыг ялав'], [2012, 'Зураг таних том үсрэлт'], [2022, 'ChatGPT гарав']];
const TELL = ['Улаан товч хий', 'Том болго', 'Дарахад баярлалаа гэж хэл'];
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  let pick = -1;
  const guess = () => all('#two button').forEach((b, i) => { press(b, i === pick); b.lastElementChild.textContent = pick < 0 ? '' : i ? 'машин' : 'хүн'; });
  all('#two button').forEach((b, i) => { b.onclick = () => { pick = i; guess(); }; });

  let said = -1;
  $('said').innerHTML = SAID.map((x, i) => `<button data-i="${i}">${x}</button>`).join('');
  $('rules').innerHTML = RULES.map((r) => `<li>${r[1]}</li>`).join('');
  const talk = () => { const a = said < 0 ? [-1, '…'] : answer(SAID[said]); all('#said button').forEach((b, i) => press(b, i === said)); all('#rules li').forEach((x, i) => x.classList.toggle('on', i === a[0])); $('elz').textContent = a[1]; };
  $('said').onclick = (e) => { const i = e.target.dataset.i; if (i) { said = +i; talk(); } };

  let way = 0;
  $('pets').innerHTML = PETS.map(([f, n]) => `<li><img src="/img/${f}.png" alt="${n}"><b></b></li>`).join('');
  const pets = () => { all('#pets li').forEach((x, i) => { const [, , ear, cat] = PETS[i], g = way === 1 ? ear : cat; x.className = way && g !== cat ? 'bad' : ''; x.lastElementChild.textContent = way ? (g ? 'муур' : 'муур биш') : '?'; }); $('way').textContent = way === 0 ? '«Шовх чихтэй бол муур»' : way === 1 ? 'Дүрэм: шовх чихтэй бол муур' : 'Олон зураг үзэж сурсан'; $('teach').textContent = ['Дүрмээр шалгах', 'Зургаар сургах', 'Дахин үзэх'][way]; };
  $('teach').onclick = () => { way = (way + 1) % 3; pets(); };

  $('past').innerHTML = YEARS.map(([y, n]) => `<li><b>${y}</b><span>${n}</span></li>`).join('');
  const past = () => { const y = +$('when').value; $('whenv').textContent = y; all('#past li').forEach((x, i) => x.classList.toggle('on', YEARS[i][0] <= y)); return YEARS.filter((x) => x[0] <= y); };
  $('when').oninput = past;

  let told = 0, thanks = false;
  const line = () => `<button${told ? ` style="background: red${told > 1 ? '; font-size: 30px' : ''}"` : ''}${told > 2 ? ' onclick="alert(\'Баярлалаа\')"' : ''}>Дар</button>`;
  const made = () => { all('#tells button').forEach((b, i) => { press(b, i < told); b.disabled = i > told; }); $('src').textContent = told ? line() : '…'; $('res').className = `r${told}`; $('res').hidden = !told; $('resn').textContent = thanks ? 'Баярлалаа' : ''; };
  $('tells').innerHTML = TELL.map((x, i) => `<button data-i="${i}">${x}</button>`).join('');
  $('tells').onclick = (e) => { const i = e.target.dataset.i; if (i && +i === told) { told++; made(); } };
  $('res').onclick = () => { if (told > 2) thanks = true; made(); };

  const reset = { toglool: () => { pick = -1; guess(); }, eliza: () => { said = -1; talk(); }, jishee: () => { way = 0; pets(); }, jil: () => { $('when').value = 1948; past(); }, heleeree: () => { told = 0; thanks = false; made(); } };
  const ASK = {
    toglool: ['Аль нь машин бэ? Таагаад дараарай', '#two button', () => `${pick ? 'Таалаа' : 'Андуурлаа'}. Доод талынх нь машин`],
    eliza: ['Нэг өгүүлбэр сонгож хэлээрэй', '#said button:first-child', () => (answer(SAID[said])[0] === 2 ? 'Таарах үг олдсонгүй. Бэлэн үгээ хэллээ' : 'Ойлгоогүй. Үгийг нь таниад дүрмээ дагалаа')],
    jishee: ['«Дүрмээр шалгах» дээр дараарай', '#teach', () => (way === 1 ? ['Үнэг, шар шувуу хоёрыг муур гэлээ. «Зургаар сургах» дээр дар', false] : way === 2 ? 'Дүрэм бичсэнгүй, жишээ үзүүллээ' : null)],
    jil: ['Гулсуурыг баруун тийш чирээрэй', '#when', () => { const b = past(), l = b[b.length - 1]; return l ? [`${l[0]}: ${l[1]}`, b.length === YEARS.length] : ['Эхлэл хараахан болоогүй. Цааш чирээрэй', false]; }],
    heleeree: ['AI-д хэлэх эхний хүсэлтээ дараарай', () => (told < 3 ? `#tells button:nth-child(${told + 1})` : '#res'), () => (thanks ? 'Гурван өгүүлбэрээр ажилладаг товч боллоо' : told > 2 ? ['Код бэлэн. Одоо товчоо өөрөө дарж шалгаарай', false] : told ? ['Код өөрчлөгдлөө. Дараагийн хүсэлтээ дараарай', false] : null)],
  };
  const S = Stage({ key: 'lessons-ai', ask: ASK, tail: [[$('fin'), 'tuuh']], prev: '/programming/web#tugs', demo: { jil: ['when', 10] }, enter: (s) => reset[s]() });
  $('again').onclick = () => S.go(0);
}
