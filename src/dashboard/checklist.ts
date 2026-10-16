import { useSyncExternalStore } from 'react'
import type { ShootData } from '@/data/use-shoot-data'

/**
 * The first-run checklist remembers completed sample actions in this browser.
 * A backend is connected only after its profile and project reads succeed.
 */
type Saved = { created?: boolean; invited?: boolean; dismissed?: boolean }

const key = 'shoot-checklist'
const event = 'shoot-checklist'
let fallback = '{}'
let storageUnavailable = false

function parse(raw: string): Saved {
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const saved = value as Record<string, unknown>
    return {
      created: saved.created === true,
      invited: saved.invited === true,
      dismissed: saved.dismissed === true,
    }
  } catch { return {} }
}

function write(next: Saved) {
  fallback = JSON.stringify(next)
  try { window.localStorage.setItem(key, fallback); storageUnavailable = false }
  catch { storageUnavailable = true }
  window.dispatchEvent(new Event(event))
}

/** Call when the person does the thing. It ticks the matching step. */
export function markStep(step: 'created' | 'invited') {
  const saved = parse(snapshot())
  if (!saved[step]) write({ ...saved, [step]: true })
}

export function dismissChecklist() {
  write({ ...parse(snapshot()), dismissed: true })
}

export function resetChecklist() {
  fallback = '{}'
  try { window.localStorage.removeItem(key); storageUnavailable = false }
  catch { storageUnavailable = true }
  window.dispatchEvent(new Event(event))
}

const subscribe = (notify: () => void) => {
  window.addEventListener(event, notify)
  window.addEventListener('storage', notify)
  return () => { window.removeEventListener(event, notify); window.removeEventListener('storage', notify) }
}

// A string snapshot stays stable between reads, including malformed or unavailable storage.
const snapshot = () => {
  if (!storageUnavailable) {
    try { fallback = JSON.stringify(parse(window.localStorage.getItem(key) ?? '{}')); return fallback } catch { /* Keep this visit's state. */ }
  }
  return fallback
}

export type ChecklistStep = { id: 'connect' | 'project' | 'invite'; label: string; done: boolean }

export function useChecklist(data?: ShootData): { steps: ChecklistStep[]; visible: boolean } {
  const saved = parse(useSyncExternalStore(subscribe, snapshot, () => '{}'))
  const connected = data?.adapter.mode === 'supabase' && !data.loading && Boolean(data.profile) && !data.errors.profile && !data.errors.projects
  const steps: ChecklistStep[] = [
    { id: 'connect', label: 'Connect your Supabase project', done: connected },
    { id: 'project', label: 'Create your first project', done: Boolean(saved.created) },
    { id: 'invite', label: 'Add a sample teammate', done: Boolean(saved.invited) },
  ]
  return { steps, visible: !saved.dismissed && !steps.every((step) => step.done) }
}
