/* Шалгалтын цэвэр дүрэм. Бүх хичээл нэг бүлэг, нэгж бүр нь хэсэг. P.E = {[хэсэг; n нь бүлгийн шалгалт]: {s: 1 давсан, -1 хялбар давталт хүлээж буй, 0 өгч болно; t хэзээ; w алдсан}} */
const PASS = .8;
const need = (total) => Math.ceil(PASS * total - 1e-9);
const passed = (P, u) => P.E?.[u]?.s === 1;
/* Нээлттэй: эхний хэсэг, өмнөх нь давсан, эсвэл аль хэдийн эхэлсэн, эцэг эх үзсэн болгосон */
const openUnit = (P, u) => u === 0 || passed(P, u - 1) || [0, 1, 2].some((p) => !!P.Q?.[`${u}-${p}`]);
/* Бүлгийн шалгалт: бүх хэсгийг давсны дараа нээгдэнэ, давсан бол хаагдахгүй */
const openFinal = (P, n) => passed(P, n) || Array.from({ length: n }, (_, u) => u).every((u) => passed(P, u));
/* Дараагийн алхам [хэсэг, p]: 0–2 хичээл, 3 шалгалт, 4 хялбар давталт */
const nextStep = (P, n) => {
  for (let u = 0; u < n; u++) {
    for (let p = 0; p < 3; p++) if (!P.Q?.[`${u}-${p}`]) return [u, p];
    if (!passed(P, u)) return [u, P.E?.[u]?.s === -1 ? 4 : 3];
  }
  if (!passed(P, n)) return [n, P.E?.[n]?.s === -1 ? 4 : 3];
  return null;
};
if (typeof module !== 'undefined') module.exports = { PASS, need, passed, openUnit, openFinal, nextStep };
