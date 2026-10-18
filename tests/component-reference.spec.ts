import { expect, test } from '@playwright/test'

test('public agent references match the gallery and every Markdown page is served', async ({ page, request }) => {
  await page.goto('/components')
  await expect(page.getByRole('heading', { name: 'Components', exact: true, level: 1 })).toBeVisible()
  const ids = await page.locator('[data-component]').evaluateAll(elements => elements.map(element => element.getAttribute('data-component')))
  const response = await request.get('/reference/components.json')
  expect(response.ok()).toBe(true)
  const reference = await response.json()
  expect(reference.schemaVersion).toBe(1)
  expect(reference.components.map((entry: { id: string }) => entry.id).sort()).toEqual(ids.sort())
  for (const entry of reference.components) {
    const markdown = await request.get(entry.markdown)
    expect(markdown.ok(), entry.id).toBe(true)
    const body = await markdown.text()
    expect(body).toContain(`# ${entry.title}`)
    expect(body).toContain(entry.code.trim())
    expect(body).toContain(entry.source)
  }
  const llms = await request.get('/llms.txt')
  expect(llms.ok()).toBe(true)
  expect(await llms.text()).toContain('/reference/index.md')
  const index = await request.get('/reference/index.md')
  expect(index.ok()).toBe(true)
  expect(await index.text()).toContain('/reference/prompt-composer.md')
})

test('the motion foundation responds immediately and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/components#motion')
  const example = page.locator('[data-component="motion"]')
  await example.getByRole('button', { name: 'Toggle example', exact: true }).click()
  await expect(example.getByRole('status')).toHaveText('Example selected')
  const marker = example.locator('[data-active]')
  expect(await marker.evaluate(element => getComputedStyle(element).transform)).toBe('none')
  expect(await marker.evaluate(element => getComputedStyle(element).transitionDuration)).toBe('0s')
})

test('completed sample tool output is inspectable and keeps its full JSON', async ({ page }) => {
  await page.goto('/components#tool-activity')
  const example = page.locator('[data-component="tool-activity"]')
  await example.getByRole('button', { name: 'Complete sample', exact: true }).click()
  await example.getByRole('button', { name: /Inspect sample output/ }).click()
  await expect(example.getByRole('region', { name: 'sample-outline.json source code', exact: true })).toBeVisible()
  await expect(example.getByLabel('Selectable source code', { exact: true })).toContainText('"sample": true')
  await expect(example.getByLabel('Selectable source code', { exact: true })).toContainText('"notesRead": 2')
})
