// Keep the latest value in memory as well as storage. A blocked or full browser
// store must not make a successful demo edit disappear on its next read.
const memory = new Map<string, string | null>()
const temporary = new Set<string>()
const listeners = new Set<() => void>()

// A nested installation must not reset the demo or session on the main site.
const base = import.meta.env?.BASE_URL ?? '/'
const prefix = base === '/' ? '' : base

function changed() {
  for (const listener of listeners) listener()
}

export function readStored(key: string): string | null {
  if (temporary.has(key)) return memory.get(key) ?? null
  try {
    const value = window.localStorage.getItem(prefix + key)
    memory.set(key, value)
    return value
  } catch {
    temporary.add(key)
    changed()
    return memory.get(key) ?? null
  }
}

export function writeStored(key: string, value: string | null): void {
  memory.set(key, value)
  try {
    if (value === null) window.localStorage.removeItem(prefix + key)
    else window.localStorage.setItem(prefix + key, value)
    temporary.delete(key)
  } catch {
    temporary.add(key)
  }
  changed()
}

export function storageWarning(): string {
  return temporary.size ? 'Browser storage is unavailable. Demo changes last until you close or reload this page.' : ''
}

export function subscribeStorage(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
