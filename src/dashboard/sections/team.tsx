import { useEffect, useState, type FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Badge, type BadgeTone } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import { Input } from '@/components/arc/input/input'
import { Select } from '@/components/arc/select/select'
import { TeamSkeleton } from './skeletons'
import { SortableDataTable, type DataColumn } from '@/components/arc/sortable-data-table/sortable-data-table'
import { useToastStack } from '@/components/arc/toast-stack/toast-stack'
import type { MemberRole } from '@/data/types'
import { relative } from '../format'
import type { SectionProps } from '../types'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { markStep } from '../checklist'
import { storageWarning } from '@/data/browser-storage'
import { LoadError } from './states'
import styles from './sections.module.css'

const roles = [{ value: 'admin', label: 'Admin' }, { value: 'member', label: 'Member' }]
const tone: Record<MemberRole, BadgeTone> = { owner: 'info', admin: 'neutral', member: 'neutral' }

type Row = { id: string; name: string; email: string; role: MemberRole; lastActive: string }

export default function Section({ data, go }: SectionProps) {
  const { members, adapter, loading, reload } = data
  const { toast } = useToastStack()
  const [open, setOpen] = useState(() => new URLSearchParams(window.location.search).get('view') === 'invite')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<MemberRole>('member')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const requestedMember = new URLSearchParams(window.location.search).get('view') === 'invite'
  useEffect(() => {
    setOpen(requestedMember)
    if (requestedMember) setProblem('')
  }, [requestedMember])

  const columns: DataColumn<Row>[] = [
    { key: 'name', label: 'Person', render: (_value, row) => <span className={styles.who}><Avatar name={row.name} size="sm" /><span><span>{row.name}</span><small className={styles.muted}>{row.email}</small></span></span> },
    { key: 'role', label: 'Role', render: (value) => <Badge tone={tone[value as MemberRole]} size="sm">{String(value).replace(/^./, (letter) => letter.toUpperCase())}</Badge> },
    { key: 'lastActive', label: 'Last active', render: (value) => relative(String(value)) },
  ]

  function closeSampleMember() {
    setOpen(false)
    if (new URLSearchParams(window.location.search).get('view') === 'invite') go('team')
  }

  async function invite(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setProblem('Enter a valid email address.')
    setBusy(true)
    setProblem('')
    try {
      await adapter.inviteMember(email.trim(), role)
      markStep('invited')
      const warning = storageWarning()
      toast({ id: 'sample-member-add', type: warning ? 'warning' : 'success', title: 'Sample member added', description: warning || 'No email was sent. This only changes the sample list.' })
      closeSampleMember()
      setEmail('')
      reload()
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : 'The sample member could not be added.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <TeamSkeleton />
  if (data.errors.members) {
    return (
      <div className="ad-grid arcdash__reveal">
        <header data-skel="title" className={`ad-c-12 ${styles.intro}`}><h1>Sample team</h1></header>
        <div className="ad-c-12"><LoadError data={data} what="The sample team" error={data.errors.members} /></div>
      </div>
    )
  }


  return (
    <div className="ad-grid arcdash__reveal">
      <header data-skel="title" className={`ad-c-12 ${styles.intro}`}>
        <h1>Sample team</h1>
        <Button size="sm" variant="primary" onClick={() => { setProblem(''); setOpen(true) }}><UserPlus size={16} strokeWidth={1.5} aria-hidden="true" />Add sample member</Button>
      </header>
      <div className={`ad-c-12 ${styles.panel}`}>
        {members.length === 0 ? (
          <EmptyState title="No sample members yet" description="Add someone to explore the sample directory." action={<Button size="sm" variant="ghost" onClick={() => setOpen(true)}>Add sample member</Button>} />
        ) : (
          <div data-skel="table" className={styles.tableWrap}><SortableDataTable<Row> rows={members} columns={columns} rowKey="id" caption="Team" defaultSort={{ key: 'name', direction: 'asc' }} itemName={{ one: 'person', other: 'people' }} /></div>
        )}
      </div>

      <Dialog open={open} onOpenChange={(next) => next ? setOpen(true) : closeSampleMember()}>
        <DialogContent title="Add a sample member" description="This only changes the sample list in this browser. No email is sent and no account access is granted.">
          <form className={styles.form} onSubmit={invite}>
            {problem ? <Alert tone="danger" title={problem} /> : null}
            <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoFocus />
            <Select label="Role" value={role} onValueChange={(value) => setRole(value as MemberRole)} options={roles} />
            <div className={styles.actions}>
              <Button type="button" variant="ghost" onClick={closeSampleMember}>Cancel</Button>
              <Button type="submit" variant="primary" loading={busy}>Add sample member</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
