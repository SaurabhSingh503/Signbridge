import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { StatusPill } from '../../components/StatusPill'
import { CameraStage } from '../../features/camera/CameraStage'
import { useCamera } from '../../features/camera/useCamera'
import type { CameraStatus } from '../../features/camera/useCamera'
import { useLightLevel } from '../../features/camera/useLightLevel'
import type { LightLevel } from '../../features/camera/useLightLevel'
import { useLandmarks } from '../../features/camera/useLandmarks'
import type { TrackingStatus } from '../../features/camera/useLandmarks'
import type { LandmarkFrame } from '../../types/landmarks'

type Tone = 'idle' | 'live' | 'warn' | 'danger'

const PILL: Record<CameraStatus, { tone: Tone; text: string }> = {
  idle: { tone: 'idle', text: 'Camera off' },
  requesting: { tone: 'warn', text: 'Waiting for permission' },
  live: { tone: 'live', text: 'Camera on' },
  error: { tone: 'danger', text: 'Camera problem' },
}

const LIGHT: Record<LightLevel, { tone: Tone; text: string }> = {
  dark: { tone: 'warn', text: 'Too dark: add light in front of you' },
  good: { tone: 'live', text: 'Lighting looks good' },
  bright: { tone: 'warn', text: 'Very bright: avoid a window behind you' },
}

const TRACK: Record<TrackingStatus, { tone: Tone; text: string } | null> = {
  idle: null,
  loading: { tone: 'warn', text: 'Loading hand tracking…' },
  running: { tone: 'live', text: 'Tracking on' },
  error: { tone: 'danger', text: 'Tracking unavailable' },
}

