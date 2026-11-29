import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { loadLandmarkers } from '../../ml/landmarker'
import type { Delegate } from '../../ml/landmarker'
import { clearOverlay, drawFrame } from '../../ml/draw'
import type { LandmarkFrame, Point } from '../../types/landmarks'

export type TrackingStatus = 'idle' | 'loading' | 'running' | 'error'

export type TrackingStats = {
  fps: number
  medianMs: number
  p95Ms: number
  hand: boolean
  handCount: number
  body: boolean
  clipped: boolean
}

type Options = {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  active: boolean
  onFrame?: (frame: LandmarkFrame) => void
}

const EMPTY: TrackingStats = {
  fps: 0,
  medianMs: 0,
  p95Ms: 0,
  hand: false,
  handCount: 0,
  body: false,
  clipped: false,
}

const HOLD_MS = 600 // presence flags stay on briefly to avoid flicker
const WINDOW = 150 // latency samples kept

type Lm = { x: number; y: number; z: number; visibility?: number }
const pts = (l: Lm[]): Point[] => l.map((q) => [q.x, q.y, q.z])

const inFrame = (p: Point, m: number) => p[0] > m && p[0] < 1 - m && p[1] > m && p[1] < 1 - m

function percentile(sorted: number[], p: number) {
  if (!sorted.length) return 0
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]
}
const round1 = (n: number) => Math.round(n * 10) / 10

export function useLandmarks({ videoRef, canvasRef, active, onFrame }: Options) {
  const [status, setStatus] = useState<TrackingStatus>('idle')
  const [stats, setStats] = useState<TrackingStats>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [delegate, setDelegate] = useState<Delegate | null>(null)

  // Keep the latest callback without restarting the loop
  const onFrameRef = useRef(onFrame)
  useEffect(() => {
    onFrameRef.current = onFrame
  }, [onFrame])

  useEffect(() => {
    if (!active) return

    let cancelled = false
    let raf = 0
    let lastVideoTime = -1
    let lastTs = 0
    const startedAt = performance.now()
    const times: number[] = []
    let frames = 0
    let windowStart = startedAt
    let lastPublish = startedAt
    let lastHand = -Infinity
    let lastBody = -Infinity
    let lastClip = -Infinity
    let handCount = 0

    setStatus('loading')
    setError(null)
    setStats(EMPTY)

    loadLandmarkers()
      .then((lm) => {
        if (cancelled) return
        setDelegate(lm.delegate)
        setStatus('running')

        const tick = () => {
          if (cancelled) return
          raf = requestAnimationFrame(tick)

          const video = videoRef.current
          const canvas = canvasRef.current
          if (!video || !canvas || video.readyState < 2 || !video.videoWidth) return
          if (video.currentTime === lastVideoTime) return // no new camera frame yet
          lastVideoTime = video.currentTime

          try {
            let ts = performance.now()
            if (ts <= lastTs) ts = lastTs + 1 // MediaPipe needs strictly rising timestamps
            lastTs = ts

            const t0 = performance.now()
            const h = lm.hand.detectForVideo(video, ts)
            const p = lm.pose.detectForVideo(video, ts)
            const took = performance.now() - t0

            let left: Point[] | null = null
            let right: Point[] | null = null
            for (let i = 0; i < h.landmarks.length; i++) {
              const label = h.handedness[i]?.[0]?.categoryName
              const pointsOfHand = pts(h.landmarks[i])
              if (label === 'Left' && !left) left = pointsOfHand
              else if (label === 'Right' && !right) right = pointsOfHand
              else if (!left) left = pointsOfHand
              else if (!right) right = pointsOfHand
            }

            const body = p.landmarks[0]
            const pose = body ? pts(body) : null
            const poseVis = body ? body.map((q: Lm) => q.visibility ?? 0) : null

            const frame: LandmarkFrame = { t: ts - startedAt, left, right, pose, poseVis }

            drawFrame(canvas, video, frame)
            onFrameRef.current?.(frame)

            // Presence, with a short hold
            const now = performance.now()
            const hands = [left, right].filter((x): x is Point[] => x !== null)
            handCount = hands.length
            if (hands.length) lastHand = now
            if (hands.some((hand) => hand.some((q) => !inFrame(q, 0.01)))) lastClip = now
            if (pose && poseVis && [0, 11, 12].every((i) => poseVis[i] > 0.5 && inFrame(pose[i], 0.02))) {
              lastBody = now
            }

            times.push(took)
            if (times.length > WINDOW) times.shift()
            frames++

            if (now - lastPublish >= 500) {
              const sorted = [...times].sort((a, b) => a - b)
              setStats({
                fps: Math.round(frames / ((now - windowStart) / 1000)),
                medianMs: round1(percentile(sorted, 0.5)),
                p95Ms: round1(percentile(sorted, 0.95)),
                hand: now - lastHand < HOLD_MS,
                handCount,
                body: now - lastBody < HOLD_MS,
                clipped: now - lastClip < HOLD_MS,
              })
              frames = 0
              windowStart = now
              lastPublish = now
            }
          } catch (e) {
            cancelled = true
            cancelAnimationFrame(raf)
            setError(e instanceof Error ? e.message : String(e))
            setStatus('error')
          }
        }

        raf = requestAnimationFrame(tick)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : String(e))
        setStatus('error')
      })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      const c = canvasRef.current
      if (c) clearOverlay(c)
    }
  }, [active, videoRef, canvasRef])

  if (!active) return { status: 'idle' as TrackingStatus, stats: EMPTY, error: null, delegate }
  return { status, stats, error, delegate }
}