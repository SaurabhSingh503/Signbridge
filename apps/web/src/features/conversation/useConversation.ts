import { useCallback, useState } from 'react'
import type { Prediction } from './predictor'

/** Confidence below this shows "Not sure". Part 10 will calibrate it on validation data. */
export const THRESHOLD = 0.75

export type Who = 'you' | 'them'
export type Source = 'sign' | 'edited' | 'typed'
export type Entry = { id: string; who: Who; text: string; source: Source; at: number }
export type Current = Prediction & { id: number }
export type Phase = 'idle' | 'candidate' | 'unsure'

let seq = 0

export function useConversation() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [current, setCurrent] = useState<Current | null>(null)

  const phase: Phase = !current ? 'idle' : current.confidence >= THRESHOLD ? 'candidate' : 'unsure'

  const receive = useCallback((p: Prediction) => setCurrent({ ...p, id: ++seq }), [])
  const dismiss = useCallback(() => setCurrent(null), [])

  const confirm = useCallback(
    (text: string) => {
      const t = text.trim()
      if (!t || !current) return
      const source: Source =
        current.confidence < THRESHOLD ? 'typed' : t === current.text ? 'sign' : 'edited'
      const id = `e${++seq}`
      setEntries((e) => [...e, { id, who: 'you', text: t, source, at: Date.now() }])
      setCurrent(null)
    },
    [current],
  )

  const addTyped = useCallback((who: Who, text: string) => {
    const t = text.trim()
    if (!t) return
    const id = `e${++seq}`
    setEntries((e) => [...e, { id, who, text: t, source: 'typed', at: Date.now() }])
  }, [])

  const editEntry = useCallback((id: string, text: string) => {
    const t = text.trim()
    if (!t) return
    setEntries((all) =>
      all.map((e) =>
        e.id !== id || e.text === t
          ? e
          : { ...e, text: t, source: e.source === 'sign' ? 'edited' : e.source },
      ),
    )
  }, [])

  const removeEntry = useCallback((id: string) => {
    setEntries((all) => all.filter((e) => e.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setEntries([])
    setCurrent(null)
  }, [])

  return { entries, current, phase, receive, dismiss, confirm, addTyped, editEntry, removeEntry, clearAll }
}