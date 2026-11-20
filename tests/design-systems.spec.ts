import { expect, test } from '@playwright/test'

test('visitors can open the design kit, copy the prompt and download the archive', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Product' }).getByRole('link', { name: 'Design Systems' }).click()
  await expect(page).toHaveURL(/\/design-systems$/)
  await expect(page.getByRole('heading', { name: 'Dark Editorial' })).toBeVisible()

  await page.getByRole('button', { name: 'Copy prompt' }).click()
  await expect(page.getByRole('button', { name: 'Copy prompt' })).toHaveAttribute('data-copy-state', 'copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator('main pre').textContent())

  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download ZIP' }).click()
  expect((await download).suggestedFilename()).toBe('editorial-design-system.zip')

  await page.getByRole('link', { name: 'Live preview', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'What we learn from small product experiments' })).toBeVisible()
})
