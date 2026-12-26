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
test('Бичлэг, зураг бүр байгаа, зохиогч, лицензтэй', () => {
  const { RECIPES: R, PHOTO, CLIPS, clip } = vm.runInNewContext(`${read('data.js')}\n${read('art.js')}\n${read('credits.js')}\n${read('media.js')}\n;({RECIPES,PHOTO,CLIPS,clip})`, { matchMedia: () => ({ matches: false }) });
  const has = (f) => fs.existsSync(`${__dirname}/../mealrecipe/${f}`), used = new Set();
  for (const r of R) for (const s of r.s) { const c = clip(s, r); if (c) { assert.ok(CLIPS.includes(c), `${r.id}: ${c}`); used.add(c); } else assert.ok(s.sc === 'serve' || PHOTO[`_${s.sc}`], `${r.id}: ${s.sc}`); }
  for (const c of CLIPS) { assert.ok(used.has(c), c); assert.ok(has(`clip/${c}.mp4`) && has(`clip/${c}.jpg`), c); }
  for (const f of fs.readdirSync(`${__dirname}/../mealrecipe/photo`)) assert.ok(PHOTO[f.slice(0, -4)], f);
  for (const [k, [who, lic, url, page]] of Object.entries(PHOTO)) { assert.ok(has(`photo/${k}.jpg`), k); assert.ok(who && page.startsWith('https://commons.wikimedia.org/wiki/File:'), k); assert.match(lic, /^(CC BY(-SA)? [1-4]\.\d|CC0|нийтийн өмч)$/, k); if (lic.startsWith('CC')) assert.match(url, /^https:\/\/creativecommons\.org\//, k); }
});
test('CSP: inline script, гадны хаяг байхгүй', () => {
  const h = read('index.html'); assert.ok(!/<script>|<script [^>]*>[^<]|(src|<link[^>]*href)="(https?:)?\/\//.test(h)); assert.ok(!/https?:|eval\(/.test(read('app.js') + read('style.css')));
});
