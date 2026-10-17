import { expect, test, type Locator } from '@playwright/test'

async function expectIndicatorAligned(navigation: Locator) {
  await expect.poll(() => navigation.evaluate(element => {
    const row = element.querySelector('[aria-current]')?.getBoundingClientRect()
    const indicator = element.querySelector('[data-nav-selection]')?.getBoundingClientRect()
    return row && indicator ? Math.max(Math.abs(row.x - indicator.x), Math.abs(row.y - indicator.y), Math.abs(row.width - indicator.width), Math.abs(row.height - indicator.height)) : Infinity
  })).toBeLessThan(.75)
}

async function selectWithFrames(navigation: Locator, link: Locator) {
  const sample = navigation.evaluate(element => new Promise<Array<{ current: string | null; y: number; opacity: number }>>(resolve => {
    const frames: Array<{ current: string | null; y: number; opacity: number }> = []
    element.addEventListener('click', () => {
      const measure = () => {
        frames.push({
          current: element.querySelector('[aria-current]')?.getAttribute('href') ?? null,
          y: element.querySelector('[data-nav-selection]')?.getBoundingClientRect().y ?? -1,
          opacity: Number(getComputedStyle(document.getElementById('gallery-main')!).opacity),
        })
        if (frames.length < 24) requestAnimationFrame(measure)
        else resolve(frames)
      }
      requestAnimationFrame(measure)
    }, { once: true, capture: true })
  }))
  await link.click()
  return sample
}

for (const width of [768, 1440]) for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`gallery navigation keeps one current destination through motion at ${width}px with ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion })
    await page.goto('/components#colours')
    const navigation = page.getByRole('navigation', { name: 'Component library', exact: true })
    await expect(page.locator('#colours')).toBeFocused()
    await expectIndicatorAligned(navigation)
    await expect(navigation.locator('[data-nav-selection]')).toHaveCSS('box-shadow', 'none')
    await expect(navigation.locator('[data-nav-selection]')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    const from = (await navigation.locator('[data-nav-selection]').boundingBox())!.y
    const typography = navigation.getByRole('link', { name: 'Typography', exact: true })
    const destination = (await typography.boundingBox())!.y
    const frames = await selectWithFrames(navigation, typography)
    expect(frames.every(frame => frame.current === '/components#typography')).toBe(true)
    await expect(page.locator('#typography')).toBeFocused()
    await expectIndicatorAligned(navigation)
    if (reducedMotion === 'reduce') {
      expect(frames.every(frame => Math.abs(frame.y - destination) < .75)).toBe(true)
      expect(frames.every(frame => frame.opacity === 1)).toBe(true)
    } else {
      expect(frames.some(frame => frame.y > from + .75 && frame.y < destination - .75)).toBe(true)
      expect(frames.some(frame => frame.opacity < 1 && frame.opacity >= .65)).toBe(true)
      expect(frames.at(-1)!.opacity).toBe(1)
    }
    await navigation.getByRole('link', { name: 'Surfaces', exact: true }).hover()
    await expect(typography).toHaveAttribute('aria-current', 'location')
    await expectIndicatorAligned(navigation)
    for (const name of ['Surfaces', 'Typography', 'Dividers', 'Buttons']) await navigation.getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL('/components#button')
    await expectIndicatorAligned(navigation)
    await page.getByRole('searchbox', { name: 'Search components', exact: true }).fill('Task rows')
    await expect(navigation.getByRole('link')).toHaveCount(1)
    await expectIndicatorAligned(navigation)
    await page.goBack()
    await expect(page.locator('#dividers')).toBeFocused()
    await expectIndicatorAligned(navigation)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

test('gallery motion stops when the system preference changes during navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/components#colours')
  const navigation = page.getByRole('navigation', { name: 'Component library', exact: true })
  await expect(page.locator('#colours')).toBeFocused()
  await navigation.getByRole('link', { name: 'Dividers', exact: true }).click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expectIndicatorAligned(navigation)
  await expect(page.locator('#gallery-main')).toHaveCSS('opacity', '1')
  await expect(navigation.locator('[data-nav-selection]')).toHaveCSS('transform', 'none')
  await navigation.getByRole('link', { name: 'Typography', exact: true }).click()
  await expectIndicatorAligned(navigation)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await navigation.getByRole('link', { name: 'Dividers', exact: true }).click()
  await expectIndicatorAligned(navigation)
})

test('a closing phone drawer cannot start a content fade after reduced motion is enabled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      if (this.id === 'gallery-main' && matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.dataset.unwantedFade = 'true'
      return animate.apply(this, args)
    }
  })
  await page.goto('/components#colours')
  await expect(page.locator('#colours')).toBeFocused()
  await page.getByRole('button', { name: 'Browse components', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Browse components', exact: true })
  await drawer.getByRole('link', { name: 'Typography', exact: true }).click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(drawer).toHaveCount(0)
  await expect(page.locator('#typography')).toBeFocused()
  await expect(page.locator('#gallery-main')).toHaveCSS('opacity', '1')
  expect(await page.locator('html').getAttribute('data-unwanted-fade')).toBeNull()
})

test('keyboard and repeated gallery selections do not replay content motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      if (this.id === 'gallery-main') document.documentElement.dataset.contentFades = String(Number(document.documentElement.dataset.contentFades ?? 0) + 1)
      return animate.apply(this, args)
    }
  })
  await page.goto('/components#colours')
  await expect(page.locator('#colours')).toBeFocused()
  const navigation = page.getByRole('navigation', { name: 'Component library', exact: true })
  await navigation.getByRole('link', { name: 'Typography', exact: true }).press('Enter')
  await expect(page.locator('#typography')).toBeFocused()
  await navigation.getByRole('link', { name: 'Typography', exact: true }).click()
  await expectIndicatorAligned(navigation)
  expect(await page.locator('html').getAttribute('data-content-fades')).toBeNull()
})

for (const width of [320, 390]) test(`phone gallery restores a stationary selection and focus at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/components#button')
  await expect(page.locator('#button')).toBeFocused()
  const browse = page.getByRole('button', { name: 'Browse components', exact: true })
  await browse.click()
  const drawer = page.getByRole('dialog', { name: 'Browse components', exact: true })
  await drawer.getByRole('link', { name: 'Typography', exact: true }).click()
  await expect(drawer).not.toBeVisible()
  await expect(page.locator('#typography')).toBeFocused()
  await browse.click()
  const navigation = drawer.getByRole('navigation', { name: 'Component library', exact: true })
  await expect(navigation.getByRole('link', { name: 'Typography', exact: true })).toHaveAttribute('aria-current', 'location')
  await expectIndicatorAligned(navigation)
  await expect(navigation.locator('[data-nav-selection]')).toHaveCSS('transform', 'none')
  await page.keyboard.press('Escape')
  await expect(browse).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
})
