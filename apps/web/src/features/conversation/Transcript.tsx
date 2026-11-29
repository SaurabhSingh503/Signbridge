import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import type { Entry, Source } from './useConversation'

type Props = {
  entries: Entry[]
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
  onClear: () => void
  /** Reading aloud is optional and only ever started by a button press. */
  canSpeak: boolean
  speakingId: string | null
  onSpeak: (id: string, text: string) => void
  onStopSpeak: () => void
}

const SOURCE: Record<Source, string> = {
  sign: 'Signed · confirmed',
  edited: 'Signed · edited',
  typed: 'Typed',
}

export function Transcript({
  entries,
  onEdit,
  onDelete,
  onClear,
  canSpeak,
  speakingId,
  onSpeak,
  onStopSpeak,
}: Props) {
  const list = useRef<HTMLOListElement>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries.length])

  const save = (e: FormEvent, id: string) => {
    e.preventDefault()
    onEdit(id, draft)
    setEditingId(null)
  }

  return (
    <div className="card transcript">
      <div className="transcript__head">
        <h2>Conversation</h2>
        {entries.length > 0 &&
          (confirmClear ? (
            <span className="transcript__confirm">
              <Button
                variant="secondary"
                onClick={() => {
                  onStopSpeak()
                  onClear()
                  setConfirmClear(false)
                }}
              >
                Yes, clear all
              </Button>
              <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                Keep
              </Button>
            </span>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmClear(true)}>
              Clear all
            </Button>
          ))}
      </div>

      {entries.length === 0 ? (
        <p className="transcript__empty">
          Confirmed messages appear here. Nothing is saved: closing or reloading the page clears
          the conversation.
        </p>
      ) : (
        <ol ref={list} className="entries" aria-label="Conversation messages">
          {entries.map((e) => {
            const speaking = speakingId === e.id
            return (
              <li key={e.id} className={`entry entry--${e.who}`}>
                <div className="entry__meta">
                  <strong>{e.who === 'you' ? 'You' : 'Other person'}</strong>
                  <span>{SOURCE[e.source]}</span>
                  <time>
                    {new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </div>

                {editingId === e.id ? (
                  <form onSubmit={(ev) => save(ev, e.id)} className="entry__edit">
                    <label className="sr-only" htmlFor={`edit-${e.id}`}>
                      Edit message
                    </label>
                    <input
                      id={`edit-${e.id}`}
                      className="input"
                      value={draft}
                      onChange={(ev) => setDraft(ev.target.value)}
                      onKeyDown={(ev) => ev.key === 'Escape' && setEditingId(null)}
                    />
                    <Button type="submit" disabled={!draft.trim()}>
                      Save
                    </Button>
                    <Button variant="ghost" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <>
                    <p className="entry__text">{e.text}</p>
                    <div className="entry__actions">
                      {canSpeak && e.who === 'you' && (
                        <button
                          type="button"
                          className="speak-btn"
                          onClick={() => (speaking ? onStopSpeak() : onSpeak(e.id, e.text))}
                        >
                          {speaking ? '■ Stop' : '▶ Speak this'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => {
                          setEditingId(e.id)
                          setDraft(e.text)
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => {
                          if (speaking) onStopSpeak()
                          onDelete(e.id)
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}