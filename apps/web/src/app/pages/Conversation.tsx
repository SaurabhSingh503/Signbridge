import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { StatusPill } from '../../components/StatusPill'
import { CameraStage } from '../../features/camera/CameraStage'
import { useCamera } from '../../features/camera/useCamera'
import type { CameraStatus } from '../../features/camera/useCamera'
import { useLandmarks } from '../../features/camera/useLandmarks'
import { PredictionCard } from '../../features/conversation/PredictionCard'
import { Transcript } from '../../features/conversation/Transcript'
import { createSimulatedPredictor } from '../../features/conversation/predictor'
import { Segmenter } from '../../features/conversation/segmenter'
import { THRESHOLD, useConversation } from '../../features/conversation/useConversation'
import { ReplyPanel } from '../../features/speech/ReplyPanel'
import { SpeechSettings } from '../../features/speech/SpeechSettings'
import { useSpeak } from '../../features/speech/useSpeak'
import type { LandmarkFrame } from '../../types/landmarks'

type Tone = 'idle' | 'live' | 'warn' | 'danger'

const PILL: Record<CameraStatus, { tone: Tone; text: string }> = {
  idle: { tone: 'idle', text: 'Camera off' },
  requesting: { tone: 'warn', text: 'Waiting for permission' },
  live: { tone: 'live', text: 'Camera on' },
  error: { tone: 'danger', text: 'Camera problem' },
}

export default function Conversation() {
  const cam = useCamera()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mirrored, setMirrored] = useState(true)

  const convo = useConversation()
  const { receive } = convo
  const speech = useSpeak()
  const predictor = useMemo(() => createSimulatedPredictor(), [])

  // Ignore new signs while a result is waiting for the user to confirm or dismiss it
  const phaseRef = useRef(convo.phase)
  useEffect(() => {
    phaseRef.current = convo.phase
  }, [convo.phase])

  const [segmenter] = useState(
    () =>
      new Segmenter((frames) => {
        if (phaseRef.current === 'candidate') return
        const p = predictor.predict(frames)
        if (p) receive(p)
      }),
  )
  const onFrame = useCallback((f: LandmarkFrame) => segmenter.push(f), [segmenter])

  const live = cam.status === 'live'
  const requesting = cam.status === 'requesting'
  const tracking = useLandmarks({ videoRef: cam.videoRef, canvasRef, active: live, onFrame })
  const trackingOn = tracking.status === 'running'
  const pill = PILL[cam.status]

  useEffect(() => {
    if (!live) segmenter.reset()
  }, [live, segmenter])

  const simulate = () => {
    const p = predictor.predict([])
    if (p) receive(p)
  }

  const addReply = useCallback((text: string) => convo.addTyped('them', text), [convo])

  const { current, phase } = convo
  const pct = current ? Math.round(current.confidence * 100) : 0
  const announce =
    speech.speakingId && speech.speakingId !== 'test'
      ? 'Reading your message aloud.'
      : phase === 'candidate' && current
        ? `Simulated result: ${current.text}. Confidence ${pct} percent. Confirm, edit or dismiss.`
        : phase === 'unsure'
          ? 'Not sure. Please repeat the sign or type your message.'
          : ''

  return (
    <section className="container convo" aria-labelledby="convo-h">
      <header className="setup__head">
        <p className="eyebrow rise">Step 2 of 2 · Conversation</p>
        <h1 id="convo-h" className="setup__title rise">
          Sign, check, confirm.
        </h1>
      </header>

      <div className="sim-banner" role="note">
        <StatusPill tone="warn">Simulated</StatusPill>
        <p>
          No sign model is connected yet. Results are <strong>sample phrases</strong>, not a
          reading of what you sign. This is for testing the screen only. The real model arrives in
          Part 11.
        </p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <div className="convo__grid">
        {/* ---------- Left: camera and reply ---------- */}
        <div className="convo__left">
          <CameraStage
            videoRef={cam.videoRef}
            canvasRef={canvasRef}
            status={cam.status}
            mirrored={mirrored}
            errorTitle={cam.error?.title}
            pill={<StatusPill tone={pill.tone}>{pill.text}</StatusPill>}
          />

          <div className="cam-controls">
            {live ? (
              <>
                <Button variant="secondary" onClick={cam.stop}>
                  Stop camera
                </Button>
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
                <StatusPill
                  tone={trackingOn ? 'live' : tracking.status === 'error' ? 'danger' : 'warn'}
                >
                  {trackingOn
                    ? 'Tracking on'
                    : tracking.status === 'error'
                      ? 'Tracking unavailable'
                      : 'Loading tracking…'}
                </StatusPill>
              </>
            ) : (
              <>
                <Button onClick={() => void cam.start()} disabled={requesting}>
                  {requesting ? 'Waiting…' : 'Turn on camera'}
                </Button>
                <Link className="btn btn--ghost" to="/setup">
                  <span>Camera setup and tips</span>
                </Link>
              </>
            )}
          </div>

          {cam.status === 'error' && cam.error && (
            <p className="note note--warn" role="alert">
              {cam.error.title}. {cam.error.message} The <Link to="/setup">setup page</Link> has
              step-by-step fixes. You can still use the demo button.
            </p>
          )}
          {tracking.status === 'error' && (
            <p className="note note--warn" role="note">
              Hand tracking could not start ({tracking.error}). Check that the MediaPipe files from
              Part 5 are in place.
            </p>
          )}

          <ReplyPanel onAdd={addReply} blocked={speech.speakingId !== null} />
        </div>

        {/* ---------- Right: result and transcript ---------- */}
        <div className="convo__right">
          <PredictionCard
            key={current?.id ?? 'none'}
            current={current}
            phase={phase}
            cameraLive={live}
            trackingOn={trackingOn}
            onConfirm={convo.confirm}
            onDismiss={convo.dismiss}
            onSimulate={simulate}
          />
          <p className="note">
            Results below {Math.round(THRESHOLD * 100)}% confidence are shown as “Not sure”.
            Confidence is a hint, not a guarantee, so always check the text.
          </p>
          <Transcript
            entries={convo.entries}
            onEdit={convo.editEntry}
            onDelete={convo.removeEntry}
            onClear={convo.clearAll}
            canSpeak={speech.supported}
            speakingId={speech.speakingId}
            onSpeak={speech.speak}
            onStopSpeak={speech.stop}
          />
          <SpeechSettings speech={speech} />
        </div>
      </div>
    </section>
  )
}