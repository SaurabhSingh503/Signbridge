import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

function pickDefault(list: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  // Prefer English (India), then any English; prefer voices that run on the device
  const score = (v: SpeechSynthesisVoice) => {
    const lang = v.lang.toLowerCase().replace('_', '-')
    const base = lang === 'en-in' ? 2 : lang.startsWith('en') ? 1 : 0
    return base * 2 + (v.localService ? 1 : 0)
  }
  let best: SpeechSynthesisVoice | null = null
  for (const v of list) if (!best || score(v) > score(best)) best = v
  return best && score(best) >= 2 ? best : null
}

export function useSpeak() {
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined',
  )
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceURI, setVoiceURI] = useState('')
  const [rate, setRate] = useState(1)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const current = useRef<SpeechSynthesisUtterance | null>(null)

  // Voices load asynchronously in most browsers
  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const load = () => setVoices(synth.getVoices())
    load()
    synth.addEventListener('voiceschanged', load)
    return () => {
      synth.removeEventListener('voiceschanged', load)
      synth.cancel() // stop talking when the page is left
    }
  }, [supported])

  const options = useMemo(() => {
    const wanted = voices.filter((v) => /^(en|hi)/i.test(v.lang))
    return wanted.length ? wanted : voices
  }, [voices])

  const voice = useMemo(
    () => voices.find((v) => v.voiceURI === voiceURI) ?? pickDefault(voices),
    [voices, voiceURI],
  )

  const speak = useCallback(
    (id: string, text: string) => {
      if (!supported || !text.trim()) return
      const synth = window.speechSynthesis
      synth.cancel()

      const u = new SpeechSynthesisUtterance(text)
      if (voice) {
        u.voice = voice
        u.lang = voice.lang
      } else {
        u.lang = 'en-IN'
      }
      u.rate = rate

      const done = () => {
        // Ignore events from an utterance that was replaced by a newer one
        if (current.current === u) {
          current.current = null
          setSpeakingId(null)
        }
      }
      u.onend = done
      u.onerror = done

      current.current = u // keep a reference so the browser doesn't drop it
      setSpeakingId(id)
      synth.speak(u)
    },
    [supported, voice, rate],
  )

  const stop = useCallback(() => {
    if (!supported) return
    current.current = null
    window.speechSynthesis.cancel()
    setSpeakingId(null)
  }, [supported])

  return { supported, options, voice, setVoiceURI, rate, setRate, speakingId, speak, stop }
}

export type Speech = ReturnType<typeof useSpeak>