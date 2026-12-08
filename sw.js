const ONBELLEK = 'durum-gozlem-v2';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(ONBELLEK).then(c => Promise.all(DOSYALAR.map(u => c.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== ONBELLEK).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.pathname.includes('/api/')) return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      const ag = fetch(e.request).then(r => {
        if (r && r.ok) {
          const k = r.clone();
          caches.open(ONBELLEK).then(c => c.put(e.request, k)).catch(() => {});
        }
        return r;
      }).catch(() => cached);
      return cached || ag;
    })
  );
});
