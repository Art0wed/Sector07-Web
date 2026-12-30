import { defineConfig, loadEnv } from 'vite'
import { createReadStream, statSync, existsSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { presentation } from './scripts/presentation.mjs'
import { readRelease, settings } from './scripts/release.mjs'

// A loopback-only preview of an existing local build. Never part of dist or Pages.
function localDownload(file, base) {
  const route = base + 'local/Sector07-Windows-x64.zip'
  const size = statSync(file).size
  return {
    name: 'sector-local-preview',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url !== route) return next()
        if (
          req.socket.remoteAddress !== '127.0.0.1' ||
          !/^127\.0\.0\.1:\d+$/.test(req.headers.host || '') ||
          !['GET', 'HEAD'].includes(req.method) ||
          req.headers['sec-fetch-site'] === 'cross-site'
        ) {
          res.writeHead(403).end()
          return
        }
        res.setHeader('Content-Type', 'application/zip')
        res.setHeader('Content-Disposition', 'attachment; filename="Sector07-Windows-x64.zip"')
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('Content-Length', size)
        if (req.method === 'HEAD') return res.end()
        const stream = createReadStream(file)
        stream.on('error', () => res.destroy())
        res.on('close', () => stream.destroy())
        stream.pipe(res)
      })
    },
  }
}

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), [
    'SITE_BASE',
    'GITHUB_OWNER',
    'RELEASES_BASE',
    'LOCAL_GAME_ZIP',
  ])
  const { base, releases } = settings(env)
  const release = readRelease(process.cwd(), releases)
  const wanted = command === 'serve' && !isPreview && !release && env.LOCAL_GAME_ZIP
  const file = wanted && existsSync(wanted) && wanted
  if (wanted && !file) console.warn('Локальный ZIP не найден. Показана инструкция по установке.')
  if (file && (!isAbsolute(file) || !file.endsWith('.zip') || !statSync(file).isFile()))
    throw Error('Проверь LOCAL_GAME_ZIP')
  return {
    base,
    server: { host: '127.0.0.1', cors: false },
    define: {
      __PRESENTATION__: JSON.stringify(presentation(process.cwd())),
      __RELEASE__: JSON.stringify(release),
      __LOCAL_SIZE__: JSON.stringify(file ? statSync(file).size : 0),
    },
    plugins: file ? [localDownload(file, base)] : [],
  }
})
