const test = require('node:test');
const assert = require('node:assert');
const { CHAPTERS, PASS, need, spare, examTime, REVIEWS, redo, atReview, afterReview, skimmed, passed, openUnit, openFinal, nextStep } = require('../exam.js');
const { oldExams } = require('../merge.js');

const all = (u, v = 1) => ({ [`${u}-0`]: v, [`${u}-1`]: v, [`${u}-2`]: v });
const E = (s) => ({ s, t: 1, w: [] });
test('80%: тэнцэх тоо', () => { assert.equal(PASS, .8); assert.deepEqual([need(5), need(8), need(10), need(11)], [4, 7, 8, 9]); });
test('талаас олныг алгассан бол хийсэнд тооцохгүй', () => { assert.deepEqual([[0, 10], [5, 10], [6, 10], [1, 1]].map(([x, n]) => skimmed(x, n)), [false, false, true, true]); });
test('алдах эрх: түүн хүртэл алдвал давна, нэгээр хэтэрвэл давах боломжгүй', () => {
  for (let n = 5; n <= 12; n++) { assert.ok(n - spare(n) >= need(n), n); assert.ok(n - spare(n) - 1 < need(n), n); }
  assert.deepEqual([spare(8), spare(10), spare(12)], [1, 2, 2]);
});
test('унавал 3 давтлага дарааллаар; бүгдийг дуустал шалгалт нээгдэхгүй, дахин унавал эхнээс нь', () => {
  const P = { Q: all(0), E: { 0: { s: -1, t: 1, w: ['A'], d: 0 } } };
  for (let i = 0; i < REVIEWS; i++) { assert.ok(redo(P, 0)); assert.deepEqual(nextStep(P), [0, 4 + i]); P.E[0] = afterReview(P.E[0], i, 2 + i); if (i < 2) assert.deepEqual(P.E[0].w, ['A']); }
  assert.ok(!redo(P, 0)); assert.deepEqual(nextStep(P), [0, 3]); assert.ok(!openUnit(P, 1));
  P.E[0] = { s: -1, t: 9, w: ['T'], d: 0 }; assert.deepEqual(nextStep(P), [0, 4]);
  /* хийснээ давтахад ахиц буурахгүй; d-гүй хуучин ахиц эхнээсээ */
  assert.equal(afterReview({ s: -1, t: 1, w: [], d: 2 }, 0, 3).d, 2); assert.equal(atReview({ E: { 0: { s: -1 } } }, 0), 4);
});
test('хугацаа: асуултын тоо, насаар; нас мэдэгдэхгүй бол 7–8', () => { assert.deepEqual([0, 1, 2, 3, undefined].map((a) => examTime(10, a)), [600, 450, 350, 300, 450]); });
test('дараалал: 3 хичээл → шалгалт → (унавал) давтлага хичээл → шалгалт → дараагийн хэсэг', () => {
  const P = { Q: {}, E: {} };
  for (const p of [0, 1, 2]) { assert.deepEqual(nextStep(P), [0, p]); P.Q[`0-${p}`] = 1; }
  assert.deepEqual(nextStep(P), [0, 3]);
  P.E[0] = E(-1); assert.deepEqual(nextStep(P), [0, 4]);
  P.E[0] = E(0); assert.deepEqual(nextStep(P), [0, 3]);
  P.E[0] = E(1); assert.deepEqual(nextStep(P), [1, 0]);
});
const done = () => { const P = { Q: {}, E: {} }; for (let u = 0; u < 9; u++) { Object.assign(P.Q, all(u)); P.E[u] = E(1); } return P; };
test('бүлгийн шалгалт: 9 хэсгийн дараа; унавал давталт, дахин шалгалт, давбал дараагийн бүлэг', () => {
  const P = done();
  assert.ok(openFinal(P, 9)); assert.deepEqual(nextStep(P), [9, 3]);
  P.E[9] = E(-1); assert.deepEqual(nextStep(P), [9, 4]);
  P.E[9] = E(0); assert.deepEqual(nextStep(P), [9, 3]);
  P.E[9] = E(1); assert.deepEqual(nextStep(P), [10, 0]);
});
test('9 хэсгээ давтал бүлгийн шалгалт нээгдэхгүй', () => {
  for (let u = 0; u < 9; u++) { const P = done(); P.E[u] = E(0); assert.ok(!openFinal(P, 9), u); assert.deepEqual(nextStep(P), [u, 3]); }
});
test('хуучин ахиц: бүгдийг хийсэн бол хэсгүүд түгжигдэхгүй, бүлгийн шалгалт руу хүрнэ', () => {
  const Q = {}; for (let u = 0; u < 9; u++) Object.assign(Q, all(u, 2));
  assert.deepEqual(nextStep({ Q, E: oldExams(Q) }), [9, 3]);
  /* өөрөө хийсэн бол сүүлийн хэсгийн жижиг шалгалт үлдэнэ (шилжүүлэх дүрэм хэвээр) */
  const own = Object.fromEntries(Object.keys(Q).map((k) => [k, 1])), P = { Q: own, E: oldExams(own) };
  assert.deepEqual(nextStep(P), [8, 3]); for (let u = 0; u < 9; u++) assert.ok(openUnit(P, u), u);
  P.E[8] = E(1); assert.deepEqual(nextStep(P), [9, 3]);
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
  assert.deepEqual(nextStep(P), [0, 0]);
  assert.ok(!openUnit({ Q: all(2, 0), E: {} }, 2));
});

