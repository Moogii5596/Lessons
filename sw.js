/* Интернэттэй үед шинийг авч хадгална, интернэтгүй үед хадгалснаас нээнэ. */
const CACHE = 'lessons-v23';
const WORDS = 'ant apple ball bear bee box bus cat cow cup dog duck egg fish fox frog goat giraffe hat horse jet king lion lollipop milk monkey moon nose nut owl panda pen pig queen rose sun tiger umbrella van violin watch web yo-yo zebra';
/* Зураггүй дуу: үсэг, өгүүлбэр, нэмэлт үг */
const SOUNDS = 'a-cat-sat-on-a-cup a-frog-is-in-a-box an-ant-sat-on-a-nut get-a-pen i-like-milk i-love-my-dog it-is-a-big-fox it-is-a-bus it-is-a-pig letter-a letter-b letter-c letter-d letter-e letter-f letter-g letter-h letter-i letter-j letter-k letter-l letter-m letter-n letter-o letter-p letter-q letter-r letter-s letter-t letter-u letter-v letter-w letter-x letter-y letter-z the-cat-likes-fish the-king-has-a-jet the-queen-has-a-zebra we-have-a-cow yellow yes';
/* Монгол заавар; нэрсийн бичлэг ашиглахад нь хадгалагдана */
const GUIDE = 'hi resume alldone who oops again order start cont good wrong meet guide memory find pair hear intro read read2 listen gap spell match grasp sentence trap math demo book card welcome exam pass fail redo'.split(' ').concat(...Array.from({ length: 27 }, (_, i) => [`start-${i + 1}`, `done-${i + 1}`]));
const FILES = ['./', 'app.js', 'pwa.js', 'config.js', 'merge.js', 'exam.js', 'account.js', 'privacy.html', 'vendor/supabase.js', 'manifest.webmanifest', 'voice.js', 'trace.js', 'device.js', 'pen.js', 'notebook.js', 'writer.js', 'lessons/english.js', 'lessons/strokes.js', 'lessons/math.js',
  'fonts/andika-Regular.woff2', 'fonts/andika-Bold.woff2', 'icons/192.png', ...WORDS.split(' ').flatMap((w) => [`img/${w}.png`, `audio/${w}.mp3`]), ...GUIDE.map((s) => `voice/${s}.mp3`), ...SOUNDS.split(' ').map((s) => `audio/${s}.mp3`)];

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
