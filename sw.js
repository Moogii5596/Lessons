/* Интернэттэй үед шинийг авч хадгална, интернэтгүй үед хадгалснаас нээнэ. */
const CACHE = 'lessons-v48';
const WORDS = 'ant apple ball bath bear bee boat boot box broom brush bus cat cheese cherry chess chick chips clock coat cow cup dog duck egg fish fox frog giraffe goat hat horse jet king lion lollipop milk monkey moon nail nose nut owl panda pen pig queen rain ring road rose sheep shell ship shrimp sleep snail soap sock song spoon strong sun think thread thumb tiger tooth torch train tree truck umbrella van violin watch web wing yo-yo zebra';
/* Зураггүй дуу: үсэг, өгүүлбэр, нэмэлт үг */
const SOUNDS = 'a-big-ship-has-a-red-flag a-cat-sat-on-a-cup a-frog-is-in-a-box an-ant-sat-on-a-nut get-a-pen get-the-broom-and-help-me i-can-see-six-black-sheep i-like-milk i-love-my-dog it-is-a-big-fox it-is-a-bus it-is-a-pig letter-a letter-b letter-c letter-d letter-e letter-f letter-g letter-h letter-i letter-j letter-k letter-l letter-m letter-n letter-o letter-p letter-q letter-r letter-s letter-t letter-u letter-v letter-w letter-x letter-y letter-z mix-the-milk-with-a-spoon mum-has-a-big-gold-ring put-on-a-coat-it-is-cold put-the-red-thread-in-the-box the-boat-has-a-big-sail the-cat-likes-fish the-chick-sits-on-top-of-a-hat the-king-has-a-jet the-man-has-hot-chips-for-lunch the-queen-has-a-zebra the-red-truck-is-stuck-in-the-mud the-shell-is-in-the-wet-sand the-snail-left-a-wet-trail the-wet-cat-is-in-the-bath we-can-win-a-game-of-chess we-have-a-cow we-keep-the-cheese-in-a-box we-sing-a-long-song we-wait-for-the-next-train yellow yes';
/* «Үг уншъя»-гийн авианууд: audio/sound-<id>.mp3 */
const PHONES = 'a ai air ar b ch d e ee f g h i igh j k ks kw l m n ng o oa oo or ow p r s sh t th u uh v w z';
/* Монгол заавар; нэрсийн бичлэг ашиглахад нь хадгалагдана */
const GUIDE = 'hi resume alldone who oops again order start cont good wrong meet guide memory find pair hear intro read read2 listen gap spell match grasp sentence trap math demo book card welcome exam pass fail redo duo spot sound blank next finish chapter'.split(' ').concat(...Array.from({ length: 27 }, (_, i) => [`start-${i + 1}`, `done-${i + 1}`]));
const FILES = ['./', 'app.js', 'pwa.js', 'config.js', 'merge.js', 'exam.js', 'account.js', 'privacy.html', 'vendor/supabase.js', 'manifest.webmanifest', 'voice.js', 'trace.js', 'device.js', 'pen.js', 'notebook.js', 'writer.js', 'lessons/english.js', 'lessons/strokes.js', 'lessons/math.js', 'programming', 'programming/book.js', 'programming/stage.js', 'programming/stage.css', 'programming/kod', 'programming/kod.js', 'programming/oilgolt', 'programming/oilgolt.js', 'programming/hel', 'programming/hel.js', 'programming/san', 'programming/san.js', 'programming/web', 'programming/web.js', 'programming/ai', 'programming/ai.js', 'programming/lavlah', 'programming/data.js', 'programming/app.js',
  'fonts/andika-Regular.woff2', 'fonts/andika-Bold.woff2', 'icons/192.png', ...WORDS.split(' ').flatMap((w) => [`img/${w}.png`, `audio/${w}.mp3`]), ...GUIDE.map((s) => `voice/${s}.mp3`), ...SOUNDS.split(' ').map((s) => `audio/${s}.mp3`), ...PHONES.split(' ').map((s) => `audio/sound-${s}.mp3`)];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (new URL(e.request.url).searchParams.has('code')) return; /* нэвтрэлтийн нэг удаагийн кодыг хадгалахгүй */
  if (e.request.headers.has('range') || new URL(e.request.url).pathname.startsWith('/video/')) return; /* видёог хадгалахгүй, хэсэгчлэн татна */
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
