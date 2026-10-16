import { useMemo } from 'react'
import { BarChart3, FolderKanban, KeyRound, LayoutDashboard, MoonStar, Settings as SettingsIcon, Smartphone, Sparkles, Users, Database, type LucideIcon } from 'lucide-react'
import { Accordion } from '@/components/arc/accordion/accordion'
import { Badge } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { CodeBlock } from '@/components/arc/code-block/code-block'
import { CopyButton } from '@/components/arc/copy-button/copy-button'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { Wordmark } from '@/brand/brand'
import { useAuth } from '@/auth/auth'
import { sampleMetrics } from '@/data/sample'
import { money, number, sum } from '@/dashboard/format'
import { Link, type Route } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import './landing.css'

const repo = 'https://github.com/sarangkharche/Shoot'
const cloneCommand = 'git clone https://github.com/sarangkharche/Shoot.git && cd Shoot && npm install && npm run dev'

const features: Array<{ icon: LucideIcon; title: string; body: string }> = [
  { icon: LayoutDashboard, title: 'A full dashboard', body: 'Five sections, a command palette and notifications.' },
  { icon: KeyRound, title: 'Supabase auth', body: 'Sign in and sign up with your own project.' },
  { icon: Sparkles, title: 'Runs with no setup', body: 'Demo data and a demo sign-in are built in.' },
  { icon: Database, title: 'One data adapter', body: 'Swap in Supabase tables or your own API.' },
  { icon: MoonStar, title: 'Light and dark', body: 'Every colour is a token in one file.' },
  { icon: Smartphone, title: 'Phone ready', body: 'A tab bar and drawer on small screens.' },
]

const components = [
  'Data table', 'Line chart', 'Bar chart', 'Donut chart', 'Dialog', 'Drawer', 'Command palette', 'Notifications', 'Tabs', 'Toasts',
  'Select', 'Search field', 'Segmented control', 'Switch', 'Avatar', 'Badge', 'Alert', 'Skeleton', 'Empty state', 'Password field',
]

const faqs = [
  { title: 'Do I need Supabase to try it?', content: 'No. It runs on demo data until you add your keys.' },
  { title: 'Can I use a different backend?', content: 'Yes. Implement DataAdapter for your API.' },
  { title: 'How do I change the brand?', content: 'Edit src/theme/arc-scope.css.' },
  { title: 'Does it work on a phone?', content: 'Yes. Below 760px it switches to a tab bar and cards.' },
  { title: 'Where do I add a page?', content: 'Add a file in src/dashboard/sections and register it.' },
]

const tree = `src/
  components/arc/   Arc components
  dashboard/        shell and sections
  data/             adapters
  auth/             sign-in and sign-up
  landing/          this page
  theme/            colour tokens
supabase/migrations/
docs/design-spec.md`

const nav: Array<{ icon: LucideIcon; label: string; active?: boolean }> = [
  { icon: LayoutDashboard, label: 'Overview', active: true }, { icon: FolderKanban, label: 'Projects' }, { icon: BarChart3, label: 'Analytics' },
  { icon: Users, label: 'Team' }, { icon: SettingsIcon, label: 'Settings' },
]

