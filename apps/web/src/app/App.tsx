import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Button } from '../components/Button'
import { StatusPill } from '../components/StatusPill'
import { ConfidenceRing } from '../components/ConfidenceRing'
import { useSettings } from '../features/settings/SettingsContext'
import type { ThemeChoice } from '../features/settings/SettingsContext'

/* ---------- Sample content (design preview only) ---------- */
const PHRASES = [
  'Where is the library?',
  'Thank you.',
  'I need help.',
  'Please wait.',
  'Where is the office?',
]

const WORDS = [
  'Hello', 'Thank you', 'Please', 'Help', 'Where', 'Library',
  'Office', 'Washroom', 'Yes', 'No', 'Repeat', 'Wait',
]

const STEPS = [
  {
    n: '01',
    t: 'Sign',
    d: 'Keep your hands and upper body in frame. The camera starts only when you press Start.',
  },
  {
    n: '02',
    t: 'Recognise',
    d: 'Hand and body landmarks are read on your device and matched to a small, reviewed vocabulary.',
  },
  {
    n: '03',
    t: 'Confirm',
    d: 'You see the text first. If the model is unsure, it says so and asks you to repeat.',
  },
  {
    n: '04',
    t: 'Reply',
    d: 'Speak the confirmed message aloud, and show the other person’s reply as live text.',
  },
]

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'system', label: 'Auto' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
]

/* ---------- Small helpers ---------- */
function useTyper(phrases: string[]) {
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)

  useEffect(() => {
    if (reduced) return
    const full = phrases[i]
    if (n < full.length) {
      const t = setTimeout(() => setN(n + 1), 55)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setI((i + 1) % phrases.length)
      setN(0)
    }, 1900)
    return () => clearTimeout(t)
  }, [i, n, phrases, reduced])

  return reduced ? phrases[0] : phrases[i].slice(0, n)
}

function Spot({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`spot ${className}`.trim()}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      {children}
    </div>
  )
}

function Mark() {
  return (
    <svg width="32" height="32" viewBox="0 0 512 512" aria-hidden="true">
      <path d="M96 340c40-110 120-170 160-170" fill="none" stroke="var(--accent)" strokeWidth="44" strokeLinecap="round" />
      <path d="M416 340c-40-110-120-170-160-170" fill="none" stroke="var(--warm)" strokeWidth="44" strokeLinecap="round" />
      <circle cx="256" cy="170" r="28" fill="var(--text)" />
    </svg>
  )
}

const JOINTS: [number, number][] = [
  [100, 170], [70, 140], [55, 115], [45, 95],
  [85, 130], [80, 95], [78, 70], [77, 50],
  [100, 125], [100, 88], [100, 62], [100, 40],
  [115, 130], [120, 95], [122, 72], [124, 55],
  [128, 140], [138, 112], [144, 95], [148, 80],
]

function HandScene() {
  return (
    <svg className="hand" viewBox="0 0 320 260" aria-hidden="true">
      <g className="hand__body">
        <circle cx="160" cy="70" r="30" />
        <path d="M50 260 C60 180 110 150 160 150 C210 150 260 180 270 260" />
      </g>
      <g transform="translate(112 48) scale(0.92)">
        <g className="hand__bones">
          <path d="M100 170 L70 140 L55 115 L45 95" />
          <path d="M100 170 L85 130 L80 95 L78 70 L77 50" />
          <path d="M100 170 L100 125 L100 88 L100 62 L100 40" />
          <path d="M100 170 L115 130 L120 95 L122 72 L124 55" />
          <path d="M100 170 L128 140 L138 112 L144 95 L148 80" />
        </g>
        <g className="hand__joints">
          {JOINTS.map(([x, y], idx) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" style={{ '--i': idx } as CSSProperties} />
          ))}
        </g>
      </g>
    </svg>
  )
}

