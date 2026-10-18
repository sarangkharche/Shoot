import { expect, test, type Locator, type Page } from '@playwright/test'

async function openDashboard(page: Page, section = 'overview') {
  await page.addInitScript(() => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'geist@example.test', name: 'Geist visitor' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
  })
  await page.goto(`/dashboard?section=${section}`)
}

async function deferWrites(page: Page) {
  await page.route(/\/src\/data\/create-adapter\.ts(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      import { createDemoAdapter } from '/src/data/demo-adapter.ts';
      export function createAdapter(user) {
        const adapter = createDemoAdapter({ displayName: user.name, company: '', contactEmail: user.email });
        const wait = method => (...args) => new Promise((resolve, reject) => {
          window.geistWrite = {
            finish: async () => {
              try { resolve(await adapter[method](...args)); }
              catch (failure) { reject(failure); }
            },
            fail: () => reject(new Error('The pending sample write failed.')),
          };
        });
        return { ...adapter, createProject: wait('createProject'), updateProject: wait('updateProject'), inviteMember: wait('inviteMember') };
      }
    `,
  }))
}

const flows = [
  { section: 'projects', opener: 'New project', dialog: 'New project', field: 'Name', value: 'Submitted project', select: 'Status', choice: 'Paused', submit: 'Create project' },
  { section: 'team', opener: 'Add sample member', dialog: 'Add a sample member', field: 'Email', value: 'submitted@example.test', select: 'Role', choice: 'Admin', submit: 'Add sample member' },
] as const

async function startDraft(page: Page, flow: typeof flows[number]) {
  await deferWrites(page)
  await openDashboard(page, flow.section)
  await page.getByRole('main').getByRole('button', { name: flow.opener, exact: true }).click()
  const dialog = page.getByRole('dialog', { name: flow.dialog, exact: true })
  await dialog.getByRole('textbox', { name: flow.field, exact: true }).fill(flow.value)
  if (flow.section === 'projects') await dialog.getByRole('textbox', { name: 'Owner', exact: true }).fill('Submitted owner')
  await dialog.getByRole('combobox', { name: flow.select, exact: true }).click()
  await page.getByRole('option', { name: flow.choice, exact: true }).click()
  await dialog.getByRole('button', { name: flow.submit, exact: true }).click()
  return dialog
}

async function expectLocked(dialog: Locator, flow: typeof flows[number], locked: boolean) {
  for (const field of flow.section === 'projects' ? ['Name', 'Owner'] : ['Email']) {
    const input = dialog.getByRole('textbox', { name: field, exact: true })
    if (locked) await expect(input).toBeDisabled()
    else await expect(input).toBeEnabled()
  }
  const select = dialog.getByRole('combobox', { name: flow.select, exact: true })
  if (locked) await expect(select).toBeDisabled()
  else await expect(select).toBeEnabled()
}

for (const flow of flows) {
  test(`${flow.section} keeps submitted fields through failure and retries the same draft`, async ({ page }) => {
    const dialog = await startDraft(page, flow)
    await expectLocked(dialog, flow, true)
    await expect(dialog.getByRole('button', { name: flow.submit, exact: true })).toHaveAttribute('aria-busy', 'true')
    await page.evaluate('window.geistWrite.fail()')
    await expectLocked(dialog, flow, false)
    await expect(dialog.getByRole('textbox', { name: flow.field, exact: true })).toHaveValue(flow.value)
    await expect(dialog.getByRole('combobox', { name: flow.select, exact: true })).toContainText(flow.choice)
    await expect(dialog.getByText('The pending sample write failed.', { exact: true })).toBeVisible()
    await dialog.getByRole('button', { name: flow.submit, exact: true }).click()
    await expectLocked(dialog, flow, true)
    await page.evaluate('window.geistWrite.finish()')
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('main').getByText(flow.value, { exact: true })).toBeVisible()
  })

  for (const outcome of ['success', 'failure'] as const) {
    test(`${flow.section} keeps a reopened draft when an earlier request ends in ${outcome}`, async ({ page }) => {
      const submitted = await startDraft(page, flow)
      await expectLocked(submitted, flow, true)
      await submitted.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(submitted).toBeHidden()

      let title: string = flow.dialog
      let expectedValue: string = flow.value
      if (flow.section === 'projects') {
        const edit = page.getByRole('button', { name: /^Edit / }).first()
        expectedValue = (await edit.getAttribute('aria-label'))!.slice('Edit '.length)
        await edit.click()
        title = 'Edit project'
      } else {
        await page.getByRole('main').getByRole('button', { name: flow.opener, exact: true }).click()
      }
      const reopened = page.getByRole('dialog', { name: title, exact: true })
      await expectLocked(reopened, flow, true)
      await expect(reopened.getByRole('textbox', { name: flow.field, exact: true })).toHaveValue(expectedValue)
      await page.evaluate(outcome === 'success' ? 'window.geistWrite.finish()' : 'window.geistWrite.fail()')
      await expectLocked(reopened, flow, false)
      await expect(reopened).toBeVisible()
      await expect(reopened.getByRole('textbox', { name: flow.field, exact: true })).toHaveValue(expectedValue)
      await expect(reopened.getByText('The pending sample write failed.', { exact: true })).toHaveCount(0)
      const newerValue = flow.section === 'projects' ? 'Newer project draft' : 'newer@example.test'
      await reopened.getByRole('textbox', { name: flow.field, exact: true }).fill(newerValue)
      await expect(reopened.getByRole('textbox', { name: flow.field, exact: true })).toHaveValue(newerValue)
      await reopened.getByRole('button', { name: 'Cancel', exact: true }).click()
      if (outcome === 'success') await expect(page.getByRole('main').getByText(flow.value, { exact: true })).toBeVisible()
      else await expect(page.getByRole('main').getByText(flow.value, { exact: true })).toHaveCount(0)
    })
  }
}

for (const dismissal of ['Escape', 'Close drawer'] as const) {
  test(`phone More returns focus after ${dismissal}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openDashboard(page)
    const more = page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('button', { name: 'More', exact: true })
    await more.focus()
    await page.keyboard.press('Enter')
    const drawer = page.getByRole('dialog', { name: 'More', exact: true })
    await expect(drawer).toBeVisible()
    if (dismissal === 'Escape') await page.keyboard.press('Escape')
    else await drawer.getByRole('button', { name: dismissal, exact: true }).click()
    await expect(drawer).toBeHidden()
    await expect(more).toBeFocused()
  })
}

test('command palette waits for composition to finish before Enter chooses a result', async ({ page }) => {
  await openDashboard(page)
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Command palette', exact: true })
  const input = palette.getByRole('combobox')
  await expect(input).toBeFocused()
  await input.evaluate(element => {
    element.addEventListener('keydown', event => {
      if ((event as KeyboardEvent).key === 'Enter') (element as HTMLElement).dataset.composingEnter = String((event as KeyboardEvent).isComposing)
    })
  })
  const composition = await page.context().newCDPSession(page)
  await composition.send('Input.imeSetComposition', { text: 'Projects', selectionStart: 8, selectionEnd: 8 })
  await expect(input).toHaveValue('Projects')
  await page.keyboard.press('Enter')
  await expect(input).toHaveAttribute('data-composing-enter', 'true')
  await expect(palette).toBeVisible()
  await expect(page).toHaveURL(/section=overview/)
  await composition.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 })
  await composition.detach()
  await input.fill('Projects')
  await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 229 })
  await expect(palette).toBeVisible()
  await expect(page).toHaveURL(/section=overview/)
  await input.press('Enter')
  await expect(palette).toBeHidden()
  await expect(page).toHaveURL(/section=projects/)
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
})
