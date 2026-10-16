export type ProjectStatus = 'active' | 'paused' | 'archived'

export type Project = {
  id: string
  name: string
  owner: string
  status: ProjectStatus
  /** Revenue to date, in whole dollars. */
  revenue: number
  visits: number
  createdAt: string
}

export type ProjectInput = Pick<Project, 'name' | 'owner' | 'status'>

export type MemberRole = 'owner' | 'admin' | 'member'

export type Member = { id: string; name: string; email: string; role: MemberRole; lastActive: string }

export type DayPoint = { day: string; visits: number; revenue: number }
export type Source = { key: string; label: string; value: number }
export type Metrics = { days: DayPoint[]; sources: Source[] }

export type Activity = {
  id: string
  title: string
  description: string
  at: string
  read: boolean
  tone: 'info' | 'success' | 'warning'
}

export type Profile = { displayName: string; company: string; contactEmail: string }

/**
 * Everything the dashboard reads or writes goes through this interface. The demo adapter keeps it in the browser.
 * The Supabase adapter stores profiles and projects in your project and falls back to sample data for the rest.
 * To connect your own backend, implement these methods and return your adapter from `createAdapter`.
 */
export interface DataAdapter {
  mode: 'demo' | 'supabase'
  listProjects(): Promise<Project[]>
  createProject(input: ProjectInput): Promise<Project>
  updateProject(id: string, patch: Partial<ProjectInput>): Promise<Project>
  removeProject(id: string): Promise<void>
  listMembers(): Promise<Member[]>
  inviteMember(email: string, role: MemberRole): Promise<Member>
  getMetrics(days: number): Promise<Metrics>
  listActivity(): Promise<Activity[]>
  getProfile(): Promise<Profile>
  saveProfile(profile: Profile): Promise<Profile>
}
