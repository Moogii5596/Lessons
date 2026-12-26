/* 1 дэх сэдэв «Компьютер юу ойлгодог вэ?»: дүр зургуудын логик. Дэлгэц солих, заавар, цонх нь stage.js-д.
   -1 нүүр, 0…8 алхам, «КОД»-ыг тайлах (#dec), нэрийн битийн зураг (#end). Бичсэн үг, зургийг хадгалахгүй */
const bin = (n) => n.toString(2).padStart(8, '0');
const bytes = (t) => [...new TextEncoder().encode(t)];
const sum = (n) => [128, 64, 32, 16, 8, 4, 2, 1].filter((v) => n & v).join(' + ') || '0';
const HEART = [102, 255, 255, 255, 126, 60, 24, 0];
/* Шуугиантай дохиог хамгийн ойрын түвшнээр унших. n түвшин, a шуугианы хэмжээ (0–1) */
const SENT = [3, 7, 1, 8, 5, 2, 9, 4, 0, 6], JIT = [.7, -.9, .5, -.6, 1, -.8, -.4, .95, .85, -.75];
const signal = (n, a) => SENT.map((d, i) => { const k = n === 2 ? d % 2 : d, v = Math.min(1, Math.max(0, k / (n - 1) + JIT[i] * a)); return { v, bad: Math.round(v * (n - 1)) !== k }; });
const letter = (v) => (v > 32 && v < 127 ? String.fromCharCode(v) : '');
if (typeof document !== 'undefined') {
  const { $, all, press } = Stage;
  const out = (k, t) => all(`[data-o=${k}]`).forEach((o) => { o.textContent = t; });

  $('art').innerHTML = bytes('КОД').flatMap((b) => [...bin(b)]).map((x, i) => `<i class="${x === '1' ? 'on' : ''}" style="--i:${i}"></i>`).join('');

  /* бит */
  let lamp = 0;
  const light = () => { press($('lamp'), !!lamp); $('lamp').textContent = lamp; $('lampt').textContent = lamp ? 'асаалттай' : 'унтраалттай'; };
  $('lamp').onclick = () => { lamp ^= 1; light(); }; light();

  /* шуугиан */
  const noise = () => {
    const a = $('noise').value / 100;
    for (const [n, id, e] of [[2, 'w2', 'e2'], [10, 'w10', 'e10']]) {
      const s = signal(n, a), y = (v) => 92 - v * 84, rx = 3.6 * Math.min(1, ($(id).clientHeight || 1) / ($(id).clientWidth || 1)), ry = rx * ($(id).clientWidth || 1) / ($(id).clientHeight || 1);
      $(id).innerHTML = Array.from({ length: n }, (_, k) => `<path d="M0 ${y(k / (n - 1))}H100" stroke="#111" stroke-width=".7" opacity=".5"/>`).join('') + s.map((p, i) => (p.bad ? `<rect x="${3 + i * 9.6}" y="${y(p.v) - 4}" width="8" height="8" fill="#111"/>` : `<ellipse cx="${7 + i * 9.6}" cy="${y(p.v)}" rx="${rx}" ry="${ry}" fill="#fff" stroke="#111"/>`)).join('');
      $(e).innerHTML = `<span>${n} сонголт</span><span>${s.filter((p) => p.bad).length} алдаа</span>`;
    }
  };
  $('noise').oninput = noise; addEventListener('resize', noise); noise();

  /* найман бит: тоо, үсэг, утга гурван дүр зурагт нэг ижил байт */
  let v = 5;
  all('.b8').forEach((b) => { b.innerHTML = [128, 64, 32, 16, 8, 4, 2, 1].map((w) => `<div><button data-w="${w}" aria-label="${w}-ын бит"></button><small>${w}</small></div>`).join(''); b.onclick = (e) => { const w = e.target.dataset.w; if (w) set(v ^ +w); }; });
  const set = (n) => {
    v = n; all('.b8 button').forEach((b) => { const on = !!(v & b.dataset.w); press(b, on); b.textContent = +on; });
    const c = letter(v); out('num', v); out('chr', c || '–');
    out('chrt', c ? `${v} дугаар` : v > 127 ? `${v}: ASCII жагсаалтад байхгүй` : v === 32 ? '32: хоосон зай' : v === 127 ? '127: устгах тэмдэгт' : `${v}: удирдах тэмдэгт`);
    $('gray').style.background = `rgb(${v},${v},${v})`;
  };
  $('plus').onclick = () => set((v + 1) % 256); $('clr').onclick = () => set(0); set(5);

  /* хослол */
  $('dots').innerHTML = '<i></i>'.repeat(256);
  const many = () => { const n = +$('n').value, c = 2 ** n; $('nn').textContent = n; $('nc').textContent = c; [...$('dots').children].forEach((d, i) => { d.className = i < c ? 'on' : ''; }); };
  $('n').oninput = many; many();

  /* бичвэр */
  const text = () => {
    const t = [...$('tx').value]; $('txo').textContent = '';
    for (const c of t) { const r = document.createElement('div'), b = document.createElement('b'), k = document.createElement('code'); b.textContent = c === ' ' ? '␣' : c; k.textContent = bytes(c).map(bin).join(' '); r.append(b, String(c.codePointAt(0)), k); $('txo').append(r); }
    const n = bytes($('tx').value).length; $('txs').textContent = `${t.length} тэмдэгт, ${n} байт, ${n * 8} бит`;
  };
  $('tx').oninput = text; text();

  /* зураг */
  let pic = [...HEART];
  $('px').innerHTML = pic.map((_, y) => Array.from({ length: 8 }, (_, x) => `<button data-y="${y}" data-x="${x}" aria-label="${y + 1}-р мөр, ${x + 1}-р нүд"></button>`).join('') + '<span></span>').join('');
  const draw = () => { all('#px button').forEach((b) => press(b, !!(pic[b.dataset.y] & (128 >> b.dataset.x)))); all('#px span').forEach((s, y) => { s.textContent = pic[y]; }); };
  $('px').onclick = (e) => { const { x, y } = e.target.dataset; if (y) { pic[y] ^= 128 >> x; draw(); } };
  $('inv').onclick = () => { pic = pic.map((r) => 255 - r); draw(); }; $('wipe').onclick = () => { pic = pic.map(() => 0); draw(); }; draw();

  /* өнгө: тайзыг бүхэлд нь будна */
  const RGB = [['r', 'Улаан', 20], ['g', 'Ногоон', 120], ['b', 'Цэнхэр', 200]], stage = $('stage');
  $('rgb').innerHTML = RGB.map(([i, n, x]) => `<div><label for="c${i}">${n}</label><input type="range" id="c${i}" min="0" max="255" value="${x}"><output id="o${i}"></output></div>`).join('');
  let now = '';
  const paint = () => {
    const c = RGB.map(([i]) => +$(`c${i}`).value); RGB.forEach(([i], k) => { $(`o${i}`).textContent = c[k]; }); $('hex').textContent = c.join(' · ');
    const lin = c.map((x) => (x / 255 <= .04045 ? x / 255 / 12.92 : ((x / 255 + .055) / 1.055) ** 2.4)), dark = lin[0] * .2126 + lin[1] * .7152 + lin[2] * .0722 < .179;
    if (now === 'col') { stage.style.setProperty('--st', `rgb(${c})`); stage.style.setProperty('--on', dark ? '#fff' : '#111'); } else { stage.style.removeProperty('--st'); stage.style.removeProperty('--on'); }
  };
  $('rgb').oninput = paint;

  /* Тайзны заавар: эхлээд юу хийхийг хэлж, дарах зүйлийг анивчуулна; хүрсний дараа юу болсныг хэлнэ.
     [заавар, анивчих зүйл, хариу]; хариу [бичиг, болсон уу] ч байж болно (stage.js) */
  const w = (...n) => n.map((x) => `[data-w="${x}"]`).join();
  let won = 0;
  const ASK = {
    bit: ['Тойрог дээр дараарай', '#lamp', () => (lamp ? 'Асаалаа. Энэ бол 1' : 'Унтраалаа. Энэ бол 0')],
    why: ['Доорх гулсуурыг баруун тийш чирээрэй', '#noise', () => { const b = signal(10, $('noise').value / 100).filter((p) => p.bad).length; return b ? `10 сонголттой нь ${b} удаа андуурлаа. 2-той нь андуурсангүй` : 'Одоохондоо алдаагүй. Цааш чирээрэй'; }],
    num: ['8, 4, 1-ийг дараад 13 гаргаарай', w(8, 4, 1), () => { if (v === 13) won = 1; return [v === 13 ? '8 + 4 + 1 = 13. Боллоо' : v ? `${sum(v)}${v & (v - 1) ? ` = ${v}` : ''}. 13 болгож үзээрэй` : 'Бүгд унтарсан: 0', won]; }],
    many: ['Доорх гулсуурыг баруун тийш чирээрэй', '#n', () => `${$('n').value} бит: ${2 ** $('n').value} өөр хослол`],
    let: ['32-ыг дараарай', w(32), () => (v === 97 ? 'A жижиг a боллоо. Ганц л бит солигдсон' : letter(v) ? `${v} дугаар бол ${letter(v)}` : `${v} дугаарт үсэг алга`)],
    text: ['Цагаан нүдэнд нэрээ бичээрэй', '#tx', () => ($('tx').value ? `${[...$('tx').value].length} тэмдэгт, ${bytes($('tx').value).length} байт` : 'Нэрээ бичээрэй')],
    pic: ['Нүднүүд дээр дарж будаарай', '#px [data-y="7"]', (t) => (t.dataset.y ? `${+t.dataset.y + 1}-р мөрийн тоо ${pic[t.dataset.y]} боллоо` : 'Найман тоо бүгд өөрчлөгдлөө')],
    col: ['Гурван гулсуурыг чирээрэй', '#rgb input', () => 'Дэвсгэр өөрчлөгдлөө. Гурван тоо нэг өнгө болов'],
    same: ['32-ыг дараарай', w(32), () => 'Нэг бит солиход гурвуулаа өөрчлөгдлөө'],
  };
  /* Нүүрний 48 нүдийг уншигч өөрөө тайлна: мөр = байт, хоёр мөр = нэг кирилл үсэг */
  const WORD = 'КОД', open = new Set();
  $('rows').innerHTML = [...WORD].map((c, n) => bytes(c).map((b, m) => `<button data-r="${n * 2 + m}" aria-label="${n * 2 + m + 1}-р мөр">${[...bin(b)].map((x) => `<i class="${x === '1' ? 'on' : ''}"></i>`).join('')}</button><span id="r${n * 2 + m}"></span>${m ? '' : `<b id="k${n}"></b>`}`).join('')).join('');
  const all6 = bytes(WORD), read = () => {
    all6.forEach((b, r) => { $(`r${r}`).textContent = open.has(r) ? b : '?'; });
    [...WORD].forEach((c, n) => { $(`k${n}`).textContent = open.has(n * 2) && open.has(n * 2 + 1) ? c : ''; });
    all('#rows button').forEach((b) => { const r = +b.dataset.r; b.classList.toggle('tap', !open.size && r < 2); });
  };
  $('rows').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, n = r >> 1; open.add(r); read();
    const both = open.has(n * 2) && open.has(n * 2 + 1), won = open.size === all6.length;
    $('dask').classList.toggle('done', both);
    $('daskt').textContent = won ? '«КОД». Чи 48 битийг өөрөө уншлаа' : both ? `${all6[n * 2]}, ${all6[n * 2 + 1]} хосоороо ${WORD[n]} үсгийг заана. Үлдсэнийг нь нээгээрэй` : `${sum(all6[r])} = ${all6[r]}. Одоо хосыг нь дараарай`;
  };
  read();
  $('dhow').onclick = () => { $('moret').innerHTML = '<h2>48 нүдийг яаж уншдаг вэ?</h2><p>Нэг мөр бол найман бит, өөрөөр хэлбэл нэг байт. Хар нүд бол 1, хоосон нүд бол 0. Хар нүднүүдийн үнийг (128, 64, 32 гэх мэт) нэмэхэд мөрийн тоо гарна.</p><p>Кирилл үсэг UTF-8 дүрмээр хоёр байт эзэлдэг. Тиймээс хоёр мөрийг хосоор нь уншина, хооронд нь нэмдэггүй. Зургаан мөр, гурван үсэг.</p>'; $('more').showModal(); };

  /* Нэрийн битийн зураг. Нэр хадгалагдахгүй, илгээгдэхгүй; «хадгалах» нь зөвхөн утсанд нь PNG татна */
  const nameArt = () => {
    const t = [...$('nm').value.toUpperCase()].filter((c) => c.trim()); $('nmo').textContent = '';
    for (const c of t) { const d = document.createElement('div'), g = document.createElement('span'); g.innerHTML = bytes(c).flatMap((b) => [...bin(b)]).map((x) => `<i class="${x === '1' ? 'on' : ''}"></i>`).join(''); d.append(g, c); $('nmo').append(d); }
    $('save').hidden = !t.length; return t;
  };
  $('nm').oninput = nameArt; nameArt();
  $('save').onclick = () => {
    const rows = nameArt().flatMap((c) => bytes(c)), s = 90, gap = 12, w = 8 * (s + gap) + 88, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = w; c.height = rows.length * (s + gap) + 88; x.fillStyle = '#ff4a1c'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = x.fillStyle = '#111'; x.lineWidth = 6;
    rows.forEach((b, r) => [...bin(b)].forEach((v, k) => { const a = 50 + k * (s + gap), d = 50 + r * (s + gap); if (v === '1') x.fillRect(a, d, s, s); else x.strokeRect(a + 3, d + 3, s - 6, s - 6); }));
    c.toBlob((b) => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'minii-ner-bitees.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); });
  };

  const S = Stage({
    key: 'lessons-book', ask: ASK, first: $('top'), tail: [[$('dec'), 'kod'], [$('end'), 'ner']], next: '/programming/kod',
    demo: { why: ['noise', 12], many: ['n', 2] },
    enter: (s) => { now = s; if (s === 'num') { won = 0; set(0); } if (s === 'let' || s === 'same') set(65); paint(); },
  });
  if (S.old > 0) $('start').textContent = 'Үргэлжлүүлэх';
  $('start').onclick = () => S.go(Math.max(S.old, 0)); $('again').onclick = () => S.go(0); $('dnext').onclick = $('goon').onclick = () => S.go(S.at() + 1);
}
