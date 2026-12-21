import { memo, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type MouseEvent } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { Menu, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/arc/button/button'
import { SearchField } from '@/components/arc/search-field/search-field'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/arc/tabs/tabs'
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/arc/drawer/drawer'
import { motionTokens } from '@/components/arc/motion-tokens'
import { Wordmark } from '@/brand/brand'
import { brand } from '@/brand/config'
import { Link, sitePath, type Route } from '@/lib/router'
import { useReducedMotionPreference } from '@/lib/use-reduced-motion'
import { useTheme } from '@/theme/theme'
import { galleryEntries, galleryGroups } from './catalog'
import { ReferenceDetails } from './ReferenceDetails'
import { galleryHref, readGalleryNavigation, type GalleryCategory } from './navigation'
import type { GalleryEntry } from './types'
import '@/theme/dashboard.css'
import styles from './components.module.css'

export default function Components({ go }: { go: (to: Route) => void }) {
  const { theme, setTheme } = useTheme()
  const reduced = useReducedMotionPreference()
  const [query, setQuery] = useState(() => readGalleryNavigation(window.location.href).query)
  const [category, setCategory] = useState<GalleryCategory>(() => readGalleryNavigation(window.location.href).category)
  const [address, setAddress] = useState(() => window.location.href)
  const deferredQuery = useDeferredValue(query)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const [restoreTarget, setRestoreTarget] = useState<{ id: string; initial: boolean } | null>(null)
  const content = useRef<HTMLElement>(null)
  const pendingFocus = useRef<{ id: string; transition: boolean } | null>(null)
  const contentFade = useRef<Animation | null>(null)
  const restoredAddress = useRef(window.location.href)
  const filtered = useMemo(() => {
    const search = deferredQuery.trim().toLowerCase()
    return galleryEntries.filter(entry => (category === 'all' || entry.group === 'AI Native') && `${entry.title} ${entry.group} ${entry.description}`.toLowerCase().includes(search))
  }, [deferredQuery, category])
  const componentCount = galleryEntries.filter(entry => entry.group !== 'Foundations').length

  function writeAddress(next: string, mode: 'pushState' | 'replaceState') {
    const previous = window.history.state
    const state = previous && typeof previous === 'object' ? previous : {}
    window.history[mode]({ ...state, shootGalleryNavigation: true }, '', next)
    restoredAddress.current = window.location.href
    setAddress(window.location.href)
  }

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('arcdash-app', 'catalog-app')
    document.title = `Components · ${brand.name}`
    return () => { root.classList.remove('arcdash-app', 'catalog-app'); document.title = brand.name }
  }, [])

  useEffect(() => {
    if (reduced) contentFade.current?.cancel()
    return () => { contentFade.current?.cancel() }
  }, [reduced])

  function focusPreview(id: string, transition = false) {
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    target.focus({ preventScroll: true })
    setActive(id)
    contentFade.current?.cancel()
    // A drawer can finish closing after the system preference changed.
    if (transition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) contentFade.current = content.current?.animate([{ opacity: .65 }, { opacity: 1 }], {
      duration: motionTokens.duration.fast * 1000,
      easing: `cubic-bezier(${motionTokens.ease.standard.join(',')})`,
    }) ?? null
  }

  useEffect(() => {
    let cancelled = false
    const restore = (initial: boolean, hashNavigation = false) => {
      if (window.location.pathname.replace(/\/+$/, '') !== sitePath('/components')) return
      contentFade.current?.cancel()
      const location = readGalleryNavigation(window.location.href)
      const entry = galleryEntries.find(entry => entry.id === location.anchor)
      if (hashNavigation && entry) {
        if (entry.group !== 'AI Native') location.category = 'all'
        location.query = ''
      }
      writeAddress(hashNavigation && entry ? galleryHref(window.location.href, { category: location.category, query: location.query }) : window.location.href, 'replaceState')
      setCategory(location.category)
      setQuery(location.query)
      const visible = entry && (location.category === 'all' || entry.group === 'AI Native') && `${entry.title} ${entry.group} ${entry.description}`.toLowerCase().includes(location.query.trim().toLowerCase())
      setRestoreTarget(visible ? { id: entry.id, initial } : null)
      if (!initial && !visible) content.current?.scrollTo({ top: 0, behavior: 'instant' })
    }
    // The mounted anchor is ready for keyboard focus even while fonts are loading.
    restore(true)
    void document.fonts.ready.then(() => {
      // Initial anchor positioning must not interrupt someone already using a preview.
      if (!cancelled && (document.activeElement === document.body || document.activeElement === document.documentElement)) restore(true)
    })
    const restoreHistory = (event: PopStateEvent) => {
      const previous = new URL(restoredAddress.current)
      const current = new URL(window.location.href)
      // A native fragment move creates an unmarked history entry and may fire popstate first.
      const hashNavigation = !event.state?.shootGalleryNavigation && previous.pathname === current.pathname && previous.search === current.search && previous.hash !== current.hash
      restore(false, hashNavigation)
    }
    const restoreHash = () => { if (restoredAddress.current !== window.location.href) restore(false, true) }
    window.addEventListener('hashchange', restoreHash)
    window.addEventListener('popstate', restoreHistory)
    return () => { cancelled = true; window.removeEventListener('hashchange', restoreHash); window.removeEventListener('popstate', restoreHistory) }
  }, [])

  useEffect(() => {
    if (!restoreTarget || query !== deferredQuery || !document.getElementById(restoreTarget.id)) return
    // A control may gain focus after restoration was scheduled but before this effect runs.
    if (!restoreTarget.initial || document.activeElement === document.body || document.activeElement === document.documentElement) focusPreview(restoreTarget.id)
    setRestoreTarget(null)
  }, [filtered, restoreTarget, query, deferredQuery])

  useEffect(() => {
    setActive(previous => filtered.some(entry => entry.id === previous) ? previous : filtered[0]?.id ?? '')
    const root = content.current
    if (!root) return
    const previews = [...root.querySelectorAll<HTMLElement>('[data-component]')]
    const observer = new IntersectionObserver(() => {
      const bounds = root.getBoundingClientRect()
      const visible = previews.filter(preview => {
        const box = preview.getBoundingClientRect()
        return box.bottom > bounds.top && box.top < bounds.bottom
      })
      // Keep the chosen preview while it is visible, including when two previews share a row.
      setActive(previous => visible.some(preview => preview.id === previous) ? previous : visible[0]?.id ?? previous)
    }, { root, threshold: 0 })
    previews.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [filtered])

  function search(value: string) {
    contentFade.current?.cancel()
    setQuery(value)
    setRestoreTarget(null)
    const next = galleryHref(window.location.href, { query: value })
    writeAddress(next, 'replaceState')
    content.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  function changeCategory(value: string) {
    contentFade.current?.cancel()
    const nextCategory = value === 'ai' ? 'ai' : 'all'
    setCategory(nextCategory)
    setQuery('')
    setRestoreTarget(null)
    const next = galleryHref(window.location.href, { category: nextCategory, query: '' })
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) writeAddress(next, 'pushState')
    content.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  function select(event: MouseEvent<HTMLAnchorElement>, id: string, mobile: boolean) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (window.location.hash !== `#${id}`) writeAddress(galleryHref(window.location.href, { anchor: id }), 'pushState')
    const transition = active !== id && event.detail !== 0
    setActive(id)
    if (mobile) { pendingFocus.current = { id, transition }; setOpen(false) }
    else focusPreview(id, transition)
  }

  const navigation = (mobile: boolean) => <ComponentNavigation entries={filtered} query={query} address={address} onSearch={search} active={active} reduced={reduced || mobile} onSelect={(event, id) => select(event, id, mobile)} />

  return <motion.div layoutRoot className={styles.catalog}>
    <a className={styles.skip} href="#gallery-main">Skip to components</a>
    <header className={styles.header}>
      <Link to="/" go={go} className={styles.brand} aria-label={`${brand.name} home`}><Wordmark /></Link>
      <span className={styles.headerTitle}>Components</span>
      <div className={styles.headerActions}>
        <div className={styles.mobileBrowse}>
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild><Button size="sm" variant="ghost" aria-label="Browse components"><Menu size={16} strokeWidth={1.5} aria-hidden="true" /></Button></DrawerTrigger>
            <DrawerContent title="Browse components" side="left" className={styles.mobileDrawer} onCloseAutoFocus={event => {
              if (pendingFocus.current) { event.preventDefault(); focusPreview(pendingFocus.current.id, pendingFocus.current.transition); pendingFocus.current = null }
            }}>{navigation(true)}</DrawerContent>
          </Drawer>
        </div>
        <Link to="/" go={go} className={styles.home} aria-label="Back to landing page"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /><span>Home</span></Link>
        <ThemeSwitch theme={theme} onThemeChange={setTheme} iconOnly label="Theme" />
      </div>
    </header>
    <Tabs value={category} onValueChange={changeCategory} className={styles.workspace}>
      <motion.aside layoutScroll className={styles.sidebar}>{navigation(false)}</motion.aside>
      <main ref={content} id="gallery-main" tabIndex={-1} className={styles.content} aria-busy={query !== deferredQuery || undefined}>
        <div className={styles.frame}>
          <div className={styles.intro}>
            <div><h1>Components</h1><p>{componentCount} components and {galleryEntries.length - componentCount} foundations, in the current Shoot design.</p></div>
            <div className={styles.toolbar}>
              <TabsList aria-label="Component categories"><TabsTrigger value="all">All components</TabsTrigger><TabsTrigger value="ai">AI Native</TabsTrigger></TabsList>
              <a className={styles.referenceLink} href={sitePath('/reference/index.md')}>Reference as Markdown</a>
            </div>
          </div>
          <TabsContent value={category} forceMount className={styles.panel}>
          {deferredQuery.trim() ? <p className={styles.results} role="status">{filtered.length} {filtered.length === 1 ? 'result' : 'results'} for “{deferredQuery.trim()}”</p> : null}
          {filtered.length ? <div className={styles.grid}>{filtered.map(entry => <ComponentExample key={entry.id} entry={entry} />)}</div> : <div className={styles.empty}><h2>No matching components</h2><p>Try a different name or clear the search.</p><Button size="sm" variant="secondary" onClick={() => search('')}>Clear search</Button></div>}
          </TabsContent>
        </div>
      </main>
    </Tabs>
  </motion.div>
}

