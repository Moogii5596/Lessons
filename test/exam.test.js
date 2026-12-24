const test = require('node:test');
const assert = require('node:assert');
const { PASS, need, passed, openUnit, openFinal, nextStep } = require('../exam.js');
const { oldExams } = require('../merge.js');

const all = (u, v = 1) => ({ [`${u}-0`]: v, [`${u}-1`]: v, [`${u}-2`]: v });
const E = (s) => ({ s, t: 1, w: [] });
test('80%: тэнцэх тоо', () => { assert.equal(PASS, .8); assert.deepEqual([need(5), need(8), need(10), need(11)], [4, 7, 8, 9]); });
test('дараалал: 3 хичээл → шалгалт → (унавал) хялбар давталт → шалгалт → дараагийн хэсэг', () => {
  const P = { Q: {}, E: {} };
  for (const p of [0, 1, 2]) { assert.deepEqual(nextStep(P, 9), [0, p]); P.Q[`0-${p}`] = 1; }
  assert.deepEqual(nextStep(P, 9), [0, 3]);
  P.E[0] = E(-1); assert.deepEqual(nextStep(P, 9), [0, 4]);
  P.E[0] = E(0); assert.deepEqual(nextStep(P, 9), [0, 3]);
  P.E[0] = E(1); assert.deepEqual(nextStep(P, 9), [1, 0]);
});
const done = () => { const P = { Q: {}, E: {} }; for (let u = 0; u < 9; u++) { Object.assign(P.Q, all(u)); P.E[u] = E(1); } return P; };
test('бүлгийн шалгалт: 9 хэсгийн дараа; унавал давталт, дахин шалгалт, давбал дараагийн алхамгүй', () => {
  const P = done();
  assert.ok(openFinal(P, 9)); assert.deepEqual(nextStep(P, 9), [9, 3]);
  P.E[9] = E(-1); assert.deepEqual(nextStep(P, 9), [9, 4]);
  P.E[9] = E(0); assert.deepEqual(nextStep(P, 9), [9, 3]);
  P.E[9] = E(1); assert.equal(nextStep(P, 9), null);
});
test('9 хэсгээ давтал бүлгийн шалгалт нээгдэхгүй', () => {
  for (let u = 0; u < 9; u++) { const P = done(); P.E[u] = E(0); assert.ok(!openFinal(P, 9), u); assert.deepEqual(nextStep(P, 9), [u, 3]); }
});
test('хуучин ахиц: бүгдийг хийсэн бол хэсгүүд түгжигдэхгүй, бүлгийн шалгалт руу хүрнэ', () => {
  const Q = {}; for (let u = 0; u < 9; u++) Object.assign(Q, all(u, 2));
  assert.deepEqual(nextStep({ Q, E: oldExams(Q) }, 9), [9, 3]);
  /* өөрөө хийсэн бол сүүлийн хэсгийн жижиг шалгалт үлдэнэ (шилжүүлэх дүрэм хэвээр) */
  const own = Object.fromEntries(Object.keys(Q).map((k) => [k, 1])), P = { Q: own, E: oldExams(own) };
  assert.deepEqual(nextStep(P, 9), [8, 3]); for (let u = 0; u < 9; u++) assert.ok(openUnit(P, u), u);
  P.E[8] = E(1); assert.deepEqual(nextStep(P, 9), [9, 3]);
  P.E[9] = E(1); P.E[0] = E(0); assert.ok(openFinal(P, 9));
});
test('түгжээ: өмнөх шалгалтыг давтал нээгдэхгүй', () => {
  const P = { Q: all(0), E: {} };
  assert.ok(openUnit(P, 0)); assert.ok(!openUnit(P, 1));
  P.E[0] = E(-1); assert.ok(!openUnit(P, 1));
  P.E[0] = E(1); assert.ok(passed(P, 0)); assert.ok(openUnit(P, 1)); assert.ok(!openUnit(P, 2));
});
test('эцэг эх үзсэн болгосон хэсэг нээлттэй, дараагийнх нь ч нээгдэнэ; болиулсан нь тооцогдохгүй', () => {
  const P = { Q: all(2, 2), E: { 2: E(1) } };
  assert.ok(openUnit(P, 2)); assert.ok(openUnit(P, 3)); assert.ok(!openUnit(P, 1));
  assert.deepEqual(nextStep(P, 9), [0, 0]);
  assert.ok(!openUnit({ Q: all(2, 0), E: {} }, 2));
});
