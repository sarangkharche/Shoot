import type { ComponentType } from 'react'

export type GalleryGroup = 'Foundations' | 'Actions' | 'Inputs' | 'Navigation' | 'Feedback' | 'AI Native' | 'Data display' | 'Overlays' | 'Layout'

export interface GalleryEntry {
  id: string
  title: string
  group: GalleryGroup
  description: string
  Preview: ComponentType
  wide?: boolean
}
