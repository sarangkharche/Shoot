import { expect, test } from '@playwright/test'

for (const pairing of ['geist', 'plex']) for (const width of [320, 360, 390, 412, 768, 1280]) {
  test('V3 settings form keeps its height with ' + pairing + ' at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 1100 })
    await page.addInitScript((value) => {
      localStorage.setItem('shoot-studio-pairing', value)
      localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'check@example.test', name: 'Check' }))
      const pending: (() => void)[] = []
      const schedule = window.setTimeout.bind(window)
      window.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => {
        if (delay !== 180 || typeof callback !== 'function') return schedule(callback, delay, ...args)
        pending.push(() => callback(...args))
        return pending.length
      }) as typeof window.setTimeout
      Object.assign(window, { releaseSettingsLoad: () => pending.splice(0).forEach(resolve => resolve()) })
    }, pairing)
    await page.goto('/dashboard?section=settings')
    const loading = page.getByRole('status', { name: 'Loading settings', exact: true })
    await expect(loading).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('html')).toHaveAttribute('data-pairing', pairing)
    await expect(loading.getByRole('tab')).toHaveCount(0)
    const before = await loading.locator('[data-skel="form"]').boundingBox()
    await page.evaluate(() => (window as Window & { releaseSettingsLoad: () => void }).releaseSettingsLoad())
    await expect(loading).toHaveCount(0)
    await expect(page.getByRole('tab')).toHaveCount(4)
    const after = await page.locator('[data-skel="form"]').boundingBox()
    expect(before).not.toBeNull()
    expect(after).not.toBeNull()
    for (const axis of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(after![axis] - before![axis]), axis).toBeLessThanOrEqual(2)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
