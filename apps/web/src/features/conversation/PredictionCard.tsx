import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { ConfidenceRing } from '../../components/ConfidenceRing'
import { StatusPill } from '../../components/StatusPill'
import { THRESHOLD } from './useConversation'
import type { Current, Phase } from './useConversation'

type Props = {
  current: Current | null
  phase: Phase
  cameraLive: boolean
  trackingOn: boolean
  onConfirm: (text: string) => void
  onDismiss: () => void
  onSimulate: () => void
}

export function PredictionCard({
  current,
  phase,
  cameraLive,
  trackingOn,
  onConfirm,
  onDismiss,
  onSimulate,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(current && phase === 'candidate' ? current.text : '')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onConfirm(draft)
  }

  const idleHint = cameraLive
    ? trackingOn
      ? 'Sign, then lower your hands for a moment. The result appears here for you to check.'
      : 'Loading hand tracking…'
    : 'Turn on the camera, or press the button below to see how a result looks.'

  return (
    <div className={`card pcard pcard--${phase}`}>
      <div className="pcard__top">
        <p className="eyebrow">
          {phase === 'idle' ? 'Waiting for a sign' : phase === 'candidate' ? 'You signed · simulated' : 'Not sure'}
        </p>
        <StatusPill tone="warn">Simulated</StatusPill>
      </div>

      {phase === 'idle' && (
        <div className="pcard__idle">
          <p>{idleHint}</p>
          <Button variant="secondary" onClick={onSimulate}>
            Simulate a sign (demo)
          </Button>
        </div>
      )}

      {phase !== 'idle' && current && (
        <div className="pcard__row">
          <ConfidenceRing value={current.confidence} threshold={THRESHOLD} />

          <div className="pcard__body">
            {!editing && phase === 'candidate' && (
              <>
                <p className="pcard__text">“{current.text}”</p>
                <div className="pcard__actions">
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    Edit
                  </Button>
                  <Button onClick={() => onConfirm(current.text)}>Confirm</Button>
                  <Button variant="ghost" onClick={onDismiss}>
                    Dismiss
                  </Button>
                </div>
              </>
            )}

            {!editing && phase === 'unsure' && (
              <>
                <p className="pcard__text">Not sure. Please repeat the sign.</p>
                <p className="note">
                  The model’s confidence was too low, so it is not guessing. You can sign again or
                  type the message instead.
                </p>
                <div className="pcard__actions">
                  <Button onClick={onDismiss}>Try again</Button>
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    Type instead
                  </Button>
                </div>
              </>
            )}

            {editing && (
              <form onSubmit={submit} className="pcard__edit">
                <label className="sr-only" htmlFor="msg-edit">
                  Message text
                </label>
                <input
                  id="msg-edit"
                  ref={input}
                  className="input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
                  placeholder="Type the message"
                />
                <div className="pcard__actions">
                  <Button type="submit" disabled={!draft.trim()}>
                    Confirm
                  </Button>
                  <Button variant="ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}