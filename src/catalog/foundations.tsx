import type { GalleryEntry } from './types'
import styles from './foundations.module.css'

function Colours() {
  return <div className={styles.swatches}>{[
    ['Page', '--background'], ['Surface', '--surface'], ['Raised', '--surface-raised'], ['Quiet fill', '--surface-muted'],
    ['Text', '--foreground'], ['Secondary text', '--text-secondary'], ['Accent', '--accent-solid'], ['Success', '--success'],
  ].map(([name, token]) => <div className={styles.swatch} key={token}><span style={{ background: `var(${token})` }} /><span>{name}</span></div>)}</div>
}

function Typography() {
  return <div className={styles.type}>
    <p className={styles.title}>A clear place to start.</p>
    <p className={styles.heading}>Schibsted Grotesk</p>
    <p>One type family for the interface. Regular for reading, medium for controls and semibold for headings.</p>
    <p className={styles.meta}>Supporting text stays quiet and readable.</p>
    <p className={styles.figures}>12,480 <span>+8.4%</span></p>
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

export const foundationEntries: GalleryEntry[] = [
  { id: 'colours', title: 'Colours', group: 'Foundations', description: 'The current theme roles, rendered from Shoot’s maintained tokens.', Preview: Colours },
  { id: 'typography', title: 'Typography', group: 'Foundations', description: 'The type family, weights and scale used throughout the dashboard.', Preview: Typography },
  { id: 'dividers', title: 'Dividers', group: 'Foundations', description: 'Simple separators using the existing border and subtle border roles.', Preview: Dividers },
  { id: 'surfaces', title: 'Surfaces', group: 'Foundations', description: 'Page, panel and quiet fills from the current theme.', Preview: Surfaces },
  { id: 'gradients', title: 'Gradients', group: 'Foundations', description: 'The existing brand gradient, soft wash and gradient hairline.', Preview: Gradients, wide: true },
]
