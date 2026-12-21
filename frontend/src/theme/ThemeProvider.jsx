import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getToggleOrigin, playThemeReveal } from './themeReveal.js'
import './themeReveal.css'

const STORAGE_KEY = 'portfolio-theme'

const ThemeContext = createContext(null)

function readInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'light' ? 'light' : 'dark'
}

function commitThemeToDocument(next) {
  document.documentElement.setAttribute('data-theme', next)
  document.documentElement.style.colorScheme = next === 'light' ? 'light' : 'dark'
  window.localStorage.setItem(STORAGE_KEY, next)
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme)
  const transitioning = useRef(false)

  useLayoutEffect(() => {
    const root = document.documentElement
    if (root.classList.contains('theme-reveal-active') || root.classList.contains('theme-settle')) {
      return
    }
    commitThemeToDocument(theme)
  }, [theme])

  const toggleTheme = useCallback(
    (event) => {
      if (transitioning.current) return
      const next = theme === 'dark' ? 'light' : 'dark'
      const origin = getToggleOrigin(event)

      transitioning.current = true
      playThemeReveal({
        origin,
        nextTheme: next,
        onCommit: () => {
          commitThemeToDocument(next)
          setTheme(next)
        },
      }).finally(() => {
        transitioning.current = false
      })
    },
    [theme],
  )

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return ctx
}