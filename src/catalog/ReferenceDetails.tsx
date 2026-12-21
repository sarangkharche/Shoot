import { lazy, Suspense, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SkeletonRegion, SkeletonText } from '@/components/arc/skeleton/skeleton-shapes'
import { sitePath } from '@/lib/router'
import { getComponentReference } from './reference'
import styles from './reference.module.css'

const CodeBlock = lazy(() => import('@/components/arc/code-block/code-block').then(module => ({ default: module.CodeBlock })))

export function ReferenceDetails({ entryId, title }: { entryId: string; title: string }) {
  const [open, setOpen] = useState(false)
  return <details className={styles.reference} data-reference={entryId} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary aria-label={`Usage and code for ${title}`}><span>Usage and code</span><ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" /></summary>
    {open ? <ReferenceContent entryId={entryId} title={title} /> : null}
  </details>
}

function ReferenceContent({ entryId, title }: { entryId: string; title: string }) {
  const reference = getComponentReference(entryId)
  return <div className={styles.content}>
    <div className={styles.guidance}><h3>When to use</h3><p>{reference.usage}</p></div>
    <div className={styles.guidance}><h3>Consider instead</h3><p>{reference.alternative}</p></div>
    <div className={styles.guidance}><h3>States</h3><p>{reference.states.join(', ')}.</p></div>
    <div className={styles.guidance}><h3>Keyboard</h3><p>{reference.keyboard}</p></div>
    <div className={styles.guidance}><h3>Responsive behaviour</h3><p>{reference.responsive}</p></div>
    <div className={styles.guidance}><h3>Key props</h3>{reference.props.length ? <>
      <p className={styles.meta}>Common options. See the source for the complete API.</p>
      <dl className={styles.props} aria-label={`Key props for ${title}`}>{reference.props.map(prop => <div key={prop.name}>
        <dt><code>{prop.name}</code></dt>
        <dd><code>{prop.type}</code>{prop.default !== undefined ? <span className={styles.meta}>Default: <code>{prop.default}</code></span> : null}<p>{prop.description}</p></dd>
      </div>)}</dl>
    </> : <p>This foundation uses the existing theme roles rather than a separate component API.</p>}</div>
    <div className={styles.guidance}><h3>Source</h3><code className={styles.source}>{reference.source}</code><a className={styles.markdown} href={sitePath(`/reference/${entryId}.md`)}>Read as Markdown</a></div>
    <div className={styles.guidance}><h3>Example</h3><Suspense fallback={<SkeletonRegion label="Loading example code" className={styles.loading}><SkeletonText lineHeight={20} width="70%" /><SkeletonText lineHeight={20} width="90%" /><SkeletonText lineHeight={20} width="60%" /></SkeletonRegion>}><CodeBlock code={reference.code} filename={`${entryId}-example.tsx`} language="tsx" /></Suspense></div>
  </div>
}
