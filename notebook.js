/* «Миний дэвтэр» (таблет): сурсан үсэг, үг бүрд мөртэй хуудас. Зураас IndexedDB-д, зөвхөн энэ төхөөрөмж дээр.
   Хуудас 1000 × 700 нэгж: дэлгэц эргэхэд бичсэн нь байрандаа үлдэнэ.
   Бичиж байгаа ноорог: `<хэн>|<үсэг, үг>`. Хадгалсан хуудас: `<хэн>|#000012` = {n дугаар, x үсэг эсвэл үг, t хэзээ, m загвартай эсэх, s зураас}, дахин өөрчлөгдөхгүй. */
const Notes = (() => {
  let base = null; const memory = new Map();
  const db = () => (base ||= new Promise((ok, no) => { const r = indexedDB.open('lessons-notebook', 1); r.onupgradeneeded = () => r.result.createObjectStore('pages'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error || new Error('db')); }));
  const run = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('pages', mode), r = fn(t.objectStore('pages')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const all = (who) => IDBKeyRange.bound(`${who}|`, `${who}|\uffff`);
  return {
    async get(who, item) { const k = `${who}|${item}`; try { return (await run('readonly', (s) => s.get(k))) || memory.get(k) || []; } catch { return memory.get(k) || []; } },
    /* true: төхөөрөмжид хадгалагдсан */
    async put(who, item, strokes) { const k = `${who}|${item}`; try { await run('readwrite', (s) => (strokes.length ? s.put(strokes, k) : s.delete(k))); memory.delete(k); return true; } catch { memory.set(k, strokes); return false; } },
    /* Ноорогийг дараагийн дугаартай хуудас болгож хадгална. Дугаар, бичилт, ноорог арилгах нь нэг гүйлгээнд. Болохгүй бол 0 */
    async keep(who, item, s, m) {
      let n = 1;
      try {
        await run('readwrite', (st) => { st.openCursor(IDBKeyRange.bound(`${who}|#`, `${who}|#\uffff`), 'prev').onsuccess = (e) => { const c = e.target.result; if (c) n = c.value.n + 1; st.put({ n, x: item, t: Date.now(), m, s }, `${who}|#${String(n).padStart(6, '0')}`); st.delete(`${who}|${item}`); }; });
        memory.delete(`${who}|${item}`); return n;
      } catch { return 0; }
    },
    async pages(who) { try { return await run('readonly', (s) => s.getAll(IDBKeyRange.bound(`${who}|#`, `${who}|#\uffff`))); } catch { return []; } },
    async forget(who) { for (const k of [...memory.keys()]) if (k.startsWith(`${who}|`)) memory.delete(k); try { await run('readwrite', (s) => s.delete(all(who))); } catch {} },
    /* Зочны дэвтрийг шинэ хэрэглэгчид шилжүүлнэ */
    async move(from, to) { try { await run('readwrite', (s) => { s.openCursor(all(from)).onsuccess = (e) => { const c = e.target.result; if (!c) return; s.put(c.value, to + c.key.slice(from.length)); c.delete(); c.continue(); }; }); } catch {} },
  };
})();

/* Хуудсыг зурна: мөр, саарал загвар, бичсэн зураас. Буцаах нь дэлгэцийн цэг / нэгж */
const drawPage = (canvas, text, model, ink) => {
    const W = 1000, H = 700, ROW = 140, F = 115, INK = '#1f5fbf', FONT = 'Andika,"Comic Sans MS",sans-serif';
    const cx = canvas.getContext('2d'), w = canvas.clientWidth; if (!w) return 0;
    const r = devicePixelRatio || 1, pw = Math.round(w * r), ph = Math.round(w * H / W * r); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const k = w / W; cx.setTransform(r * k, 0, 0, r * k, 0, 0); cx.clearRect(0, 0, W, H);
    for (let i = 0; i < H / ROW; i++) {
      const b = i * ROW + 100;
      for (const [y, c, d] of [[.725, '#9dbbe3', []], [.508, '#9dbbe3', [9, 8]], [0, '#d4553a', []], [-.23, '#9dbbe3', []]]) { cx.strokeStyle = c; cx.lineWidth = 2; cx.setLineDash(d); cx.beginPath(); cx.moveTo(0, b - y * F); cx.lineTo(W, b - y * F); cx.stroke(); }
    }
    cx.setLineDash([]);
    /* Эхний мөрд дагаж бичих саарал загвар */
    if (model) { cx.font = `${F}px ${FONT}`; cx.fillStyle = '#d3d8e3'; const t = cx.measureText(text).width, step = t + 70; for (let x = 30; x + t < W - 10; x += step) cx.fillText(text, x, 100); }
    for (const s of ink) Pen.line(cx, s, INK, 9);
    return k;
};
const pageText = (x) => (x.length === 1 ? `${x} ${x.toLowerCase()}` : x);

const Notebook = (canvas, changed) => {
  let k = 1, text = '', model = true, ink = [], cur = null, wiped = null;
  const paint = () => { k = drawPage(canvas, text, model, cur ? [...ink, cur] : ink) || k; };
  const unit = (p) => { const q = [Math.round(p[0] / k * 10) / 10, Math.round(p[1] / k * 10) / 10]; if (p.length > 2) q.push(Math.round(p[2] * 100) / 100); return q; };
  Pen.bind(canvas, {
    start(p) { cur = [unit(p)]; paint(); },
    move(p) { const q = unit(p), l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 1.5) return; cur.push(q); paint(); },
    end() { if (!cur) return; ink.push(cur); cur = null; wiped = null; paint(); changed(ink); },
    cancel() { cur = null; paint(); },
  });
  const ro = new ResizeObserver(paint); ro.observe(canvas);
  return {
    ink: () => ink,
    open(t, strokes) { text = t; ink = strokes; cur = wiped = null; paint(); },
    model(on) { model = on; paint(); },
    undo() { if (wiped) { ink = wiped; wiped = null; } else ink.pop(); paint(); changed(ink); },
    clear() { if (!ink.length) return; wiped = ink; ink = []; paint(); changed(ink); },
    state: () => ({ some: ink.length > 0, back: ink.length > 0 || !!wiped }),
    stop() { ro.disconnect(); },
  };
};
