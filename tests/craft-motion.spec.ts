import { expect, test, type Page } from '@playwright/test'

async function openMotionFixture(page: Page) {
  await page.route(/\/src\/main\.tsx(?:\?.*)?$/, route => route.fulfill({ contentType: 'application/javascript', body: 'export {}' }))
  await page.goto('/')
  await page.evaluate(async () => {
    const { default: React } = await import('/node_modules/.vite/deps/react.js')
    const { default: { createRoot } } = await import('/node_modules/.vite/deps/react-dom_client.js')
    await import('/node_modules/@fontsource-variable/schibsted-grotesk/wght.css')
    await import('/src/theme/arc-scope.css')
    await import('/src/index.css')
    const { CopyButton } = await import('/src/components/arc/copy-button/copy-button.tsx')
    const { Tabs, TabsList, TabsTrigger, TabsContent } = await import('/src/components/arc/tabs/tabs.tsx')
    const { default: SegmentedControl } = await import('/src/components/arc/segmented-control/segmented-control.tsx')
    const { CommandPalette } = await import('/src/components/arc/command-palette/command-palette.tsx')
    const { UserMenu } = await import('/src/components/arc/user-menu/user-menu.tsx')
    const { Drawer, DrawerTrigger, DrawerContent } = await import('/src/components/arc/drawer/drawer.tsx')
    const h = React.createElement
    document.documentElement.className = 'arcdash-on'
    document.documentElement.dataset.theme = 'light'
    function Fixture() {
      const [value, setValue] = React.useState('week')
      return h('main', { style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24, width: '100%', maxWidth: 520, padding: 16, boxSizing: 'border-box' } },
        h(CopyButton, { value: 'Local clipboard fixture' }),
        h(Tabs, { defaultValue: 'overview' },
          h(TabsList, { 'aria-label': 'Workspace views' }, h(TabsTrigger, { value: 'overview' }, 'Overview'), h(TabsTrigger, { value: 'details' }, 'Workspace settings and notification preferences'), h(TabsTrigger, { value: 'activity' }, 'Activity')),
          h(TabsContent, { value: 'overview' }, 'Overview content'), h(TabsContent, { value: 'details' }, 'Settings content'), h(TabsContent, { value: 'activity' }, 'Activity content')),
        h(SegmentedControl, { label: 'Time range', value, onValueChange: setValue, options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'This month and the preceding month' }] }),
        h(CommandPalette, { label: 'Find a command', items: [{ id: 'overview', label: 'Overview' }, { id: 'projects', label: 'Projects', description: 'Review workspace projects and shared project settings' }, { id: 'activity', label: 'Activity' }] }),
        h(UserMenu, { user: { name: 'A sample visitor with a much longer name', email: 'sample.visitor.with.a.long.address@example.test' }, showName: true, status: 'available', items: [{ label: 'Review workspace settings and notification preferences for this sample account' }, { label: 'Sample profile' }] }),
        h(Drawer, null, h(DrawerTrigger, null, 'Open drawer'), h(DrawerContent, { title: 'Motion drawer' }, 'Drawer content')))
    }
    createRoot(document.getElementById('root')!).render(h(Fixture))
  })
  await expect(page.getByRole('group', { name: 'Time range', exact: true })).toBeVisible()
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`selection and filtering remain current during rapid input with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.setViewportSize({ width: 390, height: 1000 })
    await openMotionFixture(page)
    const tabs = page.getByRole('tablist', { name: 'Workspace views', exact: true })
    const overview = tabs.getByRole('tab', { name: 'Overview', exact: true })
    await overview.focus()
    await page.keyboard.press('End')
    await expect(tabs.getByRole('tab', { name: 'Activity', exact: true })).toBeFocused()
    await page.keyboard.press('Home')
    await expect(overview).toBeFocused()
    await page.keyboard.press('ArrowRight')
    const details = tabs.getByRole('tab', { name: 'Workspace settings and notification preferences', exact: true })
    await expect(details).toBeFocused()
    await expect(details).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel', { name: 'Workspace settings and notification preferences', exact: true })).toHaveText('Settings content')
    await expect(details).toBeInViewport()
    const segments = page.getByRole('group', { name: 'Time range', exact: true })
    await segments.getByRole('button', { name: 'Week', exact: true }).focus()
    await page.keyboard.press('End')
    await page.keyboard.press('Home')
    await page.keyboard.press('End')
    const month = segments.getByRole('button', { name: 'This month and the preceding month', exact: true })
    await expect(month).toBeFocused()
    await expect(month).toHaveAttribute('aria-pressed', 'true')
    const input = page.getByRole('combobox', { name: 'Find a command', exact: true })
    await input.fill('pro')
    await input.fill('act')
    await input.fill('pro')
    await expect(input).toHaveValue('pro')
    await expect(page.getByRole('option', { name: /Projects/ })).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('option', { name: /Projects/ })).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(input).toHaveValue('')
    await expect(page.getByRole('option')).toHaveCount(3)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })

  for (const width of [390, 1280]) test(`menu rows arrive together and closing can be interrupted at ${width}px with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.setViewportSize({ width, height: 1000 })
    await openMotionFixture(page)
    const trigger = page.getByRole('button', { name: /^Account menu/ })
    await trigger.focus()
    const sample = await trigger.evaluate(element => new Promise<{ rowOpacity: string[]; rowTransforms: string[]; panelOpacity: number; overflow: number }>((resolve, reject) => {
      element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      const started = performance.now()
      const measure = () => {
        const panel = document.querySelector<HTMLElement>('[role="menu"]')
        if ((!panel || Number(getComputedStyle(panel).opacity) === 0) && performance.now() - started < 1000) { requestAnimationFrame(measure); return }
        if (!panel) { reject(new Error('The account menu did not open')); return }
        const rows = [...panel.querySelectorAll<HTMLElement>('[data-stop]')]
        resolve({ rowOpacity: rows.map(row => getComputedStyle(row).opacity), rowTransforms: rows.map(row => getComputedStyle(row).transform), panelOpacity: Number(getComputedStyle(panel).opacity), overflow: panel.scrollWidth - panel.clientWidth })
      }
      requestAnimationFrame(measure)
    }))
    expect(sample.rowOpacity.every(opacity => opacity === '1')).toBe(true)
    expect(sample.rowTransforms.every(transform => transform === 'none')).toBe(true)
    expect(sample.panelOpacity).toBeGreaterThan(0)
    expect(sample.overflow).toBeLessThanOrEqual(1)
    await expect(page.getByRole('menuitem', { name: 'Review workspace settings and notification preferences for this sample account', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    const reopened = await trigger.evaluate(element => new Promise<{ openedFocus: string | null; commandedFocus: string | null; nextFrameFocus: string | null }>(resolve => {
      // A visible menu must already own keyboard focus before the next animation frame.
      const observer = new MutationObserver(() => {
        if (element.getAttribute('aria-expanded') !== 'true') return
        observer.disconnect()
        const openedFocus = document.activeElement?.getAttribute('data-label') ?? null
        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
        const commandedFocus = document.activeElement?.getAttribute('data-label') ?? null
        requestAnimationFrame(() => resolve({ openedFocus, commandedFocus, nextFrameFocus: document.activeElement?.getAttribute('data-label') ?? null }))
      })
      observer.observe(element, { attributes: true, attributeFilter: ['aria-expanded'] })
      element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    }))
    expect(reopened.openedFocus).toBe('Review workspace settings and notification preferences for this sample account')
    expect(reopened.commandedFocus).toBe('Sign out')
    expect(reopened.nextFrameFocus).toBe('Sign out')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('menuitem', { name: 'Sample profile', exact: true })).toBeVisible()
    await page.keyboard.press('End')
    await expect(page.getByRole('menuitem', { name: 'Sign out', exact: true })).toBeFocused()
    await page.keyboard.press('s')
    await expect(page.getByRole('menuitem', { name: 'Sample profile', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await trigger.press('ArrowUp')
    await expect(page.getByRole('menuitem', { name: 'Sign out', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    if (reducedMotion === 'reduce') {
      await trigger.press('ArrowDown')
      expect(await page.getByRole('menu').evaluate(element => getComputedStyle(element).transform)).toBe('none')
    }
  })
}

test('clipboard feedback follows success and failure without moving the button', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openMotionFixture(page)
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }) })
  const copy = page.getByRole('button', { name: 'Copy', exact: true })
  const initial = await copy.boundingBox()
  await copy.click()
  await expect(copy).toHaveAttribute('data-copy-state', 'copied')
  await expect(page.getByRole('status')).toHaveText('Copy: Copied')
  await expect.poll(() => copy.evaluate(element => {
    const glyphs = [...element.querySelectorAll<HTMLElement>('span')].filter(node => node.textContent === 'd')
    return glyphs.some(node => getComputedStyle(node).opacity === '1')
  })).toBe(true)
  const confirmed = await copy.boundingBox()
  expect(confirmed?.width).toBeCloseTo(initial!.width, 0)
  expect(confirmed?.height).toBeCloseTo(initial!.height, 0)
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('Clipboard unavailable') } } }) })
  await copy.click()
  await expect(copy).toHaveAttribute('data-copy-state', 'error')
  await expect(page.getByRole('status')).toHaveText('Copy: Could not copy')
  expect((await copy.boundingBox())?.width).toBeCloseTo(initial!.width, 0)
})

