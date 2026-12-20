/* ML Blogs service worker — offline shell + runtime cache.
 * Bump CACHE_VERSION whenever the caching strategy changes so old caches are
 * dropped on activate and users receive fresh deployments. */
const CACHE_VERSION = 'v2';
const CACHE = `mlblogs-${CACHE_VERSION}`;
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(function (c) {
        return c.addAll(PRECACHE);
      })
      .catch(function () {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k !== CACHE;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (e) {
  const request = e.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // API calls: always hit the network; only fall back to cache when offline.
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(request).catch(function () {
        return caches.match(request);
      })
    );
    return;
  }

  // Page navigations: network-first so new deployments are picked up
  // immediately; fall back to the cached shell when offline.
  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request)
        .then(function (resp) {
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE).then(function (c) {
              c.put('/index.html', clone).catch(function () {});
            });
          }
          return resp;
        })
        .catch(function () {
          return caches.match('/index.html').then(function (r) {
            return r || caches.match(request);
          });
        })
    );
    return;
  }

  // Hashed build assets (and other static files): cache-first, then network.
  e.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (resp) {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE).then(function (c) {
            c.put(request, clone).catch(function () {});
          });
        }
        return resp;
      });
    })
  );
});
