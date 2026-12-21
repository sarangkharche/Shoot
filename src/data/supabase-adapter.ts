import type { SupabaseClient } from '@supabase/supabase-js'
import { createDemoAdapter } from './demo-adapter'
import type { DataAdapter, Profile, Project, ProjectStatus } from './types'

type ProjectRow = { id: string; name: string; owner: string; status: ProjectStatus; revenue: number; visits: number; created_at: string }
type ProfileRow = { display_name: string; company: string; contact_email: string }
const legacy = typeof __SHOOT_LEGACY__ !== 'undefined' && __SHOOT_LEGACY__
const pageSize = 1000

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
  const sample = createDemoAdapter(defaults, userId)
  return {
    mode: 'supabase',
    async listProjects() {
      if (legacy) {
        const rows = check(await client.from('projects').select('*').order('created_at', { ascending: false })) as ProjectRow[]
        return rows.map(toProject)
      }
      // The server can cap a page below our requested size. Advance by the actual row count.
      const projects = new Map<string, Project>()
      const changed = 'The project list changed while loading. Try again.'
      let total: number | null = null
      do {
        const from = projects.size
        const result = await client.from('projects')
          .select('id, name, owner, status, revenue, visits, created_at', from === 0 ? { count: 'exact' } : {})
          .order('created_at', { ascending: false }).order('id', { ascending: false })
          .range(from, from + pageSize - 1)
        const rows = check(result) as ProjectRow[]
        if (from === 0 && Number.isFinite(result.count)) total = result.count
        if (!rows.length) {
          if (total !== null && from < total) throw new Error(changed)
          break
        }
        for (const row of rows) {
          if (projects.has(row.id)) throw new Error(changed)
          projects.set(row.id, toProject(row))
        }
      } while (total === null || projects.size < total)
      return [...projects.values()]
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
      const request = client.from('projects').delete().eq('id', id)
      if (legacy) { check(await request); return }
      const rows = check(await request.select('id'))
      if (rows?.length !== 1 || rows[0].id !== id) {
        throw new Error('Could not confirm deletion. Refresh the page to check whether the project still exists.')
      }
    },
    listMembers: sample.listMembers,
    inviteMember: sample.inviteMember,
    getMetrics: sample.getMetrics,
    listActivity: sample.listActivity,
    async getProfile() {
      const row = check(await client.from('profiles').select('display_name, company, contact_email').eq('id', userId).maybeSingle()) as ProfileRow | null
      if (!row) return defaults
      return { displayName: row.display_name, company: row.company, contactEmail: row.contact_email }
    },
    async saveProfile(profile) {
      check(await client.from('profiles').upsert({ id: userId, display_name: profile.displayName, company: profile.company, contact_email: profile.contactEmail }))
      return profile
    },
  }
}
