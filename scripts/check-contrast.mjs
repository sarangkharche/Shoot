// Fails when a text colour in the palette is too faint on the surfaces it sits on (WCAG AA, 4.5:1 for text).
// Reads the palette block at the end of src/theme/arc-scope.css, for light and for dark.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/theme/arc-scope.css', import.meta.url), 'utf8')
const palette = css.slice(css.lastIndexOf('/* The Shoot palette'))
const blocks = { light: palette.match(/html\.arcdash-on \{([^}]*)\}/)?.[1], dark: palette.match(/html\.arcdash-on\[data-theme="dark"\] \{([^}]*)\}/)?.[1] }

const tokens = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((match) => [match[1], match[2]]))
const channel = (value) => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const luminance = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255) }
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

const text = ['foreground', 'text-secondary', 'text-muted']
const ground = ['background', 'surface', 'surface-muted']
const failures = []
for (const [theme, block] of Object.entries(blocks)) {
  if (!block) { failures.push(`${theme}: palette block not found`); continue }
  const t = tokens(block)
  for (const fg of text) for (const bg of ground) {
    const value = ratio(t[fg], t[bg])
    if (value < 4.5) failures.push(`${theme}: ${fg} ${t[fg]} on ${bg} ${t[bg]} is ${value.toFixed(2)}:1, under 4.5:1`)
  }
}
if (failures.length) { console.error(`Contrast check failed:\n\n${failures.map((line) => `  - ${line}`).join('\n')}\n`); process.exit(1) }
console.log('Contrast check passed: text, secondary and muted all clear 4.5:1 on the ground, panel and fill, in light and dark.')
