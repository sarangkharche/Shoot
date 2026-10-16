import type { ShootData } from '@/data/use-shoot-data'

export type SectionId = 'overview' | 'projects' | 'analytics' | 'team' | 'settings'

/** Every section file default-exports a component taking these props. */
export type SectionProps = {
  data: ShootData
  go: (id: SectionId, view?: string) => void
}
