import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { hasSupabase, supabase } from '@/lib/supabase'

export type AuthUser = { id: string; email: string; name: string }

export type SignUpResult = { needsConfirmation: boolean }

type AuthValue = {
  /** `loading` only lasts until the stored session has been read. */
  status: 'loading' | 'signed-in' | 'signed-out'
  user: AuthUser | null
  /** True when no Supabase keys are set, so sign-in is a local demo session. */
  demo: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<SignUpResult>
  signOut: () => Promise<void>
}

const demoKey = 'shoot-demo-user'

const AuthContext = createContext<AuthValue | null>(null)

const nameFrom = (email: string) => email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

function readDemoUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(demoKey)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function fromSession(session: Session | null): AuthUser | null {
  if (!session) return null
  const email = session.user.email ?? ''
  const meta = session.user.user_metadata as { full_name?: string } | undefined
  return { id: session.user.id, email, name: meta?.full_name || nameFrom(email) }
}

/** Plain messages for the problems a person can fix, instead of the raw error from Supabase. */
function readable(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('invalid login')) return 'That email and password do not match.'
  if (text.includes('already registered') || text.includes('already been registered')) return 'An account with that email already exists. Sign in instead.'
  if (text.includes('password') && text.includes('characters')) return 'Use a password of at least 6 characters.'
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many tries. Wait a minute and try again.'
  if (text.includes('email not confirmed')) return 'Confirm your email first. The link is in the message we sent.'
  if (text.includes('fetch') || text.includes('network')) return 'Could not reach Supabase. Check your connection and your project URL.'
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => (hasSupabase ? null : readDemoUser()))
  const [loaded, setLoaded] = useState(!hasSupabase)

  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase.auth.getSession().then(({ data }) => {
      if (!live) return
      setUser(fromSession(data.session))
      setLoaded(true)
    }, () => { if (live) setLoaded(true) })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(fromSession(session)))
    return () => { live = false; data.subscription.unsubscribe() }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const demo = { id: 'demo-user', email, name: nameFrom(email) }
      window.localStorage.setItem(demoKey, JSON.stringify(demo))
      setUser(demo)
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(readable(error.message))
  }, [])

  const signUp = useCallback(async (name: string, email: string, password: string): Promise<SignUpResult> => {
    if (!supabase) {
      const demo = { id: 'demo-user', email, name: name || nameFrom(email) }
      window.localStorage.setItem(demoKey, JSON.stringify(demo))
      setUser(demo)
      return { needsConfirmation: false }
    }
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
    if (error) throw new Error(readable(error.message))
    // With email confirmation on, Supabase returns the user but no session until the link is opened.
    return { needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut()
    else window.localStorage.removeItem(demoKey)
    setUser(null)
  }, [])

  const value = useMemo<AuthValue>(() => ({
    status: !loaded ? 'loading' : user ? 'signed-in' : 'signed-out',
    user, demo: !hasSupabase, signIn, signUp, signOut,
  }), [loaded, user, signIn, signUp, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth needs an AuthProvider above it.')
  return value
}
