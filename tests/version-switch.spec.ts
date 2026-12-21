import { expect, test } from '@playwright/test'

for (const width of [320, 390, 768, 1440]) {
  test('versions share the same header, chart and current document at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const picker = page.getByRole('group', { name: 'Visual style', exact: true })
    const button = (name: string) => picker.getByRole('button', { name, exact: true })
    const preview = page.getByRole('region', { name: 'Dashboard preview' })
    await preview.getByRole('button', { name: '7 days' }).click()
    const figures = await preview.getByRole('region', { name: 'Key figures' }).innerText()
    const original = await picker.elementHandle()
    const home = page.url()
    await button('V2').press('ArrowRight')
    await expect(button('V3')).toBeFocused()
    await expect(button('V3')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('link', { name: 'Download ZIP' })).toHaveAttribute('href', '/v3/downloads/shoot-v3.zip')
    await page.getByRole('radio', { name: 'IBM Plex' }).check()
    for (const name of ['V1', 'V2', 'V3']) {
      await button(name).click()
      await expect(button(name)).toHaveAttribute('aria-pressed', 'true')
      expect(await picker.evaluate((current, first) => current === first, original)).toBeTruthy()
      expect(page.url()).toBe(home)
      expect(await preview.getByRole('region', { name: 'Key figures' }).innerText()).toBe(figures)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.reload()
    await expect(button('V3')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('radio', { name: 'IBM Plex' })).toBeChecked()
    await button('V3').press('ArrowRight')
    await expect(button('V1')).toBeFocused()
    await page.goto('/v3/')
    await expect(button('V3')).toHaveAttribute('aria-pressed', 'true')
    await button('V2').click()
    await page.reload()
    await expect(button('V2')).toHaveAttribute('aria-pressed', 'true')
  })
}
