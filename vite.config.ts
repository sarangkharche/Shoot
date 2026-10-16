import react from '@vitejs/plugin-react'
import path from 'node:path'
import { statSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), {
    name: 'shoot-preview-asset-404',
    configurePreviewServer(server) {
      const assets = server.config.build.assetsDir
      const directory = path.resolve(server.config.root, server.config.build.outDir, assets)
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
        if (!pathname.startsWith(`/${assets}/`)) return next()
        let exists = false
        try {
          const file = path.resolve(directory, decodeURIComponent(pathname.slice(assets.length + 2)))
          const relative = path.relative(directory, file)
          exists = !relative.startsWith('..') && !path.isAbsolute(relative) && statSync(file).isFile()
        } catch { /* Missing or malformed asset paths must not receive the app HTML. */ }
        if (exists) return next()
        response.statusCode = 404
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end('Not found')
      })
    },
  }],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: { port: 3000, strictPort: true },
})
