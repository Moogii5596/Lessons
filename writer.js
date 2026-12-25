/* Бичих талбар. mode: guide — саарал үсэг, цэг, сумтай; memory — хоосон мөр. */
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
    let k = 0, tr = null, cur = null, ink = [], errs = 0, miss = 0, busy = false, showing = null, raf = 0, timer = 0, idle = 0, flash = '';

    const layout = () => {
      w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !text) return false;
      const r = devicePixelRatio || 1; canvas.width = w * r; canvas.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0);
      cx.font = `100px ${FONT}`; const tw = cx.measureText(text).width / 100;
      f = Math.min(h * .84, w * .95 / tw); b = h / 2 + f * .235; x0 = (w - tw * f) / 2; S = [];
      cx.font = `${f}px ${FONT}`; let x = x0;
      for (const ch of text) {
        const m = cx.measureText(ch), e = f * PEN / 2;
        const l = x - m.actualBoundingBoxLeft + e, rr = x + m.actualBoundingBoxRight - e, t = b - m.actualBoundingBoxAscent + e, bb = b + m.actualBoundingBoxDescent - e;
        if (STROKES[ch]) for (const s of base(ch)) S.push(Trace.even(s.map(([u, v]) => [l + u * (rr - l), t + v * (bb - t)]), f * .02));
        x += m.width;
      }
      return true;
    };
    const line = (pts, color, lw = f * PEN) => Pen.line(cx, pts, color, lw);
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
      if (mode !== 'memory' || demo) { cx.font = `${f}px ${FONT}`; cx.fillStyle = '#d3d8e3'; cx.fillText(text, x0, b); }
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
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(idle); busy = false; showing = null; };
    /* Хэрхэн бичихийг үзүүлнэ */
    const demo = (then) => {
      stop(); if (!layout()) return; busy = true; showing = [then]; say('Хараарай: дарааллыг нь үзүүлье');
      const speed = f * 1.15, gap = 380, len = S.map(Trace.length), t0 = performance.now();
      const end = () => { busy = false; showing = null; paint(); if (then) then(); };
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
      say({ order: 'Хэлбэр нь зөв. Гэхдээ зурах дараалал нь өөр. Дахиад харъя', more: 'Жаахан дутуу байна. Дахиад харъя', shape: 'Арай өөр боллоо. Дахиад харъя' }[why], 'bad');
      timer = setTimeout(() => { ink = []; busy = false; done(false, why); }, 1700);
    };
    const tol = () => Math.max(24, f * (Lessons.get().C.age === 0 ? .17 : .15));

    let was = 0; /* алга хүрсэн бол буцаах байр */
    const down = (p) => {
      if (busy || cur || k >= S.length) return false;
      clearTimeout(idle); cur = [p]; was = tr ? tr.i : 0;
      if (mode === 'memory') ink.push(cur);
      else {
        if (!tr || !tr.i) tr = Trace.tracker(S[k], tol());
        else if (Trace.dist(cur[0], S[k][Math.min(tr.i, S[k].length - 1)]) < tol() * 1.6) { tr.bad = ''; tr.off = 0; tr.last = null; }
        else { cur = null; say(HINT.start, 'bad'); return false; }
        tr.feed(cur[0]);
      }
      paint();
    };
    const move = (p) => {
      if (!cur) return false; cur.push(p);
      if (mode !== 'memory') { tr.feed(p); if (tr.bad) { drop(tr.bad); return false; } if (tr.done()) { next(); return false; } }
      paint();
    };
    const drop = (why) => {
      /* зурсан хэсэг хэвээр: ногоон цэгээс үргэлжлүүлнэ */
      cur = null; if (!tr.i) tr = null; errs++; miss++; say(tr ? 'Зураасаас гарчихлаа. Ногоон цэгээс үргэлжлүүлээрэй' : HINT[why], 'bad'); paint();
      /* Нэг зураас дээр 3 алдвал үзүүлнэ, 6 алдвал цааш явна */
      if (miss >= 6) { busy = true; say('Энэ удаа хэцүү байна. Дараа дахин давтана', 'bad'); timer = setTimeout(() => { busy = false; done(false, 'limit'); }, 1500); return; }
      if (miss % 3 === 0) { timer = setTimeout(() => { tr = null; demo(() => say('Одоо өөрөө бичээрэй')); }, 700); busy = true; }
    };
    const next = () => { cur = null; tr = null; k++; miss = 0; if (k >= S.length) { win(); return; } say(S.length > 1 ? `Сайн! Одоо ${k + 1}-р зураас` : 'Сайн!', 'good'); paint(); };
    const up = () => {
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
    const cancel = () => { if (!cur) return; cur = null; if (mode === 'memory') ink.pop(); else if (was) { tr.i = was; tr.bad = ''; tr.off = 0; tr.last = null; } else tr = null; paint(); };
    Pen.bind(canvas, { start: down, move, end: up, cancel });
    const ro = new ResizeObserver(() => { if (text && canvas.clientWidth && (Math.abs(canvas.clientWidth - w) > 1 || Math.abs(canvas.clientHeight - h) > 1)) {
      if (busy) { if (showing) demo(...showing); return; } /* үзүүлж байхад дэлгэц эргэвэл шинэ хэмжээгээр дахин үзүүлнэ */
      k = 0; ink = []; cur = tr = null; if (layout()) paint(); } });
    ro.observe(canvas);
    const reset = () => { stop(); k = 0; ink = []; cur = tr = null; flash = ''; if (layout()) paint(); };
    return {
      set(t, m, show) { text = t; mode = m; errs = miss = 0; reset(); const hint = { guide: 'Ногоон цэгээс эхэлж, сумны дагуу зураарай', memory: 'Дээрхийг хараад тогтоогоорой. Бичиж эхлэхэд арилна' }[m]; if (show) demo(() => say(hint)); else say(hint); },
      demo: () => { const keep = mode; demo(() => { mode = keep; reset(); say('Одоо өөрөө бичээрэй'); }); },
      clear: () => { reset(); say('Дахиад эхэлье'); },
      errors: () => errs, stop() { stop(); ro.disconnect(); text = ''; },
      /* туршилтад */ targets: () => S,
    };
  };
})();
