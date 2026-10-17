import { expect, test, type Page } from '@playwright/test'

async function openFixture(page: Page, search = '') {
  await page.goto(`/tests/fixtures/toast-feedback.html${search}`)
  await expect(page.getByRole('button', { name: 'Show sample toast', exact: true })).toBeVisible()
  await page.waitForFunction(() => Boolean(window.toastFixture))
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
}

const items = (page: Page) => page.getByRole('region', { name: 'Notifications (Alt+T)', exact: true }).locator('li')
const front = (page: Page) => page.getByRole('region', { name: 'Notifications (Alt+T)', exact: true }).locator('li[data-front="true"]:not([inert])')

test('bursts retain active loading operations and cap only completed messages', async ({ page }) => {
  await openFixture(page)
  await page.evaluate(() => {
    const api = window.toastFixture
    for (let index = 0; index < 3; index++) api.toast({ id: `work-${index}`, type: 'loading', title: `Active operation ${index}` })
    for (let index = 0; index < 16; index++) api.toast({ id: `result-${index}`, type: index % 2 ? 'success' : 'error', title: `Completed message ${index}`, duration: Infinity })
  })
  await expect(page.getByLabel('Queued notifications')).toHaveText('15')
  await expect(items(page)).toHaveCount(15)
  for (let index = 0; index < 3; index++) await expect(items(page).filter({ hasText: `Active operation ${index}` })).toHaveCount(1)
  await expect(items(page).filter({ hasText: 'Completed message 0' })).toHaveCount(0)
  await page.evaluate(() => window.toastFixture.update('work-0', { type: 'success', title: 'Operation finished', duration: Infinity }))
  await expect(front(page)).toContainText('Operation finished')
  await expect(page.getByLabel('Queued notifications')).toHaveText('14')
  await expect(items(page).filter({ hasText: 'Completed message 4' })).toHaveCount(0)
  await page.evaluate(() => window.toastFixture.update('work-1', { title: 'Operation still running' }))
  await expect(front(page)).toContainText('Operation finished')
})

test('unread queued messages receive their full lifetime when promoted', async ({ page }) => {
  await openFixture(page)
  await page.clock.install()
  await page.evaluate(() => {
    window.toastFixture.toast({ id: 'queued', title: 'Unread message', duration: 1000 })
    window.toastFixture.toast({ id: 'front', title: 'Current message', duration: Infinity })
  })
  await expect(items(page)).toHaveCount(2)
  await page.clock.runFor(2500)
  await expect(items(page)).toHaveCount(2)
  await page.evaluate(() => window.toastFixture.dismiss('front'))
  await page.clock.runFor(250)
  await expect(front(page)).toContainText('Unread message')
  await page.clock.runFor(600)
  await expect(front(page)).toContainText('Unread message')
  await page.clock.runFor(400)
  await expect(items(page)).toHaveCount(0)
})

