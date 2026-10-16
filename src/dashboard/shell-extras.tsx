import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { NotificationCenter, type NotificationItem } from '@/components/arc/notification-center/notification-center'
import { CommandPalette, type CommandItem } from '@/components/arc/command-palette/command-palette'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import type { Activity, Project } from '@/data/types'
import { relative } from './format'
import type { SectionId } from './types'

const sectionNames: Record<SectionId, string> = { overview: 'Overview', projects: 'Projects', analytics: 'Analytics', team: 'Team', settings: 'Settings' }
const sectionIds = Object.keys(sectionNames) as SectionId[]

/** The bell. Arc keeps the read and dismissed state itself; replace `activity` with your own feed. */
export function NotificationBell({ activity }: { activity: Activity[] }): ReactNode {
  const items = useMemo<NotificationItem[]>(() => activity.map((entry) => ({
    id: entry.id, title: entry.title, description: entry.description, time: relative(entry.at), read: entry.read, tone: entry.tone,
  })), [activity])
  return <NotificationCenter notifications={items} label="Notifications" />
}

/** Press Cmd+K or Ctrl+K to jump to a section or a project. */
export function Palette({ projects, go }: { projects: Project[]; go: (id: SectionId, view?: string) => void }): ReactNode {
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
    ...sectionIds.map((id) => ({ id: `go:${id}`, label: `Go to ${sectionNames[id]}`, group: 'Sections', keywords: ['open', 'navigate'] })),
    { id: 'new:project', label: 'Create a project', group: 'Actions', keywords: ['add', 'new'] },
    ...projects.slice(0, 12).map((project) => ({ id: `project:${project.id}`, label: project.name, description: `Owned by ${project.owner}`, group: 'Projects', keywords: [project.status, project.owner] })),
  ], [projects])

  function run(item: CommandItem) {
    const [kind, id] = item.id.split(/:(.*)/s)
    setOpen(false)
    if (kind === 'go') go(id as SectionId)
    else go('projects', kind === 'new' ? 'new' : '')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title="Command palette" description="Jump to a section or a project. Press Esc to close.">
        <CommandPalette items={items} autoFocus placeholder="Search sections and projects" onSelect={run} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
