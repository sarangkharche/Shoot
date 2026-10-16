import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertColor, composite, contrastRatio, luminance, passesContrast } from '../scripts/lib/contrast.mjs'

const black = [0, 0, 0, 1]
const white = [1, 1, 1, 1]

test('known sRGB pairs use the WCAG transfer function', () => {
  assert.equal(contrastRatio(black, white), 21)
  assert.equal(contrastRatio(white, black), 21)
  assert.equal(contrastRatio(white, white), 1)
  assert.ok(Math.abs(contrastRatio([119 / 255, 119 / 255, 119 / 255, 1], white) - 4.478089453577214) < 1e-12)
  assert.ok(Math.abs(luminance([0.04045, 0.04045, 0.04045, 1]) - 0.0031308049535603713) < 1e-15)
})

test('transparent paint is composited in order against its actual surface', () => {
  assert.deepEqual(composite([0, 0, 0, 0.5], white), [0.5, 0.5, 0.5, 1])
  assert.deepEqual(composite([1, 0, 0, 0.5], [0, 0, 1, 0.5]), [2 / 3, 0, 1 / 3, 0.75])
  assert.deepEqual(composite([0, 0, 0, 0], [0, 0, 0, 0]), [0, 0, 0, 0])
  const surface = composite([0, 0, 1, 0.25], white)
  const foreground = composite([0, 0, 0, 0.5], surface)
  assert.notEqual(contrastRatio(foreground, surface), contrastRatio(composite([0, 0, 0, 0.5], white), white))
})

test('missing, malformed and transparent unresolved values fail loudly', () => {
  for (const color of [undefined, null, '#fff', [], [0, 0, 1], [0, NaN, 0, 1], [0, 0, 0, Infinity], [-0.1, 0, 0, 1], [0, 0, 0, 1.1]]) {
    assert.throws(() => assertColor(color), TypeError)
    assert.throws(() => contrastRatio(color, white), TypeError)
  }
  assert.throws(() => contrastRatio([0, 0, 0, 0.5], white), /actual background/)
  assert.throws(() => passesContrast(NaN, 4.5), TypeError)
  assert.throws(() => passesContrast(5, NaN), TypeError)
})

test('display rounding never promotes a failing ratio', () => {
  const ratio = 4.499999999
  assert.equal(ratio.toFixed(2), '4.50')
  assert.equal(passesContrast(ratio, 4.5), false)
  assert.equal(passesContrast(4.5, 4.5), true)
  assert.equal(passesContrast(2.999999999, 3), false)
})