test('drawer backdrop dims the page without a blur', async ({ page }) => {
  await openMotionFixture(page)
  await page.getByRole('button', { name: 'Open drawer', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Motion drawer', exact: true })
  await expect(drawer).toBeVisible()
  const backdrop = await drawer.evaluate(element => {
    const overlay = element.previousElementSibling!
    const style = getComputedStyle(overlay)
    return { filter: style.backdropFilter, color: style.backgroundColor }
  })
  expect(backdrop.filter).toBe('none')
  expect(backdrop.color).not.toBe('rgba(0, 0, 0, 0)')
  await page.keyboard.press('Escape')
  await expect(drawer).not.toBeVisible()
})

test('account forms load on their route and retain reload recovery', async ({ page }) => {
  const accountRequests: string[] = []
  page.on('request', request => { if (new URL(request.url()).pathname === '/src/auth/AuthPage.tsx') accountRequests.push(request.url()) })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  expect(accountRequests).toEqual([])
  let abortImport: (() => Promise<void>) | undefined
  await page.route(/\/src\/auth\/AuthPage\.tsx(?:\?.*)?$/, route => { abortImport = () => route.abort('failed') })
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('status', { name: 'Loading your account', exact: true })).toBeVisible()
  await abortImport!()
  await expect(page.getByText('Your account could not be loaded', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reload page', exact: true })).toBeVisible()
  await page.unroute(/\/src\/auth\/AuthPage\.tsx(?:\?.*)?$/)
  await page.getByRole('button', { name: 'Reload page', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Create an account', exact: true })).toBeVisible()
  expect(accountRequests.length).toBeGreaterThan(0)
  const link = page.getByRole('link', { name: 'Create an account', exact: true })
  await link.focus()
  expect(await link.evaluate(element => { const style = getComputedStyle(element); return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 })).toBe(true)
})
