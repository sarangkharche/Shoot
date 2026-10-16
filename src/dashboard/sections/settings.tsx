import { useState, type FormEvent } from 'react'
import { BookOpen, MessageCircleQuestion } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import { Input } from '@/components/arc/input/input'
import { SettingsSkeleton } from './skeletons'
import { PasswordField } from '@/components/arc/password-field/password-field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'
import { ThemeSwitch } from '@/components/arc/theme-switch/theme-switch'
import { useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { useAuth } from '@/auth/auth'
import { demoFailing, resetDemoData, setDemoFailure } from '@/data/demo-adapter'
import { resetChecklist } from '../checklist'
import { LoadError } from './states'
import { supabase } from '@/lib/supabase'
import { accents, useTheme, type Accent } from '@/theme/theme'
import type { SectionProps } from '../types'
import styles from './sections.module.css'

const repoUrl = 'https://github.com/sarangkharche/Shoot'

const views = ['profile', 'password', 'appearance', 'support'] as const
type View = (typeof views)[number]

function startingView(): View {
  const asked = new URLSearchParams(window.location.search).get('view') ?? ''
  return (views as readonly string[]).includes(asked) ? (asked as View) : 'profile'
}

/** The accent's own colour, so each swatch shows what it will do. Reads the token, so a rebrand shows up here too. */
const dot: Record<Accent, string> = { neutral: '#777', violet: '#7747ff', blue: '#0562ef', green: '#0db879', amber: '#f3ad20', orange: '#f48120', coral: '#f15f55', rose: '#ed4e9d' }

function Settings({ data }: SectionProps) {
  const [failing, setFailing] = useState(demoFailing)
  const { toast } = useToastStack()
  const { demo } = useAuth()
  const { theme, setTheme, accent, setAccent } = useTheme()
  const [view, setView] = useState<View>(startingView)

  const [name, setName] = useState(data.profile?.displayName ?? '')
  const [company, setCompany] = useState(data.profile?.company ?? '')
  const [contact, setContact] = useState(data.profile?.contactEmail ?? '')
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
      await data.adapter.saveProfile({ displayName: name.trim(), company: company.trim(), contactEmail: contact.trim() })
      toast({ type: 'success', title: 'Profile saved' })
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
      if (supabase) {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw new Error(error.message)
      }
      setPassword('')
      setConfirm('')
      toast({ type: 'success', title: 'Password changed' })
    } catch (failure) {
      setPasswordError(failure instanceof Error ? failure.message : 'The password could not be changed.')
    } finally {
      setChanging(false)
    }
  }

  return (
    <div className="ad-grid arcdash__reveal">
      <h1 data-skel="title" className="ad-c-12">Settings</h1>
      <Tabs className="ad-c-12" value={view} onValueChange={(next) => setView(next as View)}>
        <div data-skel="tabs" className={styles.tabsScroll}>
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>
        </div>

        <TabsContent value="profile">
          <form data-skel="form" className={`${styles.panel} ${styles.form} ${styles.formNarrow}`} onSubmit={saveProfile}>
            {profileError ? <Alert tone="danger" title={profileError} /> : null}
            <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} />
            <Input label="Company" value={company} onChange={(event) => setCompany(event.target.value)} />
            <Input label="Contact email" type="email" value={contact} onChange={(event) => setContact(event.target.value)} />
            <div className={styles.actions}><Button type="submit" variant="primary" loading={saving}>Save profile</Button></div>
          </form>
        </TabsContent>

        <TabsContent value="password">
          <form className={`${styles.panel} ${styles.form} ${styles.formNarrow}`} onSubmit={changePassword}>
            {demo ? <Alert tone="info" title="Demo mode">There is no account to change. With Supabase connected this updates your real password.</Alert> : null}
            {passwordError ? <Alert tone="danger" title={passwordError} /> : null}
            <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
            <PasswordField label="Confirm password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
            <div className={styles.actions}><Button type="submit" variant="primary" loading={changing}>Change password</Button></div>
          </form>
        </TabsContent>

        <TabsContent value="appearance">
          <div className={`${styles.panel} ${styles.formNarrow}`}>
            <div className={styles.form}>
              <h2>Theme</h2>
              <ThemeSwitch theme={theme} onThemeChange={setTheme} label="Theme" />
            </div>
            <div className={styles.form}>
              <h2>Accent</h2>
              <div className={styles.swatches} role="group" aria-label="Accent colour">
                {accents.map((option) => (
                  <button key={option} type="button" className={styles.swatch} aria-pressed={accent === option} onClick={() => setAccent(option)}>
                    <span className={styles.dot} style={{ ['--dot' as string]: dot[option] }} />{option}
                  </button>
                ))}
              </div>
            </div>
            {demo ? (
              <div className={styles.form}>
                <h2>Demo data</h2>
                <p className={styles.muted}>Your edits are kept in this browser.</p>
                <div className={styles.actions} style={{ justifyContent: 'flex-start' }}>
                  <Button variant="ghost" onClick={() => { resetDemoData(); resetChecklist(); setDemoFailure(false); setFailing(false); data.reload(); toast({ type: 'success', title: 'Demo data reset' }) }}>Reset demo data</Button>
                  <Button variant="ghost" onClick={() => { const next = !failing; setDemoFailure(next); setFailing(next); data.reload() }}>{failing ? 'Stop the simulated outage' : 'Simulate a failed load'}</Button>
                </div>
              </div>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="support">
          <div className={styles.panel}>
            <p className={styles.muted}>Get help with anything you need.</p>
            <div className={styles.help}>
              <section className={styles.helpCard}>
                <h2><BookOpen size={18} strokeWidth={1.6} aria-hidden="true" />Documentation</h2>
                <p>Read how Shoot is put together.</p>
                <Button onClick={() => window.open(repoUrl, '_blank', 'noopener')}>Open the docs</Button>
              </section>
              <section className={styles.helpCard}>
                <h2><MessageCircleQuestion size={18} strokeWidth={1.6} aria-hidden="true" />Questions</h2>
                <p>Ask a question or report a problem.</p>
                <Button onClick={() => window.open(`${repoUrl}/issues`, '_blank', 'noopener')}>Open an issue</Button>
              </section>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/** Waits for the profile before the forms read it, so a direct visit to Settings never opens empty. */
export default function Section(props: SectionProps) {
  if (props.data.loading) return <SettingsSkeleton />
  if (props.data.error) return <div className="ad-grid arcdash__reveal"><h1 data-skel="title" className="ad-c-12">Settings</h1><div className="ad-c-12"><LoadError data={props.data} what="Settings" /></div></div>
  return <Settings {...props} />
}
