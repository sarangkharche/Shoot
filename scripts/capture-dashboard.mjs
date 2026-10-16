import assert from 'node:assert/strict'
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sizes = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'tablet', width: 768, height: 960 },
  { name: 'mobile', width: 390, height: 844 },
]
const work = await mkdtemp(join(tmpdir(), 'shoot-captures-'))
let server, browser

// Captures always use an isolated demo and never a developer's connected account.
for (const key of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY']) process.env[key] = ''

try {
  server = await createServer({ root, envDir: false, cacheDir: join(work, 'vite'), server: { host: '127.0.0.1', port: 0 }, optimizeDeps: { entries: ['index.html'] }, logLevel: 'error' })
  await server.listen()
  const address = server.httpServer.address()
  assert(address && typeof address === 'object', 'The capture server did not start')
  const origin = `http://127.0.0.1:${address.port}`
  browser = await chromium.launch()
  const captures = []

  for (const size of sizes) for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: 'reduce' })
    try {
      await context.route('**/*', route => {
        const url = new URL(route.request().url())
        return ['http:', 'https:'].includes(url.protocol) && url.origin !== origin ? route.abort() : route.continue()
      })
      const page = await context.newPage()
      await page.goto(origin)
      await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
      await page.getByRole('heading', { name: 'Overview', exact: true }).waitFor()
      await page.getByRole('button', { name: 'Dismiss', exact: true }).click()
      const reminder = page.getByRole('button', { name: 'Close reminder', exact: true })
      if (await reminder.isVisible()) await reminder.click()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => document.querySelector('figure[aria-label="Visits per day"] path[class*="_line_"]')?.getAttribute('d')?.length > 10)
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme)
      assert.equal(await page.locator('html').getAttribute('data-accent'), 'neutral')
      assert(await page.getByText('Sample visits', { exact: true }).first().isVisible(), 'Capture must retain its sample label')
      const filename = `dashboard-${size.name}-${theme}.png`
      const path = join(work, filename)
      const png = await page.screenshot({ path, animations: 'disabled' })
      assert.equal(png.readUInt32BE(16), size.width * 2, 'Unexpected capture width')
      assert.equal(png.readUInt32BE(20), size.height * 2, 'Unexpected capture height')
      captures.push({ filename, path })
    } finally {
      await context.close()
    }
  }

  const destination = join(root, 'public/images')
  await mkdir(destination, { recursive: true })
  for (const capture of captures) await copyFile(capture.path, join(destination, capture.filename))
  console.log(`Captured ${captures.length} actual demo dashboard images in both themes at desktop, tablet and mobile sizes.`)
} catch (error) {
  console.error(`Dashboard capture failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await browser?.close()
  await server?.close()
  await rm(work, { recursive: true, force: true })
}
