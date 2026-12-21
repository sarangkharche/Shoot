import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react'
import { sitePath } from '@/lib/router'
import { BookOpen, Database, MessageCircleQuestion } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import { Input } from '@/components/arc/input/input'
import { profileHint } from './profile-hint'
import { SettingsSkeleton } from './skeletons'
import { PasswordField } from '@/components/arc/password-field/password-field'
import { Tabs, TabsContent } from '@/components/arc/tabs/tabs'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { useAuth } from '@/auth/auth'
import { demoFailing, resetDemoData, setDemoFailure } from '@/data/demo-adapter'
import { useChecklistActions } from '../checklist'
import { LoadError } from './states'
import { storageWarning, subscribeStorage } from '@/data/browser-storage'
import { brand } from '@/brand/config'
import { accents, useTheme } from '@/theme/theme'
import { FontPairing } from '@/theme/FontPairing'
import { StyleSwitch } from '@/theme/StyleSwitch'
import { SettingsTabs } from './settings-tabs'
import type { SectionProps } from '../types'
import styles from './sections.module.css'

const views = ['profile', 'password', 'appearance', 'support'] as const
type View = (typeof views)[number]

function startingView(): View {
  const asked = new URLSearchParams(window.location.search).get('view') ?? ''
  return (views as readonly string[]).includes(asked) ? (asked as View) : 'profile'
}

