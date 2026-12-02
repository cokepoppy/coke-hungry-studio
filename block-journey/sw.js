const CACHE = 'block-journey-shell-v16';
const SHELL = [
  './',
  './index.html',
  './styles.css?v=16',
  './game.js?v=16',
  './journey.js?v=14',
  './audio.js?v=13',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/journey/apple.svg',
  './assets/journey/orange.svg',
  './assets/journey/banana.svg',
  './assets/journey/flower.svg',
  './assets/journey/leaf.svg',
  './assets/journey/acorn.svg',
  './assets/journey/mushroom.svg',
  './assets/journey/shell.svg',
  './assets/journey/gem.svg',
  './assets/fonts/roboto-latin-variable.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('block-journey-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok && requestUrl.pathname.startsWith(new URL('./', self.registration.scope).pathname)) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
