import { expect, test, type Page } from '@playwright/test'

async function openFixture(page: Page) {
  await page.goto('/tests/fixtures/palette.html')
  await page.locator('#normal-input').waitFor()
  await page.evaluate(() => window.paletteAudit.ready)
}

test('the browser resolves modern colours and catches a real consumer regression', async ({ page }) => {
  await openFixture(page)
  const resolved = await page.evaluate(() => {
    const color = window.paletteAudit.resolveColor('color-mix(in oklab, oklch(50% 0 0) 50%, transparent)')
    let invalid = false
    try { window.paletteAudit.resolveColor('not-a-colour') } catch { invalid = true }
    return { color, invalid }
  })
  expect(resolved.color.every(Number.isFinite)).toBe(true)
  expect(resolved.color[3]).toBeCloseTo(0.5, 2)
  expect(resolved.invalid).toBe(true)
  await page.locator('#normal-input').evaluate(element => {
    const input = element as HTMLInputElement
    input.style.setProperty('color', 'var(--surface)', 'important')
  })
  const regressed = await page.evaluate(() => window.paletteAudit.collect('regression', 'normal-input'))
  expect(regressed.find(pair => pair.role === 'normal-input')?.outcome).toBe('fail')
  await page.evaluate(() => document.documentElement.style.setProperty('--accent-text', 'initial'))
  await expect(page.evaluate(() => window.paletteAudit.collect())).rejects.toThrow(/Missing or unparseable colour/)
})

test('fresh account entry shows a subtle edge when reached by keyboard', async ({ page }) => {
  await page.goto('/sign-in')
  expect(await page.evaluate(() => localStorage.getItem('shoot-demo-user'))).toBeNull()
  const email = page.getByRole('textbox', { name: 'Email', exact: true })
  for (let index = 0; index < 12 && !(await email.evaluate(element => element === document.activeElement)); index++) await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  const focus = await email.evaluate(element => {
    const style = getComputedStyle(element)
    return { visible: element.matches(':focus-visible'), width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset), style: style.outlineStyle, color: style.outlineColor }
  })
  expect(focus.visible).toBe(true)
  expect(focus.width).toBe(1)
  expect(focus.offset).toBe(-1)
  expect(focus.style).not.toBe('none')
  expect(focus.color).not.toBe('rgba(0, 0, 0, 0)')
})

test('chart legends preserve the plotted patterns and explicit series choices', async ({ page }) => {
  await openFixture(page)
  const plotted = page.locator('#line-chart path[class*="_line_"]')
  const swatches = page.locator('#line-chart [class*="_legend_"] svg line')
  await expect(plotted).toHaveCount(3)
  await expect(swatches).toHaveCount(3)
  const patterns = await plotted.evaluateAll(elements => elements.map(element => element.getAttribute('stroke-dasharray')))
  expect(patterns[0]).toBeNull()
  expect(patterns[1]).toBe('4 5')
  expect(patterns[2]).not.toBeNull()
  expect(new Set(patterns).size).toBe(3)
  expect(await swatches.evaluateAll(elements => elements.map(element => element.getAttribute('stroke-dasharray')))).toEqual(patterns)
  const colours = await page.evaluate(() => ({
    actual: getComputedStyle(document.querySelectorAll('#line-chart path[class*="_line_"]')[1]).stroke,
    override: getComputedStyle(document.documentElement).getPropertyValue('--chart-other').trim(),
  }))
  const resolved = await page.evaluate(colours => ({ actual: window.paletteAudit.resolveColor(colours.actual), override: window.paletteAudit.resolveColor(colours.override) }), colours)
  expect(resolved.actual).toEqual(resolved.override)
  await page.locator('#line-chart [role="slider"]').focus()
  await page.keyboard.press('ArrowLeft')
  const tooltip = page.locator('#line-chart [class*="_tooltip_"]')
  await expect(tooltip).toHaveCSS('opacity', '1')
  expect(await tooltip.locator('svg line').evaluateAll(elements => elements.map(element => element.getAttribute('stroke-dasharray')))).toEqual(patterns)
})

