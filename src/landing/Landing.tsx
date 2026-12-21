import { lazy, Suspense, useState } from 'react'
import { KeyRound, Palette, Timer, type LucideIcon } from 'lucide-react'
import { AnnouncementPill } from '@/components/arc/announcement-pill/announcement-pill'
import { Button } from '@/components/arc/button/button'
import { CodeBlock } from '@/components/arc/code-block/code-block'
import { LoadBoundary } from '@/components/LoadBoundary'
import { OverviewSkeleton } from '@/dashboard/sections/skeletons'
import '@/theme/dashboard.css'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { Wordmark } from '@/brand/brand'
import { brand } from '@/brand/config'
import { Alert } from '@/components/arc/alert/alert'
import { useAuth } from '@/auth/auth'
import { Link, type Route } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import { StyleSwitch } from '@/theme/StyleSwitch'
import { ProductNavigation } from './ProductNavigation'
import './landing.css'
import { Setup, StudioCaption, StudioFooter, StudioHeader, StudioIntro } from './StudioLanding'

const repo = brand.repositoryUrl
const DashboardPreview = lazy(() => import('./DashboardPreview'))

const benefits: Array<{ icon: LucideIcon; title: string; body: string }> = [
  { icon: Timer, title: 'Start in demo mode', body: 'Clone, install and run. No keys needed.' },
  { icon: KeyRound, title: 'Real sign-in', body: 'Connect your Supabase project with its URL and public key.' },
  { icon: Palette, title: 'Yours to change', body: 'One file for colours. One adapter for data.' },
]

const included = ['Overview', 'Projects', 'Analytics', 'Team', 'Settings', 'Sign-in and sign-up', 'Light and dark', 'Phone ready']

