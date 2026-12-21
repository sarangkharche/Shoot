import { lazy, Suspense, useEffect, useId, useMemo, useState } from 'react'
import { sitePath } from '@/lib/router'
import type { ReactNode } from 'react'
import { ChevronDown, Plus, type LucideIcon } from 'lucide-react'
import { LayoutGroup, motion } from 'motion/react'
import { ResizablePanel, ResizablePanels } from '@/components/arc/resizable-panels/resizable-panels'
import { UserMenu } from '@/components/arc/user-menu/user-menu'
import { ToastStack, ToastStackProvider, useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { LoadBoundary } from '@/components/LoadBoundary'
import { Button } from '@/components/arc/button/button'
import { motionTokens } from '@/components/arc/motion-tokens'
import { Mark, Wordmark } from '@/brand/brand'
import { useAuth } from '@/auth/auth'
import { createAdapter } from '@/data/create-adapter'
import { useShootData } from '@/data/use-shoot-data'
import { useTheme } from '@/theme/theme'
import { useReducedMotionPreference } from '@/lib/use-reduced-motion'
import { NoticeRibbon, type RibbonNotice } from './Banner'
import { NotificationBell, Palette } from './shell-extras'
import { PhoneTabs } from './PhoneTabs'
import { sectionEntries, sectionRegistry } from './section-registry'
import { useDashboardLocation } from './navigation'
import type { SectionId, SectionProps } from './types'
import { useChecklistActions } from './checklist'
import { usePhone } from './use-phone'
import '@/theme/arc-scope.css'
import '@/theme/dashboard.css'

const sections = Object.fromEntries(sectionEntries.map(({ id, load }) => [id, lazy(load)])) as Record<SectionId, ReturnType<typeof lazy<(props: SectionProps) => ReactNode>>>

type NavItem = { id: SectionId; view?: string; label: string; icon: LucideIcon; children?: NavItem[] }

export const navItems: NavItem[] = sectionEntries.map(({ id, label, icon, children }) => ({ id, label, icon, children: children?.map((child) => ({ id, ...child })) }))

function noticeDismissed(key: string) {
  try { return window.localStorage.getItem(key) === '1' } catch { return false }
}

function DashboardContent() {
  const { user, signOut, demo } = useAuth()
  const { theme, setTheme, style, preference, setPreference } = useTheme()
  const { markStep } = useChecklistActions()
  const studio = style === 'studio'
  const studioSite = __SHOOT_SITE__ && studio
  const adapter = useMemo(() => createAdapter(user, studioSite), [user, studioSite])
  const data = useShootData(adapter)
  const phone = usePhone()
  const reducedMotion = useReducedMotionPreference()
  const navigationId = useId()
  const { section, view, go } = useDashboardLocation()
  const { toast } = useToastStack()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const noticeKey = studio ? 'shoot-demo-notice-closed:studio' : 'shoot-demo-notice-closed'
  const [closedNotices, setClosedNotices] = useState(() => ({
    'shoot-demo-notice-closed': noticeDismissed('shoot-demo-notice-closed'),
    'shoot-demo-notice-closed:studio': noticeDismissed('shoot-demo-notice-closed:studio'),
  }))
  const noticeClosed = closedNotices[noticeKey]

  // Once the first screen is up, fetch the other sections' code in the background, so moving between them never waits.
  useEffect(() => {
    const warm = () => sectionEntries.forEach(({ load }) => { void load().catch(() => { /* A visit can retry a failed background request. */ }) })
    if (typeof window.requestIdleCallback === 'function') { const id = window.requestIdleCallback(warm); return () => window.cancelIdleCallback(id) }
    const id = window.setTimeout(warm, 400)
    return () => window.clearTimeout(id)
  }, [])

  // The dashboard's type scale applies only while it is on screen.
  useEffect(() => {
    document.documentElement.classList.add('arcdash-app')
    return () => document.documentElement.classList.remove('arcdash-app')
  }, [])

  async function leave() {
    try { await signOut() }
    catch (failure) { toast({ id: 'sign-out', type: 'error', title: 'Could not sign out', description: failure instanceof Error ? failure.message : 'Try signing out again.', duration: Infinity }) }
  }

  function closeNotice() {
    setClosedNotices(current => ({ ...current, [noticeKey]: true }))
    try { window.localStorage.setItem(noticeKey, '1') } catch { /* It returns on the next visit. */ }
  }

  const View = sections[section]
  const Skeleton = sectionRegistry[section].skeleton
  const isActive = (item: NavItem) => !item.children && item.id === section && (item.view ? item.view === view : !view)
  const holdsActive = (item: NavItem) => Boolean(item.children?.some(isActive))

  const renderItem = (item: NavItem, sub = false): ReactNode => {
    const Icon = item.icon
    const key = `${item.id}:${item.view ?? item.label}`
    if (!item.children) {
      const active = isActive(item)
      return (
        <li key={key} className={sub ? 'arcdash__sub' : undefined}>
          <button type="button" data-active={active || undefined} aria-current={active ? 'page' : undefined} onClick={() => go(item.id, item.view ?? '')}>
            {active ? reducedMotion
              ? <span className="arcdash__selection" aria-hidden="true" />
              : <motion.span className="arcdash__selection" layoutId="selection" initial={false} transition={motionTokens.spring.responsive} aria-hidden="true" />
              : null}
            {sub ? null : <Icon size={16} strokeWidth={1.5} aria-hidden="true" />}
            <span>{item.label}</span>
          </button>
        </li>
      )
    }
    const holds = holdsActive(item)
    const expanded = openGroups[item.label] ?? holds
    return (
      <li key={key} data-group>
        <button type="button" data-parent={holds || undefined} aria-expanded={expanded} aria-controls={`nav-${item.label}`} onClick={() => setOpenGroups((current) => ({ ...current, [item.label]: !expanded }))}>
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{item.label}</span>
          <ChevronDown className="arcdash__chevron" data-open={expanded || undefined} size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <div id={`nav-${item.label}`} className="arcdash__kids" data-open={expanded || undefined} inert={!expanded}>
          <ul>{item.children.map((child) => renderItem(child, true))}</ul>
        </div>
      </li>
    )
  }

  const notices: RibbonNotice[] = []
  if (data.error) {
    notices.push({ id: 'error', tone: 'error', children: <>Some data could not be loaded. <button type="button" className="ad-link" disabled={data.refreshing} aria-busy={data.refreshing || undefined} onClick={data.reload}>{data.refreshing ? 'Trying again…' : 'Try again'}</button></> })
  }
  if (demo && !noticeClosed) {
    notices.push({ id: 'demo', tone: studio ? 'info' : 'warning', children: studio
      ? <>Demo edits stay in this browser. <a className="ad-link" href={sitePath('/#connect')}>Optional Supabase setup</a></>
      : <>You are looking at demo data. Add your Supabase keys to <code>.env</code> to save to your own project.</> })
  }

  const name = data.profile?.displayName || user?.name || 'You'
  const nav = (
    <LayoutGroup id={navigationId}><motion.nav layoutScroll className="arcdash__nav" aria-label="Dashboard">
      <p className="arcdash__brand"><Mark size={22} /></p>
      <Button className="arcdash__new" variant="ghost" size="sm" onClick={() => go('projects', 'new')}><Plus size={16} strokeWidth={1.5} aria-hidden="true" />New project</Button>
      <ul className="arcdash__list">{navItems.map((item) => renderItem(item))}</ul>
    </motion.nav></LayoutGroup>
  )

  const main = (
    <div className="arcdash__main">
      {notices.length > 0 ? <NoticeRibbon notices={notices} onClose={demo && !noticeClosed ? closeNotice : undefined} /> : null}
      <header className="arcdash__bar">
        {phone ? <p className="arcdash__brand"><Wordmark size={16} /></p> : <span />}
        <div className="arcdash__tools">
          <NotificationBell activity={data.activity} />
          <UserMenu
            user={{ name, email: user?.email ?? '', plan: demo ? 'Demo' : 'Member' }}
            theme={studio ? preference : theme}
            onThemeChange={next => {
              if (!studio) return setTheme(next === 'dark' ? 'dark' : 'light')
              setPreference(next)
              if (next !== preference) markStep('appearance')
            }}
            items={[{ label: 'Settings', onSelect: () => go('settings') }, { label: 'Team', onSelect: () => go('team') }]}
            onSignOut={leave}
          />
        </div>
      </header>
      <main className="arcdash__content" id="shoot-content">
        <LoadBoundary label={sectionRegistry[section].label} resetKey={`${section}:${view}`}>
          <Suspense fallback={<Skeleton />}>
            <View key={section} data={data} go={go} />
          </Suspense>
        </LoadBoundary>
      </main>
    </div>
  )

  return (
      <div className={`arcdash${phone ? ' arcdash--phone' : ''}`}>
        <a className="arcdash__skip" href="#shoot-content">Skip to content</a>
        <ResizablePanels label="Dashboard layout" className="arcdash__layout">
          <ResizablePanel id="nav" label="Navigation" className="arcdash__navigation-pane" defaultSize={17} minSize={208} maxSize={340} collapsible>{nav}</ResizablePanel>
          <ResizablePanel id="main" label="Content" className="arcdash__content-pane" defaultSize={83}>{main}</ResizablePanel>
        </ResizablePanels>
        {phone ? <PhoneTabs section={section} go={go} onSignOut={leave} /> : null}
        <Palette go={go} />
        <ToastStack />
      </div>
  )
}

export default function Dashboard() {
  return <ToastStackProvider><DashboardContent /></ToastStackProvider>
}
