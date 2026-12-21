import type { CSSProperties, ReactNode } from 'react'
import { SkeletonBlock, SkeletonRegion, SkeletonText } from '@/components/arc/skeleton/skeleton-shapes'
import { Tabs } from '@/components/arc/tabs/tabs'
import { useTheme } from '@/theme/theme'
import { useChecklist } from '../checklist'
import { profileHint } from './profile-hint'
import { SettingsTabs } from './settings-tabs'
import styles from './sections.module.css'

/*
 * One skeleton per section, drawn from the same layout classes as the content that replaces it.
 * Every box takes the measured size of the thing it stands for, so when data arrives the content
 * lands exactly where the skeleton was. `npm run check:skeletons` measures both and fails on a drift.
 * The rules are in docs/design-spec.md, "Skeletons". Update a skeleton whenever its section's layout changes.
 *
 * Measured sizes (px) the numbers below come from:
 *   page title row 40 · key figure 16 + 8 + 28 + 8 + 16 · line chart 266 · bar chart 307.4 · donut 208
 *   list row 56 plus divider · table header 45 · table row 52 · field 20 + 8 + 40 · button 32 or 40
 */

const PILL = 9999
const LINE_CHART = 266
// The readout is 85.4px, followed by a 20px gap, 176px plot and 26px date axis.
const BAR_CHART = 307.4
const DONUT = 208
const TABLE_HEAD = 45
const TABLE_ROW = 52
// Below 720px the sort strip is a 32px control, 8px padding and a 1px divider.
const TABLE_HEAD_CARD = 41

/** The title row: a heading on the left and, when the section has one, a control or button on the right. */
function Title({ width, height = 28, bar, end }: { width: number; height?: number; bar?: number; end?: ReactNode }) {
  return (
    <header data-skel="title" className={`ad-c-12 ${styles.intro}`}>
      <SkeletonText className={height === 28 ? styles.skelTextTitle : undefined} lineHeight={height} width={`${width / 16}rem`} bar={bar ?? 20} />
      {end}
    </header>
  )
}

/** A card heading: the h2 line, 32px tall, with 12px under it. */
function Head({ width, action = false }: { width: number; action?: boolean }) {
  return <div className={styles.head}><SkeletonText className={styles.skelTextBody} lineHeight={20} width={width} />{action ? <SkeletonBlock className={styles.skelSmallControl} width={88} height={32} radius={PILL} /> : null}</div>
}

/** A bordered table with a header row and `rows` body rows. `columns` are widths as a percentage of the table. */
function TableSkeleton({ rows, columns, cardRow, wideCardRow = cardRow }: { rows: number; columns: number[]; cardRow: number; wideCardRow?: number }) {
  const template = columns.map((width) => `${width}fr`).join(' ')
  const vars = { '--skel-head': `${TABLE_HEAD}px`, '--skel-row': `${TABLE_ROW}px`, '--skel-head-card': `${TABLE_HEAD_CARD}px`, '--skel-row-card': `${cardRow}px`, '--skel-row-card-wide': `${wideCardRow}px` } as CSSProperties
  return (
    <div data-skel="table" className={styles.skelTable} style={vars}>
      <div className={`${styles.skelRow} ${styles.skelHead}`} style={{ gridTemplateColumns: template }}>
        {columns.map((_, column) => <SkeletonText key={column} lineHeight={20} width="45%" index={column} />)}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className={`${styles.skelRow} ${styles.skelBody}`} style={{ gridTemplateColumns: template }}>
          {columns.map((_, column) => <SkeletonText key={column} lineHeight={20} width={`${70 - ((row + column) % 3) * 12}%`} index={row + column} />)}
        </div>
      ))}
    </div>
  )
}

function ListRows({ count }: { count: number }) {
  return (
    <ul className={styles.rows}>
      {Array.from({ length: count }, (_, row) => (
        <li key={row}>
          <span className={styles.grow}>
            <SkeletonText className={styles.skelTextBody} lineHeight={20} width={`${62 - (row % 3) * 10}%`} index={row} />
            <SkeletonText className={styles.skelTextMeta} lineHeight={16} width={`${40 - (row % 2) * 8}%`} index={row + 1} />
          </span>
          <SkeletonText className={styles.skelTextBody} lineHeight={20} width={48} index={row} />
        </li>
      ))}
    </ul>
  )
}

