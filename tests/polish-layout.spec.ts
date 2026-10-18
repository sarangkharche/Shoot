import { expect, test, type Page } from '@playwright/test'

async function overviewGeometry(page: Page) {
  return page.locator('[data-skel="stats"], [data-skel="left"], [data-skel="right"]').evaluateAll(elements => elements.map(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { region: element.getAttribute('data-skel'), x, y, width, height }
  }))
}

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Overview loading keeps its geometry with enlarged text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1100 })
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '20px' }, { once: true })
      localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'check@example.com', name: 'Check' }))
      const schedule = window.setTimeout.bind(window)
      window.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => schedule(callback, delay === 180 ? 1500 : delay, ...args)) as typeof window.setTimeout
    })
    await page.goto('/dashboard')
    await expect(page.locator('html')).toHaveCSS('font-size', '20px')
    const loading = page.getByRole('status', { name: 'Loading overview', exact: true })
    await expect(loading).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const before = await overviewGeometry(page)
    expect(before).toHaveLength(3)
    await expect(loading).toHaveCount(0)
    const after = await overviewGeometry(page)
    expect(after.map(region => region.region)).toEqual(before.map(region => region.region))
    for (let index = 0; index < before.length; index++) {
      for (const axis of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(after[index][axis] - before[index][axis]), `${before[index].region} ${axis}`).toBeLessThanOrEqual(2)
      }
    }
  })
}
