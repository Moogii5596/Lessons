/* 4 дэх сэдэв «Яагаад ийм олон хэл байдаг вэ?»: дүр зургуудын логик (хөдөлгүүр нь stage.js) */
const JOBS = [
  ['Вэб хуудас', 'JavaScript', 'Хуудас үзүүлдэг программ (Chrome, Safari) энэ хэлийг шууд ойлгодог'],
  ['Утасны апп', 'Kotlin, Swift', 'Kotlin нь Android, Swift нь iPhone утсанд зориулагдсан'],
  ['Хиймэл оюун', 'Python', 'Энэ ажлын бэлэн код хамгийн ихтэй хэлнүүдийн нэг'],
  ['Том тоглоом', 'C++, C#', 'Хурдан ажилладаг. Алдартай тоглоом бүтээгчид ашигладаг'],
  ['Угаалгын машин', 'C', 'Дотор нь жижигхэн, сул компьютер бий. C түүнд ч багтана'],
];
const SAME = [['Python', 'print("Сайн уу")'], ['JavaScript', 'console.log("Сайн уу");'], ['Ruby', 'puts "Сайн уу"'], ['C', '#include <stdio.h>\n\nint main(void) {\n  printf("Сайн уу");\n  return 0;\n}']];
const NEAR = [['Процессорын заавар', 'mov eax, 5\nadd eax, 3', 'Процессорын аль нүдийг ашиглахыг хүртэл чи заана'], ['C', 'int a = 5 + 3;', 'Нүдийг өөрөө сонгоно. Хайрцагт бүхэл тоо орно (int) гэдгийг чи хэлнэ'], ['Python', 'a = 5 + 3', 'Чи зөвхөн юу хийхийг хэлнэ. Бусдыг нь хэл өөрөө зохицуулна']];
const BORN = [[1957, 'Fortran', 'эрдэмтдийн тооцоо'], [1972, 'C', 'компьютерыг удирдах үндсэн программ'], [1983, 'C++', 'том, хурдан программ'], [1991, 'Python', 'уншихад амар код'], [1995, 'JavaScript', 'хөдөлгөөнтэй вэб хуудас'], [2009, 'Go', 'олон хүнд зэрэг үйлчлэх программ'], [2014, 'Swift', 'iPhone утасны апп']];
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  const pick = (id, xs) => { $(id).innerHTML = xs.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join(''); };
  let job = -1, lang = 0, seen = new Set();
  pick('jobs', JOBS); pick('langs', SAME);
  const work = () => { all('#jobs button').forEach((b, i) => press(b, i === job)); $('jl').textContent = job < 0 ? '?' : JOBS[job][1]; $('jw').textContent = job < 0 ? '' : JOBS[job][2]; };
  $('jobs').onclick = (e) => { const i = e.target.dataset.i; if (i) { job = +i; work(); } };
  const say = () => { all('#langs button').forEach((b, i) => press(b, i === lang)); $('same').textContent = SAME[lang][1]; };
  $('langs').onclick = (e) => { const i = e.target.dataset.i; if (i) { lang = +i; seen.add(lang); say(); } };
  const near = () => { const [n, c, w] = NEAR[$('near').value]; $('nn1').textContent = n; $('nc1').textContent = c; $('nw').textContent = w; };
  $('near').oninput = near;
  $('born').innerHTML = BORN.map(([y, n, w]) => `<li><b>${y}</b><b>${n}</b><span>${w}</span></li>`).join('');
  const born = () => { const y = +$('year').value; $('yearv').textContent = y; all('#born li').forEach((x, i) => x.classList.toggle('on', BORN[i][0] <= y)); return BORN.filter((x) => x[0] <= y); };
  $('year').oninput = born;

  const reset = { ajil: () => { job = -1; work(); }, bichleg: () => { lang = 0; seen = new Set([0]); say(); }, oir: () => { $('near').value = 0; near(); }, on: () => { $('year').value = 1955; born(); } };
  const ASK = {
    ajil: ['Хийх ажлаа сонгоорой', '#jobs button:first-child', () => `${JOBS[job][0]}: ихэвчлэн ${JOBS[job][1]}`],
    bichleg: ['Өөр хэл дээр дараарай', () => `#langs button:nth-child(${SAME.findIndex((_, i) => !seen.has(i)) + 1})`, () => (seen.size < 3 ? [`${SAME[lang][0]}: бичлэг өөр, дэлгэц дээр ижил. Өөр хэл дарж үзээрэй`, false] : `${seen.size} хэл, нэг л утга: дэлгэцэд «Сайн уу» гарга`)],
    oir: ['Гулсуурыг баруун тийш чирээрэй', '#near', () => ($('near').value < 2 ? [`${NEAR[$('near').value][0]}. Цааш баруун тийш чирээрэй`, false] : 'Нэг л ажил. Гэхдээ чиний хэлэх зүйл цөөрлөө')],
    on: ['Гулсуурыг баруун тийш чирж, он жилээр яваарай', '#year', () => { const b = born(), l = b[b.length - 1]; return !l ? ['Fortran хараахан гараагүй. Цааш чирээрэй', false] : [`${l[0]}: ${l[1]}. Хэрэгцээ: ${l[2]}`, b.length === BORN.length]; }],
  };
  Stage({ key: 'lessons-hel', ask: ASK, tail: [], prev: '/programming/oilgolt#niilbel', next: '/programming/san', demo: { on: ['year', 8] }, enter: (s) => reset[s]() });
}
