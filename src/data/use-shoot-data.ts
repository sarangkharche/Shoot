import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Activity, DataAdapter, Member, Metrics, Profile, Project } from './types'

export type Resource = 'projects' | 'members' | 'metrics' | 'activity' | 'profile'
export type ShootData = {
  adapter: DataAdapter
  loading: boolean
  refreshing: boolean
  error: string
  errors: Partial<Record<Resource, string>>
  projects: Project[]
  members: Member[]
  metrics: Metrics
  activity: Activity[]
  profile: Profile | null
  reload: () => void
  setProfile: (profile: Profile) => void
}

type Snapshot = Omit<ShootData, 'adapter' | 'reload' | 'setProfile'>
const resources = ['projects', 'members', 'metrics', 'activity', 'profile'] as const

/** One in flight load per adapter. A reload during a write queues one fresh read. */
export function createShootStore(adapter: DataAdapter) {
  let state: Snapshot = { loading: true, refreshing: false, error: '', errors: {}, projects: [], members: [], metrics: { days: [], sources: [] }, activity: [], profile: null }
  const listeners = new Set<() => void>()
  let running = false
  let queued = false
  let started = false
  let profileRevision = 0
  const publish = (next: Snapshot) => { state = next; for (const listener of listeners) listener() }

  async function load() {
    running = true
    publish({ ...state, refreshing: !state.loading })
    do {
      queued = false
      const revision = profileRevision
      const results = await Promise.allSettled([
        Promise.resolve().then(() => adapter.listProjects()),
        Promise.resolve().then(() => adapter.listMembers()),
        Promise.resolve().then(() => adapter.getMetrics(90)),
        Promise.resolve().then(() => adapter.listActivity()),
        Promise.resolve().then(() => adapter.getProfile()),
      ])
      // A mutation requested a newer read while this one was in flight.
      // Do not briefly replace the current screen with an older result.
      if (queued) continue
      const errors: Snapshot['errors'] = {}
      const next = { ...state }
      results.forEach((result, index) => {
        const resource = resources[index]
        if (resource === 'profile' && revision !== profileRevision) return
        if (result.status === 'fulfilled') Object.assign(next, { [resource]: result.value })
        else errors[resource] = result.reason instanceof Error ? result.reason.message : 'Something went wrong. Try again.'
      })
      publish({ ...next, errors, error: Object.values(errors).join(' '), loading: false, refreshing: queued })
    } while (queued)
    running = false
  }

  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } },
    snapshot: () => state,
    start() { if (!started) { started = true; void load() } },
    reload() {
      if (running) { queued = true; return }
      started = true
      void load()
    },
    setProfile(profile: Profile) {
      profileRevision += 1
      const errors = { ...state.errors }
      delete errors.profile
      publish({ ...state, profile, errors, error: Object.values(errors).join(' ') })
    },
  }
}

/** Successful resources remain usable when another read fails. */
export function useShootData(adapter: DataAdapter): ShootData {
  const store = useMemo(() => createShootStore(adapter), [adapter])
  const state = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)
  useEffect(() => { store.start() }, [store])
  return { adapter, ...state, reload: store.reload, setProfile: store.setProfile }
}
