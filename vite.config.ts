/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

/** Standalone file has no sibling files: embed the favicon, drop PWA-only links. */
function standaloneHead(): Plugin {
  const favicon = `data:image/svg+xml;base64,${readFileSync('public/favicon.svg').toString('base64')}`;
  return {
    name: 'standalone-head',
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html
          .replace(/href="[.]?\/favicon\.svg"/, `href="${favicon}"`)
          .replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, ''),
    },
  };
}

// https://vite.dev/config/
// `--mode standalone` (see .env.standalone) inlines everything into one offline HTML file.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'standalone' ? [viteSingleFile(), standaloneHead()] : [])],
  build: mode === 'standalone' ? { outDir: 'dist-standalone', copyPublicDir: false } : {},
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
}));