/** A small, live picture of the dashboard, drawn with the same Arc components the real one uses. */
function Preview() {
  const view = useMemo(() => {
    const days = sampleMetrics(30).days
    return {
      visits: sum(days, (day) => day.visits),
      revenue: sum(days, (day) => day.revenue),
      line: days.map((day) => ({
        key: day.day,
        label: new Date(`${day.day}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }),
        axisLabel: new Date(`${day.day}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric' }),
        values: { visits: day.visits },
      })),
    }
  }, [])
  return (
    <div className="landing__app" role="img" aria-label="The Shoot dashboard overview, with key figures and a visits chart">
      <aside className="landing__side" aria-hidden="true">
        <Wordmark size={14} />
        <ul>
          {nav.map(({ icon: Icon, label, active }) => (
            <li key={label} data-active={active || undefined}><Icon size={15} strokeWidth={1.5} />{label}</li>
          ))}
        </ul>
      </aside>
      <div className="landing__main">
        <div className="landing__mainHead"><span>Overview</span><Badge tone="success" size="sm">Demo data</Badge></div>
        <dl className="landing__figures">
          <div><dt>Visits</dt><dd>{number(view.visits)}</dd></div>
          <div><dt>Revenue</dt><dd>{money(view.revenue)}</dd></div>
          <div><dt>Active projects</dt><dd>7</dd></div>
        </dl>
        <LineChart data={view.line} series={[{ key: 'visits', label: 'Visits' }]} label="Visits per day" categoryLabel="Day" height={200} />
      </div>
    </div>
  )
}

export default function Landing({ go }: { go: (to: Route) => void }) {
  const { status } = useAuth()
  const { theme, setTheme } = useTheme()
  const signedIn = status === 'signed-in'
  const start = () => go(signedIn ? '/dashboard' : '/sign-up')

  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" go={go} className="landing__brand" aria-label="Shoot home"><Wordmark /></Link>
        <nav className="landing__links" aria-label="Page">
          <a href="#features">Features</a>
          <a href="#quickstart">Quickstart</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="landing__nav">
          <ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" iconOnly />
          {signedIn ? (
            <Button size="sm" variant="primary" onClick={() => go('/dashboard')}>Open dashboard</Button>
          ) : (
            <>
              <Button size="sm" variant="ghost" onClick={() => go('/sign-in')}>Sign in</Button>
              <Button size="sm" variant="primary" onClick={() => go('/sign-up')}>Open the demo</Button>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="landing__hero">
          <h1>The dashboard starter kit.</h1>
          <p>Clone it, run it, make it yours.</p>
          <div className="landing__cta">
            <Button size="lg" variant="primary" onClick={start}>{signedIn ? 'Open dashboard' : 'Open the demo'}</Button>
            <Button size="lg" variant="ghost" onClick={() => document.getElementById('quickstart')?.scrollIntoView({ behavior: 'smooth' })}>Read the quickstart</Button>
          </div>
          <div className="landing__clone">
            <code>{cloneCommand}</code>
            <CopyButton value={cloneCommand} iconOnly variant="plain" label="Copy the clone command" />
          </div>
        </section>

        <section className="landing__preview" aria-label="Dashboard preview"><Preview /></section>

        <section id="features" className="landing__section">
          <h2>What is included</h2>
          <ul className="landing__grid">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing__section landing__split">
          <div><h2>Built with Arc components</h2></div>
          <ul className="landing__chips" aria-label="Components included">
            {components.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </section>

        <section id="quickstart" className="landing__section">
          <h2>Quickstart</h2>
          <ol className="landing__steps">
            <li>
              <div className="landing__step"><span>1</span><h3>Run it</h3></div>
              <p>No keys needed.</p>
              <CodeBlock language="bash" filename="terminal" code={'git clone https://github.com/sarangkharche/Shoot.git\ncd Shoot\nnpm install\nnpm run dev'} />
            </li>
            <li>
              <div className="landing__step"><span>2</span><h3>Connect Supabase</h3></div>
              <p>Add your URL and anon key to .env.</p>
              <CodeBlock language="bash" filename=".env" code={'VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key'} />
            </li>
            <li>
              <div className="landing__step"><span>3</span><h3>Apply the schema</h3></div>
              <p>One migration, with row-level security.</p>
              <CodeBlock language="bash" filename="terminal" code={'npx supabase link\nnpx supabase db push'} />
            </li>
          </ol>
        </section>

        <section className="landing__section landing__split">
          <div><h2>Where things live</h2></div>
          <pre className="landing__tree" aria-label="Project structure">{tree}</pre>
        </section>

        <section id="faq" className="landing__section landing__split">
          <div><h2>FAQ</h2></div>
          <Accordion items={faqs} defaultOpen={0} />
        </section>

        <section className="landing__closing">
          <h2>Try the demo.</h2>
          <Button size="lg" variant="primary" onClick={start}>{signedIn ? 'Open dashboard' : 'Open the demo'}</Button>
        </section>
      </main>

      <footer className="landing__foot">
        <div className="landing__footLead">
          <Link to="/" go={go} className="landing__brand" aria-label="Shoot home"><Wordmark size={16} /></Link>
          <p>The dashboard starter kit.</p>
        </div>
        <nav className="landing__footCols" aria-label="Footer">
          <div>
            <h2>Product</h2>
            <ul>
              <li><a href="#features">Features</a></li>
              <li><a href="#quickstart">Quickstart</a></li>
              <li><a href="#faq">FAQ</a></li>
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
                  <li><Link to="/sign-up" go={go}>Open the demo</Link></li>
                </>
              )}
            </ul>
          </div>
          <div>
            <h2>Resources</h2>
            <ul>
              <li><a href={`${repo}`}>Source</a></li>
              <li><a href={`${repo}/blob/main/docs/design-spec.md`}>Design spec</a></li>
              <li><a href="https://supabase.com/docs">Supabase docs</a></li>
            </ul>
          </div>
        </nav>
        <div className="landing__footBase">
          <span>{new Date().getFullYear()} Shoot</span>
          <span className="landing__footEnd">Built with Arc, React and Supabase.</span>
        </div>
      </footer>
    </div>
  )
}
