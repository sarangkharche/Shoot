import { expect, test } from '@playwright/test'

test('a visitor opens the demo directly from the landing page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
})

test('the signed out landing page fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const action = page.getByRole('button', { name: 'Open the demo', exact: true }).first()
  const box = await action.boundingBox()
  expect(box).not.toBeNull()
  expect(box!.x + box!.width).toBeLessThanOrEqual(320)
})

test('account navigation has visible keyboard focus on a fresh visit', async ({ page }) => {
  await page.goto('/sign-in')
  const link = page.getByRole('link', { name: 'Create an account', exact: true })
  await link.focus()
  const visible = await link.evaluate(element => {
    const style = getComputedStyle(element)
    return style.boxShadow !== 'none' || (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0)
  })
  expect(visible).toBe(true)
})
