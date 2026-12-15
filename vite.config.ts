/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base so the built site works from any sub-path (e.g. GitHub Pages /maps-game/).
export default defineConfig({
  base: './',
  // MapLibre is most of the bundle; the app is cached offline after first load anyway.
  build: { chunkSizeWarningLimit: 1600 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Underfoot — a field journal',
        short_name: 'Underfoot',
        description: 'Walk, look closely, and fill your field journal with the small creatures living underfoot.',
        theme_color: '#efe4cc',
        background_color: '#efe4cc',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // The small index that says which map build is current: check the
            // network first so new map data is picked up, fall back offline.
            urlPattern: ({ url }) => url.hostname === 'tiles.openfreemap.org' && url.pathname === '/planet',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'map-index',
              networkTimeoutSeconds: 4,
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Map tiles and label fonts. Tile URLs include the map build
            // version and the fonts never change, so a saved copy never goes
            // stale: once your neighbourhood is on the phone, opening the app
            // costs no data. Each tile covers ~2 km × 2 km (25–280 KB to
            // download, city centres being the heaviest, ~1.5× that once
            // stored). 200 tiles caps the cache at well under 100 MB even in
            // a big city; the least recently used tiles are dropped first.
            urlPattern: ({ url }) => url.hostname === 'tiles.openfreemap.org',
            handler: 'CacheFirst',
            options: {
              cacheName: 'map-tiles',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
});
