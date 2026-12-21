import { useSyncExternalStore } from 'react'
import { useAuth } from '@/auth/auth'
import { useTheme } from '@/theme/theme'
import type { ShootData } from '@/data/use-shoot-data'

type Step = 'created' | 'invited' | 'appearance'
type Saved = Partial<Record<Step | 'dismissed', boolean>>

const legacyKey = 'shoot-checklist'
const event = 'shoot-checklist'
const fallback = new Map<string, string>()
const storageUnavailable = new Set<string>()

function useChecklistKey() {
  const { style } = useTheme()
  const { demo, user } = useAuth()
  if (style !== 'studio') return legacyKey
  return demo ? 'shoot-checklist:studio:demo' : `shoot-checklist:studio:account:${user?.id ?? 'guest'}`
}

function parse(raw: string): Saved {
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const saved = value as Record<string, unknown>
    return {
      created: saved.created === true,
      invited: saved.invited === true,
      ...(saved.appearance === true ? { appearance: true } : {}),
      dismissed: saved.dismissed === true,
    }
  } catch { return {} }
}

function write(key: string, next: Saved | null) {
  const raw = JSON.stringify(next ?? {})
  fallback.set(key, raw)
  try {
    if (next) window.localStorage.setItem(key, raw)
    else window.localStorage.removeItem(key)
    storageUnavailable.delete(key)
  } catch { storageUnavailable.add(key) }
  window.dispatchEvent(new Event(event))
}

// Capture the active account before an async create or sample action starts.
export function useChecklistActions() {
  const key = useChecklistKey()
  function markStep(step: Step | 'dismissed') {
    const saved = parse(snapshot(key))
    if (!saved[step]) write(key, { ...saved, [step]: true })
  }
  return { markStep, resetChecklist: () => write(key, null) }
}

const subscribe = (notify: () => void) => {
  window.addEventListener(event, notify)
  window.addEventListener('storage', notify)
  return () => { window.removeEventListener(event, notify); window.removeEventListener('storage', notify) }
}

// Each account retains its own snapshot when storage fails during this visit.
function snapshot(key: string) {
  if (!storageUnavailable.has(key)) {
    try { fallback.set(key, window.localStorage.getItem(key) ?? '{}') } catch { /* Keep this visit's state. */ }
  }
  return fallback.get(key) ?? '{}'
}

export type ChecklistStep = { id: 'connect' | 'project' | 'invite' | 'appearance'; label: string; done: boolean }

export function useChecklist(data?: ShootData): { steps: ChecklistStep[]; visible: boolean } {
  const key = useChecklistKey()
  const saved = parse(useSyncExternalStore(subscribe, () => snapshot(key), () => '{}'))
  const connected = data?.adapter.mode === 'supabase' && !data.loading && Boolean(data.profile) && !data.errors.profile && !data.errors.projects
  const project = { id: 'project', label: 'Create your first project', done: Boolean(saved.created) } as const
  const teammate = { id: 'invite', label: 'Add a sample teammate', done: Boolean(saved.invited) } as const
  const steps: ChecklistStep[] = key === legacyKey
    ? [{ id: 'connect', label: 'Connect your Supabase project', done: connected }, project, teammate]
    : [project, { id: 'appearance', label: 'Change the theme or accent', done: Boolean(saved.appearance) }, teammate]
  return { steps, visible: !saved.dismissed && !steps.every((step) => step.done) }
}
