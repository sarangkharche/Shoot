import { useId, useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { Card } from '@/components/arc/card/card'
import { CommandPalette, type CommandItem } from '@/components/arc/command-palette/command-palette'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/arc/dialog/dialog'
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from '@/components/arc/drawer/drawer'
import { DropdownMenu } from '@/components/arc/dropdown-menu/dropdown-menu'
import { NotificationCenter, type NotificationItem } from '@/components/arc/notification-center/notification-center'
import { ResizablePanel, ResizablePanels } from '@/components/arc/resizable-panels/resizable-panels'
import { ScrollArea } from '@/components/arc/scroll-area/scroll-area'
import { ToastStack, ToastStackProvider, useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { UserMenu, type UserStatus } from '@/components/arc/user-menu/user-menu'
import type { GalleryEntry } from './types'
import preview from './preview.module.css'
import styles from './surfaces.module.css'

function CardPreview() {
  const [open, setOpen] = useState(false)
  return (
    <div className={`${preview.stack} ${preview.narrow}`}>
      <Card
        title="Project brief"
        description="A sample card with a closer look at the details."
        meta="Gallery sample"
        open={open}
        onOpenChange={setOpen}
        details={(
          <div className={preview.stack}>
            <p className={styles.copy}>Keep the key information together and open the card to read more.</p>
            <div><Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Close quick look</Button></div>
          </div>
        )}
      />
      <p className={`${preview.muted} ${styles.copy}`}>Select the card to open its quick look.</p>
    </div>
  )
}

function DialogPreview() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Open dialog</Button></DialogTrigger>
      <DialogContent title="Preview dialog" description="A focused space for a short message.">
        <div className={preview.stack}>
          <p className={styles.copy}>This is a local sample. Close it with the button or press Escape.</p>
          <div className={styles.dialogActions}><DialogClose asChild><Button variant="secondary">Close preview</Button></DialogClose></div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DrawerPreview() {
  return (
    <Drawer>
      <DrawerTrigger asChild><Button variant="secondary">Open drawer</Button></DrawerTrigger>
      <DrawerContent title="Preview drawer" description="A sample panel that opens from the side.">
        <div className={preview.stack}>
          <p className={styles.copy}>Drag the header toward the edge or use the button to close this preview.</p>
          <div><DrawerClose asChild><Button variant="secondary">Close preview</Button></DrawerClose></div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function DropdownPreview() {
  const [selected, setSelected] = useState('None')
  return (
    <div className={preview.stack}>
      <div><DropdownMenu label="Sample options" items={[
        { label: 'Grid view', onSelect: () => setSelected('Grid view') },
        { label: 'List view', onSelect: () => setSelected('List view') },
        { label: 'Reset selection', separatorBefore: true, onSelect: () => setSelected('None') },
      ]} /></div>
      <p className={`${preview.muted} ${styles.copy}`} role="status">Selected: {selected}</p>
    </div>
  )
}

const sampleCommands: CommandItem[] = [
  { id: 'sample-overview', label: 'Overview', group: 'Sample views', keywords: ['home'] },
  { id: 'sample-projects', label: 'Projects', group: 'Sample views', keywords: ['work'] },
  { id: 'sample-activity', label: 'Activity', group: 'Sample views', keywords: ['updates'] },
]

function CommandPreview() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState('None')
  return (
    <div className={preview.stack}>
      <Dialog open={open} onOpenChange={setOpen}>
        <div><DialogTrigger asChild><Button variant="secondary">Open command preview</Button></DialogTrigger></div>
        <DialogContent title="Sample commands" description="Choose a result to update the preview selection.">
          {open && <CommandPalette
            items={sampleCommands}
            autoFocus
            label="Find a sample command"
            placeholder="Search sample commands"
            onSelect={(item) => { setSelected(item.label); setOpen(false) }}
            onClose={() => setOpen(false)}
          />}
        </DialogContent>
      </Dialog>
      <p className={`${preview.muted} ${styles.copy}`} role="status">Selected sample: {selected}</p>
    </div>
  )
}

const sampleNotifications: NotificationItem[] = [
  { id: 'sample-review', title: 'Review notes updated', description: 'These sample notes are ready to read.', time: '2 min ago' },
  { id: 'sample-task', title: 'Sample task completed', description: 'A sample completion update for this preview.', time: '10 min ago', tone: 'success' },
  { id: 'sample-reminder', title: 'Preview reminder', description: 'You can mark this sample unread or dismiss it.', time: '1 hour ago', read: true },
]

function NotificationPreview() {
  const [items, setItems] = useState<NotificationItem[]>(sampleNotifications)
  const unread = items.filter((item) => !item.read).length
  return (
    <div className={preview.stack}>
      <div className={preview.row}>
        <NotificationCenter
          label="Sample notifications"
          notifications={items}
          onReadChange={(item, read) => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read } : entry))}
          onDismiss={(item) => setItems((current) => current.filter((entry) => entry.id !== item.id))}
          empty={{ title: 'No sample updates', body: 'Reset the updates to try this preview again.' }}
        />
        <Button variant="ghost" size="sm" onClick={() => setItems(sampleNotifications.map((item) => ({ ...item })))}>Reset updates</Button>
      </div>
      <p className={`${preview.muted} ${styles.copy}`} role="status">{items.length} sample updates. {unread} unread.</p>
    </div>
  )
}

