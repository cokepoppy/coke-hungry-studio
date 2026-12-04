const CACHE = 'match-out-v23';
const FILES = ['./', './index.html', './styles.css?v=19', './game.js?v=19', './audio.js', './manifest.webmanifest', './assets/icon.svg', './assets/items/strawberry.svg', './assets/items/avocado.svg', './assets/items/robot.svg', './assets/items/bear.svg', './assets/items/bunny.svg', './assets/items/carrot.svg', './assets/items/corn.svg', './assets/items/broccoli.svg', './assets/items/egg.svg', './assets/items/donut.svg', './assets/items/pineapple.svg', './assets/items/apple.svg', './assets/items/orange.svg', './assets/items/pear.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))),
    self.clients.claim()
  ]));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    }
    return response;
  })));
});