test('forced colours preserve control focus after shadows disappear', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await openFixture(page)
  for (const [id, visual] of [['primary', ''], ['normal-input', ''], ['checkbox-off', '[class*="_visual_"]'], ['switch-off', '[class*="_track_"]'], ['select', '']] as const) {
    const control = page.locator(`#${id}`)
    await control.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(control).toBeFocused()
    const target = visual ? control.locator(visual) : control
    const style = await target.evaluate(element => {
      const computed = getComputedStyle(element)
      return { shadow: computed.boxShadow, outline: computed.outlineStyle, width: parseFloat(computed.outlineWidth), color: computed.outlineColor }
    })
    expect(style.shadow, id).toBe('none')
    expect(style.outline, id).not.toBe('none')
    expect(style.width, id).toBeGreaterThanOrEqual(2)
    expect(style.color, id).not.toBe('rgba(0, 0, 0, 0)')
  }
})

test('increased contrast strengthens rendered supporting text in both themes', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' })
  await openFixture(page)
  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
    const colours = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      const surface = document.querySelector('[data-surface="surface"]')!
      return {
        muted: getComputedStyle(surface.querySelector('[data-text-role="text-muted"]')!).color,
        secondary: getComputedStyle(surface.querySelector('[data-text-role="text-secondary"]')!).color,
        border: root.getPropertyValue('--border').trim(),
        control: root.getPropertyValue('--control-border').trim(),
      }
    })
    expect(colours.muted, theme).toBe(colours.secondary)
    expect(colours.border, theme).toBe(colours.control)
  }
})

test('real Arc controls reflow with 200 percent text at narrow widths', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await openFixture(page)
    const initial = await page.locator('#normal-input').evaluate(element => parseFloat(getComputedStyle(element).fontSize))
    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme
        document.documentElement.style.fontSize = '200%'
      }, theme)
      const enlarged = await page.locator('#normal-input').evaluate(element => parseFloat(getComputedStyle(element).fontSize))
      expect(enlarged).toBeCloseTo(initial * 2, 1)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: `${theme} at ${width}px` }).toBeLessThanOrEqual(width)
      await expect.poll(() => page.locator('#consumers').evaluate(element => {
        const broken: string[] = []
        for (const id of ['primary', 'secondary', 'ghost', 'danger']) {
          const label = element.querySelector(`#${id} [class*="_labelPhase_"]:not([aria-hidden="true"])`)!
          const text = label.firstChild!
          for (const word of label.textContent!.matchAll(/\S+/g)) {
            const range = document.createRange()
            range.setStart(text, word.index)
            range.setEnd(text, word.index + word[0].length)
            if (range.getClientRects().length > 1) broken.push(`${id}: ${word[0]}`)
          }
        }
        return broken
      }), { message: `Short words should fit at 200 percent text in ${theme} at ${width}px` }).toEqual([])
      for (const id of ['normal-input', 'invalid-input', 'select', 'switch-off']) {
        const control = page.locator(`#${id}`)
        const box = await control.boundingBox()
        expect(box).not.toBeNull()
        expect(box!.x, id).toBeGreaterThanOrEqual(0)
        expect(box!.x + box!.width, id).toBeLessThanOrEqual(width)
      }
      await page.locator('#select').click()
      await expect(page.getByRole('option', { name: 'Active', exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
    }
  }
})

test('button labels grow for new text and larger fonts without staying at the old width', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openFixture(page)
  const button = page.locator('#morph-action')
  const width = () => button.evaluate(element => element.getBoundingClientRect().width)
  const initial = await width()
  const initialHeight = await button.evaluate(element => element.getBoundingClientRect().height)
  const heights = button.evaluate(element => new Promise<number[]>(resolve => {
    const samples: number[] = []
    const start = performance.now()
    const sample = () => {
      samples.push(element.getBoundingClientRect().height)
      if (performance.now() - start < 900) requestAnimationFrame(sample)
      else resolve(samples)
    }
    requestAnimationFrame(sample)
  }))
  await button.click()
  await expect(button).toHaveText('Save project settings')
  await expect.poll(width).toBeGreaterThan(initial + 80)
  expect(Math.max(...await heights)).toBeLessThanOrEqual(initialHeight + 2)
  const expanded = await width()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await expect.poll(width).toBeGreaterThan(expanded * 1.5)
  expect(errors).toEqual([])
})
