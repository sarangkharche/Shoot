import { expect, test, type Page } from '@playwright/test'

async function openDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
  await expect(page).toHaveURL(/\/dashboard/)
}

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`pages stay readable at ${width}px in ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto('/')
      await page.evaluate(value => { localStorage.setItem('shoot-theme', value); localStorage.removeItem('shoot-demo-user') }, theme)
      for (const route of ['/', '/sign-in', '/sign-up']) {
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await openDemo(page)
      for (const section of ['overview', 'projects', 'analytics', 'team', 'settings']) {
        await page.goto(`/dashboard?section=${section}`)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        if (section === 'projects') {
          const edit = page.getByRole('button', { name: /^Edit / }).first()
          await edit.scrollIntoViewIfNeeded()
          await expect(edit).toBeInViewport()
          const cells = page.locator('tbody [data-numeric]')
          expect(await cells.count()).toBeGreaterThan(0)
          expect(await cells.first().evaluate(element => getComputedStyle(element).whiteSpace)).toBe('nowrap')
        }
      }
      expect(errors).toEqual([])
    })
  }
}

for (const width of [390, 1280]) {
  test(`project changes, filtering and confirmation work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await openDemo(page)
    await page.goto('/dashboard?section=projects')
    await page.locator('main').getByRole('button', { name: 'New project', exact: true }).click()
    const create = page.getByRole('dialog', { name: 'New project', exact: true })
    await create.getByRole('textbox', { name: 'Name', exact: true }).fill('Review project')
    await create.getByRole('textbox', { name: 'Owner', exact: true }).fill('Taylor')
    await create.getByRole('button', { name: 'Create project', exact: true }).click()
    await expect(create).not.toBeVisible()
    await page.getByRole('button', { name: 'Edit Review project', exact: true }).click()
    const edit = page.getByRole('dialog', { name: 'Edit project', exact: true })
    await edit.getByRole('textbox', { name: 'Name', exact: true }).fill('Updated review project')
    await edit.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(edit).not.toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Edit Updated review project', exact: true })).toBeVisible()
    await page.getByRole('searchbox', { name: 'Search projects', exact: true }).fill('No project can match this')
    await expect(page.getByText('No matching projects', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
    await page.getByRole('button', { name: 'Delete Updated review project', exact: true }).click()
    const confirmation = page.getByRole('dialog', { name: 'Delete this project?', exact: true })
    await confirmation.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Edit Updated review project', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Delete Updated review project', exact: true }).click()
    await confirmation.getByRole('button', { name: 'Delete project', exact: true }).click()
    await expect(confirmation).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Edit Updated review project', exact: true })).toHaveCount(0)
  })
}

test('account pages return home and an invalid recovery link has a clear way forward', async ({ page }) => {
  for (const route of ['/sign-in', '/sign-up']) {
    await page.goto(route)
    await page.getByRole('link', { name: 'Back to landing page' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/')
  }
  await page.goto('/reset-password#error=access_denied&error_code=otp_expired')
  await expect(page.getByText('A password reset link is needed', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Request a new reset link' }).click()
  await expect(page).toHaveURL('/forgot-password')
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toBeVisible()
})
