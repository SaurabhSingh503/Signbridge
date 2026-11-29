import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeChoice = 'system' | 'dark' | 'light'

type Settings = {
  theme: ThemeChoice
  textScale: number
  highContrast: boolean
}

type SettingsContextValue = Settings & {
  setTheme: (t: ThemeChoice) => void
  setTextScale: (n: number) => void
  setHighContrast: (v: boolean) => void
}

const KEY = 'signbridge:settings:v1'
const DEFAULTS: Settings = { theme: 'system', textScale: 1, highContrast: false }

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable: fall back to defaults */
  }
  return DEFAULTS
}

const Ctx = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)

  useEffect(() => {
    const root = document.documentElement
    const media = matchMedia('(prefers-color-scheme: light)')

    const apply = () => {
      const resolved =
        settings.theme === 'system' ? (media.matches ? 'light' : 'dark') : settings.theme
      root.dataset.theme = resolved
    }
    apply()
    root.style.setProperty('--text-scale', String(settings.textScale))
    if (settings.highContrast) root.dataset.contrast = 'high'
    else delete root.dataset.contrast

    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      /* ignore */
    }

    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [settings])

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
      setTextScale: (textScale) => setSettings((s) => ({ ...s, textScale })),
      setHighContrast: (highContrast) => setSettings((s) => ({ ...s, highContrast })),
    }),
    [settings],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSettings() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}