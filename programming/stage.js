/* «Программчлал»-ын нийтлэг хөдөлгүүр. Хуудас гүйхгүй: нэг шудрах, дугуй, сум, бичвэр дээр дарах = нэг дэлгэц.
   Алхам бүр (.st, data-s) тайзан дээр (#stage) өөрийн дүр зургийг (.sc, data-s) асаана.
   Зогссон газар localStorage[key] = {s}. Өөр юу ч хадгалахгүй. */
const TOPICS = [
  { url: '/programming', t: 'Компьютер юу ойлгодог вэ?', s: [['bit', 'Компьютер ганцхан зүйл мэддэг: тийм, үгүй'], ['why', 'Яагаад арав биш, хоёр гэж?'], ['num', 'Найман бит нийлээд тоо болно'], ['many', 'Нэг бит нэмэхэд боломж хоёр дахин өснө'], ['let', 'Үсэг бол тохиролцсон дугаар'], ['text', 'Кирилл үсэгт хоёр байт хэрэгтэй'], ['pic', 'Зураг бол будсан, будаагүй нүд'], ['col', 'Өнгө бол гурван тоо'], ['same', 'Битүүд өөрсдөө ямар ч утгагүй'], ['kod', '48 нүдийг өөрөө унших'], ['ner', 'Нэрээ битээр бичих']] },
  { url: '/programming/kod', t: 'Код гэж юу вэ?', s: [['jor', 'Код бол жор шиг заавар'], ['yag', 'Компьютер яг хэлснийг хийнэ'], ['mor', 'Нэг мөр код юунаас бүтдэг вэ?'], ['hurv', 'Код битүүд болж хувирна'], ['aldaa', 'Алдаа гэж юу вэ, яаж олдог вэ?'], ['anh', 'Анхны кодоо өөрчлөөрэй']] },
  { url: '/programming/oilgolt', t: 'Бараг бүх хэлэнд байдаг ойлголтууд', s: [['nohtsol', 'Нөхцөл: хэрэв ийм бол'], ['davtalt', 'Давталт: нэг зааврыг олон удаа'], ['jagsaalt', 'Жагсаалт: олон зүйл, нэг нэр'], ['funkts', 'Функц: нэр өгсөн жор'], ['niilbel', 'Дөрвүүлээ нийлээд программ болно']] },
  { url: '/programming/hel', t: 'Яагаад ийм олон хэл байдаг вэ?', s: [['ajil', 'Ажил бүрд өөр багаж'], ['bichleg', 'Утга нэг, бичлэг өөр'], ['oir', 'Машинд ойр уу, хүнд ойр уу?'], ['on', 'Шинэ хэрэгцээ, шинэ хэл']] },
  { url: '/programming/san', t: 'Framework, сан, хэрэгсэл', s: [['belen', 'Сан: бэлэн жорын цуглуулга'], ['araas', 'Framework: бэлэн араг яс'], ['heregsel', 'Хэрэгсэл: кран шиг'], ['hamaaral', 'Бэлэн код бас эрсдэлтэй']] },
  { url: '/programming/web', t: 'Вэб, апп хэрхэн бүтдэг вэ?', s: [['hayag', 'Хаяг бичихэд юу болдог вэ?'], ['gurav', 'Хуудас гурван давхраатай'], ['ugugdul', 'Өгөгдлийн сан: мартдаггүй дэвтэр'], ['api', 'API: программ хоорондын цэс'], ['apps', 'Апп, вэб хоёрын ялгаа'], ['zam', 'Нэг товч дарахад'], ['tugs', 'Чи бүтэн зургийг харлаа']] },
  { url: '/programming/ai', g: 'AI ашиглан хөгжүүлэх', t: 'Хиймэл оюун хаанаас эхэлсэн бэ?', s: [['toglool', 'Машин сэтгэж чадах уу?'], ['eliza', 'Анхны ярьдаг машин: дүрэм'], ['jishee', 'Дүрэм биш, жишээ'], ['jil', 'Нэг шөнийн дотор гараагүй'], ['heleeree', 'Одоо чи монголоор хэлнэ'], ['tuuh', 'Дүрмээс жишээ рүү']] },
];

