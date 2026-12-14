/* Service worker — offline-friendly pages, fast repeat visits.
 * - Static assets (/_next/static, /_img, fonts, icons): cache-first (their file names carry a content hash)
 * - Pages: network-first, fall back to cache, then to /<locale>/offline/
 * - Never touches /api/*, /admin/*, forms, or cross-origin requests (YouTube, analytics…)
 */
const VERSION = "v2"; // bump to make every visitor drop their cached images/pages
const STATIC = `static-${VERSION}`;
const PAGES = `pages-${VERSION}`;
const PRECACHE = ["/ar/offline/", "/en/offline/", "/icons/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC, PAGES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (p) => p.startsWith("/_next/static/") || p.startsWith("/_img/") || p.startsWith("/icons/") || /\.(woff2?|svg|png|jpg|webp|avif)$/.test(p);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin") || url.pathname.includes("/client/")) return;

  if (isStatic(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const hit = await caches.match(req);
          if (hit) return hit;
          const locale = url.pathname.startsWith("/en") ? "en" : "ar";
          return (await caches.match(`/${locale}/offline/`)) || Response.error();
        }),
    );
  }
});
