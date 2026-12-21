import { useState } from 'react'
import { useTheme } from '@/theme/theme'
import { Button } from '@/components/arc/button/button'
import type { GalleryEntry } from './types'
import styles from './foundations.module.css'

function Colours() {
  return <div className={styles.swatches}>{[
    ['Page', '--background'], ['Surface', '--surface'], ['Raised', '--surface-raised'], ['Quiet fill', '--surface-muted'],
    ['Text', '--foreground'], ['Secondary text', '--text-secondary'], ['Muted text', '--text-muted'], ['Field edge', '--control-border'],
    ['Focus edge', '--focus-color'], ['Accent', '--accent-solid'], ['Success', '--success'], ['Warning', '--warning'], ['Error', '--danger'],
  ].map(([name, token]) => <div className={styles.swatch} key={token}><span style={{ background: `var(${token})` }} /><span>{name}<code>{token}</code></span></div>)}</div>
}

function Typography() {
  const { style, pairing } = useTheme()
  const name = pairing === 'plex' ? 'IBM Plex Sans and IBM Plex Mono' : 'Geist Sans and Geist Mono'
  return <div className={styles.type}>
    <div><span className={styles.role}>Page title · 20 / 28 · 600</span><p className={styles.title}>A clear place to start.</p></div>
    <div><span className={styles.role}>Section title · 13 / 20 · 600</span><p className={styles.heading}>{style === 'studio' ? name : 'Schibsted Grotesk'}</p></div>
    <div><span className={styles.role}>Body · 13 / 20 · 400</span><p>One type family for the interface. Related content shares a clear rhythm.</p></div>
    <div><span className={styles.role}>Supporting text · 12 / 16 · 400</span><p className={styles.meta}>Supporting text stays quiet and readable.</p></div>
    <div><span className={styles.role}>Figure · 22 / 28 · 600 · Tabular numbers</span><p className={styles.figures}>12,480 <span>+8.4%</span></p></div>
  </div>
}

function Dividers() {
  return <div className={styles.dividers}>
    <div><p>Section divider</p><hr /></div>
    <div className={styles.divided}><span>Overview</span><hr aria-orientation="vertical" /><span>Projects</span><hr aria-orientation="vertical" /><span>Analytics</span></div>
    <div><p>Quiet divider</p><hr className={styles.subtle} /></div>
  </div>
}

function Surfaces() {
  return <div className={styles.surfaces}>{[
    ['Page', '--background'], ['Surface', '--surface'], ['Raised surface', '--surface-raised'], ['Quiet fill', '--surface-muted'],
  ].map(([label, token]) => <div key={token} style={{ background: `var(${token})` }}>{label}</div>)}</div>
}

function Gradients() {
  return <div className={styles.gradients}>
    <div className={styles.gradient}>Brand gradient</div>
    <div className={styles.wash}>Soft surface wash</div>
    <div className={styles.gradientLine}><span>Gradient hairline</span></div>
  </div>
}

function Spacing() {
  return <div className={styles.spacing}>{[
    ['--ad-1', '4px', 'Small detail'], ['--ad-2', '8px', 'Related text'], ['--ad-3', '12px', 'Compact controls'],
    ['--ad-4', '16px', 'Form fields'], ['--ad-5', '24px', 'Groups'], ['--ad-6', '32px', 'Sections'], ['--ad-7', '56px', 'Major separation'],
  ].map(([token, value, label]) => <div className={styles.spacingRow} key={token}><code>{token}</code><span className={styles.spacingBar} style={{ width: `var(${token})` }} aria-hidden="true" /><span>{value} · {label}</span></div>)}</div>
}

function Motion() {
  const [active, setActive] = useState(false)
  return <div className={styles.motion}>
    <div className={styles.motionState}><span className={styles.motionMark} data-active={active} aria-hidden="true" /><p role="status">{active ? 'Example selected' : 'Example at rest'}</p></div>
    <Button size="sm" variant="secondary" aria-pressed={active} onClick={() => setActive(value => !value)}>Toggle example</Button>
    <p className={styles.meta}>State changes immediately. The marker uses the shared fast timing and stays still with reduced motion.</p>
  </div>
}

export const foundationEntries: GalleryEntry[] = [
  { id: 'colours', title: 'Colours', group: 'Foundations', description: 'The current theme roles, rendered from Shoot’s maintained tokens.', Preview: Colours, wide: true },
  { id: 'typography', title: 'Typography', group: 'Foundations', description: 'The type family, weights and scale used throughout the dashboard.', Preview: Typography },
  { id: 'dividers', title: 'Dividers', group: 'Foundations', description: 'Simple separators using the existing border and subtle border roles.', Preview: Dividers, wide: true },
  { id: 'surfaces', title: 'Surfaces', group: 'Foundations', description: 'Page, panel and quiet fills from the current theme.', Preview: Surfaces },
  { id: 'gradients', title: 'Gradients', group: 'Foundations', description: 'The existing brand gradient, soft wash and gradient hairline.', Preview: Gradients, wide: true },
  { id: 'spacing', title: 'Spacing', group: 'Foundations', description: 'The loaded spacing scale, from small details to separate tasks.', Preview: Spacing },
  { id: 'motion', title: 'Motion', group: 'Foundations', description: 'Immediate state feedback with a short, interruptible transition.', Preview: Motion },
]
