import { useState } from 'react'
import { Menu, type LucideIcon } from 'lucide-react'
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/arc/drawer/drawer'
import type { SectionId } from './types'
import { sectionEntries, sectionRegistry } from './section-registry'

type Go = (id: SectionId, view?: string) => void

/** The phone's bottom bar. Home, Projects and Analytics stay in reach; everything else is under More. */
export function PhoneTabs({ section, go, onSignOut }: { section: SectionId; go: Go; onSignOut: () => Promise<void> }) {
  const [more, setMore] = useState(false)
  const current = sectionRegistry[section].mobile === 'tab' ? section : 'more'
  const pick = (run: () => void) => { setMore(false); run() }

  const tabs: Array<{ id: string; label: string; icon: LucideIcon; run: () => void }> = [
    ...sectionEntries.filter((entry) => entry.mobile === 'tab').map(({ id, label, mobileLabel, icon }) => ({ id, label: mobileLabel ?? label, icon, run: () => go(id) })),
    { id: 'more', label: 'More', icon: Menu, run: () => setMore(true) },
  ]
  const moreItems: Array<{ label: string; run: () => void; warn?: boolean }> = [
    ...sectionEntries.filter((entry) => entry.mobile === 'more').map(({ id, label }) => ({ label, run: () => go(id) })),
    { label: 'Sign out', run: () => void onSignOut(), warn: true },
  ]

  return (
    <Drawer open={more} onOpenChange={setMore}>
      <nav className="arcdash__tabs" aria-label="Dashboard">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const control = (
            <button key={tab.id} type="button" className="arcdash__tab" aria-current={tab.id === current ? 'page' : undefined} onClick={tab.run}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          )
          return tab.id === 'more' ? <DrawerTrigger key={tab.id} asChild>{control}</DrawerTrigger> : control
        })}
      </nav>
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
  )
}
