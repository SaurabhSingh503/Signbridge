import { HandLandmarker } from '@mediapipe/tasks-vision'
import type { LandmarkFrame, Point } from '../types/landmarks'

const TEAL = '#3eead0'
const AMBER = '#f4b860'
const BLUE = '#8fa2ff'

// Upper-body links only: shoulders and arms
const BODY_LINKS: [number, number][] = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
]
const BODY_DOTS = [0, 11, 12, 13, 14, 15, 16]

export function clearOverlay(canvas: HTMLCanvasElement) {
  canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
}

export function drawFrame(canvas: HTMLCanvasElement, video: HTMLVideoElement, frame: LandmarkFrame) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = Math.round(canvas.clientWidth * dpr)
  const H = Math.round(canvas.clientHeight * dpr)
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W
    canvas.height = H
  }
  const ctx = canvas.getContext('2d')
  if (!ctx || !video.videoWidth) return
  ctx.clearRect(0, 0, W, H)

  // Same crop as object-fit: cover
  const vw = video.videoWidth
  const vh = video.videoHeight
  const s = Math.max(W / vw, H / vh)
  const ox = (W - vw * s) / 2
  const oy = (H - vh * s) / 2
  const at = (p: Point): [number, number] => [p[0] * vw * s + ox, p[1] * vh * s + oy]

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Body
  if (frame.pose && frame.poseVis) {
    const vis = frame.poseVis
    ctx.strokeStyle = BLUE
    ctx.lineWidth = 3 * dpr
    ctx.shadowColor = BLUE
    ctx.shadowBlur = 8 * dpr
    for (const [a, b] of BODY_LINKS) {
      if (vis[a] < 0.5 || vis[b] < 0.5) continue
      const [x1, y1] = at(frame.pose[a])
      const [x2, y2] = at(frame.pose[b])
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.fillStyle = BLUE
    for (const i of BODY_DOTS) {
      if (vis[i] < 0.5) continue
      const [x, y] = at(frame.pose[i])
      ctx.beginPath()
      ctx.arc(x, y, (i === 0 ? 6 : 4.5) * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Hands
  for (const hand of [frame.left, frame.right]) {
    if (!hand) continue
    ctx.strokeStyle = TEAL
    ctx.lineWidth = 2.6 * dpr
    ctx.shadowColor = TEAL
    ctx.shadowBlur = 10 * dpr
    for (const { start, end } of HandLandmarker.HAND_CONNECTIONS) {
      const [x1, y1] = at(hand[start])
      const [x2, y2] = at(hand[end])
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.fillStyle = AMBER
    ctx.shadowColor = AMBER
    for (const p of hand) {
      const [x, y] = at(p)
      ctx.beginPath()
      ctx.arc(x, y, 3.6 * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.shadowBlur = 0
}