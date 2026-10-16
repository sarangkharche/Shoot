import { useMemo } from 'react'
import { BarChart3, Boxes, KeyRound, MoonStar, Smartphone, Sparkles } from 'lucide-react'
import { Badge } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { Wordmark } from '@/brand/brand'
import { useAuth } from '@/auth/auth'
import { sampleMetrics } from '@/data/sample'
import { Link, type Route } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import './landing.css'

const features = [
  { icon: Boxes, title: 'Arc components', body: 'Tables, charts, dialogs, menus and forms, already wired into one dashboard.' },
  { icon: KeyRound, title: 'Supabase auth', body: 'Sign in, sign up and a protected dashboard. Bring your own project with two env vars.' },
  { icon: Sparkles, title: 'Works out of the box', body: 'No keys needed to start. Demo data and a demo sign-in are there from the first run.' },
  { icon: MoonStar, title: 'Light and dark', body: 'One tokens file sets every colour. Change the brand in a single place.' },
  { icon: Smartphone, title: 'Phone ready', body: 'A bottom tab bar and a drawer take over on small screens.' },
  { icon: BarChart3, title: 'Data adapter', body: 'Swap demo data for Supabase tables, or your own API, behind one small interface.' },
]

export default function Landing({ go }: { go: (to: Route) => void }) {
  const { status } = useAuth()
  const { theme, setTheme } = useTheme()
  const signedIn = status === 'signed-in'

  const preview = useMemo(() => sampleMetrics(30).days.map((day) => ({
    key: day.day,
    label: new Date(`${day.day}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }),
    axisLabel: new Date(`${day.day}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric' }),
    values: { visits: day.visits },
  })), [])

  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" go={go} className="landing__brand" aria-label="Shoot home"><Wordmark /></Link>
        <nav className="landing__nav" aria-label="Main">
          <ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" iconOnly />
          {signedIn ? (
            <Button size="sm" variant="primary" onClick={() => go('/dashboard')}>Open dashboard</Button>
          ) : (
            <>
              <Button size="sm" variant="ghost" onClick={() => go('/sign-in')}>Sign in</Button>
              <Button size="sm" variant="primary" onClick={() => go('/sign-up')}>Get started</Button>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="landing__hero">
          <h1>A dashboard you can ship from day one.</h1>
          <p>Shoot is a starter kit with sign-in, a full dashboard and demo data. Clone it, run it, then make it yours.</p>
          <div className="landing__cta">
            <Button size="lg" variant="primary" onClick={() => go(signedIn ? '/dashboard' : '/sign-up')}>{signedIn ? 'Open dashboard' : 'Try the demo'}</Button>
            <Button size="lg" variant="ghost" onClick={() => go('/sign-in')}>Sign in</Button>
          </div>
        </section>

        <section className="landing__preview" aria-label="Dashboard preview">
          <div className="landing__frame">
            <div className="landing__frameHead">
              <span>Overview</span>
              <Badge tone="success" size="sm">Live demo data</Badge>
            </div>
            <LineChart data={preview} series={[{ key: 'visits', label: 'Visits' }]} label="Visits per day" categoryLabel="Day" height={260} />
          </div>
        </section>

        <section className="landing__features" aria-label="What is included">
          <h2>Everything a first release needs</h2>
          <ul>
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing__closing">
          <h2>Start with the demo, connect Supabase when you are ready.</h2>
          <Button size="lg" variant="primary" onClick={() => go(signedIn ? '/dashboard' : '/sign-up')}>{signedIn ? 'Open dashboard' : 'Create an account'}</Button>
        </section>
      </main>

      <footer className="landing__foot"><Wordmark size={15} /><small>Built with Arc.</small></footer>
    </div>
  )
}
