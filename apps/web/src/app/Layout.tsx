import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { Mark } from '../components/Mark'
import { useSettings } from '../features/settings/SettingsContext'
import type { ThemeChoice } from '../features/settings/SettingsContext'

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/conversation', label: 'Talk', icon: 'chat' },
  { to: '/vocabulary', label: 'Signs', icon: 'hand' },
  { to: '/about', label: 'About', icon: 'info' },
  { to: '/settings', label: 'Settings', icon: 'sliders' },
]

const TITLES: Record<string, string> = {
  '/': 'SignBridge',
  '/about': 'About · SignBridge',
  '/setup': 'Camera setup · SignBridge',
  '/conversation': 'Conversation · SignBridge',
  '/vocabulary': 'Vocabulary · SignBridge',
  '/settings': 'Settings · SignBridge',
}

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'system', label: 'Auto' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
]

export default function Layout() {
  const { theme, setTheme, textScale, setTextScale } = useSettings()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // On each page change: reset scroll, update the title, and move focus to
  // the page so keyboard and screen-reader users start at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = TITLES[pathname] ?? 'SignBridge'
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="container nav">
        <Link className="brand" to="/" aria-label="SignBridge home">
          <Mark />
          <span className="brand__name">SignBridge</span>
        </Link>

        <nav className="nav__links" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="controls">
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="seg__btn"
                aria-pressed={theme === t.id}
                onClick={() => setTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="seg seg--text" role="group" aria-label="Text size">
            {[
              { v: 1, l: 'A' },
              { v: 1.15, l: 'A+' },
              { v: 1.3, l: 'A++' },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                className="seg__btn"
                aria-pressed={textScale === o.v}
                aria-label={`Text size ${o.l}`}
                onClick={() => setTextScale(o.v)}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="container footer">
        Educational research prototype. Not a certified interpreter or a replacement for a human
        interpreter.
      </footer>

      {/* Phone navigation */}
      <nav className="tabbar" aria-label="Main (mobile)">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}>
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}