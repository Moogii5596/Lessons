/* «Программчлал» ном, 1-р бүлгийн хөдөлдөг зургууд. Юу ч хадгалахгүй, илгээхгүй */
const bin = (n) => n.toString(2).padStart(8, '0');
const bytes = (t) => [...new TextEncoder().encode(t)];
const sum = (n) => [128, 64, 32, 16, 8, 4, 2, 1].filter((v) => n & v).join(' + ') || '0';
const HEART = [102, 255, 255, 255, 126, 60, 24, 0];
if (typeof document !== 'undefined') {
  const $ = (i) => document.getElementById(i), press = (b, on) => b.setAttribute('aria-pressed', on);
  const num = (n) => n.toString().replace(/\B(?=(\d{3})+$)/g, ' ');
  $('art').innerHTML = bytes('НОМ').flatMap((b) => [...bin(b)]).map((x) => `<i class="${x === '1' ? 'on' : ''}"></i>`).join('');

  let lamp = 0;
  const light = () => { press($('lamp'), !!lamp); $('lamp').textContent = lamp; $('lampt').textContent = lamp ? 'Асаалттай: хүчдэл өндөр, бит нь 1' : 'Унтраалттай: хүчдэл нам, бит нь 0'; };
  $('lamp').onclick = () => { lamp ^= 1; light(); }; light();

  let v = 5;
  $('b8').innerHTML = [128, 64, 32, 16, 8, 4, 2, 1].map((w) => `<div><button data-w="${w}" aria-label="${w}-ийн орон"></button><small>${w}</small></div>`).join('');
  const eight = () => { $('b8').querySelectorAll('button').forEach((b) => { const on = !!(v & b.dataset.w); press(b, on); b.textContent = +on; }); $('b8n').textContent = v; $('b8s').textContent = `${sum(v)} = ${v}`; };
  $('b8').onclick = (e) => { const w = e.target.dataset.w; if (w) { v ^= +w; eight(); } };
  $('plus').onclick = () => { v = (v + 1) % 256; eight(); }; $('clr').onclick = () => { v = 0; eight(); }; eight();

  const many = () => { const n = +$('n').value, c = 2 ** n; $('nn').textContent = n; $('nc').textContent = num(c); $('nl').innerHTML = n < 6 ? Array.from({ length: c }, (_, i) => `<span>${i.toString(2).padStart(n, '0')}</span>`).join('') : `<span>${'0'.repeat(n)}</span>-ээс <span>${'1'.repeat(n)}</span> хүртэл`; };
  $('n').oninput = many; many();

  const text = () => {
    const t = [...$('tx').value]; $('txo').textContent = '';
    for (const c of t) { const r = document.createElement('div'), a = document.createElement('b'), u = document.createElement('span'), k = document.createElement('code'); a.textContent = c === ' ' ? '␣' : c; u.textContent = c.codePointAt(0); k.textContent = bytes(c).map(bin).join(' '); r.append(a, u, k); $('txo').append(r); }
    const n = bytes($('tx').value).length; $('txs').textContent = `${t.length} тэмдэгт, ${n} байт, ${n * 8} бит`;
  };
  $('tx').oninput = text; text();

  let pic = [...HEART];
  $('px').innerHTML = pic.map((_, y) => Array.from({ length: 8 }, (_, x) => `<button data-y="${y}" data-x="${x}" aria-label="${y + 1}-р мөр, ${x + 1}-р нүд"></button>`).join('') + '<span></span>').join('');
  const draw = () => { $('px').querySelectorAll('button').forEach((b) => press(b, !!(pic[b.dataset.y] & (128 >> b.dataset.x)))); $('px').querySelectorAll('span').forEach((s, y) => { s.textContent = pic[y]; }); };
  $('px').onclick = (e) => { const { x, y } = e.target.dataset; if (y) { pic[y] ^= 128 >> x; draw(); } };
  $('heart').onclick = () => { pic = [...HEART]; draw(); }; $('inv').onclick = () => { pic = pic.map((r) => 255 - r); draw(); }; $('wipe').onclick = () => { pic = pic.map(() => 0); draw(); }; draw();

  const RGB = [['r', 'Улаан', 255], ['g', 'Ногоон', 74], ['b', 'Цэнхэр', 28]];
  $('rgb').innerHTML = RGB.map(([i, n, x]) => `<label for="c${i}">${n}: <output id="o${i}"></output></label><input type="range" id="c${i}" min="0" max="255" value="${x}">`).join('');
  const color = () => { const c = RGB.map(([i]) => +$(`c${i}`).value); RGB.forEach(([i], k) => { $(`o${i}`).textContent = `${c[k]} (${bin(c[k])})`; }); $('sw').style.background = `rgb(${c})`; $('hex').textContent = `3 байт: ${c.join(', ')}. Вэб кодод: #${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`; };
  $('rgb').oninput = color; color();

  const M = [['65', 'Тоо гэж уншвал: 64 + 1 = 65'], ['A', 'Үсэг гэж уншвал: 65 дугаартай латин A'], ['', 'Өнгө гэж уншвал: 255-аас 65-ын хүчтэй, бараан саарал']];
  const mean = (m) => { $('ms').querySelectorAll('button').forEach((b) => press(b, +b.dataset.m === m)); $('mean').textContent = M[m][0]; $('mean').style.background = m === 2 ? 'rgb(65,65,65)' : ''; $('mt').textContent = M[m][1]; };
  $('ms').onclick = (e) => { if (e.target.dataset.m) mean(+e.target.dataset.m); }; mean(0);
}
