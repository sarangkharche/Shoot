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

const kit = '/design-system-kits/dark-editorial'
const preview = `${kit}/design-system/index.html`
const download = `${kit}/editorial-design-system.zip`
const prompt = `Build an editorial landing page for [product or concept] using this design system.

Start with design-system/HANDOFF.md. Import tokens.css and components.css from that folder. Use the article, dashboard, sign in and core component examples as layout references. Keep the black canvas, local OpenAI Sans, responsive type scale, centered hero and narrow reading column.

Use my product copy and images. Keep the hero crop behavior. Compare the result at 390, 768, 1024 and 1440 px and tell me where it differs from the starter.

Download and attach this kit: https://shoot.tools${download}`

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
            <pre>{prompt}</pre>
          </section>
        </article>
      </main>
    </div>
  )
}
