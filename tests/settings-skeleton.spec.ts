import { expect, test } from '@playwright/test'

for (const style of ['shoot', 'reference']) for (const fontSize of [16, 20]) for (const width of [320, 390, 768, 1280]) {
  test(`Settings tabs keep their loading geometry in ${style} at ${fontSize}px text and ${width}px width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1100 })
    await page.addInitScript(({ style, fontSize }) => {
      localStorage.setItem('shoot-style', style)
      localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'check@example.test', name: 'Check' }))
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = `${fontSize}px` }, { once: true })
      const pending: (() => void)[] = []
      const schedule = window.setTimeout.bind(window)
      window.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => {
        if (delay !== 180 || typeof callback !== 'function') return schedule(callback, delay, ...args)
        pending.push(() => callback(...args))
        return pending.length
      }) as typeof window.setTimeout
      Object.assign(window, { releaseSettingsLoad: () => pending.splice(0).forEach(resolve => resolve()) })
    }, { style, fontSize })
    await page.goto('/dashboard?section=settings')
    const loading = page.getByRole('status', { name: 'Loading settings', exact: true })
    await expect(loading).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect(loading.getByRole('tab')).toHaveCount(0)
    const before = await loading.locator('[data-skel="tabs"]').boundingBox()
    await page.evaluate(() => (window as Window & { releaseSettingsLoad: () => void }).releaseSettingsLoad())
    await expect(loading).toHaveCount(0)
    await expect(page.getByRole('tab')).toHaveCount(4)
    const after = await page.locator('[data-skel="tabs"]').boundingBox()
    expect(before).not.toBeNull()
    expect(after).not.toBeNull()
    for (const axis of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(after![axis] - before![axis]), axis).toBeLessThanOrEqual(2)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
