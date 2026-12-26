/* «Программчлал». Хуудас гүйхгүй: дэлгэцүүд -1 нүүр, 0…8 алхам (.st), 9 «КОД»-ыг тайлах (#dec), 10 нэрийн битийн зураг (#end); go(i) нэг хөдөлгөөнөөр солино.
   Алхам бүр тайзан дээр өөрийн дүр зургийг (.sc, data-s) асаана.
   localStorage «lessons-book»: {s: зогссон алхам}. Бичсэн үг, зургийг хадгалахгүй */
const bin = (n) => n.toString(2).padStart(8, '0');
const bytes = (t) => [...new TextEncoder().encode(t)];
const sum = (n) => [128, 64, 32, 16, 8, 4, 2, 1].filter((v) => n & v).join(' + ') || '0';
const HEART = [102, 255, 255, 255, 126, 60, 24, 0];
/* Шуугиантай дохиог хамгийн ойрын түвшнээр унших. n түвшин, a шуугианы хэмжээ (0–1) */
const SENT = [3, 7, 1, 8, 5, 2, 9, 4, 0, 6], JIT = [.7, -.9, .5, -.6, 1, -.8, -.4, .95, .85, -.75];
const signal = (n, a) => SENT.map((d, i) => { const k = n === 2 ? d % 2 : d, v = Math.min(1, Math.max(0, k / (n - 1) + JIT[i] * a)); return { v, bad: Math.round(v * (n - 1)) !== k }; });
const letter = (v) => (v > 32 && v < 127 ? String.fromCharCode(v) : '');
if (typeof document !== 'undefined') {
  const $ = (i) => document.getElementById(i), all = (q) => [...document.querySelectorAll(q)], press = (b, on) => b.setAttribute('aria-pressed', on);
  const out = (k, t) => all(`[data-o=${k}]`).forEach((o) => { o.textContent = t; });
  let mem = {}; try { mem = JSON.parse(localStorage.getItem('lessons-book')) || {}; } catch {}
  const keep = () => { try { localStorage.setItem('lessons-book', JSON.stringify(mem)); } catch {} };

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
      $(e).innerHTML = `<span>${n} түвшин</span><span>${s.filter((p) => p.bad).length} алдаа</span>`;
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
    const c = RGB.map(([i]) => +$(`c${i}`).value); RGB.forEach(([i], k) => { $(`o${i}`).textContent = c[k]; }); $('hex').textContent = `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
    const lin = c.map((x) => (x / 255 <= .04045 ? x / 255 / 12.92 : ((x / 255 + .055) / 1.055) ** 2.4)), dark = lin[0] * .2126 + lin[1] * .7152 + lin[2] * .0722 < .179;
    if (now === 'col') { stage.style.setProperty('--st', `rgb(${c})`); stage.style.setProperty('--on', dark ? '#fff' : '#111'); } else { stage.style.removeProperty('--st'); stage.style.removeProperty('--on'); }
  };
  $('rgb').oninput = paint;

  /* дэлгэц солих */
  const steps = all('.st'), scenes = all('.sc'), at = (s) => steps.findIndex((x) => x.dataset.s === s), name = (i) => steps[i].querySelector('h2').textContent;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('seg').innerHTML = steps.map(() => '<i></i>').join('');
  $('tl').innerHTML = steps.map((_, i) => `<li><button data-i="${i}"></button></li>`).join(''); $('tl').insertAdjacentHTML('beforeend', `<li><button data-i="${steps.length}"></button></li><li><button data-i="${steps.length + 1}"></button></li>`); all('#tl button').forEach((b, i) => { b.textContent = i < steps.length ? name(i) : ['48 нүдийг өөрөө унших', 'Нэрээ битээр бичих'][i - steps.length]; });
  /* Тайзны заавар: эхлээд юу хийхийг хэлж, дарах зүйлийг анивчуулна; хүрсний дараа юу болсныг хэлнэ.
     [заавар, анивчих зүйл, хариу] */
  const w = (...n) => n.map((x) => `[data-w="${x}"]`).join();
  const ASK = {
    bit: ['Тойрог дээр дараарай', '#lamp', () => (lamp ? 'Асаалаа. Энэ бол 1' : 'Унтраалаа. Энэ бол 0')],
    why: ['Доорх гулсуурыг баруун тийш чирээрэй', '#noise', () => { const b = signal(10, $('noise').value / 100).filter((p) => p.bad).length; return b ? `10 түвшин ${b} удаа андуурлаа. 2 түвшин андуурсангүй` : 'Одоохондоо алдаагүй. Цааш чирээрэй'; }],
    num: ['8, 4, 1-ийг дараад 13 гаргаарай', w(8, 4, 1), () => (v === 13 ? '8 + 4 + 1 = 13. Боллоо' : v ? `${sum(v)}${v & (v - 1) ? ` = ${v}` : ''}. 13 болгож үзээрэй` : 'Бүгд унтарсан: 0')],
    many: ['Доорх гулсуурыг баруун тийш чирээрэй', '#n', () => `${$('n').value} бит: ${2 ** $('n').value} өөр хослол`],
    let: ['32-ыг дараарай', w(32), () => (v === 97 ? 'A жижиг a боллоо. Ганц л бит солигдсон' : letter(v) ? `${v} дугаар бол ${letter(v)}` : `${v} дугаарт үсэг алга`)],
    text: ['Цагаан нүдэнд нэрээ бичээрэй', '#tx', () => ($('tx').value ? `${[...$('tx').value].length} тэмдэгт, ${bytes($('tx').value).length} байт` : 'Нэрээ бичээрэй')],
    pic: ['Нүднүүд дээр дарж будаарай', '#px [data-y="7"]', (t) => (t.dataset.y ? `${+t.dataset.y + 1}-р мөрийн тоо ${pic[t.dataset.y]} боллоо` : 'Найман тоо бүгд өөрчлөгдлөө')],
    col: ['Гурван гулсуурыг чирээрэй', '#rgb input', () => 'Дэвсгэр өөрчлөгдлөө. Гурван тоо, нэг өнгө'],
    same: ['32-ыг дараарай', w(32), () => 'Нэг бит солиход гурвуулаа өөрчлөгдлөө'],
  };
  const ring = () => { all('.tap').forEach((x) => x.classList.remove('tap')); if (!ASK[now].t) all(`.sc.on :is(${ASK[now][1]})`).forEach((x) => { if (x.getAttribute('aria-pressed') !== 'true') x.classList.add('tap'); }); };
  const ask = () => { ASK[now].t = 0; $('ask').classList.remove('done'); $('askt').textContent = ASK[now][0]; ring(); };
  const did = (e) => {
    const c = e.target.closest('.sc button,.sc input'); if (!c || (e.type === 'click' && c.matches('input'))) return;
    demo = 0; const a = ASK[now], part = now === 'num' && v !== 13 && !a.won; if (v === 13) a.won = 1;
    a.t = !part; $('askt').textContent = a[2](c); $('ask').classList.toggle('done', !part); ring();
  };
  stage.addEventListener('click', did); stage.addEventListener('input', did);
  /* Гулсуур өөрөө нэг хөдөлж, чирдэг зүйл гэдгээ харуулна */
  let demo = 0;
  const show = (s) => {
    demo = 0; const r = { why: 'noise', many: 'n' }[s]; if (!r || calm) return;
    const el = $(r), from = +el.value, by = r === 'n' ? 2 : 12, id = (demo = performance.now());
    const tick = (t) => { if (demo !== id) return; const k = (t - id - 700) / 1500; if (k > 0) { el.value = k < 1 ? from + by * Math.sin(Math.PI * k) : from; el.oninput(); } if (k < 1) requestAnimationFrame(tick); else demo = 0; };
    requestAnimationFrame(tick);
  };
  stage.addEventListener('pointerdown', () => { demo = 0; });

  const enter = (s) => {
    if (s === now) return; now = s; const i = at(s);
    scenes.forEach((x) => { const on = x.dataset.s === s; x.classList.toggle('on', on); x.inert = !on; });
    [...$('seg').children].forEach((x, k) => x.classList.toggle('on', k <= i)); $('seg').setAttribute('aria-label', `${steps.length} санаанаас ${i + 1} дэх нь`);
    all('#tl button').forEach((b, k) => b.setAttribute('aria-current', k === i));
    if (s === 'num') set(0); if (s === 'let' || s === 'same') set(65); paint(); ask(); show(s);
  };
  let seen = -2; const TAIL = [$('dec'), $('end')], HASH = ['kod', 'ner'], LAST = steps.length + TAIL.length - 1, side = (el, d) => { el.classList.toggle('up', d < 0); el.classList.toggle('dn', d > 0); el.inert = d !== 0; };
  /* Бичвэр багтаагүй бол (том үсэг, маш жижиг дэлгэц) л дотроо гүйнэ */
  const fit = () => [...steps, $('top'), ...TAIL].forEach((x) => { x.classList.remove('over'); x.classList.toggle('over', x.scrollHeight > x.clientHeight + 2); });
  const go = (i) => {
    i = Math.max(-1, Math.min(LAST, i)); if (i === seen) return; seen = i;
    const k = Math.max(0, Math.min(steps.length - 1, i)), tail = i - steps.length;
    side($('top'), i < 0 ? 0 : -1); TAIL.forEach((x, n) => side(x, n - tail)); $('b1').inert = i < 0 || tail >= 0;
    steps.forEach((x, n) => { side(x, n - k); if (n === k) x.scrollTop = 0; });
    if (document.activeElement !== document.body) document.activeElement?.blur();
    enter(steps[k].dataset.s);
    if (i >= 0 && tail < 0) { mem = { s: steps[i].dataset.s }; keep(); }
    history.replaceState(null, '', i < 0 ? location.pathname + location.search : `#${tail >= 0 ? HASH[tail] : steps[i].dataset.s}`);
  };
  const fromHash = () => { const h = location.hash.slice(1).replace(/^s-/, ''); const t = HASH.indexOf(h); go(t < 0 ? at(h) : steps.length + t); /* хаягийн нэр ямар ч id-тай таарахгүй: таарвал хөтөч өөрөө гүйлгэнэ */ };
  const old = at(mem.s); if (old > 0) $('start').textContent = 'Үргэлжлүүлэх';
  $('start').onclick = () => go(Math.max(old, 0)); $('again').onclick = () => go(0); $('next').onclick = () => go(seen + 1);

  /* Нэг шудрах, хулганы дугуйны нэг хөдөлгөөн = нэг дэлгэц. d: 1 цааш, -1 буцах */
  const busy = () => document.querySelector('dialog[open]');
  const inner = (el, d) => { for (let x = el; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 2 && (d > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 2 : x.scrollTop > 2)) return true; return false; };
  let from = null;
  addEventListener('touchstart', (e) => { const p = e.touches[0]; from = e.touches.length === 1 && !busy() && !e.target.closest('input[type=text]') ? [p.clientX, p.clientY, e.target] : null; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!from) return; if (e.touches.length > 1) { from = null; return; }
    const dx = e.touches[0].clientX - from[0], dy = from[1] - e.touches[0].clientY;
    if (Math.abs(dx) > 10 && from[2].closest('input')) { from = null; return; } /* гулсуур чирж байна */
    if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    const d = Math.sign(dy), el = from[2]; from = null; if (!inner(el, d)) go(seen + d);
  }, { passive: true });
  let sum0 = 0, last = 0, held = false;
  addEventListener('wheel', (e) => {
    if (busy() || e.ctrlKey || inner(e.target, e.deltaY)) return;
    const t = performance.now(); if (t - last > 140) { sum0 = 0; held = false; } last = t; if (held) return;
    sum0 += e.deltaY * (e.deltaMode ? 30 : 1); if (Math.abs(sum0) > 24) { held = true; go(seen + Math.sign(sum0)); }
  }, { passive: true });
  addEventListener('keydown', (e) => {
    if (busy() || e.target.matches('input') || e.altKey || e.ctrlKey || e.metaKey) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0);
    if (d) { e.preventDefault(); go(seen + d); }
  });

  /* Бичвэр дээр дарвал цааш; «Гүнзгий» бүтэн дэлгэцийн цонхоор */
  $('txt').onclick = (e) => {
    const s = e.target.closest('.st'); if (!s) return; e.preventDefault();
    if (!e.target.closest('.more')) return go(seen + 1);
    $('moret').innerHTML = s.querySelector('.deep').innerHTML; $('more').showModal();
  };
  $('mshut').onclick = () => $('more').close();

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
    $('daskt').textContent = won ? '«КОД». Чи 48 битийг өөрөө уншлаа' : both ? `${all6[n * 2]} ба ${all6[n * 2 + 1]} нийлээд ${WORD[n]}. Үлдсэнийг нь нээгээрэй` : `${sum(all6[r])} = ${all6[r]}. Одоо хосыг нь дараарай`;
  };
  read(); $('dnext').onclick = () => go(seen + 1);
  $('dhow').onclick = () => { $('moret').innerHTML = '<h2>48 нүдийг яаж уншдаг вэ?</h2><p>Нэг мөр бол найман бит, өөрөөр хэлбэл нэг байт. Хар нүд бол 1, хоосон нүд бол 0. Хар нүднүүдийн үнийг (128, 64, 32 гэх мэт) нэмэхэд мөрийн тоо гарна.</p><p>Кирилл үсэг UTF-8 дүрмээр хоёр байт эзэлдэг. Тиймээс хоёр мөр нийлж нэг үсэг болно: зургаан мөр, гурван үсэг.</p>'; $('more').showModal(); };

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

  const toc = $('toc'); for (const b of ['toc0', 'toc1', 'toc2']) $(b).onclick = () => toc.showModal();
  $('shut').onclick = () => toc.close(); toc.onclick = (e) => { if (e.target === toc) toc.close(); };
  $('tl').onclick = (e) => { const i = e.target.dataset.i; if (i) { toc.close(); go(+i); } };
  addEventListener('hashchange', fromHash); addEventListener('resize', fit); fromHash(); fit(); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('live'))); document.fonts?.ready.then(fit);
}
