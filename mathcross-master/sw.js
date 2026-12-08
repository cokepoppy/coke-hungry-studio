const CACHE = 'mathcross-master-v11';
const FILES = ['./', './index.html', './styles.css', './game.js', './audio.js', './manifest.webmanifest', './assets/icon.svg', './assets/rose-pot-3d.png',
  './assets/trophies/trophy-01.webp', './assets/trophies/trophy-02.webp', './assets/trophies/trophy-03.webp',
  './assets/trophies/trophy-04.webp', './assets/trophies/trophy-05.webp', './assets/trophies/trophy-06.webp',
  './assets/trophies/trophy-07.webp', './assets/trophies/trophy-08.webp', './assets/trophies/trophy-09.webp'];
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener('activate', (event) => event.waitUntil(Promise.all([
  caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('mathcross-master-') && key !== CACHE).map((key) => caches.delete(key)))),
  self.clients.claim(),
])));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    }
    return response;
  })));
});
