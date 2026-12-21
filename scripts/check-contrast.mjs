// Inspect isolated real Arc components through the same Vite transforms as the app.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'vite'
import { chromium } from '@playwright/test'

const accents = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose']
export const coverageLimits = [
  'Chromium sRGB rendering of isolated real Arc controls, not a complete accessibility audit.',
  'Decorative dividers and inactive controls are exempt from contrast thresholds. Disabled controls are present in the fixture but excluded under WCAG inactive component exceptions.',
  'Chart marks are checked against their actual surfaces and area edges. Donut gaps separate neighbouring segments. Category distinction, grayscale, colour vision simulation and physical devices need separate review.',
  'No account provider, application route, credentials or backend is loaded by this fixture.',
]

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    await Promise.all(document.getAnimations().filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity).map(animation => animation.finished.catch(() => {})))
  })
}

export async function collectRenderedPairs(page) {
  await page.waitForFunction(() => Boolean(window.paletteAudit) && Boolean(document.querySelector('#normal-input')), undefined, { timeout: 10000 })
  await page.evaluate(() => window.paletteAudit.ready)
  const collect = (state, scope) => page.evaluate(({ state, scope }) => window.paletteAudit.collect(state, scope).map(pair => ({ ...pair, style: document.documentElement.dataset.style })), { state, scope })
  const pairs = []
  for (const style of ['shoot', 'reference', 'studio']) for (const theme of ['light', 'dark']) for (const accent of style === 'reference' ? ['neutral'] : accents) {
    await page.evaluate(({ theme, accent, style }) => {
      document.documentElement.dataset.style = style
      document.documentElement.dataset.theme = theme
      document.documentElement.dataset.accent = accent
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    }, { theme, accent, style })
    await page.mouse.move(0, 0)
    await settle(page)
    pairs.push(...await collect('normal', 'all'))
    for (const id of ['primary', 'secondary', 'ghost', 'danger', 'normal-input', 'invalid-input', 'select', 'select-empty', 'checkbox-off', 'switch-off']) {
      await page.locator(`#${id}`).hover()
      await settle(page)
      pairs.push(...await collect('hover', id))
    }
    await page.mouse.move(0, 0)
    for (const id of ['primary', 'normal-input', 'invalid-input', 'invalid-textarea', 'select', 'tab-one', 'checkbox-off', 'switch-off', 'task-rows button[aria-expanded]']) {
      await page.locator(`#${id}`).focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await settle(page)
      pairs.push(...await collect('focus', id.startsWith('task-rows ') ? 'task-rows' : id))
    }
    await page.locator('#task-rows button[aria-expanded]').click()
    await settle(page)
    pairs.push(...await collect('expanded', 'task-rows'))
    await page.locator('#task-rows button[aria-expanded]').click()
    await page.locator('#ai-components textarea').focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await settle(page)
    pairs.push(...await collect('focus', 'ai-components'))
    await page.locator('#select').click()
    await page.getByRole('option', { name: 'Paused', exact: true }).hover()
    await settle(page)
    pairs.push(...await collect('open', 'select'), ...await collect('open', 'open'))
    await page.keyboard.press('Escape')
    await page.locator('#tab-two').click()
    await settle(page)
    pairs.push(...await collect('selected', 'tab-two'))
    await page.locator('#tab-one').click()
    for (const id of ['checkbox-off', 'switch-off']) {
      await page.locator(`#${id}`).click()
      await settle(page)
      pairs.push(...await collect('selected', id))
      await page.locator(`#${id}`).click()
    }
    await page.locator('#selected-table tbody tr[data-selected] td[data-primary]').hover()
    await settle(page)
    pairs.push(...await collect('selected-hover', 'table'))
    await page.mouse.move(0, 0)
    await page.locator('#bar-chart [role="slider"]').focus()
    await page.keyboard.press('ArrowLeft')
    await settle(page)
    pairs.push(...await collect('bar-exploration', 'charts'))
    await page.locator('#line-chart [role="slider"]').focus()
    await page.keyboard.press('ArrowLeft')
    await settle(page)
    pairs.push(...await collect('chart-exploration', 'charts'))
    await page.keyboard.press('Escape')
    await page.locator('#donut-chart [class*="_legend_"] button').first().hover()
    await settle(page)
    pairs.push(...await collect('donut-preview', 'charts'))
  }
  return pairs
}

export async function runContrast({ reportPath } = {}) {
  // Never load developer env files or permit an account service in colour tooling.
  for (const key of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY']) process.env[key] = ''
  let server
  let browser
  const cacheDir = await mkdtemp(join(tmpdir(), 'shoot-contrast-vite-'))
  try {
    const root = fileURLToPath(new URL('..', import.meta.url))
    server = await createServer({ root, cacheDir, envDir: false, optimizeDeps: { entries: [join(root, 'tests/fixtures/palette.html')] }, server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false }, logLevel: 'error' })
    await server.listen()
    const address = server.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Contrast server did not bind an isolated loopback port')
    browser = await chromium.launch()
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort())
    await page.goto(`http://127.0.0.1:${address.port}/tests/fixtures/palette.html`)
    const pairs = await collectRenderedPairs(page)
    if (errors.length) throw new Error(`Palette fixture errors: ${errors.join('; ')}`)
    const failures = pairs.filter(pair => pair.outcome === 'fail')
    const report = { styles: 3, themes: 2, accents: accents.length, pairs: pairs.length, failures: failures.length, limits: coverageLimits, results: pairs }
    if (reportPath) await writeFile(resolve(reportPath), `${JSON.stringify(report, null, 2)}\n`)
    return report
  } finally {
    try { await browser?.close() } finally {
      try { await server?.close() } finally { await rm(cacheDir, { recursive: true, force: true }) }
    }
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log('Usage: npm run check:contrast -- [--report path.json]\n\nChecks resolved text at 4.5:1 and essential control, focus and chart cues at 3:1 in all three styles and both themes, including all eight Shoot accents. Uses an isolated local Vite fixture and Chromium. Ratios are compared before display rounding.\n\nOptional --report writes every observed pair and its unrounded ratio as JSON.\n\nLimits:\n' + coverageLimits.map(limit => `  ${limit}`).join('\n'))
    return
  }
  if (args.length && (args.length !== 2 || args[0] !== '--report' || !args[1] || args[1].startsWith('-'))) throw new Error('Usage: npm run check:contrast -- [--report path.json]')
  const report = await runContrast({ reportPath: args[1] })
  const failures = report.results.filter(pair => pair.outcome === 'fail')
  if (failures.length) {
    console.error(`Contrast check failed: ${failures.length} of ${report.pairs} pairs across ${report.styles} styles, ${report.themes} themes and ${report.accents} Shoot accents.`)
    for (const pair of failures.slice(0, 32)) console.error(`  ${pair.style}/${pair.theme}/${pair.accent} ${pair.state} ${pair.role}: ${pair.ratio.toFixed(3)}:1, requires ${pair.threshold}:1`)
    if (failures.length > 32) console.error(`  ${failures.length - 32} more failures. Use --report path.json for the complete pairing matrix.`)
    process.exitCode = 1
  } else console.log(`Contrast check passed: ${report.pairs} rendered pairs across ${report.styles} styles, ${report.themes} themes and ${report.accents} Shoot accents.`)
  console.log('Scope: isolated Arc controls and role pairs. Decorative dividers and inactive controls are exempt. Chart distinction and a full accessibility audit remain separate.')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(`Contrast check could not complete: ${error.message}`); process.exitCode = 1 })
}
