/* Хоёр ахицыг алдагдалгүй нэгтгэнэ. R — сүүлд арилгасан цаг: шинээр арилгасан тал бүхэлдээ давамгайлна. U — сүүлд өөрчилсөн цаг. */
const mergeProgress = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  if ((a.R || 0) !== (b.R || 0)) return (a.R || 0) > (b.R || 0) ? a : b;
  const [o, n] = (a.U || 0) > (b.U || 0) ? [b, a] : [a, b];
  return { ...o, ...n,
    L: { ...o.L, ...n.L }, W: { ...o.W, ...n.W }, D: { ...o.D, ...n.D },
    M: { ...o.M, ...n.M }, B: { ...o.B, ...n.B }, K: { ...o.K, ...n.K }, Q: { ...o.Q, ...n.Q }, V: { ...o.V, ...n.V }, T: Math.max(o.T || 0, n.T || 0), C: { ...o.C, ...n.C } };
};
if (typeof module !== 'undefined') module.exports = { mergeProgress };
