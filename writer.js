/* Бичих талбар. mode: guide — саарал үсэг, цэг, сумтай; faint — бүдэг үсэг, зөвхөн эхлэх цэгтэй; memory — хоосон мөр. */
const Writer = (() => {
  const FONT = 'Andika,"Comic Sans MS",sans-serif', PEN = .085;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HINT = { start: 'Ногоон цэгээс эхлээрэй', way: 'Сумны дагуу, саарал зураасаар яваарай' };
  const normal = {};
  const base = (ch) => normal[ch] || (normal[ch] = STROKES[ch].map((d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
    const n = p.getTotalLength(), k = Math.ceil(n * 80);
    return n < .01 ? [d.match(/[\d.]+/g).slice(0, 2).map(Number)] : Array.from({ length: k + 1 }, (_, i) => { const q = p.getPointAtLength(n * i / k); return [q.x, q.y]; });
  }));

  return (canvas, say, done) => {
    const cx = canvas.getContext('2d');
    let text = '', mode = 'guide', S = [], f = 0, b = 0, w = 0, h = 0, x0 = 0;
    let k = 0, tr = null, cur = null, ink = [], errs = 0, busy = false, raf = 0, timer = 0, idle = 0, flash = '';

    const layout = () => {
      w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !text) return false;
      const r = devicePixelRatio || 1; canvas.width = w * r; canvas.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0);
      cx.font = `100px ${FONT}`; const tw = cx.measureText(text).width / 100;
      f = Math.min(h * .84, w * .9 / tw); b = h / 2 + f * .235; x0 = (w - tw * f) / 2; S = [];
      cx.font = `${f}px ${FONT}`; let x = x0;
      for (const ch of text) {
        const m = cx.measureText(ch), e = f * PEN / 2;
        const l = x - m.actualBoundingBoxLeft + e, rr = x + m.actualBoundingBoxRight - e, t = b - m.actualBoundingBoxAscent + e, bb = b + m.actualBoundingBoxDescent - e;
        if (STROKES[ch]) for (const s of base(ch)) S.push(Trace.even(s.map(([u, v]) => [l + u * (rr - l), t + v * (bb - t)]), f * .02));
        x += m.width;
      }
      return true;
    };
    const line = (pts, color, lw = f * PEN) => {
      cx.strokeStyle = color; cx.lineWidth = lw; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
      pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])));
      if (pts.length === 1) cx.lineTo(pts[0][0] + .1, pts[0][1]); cx.stroke();
    };
    const dot = (p, n) => {
      const r = Math.max(11, f * .062); cx.fillStyle = '#1b7a43'; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill();
      cx.fillStyle = '#fff'; cx.font = `700 ${r * 1.35}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(n, p[0], p[1] + r * .06); cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
    };
    const arrow = (pts) => {
      const i = Math.min(pts.length - 1, Math.round(.24 / .02)); if (i < 4) return;
      const p = pts[i], q = pts[i - 4], a = Math.atan2(p[1] - q[1], p[0] - q[0]), z = f * .07;
      cx.fillStyle = '#1b7a43'; cx.beginPath(); cx.moveTo(p[0] + Math.cos(a) * z, p[1] + Math.sin(a) * z);
      for (const d of [2.4, -2.4]) cx.lineTo(p[0] + Math.cos(a + d) * z, p[1] + Math.sin(a + d) * z); cx.fill();
    };
    const paint = (demo) => {
      cx.clearRect(0, 0, w, h);
      for (const [y, c, d] of [[.725, '#9dbbe3', []], [.508, '#9dbbe3', [7, 6]], [0, '#d4553a', []], [-.23, '#9dbbe3', []]]) { cx.strokeStyle = c; cx.lineWidth = 2; cx.setLineDash(d); cx.beginPath(); cx.moveTo(0, b - y * f); cx.lineTo(w, b - y * f); cx.stroke(); }
      cx.setLineDash([]);
      if (mode !== 'memory' || demo) { cx.font = `${f}px ${FONT}`; cx.fillStyle = mode === 'guide' || demo ? '#d3d8e3' : '#ebeef4'; cx.fillText(text, x0, b); }
      if (demo) { demo(); return; }
      if (mode === 'memory') { for (const s of ink) line(s, flash || '#1f5fbf'); return; }
      for (let i = 0; i < k; i++) line(S[i], flash || '#1f5fbf');
      if (k < S.length) {
        if (cur) line(cur, '#5b8fd8');
        const from = tr ? Math.min(tr.i, S[k].length - 1) : 0;
        if (from && !cur) line(S[k].slice(0, from + 1), '#5b8fd8');
        if (mode === 'guide') { cx.setLineDash([3, 9]); const part = S[k].slice(from, Trace.turn(S[k], from) + 1); line(part, '#1b7a43', 3); cx.setLineDash([]); arrow(part); }
        dot(S[k][from], k + 1);
      }
    };
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(idle); busy = false; };
    /* Хэрхэн бичихийг үзүүлнэ */
    const demo = (then) => {
      stop(); if (!layout()) return; busy = true; say('Хараарай: дарааллыг нь үзүүлье');
      const speed = f * 1.15, gap = 380, len = S.map(Trace.length), t0 = performance.now();
      const end = () => { busy = false; paint(); if (then) then(); };
      const frame = () => {
        let t = performance.now() - t0, i = 0;
        const dur = (j) => (calm() ? 700 : Math.max(260, len[j] / speed * 1000));
        while (i < S.length && t > dur(i) + gap) { t -= dur(i) + gap; i++; }
        if (i >= S.length) { timer = setTimeout(end, 350); return; }
        paint(() => {
          for (let j = 0; j < i; j++) line(S[j], '#1f5fbf');
          const part = S[i].slice(0, calm() ? undefined : Math.max(1, Math.ceil(S[i].length * Math.min(1, t / dur(i)))));
          line(part, '#1b7a43'); dot(S[i][0], i + 1);
          const p = part[part.length - 1]; cx.fillStyle = '#1d2b53'; cx.beginPath(); cx.arc(p[0], p[1], f * .03, 0, 7); cx.fill();
        });
        raf = requestAnimationFrame(frame);
      };
      frame();
    };
    const win = () => { busy = true; flash = '#1b7a43'; paint(); say('Зөв!', 'good'); timer = setTimeout(() => { flash = ''; busy = false; done(true); }, 750); };
    const lose = (why) => {
      errs++; busy = true;
      say({ order: 'Хэлбэр нь зөв. Гэхдээ зурах дараалал нь өөр. Дахиад харъя', more: 'Дутуу байна. Дахиад харъя', shape: 'Арай өөр боллоо. Дахиад харъя' }[why], 'bad');
      timer = setTimeout(() => { ink = []; busy = false; done(false); }, 1700);
    };
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const tol = () => Math.max(24, f * (Lessons.get().C.age === 0 ? .17 : .15));

    canvas.onpointerdown = (e) => {
      e.preventDefault(); if (busy || cur || k >= S.length) return;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      clearTimeout(idle); cur = [at(e)];
      if (mode === 'memory') ink.push(cur);
      else {
        if (!tr || !tr.i) tr = Trace.tracker(S[k], tol());
        else if (Trace.dist(cur[0], S[k][Math.min(tr.i, S[k].length - 1)]) < tol() * 1.6) { tr.bad = ''; tr.off = 0; tr.last = null; }
        else { cur = null; say(HINT.start, 'bad'); return; }
        tr.feed(cur[0]);
      }
      paint();
    };
    canvas.onpointermove = (e) => {
      if (!cur) return; const p = at(e); cur.push(p);
      if (mode !== 'memory') { tr.feed(p); if (tr.bad) return drop(tr.bad); if (tr.done()) return next(); }
      paint();
    };
    const drop = (why) => {
      /* зурсан хэсэг хэвээр: ногоон цэгээс үргэлжлүүлнэ */
      cur = null; if (!tr.i) tr = null; errs++; say(tr ? 'Зураасаас гарчихлаа. Ногоон цэгээс үргэлжлүүлээрэй' : HINT[why], 'bad'); paint();
      if (errs % 3 === 0) { timer = setTimeout(() => { tr = null; demo(() => say('Одоо чи бичээрэй')); }, 700); busy = true; }
    };
    const next = () => { cur = null; tr = null; k++; if (k >= S.length) { win(); return; } say(S.length > 1 ? `Сайн! Одоо ${k + 1}-р зураас` : 'Сайн!', 'good'); paint(); };
    canvas.onpointerup = canvas.onpointercancel = () => {
      if (!cur) return;
      if (mode !== 'memory') {
        if (tr.bad) return drop(tr.bad);
        cur = null; if (tr.done()) return next();
        say('Энэ цэгээс үргэлжлүүлээрэй'); paint(); return;
      }
      cur = null; const r = Trace.judge(ink, S, f, Lessons.get().C.age === 0 ? 1.2 : 1);
      if (r === 'ok') return win();
      idle = setTimeout(() => lose(Trace.judge(ink, S, f, Lessons.get().C.age === 0 ? 1.2 : 1)), 1600);
    };
    const ro = new ResizeObserver(() => { if (text && !busy && canvas.clientWidth && (Math.abs(canvas.clientWidth - w) > 1 || Math.abs(canvas.clientHeight - h) > 1)) { k = 0; ink = []; cur = tr = null; if (layout()) paint(); } });
    ro.observe(canvas);
    const reset = () => { stop(); k = 0; ink = []; cur = tr = null; flash = ''; if (layout()) paint(); };
    return {
      set(t, m, show) { text = t; mode = m; errs = 0; reset(); const hint = { guide: 'Ногоон цэгээс эхэлж, сумны дагуу зураарай', faint: 'Одоо сумгүйгээр. Ногоон цэгээс эхлээрэй', memory: 'Дээрхийг хараад тогтоо. Бичиж эхлэхэд далдарна' }[m]; if (show) demo(() => say(hint)); else say(hint); },
      demo: () => { const keep = mode; demo(() => { mode = keep; reset(); say('Одоо чи бичээрэй'); }); },
      clear: () => { reset(); say('Дахиад эхэлье'); },
      errors: () => errs, stop() { stop(); ro.disconnect(); text = ''; },
      /* туршилтад */ targets: () => S,
    };
  };
})();
