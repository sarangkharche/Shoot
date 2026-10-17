import { expect, test, type Locator, type Page } from '@playwright/test'

async function openDashboard(page: Page, theme = 'light') {
  await page.addInitScript(value => {
    localStorage.setItem('shoot-demo-user', JSON.stringify({ id: 'demo-user', email: 'motion@example.test', name: 'Motion check' }))
    localStorage.setItem('shoot-demo-notice-closed', '1')
    localStorage.setItem('shoot-theme', value)
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (update: () => void) => {
        document.documentElement.dataset.rootTransitions = String(Number(document.documentElement.dataset.rootTransitions ?? 0) + 1)
        update()
        return { finished: Promise.resolve(), ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), skipTransition() {} }
      },
    })
  }, theme)
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await expectSelectionAligned(page.locator('.arcdash__nav'))
}

async function selectionError(nav: Locator) {
  return nav.evaluate(element => {
    const selected = element.querySelector<HTMLElement>('[aria-current="page"]')
    const indicator = selected?.querySelector<HTMLElement>('.arcdash__selection')
    if (!selected || !indicator) return Infinity
    const target = selected.getBoundingClientRect(), actual = indicator.getBoundingClientRect()
    return Math.max(Math.abs(target.x - actual.x), Math.abs(target.y - actual.y), Math.abs(target.width - actual.width), Math.abs(target.height - actual.height))
  })
}

async function expectSelectionAligned(nav: Locator) {
  await expect.poll(() => selectionError(nav)).toBeLessThan(1)
}

// Sample browser frames until the highlight settles rather than assuming a spring duration.
async function selectAndSample(button: Locator) {
  return button.evaluate(element => new Promise<{ from: number; to: number; positions: number[]; error: number }>((resolve, reject) => {
    const nav = element.closest('nav')!
    const from = nav.querySelector('.arcdash__selection')!.getBoundingClientRect().y
    const positions: number[] = []
    let stable = 0
    const start = performance.now()
    ;(element as HTMLButtonElement).click()
    const measure = () => {
      const current = nav.querySelector<HTMLElement>('[aria-current="page"]')
      const indicator = current?.querySelector<HTMLElement>('.arcdash__selection')
      if (!current || !indicator) { reject(new Error('The current navigation item has no highlight')); return }
      const target = current.getBoundingClientRect(), actual = indicator.getBoundingClientRect()
      const error = Math.max(Math.abs(target.x - actual.x), Math.abs(target.y - actual.y), Math.abs(target.width - actual.width), Math.abs(target.height - actual.height))
      positions.push(actual.y)
      stable = error < .5 ? stable + 1 : 0
      if (stable >= 3) { resolve({ from, to: target.y, positions, error }); return }
      if (performance.now() - start > 2500) { reject(new Error(`The navigation highlight did not settle: ${error}px`)); return }
      requestAnimationFrame(measure)
    }
    requestAnimationFrame(measure)
  }))
}

