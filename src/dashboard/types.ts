import type { ShootData } from '@/data/use-shoot-data'
import type { SectionId } from './section-registry'

export type { SectionId } from './section-registry'

/** Every section file default-exports a component taking these props. */
export type SectionProps = {
  data: ShootData
  go: (id: SectionId, view?: string) => void
}
