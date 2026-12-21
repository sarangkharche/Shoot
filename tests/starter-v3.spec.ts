import { test, expect, type Page } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'

const release = existsSync('.shoot-v3-release')
const presets = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose']

const pairings = ['geist', 'plex'] as const
type Pairing = typeof pairings[number]
const fonts = {
  geist: { label: 'Geist', heading: /Geist Variable/, code: /Geist Mono Variable/ },
  plex: { label: 'IBM Plex', heading: /IBM Plex Sans Variable/, code: /IBM Plex Mono/ },
}
const defaults: { accent: string; pairing: Pairing } = JSON.parse(readFileSync('src/theme/studio-preset.json', 'utf8'))

function zipName(accent: string, pairing: Pairing) {
  const prefix = pairing === 'geist' ? 'shoot-v3' : 'shoot-v3-plex'
  return prefix + (accent === 'green' ? '' : '-' + accent) + '.zip'
}

function fontChoice(page: Page, pairing: Pairing) {
  return page.getByRole('radio', { name: fonts[pairing].label, exact: true })
}

async function checkStarter(page: Page, accent: string, pairing: Pairing) {
  await expect(page.locator('html')).toHaveAttribute('data-accent', accent)
  await expect(page.locator('html')).toHaveAttribute('data-pairing', pairing)
  await expect(fontChoice(page, pairing)).toBeChecked()
  await expect(page.locator('#starter-title')).toHaveCSS('font-family', fonts[pairing].heading)
  await expect(page.locator('#quickstart pre').first()).toHaveCSS('font-family', fonts[pairing].code)
  await expect(page.locator('#quickstart pre code').first()).toHaveCSS('font-family', fonts[pairing].code)
  if (release) {
    const href = '/downloads/' + zipName(accent, pairing)
    await expect(page.getByRole('link', { name: 'Download ZIP' })).toHaveAttribute('href', href)
    await expect(page.locator('#quickstart a[download]')).toHaveAttribute('href', href)
  } else {
    await expect(page.locator('a[download], a[href^="/downloads/"]')).toHaveCount(0)
    await expect(page.locator('#quickstart pre').first()).toContainText('npm ci\nnpm run dev')
  }
}

test('V3 starts from the packaged preset and remembers the other font pair across routes', async ({ page }) => {
  await page.goto('/')
  await checkStarter(page, defaults.accent, defaults.pairing)
  const alternate = defaults.pairing === 'geist' ? 'plex' : 'geist'
  await fontChoice(page, defaults.pairing).press('ArrowRight')
  await checkStarter(page, defaults.accent, alternate)
  await page.reload()
  await checkStarter(page, defaults.accent, alternate)
  await page.getByRole('button', { name: 'Open the demo' }).click()
  const heading = page.getByRole('heading', { level: 1, name: 'Overview' })
  await expect(heading).toHaveCSS('font-family', fonts[alternate].heading)
  await expect(page.locator('html')).toHaveAttribute('data-pairing', alternate)
})

for (const pairing of pairings) {
  const prefix = pairing === 'plex' ? 'plex-' : ''
  const widths = pairing === 'plex' ? [320, 390, 768, 1024, 1440] : [320, 375, 390, 768, 1024, 1280, 1440, 1920]
  for (const width of widths) for (const theme of ['light', 'dark'] as const) {
    test('V3 first visit at ' + width + ' in ' + theme + ' with ' + fonts[pairing].label, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', e => errors.push(e.message))
      await page.setViewportSize({ width, height: width < 400 ? 844 : 1000 })
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('/')
      await expect(page.locator('html')).toHaveAttribute('data-style', 'studio')
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      if (pairing !== defaults.pairing) await fontChoice(page, pairing).check()
      await checkStarter(page, defaults.accent, pairing)
      const chart = page.getByRole('slider', { name: /Visits per day/ })
      await expect(chart).toBeVisible()
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready
        return Array.from(document.fonts, face => face.status === 'loaded' ? face.family : '').join(' ')
      })
      expect(loaded).toMatch(fonts[pairing].heading)
      expect(loaded).toMatch(fonts[pairing].code)
      const top = await page.getByRole('radiogroup', { name: 'Typeface' }).getByRole('radio')
        .evaluateAll(radios => radios.map(radio => radio.getBoundingClientRect().top))
      expect(top).toHaveLength(2)
      expect(Math.abs(top[0] - top[1])).toBeLessThan(1)
      await expect(page.getByRole('link', { name: 'Download ZIP' })).toHaveCount(release ? 1 : 0)
      await expect(page.getByRole('button', { name: 'Open the demo' })).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (process.env.SHOOT_SNAPSHOTS) {
        await page.screenshot({ path: process.env.SHOOT_SNAPSHOTS + '/screen-' + prefix + width + '-' + theme + '.png', animations: 'disabled' })
        await page.screenshot({ fullPage: true, path: process.env.SHOOT_SNAPSHOTS + '/' + prefix + width + '-' + theme + '.png', animations: 'disabled' })
      }
      await page.getByRole('radio', { name: 'Blue' }).check()
      await page.getByRole('radio', { name: 'Blue' }).press('ArrowRight')
      await expect(page.locator('html')).toHaveAttribute('data-accent', 'green')
      await page.getByRole('button', { name: '7 days' }).click()
      await expect(chart).toHaveAttribute('aria-valuemax', '7')
      await chart.press('Home')
      await chart.press('ArrowRight')
      await expect(chart).toHaveAttribute('aria-valuenow', '2')
      await page.getByRole('button', { name: '90 days' }).click()
      await expect(chart).toHaveAttribute('aria-valuemax', '90')
      await page.getByRole('button', { name: 'Open the demo' }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible()
      await expect(page.getByRole('region', { name: 'Get started' })).toBeVisible()
      await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toHaveCSS('font-family', fonts[pairing].heading)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (process.env.SHOOT_SNAPSHOTS && [390, 1440].includes(width)) {
        await page.screenshot({ path: process.env.SHOOT_SNAPSHOTS + '/' + prefix + 'demo-' + width + '-' + theme + '.png', animations: 'disabled' })
      }
      expect(errors).toEqual([])
    })
  }
}

