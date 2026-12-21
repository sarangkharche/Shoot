import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sitePath } from '@/lib/router'
import { useTheme } from '@/theme/theme'
import type { Session } from '@supabase/supabase-js'
import { configurationError, hasSupabase, supabase } from '@/lib/supabase'
import { readStored, writeStored } from '@/data/browser-storage'

export type AuthUser = { id: string; email: string; name: string }
export type SignUpResult = { needsConfirmation: boolean }

type AuthValue = {
  status: 'loading' | 'signed-in' | 'signed-out'
  user: AuthUser | null
  demo: boolean
  error: string
  signOutWarning: string
  recovery: boolean
  openDemo: () => Promise<void>
  retrySession: () => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<SignUpResult>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  resendConfirmation: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

const demoKey = 'shoot-demo-user'
const previousDemoKey = '/v3/shoot-demo-user'
const recoveryKey = import.meta.env.BASE_URL === '/' ? 'shoot-password-recovery' : sitePath('/shoot-password-recovery')
const AuthContext = createContext<AuthValue | null>(null)
const nameFrom = (email: string) => email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
const sameUser = (first: AuthUser | null, next: AuthUser | null) => first?.id === next?.id && first?.email === next?.email && first?.name === next?.name

function readDemoUser(key = demoKey): AuthUser | null {
  try {
    const value: unknown = JSON.parse(readStored(key) ?? 'null')
    if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'string'
      && 'email' in value && typeof value.email === 'string' && 'name' in value && typeof value.name === 'string') return value as AuthUser
  } catch { /* A malformed saved session is signed out. */ }
  return null
}

function fromSession(session: Session | null): AuthUser | null {
  if (!session) return null
  const email = session.user.email ?? ''
  const meta = session.user.user_metadata as { full_name?: string } | undefined
  return { id: session.user.id, email, name: typeof meta?.full_name === 'string' && meta.full_name ? meta.full_name : nameFrom(email) }
}

function readable(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('invalid login')) return 'That email and password do not match.'
  if (text.includes('already registered') || text.includes('already been registered')) return 'An account with that email already exists. Sign in instead.'
  if (text.includes('password') && text.includes('characters')) return 'Use a password that meets your project requirements.'
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many tries. Wait a minute and try again.'
  if (text.includes('email not confirmed')) return 'Confirm your email first. You can request another confirmation link.'
  if (text.includes('fetch') || text.includes('network')) return 'Could not reach your account service. Check your connection and try again.'
  if (text.includes('expired') || text.includes('otp') || text.includes('invalid token')) return 'This link is invalid or has expired. Request a new link.'
  return message
}

function rememberRecovery(session: Session | null) {
  try {
    if (session) window.sessionStorage.setItem(recoveryKey, JSON.stringify({ id: session.user.id, expires: session.expires_at }))
    else window.sessionStorage.removeItem(recoveryKey)
  } catch { /* Recovery still works for this visit when session storage is unavailable. */ }
}

function rememberedRecovery(session: Session | null): boolean {
  if (!session) return false
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(recoveryKey) ?? 'null') as { id?: string; expires?: number } | null
    return saved?.id === session.user.id && typeof saved.expires === 'number' && saved.expires > Date.now() / 1000
  } catch { return false }
}

// Capture the link before the SDK removes its parameters. A normal existing
// session on /reset-password is never enough to authorise the recovery screen.
function initialLink() {
  const url = new URL(window.location.href)
  const hash = new URLSearchParams(url.hash.slice(1))
  const token = hash.get('type') === 'recovery' ? hash.get('access_token') : null
  return {
    token,
    requested: Boolean(token || (url.pathname === sitePath('/reset-password') && url.searchParams.has('code'))),
    failed: Boolean(hash.get('error') || hash.get('error_code') || hash.get('error_description') || url.searchParams.get('error') || url.searchParams.get('error_code') || url.searchParams.get('error_description')),
  }
}
const link = initialLink()

function cleanAuthUrl() {
  const url = new URL(window.location.href)
  const hash = new URLSearchParams(url.hash.slice(1))
  let changed = false
  for (const key of ['access_token', 'refresh_token', 'expires_at', 'expires_in', 'token_type', 'type', 'code', 'error', 'error_code', 'error_description']) {
    if (url.searchParams.has(key)) { url.searchParams.delete(key); changed = true }
    if (hash.has(key)) { hash.delete(key); changed = true }
  }
  if (changed) {
    url.hash = hash.toString()
    window.history.replaceState(window.history.state, '', url)
  }
}

function SiteAuthProvider({ children }: { children: ReactNode }) {
  const { style } = useTheme()
  return <SessionProvider studioSite={style === 'studio'}>{children}</SessionProvider>
}

export const AuthProvider = __SHOOT_SITE__ ? SiteAuthProvider : SessionProvider

