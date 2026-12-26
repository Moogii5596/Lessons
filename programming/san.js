/* 5 дахь сэдэв «Framework, сан, хэрэгсэл»: дүр зургуудын логик (хөдөлгүүр нь stage.js) */
/* 3×3 нүдэн дээрх шооны цэгүүд */
const DICE = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  let v = 0;
  $('die').innerHTML = '<i></i>'.repeat(9);
  const die = () => { [...$('die').children].forEach((x, i) => x.classList.toggle('on', !!v && DICE[v - 1].includes(i))); };
  $('roll').onclick = () => { const was = v; do v = 1 + Math.floor(Math.random() * 6); while (v === was); die(); };

  const rooms = new Set();
  const house = () => all('#house button').forEach((b, i) => { press(b, rooms.has(i)); b.lastElementChild.textContent = rooms.has(i) ? 'чиний код' : 'хоосон'; });
  all('#house button').forEach((b, i) => { b.onclick = () => { rooms.add(i); house(); }; });

  let sent = false;
  const give = () => { $('desk').classList.toggle('sent', sent); $('give').textContent = sent ? 'Буцаах' : 'Хэрэглэгчид өгөх'; };
  $('give').onclick = () => { sent = !sent; give(); };

  let gone = -1;
  const tower = () => { all('#tower button').forEach((b, i) => { b.classList.toggle('gone', i === gone); b.classList.toggle('fell', gone >= 0 && i < gone); b.disabled = gone >= 0; }); $('fix').hidden = gone < 0; };
  all('#tower button').forEach((b, i) => { b.onclick = () => { gone = i; tower(); }; });
  $('fix').onclick = () => { gone = -1; tower(); };

  const reset = { belen: () => { v = 0; die(); }, araas: () => { rooms.clear(); house(); }, heregsel: () => { sent = false; give(); }, hamaaral: () => { gone = -1; tower(); } };
  const ASK = {
    belen: ['«Шоо хаях» дээр дараарай', '#roll', () => `${v} буулаа. Санамсаргүй тоо яаж гаргахыг чи бичээгүй, сан хийлээ`],
    araas: ['Хоосон өрөө бүр дээр дараарай', () => '#house button[aria-pressed=false]', () => (rooms.size < 3 ? [`${rooms.size} өрөөнд чиний код орлоо. Үлдсэнийг нь дараарай`, false] : 'Аль өрөөг хэзээ ашиглахыг framework шийднэ')],
    heregsel: ['«Хэрэглэгчид өгөх» дээр дараарай', '#give', () => (sent ? 'Хэрэгсэл үлдлээ. Хэрэглэгчид программ л очно' : null)],
    hamaaral: ['Хамгийн доод талын жижиг санг дарж ав', '#tower button:last-of-type', () => (gone < 0 ? null : gone === 0 ? 'Дээд талынх нь унасан ч бусад нь хэвээр' : gone === 3 ? 'Өчүүхэн сан алга болоход дээрх гурав нь нурлаа' : `Дээр нь байсан ${gone} хэсэг нурлаа. Доорх нь хэвээр`)],
  };
  Stage({ key: 'lessons-san', ask: ASK, tail: [], prev: '/programming/hel#on', next: '/programming/web', enter: (s) => reset[s]() });
}
