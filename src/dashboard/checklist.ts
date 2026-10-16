import { useSyncExternalStore } from 'react'
import { hasSupabase } from '@/lib/supabase'

/**
 * The first-run checklist on Overview. Two steps tick themselves when someone does them (creates a project, invites a person),
 * and the third is true as soon as Supabase keys are set. The state lives in this browser only, and it can be dismissed.
 */
type Saved = { created?: boolean; invited?: boolean; dismissed?: boolean }

const key = 'shoot-checklist'
const event = 'shoot-checklist'

function read(): Saved {
  try { return JSON.parse(window.localStorage.getItem(key) ?? '{}') as Saved } catch { return {} }
}

function write(next: Saved) {
  try { window.localStorage.setItem(key, JSON.stringify(next)) } catch { /* The state lasts for this visit only. */ }
  window.dispatchEvent(new Event(event))
}

/** Call when the person does the thing. It ticks the matching step. */
export function markStep(step: 'created' | 'invited') {
  if (!read()[step]) write({ ...read(), [step]: true })
}

export function dismissChecklist() {
  write({ ...read(), dismissed: true })
}

export function resetChecklist() {
  try { window.localStorage.removeItem(key) } catch { /* Nothing was stored. */ }
  window.dispatchEvent(new Event(event))
}

const subscribe = (notify: () => void) => {
  window.addEventListener(event, notify)
  window.addEventListener('storage', notify)
  return () => { window.removeEventListener(event, notify); window.removeEventListener('storage', notify) }
}

// useSyncExternalStore needs a stable snapshot, so the raw string is the snapshot and it is parsed after.
const snapshot = () => { try { return window.localStorage.getItem(key) ?? '{}' } catch { return '{}' } }

export type ChecklistStep = { id: 'connect' | 'project' | 'invite'; label: string; done: boolean }

export function useChecklist(): { steps: ChecklistStep[]; visible: boolean } {
  const saved = JSON.parse(useSyncExternalStore(subscribe, snapshot, () => '{}')) as Saved
  const steps: ChecklistStep[] = [
    { id: 'connect', label: 'Connect your Supabase project', done: hasSupabase },
    { id: 'project', label: 'Create your first project', done: Boolean(saved.created) },
    { id: 'invite', label: 'Invite a teammate', done: Boolean(saved.invited) },
  ]
  return { steps, visible: !saved.dismissed && !steps.every((step) => step.done) }
}