const ComponentExample = memo(function ComponentExample({ entry }: { entry: GalleryEntry }) {
  const { id, title, description, Preview, wide } = entry
  return <section id={id} data-component={id} tabIndex={-1} className={`${styles.example} ${wide ? styles.wide : ''}`} aria-labelledby={`${id}-heading`}>
    <div className={styles.exampleHead}><h2 id={`${id}-heading`}>{title}</h2><p>{description}</p></div>
    <div className={styles.preview}><Preview /></div>
    <ReferenceDetails entryId={id} title={title} />
  </section>
})

function ComponentNavigation({ entries, query, address, onSearch, active, reduced, onSelect }: {
  entries: GalleryEntry[]
  query: string
  address: string
  onSearch: (value: string) => void
  active: string
  reduced: boolean
  onSelect: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
}) {
  const id = useId()
  return <div className={styles.navigation}>
    <SearchField label="Search components" placeholder="Search components" value={query} onValueChange={onSearch} />
    <LayoutGroup id={id}><nav aria-label="Component library">{entries.length === 0 ? <p className={styles.results}>No matching components.</p> : null}{galleryGroups.map(group => {
      const items = entries.filter(entry => entry.group === group)
      return items.length ? <div className={styles.group} key={group}><h2>{group}</h2><ul>{items.map(entry => <li key={entry.id}><a href={galleryHref(address, { anchor: entry.id })} aria-current={entry.id === active ? 'location' : undefined} onClick={event => onSelect(event, entry.id)}>
        {entry.id === active ? reduced ? <span className={styles.currentRow} data-nav-selection aria-hidden="true" /> : <motion.span className={styles.currentRow} data-nav-selection aria-hidden="true" layoutId="selection" initial={false} transition={motionTokens.spring.responsive} /> : null}
        {entry.title}
      </a></li>)}</ul></div> : null
    })}</nav></LayoutGroup>
  </div>
}
