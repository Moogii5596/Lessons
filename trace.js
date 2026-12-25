/* Зурлагыг дагаж шалгах цэвэр логик (хөтчөөс хамааралгүй). Цэг: [x, y]. */
const Trace = (() => {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* Цэгүүдийг ижил зайтай болгоно */
  const even = (pts, step) => {
    const out = [pts[0]]; let left = step;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1]; const b = pts[i]; let d = dist(a, b);
      while (d >= left) { const t = left / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d -= left; left = step; }
      left -= d;
    }
    const last = pts[pts.length - 1];
    if (dist(out[out.length - 1], last) > step * .3) out.push(last);
    return out;
  };
  const length = (pts) => pts.reduce((s, p, i) => s + (i ? dist(p, pts[i - 1]) : 0), 0);
  /* Нэг зурлагыг эхнээс нь дарааллаар дагаж байгаа эсэх */
  const tracker = (pts, tol) => {
    const t = { i: 0, bad: '', off: 0, last: null };
    const look = Math.max(2, Math.round(tol * .7 / (pts.length > 1 ? dist(pts[0], pts[1]) || 1 : 1)));
    t.done = () => t.i >= pts.length;
    const one = (p) => {
      if (t.done() || t.bad) return;
      if (!t.i && dist(p, pts[0]) > tol * 1.25) { t.bad = 'start'; return; }
      let moved = false;
      for (let n = 0; n < look * 3 && t.i < pts.length; n++) {
        let hit = -1;
        for (let k = 0; k <= look && t.i + k < pts.length; k++) if (dist(p, pts[t.i + k]) < tol * .75) { hit = k; break; }
        if (hit < 0) break;
        t.i += hit + 1; moved = true;
        if (n >= 1 && t.i > 1) break; /* нэг цэгээр хэт урагш үсрэхгүй */
      }
      if (moved || (t.last && dist(p, t.last) === 0)) { if (moved) t.off = 0; } else if (t.last) t.off += dist(p, t.last);
      const near = pts.slice(Math.max(0, t.i - look * 3), t.i + look).some((q) => dist(p, q) < tol * 1.5);
      if (!t.done() && (!near || t.off > tol * 2.6)) t.bad = 'way';
      t.last = p;
    };
    t.feed = (p) => {
      if (!t.last) return one(p);
      const a = t.last, d = dist(a, p), n = Math.max(1, Math.ceil(d / (tol * .12)));
      for (let k = 1; k <= n; k++) one([a[0] + (p[0] - a[0]) * k / n, a[1] + (p[1] - a[1]) * k / n]);
    };
    return t;
  };
  /* Дараагийн огцом эргэлт хүртэлх хэсгийн төгсгөл (заавар зураас давхцахгүй) */
  const turn = (pts, from) => {
    const cos = (i) => { const a = pts[i - 3], b = pts[i], c = pts[i + 3], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1); };
    for (let i = Math.max(3, from + 4); i < pts.length - 3; i++) if (cos(i) < -.3) { while (i < pts.length - 4 && cos(i + 1) < cos(i)) i++; return i; }
    return pts.length - 1;
  };
  const box = (strokes) => {
    const a = strokes.flat(), xs = a.map((p) => p[0]), ys = a.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  };
  /* Цээжээр бичсэнийг байрлал, хэмжээг нь тэгшилж шалгана: 'ok' | 'order' | 'shape' | 'more' */
  const judge = (user, target, f, ease = 1) => {
    const U = box(user), G = box(target), k = Math.max(G.w, G.h) / Math.max(U.w, U.h, 1);
    ease *= Math.min(1, .45 + Math.max(G.w, G.h) / f); /* жижиг үсэгт нарийвчлал өндөр */
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], u0 = mid(U), g0 = mid(G);
    const map = (p) => [(p[0] - u0[0]) * k + g0[0], (p[1] - u0[1]) * k + g0[1]];
    const us = user.map((s) => even(s.map(map), f * .02)), tol = f * .17 * ease;
    const all = target.flat(), ink = us.flat();
    const cover = all.filter((q) => ink.some((p) => dist(p, q) < f * .12 * ease)).length / all.length;
    const stray = ink.filter((p) => !all.some((q) => dist(p, q) < f * .12 * ease)).length / ink.length;
    let j = 0, t = tracker(target[0], tol), ok = true, extra = 0;
    for (const s of us) {
      /* гараа өргөөд зураасыг өөр газраас үргэлжлүүлбэл (дугуй, дараа нь босоо) зөвшөөрнө; дутууг cover шалгана */
      if (j < target.length && t.i && !t.last) { const T = target[j], m = T.findIndex((q, i) => i >= t.i && dist(q, s[0]) < tol * .75); if (m > 0 && m < T.length - 4) t.i = m; }
      if (j >= target.length) { extra += f; break; } /* илүү зурлага */
      for (let n = 0; n < s.length; n++) {
        const p = s[n];
        t.feed(p);
        if (t.bad) { ok = false; break; }
        if (t.done()) { j++; if (j < target.length) t = tracker(target[j], tol); extra += Math.max(0, length(s.slice(n)) - tol * 1.2); break; }
      }
      if (!ok) break;
      if (j < target.length && t.last) t.last = null; /* гараа өргөөд үргэлжлүүлж болно */
    }
    const shape = cover > .86 && stray < .12 && extra < f * .1;
    if (shape && ok && j >= target.length) return 'ok';
    if (shape) return 'order';
    return cover <= .86 && stray < .12 ? 'more' : 'shape';
  };
  /* Дундаа үлдсэн бичих алхам v = {plan, n хийсэн, wrong алдсан}; modes нь алхмын анхны дараалал. Алдсан бол дараалалд нэг давталт нэмэгддэг. Таарахгүй, эвдэрсэн бол null */
  const resume = (v, modes) => {
    const { plan, n, wrong } = v || {};
    if (!Array.isArray(plan) || !Number.isInteger(n) || !Number.isInteger(wrong) || wrong < 0 || n < 0 || n >= plan.length) return null;
    if (plan.length !== modes.length + (wrong ? 1 : 0) || !plan.every((m) => m === 'guide' || m === 'memory') || (!wrong && plan.join() !== modes.join())) return null;
    return { plan: [...plan], n, wrong };
  };
  return { dist, even, length, tracker, turn, judge, box, resume };
})();
if (typeof module !== 'undefined') module.exports = Trace;
