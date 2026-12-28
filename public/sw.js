const CACHE_NAME = 'sanctuary-forge-v2';
const APP_ROOT = '/sanctuary-forge/';
const SHELL = [APP_ROOT, `${APP_ROOT}manifest.webmanifest`, `${APP_ROOT}icons/forge.svg`, `${APP_ROOT}icons/forge-192.png`, `${APP_ROOT}icons/forge-512.png`];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('sanctuary-forge-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(APP_ROOT)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) return caches.open(CACHE_NAME).then(cache => cache.put(APP_ROOT, response.clone())).then(() => response);
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match(APP_ROOT))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) return caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone())).then(() => response);
    return response;
  })));
});
