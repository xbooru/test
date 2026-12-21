const CACHE = "hibi-shell-v1.1.0";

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
  "./fonts/noto-serif-cyrillic.woff2",
  "./fonts/noto-serif-latin.woff2",
  "./fonts/noto-serif-jp-subset.woff2",
  "./img/paper-grain.png",
  "./icons/favicon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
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
      fetch(request)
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
      const network = fetch(request)
        .then((response) => cachePut(request, response))
        .catch(() => cached);
      return cached || network;
    }),
  );
});