function ToastPreviewContent() {
  const { toast, update, dismiss, count } = useToastStack()
  const [loading, setLoading] = useState(false)
  const taskId = 'sample-task'

  function startTask() {
    toast({ id: taskId, type: 'loading', title: 'Preparing sample export', description: 'Choose Complete or Fail to try the next state.', action: undefined })
    setLoading(true)
  }

  function failTask() {
    toast({
      id: taskId,
      type: 'error',
      title: 'Sample export failed',
      description: 'Your sample data is unchanged.',
      duration: Infinity,
      action: {
        label: 'Retry',
        onClick: (id) => {
          update(id, { type: 'loading', title: 'Preparing sample export', description: 'Choose Complete or Fail to try the next state.', action: undefined })
          setLoading(true)
        },
      },
    })
    setLoading(false)
  }

  return (
    <div className={preview.stack}>
      <div className={preview.row} role="group" aria-label="Toast types">
        <Button variant="secondary" size="sm" onClick={() => toast({ id: 'sample-success', type: 'success', title: 'Project saved' })}>Success</Button>
        <Button variant="secondary" size="sm" onClick={() => toast({ id: 'sample-info', type: 'info', title: 'You’re viewing sample data', description: 'Changes in this preview stay here.' })}>Info</Button>
        <Button variant="secondary" size="sm" onClick={() => toast({ id: 'sample-warning', type: 'warning', title: 'Changes stay in this visit', description: 'Browser storage is unavailable in this example.' })}>Warning</Button>
        <Button variant="secondary" size="sm" onClick={failTask}>Error</Button>
        <Button variant="secondary" size="sm" onClick={startTask} disabled={loading}>Loading</Button>
      </div>
      <div className={preview.row}>
        <Button variant="ghost" size="sm" disabled={!loading} onClick={() => {
          toast({ id: taskId, type: 'success', title: 'Sample export ready', description: 'This preview doesn’t create a file.', action: undefined })
          setLoading(false)
        }}>Complete</Button>
        <Button variant="ghost" size="sm" disabled={!loading} onClick={failTask}>Fail</Button>
        <Button variant="ghost" size="sm" disabled={count === 0} onClick={() => { dismiss(); setLoading(false) }}>Clear toasts</Button>
      </div>
      <div className={styles.toastStage}>
        <p className={`${preview.muted} ${styles.copy} ${styles.toastHint}`}>{count === 0 ? 'Try a message above.' : `${count} sample ${count === 1 ? 'message' : 'messages'}.${count > 1 ? ' Hover, tap or focus to expand.' : ''}`}</p>
        <ToastStack contained position="bottom-center" visibleToasts={3} hotkey={false} label="Sample toast messages" />
      </div>
      <p className={`${preview.muted} ${styles.copy}`}>Local examples only. Loading and retry states advance when you choose an action.</p>
    </div>
  )
}

function ToastPreview() {
  return <ToastStackProvider><ToastPreviewContent /></ToastStackProvider>
}

