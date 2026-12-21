import { AnnouncementPill } from '@/components/arc/announcement-pill/announcement-pill'
import { useState } from 'react'
import { Check, Info, TriangleAlert } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Badge, type BadgeTone } from '@/components/arc/badge/badge'
import { BarChart } from '@/components/arc/bar-chart/bar-chart'
import { Button } from '@/components/arc/button/button'
import { CodeBlock } from '@/components/arc/code-block/code-block'
import { DonutChart } from '@/components/arc/donut-chart/donut-chart'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import { Progress } from '@/components/arc/progress/progress'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { SkeletonBlock, SkeletonRegion, SkeletonText } from '@/components/arc/skeleton/skeleton-shapes'
import { SortableDataTable, type DataColumn } from '@/components/arc/sortable-data-table/sortable-data-table'
import { TaskRows } from '@/components/arc/task-rows/task-rows'
import { sitePath } from '@/lib/router'
import type { GalleryEntry } from './types'
import styles from './preview.module.css'

function AnnouncementPillPreview() {
  return <div className={styles.stack}>
    <AnnouncementPill href={sitePath('/components#badge')} badge="New" description="Our starter kit">Meet Shoot</AnnouncementPill>
    <AnnouncementPill href={sitePath('/components#button')}>Explore buttons</AnnouncementPill>
  </div>
}

function AlertPreview() {
  return <div className={styles.stack}>
    <Alert tone="info" title="Information">A helpful detail about the current view.</Alert>
    <Alert tone="success" title="Success">An example of a confirmed result.</Alert>
    <Alert tone="warning" title="Warning">Something that needs a closer look.</Alert>
    <Alert tone="danger" title="Error">Explain the problem and the next step.</Alert>
  </div>
}

function AvatarPreview() {
  return <div className={styles.row}>
    <div className={styles.stack}><Avatar name="Alex Morgan" size="sm" /><span className={styles.label}>Small</span></div>
    <div className={styles.stack}><Avatar name="Sam Rivera" size="md" status="offline" /><span className={styles.label}>Medium</span></div>
    <div className={styles.stack}><Avatar name="Jamie Chen" size="lg" status="online" /><span className={styles.label}>Large</span></div>
    <div className={styles.stack}><Avatar name="Taylor Quinn" size="xl" /><span className={styles.label}>Extra large</span></div>
  </div>
}

function BadgePreview() {
  return <div className={styles.stack}>
    <div className={styles.row}>
      <Badge tone="neutral">Draft</Badge>
      <Badge tone="info" icon={<Info size={14} strokeWidth={1.5} />}>New</Badge>
      <Badge tone="success" icon={<Check size={14} strokeWidth={1.5} />}>Ready</Badge>
      <Badge tone="warning" icon={<TriangleAlert size={14} strokeWidth={1.5} />}>Review</Badge>
      <Badge tone="danger">Failed</Badge>
    </div>
    <div className={styles.row}><Badge size="sm">Small badge</Badge><Badge size="md">Medium badge</Badge></div>
  </div>
}

const dailyVisits = [
  { key: 'mon', label: 'Monday, 5 October', axisLabel: 'Mon', value: 210 },
  { key: 'tue', label: 'Tuesday, 6 October', axisLabel: 'Tue', value: 282 },
  { key: 'wed', label: 'Wednesday, 7 October', axisLabel: 'Wed', value: 246 },
  { key: 'thu', label: 'Thursday, 8 October', axisLabel: 'Thu', value: 320 },
  { key: 'fri', label: 'Friday, 9 October', axisLabel: 'Fri', value: 294 },
  { key: 'sat', label: 'Saturday, 10 October', axisLabel: 'Sat', value: 378 },
  { key: 'sun', label: 'Sunday, 11 October', axisLabel: 'Sun', value: 352 },
]

function BarChartPreview() {
  return <div className={styles.stack}>
    <p className={styles.label}>Sample daily visits</p>
    <BarChart data={dailyVisits} label="Sample visits per day" period="5 to 11 October" unit="visits" valueLabel="Visits" categoryLabel="Day" />
    <p className={styles.muted}>Explore the bars with a pointer or the arrow keys.</p>
  </div>
}

