const CACHE = 'double-tile-shell-v44';
const SHELL = ['./', './index.html', './styles.css?v=44', './game.js?v=44', './audio.js', './manifest.webmanifest', './assets/icon.svg', './assets/source-level2/tile-40.png', './assets/source-level2/tile-41.png', './assets/source-level2/tile-42.png', './assets/source-level2/tile-43.png', './assets/source-level2/tile-52.png', './assets/source-level2/tile-53.png', './assets/source-level2/tile-54.png', './assets/source-level2/tile-55.png', './assets/source-level2/frame-12.6817s.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('double-tile-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response.ok && url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    }
    return response;
  })));
});
