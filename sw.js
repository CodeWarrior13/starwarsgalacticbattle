// Offline support for the installed app. Every request goes to the network
// first, so players always get the newest version when online; the saved copy
// is only used when the network is unavailable.
const CACHE = 'gcb-v4';
// The saved page is only good for a slow connection while it's recent. An older one could be an old
// version of the game, so the newest is waited for instead (offline still opens the saved copy).
const FRESH = 12 * 3600 * 1000;
const PATIENCE = 25000;
const stamp = async (res) => {
  const h = new Headers(res.headers); h.set('x-saved-at', String(Date.now()));
  h.delete('content-encoding'); h.delete('content-length');
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: h });
};
// Tells the open game a newer version is ready; it reloads itself when nothing is being played.
const tellNew = async () => { for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ type: 'gcb-new' }); };

self.addEventListener('install', (event) => {
  // Save the page plus every local file it links to, so the first launch
  // after installing also works offline.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch('./', { cache: 'no-cache' });
    const html = await res.clone().text();
    await cache.put('./', await stamp(res));
    const files = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|data:|mailto:)/.test(u));
    await Promise.all([...new Set([...files, 'manifest.webmanifest'])].map((u) => cache.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // A device whose saved page is from before 2.7 may have an old version open right now: reload it once.
    let old = false;
    for (const key of await caches.keys()) {
      if (key === CACHE) continue;
      try { const r = await (await caches.open(key)).match('./'); const t = r ? await r.text() : ''; if (t && !t.includes('js/update27.js')) old = true; } catch (e) { /* nothing saved */ }
      await caches.delete(key);
    }
    await self.clients.claim();
    if (old) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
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
    if (req.mode === 'navigate') {
      // The page itself is stored under one key whatever its query string.
      const hit = await cache.match('./', { ignoreSearch: true });
      const age = hit ? Date.now() - (Number(hit.headers.get('x-saved-at')) || 0) : Infinity;
      const was = hit ? hit.clone().text() : null;
      let late = false;
      const net = fetch(req).then(async (res) => {
        if (!res.ok || !/html/.test(res.headers.get('content-type') || '')) return res;
        const copy = res.clone();
        const done = (async () => {
          const again = copy.clone();
          await cache.put('./', await stamp(copy));
          if (late && (await again.text()) !== (await was)) await tellNew();
        })().catch(() => {});
        event.waitUntil(done);
        return res;
      });
      if (!hit) return net;
      const slow = new Promise((r) => setTimeout(() => r(null), age >= 0 && age < FRESH ? 2500 : PATIENCE));
      try {
        const res = await Promise.race([net, slow]);
        if (res && res.status < 500) return res;
      } catch (e) { return hit; }
      late = true;
      event.waitUntil(net.catch(() => {}));
      return hit;
    }
    // Everything else: network first, but never left hanging. After 2.5 s on a slow
    // connection the saved copy is used and the download finishes in the background.
    const net = fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    });
    const hit = await cache.match(req);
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