const deviceVisits = [
  { key: 'oct-5', label: '5 October', axisLabel: 'Oct 5', values: { desktop: 160, mobile: 105 } },
  { key: 'oct-6', label: '6 October', axisLabel: 'Oct 6', values: { desktop: 190, mobile: 134 } },
  { key: 'oct-7', label: '7 October', axisLabel: 'Oct 7', values: { desktop: 174, mobile: 128 } },
  { key: 'oct-8', label: '8 October', axisLabel: 'Oct 8', values: { desktop: 228, mobile: 156 } },
  { key: 'oct-9', label: '9 October', axisLabel: 'Oct 9', values: { desktop: 211, mobile: 173 } },
  { key: 'oct-10', label: '10 October', axisLabel: 'Oct 10', values: { desktop: 256, mobile: 188 } },
  { key: 'oct-11', label: '11 October', axisLabel: 'Oct 11', values: { desktop: 240, mobile: 204 } },
  { key: 'oct-12', label: '12 October', axisLabel: 'Oct 12', values: { desktop: 278, mobile: 220 } },
]

function LineChartPreview() {
  return <div className={styles.stack}>
    <p className={styles.label}>Sample visits by device</p>
    <LineChart
      data={deviceVisits}
      series={[{ key: 'desktop', label: 'Desktop' }, { key: 'mobile', label: 'Mobile', area: false }]}
      label="Sample desktop and mobile visits"
      unit="visits"
      categoryLabel="Day"
      height={220}
      className={styles.chart}
    />
    <p className={styles.muted}>Toggle a series or focus the plot to explore each day.</p>
  </div>
}

const visitSources = [
  { key: 'direct', label: 'Direct', value: 420 },
  { key: 'search', label: 'Search', value: 310 },
  { key: 'social', label: 'Social', value: 180 },
  { key: 'referral', label: 'Referral', value: 90 },
  { key: 'email', label: 'Email', value: 35 },
  { key: 'community', label: 'Community', value: 25 },
]

function DonutChartPreview() {
  return <div className={styles.stack}>
    <p className={styles.label}>Sample traffic sources</p>
    <DonutChart data={visitSources} label="Sample visits by source" unit="visits" totalLabel="Visits" className={styles.chart} />
    <p className={styles.muted}>Focus a source to preview its share. Press it to show or hide the segment.</p>
  </div>
}

function ProgressPreview() {
  const [value, setValue] = useState(40)
  return <div className={`${styles.stack} ${styles.narrow}`}>
    <Progress value={value} label="Example value" showValue />
    <div className={styles.row}>
      <Button size="sm" variant="secondary" aria-pressed={value === 40} onClick={() => setValue(40)}>Set 40%</Button>
      <Button size="sm" variant="secondary" aria-pressed={value === 75} onClick={() => setValue(75)}>Set 75%</Button>
    </div>
    <Progress value={100} label="Complete example" showValue />
  </div>
}

function SkeletonPreview() {
  return <div className={styles.columns}>
    <div className={styles.stack}>
      <span className={styles.label}>Plain placeholder</span>
      <Skeleton avatar lines={3} label="Example plain loading placeholder" />
    </div>
    <div className={styles.stack}>
      <span className={styles.label}>Shaped profile row</span>
      <SkeletonRegion label="Example profile row loading placeholder" className={styles.row}>
        <SkeletonBlock width={36} height={36} radius="var(--radius-pill)" />
        <div style={{ flex: '1 1 0', minWidth: 0 }}>
          <SkeletonText lineHeight={20} width="72%" index={1} />
          <SkeletonText lineHeight={16} width="48%" index={2} />
        </div>
      </SkeletonRegion>
    </div>
  </div>
}

type ProjectRow = { id: string; name: string; owner: string; status: 'Active' | 'Paused' | 'Archived'; visits: number }

const projectRows: ProjectRow[] = [
  { id: 'atlas', name: 'Atlas', owner: 'Alex Morgan', status: 'Active', visits: 1240 },
  { id: 'orbit', name: 'Orbit', owner: 'Sam Rivera', status: 'Paused', visits: 860 },
  { id: 'folio', name: 'Folio', owner: 'Jamie Chen', status: 'Active', visits: 2180 },
  { id: 'notes', name: 'Notes', owner: 'Taylor Quinn', status: 'Archived', visits: 420 },
]

