import { Check } from 'lucide-react'
import { Button } from '@/components/arc/button/button'
import { brand } from '@/brand/config'
import { dismissChecklist, useChecklist } from '../checklist'
import type { SectionProps } from '../types'
import styles from './sections.module.css'

/** Three steps to a working setup. Hidden once dismissed or finished. Height is fixed so the skeleton can match it. */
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
      <ul>
        {steps.map((step) => (
          <li key={step.id} data-done={step.done || undefined}>
            <span className={styles.tick} aria-hidden="true">{step.done ? <Check size={12} strokeWidth={2} /> : null}</span>
            <span className={styles.grow}><span>{step.label}</span></span>
            {step.done ? <small>Done</small> : <Button size="sm" variant="ghost" onClick={actions[step.id].run}>{actions[step.id].label}</Button>}
          </li>
        ))}
      </ul>
    </section>
  )
}
