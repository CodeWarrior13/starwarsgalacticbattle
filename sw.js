// Offline support for the installed app. Every request goes to the network
// first, so players always get the newest version when online; the saved copy
// is only used when the network is unavailable.
const CACHE = 'gcb-v3';

self.addEventListener('install', (event) => {
  // Save the page plus every local file it links to, so the first launch
  // after installing also works offline.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch('./', { cache: 'no-cache' });
    const html = await res.clone().text();
    await cache.put('./', res);
    const files = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|data:|mailto:)/.test(u));
    await Promise.all([...new Set([...files, 'manifest.webmanifest'])].map((u) => cache.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Versioned files (name?v=…) never change once published: a new version
    // gets a new address. So a saved copy is used straight away, and only
    // new or changed files are downloaded. That makes every launch after the
    // first one load from the device.
    if (req.mode !== 'navigate' && url.origin === location.origin && url.searchParams.has('v')) {
      const saved = await cache.match(req);
      if (saved) return saved;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    }
    // The page itself is stored under one key whatever its query string.
    const key = req.mode === 'navigate' ? './' : req;
    // Network first, but never left hanging: after 2.5 s on a slow
    // connection the saved copy is used and the download finishes quietly in
    // the background for next time.
    const net = fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(key, res.clone());
      return res;
    });
    const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    if (!hit) return net;
    const slow = new Promise((r) => setTimeout(() => r(null), 2500));
    try {
      const res = await Promise.race([net, slow]);
      if (res) return res;
      net.catch(() => {});
      return hit;
    } catch (e) {
      return hit;
    }
  })());
});

// Tapping a ping notification (2.7) brings the game back to the front, or opens it.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
