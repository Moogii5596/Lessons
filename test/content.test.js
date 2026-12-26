const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const Trace = require('../trace.js');
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const load = (f, names) => vm.runInNewContext(`${read(f)}\n;({${names}})`, { Math });
const { L, WORDS, UNITS, EXTRA, ALIKE, WHY, T, PAIRS, UNITS2 } = load('lessons/english.js', 'L,WORDS,UNITS,EXTRA,ALIKE,WHY,T,PAIRS,UNITS2');
const { STROKES } = load('lessons/strokes.js', 'STROKES');
const { MK } = load('lessons/math.js', 'MK');
const img = (w) => fs.existsSync(`${__dirname}/../img/${w}.png`);
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

test('26 үсэг, тус бүр нэг нэгжид, зураг, андуурдаг хэлбэртэй', () => {
  assert.equal(UNITS.map((u) => u.l).join('').split('').sort().join(''), ABC);
  for (const c of ABC) { assert.equal(L[c].length, 5, c); assert.ok(L[c][2].includes(c.toLowerCase()), c); assert.ok(img(L[c][2]), c); assert.ok(ALIKE[c.toLowerCase()]); }
});
test('нэгжийн үг, өгүүлбэр зөвхөн үзсэн үсгээс бүрдэнэ', () => {
  let known = '';
  for (const u of UNITS) {
    known += u.l;
    for (const t of [...u.w, ...u.s.map((s) => s[0])]) for (const c of t.toUpperCase().replace(/[^A-Z]/g, '')) assert.ok(known.includes(c), `${t}: ${c}`);
    assert.ok(u.w.length);
    for (const [, mn, w, no] of u.s) { assert.ok(mn); for (const x of [w, ...no.split(' ')]) assert.ok(WORDS[x], x); assert.ok(!no.split(' ').includes(w)); }
  }
});
test('үг бүр зурагтай, авиагийн задаргаа нь үгтэйгээ таарна, интернэтгүй үед ч бий', () => {
  const off = read('sw.js').match(/WORDS = '([^']+)'/)[1].split(' ');
  for (const f of fs.readdirSync(`${__dirname}/../img`)) assert.ok(off.includes(f.slice(0, -4)), f);
  for (const [w, d] of Object.entries(WORDS)) { assert.ok(img(w), w); assert.equal(d[2].split(' ').map((x) => x.split(':')[0]).join(''), w); }
  for (const w of [...UNITS.flatMap((u) => u.w), ...UNITS2.flatMap((u) => u.w), ...EXTRA.flatMap((x) => x[1])]) assert.ok(WORDS[w], w);
  for (const s of read('index.html').matchAll(/<script src="([^"]+)"/g)) assert.ok(read('sw.js').includes(`'${s[1]}'`), s[1]);
});
test('андуурдаг үсгийн асуулт бүр тайлбартай', () => { for (const [w, c, y, n] of T) { assert.ok(w.includes(c)); assert.ok(WHY[c]); assert.notEqual(y, n); } });
test('бодлогын хариу зөв', () => {
  MK.forEach((mk, l) => { for (let i = 0; i < 500; i++) { const [q, a] = mk(); assert.equal(eval(q.replace('−', '-').replace('×', '*').replace('÷', '/')), a, `${l + 1}: ${q}`); assert.ok(Number.isInteger(a) && a >= 0 && a <= 100, q); } });
});

/* ── Бичих дараалал ── */
const F = 200;
const path = (d) => {
  const out = []; let p;
  for (const [, k, a] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = a.trim().split(/[ ,]+/).map(Number);
    if (k === 'C') for (let i = 1; i <= 40; i++) { const t = i / 40, u = 1 - t; out.push([0, 1].map((j) => u ** 3 * p[j] + 3 * u * u * t * n[j] + 3 * u * t * t * n[j + 2] + t ** 3 * n[j + 4])); }
    else if (k === 'L') for (let i = 1; i <= 40; i++) out.push([p[0] + (n[0] - p[0]) * i / 40, p[1] + (n[1] - p[1]) * i / 40]);
    else out.push([n[0], n[1]]);
    p = out[out.length - 1];
  }
  return out;
};
/* ойролцоо хэмжээ: том .55×.64, жижиг .4×(.42 | .66) */
const size = (c) => (c < 'a' ? ['I' === c ? .3 : 'MW'.includes(c) ? .75 : .52, .64] : ['il'.includes(c) ? .04 : 'mw'.includes(c) ? .65 : .4, 'bdfhkltgjpqyi'.includes(c) ? .66 : .42]);
const letter = (c) => { const [w, h] = size(c); return STROKES[c].map((d) => { const q = path(d); return Trace.length(q) < .01 ? [[w * F / 2 + 50, q[0][1] * h * F + 50]] : Trace.even(q.map(([x, y]) => [x * w * F + 50, y * h * F + 50]), F * .02); }); };
const ALL = Object.keys(STROKES);
const shake = (s, a, k = 1, dx = 0) => s.map((q, i) => { const r = i * 2.1; return q.map((p, j) => [(p[0] + Math.sin(j / 5 + r) * a) * k + dx, (p[1] + Math.cos(j / 6 + r) * a) * k + dx]); });
const follow = (pts, target) => { const t = Trace.tracker(target, F * .15); for (const p of pts) t.feed(p); return t.done() && !t.bad; };

