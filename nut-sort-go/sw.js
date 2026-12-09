const CACHE = 'nut-sort-go-v96';
const FILES = ['./', './index.html', './styles.css', './game.js', './audio.js', './manifest.webmanifest', './assets/icon.svg', './assets/room-sunlit-3d.png', './assets/nut-sort/bolt-hardware.png', './assets/nut-sort/bolt-tip.png', './assets/nut-sort/nut-mask.svg', './assets/nut-sort/progress-token.png', './assets/nut-sort/nut-red.png', './assets/nut-sort/nut-yellow.png', './assets/nut-sort/nut-green.png', './assets/nut-sort/nut-cyan.png', './assets/nut-sort/tool-undo.png', './assets/nut-sort/tool-hint.png', './assets/nut-sort/tool-add-bolt.png', './assets/nut-sort/reward-wheel.png', './assets/nut-sort/result-wordmark-wallet12.png', './assets/nut-sort/result-wordmark-wallet28.png', './research/mobile-review-2026-12-09/pass-19/source-frames/l12-result-reveal-20.6.png', './research/mobile-review-2026-12-09/pass-19/source-frames/l12-result-home-tutorial-21.0.png', './research/mobile-review-2026-12-09/pass-19/source-frames/l3-result-reveal-43.5.png', './research/mobile-review-2026-12-09/pass-19/source-frames/l3-result-home-tutorial-44.0.png'];
self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('nut-sort-go-') && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())));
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
