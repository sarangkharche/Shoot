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
const storageKey = (scope: string) => scope === 'demo' ? 'shoot-demo-data' : `shoot-sample-data:${scope}`

function read(scope: string): Saved {
  let saved: Record<string, unknown> = {}
  try {
    const raw = JSON.parse(readStored(storageKey(scope)) ?? 'null') as unknown
    if (record(raw)) saved = raw
  } catch { /* Invalid saved JSON starts with the samples again. */ }
  return {
    projects: Array.isArray(saved.projects) ? saved.projects.filter(validProject) : [...sampleProjects],
    members: Array.isArray(saved.members) ? saved.members.filter(validMember) : [...sampleMembers],
    profile: validProfile(saved.profile) ? saved.profile : null,
  }
}

const failKey = 'shoot-demo-fail'

/** The control remains available in Settings even when every resource fails. */
export function setDemoFailure(on: boolean) {
  writeStored(failKey, on ? '1' : null)
}

export function demoFailing(): boolean {
  return readStored(failKey) === '1'
}

export function createDemoAdapter(defaults: Profile, scope = 'demo'): DataAdapter {
  const write = (next: Saved) => writeStored(storageKey(scope), JSON.stringify(next))
  const pause = async () => {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 180))
    if (scope === 'demo' && demoFailing()) throw new Error('The demo is simulating an outage. Stop it in Settings, then try again.')
  }
  return {
    mode: 'demo',
    async listProjects() {
      await pause()
      return read(scope).projects
    },
    async createProject(input: ProjectInput) {
      await pause()
      const saved = read(scope)
      const project: Project = { id: crypto.randomUUID(), ...input, revenue: 0, visits: 0, createdAt: new Date().toISOString() }
      write({ ...saved, projects: [project, ...saved.projects] })
      return project
    },
    async updateProject(id, patch) {
      await pause()
      const saved = read(scope)
      const current = saved.projects.find((project) => project.id === id)
      if (!current) throw new Error('That project no longer exists.')
      const next = { ...current, ...patch }
      write({ ...saved, projects: saved.projects.map((project) => project.id === id ? next : project) })
      return next
    },
    async removeProject(id) {
      await pause()
      const saved = read(scope)
      write({ ...saved, projects: saved.projects.filter((project) => project.id !== id) })
    },
    async listMembers() {
      await pause()
      return read(scope).members
    },
    async inviteMember(email: string, role: MemberRole) {
      await pause()
      const saved = read(scope)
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
      return read(scope).profile ?? defaults
    },
    async saveProfile(profile) {
      await pause()
      write({ ...read(scope), profile })
      return profile
    },
  }
}

export function resetDemoData() {
  writeStored(storageKey('demo'), null)
}
