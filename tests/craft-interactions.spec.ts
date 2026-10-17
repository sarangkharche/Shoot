import { expect, test, type Page } from '@playwright/test'

async function openDashboard(page: Page, search = '') {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'craft@example.com', name: 'Craft' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
  })
  await page.goto(`/dashboard${search}`)
}

test('settings arrows keep focus and browser history restores the selected tab', async ({ page }) => {
  await openDashboard(page, '?section=settings&view=profile')
  const profile = page.getByRole('tab', { name: 'Profile', exact: true })
  const password = page.getByRole('tab', { name: 'Password', exact: true })
  const appearance = page.getByRole('tab', { name: 'Appearance', exact: true })
  await profile.focus()
  await page.keyboard.press('ArrowRight')
  await expect(password).toBeFocused()
  await expect(page).toHaveURL(/view=password/)
  await page.keyboard.press('ArrowRight')
  await expect(appearance).toBeFocused()
  await expect(page).toHaveURL(/view=appearance/)
  await page.goBack()
  await expect(password).toHaveAttribute('aria-selected', 'true')
  await page.goForward()
  await expect(appearance).toHaveAttribute('aria-selected', 'true')
})

test('controlled project dialogs return focus to their opening control', async ({ page }) => {
  await openDashboard(page, '?section=projects')
  const main = page.getByRole('main')
  const create = main.getByRole('button', { name: 'New project', exact: true })
  await create.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'New project', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(create).toBeFocused()

  const sidebarCreate = page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'New project', exact: true })
  await sidebarCreate.click()
  await expect(page).toHaveURL(/view=new/)
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page).not.toHaveURL(/view=new/)
  await expect(sidebarCreate).toBeFocused()
})

