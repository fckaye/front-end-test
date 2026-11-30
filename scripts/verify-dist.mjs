/**
 * Smoke-tests the production build the way a real web server would serve it.
 *
 * Serves `dist/` over HTTP twice (at the root and under a nested sub-path) and checks
 * that every file referenced by index.html, and every url(...) inside the CSS
 * (fonts, images), returns 200. It catches broken asset paths before you deploy.
 *
 * Usage: npm run build && npm run verify:dist
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const DIST = resolve(import.meta.dirname, '..', 'dist')
const MOUNTS = ['/', '/nested/sub-path/']
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

/**
 * Minimal static server that exposes `dist/` under a single mount point only.
 * Anything outside the mount is a 404, exactly like a real sub-folder deployment.
 */
const serve = async (mount) => {
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost')
    if (!pathname.startsWith(mount)) return res.writeHead(404).end('Not found')
    let file = normalize(join(DIST, decodeURIComponent(pathname.slice(mount.length))))
    if (!file.startsWith(DIST)) return res.writeHead(403).end()
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' })
      res.end(await readFile(file))
    } catch {
      res.writeHead(404).end('Not found')
    }
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  return { server, origin: `http://127.0.0.1:${server.address().port}` }
}

const failures = []

const fetchOk = async (url) => {
  const response = await fetch(url)
  if (!response.ok) failures.push(`${response.status} ${url}`)
  return response
}

for (const mount of MOUNTS) {
  // A fresh server per mount, so a root-hosted copy cannot mask broken sub-path URLs.
  const { server, origin } = await serve(mount)
  const pageUrl = new URL(mount, origin)
  const html = await (await fetchOk(pageUrl)).text()

  // Asset references in index.html: <script src>, <link href>, <img src>.
  const assetUrls = [...html.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)="([^"]+)"/g)]
    .map(([, ref]) => new URL(ref, pageUrl))
    .filter((url) => url.origin === origin)

  let checked = 0
  for (const assetUrl of assetUrls) {
    const response = await fetchOk(assetUrl)
    checked++
    // Follow url(...) references inside stylesheets, e.g. self-hosted fonts.
    if (response.ok && assetUrl.pathname.endsWith('.css')) {
      const css = await response.text()
      for (const [, ref] of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        if (ref.startsWith('data:')) continue
        await fetchOk(new URL(ref, assetUrl))
        checked++
      }
    }
  }
  console.log(`${mount.padEnd(20)} ${checked} asset(s) checked`)
  server.close()
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} asset(s) failed to load:\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
console.log('\n✓ dist/ serves correctly at the root and under a sub-path')
