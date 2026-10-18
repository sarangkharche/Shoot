import { expect, test } from '@playwright/test'

const colours = {
  reference: { light: { background: 'rgb(255, 255, 255)', foreground: 'rgb(10, 10, 10)', surface: 'rgb(249, 248, 246)' }, dark: { background: 'rgb(10, 10, 10)', foreground: 'rgb(255, 255, 255)', surface: 'rgb(26, 26, 26)' } },
  shoot: { light: { background: 'rgb(250, 250, 251)', foreground: 'rgb(16, 17, 19)', surface: 'rgb(255, 255, 255)' }, dark: { background: 'rgb(17, 17, 19)', foreground: 'rgb(244, 245, 247)', surface: 'rgb(23, 25, 27)' } },
}

for (const style of ['reference', 'shoot'] as const) for (const theme of ['light', 'dark'] as const) for (const width of [320, 390, 582, 640, 768, 1024, 1440]) {
  test(`${style} typography and palette work at ${width}px in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(({ style, theme }) => { localStorage.setItem('shoot-style', style); localStorage.setItem('shoot-theme', theme) }, { style, theme })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/')
    const expected = colours[style][theme]
    await expect(page.locator('html')).toHaveAttribute('data-style', style)
    await expect(page.locator('.landing')).toHaveCSS('background-color', expected.background)
    await expect(page.locator('.landing')).toHaveCSS('color', expected.foreground)
    const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
    await expect(preview.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
    await expect(page.locator('.landing__dashboard')).toHaveCSS('background-color', expected.surface)
    const font = style === 'reference' ? 'xVf' : 'Schibsted Grotesk Variable'
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-family', new RegExp(font))
    expect(await page.evaluate(font => document.fonts.check(`450 24px "${font}"`), font)).toBe(true)
    if (style === 'reference') await expect(page.locator('#quickstart pre').first()).toHaveCSS('font-family', /Reference Geist Mono/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
    await expect(page.getByRole('heading', { name: 'Overview', level: 1, exact: true })).toBeVisible()
    await expect(page.locator('.arcdash').first()).toHaveCSS('background-color', expected.background)
    await expect(page.getByRole('heading', { name: 'Overview', level: 1, exact: true })).toHaveCSS('font-family', new RegExp(font))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}

test('style changes preserve the working preview and carry through routes and reloads', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-style', 'reference')
  const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
  await preview.getByRole('button', { name: '7 days', exact: true }).click()
  const figures = await preview.getByRole('region', { name: 'Key figures' }).innerText()
  const style = page.getByRole('group', { name: 'Visual style', exact: true })
  await style.getByRole('button', { name: 'V2', exact: true }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('html')).toHaveAttribute('data-style', 'shoot')
  await expect(preview.getByRole('button', { name: '7 days', exact: true })).toHaveAttribute('aria-pressed', 'true')
  expect(await preview.getByRole('region', { name: 'Key figures' }).innerText()).toBe(figures)
  await style.getByRole('button', { name: 'V1', exact: true }).press('ArrowRight')
  await expect(page.locator('html')).toHaveAttribute('data-style', 'reference')
  await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
  await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('group', { name: 'Visual style', exact: true }).getByRole('button', { name: 'V1', exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-style', 'shoot')
  await expect(page).toHaveURL(/section=settings&view=appearance/)
  await expect(page.getByRole('group', { name: 'Accent colour', exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('shoot-style'))).toBe('shoot')
})

for (const theme of ['light', 'dark'] as const) test(`Reference keeps its palette over all saved Shoot accents in ${theme}`, async ({ page }) => {
  await page.addInitScript(theme => { localStorage.setItem('shoot-theme', theme); localStorage.setItem('shoot-accent', 'violet') }, theme)
  await page.goto('/')
  const expected = colours.reference[theme]
  for (const accent of ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose']) {
    await page.evaluate(accent => document.documentElement.dataset.accent = accent, accent)
    await expect(page.locator('.landing')).toHaveCSS('background-color', expected.background)
    const solid = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent-solid').trim())
    expect(solid).toContain(theme === 'light' ? 'hsl(0 0% 4%)' : 'hsl(0 0% 100%)')
  }
  await page.getByRole('group', { name: 'Visual style' }).getByRole('button', { name: 'V1', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'violet')
  expect(await page.evaluate(() => localStorage.getItem('shoot-accent'))).toBe('violet')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-style', 'shoot')
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'violet')
})

for (const style of ['shoot', 'reference']) test(`${style} is restored before the application loads`, async ({ page }) => {
  await page.addInitScript(style => { localStorage.setItem('shoot-style', style); localStorage.setItem('shoot-theme', 'dark') }, style)
  await page.route(/\/src\/main\.tsx(?:\?.*)?$/, route => route.fulfill({ contentType: 'application/javascript', body: 'export {}' }))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-style', style)
  await expect(page.locator('html')).toHaveCSS('background-color', style === 'reference' ? 'rgb(10, 10, 10)' : 'rgb(17, 17, 19)')
})

test('invalid preferences fall back to Reference and style switching works without storage', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('shoot-style', 'unknown') })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-style', 'reference')
  await page.evaluate(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('Unavailable') } }) })
  await page.getByRole('group', { name: 'Visual style' }).getByRole('button', { name: 'V1', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-style', 'shoot')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