function SessionProvider({ children, studioSite = false }: { children: ReactNode; studioSite?: boolean }) {
  const demo = !hasSupabase && !configurationError
  const [user, setUser] = useState<AuthUser | null>(() => demo ? readDemoUser() ?? (studioSite ? readDemoUser(previousDemoKey) : null) : null)

  // Restore a visitor from the former /v3/ site without replacing a shared session.
  useEffect(() => {
    if (!demo || !studioSite || readDemoUser()) return
    const previous = readDemoUser(previousDemoKey)
    if (previous) {
      writeStored(demoKey, JSON.stringify(previous))
      setUser(previous)
    }
  }, [demo, studioSite])
  const [loaded, setLoaded] = useState(!supabase)
  const [error, setError] = useState(configurationError || (link.failed ? 'This link is invalid or has expired. Request a new link.' : ''))
  const [signOutWarning, setSignOutWarning] = useState('')
  const [recovery, setRecovery] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const retrySession = useCallback(() => { setLoaded(false); setError(''); setAttempt((value) => value + 1) }, [])

  useEffect(() => {
    if (!supabase) { setLoaded(true); return }
    let live = true
    let authEvent = false
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!live) return
      authEvent = true
      const next = fromSession(session)
      setUser((current) => sameUser(current, next) ? current : next)
      if (event === 'PASSWORD_RECOVERY' && session && !link.failed && (link.requested || rememberedRecovery(session))) {
        rememberRecovery(session)
        setRecovery(true)
        setError('')
      } else if (event === 'SIGNED_OUT') {
        rememberRecovery(null)
        link.requested = false
        setRecovery(false)
      }
    })
    supabase.auth.getSession().then(({ data: sessionData, error: failure }) => {
      if (!live) return
      if (failure) setError(readable(failure.message))
      else {
        const session = sessionData.session
        if (!authEvent) {
          const next = fromSession(session)
          setUser((current) => sameUser(current, next) ? current : next)
        }
        if (!link.failed && session && (link.token === session.access_token || rememberedRecovery(session))) {
          rememberRecovery(session)
          setRecovery(true)
        }
      }
      link.token = null
      cleanAuthUrl()
      setLoaded(true)
    }, () => {
      if (live) {
        link.token = null
        cleanAuthUrl()
        setError('Your session could not be loaded. Check your connection and try again.')
        setLoaded(true)
      }
    })
    return () => { live = false; data.subscription.unsubscribe() }
  }, [attempt])

  const openDemo = useCallback(async () => {
    if (!demo) throw new Error(configurationError || 'Demo mode is unavailable while a real account service is configured.')
    const visitor = { id: 'demo-user', email: 'demo@example.com', name: 'Demo visitor' }
    writeStored(demoKey, JSON.stringify(visitor))
    setUser(visitor)
    setError('')
    setSignOutWarning('')
  }, [demo])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error(configurationError || 'Open the demo to explore without an account.')
    const { data, error: failure } = await supabase.auth.signInWithPassword({ email, password })
    if (failure) throw new Error(readable(failure.message))
    setUser(fromSession(data.session))
    setError('')
    setSignOutWarning('')
    setRecovery(false)
    link.requested = false
    rememberRecovery(null)
  }, [])

  const signUp = useCallback(async (name: string, email: string, password: string): Promise<SignUpResult> => {
    if (!supabase) throw new Error(configurationError || 'Open the demo to explore without an account.')
    const { data, error: failure } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: window.location.origin + sitePath('/sign-in') } })
    if (failure) throw new Error(readable(failure.message))
    if (data.session) { setUser(fromSession(data.session)); setSignOutWarning('') }
    setError('')
    return { needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    setSignOutWarning('')
    if (!supabase) {
      writeStored(demoKey, null)
      if (__SHOOT_SITE__) writeStored(previousDemoKey, null)
      setUser(null)
      return
    }
    const { error: failure } = await supabase.auth.signOut()
    if (failure) {
      // The SDK can remove the local session even when remote revocation fails.
      const { data, error: sessionFailure } = await supabase.auth.getSession()
      if (sessionFailure) {
        const message = `Sign out could not be confirmed. ${readable(sessionFailure.message)}`
        setSignOutWarning(message)
        throw new Error(message)
      }
      setUser(fromSession(data.session))
      if (!data.session) { setRecovery(false); rememberRecovery(null) }
      const message = data.session ? `Could not sign out. ${readable(failure.message)}` : 'You signed out on this device. We could not confirm sign out on your other devices. Sign in when your connection returns and sign out again to retry.'
      if (!data.session) setSignOutWarning(message)
      throw new Error(message)
    }
    setUser(null)
    setRecovery(false)
    link.requested = false
    rememberRecovery(null)
    setError('')
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error(configurationError || 'Password reset needs a connected account service.')
    const { error: failure } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + sitePath('/reset-password') })
    if (failure) throw new Error(readable(failure.message))
  }, [])

  const resendConfirmation = useCallback(async (email: string) => {
    if (!supabase) throw new Error(configurationError || 'Confirmation needs a connected account service.')
    const { error: failure } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin + sitePath('/sign-in') } })
    if (failure) throw new Error(readable(failure.message))
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error(configurationError || 'There is no password to change in the demo.')
    const { error: failure } = await supabase.auth.updateUser({ password })
    if (failure) throw new Error(readable(failure.message))
    setRecovery(false)
    link.requested = false
    rememberRecovery(null)
    setError('')
  }, [])

  const value = useMemo<AuthValue>(() => ({
    status: !loaded ? 'loading' : user ? 'signed-in' : 'signed-out',
    user, demo, error, signOutWarning, recovery, openDemo, retrySession, signIn, signUp, signOut, resetPassword, resendConfirmation, updatePassword,
  }), [loaded, user, demo, error, signOutWarning, recovery, openDemo, retrySession, signIn, signUp, signOut, resetPassword, resendConfirmation, updatePassword])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth needs an AuthProvider above it.')
  return value
}
