import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { NotificationCenter, type NotificationItem } from '@/components/arc/notification-center/notification-center'
import { CommandPalette, type CommandItem } from '@/components/arc/command-palette/command-palette'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import { useTheme } from '@/theme/theme'
import type { Activity } from '@/data/types'
import { relative } from './format'
import type { SectionId } from './types'
import { isSectionId, sectionEntries } from './section-registry'

/** The bell. Arc keeps the read and dismissed state itself; replace `activity` with your own feed. */
export function NotificationBell({ activity }: { activity: Activity[] }): ReactNode {
  const { style } = useTheme()
  const items = useMemo<NotificationItem[]>(() => activity.map((entry) => ({
    id: entry.id, title: entry.title, description: entry.description, time: relative(entry.at), read: entry.read, tone: entry.tone,
  })), [activity])
  return <NotificationCenter notifications={items} label={style === 'studio' ? 'Sample notifications' : 'Notifications'} />
}

/** Press Cmd+K or Ctrl+K to jump to a section or create a project. */
export function Palette({ go }: { go: (id: SectionId, view?: string) => void }): ReactNode {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const items = useMemo<CommandItem[]>(() => [
    ...sectionEntries.map(({ id, label }) => ({ id: `go:${id}`, label: `Go to ${label}`, group: 'Sections', keywords: ['open', 'navigate'] })),
    { id: 'new:project', label: 'Create a project', group: 'Actions', keywords: ['add', 'new'] },
  ], [])

  function run(item: CommandItem) {
    const [kind, id] = item.id.split(/:(.*)/s)
    setOpen(false)
    if (kind === 'go' && isSectionId(id)) go(id)
    else if (kind === 'new') go('projects', 'new')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title="Command palette" description="Jump to a section or create a project. Press Esc to close.">
        <CommandPalette items={items} autoFocus placeholder="Search sections and actions" onSelect={run} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
