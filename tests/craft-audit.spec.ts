import { expect, test, type Page } from '@playwright/test'

async function openDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
}

test('setup examples render and copy real lines', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => { Object.assign(window, { auditCopiedText: text }) } } }))
  await page.goto('/')
  const steps = page.locator('#quickstart > ol > li')
  const commands = 'git clone https://github.com/sarangkharche/Shoot.git\ncd Shoot\nnpm ci\nnpm run dev'
  await expect(steps.nth(0).locator('pre')).toHaveText(commands)
  await steps.nth(0).getByRole('button', { name: 'Copy code', exact: true }).click()
  await expect.poll(() => page.evaluate('window.auditCopiedText')).toBe(commands)
  const files = 'src/theme/arc-scope.css\nsrc/brand/config.ts\nsrc/brand/brand.tsx'
  await expect(steps.nth(2).locator('pre')).toHaveText(files)
  await steps.nth(2).getByRole('button', { name: 'Copy code', exact: true }).click()
  await expect.poll(() => page.evaluate('window.auditCopiedText')).toBe(files)
})

test('gallery history restores a component hidden by the current search', async ({ page }) => {
  await page.goto('/components#button')
  await expect(page.locator('#button')).toBeInViewport()
  await page.getByRole('navigation', { name: 'Component library', exact: true }).getByRole('link', { name: 'Line chart', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Search components', exact: true }).filter({ visible: true })
  await search.fill('Task rows')
  await expect(page.locator('[data-component]')).toHaveCount(1)
  await page.goBack()
  await expect(page).toHaveURL('/components#button')
  await expect(search).toHaveValue('')
  await expect(page.locator('#button')).toBeFocused()
  await expect(page.locator('#button')).toBeInViewport()
})

test('initial gallery anchor focus does not wait for font readiness', async ({ page }) => {
  await page.addInitScript(() => {
    const ready = new Promise(resolve => Object.assign(window, { auditFinishGalleryFonts: () => resolve(document.fonts) }))
    Object.defineProperty(document.fonts, 'ready', { get: () => { Object.assign(window, { auditWaitingForFonts: true }); return ready } })
  })
  await page.goto('/components#colours')
  await expect.poll(() => page.evaluate('window.auditWaitingForFonts')).toBe(true)
  await expect(page.locator('#colours')).toBeFocused()
  const trigger = page.locator('[data-component="multi-select"] button[aria-haspopup="listbox"]')
  await trigger.focus()
  await page.evaluate('window.auditFinishGalleryFonts()')
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
  await expect(trigger).toBeFocused()
})

test('late gallery font readiness does not take focus from an active control', async ({ page }) => {
  await page.addInitScript(() => {
    const ready = document.fonts.ready
    Object.defineProperty(document.fonts, 'ready', { value: new Promise(resolve => {
      Object.assign(window, { auditFinishGalleryFonts: async () => { await ready; resolve(document.fonts) } })
    }) })
  })
  await page.goto('/components#multi-select')
  const trigger = page.locator('[data-component="multi-select"] button[aria-haspopup="listbox"]')
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await page.evaluate('window.auditFinishGalleryFonts()')
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('option', { name: 'Design', exact: true })).toBeVisible()
})

test('scheduled gallery anchor restoration yields to newly focused controls', async ({ page }) => {
  await page.addInitScript(() => {
    const ready = new Promise(resolve => Object.assign(window, { auditFinishGalleryFonts: () => resolve(document.fonts) }))
    Object.defineProperty(document.fonts, 'ready', { get: () => { Object.assign(window, { auditWaitingForFonts: true }); return ready } })
  })
  await page.goto('/components#multi-select')
  const trigger = page.locator('[data-component="multi-select"] button[aria-haspopup="listbox"]')
  await expect.poll(() => page.evaluate('window.auditWaitingForFonts')).toBe(true)
  await trigger.evaluate(async element => {
    ;(window as unknown as { auditFinishGalleryFonts: () => void }).auditFinishGalleryFonts()
    await Promise.resolve()
    element.focus()
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
  })
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
})

test('account fields keep their submitted values while a request is pending', async ({ page }) => {
  await page.route(/\/src\/auth\/auth\.tsx(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      const auth = {
        status: 'signed-out', demo: false, recovery: false, error: '', signOutWarning: '',
        signIn: () => new Promise((resolve, reject) => { window.auditRejectSignIn = reject; }),
      };
      export const AuthProvider = ({ children }) => children;
      export const useAuth = () => auth;
    `,
  }))
  await page.goto('/sign-in')
  const email = page.getByRole('textbox', { name: 'Email', exact: true })
  const password = page.getByLabel('Password', { exact: true })
  await email.fill('sample@example.test')
  await password.fill('Sample text')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(email).toBeDisabled()
  await expect(password).toBeDisabled()
  await page.evaluate('window.auditRejectSignIn(new Error("Check your connection and try again."))')
  await expect(email).toBeEnabled()
  await expect(password).toBeEnabled()
  await expect(email).toHaveValue('sample@example.test')
  await expect(page.getByText('Check your connection and try again.', { exact: true })).toBeVisible()
})

test('analytics states the full source period beside its independently filtered charts', async ({ page }) => {
  await openDemo(page)
  await page.goto('/dashboard?section=analytics')
  const sources = page.locator('[data-skel="right"]')
  await expect(sources.getByText('All 90 sample days', { exact: true })).toBeVisible()
  const values = await sources.locator('tbody').textContent()
  await page.getByRole('group', { name: 'Range', exact: true }).getByRole('button', { name: '14 days', exact: true }).click()
  await expect(page.getByRole('group', { name: 'Range', exact: true }).getByRole('button', { name: '14 days', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(sources.getByText('All 90 sample days', { exact: true })).toBeVisible()
  await expect(sources.locator('tbody')).toHaveText(values ?? '')
})

test('responsive shell keeps the same draft inputs mounted across desktop and phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openDemo(page)
  await page.goto('/dashboard?section=projects')
  await page.locator('main').getByRole('button', { name: 'New project', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New project', exact: true })
  const name = dialog.getByRole('textbox', { name: 'Name', exact: true })
  await name.fill('Keep this draft')
  const original = await name.elementHandle()
  expect(original).not.toBeNull()
  for (const width of [390, 320, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(dialog).toBeVisible()
    await expect(name).toHaveValue('Keep this draft')
    expect(await original!.evaluate(element => element.isConnected)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  await page.keyboard.press('Escape')
  await page.goto('/dashboard?section=settings&view=profile')
  const profileName = page.getByRole('textbox', { name: 'Name', exact: true })
  await profileName.fill('Unsaved name')
  const originalProfile = await profileName.elementHandle()
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(profileName).toHaveValue('Unsaved name')
    expect(await originalProfile!.evaluate(element => element.isConnected)).toBe(true)
  }
})

test('desktop split and collapse state survive a trip through the phone shell', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openDemo(page)
  const divider = page.getByRole('separator', { name: 'Navigation', exact: true })
  await divider.focus()
  await page.keyboard.press('ArrowRight')
  const share = await divider.getAttribute('aria-valuenow')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(divider).not.toBeVisible()
  await expect(page.locator('.arcdash__navigation-pane nav')).not.toBeVisible()
  await page.setViewportSize({ width: 1440, height: 1000 })
  await expect(divider).toHaveAttribute('aria-valuenow', share!)
  await divider.focus()
  await page.keyboard.press('Enter')
  await expect(divider).toHaveAttribute('aria-valuenow', '0')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await expect(divider).toHaveAttribute('aria-valuenow', '0')
  await divider.focus()
  await page.keyboard.press('Enter')
  await expect.poll(async () => Number(await divider.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
})

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`account recovery and all settings views fit ${width}px in ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto('/')
      await page.evaluate(theme => { localStorage.removeItem('shoot-demo-user'); localStorage.setItem('shoot-theme', theme) }, theme)
      for (const path of ['/sign-in', '/sign-up', '/forgot-password', '/reset-password']) {
        await page.goto(path)
        await expect(page.locator('.auth__heading h1')).toBeVisible()
        await expect(page.locator('.auth__heading')).toHaveCSS('row-gap', '8px')
        const inputs = page.locator('.auth__form input')
        if (await inputs.count()) await expect(inputs.first()).toHaveCSS('font-size', '16px')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        if ([390, 768, 1440].includes(width) && path === '/sign-up') await page.screenshot({ path: `.playwright-cli/craft/account-${width}-${theme}.png`, animations: 'disabled' })
      }
      await openDemo(page)
      for (const view of ['profile', 'password', 'appearance', 'support']) {
        await page.goto(`/dashboard?section=settings&view=${view}`)
        await expect(page.getByRole('tab', { name: view, exact: false })).toHaveAttribute('aria-selected', 'true')
        await page.evaluate(() => document.fonts.ready)
        expect(await page.locator('#shoot-content').evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        if ([390, 768, 1440].includes(width) && view === 'appearance') await page.screenshot({ path: `.playwright-cli/craft/appearance-${width}-${theme}.png`, animations: 'disabled' })
      }
      expect(errors).toEqual([])
    })
  }
}

test('key tasks remain available with text spacing overrides and 200 percent CSS enlargement', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openDemo(page)
  await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('group', { name: 'Visual style', exact: true }).getByRole('button', { name: 'V1', exact: true }).click()
  await page.addStyleTag({ content: '* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-bottom:2em !important; }' })
  await expect(page.getByRole('group', { name: 'Accent colour', exact: true })).toBeVisible()
  expect(await page.locator('#shoot-content').evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
  await page.getByRole('tab', { name: 'Profile', exact: true }).click()
  const name = page.getByRole('textbox', { name: 'Name', exact: true })
  await name.fill('Readable profile')
  await page.locator('body').evaluate(element => { element.style.zoom = '2' })
  await name.fill('Enlarged profile')
  await page.getByRole('button', { name: 'Save profile', exact: true }).click()
  await expect(page.getByText('Profile saved', { exact: true }).first()).toBeVisible()
  await expect(name).toHaveValue('Enlarged profile')
})
