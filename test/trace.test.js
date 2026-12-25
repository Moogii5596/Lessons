const test = require('node:test');
const assert = require('node:assert');
const { resume } = require('../trace.js');

const M = ['guide', 'guide', 'memory'];
test('дундаа үлдсэн бичих алхам: таарвал үргэлжилнэ', () => {
  assert.deepEqual(resume({ i: 1, plan: M, n: 2, wrong: 0 }, M), { plan: M, n: 2, wrong: 0 });
  const again = ['guide', 'guide', 'guide', 'memory'];
  assert.deepEqual(resume({ plan: again, n: 2, wrong: 1 }, M), { plan: again, n: 2, wrong: 1 });
  assert.deepEqual(resume({ plan: ['guide', 'memory'], n: 0, wrong: 1 }, ['memory']), { plan: ['guide', 'memory'], n: 0, wrong: 1 });
  assert.deepEqual(resume({ plan: ['guide', 'guide'], n: 1, wrong: 2 }, ['memory']).plan, ['guide', 'guide']);
});
test('байхгүй, эвдэрсэн, таарахгүй утгатай бол эхнээс нь', () => {
  for (const v of [undefined, null, 5, 'x', {}, { plan: 'guide', n: 0, wrong: 0 }, { plan: M, n: 3, wrong: 0 }, { plan: M, n: -1, wrong: 0 }, { plan: M, n: 1.5, wrong: 0 }, { plan: M, n: '1', wrong: 0 },
    { plan: M, n: 1 }, { plan: M, n: 1, wrong: -1 }, { plan: M, n: 1, wrong: 1 }, { plan: ['guide', 'x', 'memory'], n: 1, wrong: 0 }, { plan: ['memory', 'guide', 'guide'], n: 1, wrong: 0 }, { plan: ['memory'], n: 0, wrong: 0 }]) assert.equal(resume(v, M), null, JSON.stringify(v));
});
