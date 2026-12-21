import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import type { Theme } from '@/components/arc/theme-switch/theme-switch'
import preset from './studio-preset.json'

export const accents = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose'] as const
export type Accent = (typeof accents)[number]
export type VisualStyle = 'shoot' | 'reference' | 'studio'

const themeKey = 'shoot-theme'
const accentKey = 'shoot-accent'
const styleKey = 'shoot-style'

function remembered(key: string): string | null {
  try { return window.localStorage.getItem(key) } catch { return null }
}

function remember(key: string, value: string) {
  try { window.localStorage.setItem(key, value) } catch { /* The choice just is not remembered. */ }
}

function initialTheme(): Theme {
  const saved = remembered(themeKey)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function initialAccent(studio: boolean): Accent {
  const saved = remembered(studio ? 'shoot-studio-accent' : accentKey)
  if (!saved && studio && accents.some(item => item === preset.accent)) return preset.accent as Accent
  return (accents as readonly string[]).includes(saved ?? '') ? (saved as Accent) : 'neutral'
}

export type Pairing = 'geist' | 'plex'
const pairingKey = 'shoot-studio-pairing'
export const pairingNames = { geist: 'Geist', plex: 'IBM Plex' } as const
function initialPairing(): Pairing {
  const saved = remembered(pairingKey)
  return saved === 'plex' || saved === 'geist' ? saved : preset.pairing === 'plex' ? 'plex' : 'geist'
}

type Preference = Theme | 'system'
type ThemeValue = { pairing: Pairing; setPairing: (next: Pairing) => void; preference: Preference; setPreference: (value: Preference) => void; style: VisualStyle; setStyle: (next: VisualStyle) => void; theme: Theme; accent: Accent; setTheme: (next: Theme) => void; setAccent: (next: Accent) => void }

const ThemeContext = createContext<ThemeValue | null>(null)

/**
 * Puts the Arc tokens on <html> for the whole app, so the landing page, sign-in and dashboard share one theme.
 * Visual style and light or dark mode are independent. Shoot accents stay saved while Reference uses its original palette.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [style, setStyleState] = useState<VisualStyle>(() => {
    if (__SHOOT_SITE__ && /^\/v3(?:\/|$)/.test(location.pathname)) return 'studio'
    if ((!__SHOOT_SITE__ && !__SHOOT_LEGACY__) || remembered(styleKey) === 'studio') return 'studio'
    return remembered(styleKey) === 'shoot' ? 'shoot' : 'reference'
  })
  const [theme, setThemeState] = useState<Theme>(initialTheme)
  const [preference, updatePreference] = useState<Preference>(() => {
    const value = remembered(themeKey)
    return value === 'light' || value === 'dark' ? value : 'system'
  })
  useEffect(() => {
    if (style !== 'studio' || preference !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setThemeState(media.matches ? 'dark' : 'light')
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [preference, style])
  const [pairing, setPairingState] = useState<Pairing>(initialPairing)
  const setPairing = useCallback((next: Pairing) => { setPairingState(next); remember(pairingKey, next) }, [])
  const [classicAccent, setClassicAccent] = useState<Accent>(() => initialAccent(false))
  const [studioAccent, setStudioAccent] = useState<Accent>(() => initialAccent(true))
  const accent = style === 'studio' ? studioAccent : classicAccent

  // A layout effect, so the tokens are on the page before the first paint and no unthemed frame shows.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('arcdash-on')
    root.setAttribute('data-style', style)
    root.setAttribute('data-theme', theme)
    root.setAttribute('data-accent', accent)
    if (style === 'studio') root.dataset.pairing = pairing
    else delete root.dataset.pairing
    if (__SHOOT_SITE__ && style === 'studio' && /^\/v3(?:\/|$)/.test(location.pathname)) remember(styleKey, style)
    root.classList.toggle('dark', theme === 'dark')
    root.style.removeProperty('background')
  }, [theme, accent, style, pairing])

  const setStyle = useCallback((next: VisualStyle) => {
    // A direct V3 link should not override the visitor's next choice on refresh.
    if (__SHOOT_SITE__ && next !== 'studio' && /^\/v3(?:\/|$)/.test(location.pathname)) {
      history.replaceState(history.state, '', (location.pathname.slice(3) || '/') + location.search + location.hash)
    }
    setStyleState(next)
    remember(styleKey, next)
  }, [])
  const setPreference = useCallback((next: Preference) => {
    updatePreference(next)
    remember(themeKey, next)
    setThemeState(next === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : next)
  }, [])
  const setTheme = setPreference
  const setAccent = useCallback((next: Accent) => {
    if (style === 'studio') setStudioAccent(next)
    else setClassicAccent(next)
    remember(style === 'studio' ? 'shoot-studio-accent' : accentKey, next)
  }, [style])
  const value = useMemo(() => ({ pairing, setPairing, style, setStyle, theme, accent, setTheme, setAccent, preference, setPreference }), [pairing, setPairing, preference, setPreference, style, setStyle, theme, accent, setTheme, setAccent])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme needs a ThemeProvider above it.')
  return value
}
