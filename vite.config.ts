/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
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

/** Injects the list of built assets + a content hash into dist/sw.js for full offline precache. */
function precacheManifest(): Plugin {
  return {
    name: 'precache-manifest',
    apply: 'build',
    closeBundle() {
      const sw = 'dist/sw.js';
      if (!existsSync(sw) || !existsSync('dist/assets')) return;
      const assets = readdirSync('dist/assets').sort().map((f) => `./assets/${f}`);
      const hash = createHash('sha256').update(assets.join('|')).digest('hex').slice(0, 10);
      const src = readFileSync(sw, 'utf8')
        .replace('/*__BUILD_ASSETS__*/', assets.map((a) => JSON.stringify(a)).join(','))
        .replace('__BUILD_HASH__', hash);
      writeFileSync(sw, src);
    },
  };
}

// https://vite.dev/config/
// `--mode standalone` (see .env.standalone) inlines everything into one offline HTML file.
export default defineConfig(({ mode }) => ({
  // GitHub Pages serves the app under /<repo>/ (set in .env.pages); everything else at '/'.
  base: process.env.VITE_BASE ?? (mode === 'pages' ? '/ai-kids-learning-vietnam/' : '/'),
  plugins: [
    react(),
    tailwindcss(),
    ...(mode === 'standalone' ? [viteSingleFile(), standaloneHead()] : [precacheManifest()]),
  ],
  build: mode === 'standalone' ? { outDir: 'dist-standalone', copyPublicDir: false } : {},
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
}));
