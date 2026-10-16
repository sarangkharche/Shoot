import { useMemo, useState } from 'react'
import { BarChart } from '@/components/arc/bar-chart/bar-chart'
import { DonutChart } from '@/components/arc/donut-chart/donut-chart'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { money, number } from '../format'
import type { SectionProps } from '../types'
import styles from './sections.module.css'

const ranges = [{ value: '14', label: '14 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]
const label = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00`).toLocaleDateString('en-US', options)

export default function Section({ data }: SectionProps) {
  const { metrics, loading } = data
  const [range, setRange] = useState('30')

  const view = useMemo(() => {
    const days = metrics.days.slice(-Number(range))
    const first = days[0]?.day
    const last = days.at(-1)?.day
    return {
      days,
      period: first && last ? `${label(first, { month: 'short', day: 'numeric' })} to ${label(last, { month: 'short', day: 'numeric', year: 'numeric' })}` : '',
      visits: days.map((day) => ({ key: day.day, label: label(day.day, { weekday: 'short', day: 'numeric', month: 'short' }), axisLabel: label(day.day, { day: 'numeric', month: 'short' }), values: { visits: day.visits } })),
      revenue: days.map((day) => ({ key: day.day, label: label(day.day, { weekday: 'short', day: 'numeric', month: 'short' }), axisLabel: label(day.day, { day: 'numeric' }), value: day.revenue })),
    }
  }, [metrics, range])

  if (loading) return <div className="ad-grid"><div className="ad-c-12"><Skeleton label="Loading analytics" lines={8} /></div></div>

  return (
    <div className="ad-grid">
      <header className={`ad-c-12 ${styles.intro}`}>
        <h1>Analytics</h1>
        <SegmentedControl label="Range" value={range} onValueChange={setRange} options={ranges} />
      </header>

      {view.days.length === 0 ? (
        <div className="ad-c-12"><EmptyState title="No data yet" description="Figures appear here once there are visits to count." /></div>
      ) : (
        <>
          <section className={`ad-c-12 ${styles.card}`}>
            <div className={styles.head}><h2>Visits</h2></div>
            <LineChart data={view.visits} series={[{ key: 'visits', label: 'Visits' }]} label="Visits per day" categoryLabel="Day" height={240} formatValue={(value) => number(value)} />
          </section>
          <section className={`${styles.half} ${styles.card}`}>
            <div className={styles.head}><h2>Revenue per day</h2></div>
            <BarChart data={view.revenue} label="Revenue per day" period={view.period} averageLabel="Daily average" formatValue={(value) => money(value)} />
          </section>
          <section className={`${styles.half} ${styles.card}`}>
            <div className={styles.head}><h2>Where visits come from</h2></div>
            <DonutChart data={metrics.sources} label="Visits by source" unit="visits" totalLabel="Visits" />
          </section>
        </>
      )}
    </div>
  )
}
