import type { LandmarkFrame } from '../../types/landmarks'

export type Prediction = {
  text: string
  /** 0 to 1. Below the threshold the app says "Not sure". */
  confidence: number
  simulated: boolean
}

/** Part 11 will provide a real implementation of this. */
export interface Predictor {
  readonly name: string
  readonly simulated: boolean
  predict(frames: LandmarkFrame[]): Prediction | null
}

// Sample outputs, including low-confidence ones so the "Not sure" path is visible.
const SAMPLES = [
  { text: 'Where is the library?', confidence: 0.88 },
  { text: 'Thank you.', confidence: 0.93 },
  { text: 'Please wait.', confidence: 0.41 },
  { text: 'I need help.', confidence: 0.82 },
  { text: 'Where is the office?', confidence: 0.67 },
  { text: 'Yes.', confidence: 0.91 },
]

/** Cycles through sample phrases. It does NOT look at the landmarks. */
export function createSimulatedPredictor(): Predictor {
  let i = 0
  return {
    name: 'Simulated (sample phrases)',
    simulated: true,
    predict() {
      const s = SAMPLES[i++ % SAMPLES.length]
      return { ...s, simulated: true }
    },
  }
}