import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_DEV_PROXY_TARGET || 'http://localhost:3000'
  return {
    plugins: [react()],
    server: { proxy: { '/api': { target, changeOrigin: true }, '/uploads': { target, changeOrigin: true } } },
    build: {
      rollupOptions: {
        output: {
          // Vendor code changes rarely: keeping it in its own chunks lets browsers reuse it across app deploys.
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return 'react-vendor'
            if (/node_modules\/(lucide-react|react-icons)\//.test(id)) return 'icons'
          },
        },
      },
    },
  }
})
