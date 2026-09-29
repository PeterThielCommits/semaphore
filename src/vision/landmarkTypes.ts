import type { NormalizedLandmark, PoseLandmarkerResult } from '@mediapipe/tasks-vision'

export const POSE_LANDMARK = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
} as const

export type PoseLandmark = NormalizedLandmark
export type PoseLandmarks = PoseLandmark[]

export interface PoseFrame {
  landmarks: PoseLandmarks | null
  worldLandmarks: PoseLandmarks | null
  timestamp: number
}

export function firstPose(result: PoseLandmarkerResult, timestamp: number): PoseFrame {
  return {
    landmarks: result.landmarks[0] ?? null,
    worldLandmarks: result.worldLandmarks[0] ?? null,
    timestamp,
  }
}
