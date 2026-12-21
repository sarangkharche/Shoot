import { expect, test } from '@playwright/test'

for (const mode of ['sign-in', 'sign-up']) {
  test(`V3 ${mode} preview opens the demo without taking credentials`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.goto('/' + mode)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(mode === 'sign-in' ? 'Sign in preview' : 'Sign up preview')
    await expect(page.getByLabel('Email', { exact: true })).not.toBeEditable()
    await expect(page.getByLabel('Password', { exact: true })).not.toBeEditable()
    await expect(page.getByRole('link', { name: 'set up Supabase' })).toHaveAttribute('href', '/#connect')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await page.getByRole('button', { name: 'Open the demo' }).press('Enter')
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
    const setup = page.getByRole('link', { name: 'Optional Supabase setup' })
    await setup.click()
    await expect(page).toHaveURL(/\/#connect$/)
    await expect(page.locator('#connect')).toBeInViewport()
  })
}

test('V3 milestones can finish and reset locally without changing legacy progress', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('shoot-checklist', '{"dismissed":true}'))
  await page.goto('/sign-in')
  await page.getByRole('button', { name: 'Open the demo' }).click()
  const tasks = page.getByRole('region', { name: 'Get started', exact: true })
  const project = tasks.getByRole('listitem').filter({ hasText: 'Create your first project' })
  const appearance = tasks.getByRole('listitem').filter({ hasText: 'Change the theme or accent' })
  await expect(project).toHaveAttribute('data-status', 'pending')
  await tasks.getByRole('button', { name: 'Create', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.goto('/dashboard')
  await expect(project).toHaveAttribute('data-status', 'pending')
  await tasks.getByRole('button', { name: 'Create', exact: true }).click()
  await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('First local project')
  await dialog.getByRole('button', { name: 'Create project' }).click()
  await expect(page.getByRole('button', { name: 'Edit First local project' })).toBeVisible()
  await page.goto('/dashboard')
  await expect(project).toHaveAttribute('data-status', 'completed')
  await appearance.getByRole('button', { name: 'Edit' }).click()
  await expect(page).toHaveURL(/section=settings&view=appearance/)
  await page.getByRole('group', { name: 'Accent colour' }).getByRole('button', { pressed: false }).first().click()
  await page.goto('/dashboard')
  await expect(appearance).toHaveAttribute('data-status', 'completed')
  await tasks.getByRole('button', { name: 'Add', exact: true }).click()
  await dialog.getByLabel('Email').fill('sample@example.com')
  await dialog.getByRole('button', { name: 'Add sample member' }).click()
  await expect(page.getByText('Sample member added', { exact: true }).first()).toBeVisible()
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await expect(tasks).toHaveCount(0)
  await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await expect(page.getByText('Demo data reset', { exact: true }).first()).toBeVisible()
  await page.goto('/dashboard')
  await expect(tasks.locator('li[data-status="pending"]')).toHaveCount(3)
  expect(await page.evaluate(() => localStorage.getItem('shoot-checklist'))).toBe('{"dismissed":true}')
})

test('V3 isolates a dismissed checklist by account and demo in a single browser', async ({ page }) => {
  // Replace only identity. The local demo adapter continues to serve isolated sample records.
  await page.route(/\/src\/auth\/auth\.tsx(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      const id = new URLSearchParams(location.search).get('identity')
      const user = { id, name: 'Visitor', email: 'visitor@example.com' }
      export const AuthProvider = ({ children }) => children
      export const useAuth = () => ({ status: 'signed-in', demo: id === 'demo', user })
    `,
  }))
  const tasks = page.getByRole('region', { name: 'Get started', exact: true })
  await page.goto('/dashboard?identity=alpha')
  await tasks.getByRole('button', { name: 'Dismiss' }).click()
  await expect(tasks).toHaveCount(0)
  for (const identity of ['beta', 'demo']) {
    await page.goto('/dashboard?identity=' + identity)
    await expect(tasks).toBeVisible()
  }
  await page.goto('/dashboard?identity=alpha')
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await expect(tasks).toHaveCount(0)
})