export function OverviewSkeleton({ embedded = false }: { embedded?: boolean } = {}) {
  const { visible, steps } = useChecklist()
  return (
    <SkeletonRegion label="Loading overview" className="arcdash-grid">
      <Title width={91} end={<SkeletonBlock className={styles.skelRange} width="calc(8.375rem + 84px)" height={40} radius={PILL} />} />
      {visible && !embedded ? (
        <section data-skel="checklist" className={`ad-c-12 ${styles.checklist}`}>
          <div className={styles.checklistHead}><SkeletonText className={styles.skelTextBody} lineHeight={20} width={90} /><SkeletonBlock className={styles.skelSmallControl} width={72} height={32} radius={PILL} /></div>
          <ul className={styles.skelTasks}>
            {steps.map((step, row) => (
              <li key={step.id} className={styles.skelTaskRow}>
                <span className={styles.skelTaskLabel}><SkeletonBlock width={16} height={16} radius={PILL} index={row} /><SkeletonText lineHeight={20} width={`${76 - row * 6}%`} index={row} /></span>
                <span className={styles.skelTaskEnd}><SkeletonBlock width={step.done ? 44 : 84} height={22} radius={PILL} index={row} />{step.done ? null : <SkeletonBlock className={styles.skelSmallControl} width={64} height={32} radius={PILL} index={row} />}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section data-skel="stats" className={`ad-c-12 ${styles.stats}`} style={{ containerType: 'inline-size', containerName: 'skeleton-stats' }}>
        {[60, 90, 110, 50].map((width, index) => (
          <div key={index} className={styles.stat}>
            <SkeletonText className={styles.skelTextMeta} lineHeight={16} width={width} index={index} />
            <SkeletonText className={styles.skelTextFigure} lineHeight={28} width={110} bar={20} index={index} />
            <SkeletonText className={index === 0 ? `${styles.skelTextMeta} ${styles.skelDelta}` : styles.skelTextMeta} lineHeight={16} width={140} index={index} />
          </div>
        ))}
      </section>
      <section data-skel="chart" className={`ad-c-12 ${styles.card}`}>
        <Head width={50} />
        <SkeletonBlock height={LINE_CHART} />
      </section>
      <section data-skel="left" className={`${styles.half} ${styles.card}`}>
        <Head width={77} action />
        <ListRows count={5} />
      </section>
      <section data-skel="right" className={`${styles.half} ${styles.card}`}>
        <Head width={110} />
        <ListRows count={5} />
      </section>
    </SkeletonRegion>
  )
}

export function ProjectsSkeleton() {
  return (
    <SkeletonRegion label="Loading projects" className="arcdash-grid">
      <Title width={78} end={<SkeletonBlock width={124} height={32} radius={PILL} />} />
      <div className={`ad-c-12 ${styles.panel}`}>
        <div data-skel="filters" className={styles.filters}>
          <div style={{ flex: '1 1 200px', maxWidth: 260 }}>
            <SkeletonText lineHeight={20} width={100} />
            <SkeletonBlock height={40} style={{ marginTop: 8 }} />
          </div>
          <div style={{ flex: '0 0 auto', width: 265 }}>
            <SkeletonBlock height={40} radius={PILL} />
          </div>
        </div>
        <TableSkeleton rows={10} columns={[22, 13, 12, 11, 12, 15, 15]} cardRow={101} wideCardRow={77} />
      </div>
    </SkeletonRegion>
  )
}

export function AnalyticsSkeleton() {
  return (
    <SkeletonRegion label="Loading analytics" className="arcdash-grid">
      <Title width={160.47} end={<SkeletonBlock width={225.86} height={40} radius={PILL} />} />
      <section data-skel="chart" className={`ad-c-12 ${styles.card}`}>
        <Head width={50} />
        <SkeletonBlock height={LINE_CHART} />
      </section>
      <section data-skel="left" className={`${styles.half} ${styles.card}`}>
        <Head width={120} />
        <SkeletonBlock height={BAR_CHART} />
      </section>
      <section data-skel="right" className={`${styles.half} ${styles.card}`}>
        <Head width={150} />
        <div className={styles.skelDonut}>
          <SkeletonBlock width={DONUT} height={DONUT} radius={PILL} />
          <div className={styles.skelLegend}>{[0, 1, 2, 3, 4].map((row) => <SkeletonText key={row} lineHeight={20} width={`${60 - row * 6}%`} index={row} />)}</div>
        </div>
      </section>
    </SkeletonRegion>
  )
}

export function TeamSkeleton() {
  return (
    <SkeletonRegion label="Loading team" className="arcdash-grid">
      <Title width={122.64} end={<SkeletonBlock width={177.33} height={32} radius={PILL} />} />
      <div className={`ad-c-12 ${styles.panel}`}>
        <TableSkeleton rows={5} columns={[47, 24, 29]} cardRow={83} />
      </div>
    </SkeletonRegion>
  )
}

export function SettingsSkeleton() {
  const { style } = useTheme()
  return (
    <SkeletonRegion label="Loading settings" className="arcdash-grid">
      <Title width={91} />
      <div className="ad-c-12" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        <div data-skel="tabs" className={`${styles.tabsScroll} ${styles.skelSettingsTabs}`}>
          <Tabs defaultValue="profile" className={styles.skelTabsMeasure} aria-hidden="true" inert><SettingsTabs /></Tabs>
          <SkeletonBlock height={40} radius={PILL} style={{ position: 'absolute', inset: 0, height: '100%' }} />
        </div>
        <div data-skel="form" className={`${styles.panel} ${styles.form} ${styles.formNarrow}`}>
          {[0, 1, 2].map((field) => (
            <div key={field}>
              <SkeletonText lineHeight={20} width={80} index={field} />
              <SkeletonBlock height={40} style={{ marginTop: 8 }} index={field} />
              {field === 2 ? style === 'studio' ? <div aria-hidden="true" className={styles.measuredHint}>
                {/* Match the Input helper's word boxes with the selected font, even between breakpoints. */}
                <div>{profileHint.split(/(?<= )/).map((word, index) => <span key={index}>{word}</span>)}</div>
                <SkeletonBlock height={10} style={{ position: 'absolute', inset: 0, height: '100%' }} />
              </div> : <div className={styles.skelHint}>
                <SkeletonText lineHeight={16} width="100%" />
                <SkeletonText className={styles.skelHintExtra} lineHeight={16} width="65%" />
              </div> : null}
            </div>
          ))}
          <div className={styles.actions}><SkeletonBlock width={106} height={40} radius={PILL} /></div>
        </div>
      </div>
    </SkeletonRegion>
  )
}
