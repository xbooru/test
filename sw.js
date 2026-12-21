const CACHE = "hibi-shell-v1.2.2";

const ASSETS = [
  "./",
  "./index.html",
  "./app/",
  "./app/index.html",
  "./manifest.webmanifest",
  "./css/tokens.css",
  "./css/styles.css",
  "./js/app.js",
  "./js/dates.js",
  "./js/i18n.js",
  "./js/landing.js",
  "./js/statuses.js",
  "./js/storage.js",
  "./js/ui.js",
  "./fonts/inter-cyrillic.woff2",
  "./fonts/inter-latin.woff2",
  "./fonts/noto-sans-jp-subset.woff2",
  "./fonts/urbanist-latin.woff2",
  "./icons/favicon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(
          ASSETS.map(
            (url) => new Request(url, { cache: "reload" }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function cachePut(request, response) {
  if (!response || !response.ok) return response;
  const copy = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copy));
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-store" })
        .then((response) => cachePut(request, response))
        .catch(() =>
          caches.match(request, { ignoreSearch: true }).then(
            (hit) =>
              hit ||
              caches.match("./app/", { ignoreSearch: true }).then(
                (appHit) => appHit || caches.match("./"),
              ),
          ),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request, { cache: "no-cache" })
        .then((response) => cachePut(request, response))
        .catch(() => cached);
      return cached || network;
    }),
  );
});