for (const pairing of pairings) {
  test('V3 ' + fonts[pairing].label + (release ? ' downloads all eight selected starters' : ' local colours work without downloads'), async ({ page }) => {
    await page.goto('/')
    await fontChoice(page, pairing).check()
    const link = page.getByRole('link', { name: 'Download ZIP' })
    for (const accent of presets) {
      await page.getByRole('radio', { name: new RegExp('^' + accent + '$', 'i') }).check()
      await checkStarter(page, accent, pairing)
      if (!release) continue
      const file = zipName(accent, pairing)
      const download = page.waitForEvent('download')
      await link.click()
      const result = await download
      expect(result.suggestedFilename()).toEqual(file)
      expect(await result.failure()).toBeNull()
      const bytes = readFileSync(await result.path())
      expect(bytes.equals(readFileSync('public/downloads/' + file))).toBe(true)
      await expect(page.getByRole('region', { name: 'After download' })).toContainText(file)
    }
    await page.reload()
    await expect(page.getByRole('radio', { name: 'Rose', exact: true })).toBeChecked()
    await checkStarter(page, 'rose', pairing)
  })
}

test('V3 entry without persistent storage, keyboard links and enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('Blocked') } }))
  await page.goto('/')
  await page.addStyleTag({ content: 'html {font-size:200% !important}' })
  await expect(page.locator('.studio-preview .arcdash-grid')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to starter' })).toBeFocused()
  await page.getByRole('link', { name: 'Quick start' }).press('Enter')
  await expect(page.locator('#quickstart')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.locator('#connect summary').press('Enter')
  await expect(page.locator('#connect details')).toHaveAttribute('open', '')
})

test('V3 follows system appearance until the visitor chooses a theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByLabel('Theme', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('link', { name: 'Chart code' }).click()
  await expect(page.locator('#line-chart')).toBeInViewport()
  await page.goBack()
  await expect(page.locator('#starter-title')).toBeVisible()
})

test('V3 setup commands stay readable when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    writeText: async () => { throw new Error('No clipboard access') },
  } }))
  await page.goto('/#quickstart')
  const guide = page.locator('#quickstart')
  await expect(guide).toBeInViewport()
  const copy = guide.getByRole('button', { name: 'Copy code' })
  await copy.click()
  await expect(copy).toHaveAttribute('data-copy-state', 'error')
  await expect(guide.locator('pre').first()).toContainText('npm ci\nnpm run dev')
})

test('V3 does not depend on the preview chunk for installation', async ({ page }) => {
  const module = /\/src\/landing\/DashboardPreview\.tsx(?:\?.*)?$/
  await page.route(module, route => route.fulfill({ status: 503, contentType: 'application/javascript', body: '' }))
  await page.goto('/')
  const preview = page.getByRole('region', { name: 'Dashboard preview' })
  await expect(preview.getByRole('alert')).toContainText('Dashboard preview could not be loaded')
  if (release) await expect(page.getByRole('link', { name: 'Download ZIP' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Quick start' })).toBeVisible()
  await page.unroute(module)
  await preview.getByRole('button', { name: 'Reload page', exact: true }).click()
  await expect(preview.getByRole('heading', { name: 'Overview', level: 2, exact: true })).toBeVisible()
})
