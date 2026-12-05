/**
 * Runtime/deployment shape, decided at build time:
 *  - default build:      BrowserRouter at the domain root (Vercel/Netlify/Cloudflare)
 *  - `--mode pages`:     HashRouter under /<repo>/ on GitHub Pages (no SPA-404 tricks needed)
 *  - `--mode standalone`: HashRouter in one HTML file opened from disk, no service worker
 */
export const STANDALONE = import.meta.env.VITE_STANDALONE === 'true';
export const USE_HASH_ROUTER = STANDALONE || import.meta.env.VITE_HASH_ROUTER === 'true';

/** Href for a plain <a> (outside the router) that works in every build shape. */
export function appHref(path: string): string {
  return USE_HASH_ROUTER ? `#${path}` : `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;
}