test('52 үсэг бүр зурлагатай; хүүхдийн жаахан чичирсэн зурлагыг зөвшөөрнө', () => {
  assert.equal(ALL.length, 52);
  for (const c of ALL) letter(c).forEach((s, i) => assert.ok(follow(shake([s], 7)[0], s), `${c} ${i + 1}`));
});
test('урвуу чиглэлийг зөвшөөрөхгүй', () => {
  for (const c of ALL) letter(c).forEach((s, i) => { if (s.length > 1) assert.ok(!follow([...s].reverse(), s), `${c} ${i + 1}`); });
});
test('цээжээр: зөв дараалал, өөр хэмжээ, өөр байрлалд ч танина', () => { for (const c of ALL) for (const k of [.7, 1, 1.4]) assert.equal(Trace.judge(shake(letter(c), 6, k, 30), letter(c), F), 'ok', `${c} ${k}`); });
test('цээжээр: буруу дараалал, буруу чиглэлийг ялгана', () => {
  for (const c of ALL) { const s = letter(c); if (s.length > 1) assert.notEqual(Trace.judge([...s].reverse(), s, F), 'ok', c); if (s[0].length > 1) assert.notEqual(Trace.judge(s.map((q) => [...q].reverse()), s, F), 'ok', `${c} урвуу`); }
});
test('цээжээр: өөр үсгийг зөв гэхгүй', () => {
  const bad = []; for (const c of ALL) for (const x of ALL) if (x.toLowerCase() !== c.toLowerCase() && Trace.judge(letter(x), letter(c), F) === 'ok') bad.push(`${c}←${x}`);
  /* хэмжээг тэгшилсний дараа ойролцоо болдог, мөрөн дээр андуурагдахгүй том–жижиг хос */
  assert.deepEqual(bad.filter((b) => !['I←l', 'l←I', 'a←Q', 'u←M', 'v←U'].includes(b)), []);
});
test('дутуу үсгийг зөв гэхгүй', () => { for (const c of ALL) { const s = letter(c); if (s.length > 1) assert.notEqual(Trace.judge(s.slice(0, -1), s, F), 'ok', c); } });
const word = (w) => { let x = 0; return [...w].flatMap((c) => { const base = 'gjpqy'.includes(c) || 'bdfhklti'.includes(c) ? 0 : .24, s = letter(c).map((q) => q.map((p) => [p[0] + x, p[1] + (('gjpqy'.includes(c) ? .24 : base) * F)])); x += (size(c)[0] + .16) * F; return s; }); };
test('үгийг бүхэлд нь цээжээр бичихэд танина, өөр үгийг ялгана', () => {
  const W = UNITS.flatMap((u) => u.w);
  for (const w of W) assert.equal(Trace.judge(shake(word(w), 6, .5, 20), word(w), F), 'ok', w);
  for (const w of W) for (const v of W) if (v !== w) assert.notEqual(Trace.judge(word(v), word(w), F), 'ok', `${w}←${v}`);
});
test('гараа өргөөд босоо зураасыг дээрээс нь зурахыг зөвшөөрнө (a, d, q, u)', () => {
  for (const c of 'adqu') { const [s] = letter(c), i = Trace.turn(s, Trace.turn(s, 0) > s.length * .5 ? 0 : Trace.turn(s, 0)); assert.equal(Trace.judge([s.slice(0, i - 8), s.slice(i)], letter(c), F), 'ok', c); }
});
test('заавар зураас огцом эргэлт дээр тасарна', () => { for (const c of 'abdghmnpqru') { const [s] = letter(c); assert.ok(Trace.turn(s, 0) < s.length - 3, c); } for (const c of 'cosl') { const [s] = letter(c); assert.equal(Trace.turn(s, 0), s.length - 1, c); } });
test('дуугаргах үсэг, үг, өгүүлбэр бүр бичлэгтэй, интернэтгүй үед ч байна', () => {
  const slug = (t) => (/^[a-z]$/i.test(t) ? `letter-${t.toLowerCase()}` : t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''));
  const need = [...ABC, ...Object.keys(WORDS), ...Object.values(L).map((x) => x[2]), ...T.map((x) => x[0]), ...[...UNITS, ...UNITS2].flatMap((u) => u.s.map((x) => x[0]))].map(slug);
  const { FILES } = vm.runInNewContext(`${read('sw.js')}\n;({FILES})`, { self: { addEventListener() {} } });
  for (const n of need) { assert.ok(fs.existsSync(`${__dirname}/../audio/${n}.mp3`), n); assert.ok(FILES.includes(`audio/${n}.mp3`), `sw ${n}`); }
  for (const f of FILES) if (/\.(mp3|png)$/.test(f)) assert.ok(fs.existsSync(`${__dirname}/../${f}`), f);
});
test('видёо, зураг нь байгаа, CSP зөвшөөрсөн', () => { for (const [, f] of read('index.html').matchAll(/(?:src|poster)="(video\/[^"]+)"/g)) assert.ok(fs.existsSync(`${__dirname}/../${f}`), f); assert.match(read('vercel.json'), /media-src 'self' blob:/); });
test('ахиц API-д нээлттэй схемээр хадгалагдана (public хаалттай)', () => { assert.match(read('account.js'), /db: \{ schema: 'ubzamch_api' \}/); });
test('танилцуулга хуудасны тоо, зураг бодит агуулгатай таарна', () => {
  const h = read('index.html'), a = read('account.js');
  assert.ok(h.includes(`${(UNITS.length + UNITS2.length) * 3} хичээл, ${Object.keys(WORDS).length} үг бэлэн`));
  for (const [, f] of a.match(/FACES = \{(.*?)\}/)[1].matchAll(/(\w+):/g)) assert.ok(img(f), f);
});
test('монгол заавар бүр бичлэгтэй, нэр давхардахгүй', () => {
  const { NAMES } = load('voice.js', 'NAMES'), a = read('app.js'), has = (f) => fs.existsSync(`${__dirname}/../voice/${f}.mp3`);
  assert.equal(new Set(NAMES.map((n) => n.toLowerCase())).size, NAMES.length); NAMES.forEach((n, i) => assert.ok(has(`n${i}`), n));
  const { CALLED } = load('voice.js', 'CALLED'); for (const n of CALLED) { const i = NAMES.indexOf(n); assert.ok(i >= 0, n); for (const v of ['', '-2', '-3']) assert.ok(has(`n${i}${v}`), n + v); }
  const used = [...a.matchAll(/(?:tell|hint)\(((?:'[\w-]+'(?:, )?)+)/g)].flatMap((m) => m[1].match(/[\w-]+/g)).concat([...a.match(/GUIDE = \{(.*?)\}/)[1].matchAll(/: '(\w+)'/g)].map((m) => m[1])).filter((k) => k !== 'NAME');
  assert.ok(used.length > 20); const { FILES } = vm.runInNewContext(`${read('sw.js')}\n;({FILES})`, { self: { addEventListener() {} } });
  for (const k of [...used, 'next', 'finish', 'chapter', 'start-27', 'done-27', 'welcome']) { assert.ok(has(k), k); assert.ok(FILES.includes(`voice/${k}.mp3`), `sw ${k}`); }
});

/* ── Бүлэг 2: хос үсэг ── */
test('9 хос үсэг: үг бүр WORDS-д бий, хос үсгээ агуулна, өгүүлбэрийн зураг зөв, буруу нь ялгаатай', () => {
  assert.deepEqual(UNITS2.map((u) => u.d), Object.keys(PAIRS)); assert.equal(UNITS2.length, 9);
  for (const { d, w, s } of UNITS2) {
    const [snd, ex, note] = PAIRS[d]; assert.ok(snd && note && WORDS[ex] && w.includes(ex) && ex.includes(d), d);
    assert.equal(w.length, 4, d); for (const x of w) { assert.ok(WORDS[x], x); assert.ok(x.includes(d), `${d}: ${x}`); }
    assert.equal(s.length, 2, d);
    for (const [en, mn, right, no] of s) { const xs = [right, ...no.split(' ')]; assert.ok(en && mn); assert.equal(new Set(xs).size, 3, en); for (const x of xs) assert.ok(WORDS[x], x); }
  }
});
test('Бүлэг 2-ын үг, өгүүлбэрт хараахан заагаагүй хос үсэг алга («the»-ээс бусад)', () => {
  const bad = [];
  UNITS2.forEach(({ w, s }, i) => {
    const later = Object.keys(PAIRS).slice(i + 1);
    for (const t of [...w, ...s.map((x) => x[0])]) for (const x of t.toLowerCase().match(/[a-z]+/g)) if (x !== 'the') for (const d of later) if (x.includes(d)) bad.push(`${UNITS2[i].d}: «${x}» дотор ${d} (${t})`);
  });
  assert.deepEqual(bad, []);
});
test('хос үсэг бүрийг цээжээр бичихэд танина, өөр хос үсгийг ялгана', () => {
  const ds = Object.keys(PAIRS);
  for (const d of ds) assert.equal(Trace.judge(shake(word(d), 6, .5, 20), word(d), F), 'ok', d);
  for (const d of ds) for (const x of ds) if (x !== d) assert.notEqual(Trace.judge(word(x), word(d), F), 'ok', `${d}←${x}`);
});
test('Бүлэг 2-ын үгийг бүхэлд нь цээжээр бичихэд танина, өөр үгийг ялгана', () => {
  const W = UNITS2.flatMap((u) => u.w);
  for (const w of W) assert.equal(Trace.judge(shake(word(w), 6, .5, 20), word(w), F), 'ok', w);
  for (const w of W) for (const v of W) if (v !== w) assert.notEqual(Trace.judge(word(v), word(w), F), 'ok', `${w}←${v}`);
});
test('«Үг уншъя»: үгийн хэсэг бүр авианы бичлэгтэй, илүү бичлэг алга', () => {
  const { soundOf, SOUND_OF, SOUND_EX } = load('lessons/english.js', 'soundOf,SOUND_OF,SOUND_EX');
  const { FILES } = vm.runInNewContext(`${read('sw.js')}\n;({FILES})`, { self: { addEventListener() {} } });
  const ids = (w) => WORDS[w][2].split(' ').map((_, i) => soundOf(w, i)), used = new Set(), pairs = new Set();
  for (const w of Object.keys(WORDS)) ids(w).forEach((id, i) => {
    assert.ok(id, `${w} ${i}`); used.add(id); pairs.add(WORDS[w][2].split(' ')[i]);
    assert.ok(fs.existsSync(`${__dirname}/../audio/sound-${id}.mp3`), id); assert.ok(FILES.includes(`audio/sound-${id}.mp3`), `sw ${id}`);
  });
  const all = [...used].sort(), clips = fs.readdirSync(`${__dirname}/../audio`).filter((f) => f.startsWith('sound-')).map((f) => f.slice(6, -4)).sort();
  assert.deepEqual(clips, all); assert.deepEqual(FILES.filter((f) => f.startsWith('audio/sound-')).map((f) => f.slice(12, -4)).sort(), all);
  assert.deepEqual(Object.keys(SOUND_EX).sort(), all); assert.deepEqual(Object.keys(SOUND_OF).filter((x) => !pairs.has(x)), [], 'хэрэглэгдээгүй хос');
  for (const [id, w] of Object.entries(SOUND_EX)) assert.ok(WORDS[w] && ids(w).includes(id), `${id}: ${w}`);
  assert.equal(ids('ball')[1], 'or'); assert.equal(ids('watch')[1], 'o'); assert.equal(ids('giraffe')[3], 'ar'); assert.equal(ids('zebra')[4], 'uh');
  assert.equal(ids('umbrella')[0], 'u'); assert.equal(ids('umbrella')[6], 'uh'); assert.equal(ids('panda')[1], 'a'); assert.equal(ids('panda')[4], 'uh');
});
test('админ хуудас: бүх бичлэг жагсаалтад нэг удаа, файл нь бий', () => {
  const src = `${read('lessons/english.js')}\n${read('admin.js')}\n;reviewItems()`, xs = vm.runInNewContext(src, { Math });
  assert.equal(new Set(xs.map((x) => x.key)).size, xs.length);
  for (const x of xs) { assert.ok(fs.existsSync(`${__dirname}/../audio/${x.key}.mp3`), x.key); assert.ok(img(x.img), x.img); assert.match(x.key, /^[a-z]+(-[a-z]+)*$/); }
  assert.equal(xs.filter((x) => x.group === 'Бүлэг 2').length, 54);
  const extra = fs.readdirSync(`${__dirname}/../audio`).map((f) => f.slice(0, -4)).filter((k) => !xs.some((x) => x.key === k)); assert.deepEqual(extra, ['yellow', 'yes']);
});
test('хуваалцах: og зураг 1200×630 PNG, холбоос lessons.gobiverse.com, хуваалцах товч хоёр газар', () => {
  const png = fs.readFileSync(`${__dirname}/../icons/og.png`);
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200); assert.equal(png.readUInt32BE(20), 630);
  const html = read('index.html');
  assert.match(html, /<meta property="og:image" content="https:\/\/lessons\.gobiverse\.com\/icons\/og\.png">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/lessons\.gobiverse\.com\/">/);
  assert.equal((html.match(/data-share>/g) || []).length, 2);
});
