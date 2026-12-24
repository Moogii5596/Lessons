/* Интернэттэй үед шинийг авч хадгална, интернэтгүй үед хадгалснаас нээнэ. */
const CACHE = 'lessons-v1';
const WORDS = 'cat dog fish bear horse owl monkey tiger panda zebra giraffe lion apple egg sun rose umbrella watch king queen nose violin lollipop ball';
const FILES = ['./', 'app.js', 'pwa.js', 'manifest.webmanifest', 'lessons/english.js', 'lessons/math.js',
  'fonts/andika-Regular.woff2', 'fonts/andika-Bold.woff2', 'icons/192.png', ...WORDS.split(' ').map((w) => `img/${w}.png`)];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