const projectTones: Record<ProjectRow['status'], BadgeTone> = { Active: 'success', Paused: 'warning', Archived: 'neutral' }
const projectColumns: DataColumn<ProjectRow>[] = [
  { key: 'name', label: 'Project' },
  { key: 'owner', label: 'Owner' },
  { key: 'status', label: 'Status', render: (_value, row) => <Badge size="sm" tone={projectTones[row.status]}>{row.status}</Badge> },
  { key: 'visits', label: 'Visits', numeric: true, render: value => Number(value).toLocaleString('en-US') },
]

function SortableDataTablePreview() {
  return <SortableDataTable
    rows={projectRows}
    columns={projectColumns}
    rowKey="id"
    caption="Sample projects"
    defaultSort={{ key: 'visits', direction: 'desc' }}
    selectable
    itemName={{ one: 'project', other: 'projects' }}
  />
}

function TaskRowsPreview() {
  return <div className={styles.stack}>
    <p className={styles.muted}>These rows show fixed sample states.</p>
    <TaskRows label="Example task states" rows={[
      { id: 'review', label: 'Review content', status: 'pending', details: 'A pending task can show its next step here.' },
      { id: 'prepare', label: 'Prepare preview', status: 'running', meta: 'Example status', details: 'A running task can explain what is being prepared.' },
      { id: 'format', label: 'Check formatting', status: 'completed', details: 'A completed task can summarise the confirmed result.' },
      { id: 'export', label: 'Export sample', status: 'failed', details: 'A failed task can explain what happened and how to recover.' },
    ]} />
  </div>
}

function EmptyStatePreview() {
  return <EmptyState label="Example empty collection" title="No saved views yet" description="This example shows where saved views would appear." />
}

function CodeBlockPreview() {
  return <CodeBlock filename="example.tsx" language="tsx" maxLines={4} code={`import { Progress } from '@/components/arc/progress/progress'

export function Example() {
  return (
    <Progress value={40} label="Example progress" showValue />
  )
}`} />
}

export const displayEntries: GalleryEntry[] = [
  { id: 'alert', title: 'Alert', group: 'Feedback', description: 'Four message tones with a title and supporting detail.', Preview: AlertPreview },
  { id: 'avatar', title: 'Avatar', group: 'Data display', description: 'Initials in four sizes with optional presence indicators.', Preview: AvatarPreview },
  { id: 'announcement-pill', title: 'Announcement pill', group: 'Data display', description: 'A compact announcement link with an optional badge and supporting text.', Preview: AnnouncementPillPreview },
  { id: 'badge', title: 'Badge', group: 'Data display', description: 'Compact status labels with tone, size and icon variants.', Preview: BadgePreview },
  { id: 'bar-chart', title: 'Bar chart', group: 'Data display', description: 'Daily sample values with an average and keyboard exploration.', Preview: BarChartPreview, wide: true },
  { id: 'line-chart', title: 'Line chart', group: 'Data display', description: 'Sample trends with series toggles and a shared tooltip.', Preview: LineChartPreview, wide: true },
  { id: 'donut-chart', title: 'Donut chart', group: 'Data display', description: 'Sample category shares with a synced interactive legend.', Preview: DonutChartPreview, wide: true },
  { id: 'progress', title: 'Progress', group: 'Feedback', description: 'A controlled value beside a completed example.', Preview: ProgressPreview },
  { id: 'skeleton', title: 'Skeleton', group: 'Feedback', description: 'Plain placeholders and explicit shapes for a profile row.', Preview: SkeletonPreview },
  { id: 'sortable-data-table', title: 'Sortable data table', group: 'Data display', description: 'Sample rows with sorting, selection and responsive columns.', Preview: SortableDataTablePreview, wide: true },
  { id: 'task-rows', title: 'Task rows', group: 'Feedback', description: 'Four sample task states with expandable supporting details.', Preview: TaskRowsPreview, wide: true },
  { id: 'empty-state', title: 'Empty state', group: 'Feedback', description: 'A sample empty collection with a clear explanation.', Preview: EmptyStatePreview },
  { id: 'code-block', title: 'Code block', group: 'Data display', description: 'Highlighted source with copy and expansion controls.', Preview: CodeBlockPreview },
]
