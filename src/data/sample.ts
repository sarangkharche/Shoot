import type { Activity, DayPoint, Member, Metrics, Project, Source } from './types'

/** A small seeded generator, so the sample charts look the same on every load. */
function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const dayKey = (date: Date) => date.toISOString().slice(0, 10)

export function sampleMetrics(days: number): Metrics {
  const random = seeded(7)
  const end = new Date()
  end.setUTCHours(0, 0, 0, 0)
  const points: DayPoint[] = []
  for (let offset = 89; offset >= 0; offset -= 1) {
    const date = new Date(end)
    date.setUTCDate(end.getUTCDate() - offset)
    const weekday = date.getUTCDay()
    const weekend = weekday === 0 || weekday === 6 ? 0.72 : 1
    const growth = 1 + (89 - offset) / 160
    const visits = Math.round((820 + Math.sin(offset / 6) * 140 + random() * 160) * weekend * growth)
    points.push({ day: dayKey(date), visits, revenue: Math.round(visits * (0.034 + random() * 0.012) * 38) })
  }
  const sources: Source[] = [
    { key: 'search', label: 'Search', value: 4120 },
    { key: 'direct', label: 'Direct', value: 2860 },
    { key: 'social', label: 'Social', value: 1730 },
    { key: 'referral', label: 'Referral', value: 940 },
    { key: 'email', label: 'Email', value: 610 },
  ]
  return { days: points.slice(-days), sources }
}

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

export const sampleProjects: Project[] = [
  { id: 'p1', name: 'Northwind storefront', owner: 'Maya Chen', status: 'active', revenue: 48200, visits: 18420, createdAt: ago(212) },
  { id: 'p2', name: 'Atlas mobile app', owner: 'Jonas Weber', status: 'active', revenue: 31750, visits: 12980, createdAt: ago(170) },
  { id: 'p3', name: 'Lumen docs site', owner: 'Priya Nair', status: 'active', revenue: 0, visits: 9340, createdAt: ago(144) },
  { id: 'p4', name: 'Harbor billing portal', owner: 'Sam Okafor', status: 'paused', revenue: 12600, visits: 3110, createdAt: ago(121) },
  { id: 'p5', name: 'Orbit newsletter', owner: 'Maya Chen', status: 'active', revenue: 8900, visits: 6420, createdAt: ago(96) },
  { id: 'p6', name: 'Fable marketplace', owner: 'Lena Ortiz', status: 'active', revenue: 22340, visits: 10120, createdAt: ago(63) },
  { id: 'p7', name: 'Quarry analytics', owner: 'Jonas Weber', status: 'archived', revenue: 5400, visits: 980, createdAt: ago(310) },
  { id: 'p8', name: 'Pine community forum', owner: 'Priya Nair', status: 'paused', revenue: 0, visits: 2210, createdAt: ago(41) },
  { id: 'p9', name: 'Sable checkout', owner: 'Sam Okafor', status: 'active', revenue: 17820, visits: 7480, createdAt: ago(28) },
  { id: 'p10', name: 'Tidal status page', owner: 'Lena Ortiz', status: 'active', revenue: 0, visits: 4390, createdAt: ago(12) },
]

export const sampleMembers: Member[] = [
  { id: 'm1', name: 'Maya Chen', email: 'maya@example.com', role: 'owner', lastActive: ago(0) },
  { id: 'm2', name: 'Jonas Weber', email: 'jonas@example.com', role: 'admin', lastActive: ago(0.2) },
  { id: 'm3', name: 'Priya Nair', email: 'priya@example.com', role: 'admin', lastActive: ago(1) },
  { id: 'm4', name: 'Sam Okafor', email: 'sam@example.com', role: 'member', lastActive: ago(3) },
  { id: 'm5', name: 'Lena Ortiz', email: 'lena@example.com', role: 'member', lastActive: ago(6) },
]

export const sampleActivity: Activity[] = [
  { id: 'a1', title: 'Sable checkout went live', description: 'Maya Chen published version 1.4.', at: ago(0.05), read: false, tone: 'success' },
  { id: 'a2', title: 'Harbor billing portal is paused', description: 'Sam Okafor paused it while the invoice export is fixed.', at: ago(0.4), read: false, tone: 'warning' },
  { id: 'a3', title: 'Priya Nair joined the team', description: 'She accepted the invitation as an admin.', at: ago(1.2), read: false, tone: 'info' },
  { id: 'a4', title: 'Weekly report is ready', description: 'Visits are up 8 percent on last week.', at: ago(2.5), read: true, tone: 'info' },
  { id: 'a5', title: 'Fable marketplace passed 10,000 visits', description: 'Its best month so far.', at: ago(5), read: true, tone: 'success' },
]
