import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { StatusPill } from '../../components/StatusPill'
import { useListen } from './useListen'

const CONSENT_KEY = 'signbridge:speech-consent:v1'

const LANGS = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'en-US', label: 'English (US)' },
]

function readConsent() {
  try {
    return sessionStorage.getItem(CONSENT_KEY) === 'yes'
  } catch {
    return false
  }
}

type Props = {
  onAdd: (text: string) => void
  /** True while a message is being read aloud, so the microphone doesn't hear it. */
  blocked: boolean
}

export function ReplyPanel({ onAdd, blocked }: Props) {
  const [draft, setDraft] = useState('')
  const [lang, setLang] = useState('en-IN')
  const [consent, setConsent] = useState(readConsent)

  const listen = useListen((text) => setDraft((d) => (d ? `${d} ${text}` : text)))
  const listening = listen.status === 'listening'
  const starting = listen.status === 'starting'
  const busy = listening || starting

  const agree = () => {
    try {
      sessionStorage.setItem(CONSENT_KEY, 'yes')
    } catch {
      /* ignore */
    }
    setConsent(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const t = draft.trim()
    if (!t) return
    onAdd(t)
    setDraft('')
  }

  const announce = listening
    ? 'Listening. Speak now.'
    : starting
      ? 'Starting the microphone.'
      : listen.error
        ? `Listening problem: ${listen.error.title}.`
        : ''

  return (
    <div className="card reply">
      <h2>Reply from the other person</h2>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      {/* ---------- Typed reply: always available ---------- */}
      <form onSubmit={submit} className="reply__form">
        <label className="sr-only" htmlFor="reply-input">
          Reply text
        </label>
        <input
          id="reply-input"
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a reply, or use Listen below"
        />
        <Button type="submit" disabled={!draft.trim()}>
          Add reply
        </Button>
        {draft && (
          <Button variant="ghost" onClick={() => setDraft('')}>
            Clear
          </Button>
        )}
      </form>

      {/* ---------- Listening ---------- */}
      <div className="listen">
        {!listen.supported && (
          <p className="note note--warn" role="note">
            This browser does not support listening to speech (Firefox, for example). Please type
            the reply, or open SignBridge in Chrome, Edge or Safari.
          </p>
        )}

        {listen.supported && !consent && (
          <div className="consent">
            <h3>Before you use the microphone</h3>
            <ul>
              <li>
                <strong>What is sent:</strong> your voice, as audio, while you are listening.
              </li>
              <li>
                <strong>Who receives it:</strong> your browser’s online speech service (for
                example Google in Chrome, Microsoft in Edge, Apple in Safari), not SignBridge.
              </li>
              <li>
                <strong>Why:</strong> to turn speech into text you can read and edit.
              </li>
              <li>
                <strong>SignBridge</strong> does not record or store audio. Listening starts only
                when you press the button and stops by itself when you pause.
              </li>
            </ul>
            <div className="panel__actions">
              <Button onClick={agree}>I understand, enable voice replies</Button>
            </div>
            <p className="note">Typing a reply never sends anything anywhere.</p>
          </div>
        )}

        {listen.supported && consent && (
          <>
            <div className="listen__row">
              {busy ? (
                <Button variant="secondary" onClick={listen.stop}>
                  Stop listening
                </Button>
              ) : (
                <Button onClick={() => listen.start(lang)} disabled={blocked}>
                  Listen to reply
                </Button>
              )}

              <label className="field">
                <span className="field__label">Language</span>
                <select
                  className="select"
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  disabled={busy}
                >
                  {LANGS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>

              {listening && (
                <StatusPill tone="live">
                  <span className="bars" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  Listening… speak now
                </StatusPill>
              )}
              {starting && <StatusPill tone="warn">Starting microphone…</StatusPill>}
              {!busy && <StatusPill tone="idle">Microphone off</StatusPill>}
            </div>

            {blocked && !busy && (
              <p className="note">Listening is paused while a message is being read aloud.</p>
            )}

            {busy && (
              <p className="heard" aria-hidden="true">
                {listen.interim ? `Hearing: ${listen.interim}` : 'Waiting for speech…'}
              </p>
            )}

            {listen.status === 'error' && listen.error && (
              <div className="note note--warn" role="alert">
                <strong>{listen.error.title}.</strong> {listen.error.message}
                <ul className="steps-inline">
                  {listen.error.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="note">
              Heard text goes into the box above so you can fix it before pressing Add reply.
              Speech recognition can make mistakes.
            </p>
          </>
        )}
      </div>
    </div>
  )
}