const test = require('node:test');
const assert = require('node:assert');
const { mergeProgress: m } = require('../merge.js');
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
