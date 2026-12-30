import fs from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function getLatestSourceTimestamp(): string {
  const getMaxMtime = (targetPath: string): number => {
    if (!fs.existsSync(targetPath)) return 0;
    const stat = fs.statSync(targetPath);
    if (!stat.isDirectory()) return stat.mtimeMs;
    let max = 0;
    for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
      max = Math.max(max, getMaxMtime(path.join(targetPath, entry.name)));
    }
    return max;
  };

  const latestMs = Math.max(
    getMaxMtime(path.resolve(__dirname, 'src')),
    getMaxMtime(path.resolve(__dirname, 'public')),
    getMaxMtime(path.resolve(__dirname, 'index.html')),
  );

  return new Date(latestMs > 0 ? latestMs : Date.now()).toISOString();
}

const disableHmrClientWsPlugin = (): Plugin => ({
  name: 'disable-hmr-client-ws',
  apply: 'serve',
  enforce: 'post',
  transform(code, id) {
    if (process.env.DISABLE_HMR !== 'true') return null;
    if (!id.includes('vite/dist/client/client.mjs')) return null;

    return code
      .replace(
        'transport.connect(createHMRHandler(handleMessage));',
        '/* WebSocket disabled via DISABLE_HMR */'
      )
      .replace(
        'ws.send(JSON.stringify(data));',
        'ws?.send(JSON.stringify(data));'
      );
  },
});

export default defineConfig(() => {
  const disableHmr = process.env.DISABLE_HMR === 'true';
  const appUpdatedAt = getLatestSourceTimestamp();

  return {
    define: {
      __APP_UPDATED_AT__: JSON.stringify(appUpdatedAt),
    },
    plugins: [
      react(),
      tailwindcss(),
      disableHmrClientWsPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.png', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'albero-ai-act.png'],
        manifest: {
          id: '/',
          lang: 'it',
          name: "IngegnerIA - Guida Pratica all'IA per l'Ingegnere",
          short_name: 'IngegnerIA',
          description: "App di supporto agli ingegneri per un utilizzo consapevole e deontologico dell'intelligenza artificiale (C3i / CNI).",
          theme_color: '#0b1f3a',
          background_color: '#0b1f3a',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: !disableHmr,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !disableHmr,
      ws: disableHmr ? (false as const) : undefined,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: disableHmr ? null : {},
    },
  };
});
