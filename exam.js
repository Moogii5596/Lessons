/* Бүлгийн шалгалтын цэвэр дүрэм. P.E = {[бүлэг]: {s: 1 давсан, -1 хялбар давталт хүлээж буй, 0 өгч болно; t хэзээ; w алдсан}} */
const PASS = .8;
const need = (total) => Math.ceil(PASS * total - 1e-9);
const passed = (P, u) => P.E?.[u]?.s === 1;
/* Нээлттэй: эхний бүлэг, өмнөх нь давсан, эсвэл аль хэдийн эхэлсэн, эцэг эх үзсэн болгосон */
const openUnit = (P, u) => u === 0 || passed(P, u - 1) || [0, 1, 2].some((p) => !!P.Q?.[`${u}-${p}`]);
/* Дараагийн алхам [бүлэг, p]: 0–2 хичээл, 3 шалгалт, 4 хялбар давталт */
const nextStep = (P, n) => {
  for (let u = 0; u < n; u++) {
    for (let p = 0; p < 3; p++) if (!P.Q?.[`${u}-${p}`]) return [u, p];
    if (!passed(P, u)) return [u, P.E?.[u]?.s === -1 ? 4 : 3];
  }
  return null;
};
if (typeof module !== 'undefined') module.exports = { PASS, need, passed, openUnit, nextStep };
