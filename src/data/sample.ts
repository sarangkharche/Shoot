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

/**
 * Ninety days that read like a real product: a weekly rhythm, steady growth, a launch spike with a long tail,
 * one outage, and revenue that follows visits through a conversion rate that drifts.
 */
function ninetyDays(): DayPoint[] {
  const random = seeded(11)
  const end = new Date()
  end.setUTCHours(0, 0, 0, 0)
  const days: DayPoint[] = []
  for (let age = 89; age >= 0; age -= 1) {
    const date = new Date(end)
    date.setUTCDate(end.getUTCDate() - age)
    const weekday = date.getUTCDay()
    const rhythm = weekday === 0 ? 0.62 : weekday === 6 ? 0.7 : weekday === 1 ? 0.96 : weekday === 5 ? 0.9 : 1.04
    const growth = 1 + (89 - age) * 0.0042
    // A launch 24 days ago: a sharp rise, then a slow decay back to the trend.
    const sinceLaunch = 24 - age
    const launch = sinceLaunch >= 0 ? 0.7 * Math.exp(-sinceLaunch / 4.5) : 0
    // One bad day, 11 days ago: a short outage, and a small rebound the day after.
    const outage = age === 11 ? -0.62 : age === 10 ? 0.12 : 0
    const noise = 1 + (random() - 0.5) * 0.16
    const visits = Math.round(1180 * growth * rhythm * (1 + launch + outage) * noise)
    const conversion = 0.026 + 0.004 * Math.sin(age / 11) + (random() - 0.5) * 0.004
    const orderValue = 41 + (random() - 0.5) * 9
    days.push({ day: dayKey(date), visits, revenue: Math.round(visits * conversion * orderValue) })
  }
  return days
}

const days = ninetyDays()

export function sampleMetrics(range: number): Metrics {
  const window = days.slice(-range)
  const total = window.reduce((sum, day) => sum + day.visits, 0)
  // Shares of the same visits the chart shows, so the donut and the line always agree.
  const shares: Array<[string, string, number]> = [['search', 'Search', 0.38], ['direct', 'Direct', 0.24], ['social', 'Social', 0.17], ['referral', 'Referral', 0.12], ['email', 'Email', 0.09]]
  const sources: Source[] = shares.map(([key, label, share]) => ({ key, label, value: Math.round(total * share) }))
  return { days: window, sources }
}

const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

export const sampleProjects: Project[] = [
  { id: 'p1', name: 'Northwind storefront', owner: 'Maya Chen', status: 'active', revenue: 48210, visits: 18420, createdAt: ago(212) },
  { id: 'p2', name: 'Atlas mobile app', owner: 'Jonas Weber', status: 'active', revenue: 31740, visits: 12980, createdAt: ago(170) },
  { id: 'p3', name: 'Lumen docs', owner: 'Priya Nair', status: 'active', revenue: 0, visits: 9340, createdAt: ago(144) },
  { id: 'p4', name: 'Harbor billing portal', owner: 'Sam Okafor', status: 'paused', revenue: 12680, visits: 3110, createdAt: ago(121) },
  { id: 'p5', name: 'Orbit newsletter', owner: 'Maya Chen', status: 'active', revenue: 8890, visits: 6420, createdAt: ago(96) },
  { id: 'p6', name: 'Fable marketplace', owner: 'Lena Ortiz', status: 'active', revenue: 22360, visits: 10120, createdAt: ago(63) },
  { id: 'p7', name: 'Quarry analytics', owner: 'Jonas Weber', status: 'archived', revenue: 5410, visits: 980, createdAt: ago(310) },
  { id: 'p8', name: 'Pine community forum', owner: 'Priya Nair', status: 'paused', revenue: 0, visits: 2210, createdAt: ago(41) },
  { id: 'p9', name: 'Sable checkout', owner: 'Sam Okafor', status: 'active', revenue: 17840, visits: 7480, createdAt: ago(28) },
  { id: 'p10', name: 'Tidal status page', owner: 'Lena Ortiz', status: 'active', revenue: 0, visits: 4390, createdAt: ago(12) },
]

export const sampleMembers: Member[] = [
  { id: 'm1', name: 'Maya Chen', email: 'maya@northwind.dev', role: 'owner', lastActive: ago(0) },
  { id: 'm2', name: 'Jonas Weber', email: 'jonas@northwind.dev', role: 'admin', lastActive: ago(0.08) },
  { id: 'm3', name: 'Priya Nair', email: 'priya@northwind.dev', role: 'admin', lastActive: ago(0.9) },
  { id: 'm4', name: 'Sam Okafor', email: 'sam@northwind.dev', role: 'member', lastActive: ago(2) },
  { id: 'm5', name: 'Lena Ortiz', email: 'lena@northwind.dev', role: 'member', lastActive: ago(5) },
]

export const sampleActivity: Activity[] = [
  { id: 'a1', title: 'Sable checkout went live', description: 'Maya Chen published version 1.4.', at: ago(0.04), read: false, tone: 'success' },
  { id: 'a2', title: 'Harbor billing portal is paused', description: 'Sam Okafor paused it while the invoice export is fixed.', at: ago(0.35), read: false, tone: 'warning' },
  { id: 'a3', title: 'Visits are up 12 percent', description: 'Search traffic led the climb this week.', at: ago(0.9), read: false, tone: 'info' },
  { id: 'a4', title: 'A deploy failed on Atlas mobile app', description: 'Build 218 stopped on a type error. Jonas Weber re-ran it.', at: ago(1.6), read: true, tone: 'warning' },
  { id: 'a5', title: 'Priya Nair joined the team', description: 'She accepted the invitation as an admin.', at: ago(3), read: true, tone: 'info' },
  { id: 'a6', title: 'Fable marketplace passed 10,000 visits', description: 'Its best month so far.', at: ago(6), read: true, tone: 'success' },
]