test('dialog focus keeps explicit triggers and caller overrides intact', async ({ page }) => {
  await page.goto('/components#dialog')
  const explicit = page.getByRole('button', { name: 'Open dialog', exact: true })
  await explicit.click()
  await page.keyboard.press('Escape')
  await expect(explicit).toBeFocused()

  await page.route(/\/src\/main\.tsx(?:\?.*)?$/, route => route.fulfill({ contentType: 'application/javascript', body: 'export {}' }))
  await page.goto('/')
  await page.evaluate(async () => {
    const { default: React } = await import('/node_modules/.vite/deps/react.js')
    const { default: { createRoot } } = await import('/node_modules/.vite/deps/react-dom_client.js')
    const path = '/src/components/arc/dialog/dialog.tsx'
    const { Dialog, DialogContent } = await import(path)
    function Example() {
      const [open, setOpen] = React.useState(false)
      return React.createElement(React.Fragment, null,
        React.createElement('button', { onClick: () => setOpen(true) }, 'Open controlled dialog'),
        React.createElement('button', { id: 'focus-override' }, 'Custom return target'),
        React.createElement(Dialog, { open, onOpenChange: setOpen },
          React.createElement(DialogContent, { title: 'Focus override', onCloseAutoFocus: (event: Event) => { event.preventDefault(); document.getElementById('focus-override')?.focus() } }, 'Example content')))
    }
    createRoot(document.getElementById('root')!).render(React.createElement(Example))
  })
  await page.getByRole('button', { name: 'Open controlled dialog', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Focus override', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Custom return target', exact: true })).toBeFocused()
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
test(`a closing command palette leaves focus in the project dialog it opened with ${reducedMotion}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion })
  await openDashboard(page)
  await page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'Projects', exact: true }).focus()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Command palette', exact: true })
  const paletteId = await palette.getAttribute('id')
  await palette.getByRole('option', { name: 'Create a project', exact: true }).click()
  const project = page.getByRole('dialog', { name: 'New project', exact: true })
  await expect(project).toBeVisible()
  await expect(page.locator(`[id="${paletteId}"]`)).toHaveCount(0)
  await expect(project.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused()
})
}

test('reopening the command palette during its exit retains the original focus target', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openDashboard(page)
  const opener = page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'Projects', exact: true })
  await opener.focus()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Command palette', exact: true })
  const input = palette.getByRole('combobox')
  await expect(input).toBeFocused()
  const interrupted = await input.evaluate(async element => {
    const panel = element.closest('[role="dialog"]')!
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    const closing = panel.isConnected && panel.getAttribute('data-state') === 'closed'
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
    return closing
  })
  expect(interrupted).toBe(true)
  await expect(palette).toHaveAttribute('data-state', 'open')
  await expect(input).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(palette).toHaveCount(0)
  await expect(opener).toBeFocused()
})

test('query dialogs follow history without resetting project filters or reopening on resize', async ({ page }) => {
  await openDashboard(page, '?section=projects')
  const search = page.getByRole('searchbox', { name: 'Search projects', exact: true })
  await search.fill('no matching project')
  await page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'New project', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New project', exact: true })
  await expect(dialog).toBeVisible()
  await page.goBack()
  await expect(dialog).not.toBeVisible()
  await expect(search).toHaveValue('no matching project')
  await page.goForward()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(dialog).not.toBeVisible()
  await page.reload()
  await expect(dialog).not.toBeVisible()
})

test('direct project and member actions open and clear their query on dismissal', async ({ page }) => {
  for (const [search, name] of [['?section=projects&view=new', 'New project'], ['?section=team&view=invite', 'Add a sample member']]) {
    await openDashboard(page, search)
    const dialog = page.getByRole('dialog', { name, exact: true })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(page).not.toHaveURL(/view=(new|invite)/)
    await page.goBack()
    await expect(dialog).toBeVisible()
    await page.goForward()
    await expect(dialog).not.toBeVisible()
  }
})

test('profile fields stay protected until a deferred local save finishes', async ({ page }) => {
  await page.route(/\/src\/data\/create-adapter\.ts(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      import { createDemoAdapter } from '/src/data/demo-adapter.ts';
      export function createAdapter(user) {
        const adapter = createDemoAdapter({ displayName: user.name, company: '', contactEmail: user.email });
        return { ...adapter, saveProfile: profile => new Promise(resolve => {
          window.finishProfileSave = async () => resolve(await adapter.saveProfile(profile));
        }) };
      }
    `,
  }))
  await openDashboard(page, '?section=settings&view=profile')
  const name = page.getByRole('textbox', { name: 'Name', exact: true })
  await name.fill('Saved name')
  await page.getByRole('button', { name: 'Save profile', exact: true }).click()
  for (const label of ['Name', 'Company', 'Contact email']) await expect(page.getByRole('textbox', { name: label, exact: true })).toBeDisabled()
  await page.evaluate('window.finishProfileSave()')
  await expect(name).toBeEnabled()
  await expect(name).toHaveValue('Saved name')
  await name.fill('Newer edit')
  await expect(name).toHaveValue('Newer edit')
})

test('multi select exposes its active option and supports selection, escape, tab and clearing', async ({ page }) => {
  await page.goto('/components#multi-select')
  const preview = page.locator('[data-component="multi-select"]')
  const trigger = preview.locator('button[aria-haspopup="listbox"]')
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await expect(trigger).toHaveAttribute('role', 'combobox')
  const active = () => trigger.getAttribute('aria-activedescendant')
  const design = page.getByRole('option', { name: 'Design', exact: true })
  await expect.poll(active).toBe(await design.getAttribute('id'))
  await page.keyboard.press('End')
  const support = page.getByRole('option', { name: 'Support', exact: true })
  await expect.poll(active).toBe(await support.getAttribute('id'))
  await page.keyboard.press('ArrowDown')
  await expect.poll(active).toBe(await design.getAttribute('id'))
  await page.keyboard.press('Enter')
  await expect(design).toHaveAttribute('aria-selected', 'false')
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole('option', { name: 'Design', exact: true }).click()
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  const clear = preview.getByRole('button', { name: 'Clear selections', exact: true })
  await expect(clear).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(trigger).toBeFocused()
  await expect(trigger).toContainText('Select options')
})
