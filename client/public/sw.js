const CACHE_NAME = 'saverflow-v1';
const STATIC_CACHE = 'saverflow-static-v1';
const RUNTIME_CACHE = 'saverflow-runtime-v1';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png'
];

const SENSITIVE_ENDPOINTS = [
  '/api/banking/',
  '/api/plaid/',
  '/api/stripe/',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/billing/'
];

const CACHEABLE_ENDPOINTS = [
  '/api/accounts',
  '/api/transactions',
  '/api/gamification/stats',
  '/api/goals',
  '/api/scenarios'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('saverflow-') && 
                           name !== STATIC_CACHE && 
                           name !== RUNTIME_CACHE)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

function isSensitiveEndpoint(url) {
  return SENSITIVE_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

function isCacheableEndpoint(url) {
  return CACHEABLE_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (isSensitiveEndpoint(url.pathname)) {
    event.respondWith(fetch(request));
    return;
  }

  if (request.method !== 'GET') {
    event.respondWith(fetch(request));
    return;
  }

  if (isCacheableEndpoint(url.pathname)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) => {
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(async () => {
            const cachedResponse = await cache.match(request);
            if (cachedResponse) {
              const cachedData = await cachedResponse.json();
              return new Response(
                JSON.stringify({
                  ...cachedData,
                  _fromCache: true,
                  _cachedAt: new Date().toISOString()
                }),
                {
                  headers: cachedResponse.headers,
                  status: cachedResponse.status,
                  statusText: cachedResponse.statusText
                }
              );
            }
            return new Response(
              JSON.stringify({ 
                error: 'Offline and no cached data available',
                offline: true 
              }),
              { 
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              }
            );
          });
      })
    );
    return;
  }

  if (
    request.destination === 'image' ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font'
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return caches.open(STATIC_CACHE).then((cache) => {
          return fetch(request).then((response) => {
            if (response && response.status === 200) {
              cache.put(request, response.clone());
            }
            return response;
          });
        });
      })
    );
    return;
  }

  if (request.mode === 'navigate' || request.destination === '') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match('/').then((response) => {
          return response || new Response('Offline - App not cached', { 
            status: 503,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
    );
    return;
  }

  event.respondWith(fetch(request));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name.startsWith('saverflow-'))
            .map((name) => caches.delete(name))
        );
      })
    );
  }
});
