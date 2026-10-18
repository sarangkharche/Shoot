import { expect, test, type Locator, type Page } from '@playwright/test'

async function openDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open the demo', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function expectType(target: Locator, size = '13px', line = '20px') {
  await expect(target).toHaveCSS('font-size', size)
  await expect(target).toHaveCSS('line-height', line)
}

test('dashboard fields, table cells and portalled options share the gallery type roles', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openDemo(page)
  await page.goto('/dashboard?section=settings')
  await expectType(page.locator('label').filter({ hasText: /^Name$/ }))
  await expectType(page.getByRole('textbox', { name: 'Name', exact: true }))
  const contact = page.getByRole('textbox', { name: 'Contact email', exact: true })
  await expectType(page.locator(`[id="${await contact.getAttribute('aria-describedby')}"]`), '12px', '16px')

  await page.goto('/dashboard?section=projects')
  await expectType(page.locator('tbody td[data-primary]').first())
  await page.locator('main').getByRole('button', { name: 'New project', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New project', exact: true })
  await expectType(dialog.getByRole('textbox', { name: 'Name', exact: true }))
  await dialog.getByRole('combobox', { name: 'Status', exact: true }).click()
  await expectType(page.getByRole('option', { name: 'Active', exact: true }))

  await page.goto('/components#input')
  const example = page.locator('[data-component="input"]')
  await expectType(example.locator('label').filter({ hasText: /^Example name$/ }))
  await expectType(example.getByRole('textbox', { name: 'Example name', exact: true }))
  const name = example.getByRole('textbox', { name: 'Example name', exact: true })
  await expectType(page.locator(`[id="${await name.getAttribute('aria-describedby')}"]`), '12px', '16px')
  await expectType(example.locator('h2 + p'))
})

test('appearance groups keep related controls close without changing form spacing', async ({ page }) => {
  await openDemo(page)
  await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('group', { name: 'Visual style', exact: true }).getByRole('button', { name: 'V1', exact: true }).click()
  const theme = page.getByRole('heading', { name: 'Theme', exact: true }).locator('..')
  const accent = page.getByRole('heading', { name: 'Accent', exact: true }).locator('..')
  await expect(theme).toHaveCSS('row-gap', '8px')
  await expect(accent).toHaveCSS('row-gap', '8px')
  await expect(theme.locator('h2')).toHaveCSS('margin-bottom', '0px')
  await expect(accent.locator('h2')).toHaveCSS('margin-bottom', '0px')
  await expect(theme.locator('..')).toHaveCSS('row-gap', '24px')
  await page.goto('/dashboard?section=settings&view=profile')
  await expect(page.locator('form[data-skel="form"]')).toHaveCSS('row-gap', '16px')
})

test('coarse pointer navigation and accent targets remain usable at narrow widths', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  try {
    await openDemo(page)
    await page.goto('/dashboard?section=settings&view=appearance')
  await page.getByRole('group', { name: 'Visual style', exact: true }).getByRole('button', { name: 'V1', exact: true }).click()
    const targets = page.getByRole('group', { name: 'Accent colour', exact: true }).getByRole('button')
    await expect(targets.first()).toBeVisible()
    const sizes = await targets.evaluateAll(elements => elements.map(element => {
      const { width, height } = element.getBoundingClientRect()
      return { width, height }
    }))
    expect(sizes.length).toBeGreaterThan(0)
    expect(sizes.every(size => size.width >= 44 && size.height >= 44)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await page.goto('/components')
    const browse = page.getByRole('button', { name: 'Browse components', exact: true })
    const header = page.locator('header').first()
    for (const target of [browse, header.getByRole('link', { name: 'Back to landing page', exact: true }), header.getByRole('button', { name: 'Theme', exact: true })]) {
      const box = await target.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
      await expect(target.locator('svg').first()).toHaveAttribute('width', '16')
    }
    await browse.click()
    const drawer = page.getByRole('dialog', { name: 'Browse components', exact: true })
    const links = await drawer.getByRole('navigation').getByRole('link').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height))
    expect(links.every(height => height >= 44)).toBe(true)
    await page.setViewportSize({ width: 320, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  } finally {
    await context.close()
  }
})
