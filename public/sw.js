// Advanced Progressive Service Worker with Stale-While-Revalidate static & dynamic caching
const CACHE_NAME = 'hazarjob-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        // Cache the essential entrance assets
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Intercept requests to serve cached assets offline and dynamically cache JS/CSS bundles
self.addEventListener('fetch', (event) => {
  // Only intercept GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);

  // Exclude API requests and third-party AI paths from standard static cache block
  if (url.pathname.includes('/api/ai/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Stale-While-Revalidate strategy
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          // If the response is valid, write a copy to the offline cache dynamically
          if (
            networkResponse && 
            networkResponse.status === 200 && 
            (networkResponse.type === 'basic' || url.origin === self.location.origin)
          ) {
            const cacheResponseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, cacheResponseClone);
            });
          }
          return networkResponse;
        })
        .catch((error) => {
          console.log('[Service Worker] Fetch failed (offline), serving from cache if available:', error);
          // Fallback handled by returning the cachedResponse or standard fallback below
        });

      // Prefer cached response immediately for ultra-fast offline/stale loads, 
      // or fall back to the live network fetch promise.
      return cachedResponse || fetchPromise;
    }).catch(() => {
      // Offline fallback when both resource matches fail, return root document
      if (event.request.headers.get('accept').includes('text/html')) {
        return caches.match('/');
      }
    })
  );
});
