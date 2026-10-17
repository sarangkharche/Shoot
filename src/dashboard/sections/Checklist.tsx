import { Button } from '@/components/arc/button/button'
import { TaskRows } from '@/components/arc/task-rows/task-rows'
import { brand } from '@/brand/config'
import { dismissChecklist, useChecklist } from '../checklist'
import type { SectionProps } from '../types'
import styles from './sections.module.css'

/** Three setup milestones, updated only by confirmed actions. */
export function Checklist({ go, data }: { go: SectionProps['go']; data?: SectionProps['data'] }) {
  const { steps, visible } = useChecklist(data)
  if (!visible) return null
  const actions: Record<string, { label: string; run: () => void }> = {
    connect: { label: 'See how', run: () => window.open(new URL('#connect-supabase', brand.docsUrl).href, '_blank', 'noopener') },
    project: { label: 'Create', run: () => go('projects', 'new') },
    invite: { label: 'Add', run: () => go('team', 'invite') },
  }
  return (
    <section data-skel="checklist" className={`ad-c-12 ${styles.checklist}`} aria-label="Get started">
      <div className={styles.checklistHead}>
        <h2>Get started</h2>
        <Button size="sm" variant="ghost" onClick={dismissChecklist}>Dismiss</Button>
      </div>
      <TaskRows label="Setup tasks" rows={steps.map((step) => ({
        id: step.id,
        label: step.label,
        status: step.done ? 'completed' : 'pending',
        action: step.done ? undefined : <Button size="sm" variant="ghost" onClick={actions[step.id].run}>{actions[step.id].label}</Button>,
      }))} />
    </section>
  )
}
