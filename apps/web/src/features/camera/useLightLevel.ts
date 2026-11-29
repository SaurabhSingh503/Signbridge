import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export type LightLevel = 'dark' | 'good' | 'bright'

/** Samples a tiny 32x24 copy of the video every 0.8 s and measures brightness. */
export function useLightLevel(video: RefObject<HTMLVideoElement | null>, active: boolean) {
  const [level, setLevel] = useState<LightLevel | null>(null)

  useEffect(() => {
    if (!active) return
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 24
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const timer = window.setInterval(() => {
      const v = video.current
      if (!v || v.readyState < 2) return
      ctx.drawImage(v, 0, 0, 32, 24)
      const px = ctx.getImageData(0, 0, 32, 24).data
      let sum = 0
      for (let i = 0; i < px.length; i += 4) {
        sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]
      }
      const avg = sum / (px.length / 4)
      setLevel(avg < 60 ? 'dark' : avg > 205 ? 'bright' : 'good')
    }, 800)

    return () => window.clearInterval(timer)
  }, [active, video])

  return active ? level : null
}