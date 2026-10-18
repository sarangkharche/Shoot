import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Badge } from '../badge/badge'
import styles from './announcement-pill.module.css'

export interface AnnouncementPillProps extends Omit<ComponentPropsWithoutRef<'a'>, 'children'> {
  children: ReactNode
  badge?: string
  description?: string
}

export function AnnouncementPill({ children, badge, description, className, ...props }: AnnouncementPillProps) {
  return <a {...props} className={[styles.root, className].filter(Boolean).join(' ')}>
    {badge ? <Badge className={styles.badge} tone="warning" size="sm">{badge}</Badge> : null}
    <span className={styles.copy}><span className={styles.title}>{children}</span>{description ? <><span className={styles.separator} aria-hidden="true">·</span><span className={styles.description}>{description}</span></> : null}</span>
    <span className={styles.arrow} aria-hidden="true"><ArrowUpRight size={16} strokeWidth={1.5} /></span>
  </a>
}
