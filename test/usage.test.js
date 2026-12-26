const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const { usageRow, errorAt } = require('../merge.js');
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const { CHAPTERS, need } = require('../exam.js');
const { usageStats, lessonName, STEPS } = vm.runInNewContext(`${read('admin.js')}\n;({usageStats,lessonName,STEPS})`, { CHAPTERS, need });
const plain = (x) => JSON.parse(JSON.stringify(x)), SQL = read('supabase/migrations/0119_lessons_events.sql');

test('хэрэглээний мөр: зөвхөн нэрлэсэн талбар, илүү мэдээлэл орохгүй', () => {
  const r = usageRow('skip', { lesson: '0-1', step: 'write', n: 0, total: 9, name: 'Сараа' }, 'p1', 0, 'x');
  assert.deepEqual(r, { id: 'x', profile_id: 'p1', kind: 'skip', lesson: '0-1', step: 'write', n: 0, total: 9, detail: null, at: '1970-01-01T00:00:00.000Z' });
  const cols = /grant select, delete, insert \(([^)]+)\) on public/.exec(SQL)[1].split(', ');
  assert.deepEqual(Object.keys(r).sort(), cols.sort());
});
test('алдааны мэдээлэлд мессеж, нэр, хаягийн утга орохгүй; баазын шалгуурт таарна', () => {
  const ok = new RegExp(/detail ~ '([^']+)'/.exec(SQL)[1]), e = new TypeError('Сараа is not defined');
  e.stack = 'TypeError: Сараа is not defined\n    at go (https://lessons.gobiverse.com/app.js?code=SECRET:12:34)';
  assert.equal(errorAt(e), 'TypeError app.js:12:34'); assert.match(errorAt(e), ok);
  assert.equal(errorAt(null, 'https://x.mn/lessons/english.js', 5, 6), 'Error lessons/english.js:5:6');
  assert.equal(errorAt({ name: 'AbortError', stack: 'https://x.mn/app.js:1:1' }), null); assert.equal(errorAt('текст'), null); assert.equal(errorAt(null, '', 0, 0), null);
});
test('аппын илгээдэг төрөл, алхам бүр баазад зөвшөөрөгдсөн, админд нэртэй', () => {
  const app = read('app.js'), kinds = /kind in \(([^)]+)\)/.exec(SQL)[1].match(/[a-z]+/g);
  const sent = [...[...app.matchAll(/usage\(([^,{]+)/g)].flatMap((m) => m[1].match(/'([a-z]+)'/g) || []).map((x) => x.slice(1, -1)), 'error'];
  assert.deepEqual([...new Set(sent)].sort(), [...kinds].sort());
  const steps = /const STEP = \{([^}]+)\}/.exec(app)[1].split(',').map((x) => x.split(':')[0].trim());
  assert.deepEqual(Object.keys(STEPS).sort(), steps.sort());
});
test('хичээлийн нэр', () => assert.deepEqual(['0-0', '8-2', '10-0', '18-2', '0-3', '10-3', '9-3', '19-4', '0-5'].map(lessonName),
  ['Хичээл 1', 'Хичээл 27', 'Хичээл 28', 'Хичээл 54', 'Бүлэг 1, 1-р хэсгийн шалгалт', 'Бүлэг 2, 1-р хэсгийн шалгалт', 'Бүлэг 1-ийн шалгалт', 'Бүлэг 2-ийн давтлага 1', 'Бүлэг 1, 1-р хэсгийн давтлага 2']));
test('нэгтгэл: буцаж ирсэн, дуусгасан, гацсан, алдаа', () => {
  const at = (d, h = 4) => new Date(Date.UTC(2027, 0, 1 + d, h)).toISOString(), row = (p, kind, d, x = {}) => ({ profile_id: p, kind, at: at(d), ...x });
  const s = plain(usageStats([
    row('a', 'start', 0, { lesson: '0-0', step: 'meet' }), row('a', 'skip', 0, { lesson: '0-0', step: 'write' }), row('a', 'done', 0, { lesson: '0-0' }), row('a', 'exam', 8, { lesson: '0-3', n: 8, total: 10 }),
    row('b', 'start', 0, { lesson: '0-0', step: 'meet' }), row('b', 'quit', 1, { lesson: '0-0', step: 'write' }), row('b', 'exam', 1, { lesson: '0-3', n: 7, total: 10 }),
    row('c', 'start', 9, { lesson: '0-0', step: 'meet' }), row('c', 'error', 9, { detail: 'TypeError app.js:1:2' }), row('d', 'error', 9, { detail: 'TypeError app.js:1:2' }),
  ], Date.parse(at(10))));
  assert.deepEqual([s.people.length, s.active7, s.week2, s.back], [3, 2, 2, 1]);
  assert.deepEqual(s.lessons, [{ k: '0-0', exam: false, began: 3, done: 1, quit: 1, skip: 1 }, { k: '0-3', exam: true, began: 2, done: 1, quit: 0, skip: 0 }]);
  assert.deepEqual(s.stuck, [{ step: 'write', skip: 1, quit: 1, kids: 2 }]); assert.deepEqual([s.errors[0].n, s.errors[0].kids], [2, 2]);
  assert.equal(s.people[0].days, 2); assert.equal(s.people[0].done, 1);
});
test('өдөр Улаанбаатарын цагаар: 23:30, 00:30 хоёр өөр өдөр', () => {
  const s = usageStats(['2027-01-01T15:30:00Z', '2027-01-01T16:30:00Z'].map((at) => ({ profile_id: 'a', kind: 'start', lesson: '0-0', at })), Date.parse('2027-01-02T00:00:00Z'));
  assert.equal(s.people[0].days, 2);
});
test('хоосон үед', () => assert.deepEqual(plain(usageStats([], 0)), { people: [], lessons: [], stuck: [], errors: [], active7: 0, week2: 0, back: 0 }));
