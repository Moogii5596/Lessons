/* Шалгалтгүй үеийн ахиц: цааш явсан, эсвэл эцэг эх бүхэлд нь үзсэн болгосон хэсгийг давсанд тооцно. Тэр үед зөвхөн 0–8 хэсэг байсан тул дараагийн бүлгийн Q тооцогдохгүй */
const oldExams = (Q) => {
  const E = {}, done = Object.keys(Q).filter((k) => Q[k]).map((k) => parseInt(k, 10)).filter((u) => u < 9), last = Math.max(0, ...done);
  for (let u = 0; u <= last; u++) if (u < last || [0, 1, 2].every((p) => Q[`${u}-${p}`] === 2)) E[u] = { s: 1, t: 1 };
  return E;
};
/* Шалгалт бүрд сүүлд өөрчилсөн нь үлдэнэ. Цаг тэнцвэл дараалал хамаарахгүйгээр нэгийг нь сонгоно */
const mergeExams = (a, b) => {
  const x = a.E || oldExams(a.Q || {}), y = b.E || oldExams(b.Q || {}), E = { ...x };
  const rank = (e) => [e.t, e.s + 2, e.d || 0, JSON.stringify(e.w || [])].join('|');
  for (const [u, e] of Object.entries(y)) { const m = E[u]; if (!m || e.t > m.t || (e.t === m.t && rank(e) > rank(m))) E[u] = e; }
  return E;
};
/* Хоёр ахицыг алдагдалгүй нэгтгэнэ. R — сүүлд арилгасан цаг: шинээр арилгасан тал бүхэлдээ давамгайлна. U — сүүлд өөрчилсөн цаг. */
const mergeProgress = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  if ((a.R || 0) !== (b.R || 0)) return (a.R || 0) > (b.R || 0) ? a : b;
  const [o, n] = (a.U || 0) > (b.U || 0) ? [b, a] : [a, b];
  return { ...o, ...n,
    L: { ...o.L, ...n.L }, W: { ...o.W, ...n.W }, D: { ...o.D, ...n.D },
    M: { ...o.M, ...n.M }, B: { ...o.B, ...n.B }, K: { ...o.K, ...n.K }, Q: { ...o.Q, ...n.Q }, V: { ...o.V, ...n.V }, T: Math.max(o.T || 0, n.T || 0), C: { ...o.C, ...n.C }, E: mergeExams(a, b) };
};
/* Хэрэглээний мөр (lessons_events). Нэр, чөлөөт бичвэр орохгүй: зөвхөн энд нэрлэсэн талбар */
const usageRow = (kind, d, profile, at, id) => ({ id, profile_id: profile, kind, lesson: d.lesson ?? null, step: d.step ?? null, n: d.n ?? null, total: d.total ?? null, detail: d.detail ?? null, at: new Date(at).toISOString() });
/* Алдааны төрөл, байрлал. Мессежийг авахгүй: дотор нь хүүхдийн нэр орсон байж болно */
const errorAt = (e, src, line, col) => {
  const m = /https?:\/\/[^/\s]+\/([a-z/._-]{1,37}\.js)[^:\s]*:(\d{1,6}):(\d{1,6})/.exec(src ? `${src}:${line}:${col}` : String(e?.stack || '')), name = /^[A-Za-z]{1,40}$/.test(e?.name || '') ? e.name : 'Error';
  return m && !['AbortError', 'NotAllowedError'].includes(name) ? `${name} ${m[1]}:${m[2]}:${m[3]}` : null;
};
if (typeof module !== 'undefined') module.exports = { mergeProgress, oldExams, usageRow, errorAt };
