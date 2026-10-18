import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'

const routes = ['/', '/components', '/components#button', '/sign-in', '/sign-up', '/forgot-password', '/reset-password', '/dashboard?section=projects']
const deployment = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
for (const route of routes) {
  const pathname = new URL(route, 'https://shoot.example').pathname
  if (pathname !== '/') assert.ok(deployment.rewrites.some(rule => rule.source === pathname && rule.destination === '/index.html'), `Vercel must serve the app for ${pathname}`)
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false }, logLevel: 'error' })
try {
  const address = server.httpServer.address()
  const origin = `http://127.0.0.1:${address.port}`
  let html = ''
  for (const route of routes) {
    const response = await fetch(`${origin}${route}`)
    assert.equal(response.status, 200, route)
    assert.match(response.headers.get('content-type') ?? '', /text\/html/, route)
    html = await response.text()
    assert.match(html, /id="root"/, route)
  }
  const script = html.match(/<script[^>]+src="([^"]+)"/)
  assert.ok(script, 'The built HTML must load a real entry script.')
  const entry = await fetch(new URL(script[1], origin))
  assert.equal(entry.status, 200)
  assert.match(entry.headers.get('content-type') ?? '', /javascript/)
  for (const asset of ['/assets/shoot-missing.js', '/assets/shoot-missing.css', '/assets/shoot-missing.woff2']) {
    const response = await fetch(`${origin}${asset}`)
    assert.equal(response.status, 404, asset)
    assert.doesNotMatch(response.headers.get('content-type') ?? '', /text\/html/, asset)
  }
  for (const name of ['xvf', 'geist-mono']) {
    const path = `/fonts/reference/${name}.woff2`
    const response = await fetch(`${origin}${path}`)
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('content-type') ?? '', /font\/woff2/, path)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL(`../public${path}`, import.meta.url)), path)
  }
  const referenceResponse = await fetch(`${origin}/reference/components.json`)
  assert.equal(referenceResponse.status, 200)
  assert.match(referenceResponse.headers.get('content-type') ?? '', /application\/json/)
  const reference = await referenceResponse.json()
  assert.equal(reference.schemaVersion, 1)
  assert.ok(reference.components.length > 0, 'The built reference must contain components.')
  for (const component of reference.components) {
    const response = await fetch(`${origin}${component.markdown}`)
    assert.equal(response.status, 200, component.id)
    const markdown = await response.text()
    assert.ok(markdown.startsWith(`# ${component.title}\n`), component.id)
    assert.ok(markdown.includes(component.source), component.id)
  }
  for (const path of ['/reference/index.md', '/llms.txt']) {
    const response = await fetch(`${origin}${path}`)
    assert.equal(response.status, 200, path)
    assert.match(await response.text(), /^# Shoot\b/, path)
  }
  console.log(`Preview check passed: app routes, reference fonts, entry script, missing asset responses and ${reference.components.length} public component references.`)
} finally { await server.close() }
