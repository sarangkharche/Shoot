import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import type { Theme } from '@/components/arc/theme-switch/theme-switch'

export const accents = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose'] as const
export type Accent = (typeof accents)[number]
export type VisualStyle = 'shoot' | 'reference'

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

function initialAccent(): Accent {
  const saved = remembered(accentKey)
  return (accents as readonly string[]).includes(saved ?? '') ? (saved as Accent) : 'neutral'
}

type ThemeValue = { style: VisualStyle; setStyle: (next: VisualStyle) => void; theme: Theme; accent: Accent; setTheme: (next: Theme) => void; setAccent: (next: Accent) => void }

const ThemeContext = createContext<ThemeValue | null>(null)

/**
 * Puts the Arc tokens on <html> for the whole app, so the landing page, sign-in and dashboard share one theme.
 * Visual style and light or dark mode are independent. Shoot accents stay saved while Reference uses its original palette.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [style, setStyleState] = useState<VisualStyle>(() => remembered(styleKey) === 'shoot' ? 'shoot' : 'reference')
  const [theme, setThemeState] = useState<Theme>(initialTheme)
  const [accent, setAccentState] = useState<Accent>(initialAccent)

  // A layout effect, so the tokens are on the page before the first paint and no unthemed frame shows.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('arcdash-on')
    root.setAttribute('data-style', style)
    root.setAttribute('data-theme', theme)
    root.setAttribute('data-accent', accent)
    root.classList.toggle('dark', theme === 'dark')
    root.style.removeProperty('background')
  }, [theme, accent, style])

  const setStyle = useCallback((next: VisualStyle) => { setStyleState(next); remember(styleKey, next) }, [])
  const setTheme = useCallback((next: Theme) => { setThemeState(next); remember(themeKey, next) }, [])
  const setAccent = useCallback((next: Accent) => { setAccentState(next); remember(accentKey, next) }, [])
  const value = useMemo(() => ({ style, setStyle, theme, accent, setTheme, setAccent }), [style, setStyle, theme, accent, setTheme, setAccent])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme needs a ThemeProvider above it.')
  return value
}
