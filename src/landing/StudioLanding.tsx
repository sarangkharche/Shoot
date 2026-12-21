import { useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, Terminal, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react'
import { Wordmark } from '@/brand/brand'
import { brand } from '@/brand/config'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import { CodeBlock } from '@/components/arc/code-block/code-block'
import { CopyButton } from '@/components/arc/copy-button/copy-button'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { Link, sitePath, type Route } from '@/lib/router'
import { FontPairing } from '@/theme/FontPairing'
import { accents, pairingNames, useTheme, type Accent, type Pairing } from '@/theme/theme'
import './studio.css'

const commands = 'npm ci\nnpm run dev'
const zipName = (accent: Accent, pairing: Pairing) =>
  'shoot-v3' + (pairing === 'plex' ? '-plex' : '') + (accent === 'green' ? '' : '-' + accent) + '.zip'
const downloadPath = (accent: Accent, pairing: Pairing) =>
  sitePath((__SHOOT_SITE__ ? '/v3/downloads/' : '/downloads/') + zipName(accent, pairing))
const label = (value: string) => value[0].toUpperCase() + value.slice(1)

// Rotate each contour around its own centre when a new preset is selected.
const rings = Array.from({ length: 40 }, (_, i) => {
  const t = i / 39
  return { cx: 220 + Math.cos(t * Math.PI) * 56, cy: 133 + Math.sin(t * Math.PI * 2) * 19,
    rx: 125 - 28 * t, ry: 34 + t * 60, angle: -36 + t * 132, weight: Math.sin(t * Math.PI) }
})

function ColourStudy({ accent }: { accent: Accent }) {
  const twist = (accents.indexOf(accent) - accents.indexOf('green')) * 8
  return (
    <svg className="studio-print" viewBox="0 0 440 270" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1">
        {rings.map(({ angle, weight, ...geometry }, i) => (
          <ellipse key={i} {...geometry} style={{ transform: 'rotate(' + (angle + twist * weight) + 'deg)' }} />
        ))}
      </g>
      <circle cx="164" cy="133" r="11" fill="currentColor" />
    </svg>
  )
}

function Presets() {
  const { accent, setAccent } = useTheme()
  return (
    <div className="studio-presets">
      <div className="studio-option">
        <span>Typeface</span>
        <FontPairing />
      </div>
      <div className="studio-option">
        <span>Colour</span>
        <div className="studio-colours" role="radiogroup" aria-label="Accent colour">
          {accents.map(option => (
            <label title={label(option)} key={option}>
              <input type="radio" name="accent" value={option} checked={option === accent} onChange={() => setAccent(option)} aria-label={label(option)} />
              <span style={{ background: 'var(--accent-swatch-' + option + ')' }} />
            </label>
          ))}
        </div>
        <output>{label(accent)}</output>
      </div>
    </div>
  )
}

type Props = {
  go: (to: Route) => void
  start: () => Promise<void>
  starting: boolean
  startLabel: string
  startError: string
  signedIn: boolean
}

export function Setup({ go }: Pick<Props, 'go'>) {
  const { accent, pairing } = useTheme()
  return (
    <div className="studio-guides">
      <section id="quickstart" className="studio-chapter" aria-labelledby="run-title">
        <div>
          <h2 id="run-title">Run it locally</h2>
          <p>Use <a href="https://nodejs.org/en/download">Node.js 24</a>. {__SHOOT_RELEASE__ ? 'Extract the ZIP and open' : 'Open'} a terminal in the folder that contains <code>package.json</code>.</p>
          {__SHOOT_RELEASE__ && <a className="studio-inline" href={downloadPath(accent, pairing)} download><ArrowDownToLine size={16} />{zipName(accent, pairing)}</a>}
        </div>
        <div>
          <CodeBlock code={commands} language="bash" filename="Terminal" />
          <p>Open <a href="http://localhost:3000">localhost:3000</a> to see your copy.</p>
          <details><summary>Is port 3000 busy?<ChevronDown size={16} aria-hidden="true" /></summary><CodeBlock code="npm run dev -- --port 3001" language="bash" filename="Terminal" /><p>Open the address Vite prints.</p></details>
        </div>
      </section>
      <section className="studio-chapter" aria-labelledby="guide-title">
        <div>
          <h2 id="guide-title">Make your first edit</h2>
          <p>Start with the name in the header. Then change the accent or add your own section.</p>
          <Link className="studio-inline" to="/components" go={go}>Explore the components <ChevronRight size={16} /></Link>
        </div>
        <div className="studio-files">
          {[
            ['Product name and links', 'src/brand/config.ts'],
            ['Typeface and colour', 'src/theme/studio-preset.json'],
            ['Dashboard sections', 'src/dashboard/section-registry.tsx'],
            ['Data adapter', 'src/data/types.ts'],
          ].map(([purpose, file]) => <div key={file}><span>{purpose}<code>{file}</code></span><CopyButton label={'Copy ' + file} value={file} iconOnly variant="plain" /></div>)}
        </div>
      </section>
      <section id="connect" className="studio-chapter" aria-labelledby="connect-title">
        <div>
          <h2 id="connect-title">Connect Supabase</h2>
          <p>This is optional. Accounts, profiles and projects can use your database. Team, analytics and activity stay as samples.</p>
          <a className="studio-inline" href="https://supabase.com/docs/guides/getting-started/quickstarts/reactjs">Supabase guide <ExternalLink size={15} /></a>
        </div>
        <div>
          <CodeBlock code="npm run setup" filename="Terminal" language="bash" />
          <p>Use a fresh project, its URL and a publishable key. Apply the starter migration and restart Vite. Saving the settings alone does not create the tables.</p>
          <details>
            <summary>How do I check the setup?<ChevronDown size={16} aria-hidden="true" /></summary>
            <p>Follow <code>docs/backend-verification.md</code> in the starter. Check email redirects and confirm that two test accounts can only see their own projects. To return to demo mode, clear the Supabase settings in your environment and restart Vite.</p>
          </details>
        </div>
      </section>
    </div>
  )
}

export function StudioHeader({ go, signedIn }: Pick<Props, 'go' | 'signedIn'>) {
  const { theme, setTheme } = useTheme()
  return (
    <header className="studio-header">
      <div className="studio-wrap studio-bar">
        <Link className="studio-brand" to="/" go={go} aria-label={brand.name + ' home'}><Wordmark size={21} /><span>V3</span></Link>
        <nav aria-label="Product">
          <a href="#quickstart">Quick start</a>
          <Link to="/components" go={go}>Components</Link>
          <Link to="/design-systems" go={go}>Design Systems</Link>
        </nav>
        <div className="studio-utility">
          <ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" iconOnly />
          <Link to={signedIn ? '/dashboard' : '/sign-in'} go={go}>{signedIn ? 'Dashboard' : 'Sign in'}<ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </header>
  )
}

export function StudioIntro({ start, startLabel, starting, startError }: Omit<Props, 'go' | 'signedIn'>) {
  const { accent, pairing } = useTheme()
  const [requested, setRequested] = useState<string | null>(null)
  useEffect(() => {
    // React mounts after initial fragment navigation on a direct visit.
    const hash = window.location.hash
    if (!['#connect', '#quickstart', '#preview'].includes(hash)) return
    const section = document.getElementById(hash.slice(1))
    const frame = requestAnimationFrame(() => section?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <>
      <section className="studio-hero" aria-labelledby="starter-title">
        <div className="studio-copy">
          <h1 id="starter-title">A React dashboard,<br /><span>ready to run.</span></h1>
          <p>Try the charts and edit sample projects. Download the TypeScript source in your style. No account or keys needed.</p>
          <Presets />
          <div className="studio-actions">
            {__SHOOT_RELEASE__ && <a href={downloadPath(accent, pairing)} className="studio-download" download onClick={() => setRequested(zipName(accent, pairing))} aria-describedby="studio-package">
              <ArrowDownToLine size={18} aria-hidden="true" /> Download ZIP
            </a>}
            <Button size="lg" variant={__SHOOT_RELEASE__ ? 'secondary' : 'primary'} loading={starting} onClick={() => void start()}>{startLabel}<ArrowUpRight size={17} aria-hidden="true" /></Button>
          </div>
          <div id="studio-package" className="studio-meta">
            {__SHOOT_RELEASE__ ? <>{pairingNames[pairing]} · {label(accent)} <span>·</span> MIT licence <span>·</span> <a href="#quickstart">Setup</a></> : <>Local starter <span>·</span> <a href="#quickstart">Setup guide</a></>}
          </div>
          {startError && <Alert tone="danger" title={startError} />}
        </div>
        <ColourStudy accent={accent} />
      </section>
      {requested && <section className="studio-next" aria-label="After download">
        <div role="status"><Terminal size={17} aria-hidden="true" /> <span>Extract <strong>{requested}</strong> and run these commands inside <code>shoot-v3</code> with Node.js 24.</span></div>
        <div><code>{commands}</code><CopyButton label="Copy commands" iconOnly value={commands} /></div>
      </section>}
    </>
  )
}

export function StudioCaption() {
  return (
    <div className="studio-preview-head">
      <p>Live preview <span>·</span> Sample data</p>
      <a href={sitePath('/components#line-chart')}>Chart code <ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  )
}

export function StudioFooter({ go }: Pick<Props, 'go'>) {
  return (
    <footer className="studio studio-wrap studio-footer">
      <Link className="studio-brand" to="/" go={go}><Wordmark /></Link>
      <nav aria-label="Resources">
        <a href={sitePath('/reference/index.md')}>Component reference</a>
        <a href={sitePath('/reference/components.json')}>JSON</a>
        <a href={sitePath('/llms.txt')}>For agents</a>
        {__SHOOT_SITE__ ? <a href="#quickstart">Quick start</a> : <a href="https://shoot.tools/">Shoot V1 and V2 <ArrowUpRight size={14} aria-hidden="true" /></a>}
      </nav>
    </footer>
  )
}
