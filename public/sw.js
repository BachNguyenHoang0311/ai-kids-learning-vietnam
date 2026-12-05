// AI Kids Learning Vietnam — service worker (inherited from upstream Phase 10).
//
// Strategy, kept deliberately simple and safe:
//  - App shell + EVERY built asset (list injected at build time, see vite.config.ts) is
//    precached on install, so all lessons work offline after the first visit.
//  - All paths are relative to this file, so the app works at a domain root or a subpath
//    (GitHub Pages: /<repo>/).
//  - Same-origin build assets (hashed JS/CSS under /assets/) are cached-first at runtime,
//    since a hashed filename never changes meaning — safe to cache forever.
//  - Navigation requests (loading a route directly / refreshing) are network-first, falling
//    back to the cached app shell so client-side routing still works offline.
//  - Cross-origin requests (fonts CDN, future AI calls) are never cached — network-only.
//
// Bump CACHE_VERSION whenever the precache list changes, so old caches are cleaned up on
// activate and users never end up with a mismatched mix of old JS + new HTML (item 34).
// Replaced at build time with a hash of the asset list, so every deploy gets a fresh cache.
const CACHE_VERSION = 'akv-__BUILD_HASH__';
const APP_SHELL = ['./', './manifest.webmanifest', './favicon.svg', './icons/icon-192.png', './icons/icon-512.png'];
// Replaced at build time with every file under assets/ (hashed JS, CSS, fonts).
const BUILD_ASSETS = [/*__BUILD_ASSETS__*/];
const API_PREFIX = new URL('./api/', self.location).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll([...APP_SHELL, ...BUILD_ASSETS]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Lets the page (see registerServiceWorker.ts) trigger an immediate update instead of
// waiting for the next full reload.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // never intercept cross-origin (fonts, /api, etc.)
  if (url.pathname.startsWith(API_PREFIX)) return; // AI calls always go to the network

  // Navigations (typing a URL, refreshing, deep-linking to /learn/english, ...): network-first,
  // falling back to the cached shell so a refresh while offline still loads the app.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put('./', copy));
          return response;
        })
        .catch(() => caches.match('./'))
    );
    return;
  }

  // Hashed build assets and other static files: cache-first, then fill the cache from network.
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
    )
  );
});
