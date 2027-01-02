// Service Worker رسمي لبوابة إيدو بلس الأوفلاين الدائمة (HTTPS PWA v2)
const CACHE_NAME = 'eado-phone-pwa-v2';
const ASSETS = [
  './phone.html',
  './phone-manifest.json',
  './eado_2025.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        fetch(req).then(function (netRes) {
          if (netRes && netRes.status === 200) {
            caches.open(CACHE_NAME).then(function (c) { c.put(req, netRes.clone()); });
          }
        }).catch(function () {});
        return cached;
      }
      return fetch(req).then(function (netRes) {
        if (netRes && netRes.status === 200) {
          caches.open(CACHE_NAME).then(function (c) { c.put(req, netRes.clone()); });
        }
        return netRes;
      }).catch(function () {
        return caches.match('./phone.html');
      });
    })
  );
});
