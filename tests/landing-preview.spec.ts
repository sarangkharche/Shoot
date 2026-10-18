import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) test(`ad blocking keeps the preview and dashboard visible at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 })
  // EasyList hides .ad-grid. Layout containers must not share advertising selectors.
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style')
    style.textContent = '.ad-grid { display: none !important; }'
    document.head.append(style)
  }, { once: true }))
  await page.goto('/')
  const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
  await expect(preview.getByRole('heading', { name: 'Overview', level: 2, exact: true })).toBeVisible()
  await preview.getByRole('button', { name: '7 days', exact: true }).click()
  await expect(preview).toContainText('In the last 7 days')
  await preview.getByRole('button', { name: 'Open dashboard', exact: true }).click()
  for (const section of ['overview', 'projects', 'analytics', 'team', 'settings']) {
    await page.goto(`/dashboard?section=${section}`)
    await expect(page.locator('#shoot-content').getByRole('heading', { level: 1 })).toBeVisible()
  }
})

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`public dashboard preview works at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript(value => {
        localStorage.setItem('shoot-theme', value)
        localStorage.setItem('shoot-demo-data', JSON.stringify({ projects: [], members: [], profile: { displayName: 'Private profile', company: '', contactEmail: 'private@example.com' } }))
        localStorage.setItem('shoot-checklist', '{"created":true}')
      }, theme)
      const external: string[] = []
      const errors: string[] = []
      page.on('request', request => { if (/\/rest\/v1\/|\/auth\/v1\//.test(request.url())) external.push(request.url()) })
      page.on('pageerror', error => errors.push(error.message))
      await page.goto('/')
      const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
      await expect(preview.getByRole('heading', { name: 'Overview', level: 2, exact: true })).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(preview.getByRole('region', { name: 'Get started', exact: true })).toHaveCount(0)
      await expect(preview).not.toContainText('Private profile')
      await expect(preview).toContainText('Northwind storefront')
      await expect(preview).toContainText('Of 10 in total')
      const figures = preview.getByRole('region', { name: 'Key figures' })
      const thirtyDays = await figures.innerText()
      await preview.getByRole('button', { name: '7 days', exact: true }).click()
      await expect(figures).toContainText('In the last 7 days')
      expect(await figures.innerText()).not.toBe(thirtyDays)
      const chart = preview.getByRole('slider', { name: 'Visits per day, explore by day', exact: true })
      await expect(chart).toHaveAttribute('aria-valuemax', '7')
      await chart.focus()
      await chart.press('Home')
      await expect(chart).toHaveAttribute('aria-valuenow', '1')
      await chart.press('ArrowRight')
      await expect(chart).toHaveAttribute('aria-valuenow', '2')
      await preview.getByRole('button', { name: '90 days', exact: true }).focus()
      await page.keyboard.press('Space')
      await expect(chart).toHaveAttribute('aria-valuemax', '90')
      await expect(figures).toContainText('In the last 90 days')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      expect(await page.evaluate(() => ({
        user: localStorage.getItem('shoot-demo-user'),
        checklist: localStorage.getItem('shoot-checklist'),
        preview: localStorage.getItem('shoot-sample-data:landing-preview'),
        projects: JSON.parse(localStorage.getItem('shoot-demo-data')!).projects,
      }))).toEqual({ user: null, checklist: '{"created":true}', preview: null, projects: [] })
      expect(external).toEqual([])
      expect(errors).toEqual([])
    })
  }
}

test('preview entry uses intentional demo entry and leaves the normal Overview checklist intact', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('region', { name: 'Dashboard preview', exact: true }).getByRole('button', { name: 'Open dashboard', exact: true }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('heading', { name: 'Overview', level: 1, exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Get started', exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-user'))).not.toBeNull()
})

test('connected signed out visitors can explore samples before choosing account creation', async ({ page }) => {
  await page.route(/\/src\/lib\/supabase\.ts(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `export const configurationError = ''; export const hasSupabase = true;
      export const supabase = {
        from: () => { throw new Error('Public preview must not read account data') },
        auth: { getSession: async () => ({ data: { session: null }, error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) }
      };`,
  }))
  await page.goto('/')
  const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
  await expect(preview).toContainText('Northwind storefront')
  await preview.getByRole('button', { name: '7 days', exact: true }).click()
  await expect(preview).toContainText('In the last 7 days')
  await preview.getByRole('button', { name: 'Open dashboard', exact: true }).click()
  await expect(page).toHaveURL(/\/sign-up$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-user'))).toBeNull()
})

test('an existing demo session and its projects stay separate from the public preview', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', name: 'Private visitor', email: 'private@example.com' }))
    localStorage.setItem('shoot-demo-data', JSON.stringify({ projects: [], members: [], profile: { displayName: 'Private visitor', company: '', contactEmail: 'private@example.com' } }))
  })
  await page.goto('/')
  const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
  await expect(preview).toContainText('Of 10 in total')
  await expect(preview).not.toContainText('Private visitor')
  await expect(preview).not.toContainText('private@example.com')
  await preview.getByRole('button', { name: 'Open dashboard', exact: true }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('region', { name: 'Key figures' })).toContainText('Of 0 in total')
})

test('a failed preview load keeps the landing usable and offers recovery', async ({ page }) => {
  const module = /\/src\/landing\/DashboardPreview\.tsx(?:\?.*)?$/
  await page.route(module, route => route.fulfill({ status: 503, contentType: 'application/javascript', body: '' }))
  await page.goto('/')
  const preview = page.getByRole('region', { name: 'Dashboard preview', exact: true })
  await expect(preview.getByRole('alert')).toContainText('Dashboard preview could not be loaded')
  await expect(page.getByRole('button', { name: 'Get the code', exact: true })).toBeVisible()
  await page.unroute(module)
  await preview.getByRole('button', { name: 'Reload page', exact: true }).click()
  await expect(preview.getByRole('heading', { name: 'Overview', level: 2, exact: true })).toBeVisible()
})
