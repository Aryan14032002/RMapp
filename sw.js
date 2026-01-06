const CACHE_VERSION = "v3"; // 🔴 CHANGE THIS EVERY TIME
const CACHE_NAME = `blueant-cache-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  "./",

  /* HTML */
  "./index.html",
  "./today.html",
  "./details.html",

  /* CSS */
  "./login.css",
  "./today.css",
  "./details.css",

  /* JS */
  "./login.js",
  "./today.js",
  "./details.js",

  /* Images */
  "./bg.png",
  "./web-logo.png",
  "./whatsapp icon.png",

  /* PWA */
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];


/* INSTALL */
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
});

/* ACTIVATE */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

/* FETCH */
self.addEventListener("fetch", event => {
  const request = event.request;

  /* NEVER cache API / Google Apps Script */
  if (request.url.includes("/exec")) {
    event.respondWith(fetch(request));
    return;
  }

  /* Cache-first for static assets */
  event.respondWith(
    caches.match(request).then(response => {
      return response || fetch(request);
    })
  );
});
