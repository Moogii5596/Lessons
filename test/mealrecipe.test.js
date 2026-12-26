const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(`${__dirname}/../mealrecipe/${f}`, 'utf8');
const { ING, RECIPES, CATS, STAPLE, ALT, scene, pic } = vm.runInNewContext(`${read('data.js')}\n${read('art.js')}\n;({ING,RECIPES,CATS,STAPLE,ALT,scene,pic})`);

test('Жор бүр бүрэн: орц танигдана, алхам, дүр зурагтай', () => {
  assert.ok(RECIPES.length >= 47); assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const r of RECIPES) {
    assert.match(r.id, /^[a-z]+$/); assert.ok(!['hool', 'jagsaalt', 'huns'].includes(r.id)); assert.ok(r.t > 0 && r.s.length >= 3, r.id); assert.match(pic(r), /^<svg/);
    for (const s of r.s) {
      assert.ok(s.h && s.p, `${r.id}: ${s.h}`); assert.match(scene(s, r), /^<svg.*<\/svg>$/s); assert.ok(!/undefined|NaN/.test(scene(s, r)), `${r.id} ${s.sc}`);
      assert.ok(!['fry', 'stir', 'boil', 'cover', 'steam'].includes(s.sc) || s.fire, `${r.id}: гал`); assert.equal(new Set(s.i.map((x) => x[0])).size, s.i.length);
    }
    for (const [i, q] of r.i) { assert.ok(ING[i], `${r.id}: ${i}`); assert.ok(q > 0, `${r.id}: ${i}`); }
  }
});
test('Орц бүр ангилал, нэгжтэй, хэрэглэгдсэн', () => {
  const used = new Set(RECIPES.flatMap((r) => r.i.map((x) => x[0])));
  for (const [k, g] of Object.entries(ING)) { assert.ok(CATS.some((c) => c[0] === g.c), k); assert.ok(['г', 'мл', 'ш'].includes(g.u), k); assert.ok(used.has(k), k); }
  for (const k of [...STAPLE, ...Object.keys(ALT), ...Object.values(ALT).flat()]) assert.ok(ING[k], k);
});
test('Түүхий махтай хоол болсныг шалгах зааваргүй байхгүй (татсан мах, тахиа)', () => {
  for (const r of RECIPES) if (r.i.some(([i]) => ['mince', 'breast', 'thigh'].includes(i))) assert.ok(r.s.some((s) => /ягаан/i.test(s.p)), r.id);
});
test('CSP: inline script, гадны хаяг байхгүй', () => {
  const h = read('index.html'); assert.ok(!/<script>|<script [^>]*>[^<]|https?:/.test(h)); assert.ok(!/https?:|eval\(/.test(read('app.js') + read('style.css')));
});
