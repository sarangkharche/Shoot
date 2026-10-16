import { brand } from './config'

/** The product mark. Replace its geometry when you rebrand. */
export function Mark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="3.6" fill="currentColor" />
    </svg>
  )
}

export function Wordmark({ size = 18 }: { size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: size, fontWeight: 500, letterSpacing: '-0.02em' }}>
      <Mark size={size + 2} />
      {brand.name}
    </span>
  )
}

/** The page wait indicator: the mark, pulsing. Reduced motion keeps it still. */
export function PageLoader({ label }: { label: string }) {
  return (
    <div className="page-loader" role="status" aria-label={label}>
      <Mark size={36} />
    </div>
  )
}
