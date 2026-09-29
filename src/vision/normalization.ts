import type { PoseLandmark } from './landmarkTypes'
import { midpoint, rotate, subtract, type Point2D } from '../utils/geometry'
import { deg } from '../utils/math'
import { POSE_LANDMARK } from './landmarkTypes'

/** Converts mirrored preview coordinates into recognition coordinates once. */
export function toRecognitionSpace(landmark: PoseLandmark): PoseLandmark {
  return { ...landmark, x: 1 - landmark.x }
}

export function keyLandmarksVisible(
  landmarks: readonly (PoseLandmark | undefined)[],
  indices: readonly number[],
  minVisibility: number,
): boolean {
  return indices.every((index) => (landmarks[index]?.visibility ?? 0) >= minVisibility)
}

export interface NormalizedPose {
  landmarks: PoseLandmark[]
  origin: Point2D
  scale: number
  rollDeg: number
  shoulderWidthFrac: number
  frameValid: boolean
}

function point(landmark: PoseLandmark): Point2D {
  return { x: landmark.x, y: landmark.y }
}

/** Centers and scales landmarks, then removes shoulder-line roll. */
export function normalizePose(landmarks: readonly PoseLandmark[]): NormalizedPose {
  const left = landmarks[POSE_LANDMARK.leftShoulder]
  const right = landmarks[POSE_LANDMARK.rightShoulder]
  if (!left || !right) {
    return { landmarks: landmarks.map((item) => ({ ...item })), origin: { x: 0, y: 0 }, scale: 0, rollDeg: 0, shoulderWidthFrac: 0, frameValid: false }
  }

  const origin = midpoint(point(left), point(right))
  const shoulderVector = subtract(point(right), point(left))
  const scale = Math.hypot(shoulderVector.x, shoulderVector.y)
  const rollDeg = deg(Math.atan2(shoulderVector.y, shoulderVector.x))
  if (scale <= Number.EPSILON) {
    return { landmarks: landmarks.map((item) => ({ ...item })), origin, scale, rollDeg, shoulderWidthFrac: scale, frameValid: false }
  }

  const normalized = landmarks.map((landmark) => {
    const centered = subtract(point(landmark), origin)
    const unrolled = rotate(centered, -rollDeg)
    return { ...landmark, x: unrolled.x / scale, y: unrolled.y / scale, z: (landmark.z ?? 0) / scale }
  })
  return { landmarks: normalized, origin, scale, rollDeg, shoulderWidthFrac: scale, frameValid: true }
}
