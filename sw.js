const CACHE = 'banded30-v9';
const FILES = ['./', './index.html', './sync.js', './icons/logo-band.png', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './art/bridge.png', './art/curl.png', './art/deadlift.png', './art/facepull.png', './art/fly.png', './art/hammer.png', './art/kickback.png', './art/lateral.png', './art/lunge.png', './art/press.png', './art/pushup.png', './art/row.png', './art/sideleg.png', './art/squat.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request).then(response => {
    const copy = response.clone();
    if (response.ok && new URL(event.request.url).origin === self.location.origin) caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
});
