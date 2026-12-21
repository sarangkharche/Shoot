import { sampleActivity, sampleMembers, sampleMetrics, sampleProjects } from './sample'
import { readStored, writeStored } from './browser-storage'
import type { Activity, DataAdapter, Member, MemberRole, Profile, Project, ProjectInput } from './types'

type Saved = { projects: Project[]; members: Member[]; profile: Profile | null }
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object'
const strings = (value: Record<string, unknown>, names: string[]) => names.every((name) => typeof value[name] === 'string')
const validDate = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value))
const validProject = (value: unknown): value is Project => record(value)
  && strings(value, ['id', 'name', 'owner']) && ['active', 'paused', 'archived'].includes(String(value.status))
  && typeof value.revenue === 'number' && Number.isFinite(value.revenue)
  && typeof value.visits === 'number' && Number.isFinite(value.visits) && validDate(value.createdAt)
const validMember = (value: unknown): value is Member => record(value)
  && strings(value, ['id', 'name', 'email']) && ['owner', 'admin', 'member'].includes(String(value.role)) && validDate(value.lastActive)
const validProfile = (value: unknown): value is Profile => record(value) && strings(value, ['displayName', 'company', 'contactEmail'])
const demoKey = (studioSite: boolean, key: 'data' | 'fail') => (studioSite ? '/v3/' : '') + 'shoot-demo-' + key

function read(key: string): Saved {
  let saved: Record<string, unknown> = {}
  try {
    const raw = JSON.parse(readStored(key) ?? 'null') as unknown
    if (record(raw)) saved = raw
  } catch { /* Invalid saved JSON starts with the samples again. */ }
  return {
    projects: Array.isArray(saved.projects) ? saved.projects.filter(validProject) : [...sampleProjects],
    members: Array.isArray(saved.members) ? saved.members.filter(validMember) : [...sampleMembers],
    profile: validProfile(saved.profile) ? saved.profile : null,
  }
}

/** The control remains available in Settings even when every resource fails. */
export function setDemoFailure(on: boolean, studioSite = false) {
  writeStored(demoKey(studioSite, 'fail'), on ? '1' : null)
}

export function demoFailing(studioSite = false): boolean {
  return readStored(demoKey(studioSite, 'fail')) === '1'
}

export function createDemoAdapter(defaults: Profile, scope = 'demo', studioSite = false): DataAdapter {
  const key = scope === 'demo' ? demoKey(studioSite, 'data') : `shoot-sample-data:${scope}`
  const write = (next: Saved) => writeStored(key, JSON.stringify(next))
  const pause = async () => {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 180))
    if (scope === 'demo' && demoFailing(studioSite)) throw new Error('The demo is simulating an outage. Stop it in Settings, then try again.')
  }
  return {
    mode: 'demo',
    async listProjects() {
      await pause()
      return read(key).projects
    },
    async createProject(input: ProjectInput) {
      await pause()
      const saved = read(key)
      const project: Project = { id: crypto.randomUUID(), ...input, revenue: 0, visits: 0, createdAt: new Date().toISOString() }
      write({ ...saved, projects: [project, ...saved.projects] })
      return project
    },
    async updateProject(id, patch) {
      await pause()
      const saved = read(key)
      const current = saved.projects.find((project) => project.id === id)
      if (!current) throw new Error('That project no longer exists.')
      const next = { ...current, ...patch }
      write({ ...saved, projects: saved.projects.map((project) => project.id === id ? next : project) })
      return next
    },
    async removeProject(id) {
      await pause()
      const saved = read(key)
      write({ ...saved, projects: saved.projects.filter((project) => project.id !== id) })
    },
    async listMembers() {
      await pause()
      return read(key).members
    },
    async inviteMember(email: string, role: MemberRole) {
      await pause()
      const saved = read(key)
      const name = email.split('@')[0].replace(/[._-]+/g, ' ')
      const member: Member = { id: crypto.randomUUID(), name: name.replace(/\b\w/g, (letter) => letter.toUpperCase()), email, role, lastActive: new Date().toISOString() }
      write({ ...saved, members: [...saved.members, member] })
      return member
    },
    async getMetrics(days) {
      await pause()
      return sampleMetrics(days)
    },
    async listActivity(): Promise<Activity[]> {
      await pause()
      return sampleActivity
    },
    async getProfile() {
      await pause()
      return read(key).profile ?? defaults
    },
    async saveProfile(profile) {
      await pause()
      write({ ...read(key), profile })
      return profile
    },
  }
}

export function resetDemoData(studioSite = false) {
  writeStored(demoKey(studioSite, 'data'), null)
}
