export type GalleryCategory = 'all' | 'ai'

export interface GalleryNavigation {
  category: GalleryCategory
  query: string
  anchor: string
}

/** Interpret only the gallery's public navigation state. Preview drafts stay local. */
export function readGalleryNavigation(address: string): GalleryNavigation {
  const url = new URL(address, 'http://shoot.local')
  let anchor = ''
  try { anchor = decodeURIComponent(url.hash.slice(1)) } catch { /* Ignore an invalid fragment. */ }
  return {
    category: url.searchParams.get('category') === 'ai' ? 'ai' : 'all',
    query: url.searchParams.get('q') ?? '',
    anchor,
  }
}

/** Update owned values while retaining the route, unrelated query values and fragment. */
export function galleryHref(address: string, change: Partial<GalleryNavigation>): string {
  const url = new URL(address, 'http://shoot.local')
  if (change.category !== undefined) {
    if (change.category === 'ai') url.searchParams.set('category', 'ai')
    else url.searchParams.delete('category')
  }
  if (change.query !== undefined) {
    if (change.query) url.searchParams.set('q', change.query)
    else url.searchParams.delete('q')
  }
  if (change.anchor !== undefined) url.hash = change.anchor
  return `${url.pathname}${url.search}${url.hash}`
}
