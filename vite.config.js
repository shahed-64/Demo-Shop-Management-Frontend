
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  plugins: [
    vue(),
    vueDevTools(),

    ...(mode === 'desktop'
      ? []
      : [
          VitePWA({
            registerType: 'autoUpdate',
            manifest: {
              name: 'Bastro Kutir',
              short_name: 'Bastro Kutir',
              description: 'Bastro Kutir Shop Management System',
              theme_color: '#2563eb',
              background_color: '#ffffff',
              display: 'standalone',
              start_url: '/',
              scope: '/',
              icons: [
                {
                  src: '/pwa-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                },
                {
                  src: '/pwa-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                },
              ],
            },
          }),
        ]),
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),

      ...(mode === 'desktop'
        ? {
            'virtual:pwa-register': fileURLToPath(
              new URL('./src/pwa-register.desktop.js', import.meta.url)
            ),
          }
        : {}),
    },
  },
}))
