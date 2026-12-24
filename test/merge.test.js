const test = require('node:test');
const assert = require('node:assert');
const { mergeProgress: m, oldExams } = require('../merge.js');
const a = { L: { A: 1 }, W: { cat: 1 }, M: { dog: 2 }, D: { x: 1 }, T: 5, N: 2, C: { age: 1 }, U: 10 };
const b = { L: { B: 1 }, W: { owl: 1 }, M: { dog: 0 }, D: { y: 1 }, T: 3, N: 4, C: { age: 2 }, U: 20 };
test('хоёр талын ахиц алдагдахгүй, шинэ нь давамгайлна, дараалал хамаагүй', () => {
  const r = m(a, b);
  assert.deepEqual(r, m(b, a));
  assert.deepEqual([r.L, r.W, r.D], [{ A: 1, B: 1 }, { cat: 1, owl: 1 }, { x: 1, y: 1 }]);
  assert.deepEqual([r.T, r.N, r.M.dog, r.C.age], [5, 4, 0, 2]);
  assert.deepEqual(m(r, b).L, r.L);
});
test('арилгасан ахиц буцаж ирэхгүй', () => {
  const reset = { L: {}, W: {}, M: {}, D: {}, T: 0, N: 0, C: {}, U: 5, R: 5 };
  assert.deepEqual(m(a, reset), reset);
  assert.deepEqual(m(reset, a), reset);
});
test('хоосон тал', () => { assert.equal(m(null, a), a); assert.equal(m(a, undefined), a); });
test('дундаа яваа хичээл: сүүлд өөрчилсөн талынх үлдэнэ, дуусгасан бол буцаж гарахгүй', () => {
  const I = { k: '0-0', i: 4, s: [['meet', 'A']] };
  assert.deepEqual(m({ U: 2, I }, { U: 1, I: null }).I, I);
  assert.equal(m({ U: 1, I }, { U: 2, I: null, Q: { '0-0': 1 } }).I, null);
});
test('үзээгүй болгосон хичээл өөр талаас буцаж орохгүй', () => { assert.equal(m({ U: 2, Q: { '0-0': 0 } }, { U: 1, Q: { '0-0': 1 } }).Q['0-0'], 0); });
test('цээжилсэн карт хоёр талаас нэгдэнэ, буцаасан нь буцаж орохгүй', () => { assert.deepEqual(m({ U: 2, B: { cat: 0, dog: 1 } }, { U: 1, B: { cat: 1, sun: 1 } }).B, { cat: 0, sun: 1, dog: 1 }); });

const all = (u, v) => ({ [`${u}-0`]: v, [`${u}-1`]: v, [`${u}-2`]: v });
test('хуучин ахиц: цааш явсан, эсвэл бүхэлд нь үзсэн болгосон хэсэг давсанд тооцогдоно', () => {
  assert.deepEqual(oldExams({}), {});
  assert.deepEqual(oldExams(all(0, 1)), {});
  assert.deepEqual(oldExams({ ...all(0, 1), '2-0': 1 }), { 0: { s: 1, t: 1 }, 1: { s: 1, t: 1 } });
  assert.deepEqual(oldExams({ ...all(0, 2), '1-0': 0 }), { 0: { s: 1, t: 1 } });
});
test('шалгалт: бүрд сүүлийнх нь үлдэнэ, дараалал хамаагүй', () => {
  const x = { U: 9, E: { 0: { s: -1, t: 5, w: ['A'] }, 1: { s: 1, t: 8, w: [] } } }, y = { U: 2, E: { 0: { s: 1, t: 7, w: [] }, 2: { s: 0, t: 3, w: [] } } };
  assert.deepEqual(m(x, y).E, { 0: y.E[0], 1: x.E[1], 2: y.E[2] });
  assert.deepEqual(m(x, y).E, m(y, x).E);
  const p = { E: { 0: { s: -1, t: 4, w: ['A'] } } }, q = { E: { 0: { s: 1, t: 4, w: [] } } };
  assert.deepEqual(m(p, q).E, m(q, p).E);
});
test('E-гүй хуучин тал: хуучин ахиц нь тооцогдох ч шинэ өөрчлөлтийг дарахгүй', () => {
  const old = { U: 9, Q: { ...all(0, 1), '1-0': 1 } };
  assert.deepEqual(m(old, { U: 1, E: {} }).E, { 0: { s: 1, t: 1 } });
  assert.deepEqual(m({ U: 1, E: {} }, old).E, { 0: { s: 1, t: 1 } });
  assert.equal(m(old, { U: 1, E: { 0: { s: 0, t: 50, w: [] } } }).E[0].s, 0);
});
test('Бүлэг 2-ын ахиц нэгдэнэ; E-тэй ахицад u=10+ нь 9-р шалгалтыг давсанд тооцуулахгүй', () => {
  const a = { U: 2, Q: { '10-0': 1 }, K: { sh: { g: 1, b: 0, t: 1 } }, E: { 10: { s: 1, t: 5, w: [] } } }, b = { U: 1, Q: { '11-0': 1 }, E: { 19: { s: -1, t: 9, w: ['sh'] } } };
  const r = m(a, b); assert.deepEqual(r, m(b, a)); assert.deepEqual(r.Q, { '10-0': 1, '11-0': 1 }); assert.deepEqual(Object.keys(r.E), ['10', '19']);
  assert.equal(m({ U: 3, Q: { '10-0': 1 } }, { U: 1, E: {} }).E[9], undefined);
});