/* ---------- Page ---------- */
export default function App() {
  const { theme, setTheme, textScale, setTextScale } = useSettings()
  const typed = useTyper(PHRASES)

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <div className="aurora" aria-hidden="true">
        <span /><span /><span />
      </div>

      <header className="container nav">
        <a className="brand" href="#top" aria-label="SignBridge home">
          <Mark />
          <span className="brand__name">SignBridge</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#vocabulary">Vocabulary</a>
          <a href="#principles">Principles</a>
        </nav>

        <div className="controls">
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map((t) => (
              <button key={t.id} type="button" className="seg__btn"
                aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="seg seg--text" role="group" aria-label="Text size">
            {[{ v: 1, l: 'A' }, { v: 1.15, l: 'A+' }, { v: 1.3, l: 'A++' }].map((o) => (
              <button key={o.v} type="button" className="seg__btn"
                aria-pressed={textScale === o.v} aria-label={`Text size ${o.l}`}
                onClick={() => setTextScale(o.v)}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="top" className="container hero">
          <div className="hero__copy">
            <p className="badge rise" style={{ '--d': 0 } as CSSProperties}>
              <span className="badge__dot" aria-hidden="true" />
              Indian Sign Language · Research prototype
            </p>
            <h1 className="hero__title rise" style={{ '--d': 1 } as CSSProperties}>
              Two languages,
              <br />
              one <em className="grad">conversation.</em>
            </h1>
            <p className="hero__lead rise" style={{ '--d': 2 } as CSSProperties}>
              SignBridge reads a small, carefully chosen set of signs through your camera,
              tells you honestly when it is unsure, and lets you confirm every word before
              it is spoken.
            </p>
            <div className="hero__actions rise" style={{ '--d': 3 } as CSSProperties}>
              <Button size="lg">Start conversation</Button>
              <Button size="lg" variant="secondary">Try demo</Button>
            </div>
            <ul className="trust rise" style={{ '--d': 4 } as CSSProperties}>
              <li>On-device processing</li>
              <li>No video saved</li>
              <li>Says “not sure”</li>
            </ul>
          </div>

          <div className="stage-wrap rise" style={{ '--d': 2 } as CSSProperties}>
            <div className="stage-frame">
              <div className="stage">
                <div className="stage__scan" />
                <span className="corner corner--tl" />
                <span className="corner corner--tr" />
                <span className="corner corner--bl" />
                <span className="corner corner--br" />

                <div className="stage__status">
                  <StatusPill tone="live">Camera on · Sample</StatusPill>
                </div>

                <span className="chip chip--a">Hand detected</span>
                <span className="chip chip--b">Upper body in frame</span>

                <HandScene />
                <p className="stage__hint">Design preview · sample data, no model connected</p>
              </div>
            </div>

            <div className="card caption">
              <ConfidenceRing value={0.86} />
              <div className="caption__body">
                <p className="eyebrow">You signed · sample</p>
                <p className="caption__text" aria-hidden="true">
                  “{typed}
                  <span className="caret" />”
                </p>
                <p className="sr-only">Sample prediction: Where is the library?</p>
                <div className="caption__actions">
                  <Button variant="secondary">Edit</Button>
                  <Button>Confirm</Button>
                  <Button variant="ghost">Speak this</Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Vocabulary strip ---------- */}
        <section id="vocabulary" aria-labelledby="vocab-h" className="vocab">
          <h2 id="vocab-h" className="sr-only">Sample vocabulary</h2>
          <div className="marquee">
            <ul className="marquee__track">
              {[...WORDS, ...WORDS].map((w, i) => (
                <li key={i} className="tag" aria-hidden={i >= WORDS.length}>{w}</li>
              ))}
            </ul>
          </div>
          <p className="container vocab__note">
            Sample words only. The final vocabulary is chosen and reviewed with an ISL advisor.
          </p>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className="container section" aria-labelledby="how-h">
          <p className="eyebrow">How it works</p>
          <h2 id="how-h" className="section__title">Four steps, you stay in control.</h2>
          <div className="steps">
            {STEPS.map((s) => (
              <Spot key={s.n}>
                <span className="step__n" aria-hidden="true">{s.n}</span>
                <h3 className="step__t">{s.t}</h3>
                <p className="step__d">{s.d}</p>
              </Spot>
            ))}
          </div>
        </section>

        {/* ---------- Principles ---------- */}
        <section id="principles" className="container section" aria-labelledby="pr-h">
          <p className="eyebrow">Principles</p>
          <h2 id="pr-h" className="section__title">Built to be trusted, not just impressive.</h2>

          <div className="principles">
            <Spot>
              <h3>Honest by design</h3>
              <p>
                Sign language is a full language, not English acted out by hands. SignBridge
                supports a limited vocabulary and never invents fluent sentences.
              </p>
            </Spot>
            <Spot>
              <h3>Private by default</h3>
              <p>
                The camera turns on only after you choose. Video is processed on your device
                and is not recorded or uploaded by default.
              </p>
            </Spot>
            <Spot>
              <h3>Accessible from day one</h3>
              <p>
                Keyboard control, adjustable text size, high contrast, visible captions and a
                typed fallback. Nothing depends on colour or sound alone.
              </p>
            </Spot>
          </div>

          <dl className="commit">
            <div>
              <dt>0</dt>
              <dd>videos saved by default</dd>
            </div>
            <div>
              <dt>20–30</dt>
              <dd>reviewed signs (project target)</dd>
            </div>
            <div>
              <dt>Held-out</dt>
              <dd>signers used for testing</dd>
            </div>
          </dl>
        </section>

        {/* ---------- Call to action ---------- */}
        <section className="container section">
          <div className="cta">
            <h2>Ready to see it work?</h2>
            <p>Try the guided demo first, or set up your camera and start a conversation.</p>
            <div className="hero__actions">
              <Button size="lg">Start conversation</Button>
              <Button size="lg" variant="secondary">Try demo</Button>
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