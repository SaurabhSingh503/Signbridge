/** One landmark: x and y are 0..1 across the image, z is relative depth. */
export type Point = [x: number, y: number, z: number]

export const HAND_POINTS = 21
export const POSE_POINTS = 33

/**
 * One processed camera frame. The Python training code reads exactly this shape.
 *
 * "left" and "right" are the labels MediaPipe reports for the unmirrored camera
 * image. They can be the opposite of the signer's anatomical hand. That is fine,
 * as long as training and live use the same rule, which they do because both run
 * the same MediaPipe pipeline on unmirrored frames.
 */
export type LandmarkFrame = {
  /** Milliseconds since tracking started (re-zeroed when a sample is saved). */
  t: number
  left: Point[] | null // 21 points, or null if that hand was not detected
  right: Point[] | null // 21 points, or null
  pose: Point[] | null // 33 body points, or null
  poseVis: number[] | null // 33 visibility scores, 0..1
}