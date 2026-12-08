const cacheName = 'sela-studio-demo-9';
const files = [
  './', './index.html', './styles.css?direct', './model.js', './app.js', './manifest.webmanifest',
  './assets/logo.webp', './assets/logo-klik.webp', './assets/icon-192.png', './assets/icon-512.png',
  './assets/foto-1.webp', './assets/foto-2.webp', './assets/foto-3.webp', './assets/foto-4.webp',
  './assets/tombol-pilih-paket.webp?v=1', './assets/tiket-solo.webp?v=1', './assets/tiket-berdua.webp?v=1', './assets/tiket-ramean.webp?v=1',
  './assets/prop-topi.webp?v=1', './assets/prop-kacamata.webp?v=1', './assets/prop-dasi.webp?v=1',
  './assets/ikon-durasi.webp?v=1', './assets/ikon-orang.webp?v=1', './assets/ikon-foto.webp?v=1',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(Promise.all([
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('sela-studio-demo-') && key !== cacheName).map(key => caches.delete(key)))),
  self.clients.claim(),
])));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html')));
  } else if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
  } else {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
