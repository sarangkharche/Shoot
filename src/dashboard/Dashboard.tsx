import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { BarChart3, ChevronDown, FolderKanban, KeyRound, LayoutDashboard, Palette as PaletteIcon, Plus, Settings as SettingsIcon, UserRound, Users, type LucideIcon } from 'lucide-react'
import { ResizablePanel, ResizablePanels } from '@/components/arc/resizable-panels/resizable-panels'
import { UserMenu } from '@/components/arc/user-menu/user-menu'
import { ToastStack, ToastStackProvider } from '@/components/arc/toast-stack/toast-stack'
import { Button } from '@/components/arc/button/button'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { Wordmark } from '@/brand/brand'
import { useAuth } from '@/auth/auth'
import { createAdapter } from '@/data/create-adapter'
import { useShootData } from '@/data/use-shoot-data'
import { useTheme } from '@/theme/theme'
import { NoticeRibbon, type RibbonNotice } from './Banner'
import { NotificationBell, Palette } from './shell-extras'
import { PhoneTabs } from './PhoneTabs'
import type { SectionId, SectionProps } from './types'
import { usePhone } from './use-phone'
import '@/theme/arc-scope.css'
import '@/theme/dashboard.css'

const sections: Record<SectionId, ReturnType<typeof lazy<(props: SectionProps) => ReactNode>>> = {
  overview: lazy(() => import('./sections/overview') as never),
  projects: lazy(() => import('./sections/projects') as never),
  analytics: lazy(() => import('./sections/analytics') as never),
  team: lazy(() => import('./sections/team') as never),
  settings: lazy(() => import('./sections/settings') as never),
}

type NavItem = { id: SectionId; view?: string; label: string; icon: LucideIcon; children?: NavItem[] }

export const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'team', label: 'Team', icon: Users },
  {
    id: 'settings', label: 'Settings', icon: SettingsIcon, children: [
      { id: 'settings', view: 'profile', label: 'Profile', icon: UserRound },
      { id: 'settings', view: 'password', label: 'Password', icon: KeyRound },
      { id: 'settings', view: 'appearance', label: 'Appearance', icon: PaletteIcon },
    ],
  },
]

const isSectionId = (value: string): value is SectionId => Object.hasOwn(sections, value)
const noticeKey = 'shoot-demo-notice-closed'

function startingSection(): SectionId {
  const wanted = new URLSearchParams(window.location.search).get('section') ?? ''
  return isSectionId(wanted) ? wanted : 'overview'
}

export default function Dashboard() {
  const { user, signOut, demo } = useAuth()
  const { theme, setTheme } = useTheme()
  const adapter = useMemo(() => createAdapter(user), [user])
  const data = useShootData(adapter)
  const phone = usePhone()
  const [section, setSection] = useState<SectionId>(startingSection)
  const [view, setView] = useState(() => new URLSearchParams(window.location.search).get('view') ?? '')
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [noticeClosed, setNoticeClosed] = useState(() => {
    try { return window.localStorage.getItem(noticeKey) === '1' } catch { return false }
  })

  // The dashboard's type scale applies only while it is on screen.
  useEffect(() => {
    document.documentElement.classList.add('arcdash-app')
    return () => document.documentElement.classList.remove('arcdash-app')
  }, [])

  function go(next: SectionId, nextView = '') {
    setSection(next)
    setView(nextView)
    const url = new URL(window.location.href)
    url.searchParams.set('section', next)
    if (nextView) url.searchParams.set('view', nextView)
    else url.searchParams.delete('view')
    window.history.replaceState(null, '', url)
  }

  function closeNotice() {
    setNoticeClosed(true)
    try { window.localStorage.setItem(noticeKey, '1') } catch { /* It returns on the next visit. */ }
  }

  const View = sections[section]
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
    notices.push({ id: 'error', tone: 'error', children: <>Some figures could not be loaded. <button type="button" className="ad-link" onClick={data.reload}>Try again</button></> })
  }
  if (demo && !noticeClosed) {
    notices.push({ id: 'demo', tone: 'warning', children: <>You are looking at demo data. Add your Supabase keys to <code>.env</code> to save to your own project.</> })
  }

  const name = user?.name ?? 'You'
  const nav = (
    <nav className="arcdash__nav" aria-label="Dashboard">
      <p className="arcdash__brand"><Wordmark size={16} /></p>
      <Button className="arcdash__new" variant="ghost" size="sm" onClick={() => go('projects', 'new')}><Plus size={16} strokeWidth={1.5} aria-hidden="true" />New project</Button>
      <ul className="arcdash__list">{navItems.map((item) => renderItem(item))}</ul>
    </nav>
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
            theme={theme}
            onThemeChange={(next) => setTheme(next === 'dark' ? 'dark' : 'light')}
            items={[{ label: 'Settings', onSelect: () => go('settings') }, { label: 'Team', onSelect: () => go('team') }]}
            onSignOut={signOut}
          />
        </div>
      </header>
      <main className="arcdash__content" id="shoot-content">
        <Suspense fallback={<div className="arcdash__loading"><Skeleton label="Loading" lines={6} /></div>}>
          <View key={`${section}:${view}`} data={data} go={go} />
        </Suspense>
      </main>
    </div>
  )

  return (
    <ToastStackProvider>
      <div className={`arcdash${phone ? ' arcdash--phone' : ''}`}>
        {phone ? (
          <div className="arcdash__layout arcdash__layout--stack">{main}</div>
        ) : (
          <ResizablePanels label="Dashboard layout" className="arcdash__layout">
            <ResizablePanel id="nav" label="Navigation" defaultSize={17} minSize={208} maxSize={340} collapsible>{nav}</ResizablePanel>
            <ResizablePanel id="main" label="Content" defaultSize={83}>{main}</ResizablePanel>
          </ResizablePanels>
        )}
        {phone ? <PhoneTabs section={section} go={go} onSignOut={signOut} /> : null}
        <Palette projects={data.projects} go={go} />
        <ToastStack />
      </div>
    </ToastStackProvider>
  )
}
