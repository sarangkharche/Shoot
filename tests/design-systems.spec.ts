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

test('the editorial examples share navigation and the sign in form stays local', async ({ page }) => {
  await page.goto('/design-systems')
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Research dashboard' })).toBeVisible()
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(4)
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await page.getByRole('textbox', { name: 'Email' }).fill('sample@example.com')
  await page.getByLabel('Password').fill('sample-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('status')).toHaveText('The sample form passed validation.')
  await expect(page).toHaveURL(/sign-in\.html$/)
  await expect(page.getByLabel('Password')).toHaveValue('')
  await page.getByRole('link', { name: 'Components', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(5)
  await page.getByRole('link', { name: 'Article', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'What we learn from small product experiments' })).toBeVisible()
})