test('hover, keyboard focus, window blur and a hidden document pause the clock', async ({ page }) => {
  await openFixture(page)
  await page.clock.install()
  await page.evaluate(() => window.toastFixture.toast({ title: 'Pauseable message', duration: 1000 }))
  await expect(items(page)).toHaveCount(1)
  await page.clock.runFor(200)
  await front(page).hover()
  await page.clock.runFor(1400)
  await expect(items(page)).toHaveCount(1)
  await page.mouse.move(0, 0)
  await page.keyboard.press('Alt+t')
  await expect(front(page).getByRole('button', { name: 'Dismiss notification' })).toBeFocused()
  await page.clock.runFor(1400)
  await page.getByRole('button', { name: 'Show sample toast', exact: true }).focus()
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.clock.runFor(1400)
  await expect(items(page)).toHaveCount(1)
  await page.evaluate(() => {
    window.dispatchEvent(new Event('focus'))
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.runFor(1400)
  await expect(items(page)).toHaveCount(1)
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.runFor(1100)
  await expect(items(page)).toHaveCount(0)
})

test('actions can update the same toast and keyboard dismissal returns focus', async ({ page }) => {
  await openFixture(page)
  await page.getByRole('button', { name: 'Show sample toast', exact: true }).focus()
  await page.evaluate(() => window.toastFixture.showAction(true))
  await page.keyboard.press('Alt+t')
  await expect(front(page).getByRole('button', { name: 'Try again', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(front(page)).toContainText('Saving the sample project')
  await expect(front(page).getByRole('button', { name: 'Dismiss notification' })).toBeFocused()
  await expect(page.getByLabel('Queued notifications')).toHaveText('1')
  await page.keyboard.press('Escape')
  await expect(items(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Show sample toast', exact: true })).toBeFocused()
  await page.evaluate(() => window.toastFixture.showAction(false))
  await front(page).getByRole('button', { name: 'Try again', exact: true }).click()
  await expect(items(page)).toHaveCount(0)
})

test('Alt+T respects active dialogs and hidden or inert toast ancestors', async ({ page }) => {
  await openFixture(page)
  await page.evaluate(() => window.toastFixture.toast({ title: 'Background message', duration: Infinity }))
  await page.getByRole('button', { name: 'Open sample dialog', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Sample dialog', exact: true })
  await dialog.getByRole('button', { name: 'Dialog action', exact: true }).focus()
  await page.keyboard.press('Alt+t')
  await expect(dialog.getByRole('button', { name: 'Dialog action', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  const opener = page.getByRole('button', { name: 'Show sample toast', exact: true })
  for (const attribute of ['aria-hidden', 'inert']) {
    await opener.focus()
    await page.locator('#toast-scope').evaluate((element, name) => element.setAttribute(name, 'true'), attribute)
    await page.keyboard.press('Alt+t')
    await expect(opener).toBeFocused()
    await page.locator('#toast-scope').evaluate((element, name) => element.removeAttribute(name), attribute)
  }
})

test('updates fade in place and only current copy remains accessible during the swap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openFixture(page)
  await page.evaluate(() => window.toastFixture.toast({ id: 'changing', type: 'loading', title: 'Reading sample files' }))
  await expect(front(page)).toContainText('Reading sample files')
  await page.evaluate(() => window.toastFixture.update('changing', { type: 'success', title: 'Sample files ready', duration: Infinity }))
  const current = front(page).getByText('Sample files ready', { exact: true })
  await expect(current).toBeVisible()
  const styles = await current.evaluate(element => ({ transform: getComputedStyle(element).transform, filter: getComputedStyle(element).filter }))
  expect(styles).toEqual({ transform: 'none', filter: 'none' })
  const outgoing = front(page).getByText('Reading sample files', { exact: true })
  if (await outgoing.count()) await expect(outgoing).toHaveAttribute('aria-hidden', 'true')
  await expect(front(page).getByText('Sample files ready', { exact: true })).not.toHaveAttribute('aria-hidden', 'true')
})

test('reduced motion shows the front toast without entry travel or scale', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openFixture(page)
  const entry = await page.evaluate(async () => {
    window.toastFixture.toast({ type: 'loading', title: 'Sample operation' })
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    const item = document.querySelector<HTMLElement>('li[data-front="true"]')!
    const matrix = new DOMMatrixReadOnly(getComputedStyle(item).transform)
    return { scaleX: matrix.a, scaleY: matrix.d, x: matrix.e, y: matrix.f }
  })
  expect(entry).toEqual({ scaleX: 1, scaleY: 1, x: 0, y: 0 })
})

for (const theme of ['light', 'dark']) for (const width of [320, 390, 768, 1024, 1440]) {
  test(`long content wraps and expanded messages fit at ${width}px in ${theme}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 600 }, hasTouch: true, isMobile: width < 480, reducedMotion: 'reduce' })
    const touchPage = await context.newPage()
    await openFixture(touchPage, '?contained')
    await touchPage.evaluate(value => {
      document.documentElement.dataset.theme = value
      for (let index = 0; index < 3; index++) window.toastFixture.showLong()
    }, theme)
    await touchPage.keyboard.press('Alt+t')
    await expect(touchPage.getByRole('region', { name: 'Notifications (Alt+T)', exact: true }).locator('ol')).toHaveAttribute('data-expanded', 'true')
    const measurements = await touchPage.locator('#toast-scope').evaluate(scope => {
      const boundary = scope.getBoundingClientRect()
      const cards = [...scope.querySelectorAll<HTMLElement>('li:not([inert]) > div')]
      return {
        pageOverflow: document.documentElement.scrollWidth - innerWidth,
        cards: cards.map(card => ({ top: card.getBoundingClientRect().top, bottom: card.getBoundingClientRect().bottom, overflow: card.scrollWidth - card.clientWidth })),
        top: boundary.top, bottom: boundary.bottom,
        targets: cards.flatMap(card => [...card.querySelectorAll('button')].map(button => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height }))),
      }
    })
    expect(measurements.pageOverflow).toBeLessThanOrEqual(1)
    expect(measurements.cards.length).toBeGreaterThan(0)
    for (const card of measurements.cards) {
      expect(card.top).toBeGreaterThanOrEqual(measurements.top)
      expect(card.bottom).toBeLessThanOrEqual(measurements.bottom)
      expect(card.overflow).toBeLessThanOrEqual(1)
    }
    // Transform matrices can return 43.99998 for an exact 44px target.
    for (const target of measurements.targets) { expect(target.width + .001).toBeGreaterThanOrEqual(44); expect(target.height + .001).toBeGreaterThanOrEqual(44) }
    await front(touchPage).getByRole('button', { name: 'Review the sample project settings and notification preferences', exact: true }).click()
    await expect(touchPage.getByLabel('Queued notifications')).toHaveText('2')
    await context.close()
  })
}
