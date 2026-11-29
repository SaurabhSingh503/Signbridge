import { FilesetResolver, HandLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision'

export type Delegate = 'GPU' | 'CPU'
export type Landmarkers = { hand: HandLandmarker; pose: PoseLandmarker; delegate: Delegate }

const BASE = '/mediapipe'

async function create(delegate: Delegate): Promise<Landmarkers> {
  const vision = await FilesetResolver.forVisionTasks(`${BASE}/wasm`)

  const hand = await HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: `${BASE}/models/hand_landmarker.task`, delegate },
    runningMode: 'VIDEO',
    numHands: 2,
  })

  const pose = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: `${BASE}/models/pose_landmarker_lite.task`, delegate },
    runningMode: 'VIDEO',
    numPoses: 1,
  })

  return { hand, pose, delegate }
}

let cached: Promise<Landmarkers> | null = null

/** Loads once and reuses. Tries the GPU first, then falls back to the CPU. */
export function loadLandmarkers(): Promise<Landmarkers> {
  if (!cached) {
    cached = create('GPU')
      .catch(() => create('CPU'))
      .catch((e) => {
        cached = null // allow a retry after the files are fixed
        throw e
      })
  }
  return cached
}