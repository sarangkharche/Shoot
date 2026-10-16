import { sampleActivity, sampleMembers, sampleMetrics, sampleProjects } from './sample'
import type { Activity, DataAdapter, Member, MemberRole, Profile, Project, ProjectInput } from './types'

const storageKey = 'shoot-demo-data'

type Saved = { projects: Project[]; members: Member[]; profile: Profile | null }

function read(): Saved {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw) as Saved
  } catch {
    // Storage can be blocked. The demo then starts fresh on every load.
  }
  return { projects: sampleProjects, members: sampleMembers, profile: null }
}

function write(next: Saved) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    // The change still shows for this visit.
  }
}

/** Lets a button spend a moment busy, so loading states are visible in the demo. */
const pause = () => new Promise<void>((resolve) => window.setTimeout(resolve, 180))

/** Sample data held in the browser. Edits survive a refresh and `Reset demo data` in Settings clears them. */
export function createDemoAdapter(defaults: Profile): DataAdapter {
  return {
    mode: 'demo',
    async listProjects() {
      await pause()
      return read().projects
    },
    async createProject(input: ProjectInput) {
      await pause()
      const saved = read()
      const project: Project = { id: crypto.randomUUID(), ...input, revenue: 0, visits: 0, createdAt: new Date().toISOString() }
      write({ ...saved, projects: [project, ...saved.projects] })
      return project
    },
    async updateProject(id, patch) {
      await pause()
      const saved = read()
      const current = saved.projects.find((project) => project.id === id)
      if (!current) throw new Error('That project no longer exists.')
      const next = { ...current, ...patch }
      write({ ...saved, projects: saved.projects.map((project) => (project.id === id ? next : project)) })
      return next
    },
    async removeProject(id) {
      await pause()
      const saved = read()
      write({ ...saved, projects: saved.projects.filter((project) => project.id !== id) })
    },
    async listMembers() {
      return read().members
    },
    async inviteMember(email: string, role: MemberRole) {
      await pause()
      const saved = read()
      const name = email.split('@')[0].replace(/[._-]+/g, ' ')
      const member: Member = { id: crypto.randomUUID(), name: name.replace(/\b\w/g, (letter) => letter.toUpperCase()), email, role, lastActive: new Date().toISOString() }
      write({ ...saved, members: [...saved.members, member] })
      return member
    },
    async getMetrics(days) {
      return sampleMetrics(days)
    },
    async listActivity(): Promise<Activity[]> {
      return sampleActivity
    },
    async getProfile() {
      return read().profile ?? defaults
    },
    async saveProfile(profile) {
      await pause()
      write({ ...read(), profile })
      return profile
    },
  }
}

export function resetDemoData() {
  try {
    window.localStorage.removeItem(storageKey)
  } catch {
    // Nothing was stored.
  }
}
