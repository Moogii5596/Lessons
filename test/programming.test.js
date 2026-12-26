const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const { L, X, Y, K, T, G, Z, C } = vm.runInNewContext(`${read('programming/data.js')}\n;({L,X,Y,K,T,G,Z,C})`);
const names = Object.values(X).flatMap((gs) => gs.flatMap((g) => g.split('|')[1].split(';').map((x) => x.slice(0, x.indexOf('=')))));

test('программчлал: модны хэл бүр агуулгатай, зорилго бүр байгаа хэл рүү заана', () => {
  const used = new Set(T.flatMap(([, s]) => s.split(' ')));
  assert.deepEqual([...used].sort(), Object.keys(L).sort());
  for (const i of used) { assert.equal(L[i].length, 6, i); assert.ok(X[i].length, i); }
  for (const [n, s] of G) for (const i of s.split(' ')) assert.ok(L[i], `${n}: ${i}`);
});
test('программчлал: нэр бүр тайлбартай, дотоод хэсэг бүр модонд байгаа', () => {
  for (const [i, gs] of Object.entries(X)) for (const g of gs) { const [k, v] = g.split('|'); assert.ok(K[k] || k.length > 1, `${i}: ${k}`); for (const x of v.split(';')) assert.match(x, /^[^=]+=.+/, `${i}: ${x}`); }
  for (const [n, parts] of Object.entries(Y)) { assert.ok(names.includes(n), n); for (const q of parts) assert.ok(q.length === 3 && q.every(Boolean), n); }
});
test('программчлал: токенууд нийлээд мөрөө бүрдүүлнэ', () => { for (const [n, tk, line] of Z) assert.equal(tk.map((x) => x[0]).join(''), line.replace(/ /g, ''), n); });
test('программчлал: JavaScript жишээг ажиллуулахад зөв хариулт гарна', () => {
  for (const c of C) {
    const out = []; vm.runInNewContext(c.js, { console: { log: (x) => out.push(String(x)) } });
    assert.equal(c.id === 'loop' ? `${out.length} удаа` : out.join(), c.a[c.k], c.n);
  }
});
test('программчлал: хуудас бүр inline script, гадны хаяггүй (CSP), интернэтгүй үед нээгдэнэ', () => {
  const sw = read('sw.js');
  for (const p of ['programming/index.html', 'programming/lavlah/index.html']) {
    const h = read(p);
    /* <a href> холбоос CSP-д саадгүй; бусад гадны хаяг (зураг, фонт, script) ажиллахгүй */
    assert.ok(!/<script>|https?:\/\/|\son\w+=/.test(h.replace(/<a href="https:\/\/[^"]+" target="_blank" rel="noopener">/g, '')), p);
    for (const [, a, b] of h.matchAll(/(?:src|href)="\/([^"]+)"|url\(\/([^)]+)\)/g)) assert.ok(fs.existsSync(`${__dirname}/../${a || b}`), `${p}: ${a || b}`);
  }
  for (const f of ['programming', 'programming/lavlah', 'programming/book.js', 'programming/data.js', 'programming/app.js']) assert.ok(sw.includes(`'${f}'`), f);
});
test('ном: битийн тооцоо зөв, гарчгийн холбоос бүр байгаа бүлэг рүү заана', () => {
  const { bin, bytes, sum, HEART } = vm.runInNewContext(`${read('programming/book.js')}\n;({bin,bytes,sum,HEART})`, { TextEncoder });
  for (let i = 0; i < 256; i++) { assert.equal(parseInt(bin(i), 2), i); assert.equal(eval(sum(i)), i); }
  assert.equal(bytes('A').length, 1); assert.equal(bytes('А').length, 2); assert.equal('А'.codePointAt(0), 1040); assert.equal(HEART.length, 8);
  const h = read('programming/index.html');
  for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) assert.ok(h.includes(`id="${id}"`), id);
});
test('ном: алхам бүр дүр зурагтай, id бүр байгаа, шуугианд 2 түвшин алдахгүй', () => {
  const h = read('programming/index.html'), js = read('programming/book.js');
  const of = (c) => [...h.matchAll(new RegExp(`class="${c}"[^>]*data-s="([a-z]+)"`, 'g'))].map((m) => m[1]);
  assert.ok(of('st').length > 5); assert.deepEqual(of('st'), of('sc'));
  for (const [, id] of js.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(h.includes(`id="${id}"`), id);
  const { signal, letter } = vm.runInNewContext(`${js}\n;({signal,letter})`, { TextEncoder }), bad = (n, a) => signal(n, a).filter((x) => x.bad).length;
  assert.equal(bad(2, .4), 0); assert.equal(bad(10, 0), 0); assert.ok(bad(10, .4) > 5);
  assert.equal(letter(65), 'A'); assert.equal(letter(65 ^ 32), 'a'); assert.equal(letter(200), '');
});
test('программчлал: цаасан номын үг харагдах бичвэрт байхгүй', () => {
  for (const p of ['programming/index.html', 'programming/lavlah/index.html']) assert.doesNotMatch(read(p), /гарчиг|гарчг|бүлэг|бүлг|лавлах[^"]|(^|[^а-яөүё])ном([^а-яөүё]|ын|ы|д|оо)/i, p);
});
test('программчлал: дүр зураг бүр зааварт (ASK) бичигдсэн', () => {
  const js = read('programming/book.js'), a = js.slice(js.indexOf('const ASK'), js.indexOf('const ring'));
  for (const [, s] of read('programming/index.html').matchAll(/class="sc" data-s="([a-z]+)"/g)) assert.match(a, new RegExp(`\\n    ${s}: \\['`), s);
});
test('программчлал: дэлгэцийн хаягийн нэр (#why) ямар ч id-тай давхцахгүй', () => {
  const h = read('programming/index.html');
  for (const n of ['kod', 'ner', ...[...h.matchAll(/class="st" data-s="([a-z]+)"/g)].map((m) => m[1])]) assert.ok(!h.includes(`id="${n}"`), n);
});
test('программчлал: «Гүнзгий» тайлбар бүр эх сурвалжтай, нүүр ба төгсгөлийн үг нэг', () => {
  const h = read('programming/index.html'), js = read('programming/book.js');
  const deep = [...h.matchAll(/<div class="deep" hidden>(.*?)<\/div><\/section>/gs)];
  assert.equal(deep.length, [...h.matchAll(/class="st" data-s/g)].length);
  for (const [, d] of deep) assert.match(d, /<p class="src">Эх сурвалж: <a href="https:/);
  assert.ok(js.includes("bytes('КОД')") && js.includes("WORD = 'КОД'"));
});
test('программчлал: нэр томьёо анх гарахдаа англи бичлэгтэй', () => {
  const h = read('programming/index.html'), body = h.slice(h.indexOf('id="txt"'), h.indexOf('id="dec"')).replace(/<h2>.*?<\/h2>/g, '');
  for (const [mn, en] of [['процессор', 'processor'], ['транзистор', 'transistor'], ['байт', 'byte'], ['пиксел', 'pixel']]) assert.equal(body.slice(body.indexOf(mn)).indexOf(`${mn} (${en})`), 0, mn);
  assert.ok(body.includes('бит (bit)') && body.includes('программ (program)'));
  for (const c of C) assert.ok(c.e, c.n);
  assert.equal(K.S[0], 'Сан (library)');
});
