const CACHE = 'engitrack-v1';
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      try {
        const res = await fetch('./');
        const text = await res.text();
        const assets = [...text.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
        await Promise.all(assets.map(a => cache.add(a).catch(() => {})));
        await cache.add('./manifest.webmanifest').catch(() => {});
      } catch {}
      self.skipWaiting();
    })
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
