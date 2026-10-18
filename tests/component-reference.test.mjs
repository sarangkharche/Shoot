import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateReferences, compileExamples, renderReference, readEntries } from '../scripts/component-reference.mjs'

const entry = { id: 'button', title: 'Buttons', group: 'Actions', description: 'Trigger a local action.' }
const reference = {
  source: 'src/components/arc/button/button.tsx', usage: 'Trigger an action.', alternative: 'Use a link for navigation.',
  keyboard: 'Enter or Space activates.', responsive: 'Use a suitable hit target.', states: ['Default', 'Loading'],
  props: [{ name: 'variant', type: "'primary' | 'secondary'", default: 'primary', description: 'The action hierarchy.' }],
  code: `import { Button } from '@/components/arc/button/button'\nexport function Example() { return <Button>Save project</Button> }`,
}

test('reference coverage rejects missing, extra and duplicate identifiers', () => {
  validateReferences([entry], { button: reference })
  assert.throws(() => validateReferences([entry], {}), /exactly one reference/)
  assert.throws(() => validateReferences([entry], { button: reference, other: reference }), /exactly one reference/)
  assert.throws(() => validateReferences([entry, entry], { button: reference }), /unique/)
})

test('reference validation rejects missing source files and incomplete guidance', () => {
  assert.throws(() => validateReferences([entry], { button: { ...reference, source: 'src/missing.tsx' } }), /source does not exist/)
  assert.throws(() => validateReferences([entry], { button: { ...reference, source: '../outside.tsx' } }), /inside src/)
  assert.throws(() => validateReferences([entry], { button: { ...reference, keyboard: '' } }), /needs keyboard/)
  assert.throws(() => validateReferences([entry], { button: { ...reference, states: [] } }), /named states/)
  assert.throws(() => validateReferences([entry], { button: { ...reference, props: [reference.props[0], reference.props[0]] } }), /duplicate key props/)
})

test('reference examples are checked against the real component API', () => {
  compileExamples({ button: reference })
  assert.throws(() => compileExamples({ button: { ...reference, code: `import { Button } from '@/components/arc/button/button'\nexport function Example() { return <Button doesNotExist>Save</Button> }` } }), /doesNotExist/)
})

test('Markdown keeps runnable code and escapes property table separators', () => {
  const markdown = renderReference(entry, reference)
  assert.ok(markdown.includes(reference.code))
  assert.ok(markdown.includes("'primary' \\| 'secondary'"))
  assert.ok(markdown.includes('src/components/arc/button/button.tsx'))
})

test('the reference inventory comes from every actual gallery registry', async () => {
  const entries = await readEntries()
  assert.equal(new Set(entries.map(item => item.id)).size, entries.length)
  for (const id of ['button', 'prompt-composer', 'tool-activity', 'spacing', 'motion']) assert.ok(entries.some(item => item.id === id), id)
})
