const test = require('node:test');
const assert = require('node:assert');
const { PASS, need, passed, openUnit, nextStep } = require('../exam.js');

const all = (u, v = 1) => ({ [`${u}-0`]: v, [`${u}-1`]: v, [`${u}-2`]: v });
const E = (s) => ({ s, t: 1, w: [] });
test('80%: тэнцэх тоо', () => { assert.equal(PASS, .8); assert.deepEqual([need(5), need(8), need(10), need(11)], [4, 7, 8, 9]); });
test('дараалал: 3 хичээл → шалгалт → (унавал) хялбар давталт → шалгалт → дараагийн бүлэг', () => {
  const P = { Q: {}, E: {} };
  for (const p of [0, 1, 2]) { assert.deepEqual(nextStep(P, 9), [0, p]); P.Q[`0-${p}`] = 1; }
  assert.deepEqual(nextStep(P, 9), [0, 3]);
  P.E[0] = E(-1); assert.deepEqual(nextStep(P, 9), [0, 4]);
  P.E[0] = E(0); assert.deepEqual(nextStep(P, 9), [0, 3]);
  P.E[0] = E(1); assert.deepEqual(nextStep(P, 9), [1, 0]);
});
test('бүгдийг давсны дараа дараагийн алхамгүй', () => {
  const P = { Q: {}, E: {} }; for (let u = 0; u < 9; u++) { Object.assign(P.Q, all(u)); P.E[u] = E(1); }
  assert.equal(nextStep(P, 9), null);
});
test('түгжээ: өмнөх шалгалтыг давтал нээгдэхгүй', () => {
  const P = { Q: all(0), E: {} };
  assert.ok(openUnit(P, 0)); assert.ok(!openUnit(P, 1));
  P.E[0] = E(-1); assert.ok(!openUnit(P, 1));
  P.E[0] = E(1); assert.ok(passed(P, 0)); assert.ok(openUnit(P, 1)); assert.ok(!openUnit(P, 2));
});
test('эцэг эх үзсэн болгосон бүлэг нээлттэй, дараагийнх нь ч нээгдэнэ; болиулсан нь тооцогдохгүй', () => {
  const P = { Q: all(2, 2), E: { 2: E(1) } };
  assert.ok(openUnit(P, 2)); assert.ok(openUnit(P, 3)); assert.ok(!openUnit(P, 1));
  assert.deepEqual(nextStep(P, 9), [0, 0]);
  assert.ok(!openUnit({ Q: all(2, 0), E: {} }, 2));
});
