const CACHE_NAME = 'prayer-app-cache-v8'; // Increment cache version for stale-while-revalidate strategy
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/manifest.json', // Ensure manifest is cached
    '/crypto-utils.js', // Ensure crypto utils are cached
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/data/outcome.json', 
    '/data/lord_s_prayer.json', // Cache the new Lord's Prayer data
    '/sounds/bell.mp3',
    '/images/red_altar_banner.svg' // Cache the new banner
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener('fetch', event => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            // Start network fetch in parallel
            const networkFetch = fetch(event.request)
                .then(networkResponse => {
                    // Only cache successful responses
                    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, responseToCache);
                        });
                    }
                    return networkResponse;
                })
                .catch(() => {
                    // Network failed, return cached response if available
                    return cachedResponse;
                });

            // Return cached response immediately, or wait for network
            return cachedResponse || networkFetch;
        })
    );
});

self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});