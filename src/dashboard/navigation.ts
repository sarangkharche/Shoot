import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { isSectionId, sectionEntries, type SectionId } from './section-registry'

export function readDashboardLocation(search: string): { section: SectionId; view: string } {
  const params = new URLSearchParams(search)
  const wanted = params.get('section') ?? ''
  const section = isSectionId(wanted) ? wanted : 'overview'
  const entry = sectionEntries.find((item) => item.id === section)!
  const wantedView = params.get('view') ?? ''
  const views = entry.children?.map((child) => child.view) ?? entry.views ?? []
  return { section, view: views.includes(wantedView) ? wantedView : entry.defaultView ?? '' }
}

/** The URL is shared by clicks, refreshes and the browser's Back and Forward buttons. */
export function useDashboardLocation() {
  const [location, setLocation] = useState(() => readDashboardLocation(window.location.search))

  useEffect(() => {
    const sync = () => setLocation(readDashboardLocation(window.location.search))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const go = useCallback((section: SectionId, view = '') => {
    const url = new URL(window.location.href)
    url.searchParams.set('section', section)
    if (view) url.searchParams.set('view', view)
    else url.searchParams.delete('view')
    const next = readDashboardLocation(url.search)
    const current = readDashboardLocation(window.location.search)
    if (next.section === current.section && next.view === current.view) return
    window.history.pushState(null, '', url)
    const change = () => setLocation(readDashboardLocation(window.location.search))
    const transition = (document as Document & { startViewTransition?: (update: () => void) => unknown }).startViewTransition
    if (transition && next.section !== current.section && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) transition.call(document, () => flushSync(change))
    else change()
  }, [])

  return { ...location, go }
}