function UserMenuPreview() {
  const [status, setStatus] = useState<UserStatus>('available')
  const [result, setResult] = useState('Selections stay in this sample.')
  function reset(message: string) {
    setStatus('available')
    setResult(message)
  }
  return (
    <div className={preview.stack}>
      <div><UserMenu
        user={{ name: 'Sample visitor', email: 'sample@example.test', plan: 'Sample' }}
        showName
        align="start"
        showTheme={false}
        status={status}
        onStatusChange={(next) => { setStatus(next); setResult(`Sample status: ${next}.`) }}
        items={[
          { label: 'View sample profile', onSelect: () => setResult('Sample profile selected.') },
          { label: 'Reset preview', onSelect: () => reset('Sample menu reset.') },
        ]}
        onSignOut={() => reset('Sample menu reset. No account was signed out.')}
      /></div>
      <p className={`${preview.muted} ${styles.copy}`} role="status">{result}</p>
    </div>
  )
}

function ResizablePreview() {
  const id = useId()
  return (
    <div className={preview.stack}>
      <div className={styles.panels}>
        <ResizablePanels label="Sample split view">
          <ResizablePanel id={`${id}-outline`} label="Sample outline" defaultSize={40} minSize={80} maxSize={320} collapsible>
            <div className={styles.pane}>
              <h3 className={styles.paneTitle}>Outline</h3>
              <p className={styles.paneCopy}>A resizable pane.</p>
            </div>
          </ResizablePanel>
          <ResizablePanel id={`${id}-details`} label="Sample details" defaultSize={60} minSize={112}>
            <div className={styles.pane}>
              <h3 className={styles.paneTitle}>Details</h3>
              <p className={styles.paneCopy}>Drag the divider or focus it and press the arrow keys to resize.</p>
            </div>
          </ResizablePanel>
        </ResizablePanels>
      </div>
      <p className={`${preview.muted} ${styles.copy}`}>Press Enter on the divider to hide or restore the outline.</p>
    </div>
  )
}

const sampleResources = ['Research notes', 'Project brief', 'Design review', 'Prototype', 'Writing', 'Illustrations', 'Final review', 'Release notes', 'Archive']

function ScrollPreview() {
  return (
    <div className={preview.stack}>
      <ScrollArea label="Sample scroll area" className={styles.scrollFrame} maxHeight={220} viewportStyle={{ height: 220 }} scrollbars="always">
        <ul className={styles.scrollList}>
          {sampleResources.map((title, index) => <li key={title} className={styles.scrollItem}>
            <span className={styles.scrollTitle}>{title}</span>
            <span className={preview.muted}>Sample item {index + 1}</span>
          </li>)}
        </ul>
      </ScrollArea>
      <p className={`${preview.muted} ${styles.copy}`}>Scroll with the pointer or focus the list and use the arrow keys.</p>
    </div>
  )
}

export const surfaceEntries: GalleryEntry[] = [
  { id: 'card', title: 'Card', group: 'Data display', description: 'Open a card for a closer look at its content.', Preview: CardPreview },
  { id: 'dialog', title: 'Dialog', group: 'Overlays', description: 'Open and close a focused modal.', Preview: DialogPreview },
  { id: 'drawer', title: 'Drawer', group: 'Overlays', description: 'Open a side panel and drag it closed.', Preview: DrawerPreview },
  { id: 'dropdown-menu', title: 'Dropdown menu', group: 'Overlays', description: 'Choose an option and see the current selection.', Preview: DropdownPreview },
  { id: 'command-palette', title: 'Command palette', group: 'Overlays', description: 'Search sample commands with the keyboard or pointer.', Preview: CommandPreview },
  { id: 'notification-center', title: 'Notification center', group: 'Feedback', description: 'Read, filter and dismiss a set of sample updates.', Preview: NotificationPreview },
  { id: 'toast-stack', title: 'Toast stack', group: 'Feedback', description: 'Try success, information, warning, error and loading messages with a sample retry.', Preview: ToastPreview, wide: true },
  { id: 'user-menu', title: 'User menu', group: 'Navigation', description: 'Explore a sample profile menu and change its presence status.', Preview: UserMenuPreview },
  { id: 'resizable-panels', title: 'Resizable panels', group: 'Layout', description: 'Resize two panes with a draggable keyboard accessible divider.', Preview: ResizablePreview, wide: true },
  { id: 'scroll-area', title: 'Scroll area', group: 'Layout', description: 'Scroll a bounded list with native keyboard and pointer controls.', Preview: ScrollPreview },
]
