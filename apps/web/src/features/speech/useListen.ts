import { useCallback, useEffect, useRef, useState } from 'react'

type Alt = { transcript: string }
type Result = { isFinal: boolean; 0: Alt }
type RecEvent = { resultIndex: number; results: ArrayLike<Result> }
type RecErr = { error: string }
type Rec = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onresult: ((e: RecEvent) => void) | null
  onerror: ((e: RecErr) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type RecCtor = new () => Rec

function getCtor(): RecCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: RecCtor
    webkitSpeechRecognition?: RecCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export type ListenStatus = 'idle' | 'starting' | 'listening' | 'error'
export type ListenError = { kind: string; title: string; message: string; steps: string[] }

function describe(code: string): ListenError {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        kind: 'denied',
        title: 'Microphone is blocked',
        message: 'The browser was not allowed to use the microphone.',
        steps: [
          'Click the lock or microphone icon at the left of the address bar and set Microphone to Allow.',
          'On Windows, also check Settings > Privacy & security > Microphone.',
          'Press Listen again, or type the reply instead.',
        ],
      }
    case 'audio-capture':
      return {
        kind: 'no-mic',
        title: 'No microphone found',
        message: 'This device did not report a microphone we can use.',
        steps: ['Connect or enable a microphone, or type the reply instead.'],
      }
    case 'no-speech':
      return {
        kind: 'no-speech',
        title: 'Nothing was heard',
        message: 'No speech was picked up before the time ran out.',
        steps: ['Move closer to the microphone and press Listen again, or type the reply.'],
      }
    case 'network':
      return {
        kind: 'network',
        title: 'Speech service not reachable',
        message: 'Browser speech recognition needs an internet connection.',
        steps: ['Check your connection and try again, or type the reply instead.'],
      }
    case 'language-not-supported':
      return {
        kind: 'language',
        title: 'Language not supported',
        message: 'The browser cannot recognise the chosen language.',
        steps: ['Choose another language in the list, or type the reply.'],
      }
    default:
      return {
        kind: 'unknown',
        title: 'Listening stopped',
        message: 'Something went wrong with speech recognition.',
        steps: ['Try again, or type the reply instead.'],
      }
  }
}

const MAX_MS = 30000

export function useListen(onFinal: (text: string) => void) {
  const [supported] = useState(() => typeof window !== 'undefined' && getCtor() !== null)
  const [status, setStatus] = useState<ListenStatus>('idle')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<ListenError | null>(null)

  const recRef = useRef<Rec | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const onFinalRef = useRef(onFinal)
  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  const teardown = useCallback(() => {
    window.clearTimeout(timer.current)
    const r = recRef.current
    recRef.current = null
    if (!r) return
    r.onstart = null
    r.onresult = null
    r.onerror = null
    r.onend = null
    try {
      r.abort()
    } catch {
      /* already stopped */
    }
  }, [])

  const start = useCallback(
    (lang: string) => {
      const Ctor = getCtor()
      if (!Ctor) return
      teardown()
      setError(null)
      setInterim('')
      setStatus('starting')

      const rec = new Ctor()
      rec.lang = lang
      rec.continuous = false
      rec.interimResults = true
      rec.maxAlternatives = 1

      let failed = false
      rec.onstart = () => setStatus('listening')
      rec.onresult = (e) => {
        let heard = ''
        let final = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i]
          if (r.isFinal) final += r[0].transcript
          else heard += r[0].transcript
        }
        if (final.trim()) onFinalRef.current(final.trim())
        setInterim(heard)
      }
      rec.onerror = (e) => {
        if (e.error === 'aborted') return
        failed = true
        setError(describe(e.error))
        setStatus('error')
      }
      rec.onend = () => {
        window.clearTimeout(timer.current)
        recRef.current = null
        setInterim('')
        if (!failed) setStatus('idle')
      }

      recRef.current = rec
      try {
        rec.start()
        timer.current = window.setTimeout(() => rec.stop(), MAX_MS)
      } catch {
        recRef.current = null
        setError(describe('unknown'))
        setStatus('error')
      }
    },
    [teardown],
  )

  const stop = useCallback(() => {
    // stop() lets the browser deliver what it has already heard, then ends
    recRef.current?.stop()
  }, [])

  // Always release the microphone when the page is left
  useEffect(() => teardown, [teardown])

  return { supported, status, interim, error, start, stop }
}