import type { ComponentReference } from './types'

const staticGuidance = {
  keyboard: 'These specimens have no hidden interactions. Text remains selectable and code can be copied.',
  responsive: 'The specimen wraps within its available width. Keep related text together and use the loaded spacing roles.',
  states: ['Light theme', 'Dark theme', 'All supported accents'],
  props: [],
}

export const foundationReferences: Record<string, ComponentReference> = {
  colours: {
    ...staticGuidance,
    source: 'src/theme/arc-scope.css',
    usage: 'Choose colours by meaning: page, surface, text, essential field edge, focus or status. The specimen reads the loaded tokens.',
    alternative: 'Use the existing status component when communicating an outcome. A colour swatch alone does not explain success or failure.',
    code: `export function Example() {
  return <section style={{ background: 'var(--surface)', color: 'var(--foreground)', padding: 'var(--ad-4)' }}>
    <h2>Project details</h2>
    <p style={{ color: 'var(--text-secondary)' }}>Supporting information uses a text role.</p>
  </section>
}`,
  },
  typography: {
    ...staticGuidance,
    source: 'src/theme/dashboard.css',
    usage: 'Use the compact interface roles inside the dashboard or gallery. Page titles, labels, body copy and metadata have different jobs.',
    alternative: 'Landing and account screens have their own larger scale. Do not expand the dashboard scale to imitate marketing text.',
    code: `export function Example() {
  return <div>
    <h2 style={{ fontSize: 'var(--ad-text)', lineHeight: 'var(--line-body)', fontWeight: 600 }}>Monthly usage</h2>
    <p style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--line-body)', fontVariantNumeric: 'tabular-nums' }}>12,480 requests</p>
    <p style={{ fontSize: 'var(--text-xs)', lineHeight: 'var(--line-meta)', color: 'var(--text-muted)' }}>Sample data for this month.</p>
  </div>
}`,
  },
  dividers: {
    ...staticGuidance,
    source: 'src/theme/arc-scope.css',
    usage: 'Separate unrelated regions with a quiet hairline. Keep related labels and controls grouped with space.',
    alternative: 'Use spacing before adding a divider to every row. Essential control boundaries use the control border role.',
    code: `export function Example() {
  return <div>
    <p>Project settings</p>
    <hr style={{ border: 0, borderTop: '1px solid var(--border)', marginBlock: 'var(--ad-5)' }} />
    <p>Notification settings</p>
  </div>
}`,
  },
  surfaces: {
    ...staticGuidance,
    source: 'src/theme/arc-scope.css',
    usage: 'Choose an existing page, surface or quiet fill for the content hierarchy. Shared overlay components own their own depth.',
    alternative: 'Use Dialog or Drawer for an interactive overlay. Do not fake focus handling or elevation by adding a shadow to a card.',
    code: `export function Example() {
  return <section style={{ background: 'var(--surface)', borderRadius: 'var(--radius-panel)', padding: 'var(--ad-5)' }}>
    <h2>Project summary</h2>
    <p>Keep the surface quiet so its content stays clear.</p>
  </section>
}`,
  },
  gradients: {
    ...staticGuidance,
    source: 'src/theme/arc-scope.css',
    usage: 'Use the maintained brand gradient or soft wash sparingly. Pair the filled gradient with its defined foreground.',
    alternative: 'Use neutral surfaces for ordinary working content. Gradients are not status signals or focus indicators.',
    code: `export function Example() {
  return <div style={{ background: 'var(--arc-gradient)', color: 'var(--arc-gradient-foreground)', padding: 'var(--ad-5)', borderRadius: 'var(--radius-panel)' }}>
    A clear place to start.
  </div>
}`,
  },
  spacing: {
    ...staticGuidance,
    source: 'src/theme/dashboard.css',
    usage: 'Keep related content close and separate distinct tasks with larger spacing roles. The compact scale is loaded by dashboard.css.',
    alternative: 'Do not use an identical gap for every relationship or add heading margins on top of an existing parent gap.',
    code: `export function Example() {
  return <section style={{ display: 'grid', gap: 'var(--ad-5)' }}>
    <div style={{ display: 'grid', gap: 'var(--ad-2)' }}>
      <h2>Project settings</h2><p>Keep supporting text close to its heading.</p>
    </div>
    <div style={{ display: 'grid', gap: 'var(--ad-4)' }}>
      <p>Separate fields within the same task.</p><p>Separate another task with a larger gap.</p>
    </div>
  </section>
}`,
  },
  motion: {
    source: 'src/components/arc/motion-tokens.ts',
    usage: 'Change the state immediately. Use shared motion only to explain that change and allow a new action to interrupt it.',
    alternative: 'Do not add decorative page entrances, delayed menu rows or a minimum wait to routine controls. Existing Arc components own their motion.',
    keyboard: 'Tab reaches Toggle example. Enter or Space changes its pressed state and the status text updates immediately.',
    responsive: 'The example stays in place at narrow widths. Reduced motion removes its movement and transition.',
    states: ['At rest', 'Selected', 'Reduced motion'],
    props: [],
    code: `import { useState } from 'react'
import { Button } from '@/components/arc/button/button'

export function Example() {
  const [selected, setSelected] = useState(false)
  return <div>
    <Button variant="secondary" aria-pressed={selected} onClick={() => setSelected(value => !value)}>Toggle example</Button>
    <p role="status">{selected ? 'Example selected' : 'Example at rest'}</p>
  </div>
}`,
  },
}