/* o: key; ask {нэр: [заавар, анивчих зүйл (сонгогч эсвэл функц), хариу(товч)]}; first нүүр (байхгүй байж болно);
   tail [[элемент, хаягийн нэр]…]; demo {нэр: [гулсуурын id, хэмжээ]}; enter(нэр); prev, next хөрш сэдвийн хаяг.
   Хариу: бичиг (болсон), [бичиг, болсон уу], null (заавраа дахин харуулна), undefined (хөдөлгөөн дуусахад say хэлнэ) */
const Stage = (o) => {
  const { $, all } = Stage, stage = $('stage'), ch = document.querySelector('.ch'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const steps = all('.st'), scenes = all('.sc'), tail = o.tail, at = (s) => steps.findIndex((x) => x.dataset.s === s), MIN = o.first ? -1 : 0, LAST = steps.length + tail.length - 1;
  let mem = {}; try { mem = JSON.parse(localStorage.getItem(o.key)) || {}; } catch {}
  let now = '', seen = -2, demo = 0, told = false;

  document.body.insertAdjacentHTML('beforeend', `<dialog id="toc" aria-labelledby="tt"><div><div class="h"><h2 id="tt">Сэдвүүд</h2><button id="shut">Хаах</button></div>${TOPICS.map((p) => `${p.g ? `<p class="way">${p.g}</p>` : ''}<h3>${p.t}</h3><ol class="tl">${p.s.map(([k, n]) => `<li><a href="${p.url}#${k}" data-k="${k}">${n}</a></li>`).join('')}</ol>`).join('')}<h3>Жагсаалтаар</h3><p><a href="/programming/lavlah">Хэлнүүд: 23 хэл, framework, сангийн мод</a></p><p style="margin-top:12px"><a href="/">Миний хичээл рүү буцах</a></p></div></dialog><dialog id="more" aria-label="Гүнзгий тайлбар"><div><div id="moret" style="display:grid;gap:14px"></div><button id="mshut">Буцах</button></div></dialog>`);
  $('seg').innerHTML = steps.map(() => '<i></i>').join('');

  /* заавар ба хариу */
  const ring = () => { all('.sc .tap').forEach((x) => x.classList.remove('tap')); if (told) return; const q = o.ask[now][1]; const f = typeof q === 'function'; all(`.sc.on :is(${f ? q() : q})`).forEach((x) => { if (f || x.getAttribute('aria-pressed') !== 'true') x.classList.add('tap'); }); };
  const say = (t, ok) => { told = ok; $('askt').textContent = t; $('ask').classList.toggle('done', !!ok); ring(); };
  const did = (e) => {
    const c = e.target.closest('.sc button,.sc input'); if (!c || (e.type === 'click' && c.matches('input'))) return;
    demo = 0; const r = o.ask[now][2](c); if (r === undefined) return; if (r === null) say(o.ask[now][0], false); else if (Array.isArray(r)) say(r[0], !!r[1]); else say(r, true);
  };
  stage.addEventListener('click', did); stage.addEventListener('input', did); stage.addEventListener('pointerdown', () => { demo = 0; });
  /* Гулсуур өөрөө нэг хөдөлж, чирдэг зүйл гэдгээ харуулна */
  const show = (s) => {
    demo = 0; const d = (o.demo || {})[s]; if (!d || calm) return;
    const el = $(d[0]), from = +el.value, id = (demo = performance.now());
    const tick = (t) => { if (demo !== id) return; const k = (t - id - 700) / 1500; if (k > 0) { el.value = k < 1 ? from + d[1] * Math.sin(Math.PI * k) : from; el.oninput(); } if (k < 1) requestAnimationFrame(tick); else demo = 0; };
    requestAnimationFrame(tick);
  };
  const enter = (s) => {
    if (s === now) return; now = s; const i = at(s);
    scenes.forEach((x) => { const on = x.dataset.s === s; x.classList.toggle('on', on); x.inert = !on; });
    [...$('seg').children].forEach((x, k) => x.classList.toggle('on', k <= i)); $('seg').setAttribute('aria-label', `${steps.length} санаанаас ${i + 1} дэх нь`);
    if (o.enter) o.enter(s); say(o.ask[s][0], false); show(s);
  };

  /* дэлгэц солих */
  const side = (el, d) => { el.classList.toggle('up', d < 0); el.classList.toggle('dn', d > 0); el.inert = d !== 0; };
  /* Бичвэр багтаагүй бол (том үсэг, маш жижиг дэлгэц) л дотроо гүйнэ */
  const fit = () => [...steps, ...(o.first ? [o.first] : []), ...tail.map((x) => x[0])].forEach((x) => { x.classList.remove('over'); x.classList.toggle('over', x.scrollHeight > x.clientHeight + 2); });
  const go = (i) => {
    if (i > LAST && o.next) { location.href = o.next; return; }
    if (i < MIN && o.prev && seen !== -2) { location.href = o.prev; return; }
    i = Math.max(MIN, Math.min(LAST, i)); if (i === seen) return; seen = i;
    const k = Math.max(0, Math.min(steps.length - 1, i)), t = i - steps.length;
    if (o.first) side(o.first, i < 0 ? 0 : -1); tail.forEach((x, n) => side(x[0], n - t)); ch.inert = i < 0 || t >= 0;
    steps.forEach((x, n) => { side(x, n - k); if (n === k) x.scrollTop = 0; });
    if (document.activeElement !== document.body) document.activeElement?.blur();
    enter(steps[k].dataset.s); const h = i < 0 ? '' : t >= 0 ? tail[t][1] : steps[i].dataset.s;
    if (i >= 0 && t < 0) { mem = { s: h }; try { localStorage.setItem(o.key, JSON.stringify(mem)); } catch {} }
    all('#toc [data-k]').forEach((a) => a.setAttribute('aria-current', a.dataset.k === h && a.pathname === location.pathname));
    history.replaceState(null, '', h ? `#${h}` : location.pathname + location.search);
  };
  /* хаягийн нэр ямар ч id-тай таарахгүй: таарвал хөтөч өөрөө гүйлгэнэ */
  const fromHash = () => { const h = location.hash.slice(1).replace(/^s-/, ''), t = tail.findIndex((x) => x[1] === h); go(t < 0 ? at(h) : steps.length + t); };

  /* d: 1 цааш, -1 буцах */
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
  let sum = 0, last = 0, held = false;
  addEventListener('wheel', (e) => {
    if (busy() || e.ctrlKey || inner(e.target, e.deltaY)) return;
    const t = performance.now(); if (t - last > 140) { sum = 0; held = false; } last = t; if (held) return;
    sum += e.deltaY * (e.deltaMode ? 30 : 1); if (Math.abs(sum) > 24) { held = true; go(seen + Math.sign(sum)); }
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
  $('mshut').onclick = () => $('more').close(); $('next').onclick = () => go(seen + 1);
  const toc = $('toc'); all('[data-toc]').forEach((b) => { b.onclick = () => { toc.showModal(); toc.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' }); }; });
  $('shut').onclick = () => toc.close(); toc.onclick = (e) => { if (e.target === toc || e.target.closest('[data-k]')) toc.close(); };

  const old = at(mem.s);
  addEventListener('hashchange', fromHash); addEventListener('resize', fit); fromHash(); fit();
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('live'))); document.fonts?.ready.then(fit);
  return { go, say, old, at: () => seen };
};
Stage.$ = (i) => document.getElementById(i);
Stage.all = (q) => [...document.querySelectorAll(q)];
Stage.press = (b, on) => b.setAttribute('aria-pressed', on);
