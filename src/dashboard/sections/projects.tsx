import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Badge, type BadgeTone } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { Input } from '@/components/arc/input/input'
import { SearchField } from '@/components/arc/search-field/search-field'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { Select } from '@/components/arc/select/select'
import { ProjectsSkeleton } from './skeletons'
import { SortableDataTable, type DataColumn } from '@/components/arc/sortable-data-table/sortable-data-table'
import { useToastStack } from '@/components/arc/toast-stack/toast-stack'
import type { Project, ProjectStatus } from '@/data/types'
import { dateLabel, money, number } from '../format'
import type { SectionProps } from '../types'
import { useChecklistActions } from '../checklist'
import { storageWarning } from '@/data/browser-storage'
import styles from './sections.module.css'

const tone: Record<ProjectStatus, BadgeTone> = { active: 'success', paused: 'warning', archived: 'neutral' }
const statusOptions = [{ value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }, { value: 'archived', label: 'Archived' }]
const filterOptions = [{ value: 'all', label: 'All' }, ...statusOptions]

type Row = { id: string; name: string; owner: string; status: ProjectStatus; visits: number; revenue: number; createdAt: string; open: string }
type Draft = { id: string | null; name: string; owner: string; status: ProjectStatus }

const blank = (owner: string): Draft => ({ id: null, name: '', owner, status: 'active' })

