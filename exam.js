/* Шалгалтын цэвэр дүрэм. Бүх хичээл нэг бүлэг, нэгж бүр нь хэсэг. P.E = {[хэсэг; n нь бүлгийн шалгалт]: {s: 1 давсан, -1 давтлага хичээл хүлээж буй, 0 өгч болно; t хэзээ; w алдсан; d хийсэн давтлага (s: -1 үед, 0–2)}} */
/* Бүлгүүд: from эхний хэсэг, count хэсгийн тоо, final бүлгийн шалгалтын дугаар. 1-р бүлгийн түлхүүр (0–8, 9) хэвээр */
const CHAPTERS = [{ from: 0, count: 9, final: 9 }, { from: 10, count: 9, final: 19 }];
const PASS = .8;
const need = (total) => Math.ceil(PASS * total - 1e-9);
/* Алдаж болох тоо: үүнээс хэтэрвэл 80%-д хүрэхгүй тул шалгалт дуусна */
const spare = (total) => total - need(total);
/* Шалгалтын нийт хугацаа, секунд: нэг асуултад насаар (5–6, 7–8, 9–12, 13+) */
const SECONDS = [60, 45, 35, 30];
const examTime = (total, age) => total * (SECONDS[age] || SECONDS[1]);
/* Унасны дараах давтлага хичээлийн тоо. redo: давтлага хүлээж буй эсэх, atReview: дараагийн давтлагын p */
const REVIEWS = 3;
const redo = (P, u) => P.E?.[u]?.s === -1;
const atReview = (P, u) => 4 + Math.min(P.E[u].d || 0, REVIEWS - 1);
/* i-р давтлагыг (0–2) дуусгасны дараах дүн: сүүлийнх нь шалгалтыг нээнэ */
const afterReview = (e, i, t) => { const d = Math.max(e.d || 0, i + 1); return d >= REVIEWS ? { s: 0, t, w: [] } : { ...e, t, d }; };
/* Алхмын талаас олныг алгассан бол хийсэнд тооцохгүй */
const skimmed = (skips, steps) => skips * 2 > steps;
const passed = (P, u) => P.E?.[u]?.s === 1;
/* Нээлттэй: эхний хэсэг, өмнөх нь давсан, эсвэл аль хэдийн эхэлсэн, эцэг эх үзсэн болгосон */
const openUnit = (P, u) => u === 0 || passed(P, u - 1) || [0, 1, 2].some((p) => !!P.Q?.[`${u}-${p}`]);
/* Бүлгийн шалгалт: тэр бүлгийн бүх хэсгийг давсны дараа нээгдэнэ, давсан бол хаагдахгүй */
const openFinal = (P, final) => { const c = CHAPTERS.find((x) => x.final === final); return passed(P, final) || Array.from({ length: c.count }, (_, i) => c.from + i).every((u) => passed(P, u)); };
/* Дараагийн алхам [хэсэг, p]: 0–2 хичээл, 3 шалгалт, 4–6 давтлага хичээл (REVIEWS), бүгдийг дуусгавал шалгалт нээгдэнэ. Бүлгийн шалгалтыг давсны дараа дараагийн бүлэг */
const nextStep = (P) => {
  const test = (u) => [u, redo(P, u) ? atReview(P, u) : 3];
  for (const c of CHAPTERS) {
    for (let u = c.from; u < c.from + c.count; u++) {
      for (let p = 0; p < 3; p++) if (!P.Q?.[`${u}-${p}`]) return [u, p];
      if (!passed(P, u)) return test(u);
    }
    if (!passed(P, c.final)) return test(c.final);
  }
  return null;
};
if (typeof module !== 'undefined') module.exports = { CHAPTERS, PASS, need, spare, examTime, REVIEWS, redo, atReview, afterReview, skimmed, passed, openUnit, openFinal, nextStep };
