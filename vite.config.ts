// TODO: a adapter pour dolibarr
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // 1. Règle existante pour l'API REST v2
      '/glpi/api': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => 
          path.replace(
            '/glpi/api',
            '/api.php'
          ),
      },
      // 2. NOUVELLE RÈGLE : Pour l'inventaire natif (front/inventory.php)
      '/glpi/front': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => 
          path.replace(
            '/glpi/front',
            '/front'
          ),
      },
      // 3. NOUVELLE RÈGLE : Redirection vers l'API v1 Legacy
      '/glpi/apilegacy': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => path.replace('/glpi/apilegacy', '/apirest.php'),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@features': path.resolve(__dirname, './src/features'),
      '@api': path.resolve(__dirname, './src/api'),
      '@utils': path.resolve(__dirname, './src/utils'),
    },
  },
})