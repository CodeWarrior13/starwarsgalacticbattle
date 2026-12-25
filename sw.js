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

// Every update gives changed files a new address, so the saved copies of the old ones are thrown away. Without this
// they piled up for months until the browser's storage was full, and then nothing new could be saved (Dec 25, 2026).
async function tidy(html) {
  try {
    const cache = await caches.open(CACHE); const cur = new Map();
    for (const m of html.matchAll(/"([\w./-]+\.(?:js|css))":"([0-9a-f]{6,})"/g)) cur.set(m[1], m[2]);
    for (const m of html.matchAll(/(?:src|href)="([^"?#]+)\?v=([^"&]+)"/g)) cur.set(m[1], m[2]);
    if (!cur.size) return;
    const base = new URL('./', location.href).pathname; const last = new Map(); const old = [];
    for (const q of await cache.keys()) {
      const u = new URL(q.url); const v = u.searchParams.get('v'); if (u.origin !== location.origin || !v) continue;
      const p = u.pathname.startsWith(base) ? u.pathname.slice(base.length) : u.pathname;
      if (cur.has(p)) { if (cur.get(p) !== v) old.push(q); } else { if (last.has(p)) old.push(last.get(p)); last.set(p, q); }
    }
    await Promise.all(old.map((q) => cache.delete(q)));
  } catch (e) { /* tidied next time */ }
}
// Saves the page. If the storage is full, everything saved is cleared to make room; if even that fails, no page is
// kept at all, so an old one can never be opened by mistake.
async function keepPage(res) {
  const spare = res.clone();
  try { const c = await caches.open(CACHE); await c.put('./', await stamp(res)); return; } catch (e) { /* full */ }
  try { await caches.delete(CACHE); } catch (e) { /* storage blocked */ }
  try { const c = await caches.open(CACHE); await c.put('./', await stamp(spare)); } catch (e) { try { await caches.delete(CACHE); } catch (x) { /* nothing saved */ } }
}
let wasOld = false;
self.addEventListener('install', (event) => {
  // Save the page plus every local file it links to, so the first launch after installing also works offline.
  // Nothing in here may stop the new version from taking over: a full or blocked storage only means no offline copy.
  event.waitUntil((async () => {
    self.skipWaiting();
    try {
      const res = await fetch('./', { cache: 'no-cache' });
      if (!res.ok) return;
      const html = await res.clone().text();
      // The newest page is here, so copies saved by older versions go first. That also frees the space for this one.
      for (const key of await caches.keys()) {
        if (key === CACHE) continue;
        if (/^gcb-/.test(key)) wasOld = true;
        await caches.delete(key);
      }
      await tidy(html);
      await keepPage(res);
      const cache = await caches.open(CACHE);
      const files = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|data:|mailto:)/.test(u));
      await Promise.all([...new Set([...files, 'manifest.webmanifest'])].map(async (u) => { if (!(await cache.match(u))) await cache.add(u); }).map((p) => p.catch(() => {})));
    } catch (e) { /* no connection or no storage: it still takes over */ }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // A device still on an older helper (before Dec 24, 2026) may have an old version open right now: reload it once.
    let old = wasOld;
    try {
      for (const key of await caches.keys()) {
        if (key === CACHE) continue;
        if (/^gcb-/.test(key)) old = true;
        await caches.delete(key);
      }
    } catch (e) { /* storage blocked */ }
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
    let cache; try { cache = await caches.open(CACHE); } catch (e) { return fetch(req); }
    // Versioned files (name?v=…) never change once published: a new version
    // gets a new address. So a saved copy is used straight away, and only
    // new or changed files are downloaded. That makes every launch after the
    // first one load from the device.
    if (req.mode !== 'navigate' && url.origin === location.origin && url.searchParams.has('v')) {
      const saved = await cache.match(req);
      if (saved) return saved;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone()).catch(() => {});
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
          const html = await copy.clone().text();
          await keepPage(copy);
          if (html !== (await was)) await tidy(html);
          if (late && html !== (await was)) await tellNew();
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
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone()).catch(() => {});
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
