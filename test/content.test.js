const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const load = (f, names) => vm.runInNewContext(`${read(f)}\n;({${names}})`, { Math });

const { G, L, S, T, WHY, ALL } = load('lessons/english.js', 'G,L,S,T,WHY,ALL');
const { MK } = load('lessons/math.js', 'MK');

test('26 үсэг, тус бүр нэг бүлэгт', () => {
  assert.equal(G.map((g) => g[2]).join('').split('').sort().join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  for (const [c, d] of Object.entries(L)) assert.ok(d[2].includes(c.toLowerCase()), c);
});
test('үг бүр давхардалгүй, зурагтай, интернэтгүй үед ч нээгдэнэ', () => {
  const words = ALL.map((w) => w[0]);
  assert.equal(new Set(words).size, words.length);
  const offline = read('sw.js').match(/WORDS = '([^']+)'/)[1].split(' ');
  for (const w of words) { assert.ok(fs.existsSync(`${__dirname}/../img/${w}.png`), w); assert.ok(offline.includes(w), w); }
  for (const s of S) for (const w of s[1]) assert.equal(w.length, 3);
});
test('андуурдаг үсгийн асуулт бүр тайлбартай, хариулт нь ялгаатай', () => {
  for (const [w, c, yes, no] of T) { assert.ok(w.includes(c)); assert.ok(WHY[c]); assert.notEqual(yes, no); }
});
test('бодлогын хариу зөв', () => {
  MK.forEach((mk, lvl) => { for (let i = 0; i < 500; i++) {
    const [q, a] = mk();
    assert.equal(eval(q.replace('−', '-').replace('×', '*').replace('÷', '/')), a, `${lvl + 1}: ${q}`);
    assert.ok(Number.isInteger(a) && a >= 0 && a <= 100, q);
  } });
});
