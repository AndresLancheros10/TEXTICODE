import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'

export default defineConfig(({ command }) => {
  const keyPath = new URL('./certs/localhost.key', import.meta.url)
  const certPath = new URL('./certs/localhost.crt', import.meta.url)
  const useLocalHttps = command === 'serve' &&
    fs.existsSync(keyPath) && fs.existsSync(certPath)

  return {
    // Pages uses /TEXTICODE/; other hosts keep their existing root path.
    base: process.env.VITE_BASE || '/',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      host: 'localhost',
      port: 5173,
      https: useLocalHttps ? {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath)
      } : undefined,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true
        }
      }
    }
  }
})
