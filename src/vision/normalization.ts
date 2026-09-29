import type { PoseLandmark } from './landmarkTypes'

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
