import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'https://outage-copilot-backend.onrender.com',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'https://outage-copilot-backend.onrender.com',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
