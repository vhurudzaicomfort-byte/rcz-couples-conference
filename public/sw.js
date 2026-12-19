/**
 * Service worker for the Couples Conference site.
 *
 * It exists for two reasons: a browser will not offer to install a site that
 * has no service worker, and a couple standing in a field in Masvingo with
 * one bar of signal should still be able to open their ticket.
 *
 * What it will NOT do is cache anything behind a login. A phone gets handed
 * around; a cached admin page or someone's payment history is a leak that
 * outlives the session that created it. Those paths always go to the network.
 */

const VERSION = "rci-2027-v1";
const SHELL = `${VERSION}-shell`;
const ASSETS = `${VERSION}-assets`;
const PAGES = `${VERSION}-pages`;

/** Opened straight from the cache when the network is gone. */
const OFFLINE_URL = "/offline";

/** Never cached, never served from cache. */
const PRIVATE = [/^\/api\//, /^\/admin/, /^\/dashboard/, /^\/providers/, /^\/login/];

const isPrivate = (pathname) => PRIVATE.some((re) => re.test(pathname));

/**
 * The one exception inside the portal.
 *
 * Only the ticket SHELL is cached, and only because that page is rendered
 * on the client — its HTML contains no names, no codes and no amounts; it
 * fetches those at runtime. So a cached copy is the same generic page for
 * everybody, and the ticket itself lives in the couple's own storage,
 * cleared on sign-out.
 *
 * /api/portal/me stays blocked. The data never enters the cache.
 */
const OFFLINE_SHELL = /^\/dashboard\/ticket\/?$/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      // Only the offline page is precached. Precaching the home page would
      // pin a copy of a site that changes weekly until the version is bumped.
      await cache.addAll([OFFLINE_URL, "/icon-192.png", "/manifest.webmanifest"]).catch(() => {});
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Checked before the private rule, which would otherwise exclude it.
  if (OFFLINE_SHELL.test(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (isPrivate(url.pathname)) return; // straight to the network, every time

  // Next's build output is content-hashed, so it can be cached hard.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, ASSETS));
    return;
  }

  // Images and fonts we ship: same idea, but refreshed in the background so
  // a replaced flyer or logo does not stick around forever.
  if (/\.(png|jpg|jpeg|webp|svg|avif|woff2?|ico)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, ASSETS));
    return;
  }

  // Pages: always try the network first so prices, dates and notices are
  // current. The cache is the safety net, not the source of truth.
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || network;
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const hit = await cache.match(request);
    if (hit) return hit;
    const shell = await caches.open(SHELL);
    const offline = await shell.match(OFFLINE_URL);
    if (offline) return offline;
    return new Response("Offline", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
