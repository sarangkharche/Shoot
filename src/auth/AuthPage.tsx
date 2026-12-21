import { useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import { Input } from '@/components/arc/input/input'
import { PasswordField } from '@/components/arc/password-field/password-field'
import { Wordmark } from '@/brand/brand'
import { Link, sitePath, type Route } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import { useAuth } from './auth'
import './auth.css'

type Mode = 'sign-in' | 'sign-up' | 'forgot-password' | 'reset-password'
type Props = { mode: Mode; go: (to: Route, options?: { replace?: boolean }) => void }

const headings: Record<Mode, string> = {
  'sign-in': 'Welcome back',
  'sign-up': 'Create your account',
  'forgot-password': 'Reset your password',
  'reset-password': 'Choose a new password',
}

export default function AuthPage({ mode, go }: Props) {
  const { style } = useTheme()
  const { signIn, signUp, demo, openDemo, recovery, status, error: sessionError, signOutWarning, retrySession, resetPassword, resendConfirmation, updatePassword } = useAuth()
  const signingUp = mode === 'sign-up'
  const requestingReset = mode === 'forgot-password'
  const resetting = mode === 'reset-password'
  const preview = demo && style === 'studio' && (mode === 'sign-in' || signingUp)
  const validRecovery = recovery && status === 'signed-in'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  async function enterDemo() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await openDemo()
      go('/dashboard', { replace: true })
    } catch {
      setError('The demo could not be opened. Please try again.')
    } finally { setBusy(false) }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setError('')
    setNotice('')
    if (resetting && (!validRecovery || password !== confirm)) return setError(validRecovery ? 'Those passwords do not match.' : 'Open a new password reset link to continue.')
    if (!requestingReset && (signingUp || resetting) && !demo && password.length < 6) return setError('Use a password of at least 6 characters.')
    setBusy(true)
    try {
      if (requestingReset) {
        await resetPassword(email.trim())
        setNotice('If an account uses that email, a password reset link is on its way. Check your inbox.')
      } else if (resetting) {
        await updatePassword(password)
        go('/dashboard', { replace: true })
      } else if (signingUp) {
        const result = await signUp(name.trim(), email.trim(), password)
        if (result.needsConfirmation) {
          setNeedsConfirmation(true)
          setNotice('Check your inbox for a link to confirm your email. Then come back to sign in.')
        } else go('/dashboard', { replace: true })
      } else {
        await signIn(email.trim(), password)
        go('/dashboard', { replace: true })
      }
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : style === 'studio' ? 'The account request failed. Check your connection and try again.' : 'Something went wrong. Try again.'
      setError(message)
      if (message.toLowerCase().includes('confirm your email')) setNeedsConfirmation(true)
    } finally { setBusy(false) }
  }

  async function resend() {
    if (resending) return
    setResending(true)
    setError('')
    try {
      await resendConfirmation(email.trim())
      setNotice('If your account needs confirmation, a new link is on its way. Check your inbox.')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'The confirmation link could not be sent. Try again.') }
    finally { setResending(false) }
  }

  const lede = signingUp ? 'Start with the dashboard and make it yours.' : requestingReset ? 'Enter your account email and we will send you a reset link.' : resetting ? 'Use a password you have not used before.' : 'Sign in to open your dashboard.'
  const action = signingUp ? 'Create account' : requestingReset ? 'Send reset link' : resetting ? 'Save new password' : 'Sign in'

  return (
    <main className="auth">
      <div className="auth__panel">
        <Link to="/" go={go} className="auth__brand" aria-label="Back to landing page">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <Wordmark />
        </Link>
        <header className="auth__heading">
          <h1>{preview ? (signingUp ? 'Sign up preview' : 'Sign in preview') : style === 'studio' && mode === 'sign-in' ? 'Sign in' : headings[mode]}</h1>
          <p className="auth__lede">{preview
            ? <>These fields show sample details. Open the demo without an account or <a className="ad-link" href={sitePath('/#connect')}>set up Supabase</a> in your own project.</>
            : lede}</p>
        </header>
        {demo && !preview ? <Alert tone="info" title="Demo mode">Account forms are examples. Open the demo from the home page to explore without an account.</Alert> : null}
        {signOutWarning ? <Alert tone="warning" title="Sign out update">{signOutWarning}</Alert> : null}
        {sessionError && !resetting ? <Alert tone="danger" title={sessionError}><Button variant="ghost" size="sm" onClick={retrySession}>Try again</Button></Alert> : null}
        {error ? <Alert tone="danger" title={error} /> : null}
        {notice ? <Alert tone="success" title="Check your email">{notice}</Alert> : null}
        {preview ? (
          <div className="auth__form">
            {signingUp ? <Input label="Name" autoComplete="off" readOnly value="Demo visitor" /> : null}
            <Input label="Email" type="email" autoComplete="off" readOnly value="demo@example.com" />
            <PasswordField label="Password" autoComplete="off" readOnly value="sample only" />
            <Button variant="primary" size="lg" loading={busy} onClick={() => void enterDemo()}>Open the demo</Button>
          </div>
        ) : resetting && !validRecovery ? (
          <>
            <Alert tone="warning" title="A password reset link is needed">{sessionError || 'This link is missing, expired or has already been used. Request a new one to continue.'}</Alert>
            <Link to="/forgot-password" go={go} className="ad-link">Request a new reset link</Link>
          </>
        ) : (
          <form className="auth__form" onSubmit={submit}>
            {signingUp ? <Input label="Name" autoComplete="name" disabled={busy} value={name} onChange={event => setName(event.target.value)} /> : null}
            {!resetting ? <Input label="Email" type="email" autoComplete="email" disabled={busy || resending} required value={email} onChange={event => setEmail(event.target.value)} /> : null}
            {!requestingReset ? <PasswordField label={resetting ? 'New password' : 'Password'} autoComplete={signingUp || resetting ? 'new-password' : 'current-password'} disabled={busy} required={!demo} value={password} onChange={event => setPassword(event.target.value)} /> : null}
            {resetting ? <PasswordField label="Confirm password" autoComplete="new-password" disabled={busy} required value={confirm} onChange={event => setConfirm(event.target.value)} /> : null}
            <Button type="submit" variant="primary" size="lg" loading={busy} disabled={demo && (requestingReset || resetting)}>{action}</Button>
          </form>
        )}
        {needsConfirmation && !demo ? <Button variant="secondary" loading={resending} onClick={() => void resend()}>Resend confirmation email</Button> : null}
        {mode === 'sign-in' && !demo ? <Link to="/forgot-password" go={go} className="ad-link">Forgot your password?</Link> : null}
        <p className="auth__switch">
          {preview ? (
            <Link to={signingUp ? '/sign-in' : '/sign-up'} go={go} className="ad-link">{signingUp ? 'Preview sign in' : 'Preview sign up'}</Link>
          ) : (
            <>
              {signingUp ? 'Already have an account? ' : requestingReset || resetting ? 'Remember your password? ' : 'New here? '}
              <Link to={signingUp || requestingReset || resetting ? '/sign-in' : '/sign-up'} go={go} className="ad-link">{signingUp || requestingReset || resetting ? 'Sign in' : 'Create an account'}</Link>
            </>
          )}
        </p>
      </div>
    </main>
  )
}