function Settings({ data, go }: SectionProps) {
  const { toast } = useToastStack()
  const { demo, updatePassword } = useAuth()
  const persistenceWarning = useSyncExternalStore(subscribeStorage, storageWarning, () => '')
  const { style, theme, setTheme, accent, setAccent } = useTheme()
  const { markStep, resetChecklist } = useChecklistActions()
  const studio = style === 'studio'
  const studioSite = __SHOOT_SITE__ && studio
  const [failing, setFailing] = useState(() => demoFailing(studioSite))
  const view = startingView()

  const [name, setName] = useState(data.profile?.displayName ?? '')
  const [company, setCompany] = useState(data.profile?.company ?? '')
  const [contact, setContact] = useState(data.profile?.contactEmail ?? '')
  const [dirty, setDirty] = useState(false)
  useEffect(() => {
    if (dirty || !data.profile) return
    setName(data.profile.displayName)
    setCompany(data.profile.company)
    setContact(data.profile.contactEmail)
  }, [data.profile, dirty])
  const [saving, setSaving] = useState(false)
  const [profileError, setProfileError] = useState('')

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [changing, setChanging] = useState(false)

  async function saveProfile(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setProfileError('')
    try {
      const profile = await data.adapter.saveProfile({ displayName: name.trim(), company: company.trim(), contactEmail: contact.trim() })
      data.setProfile(profile)
      setDirty(false)
      const warning = demo ? storageWarning() : ''
      toast({ id: 'profile-save', type: warning ? 'warning' : 'success', title: warning ? 'Profile saved for this visit' : 'Profile saved', description: warning || undefined })
    } catch (failure) {
      setProfileError(failure instanceof Error ? failure.message : 'The profile could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault()
    if (changing) return
    if (password.length < 6) return setPasswordError('Use a password of at least 6 characters.')
    if (password !== confirm) return setPasswordError('Those passwords do not match.')
    setChanging(true)
    setPasswordError('')
    try {
      await updatePassword(password)
      setPassword('')
      setConfirm('')
      toast({ id: 'password-change', type: 'success', title: 'Password changed' })
    } catch (failure) {
      setPasswordError(failure instanceof Error ? failure.message : 'The password could not be changed.')
    } finally {
      setChanging(false)
    }
  }

  return (
    <div className="arcdash-grid arcdash__reveal">
      <header data-skel="title" className={`ad-c-12 ${styles.intro}`}><h1>Settings</h1></header>
      {demo && failing ? <div className="ad-c-12"><Alert tone="warning" title="The demo is simulating an outage">
        <Button variant="secondary" size="sm" loading={data.refreshing} onClick={() => { setDemoFailure(false, studioSite); setFailing(false); data.reload() }}>Stop the simulated outage</Button>
      </Alert></div> : null}
      {persistenceWarning ? <div className="ad-c-12"><Alert tone="warning" title="Changes stay in this visit">{persistenceWarning}</Alert></div> : null}
      <Tabs className="ad-c-12" value={view} onValueChange={(next) => go('settings', next)}>
        <div data-skel="tabs" className={styles.tabsScroll}>
          <SettingsTabs />
        </div>

        <TabsContent value="profile">
          {data.errors.profile ? <LoadError data={data} what="Your profile" error={data.errors.profile} /> : <form data-skel="form" className={`${styles.panel} ${styles.form} ${styles.formNarrow}`} onSubmit={saveProfile}>
            {profileError ? <Alert tone="danger" title={profileError} /> : null}
            <Input label="Name" value={name} disabled={saving} onChange={(event) => { setName(event.target.value); setDirty(true) }} />
            <Input label="Company" value={company} disabled={saving} onChange={(event) => { setCompany(event.target.value); setDirty(true) }} />
            <Input label="Contact email" type="email" value={contact} disabled={saving} description={profileHint} onChange={(event) => { setContact(event.target.value); setDirty(true) }} />
            <div className={styles.actions}><Button type="submit" variant="primary" loading={saving}>Save profile</Button></div>
          </form>}
        </TabsContent>

        <TabsContent value="password">
          <form className={`${styles.panel} ${styles.form} ${styles.formNarrow}`} onSubmit={changePassword}>
            {demo ? <Alert tone="info" title="Demo mode">There is no password to change in the demo.</Alert> : null}
            {passwordError ? <Alert tone="danger" title={passwordError} /> : null}
            <PasswordField label="New password" autoComplete="new-password" disabled={demo || changing} value={password} onChange={(event) => setPassword(event.target.value)} />
            <PasswordField label="Confirm password" autoComplete="new-password" disabled={demo || changing} value={confirm} onChange={(event) => setConfirm(event.target.value)} />
            <div className={styles.actions}><Button type="submit" variant="primary" loading={changing} disabled={demo}>Change password</Button></div>
          </form>
        </TabsContent>

        <TabsContent value="appearance">
          <div className={`${styles.panel} ${styles.formNarrow}`}>
            <div className={styles.preferenceGroup}>
              {studio ? <><h2>Typeface</h2><FontPairing onChange={() => markStep('appearance')} /></> : <StyleSwitch />}
            </div>
            <div className={styles.preferenceGroup}>
              <h2>Theme</h2>
              <ThemeSwitch theme={theme} label="Theme" onThemeChange={next => {
                setTheme(next)
                if (studio && next !== theme) markStep('appearance')
              }} />
            </div>
            {style === 'shoot' || studio ? <div className={styles.preferenceGroup}>
              <h2>Accent</h2>
              <div className={styles.swatches} role="group" aria-label="Accent colour">
                {accents.map((option) => (
                  <button key={option} type="button" className={styles.swatch} aria-pressed={accent === option} onClick={() => {
                    setAccent(option)
                    if (studio && option !== accent) markStep('appearance')
                  }}>
                    <span className={styles.dot} style={{ ['--dot' as string]: `var(--accent-swatch-${option})` }} />{option}
                  </button>
                ))}
              </div>
            </div> : null}
            {demo ? (
              <div className={styles.preferenceGroup}>
                <h2>Demo data</h2>
                <p className={`${styles.muted} ${styles.preferenceCopy}`}>Demo edits stay in this browser when storage is available.</p>
                <div className={styles.actions} style={{ justifyContent: 'flex-start' }}>
                  <Button variant="ghost" loading={data.refreshing} onClick={() => { resetDemoData(studioSite); resetChecklist(); setDemoFailure(false, studioSite); setFailing(false); data.reload(); toast({ type: 'success', title: 'Demo data reset' }) }}>Reset demo data</Button>
                  <Button variant="ghost" loading={data.refreshing} onClick={() => { const next = !failing; setDemoFailure(next, studioSite); setFailing(next); data.reload() }}>{failing ? 'Stop the simulated outage' : 'Simulate a failed load'}</Button>
                </div>
              </div>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="support">
          {studio ? (
            <div className={styles.help}>
              <section className={styles.helpCard}>
                <h2><BookOpen size={16} strokeWidth={1.5} aria-hidden="true" />Component guide</h2>
                <p>Try the Arc controls and copy working examples.</p>
                <a className="ad-link" href={sitePath('/components')}>Browse components</a>
              </section>
              <section className={styles.helpCard}>
                <h2><Database size={16} strokeWidth={1.5} aria-hidden="true" />Supabase setup</h2>
                <p>{demo ? 'Accounts are optional. Connect your own project when you need them.' : 'Review the account and database setup for your project.'}</p>
                <a className="ad-link" href={sitePath('/#connect')}>Open setup guide</a>
              </section>
            </div>
          ) : (
          <div className={styles.panel}>
            <p className={`${styles.muted} ${styles.preferenceCopy}`}>Get help with anything you need.</p>
            <div className={styles.help}>
              <section className={styles.helpCard}>
                <h2><BookOpen size={18} strokeWidth={1.6} aria-hidden="true" />Documentation</h2>
                <p>Read how Shoot is put together.</p>
                <Button onClick={() => window.open(brand.docsUrl, '_blank', 'noopener')}>Open the docs</Button>
              </section>
              <section className={styles.helpCard}>
                <h2><MessageCircleQuestion size={18} strokeWidth={1.6} aria-hidden="true" />Questions</h2>
                <p>Ask a question or report a problem.</p>
                <Button onClick={() => window.open(brand.issuesUrl, '_blank', 'noopener')}>Open an issue</Button>
              </section>
            </div>
          </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

/** Waits for the profile before the forms read it, so a direct visit to Settings never opens empty. */
export default function Section(props: SectionProps) {
  if (props.data.loading) return <SettingsSkeleton />
  return <Settings {...props} />
}