export default function Setup() {
  const navigate = useNavigate()
  const cam = useCamera()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mirrored, setMirrored] = useState(true)

  // 5-second landmark sample (landmarks only, never video)
  const recording = useRef<LandmarkFrame[] | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const [saving, setSaving] = useState(false)
  const onFrame = useCallback((f: LandmarkFrame) => {
    recording.current?.push(f)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const live = cam.status === 'live'
  const requesting = cam.status === 'requesting'
  const light = useLightLevel(cam.videoRef, live)
  const tracking = useLandmarks({
    videoRef: cam.videoRef,
    canvasRef,
    active: live,
    onFrame,
  })
  const s = tracking.stats
  const trackingOn = tracking.status === 'running'
  const ready = trackingOn && s.body && s.hand && !s.clipped
  const pill = PILL[cam.status]
  const trackPill = TRACK[tracking.status]

  const announcement =
    cam.status === 'live'
      ? `Camera is on.${trackingOn ? (ready ? ' You are in frame.' : ' Not fully in frame yet.') : ''}`
      : cam.status === 'requesting'
        ? 'Waiting for camera permission.'
        : cam.status === 'error'
          ? `Camera problem: ${cam.error?.title ?? 'unknown'}.`
          : 'Camera is off.'

  const checks = [
    { label: 'Face and shoulders in view', ok: s.body },
    { label: 'A hand is detected', ok: s.hand },
    { label: 'Hands fully inside the frame', ok: s.hand && !s.clipped },
  ]

  function saveSample() {
    if (saving) return
    recording.current = []
    setSaving(true)
    timer.current = window.setTimeout(() => {
      const frames = recording.current ?? []
      recording.current = null
      setSaving(false)
      if (!frames.length) return
      const t0 = frames[0].t
      const file = {
        format: 'signbridge-landmarks',
        version: 1,
        created: new Date().toISOString(),
        frames: frames.map((f) => ({ ...f, t: Math.round(f.t - t0) })),
      }
      const json = JSON.stringify(file, (_k, v) =>
        typeof v === 'number' ? Math.round(v * 10000) / 10000 : v,
      )
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'sample.landmarks.json'
      a.click()
      URL.revokeObjectURL(url)
    }, 5000)
  }

  return (
    <section className="container setup" aria-labelledby="setup-h">
      <header className="setup__head">
        <p className="eyebrow rise">Step 1 of 2 · Camera setup</p>
        <h1 id="setup-h" className="setup__title rise">
          Let’s get your camera ready.
        </h1>
        <p className="page__lead rise">
          We’ll ask for permission, check that you’re in frame, and make sure the light is good.
          You stay in control the whole time.
        </p>
      </header>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <div className="setup__grid">
        {/* ---------- Left: camera ---------- */}
        <div className="setup__stage">
          <CameraStage
            videoRef={cam.videoRef}
            canvasRef={canvasRef}
            status={cam.status}
            mirrored={mirrored}
            errorTitle={cam.error?.title}
            pill={<StatusPill tone={pill.tone}>{pill.text}</StatusPill>}
          />

          {live && (
            <div className="cam-controls">
              <Button variant="secondary" onClick={cam.stop}>
                Stop camera
              </Button>

              {cam.devices.length > 1 && (
                <label className="field">
                  <span className="field__label">Camera</span>
                  <select
                    className="select"
                    value={cam.activeId ?? ''}
                    onChange={(e) => void cam.start(e.target.value)}
                  >
                    {cam.devices.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button
                type="button"
                className="switch"
                role="switch"
                aria-checked={mirrored}
                onClick={() => setMirrored((m) => !m)}
              >
                <span className="switch__track" aria-hidden="true" />
                Mirror preview
              </button>

              {trackPill && <StatusPill tone={trackPill.tone}>{trackPill.text}</StatusPill>}
              {light && <StatusPill tone={LIGHT[light].tone}>{LIGHT[light].text}</StatusPill>}
            </div>
          )}
        </div>

        {/* ---------- Right: guidance ---------- */}
        <aside className="setup__side">
          {(cam.status === 'idle' || requesting) && (
            <div className="card panel">
              <h2>Before you turn it on</h2>
              <div className="facts">
                <div>
                  <h3>What happens</h3>
                  <ul>
                    <li>Your browser asks permission first.</li>
                    <li>Frames are analysed on this device to find your hand positions.</li>
                    <li>You can stop the camera at any time.</li>
                  </ul>
                </div>
                <div>
                  <h3>What never happens</h3>
                  <ul>
                    <li>No video or photos are saved.</li>
                    <li>Video is never uploaded.</li>
                    <li>The camera never starts by itself.</li>
                  </ul>
                </div>
              </div>

              {cam.permission === 'denied' && cam.status === 'idle' && (
                <p className="note note--warn" role="note">
                  This site is currently blocked from using your camera. Click the lock or camera
                  icon in the address bar, set Camera to Allow, then press the button below.
                </p>
              )}

              <div className="panel__actions">
                <Button size="lg" onClick={() => void cam.start()} disabled={requesting}>
                  {requesting ? 'Waiting…' : 'Turn on camera'}
                </Button>
                <Link className="btn btn--ghost btn--lg" to="/conversation">
                  <span>No camera? Try demo</span>
                </Link>
              </div>
            </div>
          )}

          {live && (
            <div className="card panel">
              <p className="eyebrow">Check your framing</p>
              <h2>{ready ? 'You’re in frame.' : 'Move into view.'}</h2>

              {tracking.status === 'loading' && (
                <p className="panel__msg">
                  Loading hand tracking. The first time can take a few seconds.
                </p>
              )}

              {tracking.status === 'error' && (
                <p className="note note--warn" role="note">
                  Hand tracking could not start ({tracking.error}). The camera still works. Check
                  that the model files were downloaded (see the Part 5 troubleshooting list).
                </p>
              )}

              {trackingOn && (
                <ul className="checks">
                  {checks.map((c) => (
                    <li key={c.label} data-ok={c.ok}>
                      <span className="checks__mark" aria-hidden="true">
                        {c.ok ? '✓' : ''}
                      </span>
                      <span>{c.label}</span>
                      <span className="checks__state">{c.ok ? 'Yes' : 'Not yet'}</span>
                    </li>
                  ))}
                </ul>
              )}

              <ol className="tips">
                <li>
                  <strong>Face the light.</strong> Put the window or lamp in front of you, not
                  behind.
                </li>
                <li>
                  <strong>Sit an arm’s length away</strong> so your face, shoulders and both hands
                  fit inside the dashed guide.
                </li>
                <li>
                  <strong>Sign naturally.</strong> The guide is only there to keep you in view.
                </li>
              </ol>

              <div className="panel__actions">
                <Button size="lg" onClick={() => navigate('/conversation')}>
                  Continue
                </Button>
                <Link className="btn btn--ghost btn--lg" to="/vocabulary">
                  <span>See supported signs</span>
                </Link>
              </div>

              <details className="dev">
                <summary>Performance and data (for the team)</summary>
                <dl className="stats">
                  <div><dt>Speed</dt><dd>{s.fps} frames/s</dd></div>
                  <div><dt>Time per frame, median</dt><dd>{s.medianMs} ms</dd></div>
                  <div><dt>Time per frame, 95th percentile</dt><dd>{s.p95Ms} ms</dd></div>
                  <div><dt>Processing</dt><dd>{tracking.delegate ?? '–'}</dd></div>
                  <div><dt>Hands detected</dt><dd>{s.handCount}</dd></div>
                </dl>
                <p className="note">
                  Time per frame covers hand and body detection only. Full end-to-end latency
                  will also include the sign model (Part 11).
                </p>
                <Button variant="secondary" onClick={saveSample} disabled={saving || !trackingOn}>
                  {saving ? 'Recording 5 seconds…' : 'Save 5-second landmark sample'}
                </Button>
                <p className="note">
                  Saves landmark numbers only, never video. They still describe a person’s body
                  movement, so treat the file as personal data and keep it out of Git.
                </p>
              </details>

              <p className="note">
                Leaving this page turns the camera off.
              </p>
            </div>
          )}

          {cam.status === 'error' && cam.error && (
            <div className="card panel panel--error" role="alert">
              <p className="eyebrow eyebrow--danger">Camera problem</p>
              <h2>{cam.error.title}</h2>
              <p className="panel__msg">{cam.error.message}</p>
              <ol className="tips">
                {cam.error.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="panel__actions">
                <Button size="lg" onClick={() => void cam.start()}>
                  Try again
                </Button>
                <Link className="btn btn--secondary btn--lg" to="/conversation">
                  <span>No camera? Try demo</span>
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}