/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// The one place the GitHub Pages path is set. It must match the repo name exactly: Pages paths are case-sensitive.
const BASE = process.env.BASE_PATH ?? '/Forage-Fox/';

// Every cache this app makes starts with this. Other apps share the marloche.github.io origin.
const SLUG = 'forage-fox';

const SKY = '#86c5de';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // a new version waits for my tap
      injectRegister: false, // registered from src/UpdateNotice.tsx
      includeAssets: ['icons/icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        id: BASE,
        name: 'Forage-Fox',
        short_name: 'Forage',
        description: 'Real food near Boca Raton, nearest first.',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'portrait',
        background_color: SKY,
        theme_color: SKY,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: SLUG,
        cleanupOutdatedCaches: true, // only touches this scope's old precaches
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
