import { readdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'

const componentIds = readdirSync('src/components/arc', { withFileTypes: true })
  .filter(entry => entry.isDirectory() && entry.name !== 'lib')
  .map(entry => entry.name).sort()

async function openGallery(page: Page, hash = '') {
  await page.goto(`/components${hash}`)
  await expect(page.getByRole('heading', { name: 'Components', level: 1, exact: true })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function expectSelectionStable(navigation: Locator, id: string) {
  const samples = await navigation.evaluate(element => new Promise<string[][]>(resolve => {
    const frames: string[][] = []
    const sample = () => {
      frames.push([...element.querySelectorAll('a[aria-current="location"]')].map(link => link.getAttribute('href')!))
      if (frames.length < 6) requestAnimationFrame(sample)
      else resolve(frames)
    }
    requestAnimationFrame(sample)
  }))
  expect(samples).toEqual(Array.from({ length: 6 }, () => [`/components#${id}`]))
}

test('sidebar selection stays with the chosen preview and follows manual scrolling and history', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openGallery(page)
  const navigation = page.getByRole('navigation', { name: 'Component library', exact: true })
  for (const [id, label] of [
    ['typography', 'Typography'], ['dividers', 'Dividers'], ['copy-button', 'Copy button'],
    ['checkbox', 'Checkbox'], ['multi-select', 'Multi select'], ['password-field', 'Password field'],
    ['user-menu', 'User menu'], ['scroll-area', 'Scroll area'], ['gradients', 'Gradients'],
  ]) {
    await navigation.getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(`/components#${id}`)
    await expect(page.locator(`[data-component="${id}"]`)).toBeInViewport()
    await expectSelectionStable(navigation, id)
  }
  const content = page.locator('#gallery-main')
  const box = await content.boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.wheel(0, 2000)
  await expect(page.locator('#gradients')).not.toBeInViewport()
  const current = navigation.locator('a[aria-current="location"]')
  await expect(current).not.toHaveAttribute('href', '/components#gradients')
  const visibleId = (await current.getAttribute('href'))!.split('#')[1]
  await expect(page.locator(`[data-component="${visibleId}"]`)).toBeInViewport()
  await page.goBack()
  await expect(page.locator('#scroll-area')).toBeFocused()
  await expectSelectionStable(navigation, 'scroll-area')
  await page.goForward()
  await expect(page.locator('#gradients')).toBeFocused()
  await expectSelectionStable(navigation, 'gradients')
})

test('the public library covers every visual Arc directory and keeps source identifiers unique', async ({ page }) => {
  const errors: string[] = []
  const external: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => { if (new URL(request.url()).origin !== 'http://127.0.0.1:3100') external.push(request.url()) })
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Product', exact: true }).getByRole('link', { name: 'Components', exact: true }).click()
  await expect(page).toHaveURL('/components')
  await expect(page.getByRole('heading', { name: 'Components', level: 1, exact: true })).toBeVisible()
  const listed = await page.locator('[data-component]').evaluateAll(elements => elements.map(element => element.getAttribute('data-component')!))
  expect(listed.filter(id => componentIds.includes(id)).sort()).toEqual(componentIds)
  expect(listed).toHaveLength(componentIds.length + 7)
  expect(new Set(listed).size).toBe(listed.length)
  const duplicateIds = await page.locator('[id]').evaluateAll(elements => {
    const ids = elements.map(element => element.id)
    return ids.filter((id, index) => ids.indexOf(id) !== index)
  })
  expect(duplicateIds).toEqual([])
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-user'))).toBeNull()
  expect(external).toEqual([])
  expect(errors).toEqual([])
})

test('search, deep links and browser history keep the right component reachable', async ({ page }) => {
  await openGallery(page, '#button')
  const main = page.locator('#gallery-main')
  const button = page.locator('[data-component="button"]')
  await expect(button).toBeInViewport()
  const nav = page.getByRole('navigation', { name: 'Component library', exact: true })
  await nav.getByRole('link', { name: 'Line chart', exact: true }).click()
  await expect(page).toHaveURL('/components#line-chart')
  await expect(page.locator('[data-component="line-chart"]')).toBeInViewport()
  await page.goBack()
  await expect(button).toBeInViewport()
  await page.reload()
  await expect(button).toBeInViewport()
  const search = page.getByRole('searchbox', { name: 'Search components', exact: true }).filter({ visible: true })
  await search.fill('Task rows')
  await expect(main.locator('[data-component]')).toHaveCount(1)
  await expect(main.getByRole('heading', { name: 'Task rows', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Task rows', exact: true })).toHaveAttribute('aria-current', 'location')
  await search.fill('Nothing matches this component name')
  await expect(main.getByRole('heading', { name: 'No matching components', exact: true })).toBeVisible()
  await main.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(main.locator('[data-component]')).toHaveCount(componentIds.length + 7)
})

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`the complete gallery fits ${width}px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    for (const theme of ['light', 'dark']) {
      await page.goto('/')
      await page.evaluate(theme => localStorage.setItem('shoot-theme', theme), theme)
      await page.reload()
      await expect(page.getByRole('navigation', { name: 'Product', exact: true }).getByRole('link', { name: 'Components' })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await openGallery(page)
      const overflowing = await page.locator('#gallery-main, [data-component]').evaluateAll(elements => elements.map(element => ({ id: element.id, overflow: element.scrollWidth - element.clientWidth })).filter(item => item.overflow > 1))
      expect(overflowing).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: `.playwright-cli/catalog/gallery-${width}-${theme}.png`, animations: 'disabled' })
      if (width < 760) {
        const browse = page.getByRole('button', { name: 'Browse components', exact: true })
        await browse.click()
        const drawer = page.getByRole('dialog', { name: 'Browse components', exact: true })
        await expect(drawer).toBeVisible()
        await drawer.getByRole('link', { name: 'Buttons', exact: true }).click()
        await expect(drawer).not.toBeVisible()
        await expect(page.locator('[data-component="button"]')).toBeFocused()
        await expect(page.locator('[data-component="button"]')).toBeInViewport()
        await browse.click()
        await expectSelectionStable(drawer.getByRole('navigation', { name: 'Component library', exact: true }), 'button')
        await page.keyboard.press('Escape')
        await expect(drawer).not.toBeVisible()
        await expect(browse).toBeFocused()
      } else {
        const navigation = page.getByRole('navigation', { name: 'Component library', exact: true })
        await navigation.getByRole('link', { name: 'Typography', exact: true }).click()
        await expectSelectionStable(navigation, 'typography')
      }
    }
    expect(errors).toEqual([])
  })
}

test('live controls and overlays work without changing the demo dashboard', async ({ page }) => {
  await openGallery(page, '#button')
  const buttons = page.locator('[data-component="button"]')
  await buttons.getByRole('button', { name: 'Change label', exact: true }).click()
  await expect(buttons.getByRole('button', { name: 'A longer button label', exact: true })).toBeVisible()
  const input = page.locator('[data-component="input"]')
  await input.getByRole('textbox', { name: 'Required example', exact: true }).fill('Gallery example')
  await expect(input.getByRole('textbox', { name: 'Required example', exact: true })).not.toHaveAttribute('aria-invalid', 'true')
  const select = page.locator('[data-component="select"]')
  await select.getByRole('combobox', { name: 'Example status', exact: true }).click()
  await page.getByRole('option', { name: 'Paused', exact: true }).click()
  await expect(select.getByRole('combobox', { name: 'Example status', exact: true })).toContainText('Paused')
  const opener = page.getByRole('button', { name: 'Open dialog', exact: true })
  await opener.click()
  await expect(page.getByRole('dialog', { name: 'Preview dialog', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await page.getByRole('button', { name: 'Open command preview', exact: true }).click()
  const commands = page.getByRole('dialog', { name: 'Sample commands', exact: true })
  await commands.getByRole('option', { name: 'Projects', exact: true }).click()
  await expect(commands).not.toBeVisible()
  await expect(page.getByText('Selected sample: Projects', { exact: true })).toBeVisible()
  const toasts = page.locator('[data-component="toast-stack"]')
  await toasts.getByRole('button', { name: 'Success', exact: true }).click()
  await expect(toasts.getByText('Project saved', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Clear toasts', exact: true }).click()
  await expect(toasts.getByText('Project saved', { exact: true })).not.toBeVisible()
  await toasts.getByRole('button', { name: 'Loading', exact: true }).click()
  await expect(toasts.getByText('Preparing sample export', { exact: true })).toBeVisible()
  await toasts.getByRole('button', { name: 'Fail', exact: true }).click()
  await expect(toasts.getByText('Sample export failed', { exact: true })).toBeVisible()
  await toasts.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(toasts.getByText('Preparing sample export', { exact: true })).toBeVisible()
  await toasts.getByRole('button', { name: 'Complete', exact: true }).click()
  await expect(toasts.getByText('Sample export ready', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-data'))).toBeNull()
})
