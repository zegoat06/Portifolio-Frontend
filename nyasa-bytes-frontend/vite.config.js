import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const projectRoot = fileURLToPath(new URL('.', import.meta.url))
  const app = mode === 'admin' || mode === 'studio' ? 'admin' : 'public'
  const env = loadEnv(mode, projectRoot, '')
  const backendOrigin = env.VITE_BACKEND_ORIGIN || 'http://localhost:8080'
  const isAdmin = app === 'admin'

  return {
    root: resolve(projectRoot, 'apps', app),
    envDir: projectRoot,
    publicDir: resolve(projectRoot, 'public'),
    resolve: {
      alias: {
        '@shared': resolve(projectRoot, 'packages/shared/src'),
      },
    },
    plugins: [react()],
    build: {
      outDir: resolve(projectRoot, 'dist', app),
      emptyOutDir: true,
    },
    server: {
      port: isAdmin ? 5174 : 5173,
      proxy: {
        '/api': {
          target: backendOrigin,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: isAdmin ? 4174 : 4173,
    },
  }
})
