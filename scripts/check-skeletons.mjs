// Fails when a skeleton does not occupy the same boxes as the content that replaces it.
//
// For every dashboard section, at desktop, tablet and phone widths, it loads the section with the demo adapter slowed down,
// measures every element marked `data-skel` while the skeleton is on screen, waits for the real content, measures again,
// and compares position and size. A skeleton that drifts means the content will jump when it arrives.
//
// Run:  npx playwright install chromium   (once)   then   npm run check:skeletons
import { createServer } from 'vite'
import { chromium } from '@playwright/test'

const viewports = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'narrow phone', width: 320, height: 844 },
]
const TOLERANCE = 2 // px
const SLOW = 1500 // ms the demo adapter is held, so the skeleton stays on screen long enough to measure

// Geometry checks always use local sample data, independent of developer credentials.
for (const key of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY']) process.env[key] = ''

const server = await createServer({ server: { port: 0, strictPort: false }, logLevel: 'error' })
await server.listen()
const origin = `http://localhost:${server.config.server.port ?? server.httpServer.address().port}`
const browser = await chromium.launch()
// Read the live registry through Vite so TypeScript, icons and CSS use the app's normal transforms.
const registryPage = await browser.newPage()
await registryPage.goto(origin)
const sections = await registryPage.evaluate(async () => (await import('/src/dashboard/section-registry.tsx')).sectionIds)
await registryPage.close()
const failures = []

// The demo adapter waits 180ms before answering. Hold that wait open so the skeleton can be measured.
const slowDemo = `
  const set = window.setTimeout.bind(window)
  window.setTimeout = (fn, delay, ...rest) => set(fn, delay === 180 ? ${SLOW} : delay, ...rest)
  try { localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'check@example.com', name: 'Check' })) } catch {}
`

const measure = (page) => page.evaluate(() => {
  const root = document.querySelector('.arcdash__content > *')
  if (!root) return null
  const base = root.getBoundingClientRect()
  const boxes = {}
  for (const element of document.querySelectorAll('[data-skel]')) {
    const box = element.getBoundingClientRect()
    boxes[element.getAttribute('data-skel')] = { x: box.x - base.x, y: box.y - base.y, w: box.width, h: box.height }
  }
  return boxes
})

for (const viewport of viewports) {
  for (const section of sections) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } })
    const page = await context.newPage()
    await page.addInitScript(slowDemo)
    await page.goto(`${origin}/dashboard?section=${section}`)
    const label = `${viewport.name} ${section}`
    try {
      await page.waitForSelector('[role="status"][aria-busy="true"] [data-skel], [role="status"][aria-busy="true"][data-skel]', { timeout: 8000 })
      const skeleton = await measure(page)
      await page.waitForSelector('[role="status"][aria-busy="true"]', { state: 'detached', timeout: SLOW + 8000 })
      await page.waitForTimeout(700) // the content fade and chart entrances settle
      const content = await measure(page)
      if (!skeleton || !content) throw new Error('could not measure')
      for (const key of new Set([...Object.keys(skeleton), ...Object.keys(content)])) {
        const a = skeleton[key], b = content[key]
        if (!a || !b) { failures.push(`${label}: "${key}" is in the ${a ? 'skeleton' : 'content'} only`); continue }
        for (const [axis, name] of [['x', 'left'], ['y', 'top'], ['w', 'width'], ['h', 'height']]) {
          if (Math.abs(a[axis] - b[axis]) > TOLERANCE) failures.push(`${label}: "${key}" ${name} is ${Math.round(a[axis])}px in the skeleton and ${Math.round(b[axis])}px in the content`)
        }
      }
    } catch (error) {
      failures.push(`${label}: ${error.message.split('\n')[0]}`)
    }
    await context.close()
  }
}

await browser.close()
await server.close()

if (failures.length) {
  console.error(`Skeleton check failed. The content would jump when it arrives:\n\n${failures.map((line) => `  - ${line}`).join('\n')}\n`)
  process.exit(1)
}
console.log(`Skeleton check passed: ${sections.length} sections at ${viewports.length} widths, every box within ${TOLERANCE}px.`)