export default function Section({ data, go }: SectionProps) {
  const { projects, adapter, loading, reload } = data
  const error = data.errors.projects
  const { toast } = useToastStack()
  const { markStep } = useChecklistActions()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [draft, setDraft] = useState<Draft | null>(() => (new URLSearchParams(window.location.search).get('view') === 'new' ? blank('') : null))
  const [removing, setRemoving] = useState<Project | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [removeProblem, setRemoveProblem] = useState('')
  const draftSession = useRef(0)
  const requestedDraft = new URLSearchParams(window.location.search).get('view') === 'new'
  useEffect(() => {
    draftSession.current += 1
    setDraft(requestedDraft ? blank('') : null)
    if (requestedDraft) setProblem('')
    return () => { draftSession.current += 1 }
  }, [requestedDraft])

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return projects.filter((project) => (status === 'all' || project.status === status) && (!needle || `${project.name} ${project.owner}`.toLowerCase().includes(needle)))
  }, [projects, query, status])

  const rows: Row[] = shown.map((project) => ({ ...project, open: '' }))
  const columns: DataColumn<Row>[] = [
    { key: 'name', label: 'Project', width: '22%' },
    { key: 'owner', label: 'Owner', width: '13%' },
    { key: 'status', label: 'Status', width: '12%', render: (value) => <Badge tone={tone[value as ProjectStatus]} size="sm">{statusOptions.find((option) => option.value === value)?.label}</Badge> },
    { key: 'visits', label: 'Visits', numeric: true, width: '11%', render: (value) => number(Number(value)) },
    { key: 'revenue', label: 'Revenue', numeric: true, width: '12%', render: (value) => money(Number(value)) },
    { key: 'createdAt', label: 'Created', width: '15%', render: (value) => <span style={{ whiteSpace: 'nowrap' }}>{dateLabel(String(value))}</span> },
    {
      key: 'open', label: 'Actions', width: '15%', sortable: false, render: (_value, row) => (
        <span className={styles.row}>
          <Button variant="ghost" size="sm" onClick={() => openDraft({ id: row.id, name: row.name, owner: row.owner, status: row.status })} aria-label={`Edit ${row.name}`}>Edit</Button>
          <Button variant="ghost" size="sm" onClick={() => { setRemoveProblem(''); setRemoving(projects.find((project) => project.id === row.id) ?? null) }} aria-label={`Delete ${row.name}`}>Delete</Button>
        </span>
      ),
    },
  ]

  function openDraft(next: Draft) {
    draftSession.current += 1
    setProblem('')
    setDraft(next)
  }

  function closeDraft() {
    draftSession.current += 1
    setDraft(null)
    if (new URLSearchParams(window.location.search).get('view') === 'new') go('projects')
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!draft || busy) return
    if (!draft.name.trim()) return setProblem('Give the project a name.')
    const session = draftSession.current
    setBusy(true)
    setProblem('')
    try {
      const input = { name: draft.name.trim(), owner: draft.owner.trim() || 'Unassigned', status: draft.status }
      if (draft.id) await adapter.updateProject(draft.id, input)
      else { await adapter.createProject(input); markStep('created') }
      const warning = adapter.mode === 'demo' ? storageWarning() : ''
      toast({ id: 'project-save', type: warning ? 'warning' : 'success', title: warning ? (draft.id ? 'Project saved for this visit' : 'Project created for this visit') : (draft.id ? 'Project saved' : 'Project created'), description: warning || input.name })
      if (draftSession.current === session) closeDraft()
      reload()
    } catch (failure) {
      if (draftSession.current === session) setProblem(failure instanceof Error ? failure.message : 'The project could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!removing || busy) return
    setBusy(true)
    setRemoveProblem('')
    try {
      await adapter.removeProject(removing.id)
      const warning = adapter.mode === 'demo' ? storageWarning() : ''
      toast({ id: 'project-delete', type: warning ? 'warning' : 'success', title: warning ? 'Project removed for this visit' : 'Project deleted', description: warning || removing.name })
      setRemoving(null)
      reload()
    } catch (failure) {
      setRemoveProblem(failure instanceof Error ? failure.message : 'The project could not be deleted. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <ProjectsSkeleton />

  const create = <Button size="sm" variant="primary" onClick={() => openDraft(blank(''))}><Plus size={16} strokeWidth={1.5} aria-hidden="true" />New project</Button>

  return (
    <div className="arcdash-grid arcdash__reveal">
      <header data-skel="title" className={`ad-c-12 ${styles.intro}`}><h1>Projects</h1>{create}</header>
      <div className={`ad-c-12 ${styles.panel}`}>
        {error ? <Alert tone="danger" title="Projects could not be loaded"><span>{error}</span>{' '}<Button size="sm" variant="ghost" loading={data.refreshing} onClick={reload}>Try again</Button></Alert> : null}
        {projects.length === 0 ? (
          error ? null : <EmptyState title="No projects yet" description="Projects you create show up here." action={<Button size="sm" variant="ghost" onClick={() => openDraft(blank(''))}>Create a project</Button>} />
        ) : (
          <>
            <div data-skel="filters" className={styles.filters}>
              <SearchField label="Search projects" placeholder="Name or owner" value={query} onValueChange={setQuery} />
              <SegmentedControl label="Status" value={status} onValueChange={setStatus} options={filterOptions} />
            </div>
            {shown.length === 0 ? (
              <EmptyState title="No matching projects" description="Nothing fits these filters." action={<Button size="sm" variant="ghost" onClick={() => { setQuery(''); setStatus('all') }}>Clear filters</Button>} />
            ) : (
              <div data-skel="table" className={styles.tableWrap}><SortableDataTable<Row> rows={rows} columns={columns} rowKey="id" caption="Projects" defaultSort={{ key: 'createdAt', direction: 'desc' }} itemName={{ one: 'project', other: 'projects' }} /></div>
            )}
          </>
        )}
      </div>

      <Dialog open={draft !== null} onOpenChange={(open) => { if (!open) closeDraft() }}>
        <DialogContent title={draft?.id ? 'Edit project' : 'New project'} description="Name it, say who owns it and set its status.">
          {draft ? (
            <form className={styles.form} onSubmit={save}>
              {problem ? <Alert tone="danger" title={problem} /> : null}
              <Input label="Name" value={draft.name} disabled={busy} onChange={(event) => setDraft({ ...draft, name: event.target.value })} autoFocus />
              <Input label="Owner" value={draft.owner} disabled={busy} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} />
              <Select label="Status" value={draft.status} disabled={busy} onValueChange={(value) => setDraft({ ...draft, status: value as ProjectStatus })} options={statusOptions} />
              <div className={styles.actions}>
                <Button type="button" variant="ghost" onClick={closeDraft}>Cancel</Button>
                <Button type="submit" variant="primary" loading={busy}>{draft.id ? 'Save' : 'Create project'}</Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={removing !== null} onOpenChange={(open) => { if (!open) setRemoving(null) }}>
        <DialogContent title="Delete this project?" description={removing ? `${removing.name} will be removed. This cannot be undone.` : undefined}>
          <div className={styles.form}>
            {removeProblem ? <Alert tone="danger" title="Project could not be deleted">{removeProblem}</Alert> : null}
            <div className={styles.actions}>
              <Button variant="ghost" onClick={() => setRemoving(null)}>Cancel</Button>
              <Button variant="danger" loading={busy} onClick={remove}>Delete project</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
