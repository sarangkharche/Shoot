import { useCallback, useEffect, useState } from 'react'
import type { Activity, DataAdapter, Member, Metrics, Profile, Project } from './types'

export type ShootData = {
  adapter: DataAdapter
  loading: boolean
  error: string
  projects: Project[]
  members: Member[]
  metrics: Metrics
  activity: Activity[]
  profile: Profile | null
  /** Loads everything again, after a change or a failed load. */
  reload: () => void
}

const emptyMetrics: Metrics = { days: [], sources: [] }

/** Loads what the dashboard shows from the adapter. Sections read this and call the adapter to change things. */
export function useShootData(adapter: DataAdapter): ShootData {
  const [state, setState] = useState({ loading: true, error: '', projects: [] as Project[], members: [] as Member[], metrics: emptyMetrics, activity: [] as Activity[], profile: null as Profile | null })
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let live = true
    Promise.all([adapter.listProjects(), adapter.listMembers(), adapter.getMetrics(90), adapter.listActivity(), adapter.getProfile()]).then(
      ([projects, members, metrics, activity, profile]) => {
        if (live) setState({ loading: false, error: '', projects, members, metrics, activity, profile })
      },
      (failure: unknown) => {
        if (live) setState((current) => ({ ...current, loading: false, error: failure instanceof Error ? failure.message : 'Something went wrong.' }))
      },
    )
    return () => { live = false }
  }, [adapter, tick])

  return { adapter, ...state, reload }
}
