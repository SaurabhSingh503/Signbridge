import type { LandmarkFrame } from '../../types/landmarks'

export class Segmenter {
  private buf: LandmarkFrame[] = []
  private lastHandT = 0
  private onSegment: (frames: LandmarkFrame[]) => void
  private minFrames: number
  private gapMs: number
  private maxMs: number

  constructor(
    onSegment: (frames: LandmarkFrame[]) => void,
    minFrames = 10,
    gapMs = 600,
    maxMs = 4000,
  ) {
    this.onSegment = onSegment
    this.minFrames = minFrames
    this.gapMs = gapMs
    this.maxMs = maxMs
  }

  push(f: LandmarkFrame) {
    const hasHand = f.left !== null || f.right !== null
    if (hasHand) {
      this.buf.push(f)
      this.lastHandT = f.t
      if (f.t - this.buf[0].t > this.maxMs) this.flush()
    } else if (this.buf.length && f.t - this.lastHandT > this.gapMs) {
      this.flush()
    }
  }

  reset() {
    this.buf = []
  }

  private flush() {
    const frames = this.buf
    this.buf = []
    if (frames.length >= this.minFrames) this.onSegment(frames)
  }
}