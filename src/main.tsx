import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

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

createRoot(rootEl).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>
);

// Phase 10: installable PWA with an offline core experience. Registered after render so it
// never delays first paint; safe no-op in browsers without service worker support.
registerServiceWorker();
