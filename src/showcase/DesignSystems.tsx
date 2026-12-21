import { useEffect } from 'react'
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { Wordmark } from '@/brand/brand'
import { brand } from '@/brand/config'
import { CopyButton } from '@/components/arc/copy-button/copy-button'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { ProductNavigation } from '@/landing/ProductNavigation'
import { Link, type Route } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import styles from './design-systems.module.css'
import prompt from './dark-editorial-prompt.md?raw'

// The optional editorial kit stays on its existing host and is never packed with the starter.
const kit = (__SHOOT_LEGACY__ || __SHOOT_SITE__ ? '' : 'https://shoot.tools') + '/design-system-kits/dark-editorial'
const preview = `${kit}/design-system/index.html`
const download = `${kit}/editorial-design-system.zip`

export default function DesignSystems({ go }: { go: (to: Route) => void }) {
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    document.title = `Design Systems · ${brand.name}`
    return () => { document.title = brand.name }
  }, [])

  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" go={go} className="landing__brand" aria-label={`${brand.name} home`}><Wordmark /></Link>
        <ProductNavigation go={go} current="/design-systems" />
        <div className="landing__nav"><ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" iconOnly /></div>
      </header>
      <main className={styles.main}>
        <section className={styles.intro}>
          <h1>Design Systems</h1>
          <p>Browse a working design system, copy a prompt for your coding agent or download the files to start a prototype.</p>
        </section>
        <article aria-labelledby="kit-title" className={styles.kit}>
          <div className={styles.details}>
            <h2 id="kit-title">Dark Editorial</h2>
            <p>A system for research articles and product stories, based on the <a href="https://openai.com/index/advancing-chip-design-with-our-models/">OpenAI chip design article</a>. Includes 504 captured CSS tokens, local fonts, layout rules, graphics and a working starter.</p>
            <div className={styles.actions}>
              <a className={styles.primary} href={download} download><ArrowDownToLine size={16} aria-hidden="true" /> Download ZIP</a>
              <CopyButton value={prompt} label="Copy prompt" />
              <a href={preview}>Live preview <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href={`${kit}/design-system/dashboard.html`}>Dashboard <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href={`${kit}/design-system/sign-in.html`}>Sign in example <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href={`${kit}/design-system/components.html`}>Core components <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href={`${kit}/design-system/HANDOFF.md`}>Read the handoff <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </div>
          <a href={preview} className={styles.preview} aria-label="Open the Dark Editorial live preview">
            <img src={`${kit}/preview.jpg`} width="1440" height="900" alt="Dark Editorial starter with a black canvas, centered headline and a narrow research article" />
          </a>
          <section className={styles.prompt} aria-labelledby="prompt-title">
            <h3 id="prompt-title">Prompt for your coding agent</h3>
            <p>Paste the prompt and add your product idea. Your agent can fetch the kit and examples directly from Shoot.</p>
            <a href={`${kit}/manifest.json`}>Agent file manifest</a>
            <details>
              <summary>Read the full prompt</summary>
              <pre>{prompt}</pre>
            </details>
          </section>
        </article>
      </main>
    </div>
  )
}
