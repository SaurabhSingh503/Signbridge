import { Button } from '../components/Button'
import { StatusPill } from '../components/StatusPill'
import { ConfidenceRing } from '../components/ConfidenceRing'
import { useSettings } from '../features/settings/SettingsContext'
import type { ThemeChoice } from '../features/settings/SettingsContext'

function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 512 512" aria-hidden="true">
      <path d="M96 340c40-110 120-170 160-170" fill="none" stroke="var(--accent)" strokeWidth="44" strokeLinecap="round" />
      <path d="M416 340c-40-110-120-170-160-170" fill="none" stroke="var(--warm)" strokeWidth="44" strokeLinecap="round" />
      <circle cx="256" cy="170" r="28" fill="var(--text)" />
    </svg>
  )
}

function HandSketch() {
  return (
    <svg className="hand" viewBox="0 0 200 200" aria-hidden="true">
      <g className="hand__bones">
        <path d="M100 170 L70 140 L55 115 L45 95" />
        <path d="M100 170 L85 130 L80 95 L78 70 L77 50" />
        <path d="M100 170 L100 125 L100 88 L100 62 L100 40" />
        <path d="M100 170 L115 130 L120 95 L122 72 L124 55" />
        <path d="M100 170 L128 140 L138 112 L144 95 L148 80" />
      </g>
      <g className="hand__joints">
        {[
          [100, 170], [70, 140], [55, 115], [45, 95],
          [85, 130], [80, 95], [78, 70], [77, 50],
          [100, 125], [100, 88], [100, 62], [100, 40],
          [115, 130], [120, 95], [122, 72], [124, 55],
          [128, 140], [138, 112], [144, 95], [148, 80],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" />
        ))}
      </g>
    </svg>
  )
}

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'system', label: 'Auto' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
]

export default function App() {
  const { theme, setTheme, textScale, setTextScale } = useSettings()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar container">
        <div className="brand">
          <Mark />
          <span className="brand__name">SignBridge</span>
        </div>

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
          <div className="seg" role="group" aria-label="Text size">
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

      <main id="main" className="container hero">
        <section className="hero__copy">
          <p className="eyebrow">Indian Sign Language · Research prototype</p>
          <h1 className="hero__title">
            Two languages,
            <br />
            one <em>conversation.</em>
          </h1>
          <p className="hero__lead">
            SignBridge recognises a small, carefully chosen set of signs, tells you when it
            is unsure, and lets you confirm every word before it is spoken. Your video stays
            on your device.
          </p>
          <div className="hero__actions">
            <Button size="lg">Start conversation</Button>
            <Button size="lg" variant="secondary">
              Try demo
            </Button>
          </div>
          <p className="hero__note">
            Design preview. No model is connected yet, so everything shown is sample content.
          </p>
        </section>

        <section className="stage-wrap" aria-label="Sample conversation preview">
          <div className="stage">
            <span className="stage__corner stage__corner--tl" />
            <span className="stage__corner stage__corner--tr" />
            <span className="stage__corner stage__corner--bl" />
            <span className="stage__corner stage__corner--br" />
            <div className="stage__status">
              <StatusPill tone="live">Camera on · Sample</StatusPill>
            </div>
            <HandSketch />
            <p className="stage__hint">Keep hands and upper body inside the frame</p>
          </div>

          <div className="card readout">
            <ConfidenceRing value={0.86} />
            <div className="readout__body">
              <p className="eyebrow">You signed</p>
              <p className="readout__text">“Where is the library?”</p>
              <div className="readout__actions">
                <Button variant="secondary">Edit</Button>
                <Button>Confirm</Button>
                <Button variant="ghost">Speak this</Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="container footer">
        Educational research prototype. Not a certified interpreter or a replacement for a
        human interpreter.
      </footer>
    </>
  )
}