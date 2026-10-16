import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'
import { Input } from '@/components/arc/input/input'
import { PasswordField } from '@/components/arc/password-field/password-field'
import { Wordmark } from '@/brand/brand'
import { Link, type Route } from '@/lib/router'
import { useAuth } from './auth'
import './auth.css'

type Props = { mode: 'sign-in' | 'sign-up'; go: (to: Route, options?: { replace?: boolean }) => void }

/** One page for both forms, so the layout, errors and demo notice stay in step. */
export default function AuthPage({ mode, go }: Props) {
  const { signIn, signUp, demo } = useAuth()
  const signingUp = mode === 'sign-up'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setError('')
    setNotice('')
    if (!demo && password.length < 6) return setError('Use a password of at least 6 characters.')
    setBusy(true)
    try {
      if (signingUp) {
        const result = await signUp(name.trim(), email.trim(), password)
        if (result.needsConfirmation) {
          setNotice(`We sent a link to ${email.trim()}. Open it to confirm your account, then sign in.`)
          setBusy(false)
          return
        }
      } else {
        await signIn(email.trim(), password)
      }
      go('/dashboard', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong. Try again.')
      setBusy(false)
    }
  }

  return (
    <main className="auth">
      <div className="auth__panel">
        <Link to="/" go={go} className="auth__brand" aria-label="Shoot home"><Wordmark /></Link>
        <h1>{signingUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth__lede">{signingUp ? 'Start with the demo dashboard and make it yours.' : 'Sign in to open your dashboard.'}</p>

        {demo ? (
          <Alert tone="info" title="Demo mode">
            No Supabase keys are set, so any email and password opens the demo dashboard. Add your keys to <code>.env</code> to use real accounts.
          </Alert>
        ) : null}
        {error ? <Alert tone="danger" title={error} /> : null}
        {notice ? <Alert tone="success" title="Check your email">{notice}</Alert> : null}

        <form className="auth__form" onSubmit={submit} noValidate={false}>
          {signingUp ? <Input label="Name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /> : null}
          <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <PasswordField label="Password" autoComplete={signingUp ? 'new-password' : 'current-password'} required={!demo} value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button type="submit" variant="primary" size="lg" loading={busy}>{signingUp ? 'Create account' : 'Sign in'}</Button>
        </form>

        <p className="auth__switch">
          {signingUp ? 'Already have an account? ' : 'New here? '}
          <Link to={signingUp ? '/sign-in' : '/sign-up'} go={go} className="ad-link">{signingUp ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </main>
  )
}
