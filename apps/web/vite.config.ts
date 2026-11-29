import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'SignBridge',
        short_name: 'SignBridge',
        description:
          'A camera-based Indian Sign Language assistant for a limited, defined vocabulary. Educational research prototype.',
        theme_color: '#070D1A',
        background_color: '#070D1A',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,wasm}'],
        // model and wasm files will be larger than the default 2 MB limit
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
      },
    }),
  ],
})