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

export interface ComponentReference {
  source: string
  usage: string
  alternative: string
  keyboard: string
  responsive: string
  states: readonly string[]
  props: readonly { name: string; type: string; default?: string; description: string }[]
  code: string
}
