import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => {
  // Loads VITE_DISPUTE_API_BASE_URL (and any other VITE_ vars) from .env
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_DISPUTE_API_BASE_URL

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        // Proxy for API endpoints (auth) — forwards /api/* server-side to avoid CORS
        '/api': {
          target,
          changeOrigin: true,
          secure: false,
        },
        // Proxy for mobile endpoints (disputes) — forwards /mobile/* server-side to avoid CORS
        '/mobile': {
          target,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})