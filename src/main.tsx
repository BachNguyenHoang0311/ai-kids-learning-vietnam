import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';

import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import './index.css';

import App from './App';
import AppProviders from './AppProviders';
import { registerServiceWorker } from './pwa/registerServiceWorker';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found in index.html');
}

// Standalone build (`npm run build:standalone`): one HTML file that opens by double-click
// (file://), so routes live in the URL hash and there is no service worker.
const STANDALONE = import.meta.env.VITE_STANDALONE === 'true';
const Router = STANDALONE ? HashRouter : BrowserRouter;

createRoot(rootEl).render(
  <StrictMode>
    <Router>
      <AppProviders>
        <App />
      </AppProviders>
    </Router>
  </StrictMode>
);

// Phase 10: installable PWA with an offline core experience. Registered after render so it
// never delays first paint; safe no-op in browsers without service worker support.
if (!STANDALONE) registerServiceWorker();
