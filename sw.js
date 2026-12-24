/* Интернэттэй үед шинийг авч хадгална, интернэтгүй үед хадгалснаас нээнэ. */
const CACHE = 'lessons-v4';
const WORDS = 'ant apple ball bear bee box bus cat cow cup dog duck egg fish fox frog goat giraffe hat horse jet king lion lollipop milk monkey moon nose nut owl panda pen pig queen rose sun tiger umbrella van violin watch web yo-yo zebra';
const FILES = ['./', 'app.js', 'pwa.js', 'config.js', 'merge.js', 'account.js', 'privacy.html', 'vendor/supabase.js', 'manifest.webmanifest', 'trace.js', 'writer.js', 'lessons/english.js', 'lessons/strokes.js', 'lessons/math.js',
  'fonts/andika-Regular.woff2', 'fonts/andika-Bold.woff2', 'icons/192.png', ...WORDS.split(' ').map((w) => `img/${w}.png`)];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (new URL(e.request.url).searchParams.has('code')) return; /* нэвтрэлтийн нэг удаагийн кодыг хадгалахгүй */
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
