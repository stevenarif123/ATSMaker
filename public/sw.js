const CACHE_NAME = 'ats-maker-v5';
const urlsToCache = [
  '/apps/atsmaker/manifest.json',
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(urlsToCache.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// Handle client skipWaiting message
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Fetch event - network first, skip caching during development
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip external requests (third-party APIs, CDNs, Firestore, etc.)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip internal Next.js requests, HMR, and development endpoints
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/__next') ||
    url.pathname.includes('webpack-hmr') ||
    url.pathname.includes('_rsc') ||
    url.pathname.includes('turbopack') ||
    url.pathname.includes('.txt') ||
    url.search.includes('_rsc') ||
    event.request.method !== 'GET'
  ) {
    return;
  }

  // Network first strategy for everything else
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Only cache successful responses for static assets
        if (response.ok && url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2)$/)) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(async () => {
        // Fallback to cache when offline; always return a valid Response
        const cached = await caches.match(event.request);
        return cached || Response.error();
      })
  );
});

// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName))
        )
      )
      .then(() => self.clients.claim())
  );
});