test('бүлгүүдийн түлхүүр: 1-р бүлэг 0–8, 9 хэвээр; 2-р бүлэг 10–18, 19', () => { assert.deepEqual(CHAPTERS, [{ from: 0, count: 9, final: 9 }, { from: 10, count: 9, final: 19 }]); });
const both = () => { const P = done(); P.E[9] = E(1); return P; };
test('1-р бүлгээ дуусгасан суралцагч 10-0 руу орно; 10-р хэсэг шалгалтын дараа л нээгдэнэ', () => {
  const P = both(); assert.deepEqual(nextStep(P), [10, 0]); assert.ok(openUnit(P, 10)); assert.ok(!openUnit(P, 11));
  const Q = done(); assert.ok(!openUnit(Q, 10));
});
test('2-р бүлэг: хэсэг бүрийн шалгалт, бүлгийн шалгалт 19, дараа нь дуусна', () => {
  const P = both();
  for (let u = 10; u < 19; u++) {
    assert.ok(openUnit(P, u), u); assert.ok(!openFinal(P, 19), u);
    for (const p of [0, 1, 2]) { assert.deepEqual(nextStep(P), [u, p]); P.Q[`${u}-${p}`] = 1; }
    assert.deepEqual(nextStep(P), [u, 3]); P.E[u] = E(-1); assert.deepEqual(nextStep(P), [u, 4]); P.E[u] = E(1);
  }
  assert.ok(openFinal(P, 19)); assert.deepEqual(nextStep(P), [19, 3]);
  P.E[19] = E(-1); assert.deepEqual(nextStep(P), [19, 4]); P.E[19] = E(1); assert.equal(nextStep(P), null);
});
test('эцэг эх 2-р бүлгийн хэсэг нээхэд 1-р бүлэг хөндөгдөхгүй, шалгалтгүй үеийн шилжүүлэлт Бүлэг 2-ыг тооцохгүй', () => {
  const P = { Q: all(12, 2), E: { 12: E(1) } };
  assert.ok(openUnit(P, 12)); assert.ok(openUnit(P, 13)); assert.ok(!openUnit(P, 10)); assert.ok(!passed(P, 9)); assert.deepEqual(nextStep(P), [0, 0]);
  assert.deepEqual(oldExams(all(12, 2)), {});
  assert.deepEqual(Object.keys(oldExams({ ...all(2, 1), ...all(10, 2) })), ['0', '1']);
});