export default function Landing({ go }: { go: (to: Route) => void }) {
  const { status, demo, openDemo } = useAuth()
  const { style, theme, setTheme } = useTheme()
  const signedIn = status === 'signed-in'
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState('')
  const startLabel = signedIn ? 'Open dashboard' : demo ? 'Open the demo' : 'Create account'
  async function start() {
    if (starting) return
    if (signedIn) return go('/dashboard')
    if (!demo) return go('/sign-up')
    setStarting(true)
    setStartError('')
    try { await openDemo(); go('/dashboard') }
    catch { setStartError('The demo could not be opened. Please try again.') }
    finally { setStarting(false) }
  }

  const preview = (
    <LoadBoundary label="Dashboard preview">
      <Suspense fallback={<OverviewSkeleton embedded />}>
        <DashboardPreview opening={starting} onOpenDashboard={() => void start()} />
      </Suspense>
    </LoadBoundary>
  )
  const studio = style === 'studio'
  const standalone = studio && !__SHOOT_SITE__

  return (
    <div className={standalone ? 'landing studio' : 'landing'}>
      {studio && <a href="#starter" className="studio-skip">Skip to starter</a>}
      {standalone ? <StudioHeader go={go} signedIn={signedIn} /> : (
        <header className="landing__bar">
          <Link to="/" go={go} className="landing__brand" aria-label={`${brand.name} home`}><Wordmark /></Link>
          <ProductNavigation go={go} />
          <div className="landing__nav">
            <div className="landing__style"><StyleSwitch includeStudio={__SHOOT_SITE__} /></div>
            <ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" iconOnly />
            <div className="landing__account">
            {signedIn ? (
              <Button size="sm" variant="primary" onClick={() => go('/dashboard')}>Open dashboard</Button>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => go('/sign-in')}>Sign in</Button>
                <Button size="sm" variant="primary" loading={starting} onClick={() => void start()}>{startLabel}</Button>
              </>
            )}
            </div>
          </div>
        </header>
      )}

      <main className={studio ? 'studio studio-wrap' : undefined} id={studio ? 'starter' : undefined}>
        {studio ? <StudioIntro {...{ start, startLabel, starting, startError }} /> : (
          <section className="landing__hero">
            <AnnouncementPill href="/components" badge="New" description="Explore the gallery">Meet the components</AnnouncementPill>
            <h1>Your dashboard.<br />Ready to build on.</h1>
            <p>A minimal React starter with sign in, charts and tables.<br className="landing__desktopBreak" /> Try the dashboard below. No setup needed.</p>
            <div className="landing__cta">
              <Button size="lg" variant="primary" loading={starting} onClick={() => void start()}>{startLabel}</Button>
              <Button size="lg" variant="ghost" onClick={() => document.getElementById('quickstart')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>Get the code</Button>
            </div>
            {startError ? <Alert tone="danger" title={startError} /> : null}
          </section>
        )}

        <section id={studio ? 'preview' : undefined} className={studio ? 'studio-preview' : 'landing__preview'} aria-label="Dashboard preview">
          {studio ? <StudioCaption /> : (
            <div className="landing__previewCaption">
              <p>Change the date range. Explore the chart.</p>
              <span>Interactive demo · Sample data</span>
            </div>
          )}
          <div className="arcdash arcdash-preview landing__dashboard">
            {preview}
          </div>
        </section>

        {studio ? <Setup go={go} /> : <>
          <section className="landing__section">
            <h2>Start with the essentials.</h2>
            <ul className="landing__benefits">
              {benefits.map(({ icon: Icon, title, body }) => (
                <li key={title}>
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ul>
            <ul className="landing__chips" aria-label="What is included">
              {included.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </section>

          <section id="quickstart" className="landing__section">
            <h2>Get going</h2>
            <ol className="landing__steps">
              <li>
                <div className="landing__step"><span>1</span><h3>Run it</h3></div>
                <CodeBlock language="bash" filename="terminal" code={`git clone ${repo}.git\ncd Shoot\nnpm ci\nnpm run dev`} />
              </li>
              <li>
                <div className="landing__step"><span>2</span><h3>Connect Supabase</h3></div>
                <CodeBlock language="bash" filename="terminal" code={'npm run setup'} />
              </li>
              <li>
                <div className="landing__step"><span>3</span><h3>Make it yours</h3></div>
                <CodeBlock language="bash" filename="files" code={'src/theme/arc-scope.css\nsrc/brand/config.ts\nsrc/brand/brand.tsx'} />
              </li>
            </ol>
          </section>

          <section className="landing__closing">
            <h2>Start with the demo.</h2>
            <Button size="lg" variant="primary" loading={starting} onClick={() => void start()}>{startLabel}</Button>
          </section>
        </>}
      </main>

      {studio ? <StudioFooter go={go} /> : (
        <footer className="landing__foot">
          <div className="landing__footLead">
            <Link to="/" go={go} className="landing__brand" aria-label={`${brand.name} home`}><Wordmark size={16} /></Link>
            <p>The dashboard starter kit.</p>
          </div>
          <nav className="landing__footCols" aria-label="Footer">
            <div>
              <h2>Product</h2>
              <ul>
                <li><a href="#quickstart">Get going</a></li>
                <li><Link to="/components" go={go}>Components</Link></li>
              </ul>
            </div>
            <div>
              <h2>Account</h2>
              <ul>
                {signedIn ? (
                  <li><Link to="/dashboard" go={go}>Open dashboard</Link></li>
                ) : (
                  <>
                    <li><Link to="/sign-in" go={go}>Sign in</Link></li>
                    <li><Link to={demo ? '/sign-in' : '/sign-up'} go={go} onClick={(event) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); void start() } }}>{startLabel}</Link></li>
                  </>
                )}
              </ul>
            </div>
            <div>
              <h2>Resources</h2>
              <ul>
                <li><a href={repo}>Source</a></li>
                <li><a href="https://supabase.com/docs">Supabase docs</a></li>
              </ul>
            </div>
          </nav>
          <div className="landing__footBase">
            <span>{new Date().getFullYear()} Shoot</span>
          </div>
        </footer>
      )}
    </div>
  )
}
