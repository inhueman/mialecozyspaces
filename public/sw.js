const CACHE_VERSION = 'v2';
const CACHE_NAME = `miale-static-${CACHE_VERSION}`;

const ASSETS = [
  '/',
  '/shop/',
  '/posts/'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  if (event.request.url.match(/\.(js|css|png|jpg|jpeg|gif|svg|webp|woff2)$/)) {
    event.respondWith(
      caches.match(event.request).then(cacheRes => {
        return cacheRes || fetch(event.request).then(fetchRes => {
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request.url, fetchRes.clone());
            return fetchRes;
          });
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(fetchRes => {
        const resClone = fetchRes.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone));
        return fetchRes;
      })
      .catch(() => caches.match(event.request).then(res => res || caches.match('/')))
  );
});
