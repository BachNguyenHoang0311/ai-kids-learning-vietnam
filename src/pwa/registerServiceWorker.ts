/**
 * Registers the service worker and provides a minimal, safe update flow (Phase 10, item 34):
 * when a new version is deployed, we detect the waiting worker and let the user choose to
 * refresh, rather than silently mixing old JS with new HTML/assets.
 */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // Skip in local dev (vite dev server) — service workers only make sense for a production build.
  if (import.meta.env.DEV) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      // Relative to the app's base so it also works under a subpath (GitHub Pages).
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              // A new version is ready. Broadcast an event the UI can listen for
              // (see App.tsx's UpdateToast) instead of forcing a reload.
              window.dispatchEvent(new CustomEvent('akv:update-available', { detail: registration }));
            }
          });
        });
      })
      .catch(() => {
        // Offline-first is a progressive enhancement — if registration fails, the app still
        // works exactly as it did before Phase 10, just without offline caching.
      });
  });
}

/** Tells the waiting worker to activate immediately, then reloads once it's in control. */
export function applyServiceWorkerUpdate(registration: ServiceWorkerRegistration) {
  const waiting = registration.waiting;
  if (!waiting) return;
  waiting.postMessage('SKIP_WAITING');
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
}
