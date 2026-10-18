import { useMemo, useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { OverviewSkeleton } from './skeletons'
import { Badge } from '@/components/arc/badge/badge'
import { money, number, relative, sum } from '../format'
import type { SectionProps } from '../types'
import { Checklist } from './Checklist'
import { LoadError } from './states'
import styles from './sections.module.css'

const ranges = [{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]

const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00`).toLocaleDateString('en-US', options)

export default function Section({ data, go, embedded = false, opening = false }: SectionProps & { embedded?: boolean; opening?: boolean }) {
  const Heading = embedded ? 'h2' : 'h1'
  const { projects, metrics, activity, loading } = data
  const [range, setRange] = useState('30')

  const figures = useMemo(() => {
    const days = metrics.days.slice(-Number(range))
    const before = metrics.days.slice(-Number(range) * 2, -Number(range))
    const visits = sum(days, (day) => day.visits)
    const earlier = sum(before, (day) => day.visits)
    return {
      days,
      visits,
      revenue: sum(days, (day) => day.revenue),
      change: earlier > 0 ? Math.round(((visits - earlier) / earlier) * 100) : null,
      line: days.map((day) => ({
        key: day.day,
        label: dayLabel(day.day, { weekday: 'short', day: 'numeric', month: 'short' }),
        axisLabel: dayLabel(day.day, Number(range) <= 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' }),
        values: { visits: day.visits },
      })),
    }
  }, [metrics, range])

  const active = projects.filter((project) => project.status === 'active')
  const top = [...projects].sort((a, b) => b.visits - a.visits).slice(0, 5)
  const most = top[0]?.visits || 1

  if (loading) return <OverviewSkeleton embedded={embedded} />

  return (
    <div className="arcdash-grid arcdash__reveal">
      <header data-skel="title" className={`ad-c-12 ${styles.intro}`}>
        <Heading>Overview</Heading>
        <SegmentedControl label="Range" value={range} onValueChange={setRange} options={ranges} />
      </header>

      {embedded ? null : <Checklist go={go} data={data} />}

      <section data-skel="stats" className={`ad-c-12 ${styles.stats}`} aria-label="Key figures">
        <div className={styles.stat}><small>Sample visits</small><span className="ad-figure">{data.errors.metrics ? 'Unavailable' : number(figures.visits)}</span>
          <small className={styles.delta}>{data.errors.metrics ? 'Try loading again' : figures.change === null ? 'No earlier period' : `${figures.change >= 0 ? '+' : ''}${figures.change}% on the period before`}</small></div>
        <div className={styles.stat}><small>Sample revenue</small><span className="ad-figure">{data.errors.metrics ? 'Unavailable' : money(figures.revenue)}</span><small>In the last {range} days</small></div>
        <div className={styles.stat}><small>Active projects</small><span className="ad-figure">{data.errors.projects ? 'Unavailable' : active.length}</span><small>{data.errors.projects ? 'Try loading again' : `Of ${projects.length} in total`}</small></div>
        <div className={styles.stat}><small>Sample team</small><span className="ad-figure">{data.errors.members ? 'Unavailable' : data.members.length}</span><small>Sample directory</small></div>
      </section>

      <section data-skel="chart" className={`ad-c-12 ${styles.card}`}>
        <div className={styles.head}><h2>Sample visits</h2></div>
        {data.errors.metrics ? <LoadError data={data} what="Sample metrics" error={data.errors.metrics} /> : <LineChart data={figures.line} series={[{ key: 'visits', label: 'Visits' }]} label="Visits per day" categoryLabel="Day" height={240} />}
      </section>

      <section data-skel="left" className={`${styles.half} ${styles.card}`}>
        <div className={styles.head}><h2>Top projects</h2><Button size="sm" variant="ghost" loading={embedded && opening} onClick={() => go('projects')}>{embedded ? 'Open dashboard' : 'All projects'}</Button></div>
        {data.errors.projects ? <LoadError data={data} what="Projects" error={data.errors.projects} /> : top.length === 0 ? (
          <EmptyState title="No projects yet" description="Create a project to see it here." action={<Button size="sm" variant="ghost" loading={embedded && opening} onClick={() => go('projects', 'new')}>{embedded ? 'Open dashboard' : 'Create a project'}</Button>} />
        ) : (
          <ul className={styles.rows}>
            {top.map((project) => (
              <li key={project.id}>
                <span className={styles.grow}><span>{project.name}</span><small>{project.owner}</small></span>
                <span className={styles.bar} aria-hidden="true"><span style={{ width: `${Math.round((project.visits / most) * 100)}%` }} /></span>
                <span className={styles.amount}>{number(project.visits)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section data-skel="right" className={`${styles.half} ${styles.card}`}>
        <div className={styles.head}><h2>Sample activity</h2></div>
        {data.errors.activity ? <LoadError data={data} what="Sample activity" error={data.errors.activity} /> : <ul className={styles.rows}>
          {activity.slice(0, 5).map((entry) => (
            <li key={entry.id}>
              <span className={styles.grow}><span>{entry.title}</span><small>{entry.description}</small></span>
              {entry.read ? null : <Badge tone="info" size="sm">New</Badge>}
              <small className={styles.amount}>{relative(entry.at)}</small>
            </li>
          ))}
        </ul>}
      </section>
    </div>
  )
}
