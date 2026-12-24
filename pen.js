/* Үзэг: даралт, алганы хүрэлт. Бичих талбар бүр ашиглана. Цэг: [x, y] эсвэл даралттай бол [x, y, p]. */
const Pen = (() => {
  const NEAR = 6000, PALM = 45;
  let any = false, last = -1e9;
  const note = (e) => { if (e.pointerType === 'pen') { any = true; last = e.timeStamp; } };
  if (typeof window !== 'undefined') for (const t of ['pointerdown', 'pointermove', 'pointerover', 'pointerup']) addEventListener(t, note, { capture: true, passive: true });
  /* Үзгээр бичиж байхад дэлгэцэд тулсан алга, хуруу. Үзгээ тавиад хэсэг хүлээвэл хуруугаар бичиж болно */
  const palm = (e) => e.pointerType === 'touch' && any && (e.timeStamp - last < NEAR || Math.max(e.width || 0, e.height || 0) > PALM);
  /* Даралт огцом үсрэхгүй. Мэдэрдэггүй үзэг үргэлж .5 өгдөг тул зураас нь жигд гарна */
  const force = (e, prev) => { const p = Math.min(1, Math.max(0, e.pressure || .5)); return prev === undefined ? p : prev + (p - prev) * .35; };
  const at = (e, r, prev) => { const q = [e.clientX - r.left, e.clientY - r.top]; if (e.pointerType === 'pen') q.push(force(e, prev && prev[2])); return q; };
  const all = (e) => { const c = e.getCoalescedEvents?.(); return c && c.length ? c : [e]; };
  const wide = (p) => (p === undefined ? 1 : .5 + p);
  const line = (cx, pts, color, lw) => {
    cx.strokeStyle = cx.fillStyle = color; cx.lineCap = cx.lineJoin = 'round';
    if (pts.length === 1) { cx.beginPath(); cx.arc(pts[0][0], pts[0][1], lw * wide(pts[0][2]) / 2, 0, 7); cx.fill(); return; }
    if (pts[0][2] === undefined) { cx.lineWidth = lw; cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.stroke(); return; }
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; cx.lineWidth = lw * (wide(a[2]) + wide(b[2])) / 2; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); }
  };
  /* Талбарт үзэг, хуруу, хулганыг холбоно. on: {start(цэг) → false бол эхлэхгүй, move(цэг), end(), cancel()} */
  const bind = (canvas, on) => {
    let id = null, type = '', prev = null;
    const read = (e) => (prev = at(e, canvas.getBoundingClientRect(), prev));
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (e.button > 0 || palm(e)) return;
      if (id !== null) { if (e.pointerType !== 'pen' || type !== 'touch') return; id = null; on.cancel(); } /* алга түрүүлж хүрсэн бол үзэг давамгайлна */
      prev = null; if (on.start(read(e)) === false) return;
      id = e.pointerId; type = e.pointerType; try { canvas.setPointerCapture(id); } catch {}
    });
    canvas.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; for (const x of all(e)) if (on.move(read(x)) === false) { id = null; return; } });
    canvas.addEventListener('pointerup', (e) => { if (e.pointerId === id) { id = null; on.end(); } });
    /* Систем таслахад (алга таних, мэдэгдэл гарах) */
    canvas.addEventListener('pointercancel', (e) => { if (e.pointerId === id) { id = null; type === 'touch' && any ? on.cancel() : on.end(); } });
    for (const t of ['touchstart', 'touchmove']) canvas.addEventListener(t, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); /* iPad: үзэг хуудас гүйлгэхгүй */
    return { free: () => { id = null; } };
  };
  return { palm, force, wide, line, bind, note };
})();
if (typeof module !== 'undefined') module.exports = Pen;
