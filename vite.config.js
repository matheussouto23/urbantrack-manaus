import { defineConfig } from 'vite'

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: {
    proxy: {
      '/api/fleet': { target: 'http://127.0.0.1:8000', rewrite: () => '/positions' },
      '/api/positions': { target: 'http://127.0.0.1:8001', rewrite: () => '/positions' },
      '/api/alerts': { target: 'http://127.0.0.1:8001', rewrite: () => '/alerts' },
    },
  },
})

