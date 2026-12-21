import react from '@vitejs/plugin-react'
import path from 'node:path'
import { cpSync, existsSync, statSync } from 'node:fs'
import { defineConfig } from 'vite'

// A downloaded starter cannot opt into publishing the multi version website.
const release = existsSync('.shoot-v3-release')
const legacy = release && process.env.SHOOT_LEGACY_FIXTURES === '1' && process.env.NODE_ENV !== 'production'

export default defineConfig(({ mode }) => {
  const site = release && mode === 'site'
  return {
    cacheDir: site ? 'node_modules/.vite-site' : legacy ? 'node_modules/.vite-classic' : 'node_modules/.vite',
    build: { copyPublicDir: false, license: { fileName: 'third-party-licenses.md' } },
    define: {
      __SHOOT_RELEASE__: JSON.stringify(release),
      __SHOOT_LEGACY__: JSON.stringify(legacy),
      __SHOOT_SITE__: JSON.stringify(site),
    },
    plugins: [react(), {
      name: 'shoot-edition',
      configureServer(server) {
        if (site) server.middlewares.use((req, _res, next) => {
          if (req.url?.startsWith('/v3/downloads/')) req.url = req.url.slice(3)
          next()
        })
      },
      writeBundle(options) {
        if (!options.dir) throw new Error('Expected a Vite output directory.')
        for (const font of ['geist', 'geist-mono', 'ibm-plex-sans', 'ibm-plex-mono']) {
          const source = font === 'ibm-plex-mono' ? '@fontsource' : '@fontsource-variable'
          cpSync(path.join('node_modules', source, font, 'LICENSE'), path.join(options.dir, font + '-LICENSE.txt'))
        }
        if (site) {
          // Keep existing public ZIP links working without adding these files to a starter.
          cpSync('public', options.dir, { recursive: true, filter: name => name !== 'public/downloads' })
          cpSync('public/downloads', path.join(options.dir, 'v3/downloads'), { recursive: true })
          return
        }
        cpSync('public', options.dir, {
          recursive: true,
          filter: name => !['fonts/reference', 'design-system-kits'].includes(path.relative('public', name).split(path.sep).join('/'))
            && !/^dashboard-(desktop|mobile|tablet)-(dark|light)\.png$/.test(path.basename(name)),
        })
      },
      transformIndexHtml(html) {
        if (site) return html.replace('data-edition="studio"', 'data-edition="site"')
        return legacy ? html.replace('data-edition="studio"', 'data-edition="legacy"') : html
      },
    }, {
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
  }
})