for (const theme of ['light', 'dark']) {
  test(`the dashboard highlight travels between current rows and hover leaves it in place in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await openDashboard(page, theme)
    const nav = page.locator('.arcdash__nav')
    const team = nav.getByRole('button', { name: 'Team', exact: true })
    const travel = await selectAndSample(team)
    expect(travel.positions.some(y => y > Math.min(travel.from, travel.to) + 1 && y < Math.max(travel.from, travel.to) - 1)).toBe(true)
    expect(travel.error).toBeLessThan(.5)
    await expect(team).toHaveAttribute('aria-current', 'page')
    await expect(page).toHaveURL(/section=team/)
    await nav.getByRole('button', { name: 'Projects', exact: true }).hover()
    await expect(team).toHaveAttribute('aria-current', 'page')
    await expect(nav.locator('.arcdash__selection')).toHaveCount(1)
    await expectSelectionAligned(nav)
    expect(await page.locator('html').getAttribute('data-root-transitions')).toBeNull()
  })
}

test('reduced motion places the highlight immediately and cancels an active navigation spring', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDashboard(page)
  const nav = page.locator('.arcdash__nav')
  const travel = await selectAndSample(nav.getByRole('button', { name: 'Team', exact: true }))
  expect(travel.positions.every(y => Math.abs(y - travel.to) < .5)).toBe(true)

  const staticIndicator = await nav.locator('.arcdash__selection').elementHandle()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(() => staticIndicator!.evaluate(element => element.isConnected)).toBe(false)
  const restored = await selectAndSample(nav.getByRole('button', { name: 'Overview', exact: true }))
  expect(restored.positions.some(y => y > Math.min(restored.from, restored.to) + 1 && y < Math.max(restored.from, restored.to) - 1)).toBe(true)
  const inFlight = await nav.getByRole('button', { name: 'Team', exact: true }).evaluate(element => new Promise<number>(resolve => {
    ;(element as HTMLButtonElement).click()
    requestAnimationFrame(() => {
      const indicator = element.querySelector('.arcdash__selection')!
      resolve(Math.abs(indicator.getBoundingClientRect().y - element.getBoundingClientRect().y))
    })
  }))
  expect(inFlight).toBeGreaterThan(2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expectSelectionAligned(nav)
  expect(await nav.locator('.arcdash__selection').evaluate(element => getComputedStyle(element).transform)).toBe('none')
  const final = await selectAndSample(nav.getByRole('button', { name: 'Analytics', exact: true }))
  expect(final.positions.every(y => Math.abs(y - final.to) < .5)).toBe(true)
})

test('rapid navigation keeps the latest destination and keyboard and history retain their current state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openDashboard(page)
  const nav = page.locator('.arcdash__nav')
  await nav.evaluate(async element => {
    for (const label of ['Projects', 'Team', 'Overview', 'Analytics']) {
      ;[...element.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent?.trim() === label)!.click()
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    }
  })
  await expect(nav.getByRole('button', { name: 'Analytics', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page).toHaveURL(/section=analytics/)
  await expectSelectionAligned(nav)
  const projects = nav.getByRole('button', { name: 'Projects', exact: true })
  await projects.focus()
  await page.keyboard.press('Enter')
  await expect(projects).toBeFocused()
  await expect(projects).toHaveAttribute('aria-current', 'page')
  await expect(page).toHaveURL(/section=projects/)
  await page.goBack()
  await expect(nav.getByRole('button', { name: 'Analytics', exact: true })).toHaveAttribute('aria-current', 'page')
  await expectSelectionAligned(nav)
  await nav.getByRole('button', { name: 'Settings', exact: true }).click()
  const appearance = nav.getByRole('button', { name: 'Appearance', exact: true })
  await appearance.focus()
  await page.keyboard.press('Enter')
  await expect(appearance).toBeFocused()
  await expect(appearance).toHaveAttribute('aria-current', 'page')
  await expect(page).toHaveURL(/section=settings.*view=appearance/)
  await expectSelectionAligned(nav)
  await page.getByRole('tab', { name: 'Profile', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Password', exact: true })).toBeFocused()
  await expect(page).toHaveURL(/section=settings.*view=password/)
  await expectSelectionAligned(nav)
  expect(await page.locator('html').getAttribute('data-root-transitions')).toBeNull()
})

test('the highlight stays aligned through sidebar resize, collapse, scrolling and phone layout changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openDashboard(page)
  const nav = page.locator('.arcdash__nav')
  await nav.getByRole('button', { name: 'Team', exact: true }).click()
  await expectSelectionAligned(nav)
  const separator = page.getByRole('separator', { name: 'Navigation', exact: true })
  await separator.focus()
  await page.keyboard.press('End')
  await expectSelectionAligned(nav)
  await page.keyboard.press('Enter')
  await expect(separator).toHaveAttribute('aria-valuetext', /hidden/)
  await page.keyboard.press('Enter')
  await expect(separator).not.toHaveAttribute('aria-valuetext', /hidden/)
  await expectSelectionAligned(nav)
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 320 })
    await nav.getByRole('button', { name: 'Settings', exact: true }).click()
    await nav.getByRole('button', { name: 'Support', exact: true }).click()
    await expectSelectionAligned(nav)
    await nav.evaluate(element => { element.scrollTop = element.scrollHeight })
    await expectSelectionAligned(nav)
    await nav.getByRole('button', { name: 'Settings', exact: true }).click()
  }
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const tabs = page.locator('.arcdash__tabs')
    await tabs.getByRole('button', { name: 'Projects', exact: true }).click()
    await expect(tabs.getByRole('button', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(tabs.locator('.arcdash__selection')).toHaveCount(0)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(nav.getByRole('button', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page')
  await expectSelectionAligned(nav)
})
