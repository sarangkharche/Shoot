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

const cloneCommand = 'git clone https://github.com/sarangkharche/Shoot.git && cd Shoot && npm install && npm run dev'

const features: Array<{ icon: LucideIcon; title: string; body: string }> = [
  { icon: LayoutDashboard, title: 'A full dashboard', body: 'Overview, projects, analytics, team and settings, with a command palette and notifications.' },
  { icon: KeyRound, title: 'Supabase auth', body: 'Sign in, sign up and a protected dashboard. Add two environment variables to use your own project.' },
  { icon: Sparkles, title: 'Runs with no setup', body: 'Demo data and a demo sign-in are built in, so it works the moment you run it.' },
  { icon: Database, title: 'One data adapter', body: 'The dashboard reads through a small interface. Point it at Supabase tables or your own API.' },
  { icon: MoonStar, title: 'Light and dark', body: 'Every colour is a token in one file. Change the brand in a single place.' },
  { icon: Smartphone, title: 'Phone ready', body: 'A bottom tab bar and a drawer take over on small screens, and loading states never jump.' },
]

const components = [
  'Data table', 'Line chart', 'Bar chart', 'Donut chart', 'Dialog', 'Drawer', 'Command palette', 'Notifications', 'Tabs', 'Toasts',
  'Select', 'Search field', 'Segmented control', 'Switch', 'Avatar', 'Badge', 'Alert', 'Skeleton', 'Empty state', 'Password field',
]

const faqs = [
  { title: 'Do I need Supabase to try it?', content: 'No. With no keys set, Shoot runs on demo data and a local demo sign-in. Add your Supabase URL and anon key to .env when you want real accounts.' },
  { title: 'Can I use a different backend?', content: 'Yes. The dashboard only talks to the DataAdapter interface in src/data/types.ts. Implement it for your API and return it from createAdapter.' },
  { title: 'How do I change the look?', content: 'Edit src/theme/arc-scope.css. Every colour in the app resolves to a token there, for both light and dark. The mark and the name live in src/brand/brand.tsx.' },
  { title: 'Does it work on a phone?', content: 'Yes. Below 760px the sidebar gives way to a bottom tab bar and a drawer, and tables turn into cards.' },
  { title: 'Where do I add a page?', content: 'Add a file under src/dashboard/sections, register it in Dashboard.tsx and give it a skeleton. docs/design-spec.md has the layout rules, and AGENTS.md points an AI agent at them.' },
]

const tree = `src/
  components/arc/   the Arc components the dashboard uses
  dashboard/        shell, phone tabs, command palette, sections
  data/             DataAdapter, demo adapter, Supabase adapter
  auth/             sign-in, sign-up, demo session
  landing/          this page
  theme/            arc-scope.css holds every colour
supabase/migrations/  profiles and projects, with row-level security
docs/design-spec.md   the rules for extending the interface`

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
          <p>Sign-in, a full dashboard, charts, tables and demo data. Clone it, run it, then make it yours.</p>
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
          <h2>Everything a first release needs</h2>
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
          <div>
            <h2>Built from real components</h2>
            <p>Shoot uses the Arc component library, copied into your repo so you own every file. Nothing is hidden behind a package.</p>
          </div>
          <ul className="landing__chips" aria-label="Components included">
            {components.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </section>

        <section id="quickstart" className="landing__section">
          <h2>Quickstart</h2>
          <ol className="landing__steps">
            <li>
              <div className="landing__step"><span>1</span><h3>Run it</h3></div>
              <p>No keys needed. Open the demo, sign in with any email and password, and explore.</p>
              <CodeBlock language="bash" filename="terminal" code={'git clone https://github.com/sarangkharche/Shoot.git\ncd Shoot\nnpm install\nnpm run dev'} />
            </li>
            <li>
              <div className="landing__step"><span>2</span><h3>Connect Supabase</h3></div>
              <p>Copy .env.example to .env and add your project URL and anon key. Sign-in switches to real accounts.</p>
              <CodeBlock language="bash" filename=".env" code={'VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key'} />
            </li>
            <li>
              <div className="landing__step"><span>3</span><h3>Apply the schema</h3></div>
              <p>One migration creates the profiles and projects tables, protected by row-level security.</p>
              <CodeBlock language="bash" filename="terminal" code={'npx supabase link\nnpx supabase db push'} />
            </li>
          </ol>
        </section>

        <section className="landing__section landing__split">
          <div>
            <h2>Where things live</h2>
            <p>A small, flat structure. Colours are tokens in one file, data goes through one interface, and each dashboard section is a single file.</p>
          </div>
          <pre className="landing__tree" aria-label="Project structure">{tree}</pre>
        </section>

        <section id="faq" className="landing__section landing__split">
          <div><h2>Questions</h2></div>
          <Accordion items={faqs} defaultOpen={0} />
        </section>

        <section className="landing__closing">
          <h2>Start with the demo. Connect Supabase when you are ready.</h2>
          <Button size="lg" variant="primary" onClick={start}>{signedIn ? 'Open dashboard' : 'Open the demo'}</Button>
        </section>
      </main>

      <footer className="landing__foot">
        <Wordmark size={15} />
        <small>Built with Arc, React and Supabase.</small>
      </footer>
    </div>
  )
}
