import { expect, test, type Page } from '@playwright/test'

async function openDemo(page: Page, route: string) {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'demo@example.test', name: 'Demo visitor' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
  })
  await page.goto(route)
}

test('phone result feedback clears the bottom navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openDemo(page, '/dashboard?section=projects')
  await page.locator('main').getByRole('button', { name: 'New project', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New project', exact: true })
  await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Phone feedback')
  await dialog.getByRole('button', { name: 'Create project', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  const result = page.getByText('Project created', { exact: true })
  await expect(result).toBeVisible()
  await expect.poll(async () => {
    const toast = await result.evaluate(element => element.closest('li')!.getBoundingClientRect().bottom)
    const tabs = await page.locator('.arcdash__tabs').evaluate(element => element.getBoundingClientRect().top)
    return tabs - toast
  }).toBeGreaterThanOrEqual(15)
})

test('temporary profile changes use warning feedback when storage fails', async ({ page }) => {
  await openDemo(page, '/dashboard?section=settings&view=profile')
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Visit only visitor')
  await page.evaluate(() => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'shoot-demo-data') throw new DOMException('Storage blocked for this test', 'QuotaExceededError')
      original.call(this, key, value)
    }
  })
  await page.getByRole('button', { name: 'Save profile', exact: true }).click()
  const result = page.getByText('Profile saved for this visit', { exact: true })
  await expect(result).toBeVisible()
  expect(await result.evaluate(element => element.closest('li')?.querySelector('[data-type]')?.getAttribute('data-type'))).toBe('warning')
  await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Visit only visitor')
  await expect(page.getByText('Browser storage is unavailable. Demo changes last until you close or reload this page.', { exact: true }).first()).toBeVisible()
})

test('a failed deletion stays readable inside its dialog and can be retried', async ({ page }) => {
  await openDemo(page, '/dashboard?section=projects')
  const opener = page.getByRole('button', { name: /^Delete / }).first()
  await expect(opener).toBeVisible()
  const label = await opener.getAttribute('aria-label')
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Delete this project?', exact: true })
  await page.evaluate(() => localStorage.setItem('shoot-demo-fail', '1'))
  await dialog.getByRole('button', { name: 'Delete project', exact: true }).click()
  await expect(dialog.getByText('Project could not be deleted', { exact: true })).toBeVisible()
  await expect(dialog.getByText('The demo is simulating an outage. Stop it in Settings, then try again.', { exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeEnabled()
  await expect(page.locator('[data-type="error"]')).toHaveCount(0)
  await page.evaluate(() => localStorage.removeItem('shoot-demo-fail'))
  await dialog.getByRole('button', { name: 'Delete project', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.getByRole('button', { name: label!, exact: true })).toHaveCount(0)
  await expect(page.getByText('Project deleted', { exact: true })).toBeVisible()
})

test('a long project name leaves confirmation details and actions reachable on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 360 })
  await openDemo(page, '/dashboard?section=projects')
  await page.locator('main').getByRole('button', { name: 'New project', exact: true }).click()
  const create = page.getByRole('dialog', { name: 'New project', exact: true })
  const name = 'Long project name '.repeat(25).trim()
  await create.getByRole('textbox', { name: 'Name', exact: true }).fill(name)
  await create.getByRole('button', { name: 'Create project', exact: true }).click()
  await expect(create).toBeHidden()
  await page.getByRole('button', { name: `Delete ${name}`, exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Delete this project?', exact: true })
  const details = dialog.getByRole('group', { name: 'Dialog details', exact: true })
  await expect(details).toBeVisible()
  const close = dialog.getByRole('button', { name: 'Close dialog', exact: true })
  const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true })
  const remove = dialog.getByRole('button', { name: 'Delete project', exact: true })
  for (const control of [close, cancel, remove]) {
    await expect(control).toBeInViewport()
    const box = (await control.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(360)
  }
  await details.focus()
  await page.keyboard.press('End')
  await expect.poll(() => details.evaluate(element => element.scrollTop)).toBeGreaterThan(0)
  await expect(close).toBeInViewport()
  await cancel.click()
  await expect(dialog).toBeHidden()
})
