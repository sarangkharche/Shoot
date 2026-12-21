import { useState, type ReactNode } from 'react'
import { AlertTriangle, Info, ChevronLeft, ChevronRight, CircleAlert, X } from 'lucide-react'

// Page-level message at the top of the screen. Warning asks for an action, error needs attention now.
// The action is a link inside the sentence. One notice keeps this ribbon exactly as it is.
export function Banner({ tone, children }: { tone: 'warning' | 'error'; children: ReactNode }) {
  const Icon = tone === 'error' ? CircleAlert : AlertTriangle
  return (
    <div className={`ad-banner ad-banner--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className="ad-banner__mark" size={16} strokeWidth={1.5} aria-hidden="true" />
      <p>{children}</p>
    </div>
  )
}

export type RibbonNotice = {
  id: string
  tone: 'warning' | 'error' | 'info'
  children: ReactNode
}

function Mark({ tone }: { tone: RibbonNotice['tone'] }) {
  const Icon = tone === 'info' ? Info : tone === 'error' ? CircleAlert : AlertTriangle
  return <Icon className="ad-banner__mark" size={16} strokeWidth={1.5} aria-hidden="true" />
}

/** The same clear ribbon. Arrows move between notices. The cross hides it for now. */
export function NoticeRibbon({ notices, onClose }: { notices: RibbonNotice[]; onClose?: () => void }) {
  const [index, setIndex] = useState(0)
  const count = notices.length
  if (count === 0) return null
  const current = ((index % count) + count) % count
  const notice = notices[current]
  if (!notice) return null
  const several = count > 1
  if (!several && !onClose && notice.tone !== 'info') return <Banner tone={notice.tone}>{notice.children}</Banner>

  const show = (next: number) => setIndex(((next % count) + count) % count)

  return (
    <div className={`ad-banner ad-banner--${notice.tone}`} role="region" aria-roledescription={several ? 'carousel' : undefined} aria-label="Notifications">
      <Mark tone={notice.tone} />
      <p aria-live="polite">{notice.children}</p>
      <div className="ad-banner__pager">
        {several ? (
          <>
            <button type="button" className="ad-banner__step" aria-label="Previous notification" onClick={() => show(current - 1)}>
              <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button type="button" className="ad-banner__step" aria-label="Next notification" onClick={() => show(current + 1)}>
              <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </>
        ) : null}
        {onClose ? (
          <button type="button" className="ad-banner__step" aria-label="Close reminder" onClick={onClose}>
            <X size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
