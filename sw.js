// Newest version when online, last good copy when offline or on a very slow connection.
const CACHE = "todo-message";
const FILES = [
  "./", "styles.css", "message.js", "app.js", "manifest.webmanifest",
  "fonts/readex-pro-arabic-wght-normal.woff2", "fonts/readex-pro-latin-wght-normal.woff2",
  "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Shared text travels in the query: it must not become a cache entry.
  const key = e.request.mode === "navigate" ? new URL("./", self.registration.scope).href : url.origin + url.pathname;

  const network = fetch(e.request.mode === "navigate" ? key : e.request, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  const slow = new Promise((resolve) => setTimeout(resolve, 2500));
  e.respondWith(
    Promise.race([network, slow]).catch(() => null)
      .then(async (res) => res || (await caches.match(key)) || network)
  );
});
