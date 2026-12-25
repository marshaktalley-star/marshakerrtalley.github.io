
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const scope = new URL(self.registration.scope);

    if (scope.pathname !== '/') return;

    try {
      const old = 'literacy-premium-app-20261225-v1';

      if (await caches.has(old)) {
        const cache = await caches.open(old);

        for (const path of [
          '/index.html',
          '/manifest.webmanifest',
          '/icon-192.png',
          '/icon-512.png'
        ]) {
          await cache.delete(
            new URL(path, scope.origin).href
          );
        }
      }
    } finally {
      await self.registration.unregister();
    }
  })());
});
