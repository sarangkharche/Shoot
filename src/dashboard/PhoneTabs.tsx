import { useState } from 'react'
import { BarChart3, FolderKanban, LayoutDashboard, Menu, type LucideIcon } from 'lucide-react'
import { Drawer, DrawerContent } from '@/components/arc/drawer/drawer'
import type { SectionId } from './types'

type Go = (id: SectionId, view?: string) => void

/** The phone's bottom bar. Home, Projects and Analytics stay in reach; everything else is under More. */
export function PhoneTabs({ section, go, onSignOut }: { section: SectionId; go: Go; onSignOut: () => Promise<void> }) {
  const [more, setMore] = useState(false)
  const current = section === 'overview' ? 'home' : section === 'projects' ? 'projects' : section === 'analytics' ? 'analytics' : 'more'
  const pick = (run: () => void) => { setMore(false); run() }

  const tabs: Array<{ id: string; label: string; icon: LucideIcon; run: () => void }> = [
    { id: 'home', label: 'Home', icon: LayoutDashboard, run: () => go('overview') },
    { id: 'projects', label: 'Projects', icon: FolderKanban, run: () => go('projects') },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, run: () => go('analytics') },
    { id: 'more', label: 'More', icon: Menu, run: () => setMore(true) },
  ]
  const moreItems: Array<{ label: string; run: () => void; warn?: boolean }> = [
    { label: 'Team', run: () => go('team') },
    { label: 'Settings', run: () => go('settings') },
    { label: 'Sign out', run: () => void onSignOut(), warn: true },
  ]

  return (
    <>
      <nav className="arcdash__tabs" aria-label="Dashboard">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button key={tab.id} type="button" className="arcdash__tab" aria-current={tab.id === current ? 'page' : undefined} onClick={tab.run}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>
      <Drawer open={more} onOpenChange={setMore}>
        <DrawerContent title="More" side="bottom">
          <ul className="arcdash__more">
            {moreItems.map((item) => (
              <li key={item.label}>
                <button type="button" data-warn={item.warn || undefined} onClick={() => pick(item.run)}><span>{item.label}</span></button>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </>
  )
}
