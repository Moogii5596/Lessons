const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const { L, X, Y, K, T, G, Z, C } = vm.runInNewContext(`${read('programming/data.js')}\n;({L,X,Y,K,T,G,Z,C})`);
const PAGES = ['programming/index.html', 'programming/kod/index.html', 'programming/oilgolt/index.html', 'programming/hel/index.html', 'programming/san/index.html', 'programming/web/index.html', 'programming/ai/index.html'], LOGIC = ['programming/book.js', 'programming/kod.js', 'programming/oilgolt.js', 'programming/hel.js', 'programming/san.js', 'programming/web.js', 'programming/ai.js'];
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
  for (const p of [...PAGES, 'programming/lavlah/index.html']) {
    const h = read(p);
    /* <a href> холбоос CSP-д саадгүй; бусад гадны хаяг (зураг, фонт, script) ажиллахгүй */
    assert.ok(!/<script>|https?:\/\/|\son\w+=/.test(h.replace(/<a href="https:\/\/[^"]+" target="_blank" rel="noopener">/g, '')), p);
    for (const [, a, b] of h.matchAll(/(?:src|href)="\/([^"]+)"|url\(\/([^)]+)\)/g)) assert.ok(fs.existsSync(`${__dirname}/../${a || b}`), `${p}: ${a || b}`);
  }
  for (const f of ['programming', 'programming/lavlah', 'programming/book.js', 'programming/stage.js', 'programming/stage.css', ...LOGIC, ...PAGES.map((p) => p.replace('/index.html', '')), 'programming/data.js', 'programming/app.js']) assert.ok(sw.includes(`'${f}'`), f);
});
test('ном: битийн тооцоо зөв, гарчгийн холбоос бүр байгаа бүлэг рүү заана', () => {
  const { bin, bytes, sum, HEART } = vm.runInNewContext(`${read('programming/book.js')}\n;({bin,bytes,sum,HEART})`, { TextEncoder });
  for (let i = 0; i < 256; i++) { assert.equal(parseInt(bin(i), 2), i); assert.equal(eval(sum(i)), i); }
  assert.equal(bytes('A').length, 1); assert.equal(bytes('А').length, 2); assert.equal('А'.codePointAt(0), 1040); assert.equal(HEART.length, 8);
  const h = read('programming/index.html');
  for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) assert.ok(h.includes(`id="${id}"`), id);
});
test('программчлал: алхам бүр дүр зурагтай, id бүр байгаа, заавартай (ASK)', () => {
  PAGES.forEach((p, n) => {
    const h = read(p), js = read(LOGIC[n]), of = (c) => [...h.matchAll(new RegExp(`class="${c}(?: dn)?"[^>]*data-s="([a-z]+)"`, 'g'))].map((m) => m[1]);
    assert.ok(of('st').length > 3, p); assert.deepEqual(of('st'), of('sc'));
    for (const [, id] of js.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok((h + read('programming/stage.js')).includes(`id="${id}"`), `${p}: ${id}`);
    const a = js.slice(js.indexOf('const ASK')); for (const s of of('sc')) assert.match(a, new RegExp(`\\n    ${s}: \\['`), s);
  });
});
test('программчлал: шуугианд 2 түвшин алдахгүй', () => {
  const { signal, letter } = vm.runInNewContext(`${read('programming/book.js')}\n;({signal,letter})`, { TextEncoder }), bad = (n, a) => signal(n, a).filter((x) => x.bad).length;
  assert.equal(bad(2, .4), 0); assert.equal(bad(10, 0), 0); assert.ok(bad(10, .4) > 5);
  assert.equal(letter(65), 'A'); assert.equal(letter(65 ^ 32), 'a'); assert.equal(letter(200), '');
});
test('программчлал: «Сэдвүүд» цонхны нэр, хаяг хуудас бүртэйгээ таарна', () => {
  const T2 = vm.runInNewContext(`${read('programming/stage.js')}\n;TOPICS`); assert.equal(T2.length, PAGES.length);
  T2.forEach((t, n) => {
    const h = read(PAGES[n]), st = [...h.matchAll(/<section class="st(?: dn)?" data-s="([a-z]+)"><h2>(.*?)<\/h2>/g)].map((m) => [m[1], m[2]]);
    assert.equal(JSON.stringify(t.s.slice(0, st.length)), JSON.stringify(st)); for (const [k] of t.s.slice(st.length)) assert.match(read(LOGIC[n]), new RegExp(`\\), '${k}'\\]`));
    for (const [k] of t.s) assert.ok(!h.includes(`id="${k}"`), `${k}: id-тай давхцвал хөтөч өөрөө гүйлгэнэ`);
  });
});
test('программчлал: «Код гэж юу вэ?»-ийн машины код, тоо, алхам зөв', () => {
  const { machine, flips, walk, acc } = vm.runInNewContext(`${read('programming/kod.js')}\n;({machine,flips,walk,acc})`);
  assert.equal(machine(5).map((b) => b.toString(16).padStart(2, '0')).join(' '), 'b8 05 00 00 00 83 c0 03');
  assert.equal(flips(5, 6), 2); assert.equal(flips(5, 4), 1); assert.match(walk(3), /1 дутлаа/); assert.match(walk(4), /ирлээ/); assert.match(walk(6), /мөргөлөө/); assert.equal(acc(5), '5-ыг');
});
test('программчлал: цаасан номын үг харагдах бичвэрт байхгүй', () => {
  for (const p of [...PAGES, 'programming/lavlah/index.html', 'programming/stage.js', ...LOGIC]) assert.doesNotMatch(read(p).replace(/\/\*.*?\*\//gs, ''), /гарчиг|гарчг|бүлэг|бүлг|лавлах[^"]|(^|[^а-яөүё])ном([^а-яөүё]|ын|ы|д|оо)/i, p);
});
test('программчлал: «Гүнзгий» тайлбар бүр эх сурвалжтай, нүүр ба төгсгөлийн үг нэг', () => {
  for (const p of PAGES) {
    const h = read(p), deep = [...h.matchAll(/<div class="deep" hidden>(.*?)<\/div><\/section>/gs)];
    assert.equal(deep.length, [...h.matchAll(/class="st(?: dn)?" data-s/g)].length);
    for (const [, d] of deep) assert.match(d, /<p class="src">Эх сурвалж: <a href="https:/);
  }
  const js = read('programming/book.js');
  assert.ok(js.includes("bytes('КОД')") && js.includes("WORD = 'КОД'"));
});
test('программчлал: нэр томьёо анх гарахдаа англи бичлэгтэй', () => {
  const h = read('programming/index.html'), body = h.slice(h.indexOf('id="txt"'), h.indexOf('id="dec"')).replace(/<h2>.*?<\/h2>/g, '');
  for (const [mn, en] of [['процессор', 'processor'], ['транзистор', 'transistor'], ['байт', 'byte'], ['пиксел', 'pixel']]) assert.equal(body.slice(body.indexOf(mn)).indexOf(`${mn} (${en})`), 0, mn);
  assert.ok(body.includes('бит (bit)') && body.includes('программ (program)'));
  const k = read('programming/kod/index.html'); for (const x of ['Код (code)', 'алгоритм (algorithm)', 'хувьсагч (variable)', 'компилятор (compiler)', 'интерпретатор (interpreter)']) assert.ok(k.includes(x), x);
  const all = PAGES.slice(2).map(read).join('\n'); for (const x of ['нөхцөл (condition)', 'давталт (loop)', 'жагсаалт (list)', 'функц (function)', 'синтакс (syntax)', 'Сан (library)', 'Хэрэгсэл (tool)', 'хамаарал (dependency)', 'машин сургалт (machine learning)', 'хиймэл оюун (artificial intelligence, AI)', 'сервер (server)', 'Өгөгдлийн сан (database)']) assert.ok(all.includes(x), x);
  for (const c of C) assert.ok(c.e, c.n);
  assert.equal(K.S[0], 'Сан (library)');
});
test('программчлал: сагсны код, шооны цэг, хайлт зөв; сэдвүүд хоорондоо холбогдсон', () => {
  const get = (f, n) => vm.runInNewContext(`${read(`programming/${f}.js`)}\n;({${n}})`);
  const { trace, tell } = get('oilgolt', 'trace,tell'), last = (a) => a[a.length - 1][1];
  assert.equal(last(trace([1500, 3200])), 6700); assert.equal(last(trace([1500, 3200, 2500])), 7200); assert.equal(last(trace([])), 2000); assert.equal(last(trace([2500, 2500])), 5000);
  for (const s of [[1500, 3200], [], [5000]]) for (const r of trace(s)) assert.doesNotMatch(tell(r), /undefined|NaN|null/);
  assert.equal(tell(trace([1500, 3200])[5]), '1500 дээр 3200 нэмээд 4700 боллоо');
  get('san', 'DICE').DICE.forEach((d, i) => assert.equal(d.length, i + 1)); assert.equal(get('web', 'over').over(5000).length, 2);
  const { answer, SAID } = get('ai', 'answer,SAID'); assert.equal(JSON.stringify(SAID.map((x) => answer(x)[0])), '[0,1,2]'); assert.equal(answer(SAID[0])[1], 'Яагаад ядарч байна вэ?');
  const url = (p) => `/${p.replace('/index.html', '')}`;
  PAGES.forEach((p, i) => { const js = read(LOGIC[i]); if (PAGES[i + 1]) assert.ok(js.includes(`next: '${url(PAGES[i + 1])}'`), p); if (i) { const m = js.match(/prev: '([^#]+)#([a-z]+)'/); assert.equal(m[1], url(PAGES[i - 1])); assert.ok(new RegExp(`data-s="${m[2]}"`).test(read(PAGES[i - 1])) || read(LOGIC[i - 1]).includes(`'${m[2]}']`), m[2]); } });
});
