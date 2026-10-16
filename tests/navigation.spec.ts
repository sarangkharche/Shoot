import { expect, test, type Page } from '@playwright/test'

async function openDashboard(page: Page, search = '', checklist = '{}') {
  await page.addInitScript(({ saved }) => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'check@example.com', name: 'Check' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
    localStorage.setItem('shoot-checklist', saved)
  }, { saved: checklist })
  await page.goto(`/dashboard${search}`)
}

test('section and settings navigation follow browser history and refresh', async ({ page }) => {
  await openDashboard(page)
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Dashboard', exact: true })
  await nav.getByRole('button', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/section=projects/)
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
  await nav.getByRole('button', { name: 'Analytics', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sample analytics', exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Sample analytics', exact: true })).toBeVisible()

  await nav.getByRole('button', { name: 'Settings', exact: true }).click()
  await nav.getByRole('button', { name: 'Profile', exact: true }).click()
  await page.getByRole('tab', { name: 'Appearance', exact: true }).click()
  await expect(page).toHaveURL(/section=settings.*view=appearance/)
  await expect(nav.getByRole('button', { name: 'Appearance', exact: true })).toHaveAttribute('aria-current', 'page')
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Appearance', exact: true })).toHaveAttribute('aria-selected', 'true')
  await page.goBack()
  await expect(page.getByRole('tab', { name: 'Profile', exact: true })).toHaveAttribute('aria-selected', 'true')
})

test('every registered section has desktop, phone and palette destinations', async ({ page }) => {
  await openDashboard(page)
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  const entries = await page.evaluate(async () => {
    const path = '/src/dashboard/section-registry.tsx'
    const { sectionEntries } = await import(path)
    return sectionEntries.map(({ id, label, mobile, mobileLabel }: { id: string; label: string; mobile: string; mobileLabel?: string }) => ({ id, label, mobile, mobileLabel }))
  })
  const nav = page.getByRole('navigation', { name: 'Dashboard', exact: true })
  for (const entry of entries) await expect(nav.getByRole('button', { name: entry.label, exact: true })).toBeVisible()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Command palette', exact: true })
  for (const entry of entries) await expect(palette.getByRole('option', { name: `Go to ${entry.label}`, exact: true })).toBeVisible()
  await expect(palette.getByRole('option')).toHaveCount(entries.length + 1)
  await palette.getByRole('option', { name: 'Create a project', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'New project', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'New project', exact: true })).not.toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  for (const entry of entries.filter((item: { mobile: string }) => item.mobile === 'tab')) {
    await expect(nav.getByRole('button', { name: entry.mobileLabel ?? entry.label, exact: true })).toBeVisible()
  }
  await nav.getByRole('button', { name: 'More', exact: true }).click()
  const more = page.getByRole('dialog', { name: 'More', exact: true })
  for (const entry of entries.filter((item: { mobile: string }) => item.mobile === 'more')) {
    await expect(more.getByRole('button', { name: entry.label, exact: true })).toBeVisible()
  }
  await more.getByRole('button', { name: 'Team', exact: true }).click()
  await expect(page).toHaveURL(/section=team/)
  await expect(page.getByRole('heading', { name: 'Sample team', exact: true })).toBeVisible()
})

test('unknown section and view values recover to valid destinations', async ({ page }) => {
  await openDashboard(page, '?section=unknown&view=missing')
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await page.goto('/dashboard?section=settings&view=missing')
  await expect(page.getByRole('tab', { name: 'Profile', exact: true })).toHaveAttribute('aria-selected', 'true')
})

for (const saved of ['{broken', 'null', '[]']) {
  test(`malformed checklist storage recovers safely: ${saved}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await openDashboard(page, '', saved)
    const checklist = page.getByRole('region', { name: 'Get started', exact: true })
    await expect(checklist).toBeVisible()
    await expect(checklist.getByText('Add a sample teammate', { exact: true })).toBeVisible()
    await checklist.getByRole('button', { name: 'Dismiss', exact: true }).click()
    await expect(checklist).not.toBeVisible()
    expect(errors).toEqual([])
  })
}

test('valid checklist progress survives malformed sibling values', async ({ page }) => {
  await openDashboard(page, '', JSON.stringify({ created: true, invited: 'yes' }))
  const checklist = page.getByRole('region', { name: 'Get started', exact: true })
  await expect(checklist.getByText('Create your first project', { exact: true }).locator('..').locator('..')).toHaveAttribute('data-done', 'true')
  await expect(checklist.getByText('Add a sample teammate', { exact: true }).locator('..').locator('..')).not.toHaveAttribute('data-done')
})

test('checklist dismissal survives blocked storage for this visit', async ({ page }) => {
  await openDashboard(page)
  const checklist = page.getByRole('region', { name: 'Get started', exact: true })
  await expect(checklist).toBeVisible()
  await page.evaluate(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'shoot-checklist') throw new Error('Storage is blocked')
      return set.call(this, key, value)
    }
  })
  await checklist.getByRole('button', { name: 'Dismiss', exact: true }).click()
  await expect(checklist).not.toBeVisible()
  await page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'Projects', exact: true }).click()
  await page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'Overview', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await expect(checklist).not.toBeVisible()
})

test('completed checklist steps stay visible when storage reads become blocked', async ({ page }) => {
  await openDashboard(page, '', JSON.stringify({ created: true }))
  const completed = page.getByRole('region', { name: 'Get started', exact: true }).getByText('Create your first project', { exact: true }).locator('..').locator('..')
  await expect(completed).toHaveAttribute('data-done', 'true')
  await page.evaluate(() => {
    const get = Storage.prototype.getItem
    Storage.prototype.getItem = function (key) {
      if (key === 'shoot-checklist') throw new Error('Storage is blocked')
      return get.call(this, key)
    }
    window.dispatchEvent(new Event('storage'))
  })
  await expect(completed).toHaveAttribute('data-done', 'true')
})
