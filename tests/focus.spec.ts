import { expect, test, type Locator } from '@playwright/test'

async function focusStyle(control: Locator, ancestor?: string) {
  await control.focus()
  await control.page().keyboard.press('Tab')
  await control.page().keyboard.press('Shift+Tab')
  await expect(control).toBeFocused()
  return control.evaluate((element, selector) => {
    const visual = selector ? element.closest(selector)! : element
    const style = getComputedStyle(visual)
    const rect = visual.getBoundingClientRect()
    return { width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset), style: style.outlineStyle, color: style.outlineColor, shadow: style.boxShadow, size: [rect.width, rect.height] }
  }, ancestor)
}

for (const width of [390, 768, 1440]) for (const theme of ['light', 'dark']) {
  test(`focus stays thin across the gallery at ${width}px in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.addInitScript(value => {
      localStorage.setItem('shoot-theme', value)
      localStorage.setItem('shoot-accent', 'green')
    }, theme)
    await page.goto('/components#input')
    await page.getByRole('heading', { name: 'Components', level: 1, exact: true }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (width < 760) await page.getByRole('button', { name: 'Browse components', exact: true }).click()
    const search = page.getByRole('searchbox', { name: 'Search components', exact: true }).filter({ visible: true })
    const searchStyle = await focusStyle(search, '[class*="_shell_"]')
    expect(searchStyle.width).toBe(1)
    expect(searchStyle.offset).toBe(-1)
    expect(searchStyle.shadow).toBe('none')
    if (width < 760) await expect.poll(async () => Math.abs((await page.getByRole('dialog', { name: 'Browse components', exact: true }).boundingBox())!.x)).toBeLessThan(.5)
    await page.screenshot({ path: `.playwright-cli/focus/search-${width}-${theme}.png`, animations: 'disabled' })
    if (width < 760) {
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog', { name: 'Browse components', exact: true })).toHaveCount(0)
    }
    for (const [label, ancestor] of [
      ['Example name', ''], ['Example note', ''], ['Search example', '[class*="_shell_"]'],
      ['Password visibility sample', '[class*="_shell_"]'], ['Password strength sample', '[class*="_shell_"]'],
      ['Quantity', '[class*="_control_"]'], ['Example status', ''], ['Example teams', ''],
    ]) {
      const control = page.getByLabel(label, { exact: true })
      await control.scrollIntoViewIfNeeded()
      const size = await control.evaluate((element, selector) => {
        const rect = (selector ? element.closest(selector)! : element).getBoundingClientRect()
        return [rect.width, rect.height]
      }, ancestor)
      const focus = await focusStyle(control, ancestor || undefined)
      expect(focus.width, label).toBe(1)
      expect(focus.offset, label).toBe(-1)
      expect(focus.style, label).toBe('solid')
      expect(focus.shadow, label).toBe('none')
      expect(focus.size, label).toEqual(size)
      expect(focus.color, label).toBe(searchStyle.color)
    }
    const button = page.locator('#button').getByRole('button', { name: 'Change label', exact: true })
    const buttonStyle = await focusStyle(button)
    expect(buttonStyle.width).toBe(1)
    expect(buttonStyle.offset).toBe(1)
    expect(buttonStyle.color).toBe(searchStyle.color)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

for (const theme of ['light', 'dark']) test(`invalid fields keep a distinct quiet focus edge in ${theme}`, async ({ page }) => {
  await page.goto('/tests/fixtures/palette.html')
  await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
  await page.evaluate(() => window.paletteAudit.ready)
  for (const id of ['invalid-input', 'invalid-textarea']) {
    const field = page.locator(`#${id}`)
    await page.locator('h1').click()
    const rest = await field.evaluate(element => window.paletteAudit.resolveColor(getComputedStyle(element).borderTopColor))
    await field.locator('..').screenshot({ path: `.playwright-cli/focus/${id}-${theme}-rest.png` })
    const style = await focusStyle(field)
    expect(style.width).toBe(1)
    expect(style.offset).toBe(-1)
    const focused = await field.evaluate(element => window.paletteAudit.resolveColor(getComputedStyle(element).outlineColor))
    expect(focused).not.toEqual(rest)
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    const message = await field.getAttribute('aria-describedby')
    await expect(page.locator(`[id="${message}"]`)).toBeVisible()
    const pairs = await page.evaluate(id => window.paletteAudit.collect('focus', id).filter(pair => pair.role.endsWith('/focus')), id)
    expect(pairs).toHaveLength(1)
    expect(pairs[0].ratio).toBeGreaterThanOrEqual(3)
    await field.locator('..').screenshot({ path: `.playwright-cli/focus/${id}-${theme}-focus.png` })
  }
})
