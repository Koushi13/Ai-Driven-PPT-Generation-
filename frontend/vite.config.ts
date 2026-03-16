import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

const apiProxyTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': { target: apiProxyTarget, changeOrigin: true },
      '/temp': { target: apiProxyTarget, changeOrigin: true },
    },
  },
  optimizeDeps: {
    include: ['pptxgenjs', 'jszip'],
  },
})
