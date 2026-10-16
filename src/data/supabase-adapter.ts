import type { SupabaseClient } from '@supabase/supabase-js'
import { createDemoAdapter } from './demo-adapter'
import type { DataAdapter, Profile, Project, ProjectStatus } from './types'

type ProjectRow = { id: string; name: string; owner: string; status: ProjectStatus; revenue: number; visits: number; created_at: string }
type ProfileRow = { display_name: string; company: string; contact_email: string }

const toProject = (row: ProjectRow): Project => ({
  id: row.id, name: row.name, owner: row.owner, status: row.status, revenue: Number(row.revenue), visits: row.visits, createdAt: row.created_at,
})

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data
}

/**
 * Profiles and projects live in your Supabase project (see supabase/migrations). Team, metrics and activity are still sample data.
 * Copy the pattern in `listProjects` to move any of them into a table of your own.
 */
export function createSupabaseAdapter(client: SupabaseClient, userId: string, defaults: Profile): DataAdapter {
  const sample = createDemoAdapter(defaults)
  return {
    mode: 'supabase',
    async listProjects() {
      const rows = check(await client.from('projects').select('*').order('created_at', { ascending: false })) as ProjectRow[]
      return rows.map(toProject)
    },
    async createProject(input) {
      const row = check(await client.from('projects').insert({ ...input, user_id: userId }).select().single()) as ProjectRow
      return toProject(row)
    },
    async updateProject(id, patch) {
      const row = check(await client.from('projects').update(patch).eq('id', id).select().single()) as ProjectRow
      return toProject(row)
    },
    async removeProject(id) {
      check(await client.from('projects').delete().eq('id', id))
    },
    listMembers: sample.listMembers,
    inviteMember: sample.inviteMember,
    getMetrics: sample.getMetrics,
    listActivity: sample.listActivity,
    async getProfile() {
      const row = check(await client.from('profiles').select('display_name, company, contact_email').eq('id', userId).maybeSingle()) as ProfileRow | null
      if (!row) return defaults
      return { displayName: row.display_name || defaults.displayName, company: row.company, contactEmail: row.contact_email || defaults.contactEmail }
    },
    async saveProfile(profile) {
      check(await client.from('profiles').upsert({ id: userId, display_name: profile.displayName, company: profile.company, contact_email: profile.contactEmail }))
      return profile
    },
  }
}
