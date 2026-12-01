// Keep this worker deliberately cache-free: it exists so the app stays
// installable and so activations (deploys) drop any caches left behind by
// older versions. The app always renders fresh server output.
const CACHE_PREFIX = "zorie-";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX)).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations must never be answered from a stale document cache. Assets
  // under /_next/ are content-hashed and safe to serve from the HTTP cache.
  if (event.request.mode !== "navigate") return;

  event.respondWith(fetch(event.request, { cache: "no-store" }));
});
