const test = require('node:test');
const assert = require('node:assert');
const { guess } = require('../device.js');
const Pen = require('../pen.js');
const g = (ua, touch, side, coarse) => guess({ ua, touch, side, coarse });

test('таблет, утас, компьютерыг ялгана', () => {
  const rows = [
    ['tablet', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15', 5, 820, true], /* iPad */
    ['tablet', 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) Mobile/15E148', 5, 768, true],
    ['tablet', 'Mozilla/5.0 (Linux; Android 14; SM-X200) Chrome/140.0.0.0 Safari/537.36', 5, 800, true],
    ['tablet', 'Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile Safari/537.36', 5, 800, true], /* Mobile гэж бичдэг таблет */
    ['tablet', 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0.0.0 Safari/537.36', 5, 800, true], /* компьютерын хувилбараар нээсэн */
    ['phone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148', 5, 393, true],
    ['phone', 'Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile Safari/537.36', 5, 412, true],
    ['desktop', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15', 0, 900, false],
    ['desktop', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0', 0, 1080, false],
    ['desktop', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0', 10, 1080, false], /* мэдрэгчтэй зөөврийн компьютер */
  ];
  for (const [want, ...r] of rows) assert.equal(g(...r), want, r.join(' '));
});
test('үзгээр бичиж байхад алганы хүрэлтийг тоохгүй, хуруугаар бичдэг хүүхдэд саад болохгүй', () => {
  const touch = (timeStamp, width = 20) => ({ pointerType: 'touch', timeStamp, width, height: width });
  assert.equal(Pen.palm(touch(1000)), false); assert.equal(Pen.palm(touch(1000, 80)), false);
  Pen.note({ pointerType: 'pen', timeStamp: 2000 });
  assert.equal(Pen.palm(touch(4000)), true); assert.equal(Pen.palm(touch(9000)), false); assert.equal(Pen.palm(touch(9000, 80)), true);
  assert.equal(Pen.palm({ pointerType: 'pen', timeStamp: 2100, width: 1 }), false);
});
test('даралт ихсэхэд зураас бүдүүрнэ, даралтгүй үзэг жигд', () => {
  assert.equal(Pen.wide(undefined), 1); assert.equal(Pen.wide(Pen.force({ pressure: .5 })), 1); assert.equal(Pen.force({ pressure: 0 }), .5);
  assert.ok(Pen.wide(.9) > Pen.wide(.2)); assert.ok(Pen.force({ pressure: 1 }, .2) < .6);
});
