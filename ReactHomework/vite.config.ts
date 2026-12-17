import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'
import { handleApiRequest } from './server/api.js'

const apiPlugin = (): Plugin => ({
  name: 'student-api',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      if (!(await handleApiRequest(request, response))) next()
    })
  },
  configurePreviewServer(server) {
    server.middlewares.use(async (request, response, next) => {
      if (!(await handleApiRequest(request, response))) next()
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiPlugin()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
