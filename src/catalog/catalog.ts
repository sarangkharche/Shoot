import { controlEntries } from './controls'
import { displayEntries } from './display'
import { surfaceEntries } from './surfaces'
import { foundationEntries } from './foundations'
import type { GalleryEntry, GalleryGroup } from './types'

export const galleryGroups: GalleryGroup[] = ['Foundations', 'Actions', 'Inputs', 'Navigation', 'Feedback', 'Data display', 'Overlays', 'Layout']

export const galleryEntries: GalleryEntry[] = [...foundationEntries, ...controlEntries, ...displayEntries, ...surfaceEntries]
  .sort((a, b) => galleryGroups.indexOf(a.group) - galleryGroups.indexOf(b.group) || a.title.localeCompare(b.title))
