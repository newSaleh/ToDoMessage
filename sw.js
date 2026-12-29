// The page opens from this phone, with no waiting for the network. A new VERSION is
// fetched in the background as one complete set, then takes over.
// After changing any file: node tests/stamp.js
const VERSION = "3a67ec3d8d";
const CACHE = "todo-message-" + VERSION;
const FILES = [
  "./", "styles.css", "message.js", "app.js", "manifest.webmanifest",
  "fonts/readex-pro-arabic-wght-normal.woff2", "fonts/readex-pro-latin-wght-normal.woff2",
  "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The query gets past any copy of the previous version held along the way.
    await Promise.all(FILES.map(async (file) => {
      const res = await fetch(file + "?v=" + VERSION, { cache: "reload" });
      if (!res.ok) throw new Error(file + ": " + res.status);
      await cache.put(file, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("todo-message") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? self.registration.scope : url.origin + url.pathname;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit || fetch(e.request)));
});
