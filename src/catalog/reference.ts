import { componentReferences } from './reference-data'
import { foundationReferences } from './foundation-reference'
import type { ComponentReference } from './types'

const references = { ...foundationReferences, ...componentReferences }

export function getComponentReference(id: string): ComponentReference {
  const reference = references[id]
  if (!reference) throw new Error(`Missing component reference: ${id}`)
  return reference
}
