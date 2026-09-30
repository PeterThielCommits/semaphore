import { elbowAngle, distance, subtract } from '../utils/geometry'
import { deg, signedAngleDiff, wrapAngle } from '../utils/math'
import { POSE_LANDMARK, type PoseLandmark } from './landmarkTypes'
import type { NormalizedPose } from './normalization'
import { VISION_CONFIG } from '../recognition/thresholds'

export interface ArmFeatures {
  armAngleDeg: number
  elbowAngleDeg: number
  wristDistNorm: number
  visibility: number
  landmarkVisibility?: { shoulder: number; elbow: number; wrist: number }
}

export interface PoseFeatures {
  leftArm: ArmFeatures
  rightArm: ArmFeatures
  shoulderLineAngleDeg: number
  torsoTiltDeg: number
  shoulderToTorsoRatio: number
  shoulderWidthFrac: number
  frameValid: boolean
  /** 0..1 confidence that the torso faces the camera, derived from shoulder depth symmetry. */
  bodyOrientationScore?: number
  orientationVisibility?: number
  leftWristAboveShoulder?: boolean
  rightWristAboveShoulder?: boolean
}

function landmark(frame: NormalizedPose, index: number): PoseLandmark | undefined {
  return frame.landmarks[index]
}

function armFeatures(frame: NormalizedPose, shoulderIndex: number, elbowIndex: number, wristIndex: number): ArmFeatures {
  const shoulder = landmark(frame, shoulderIndex)
  const elbow = landmark(frame, elbowIndex)
  const wrist = landmark(frame, wristIndex)
  if (!shoulder || !elbow || !wrist) return {
    armAngleDeg: Number.NaN,
    elbowAngleDeg: Number.NaN,
    wristDistNorm: Number.NaN,
    visibility: 0,
    landmarkVisibility: { shoulder: shoulder?.visibility ?? 0, elbow: elbow?.visibility ?? 0, wrist: wrist?.visibility ?? 0 },
  }
  const vector = subtract({ x: wrist.x, y: wrist.y }, { x: shoulder.x, y: shoulder.y })
  return {
    armAngleDeg: wrapAngle(deg(Math.atan2(vector.x, -vector.y))),
    elbowAngleDeg: elbowAngle({ x: shoulder.x, y: shoulder.y }, { x: elbow.x, y: elbow.y }, { x: wrist.x, y: wrist.y }),
    wristDistNorm: distance({ x: shoulder.x, y: shoulder.y }, { x: wrist.x, y: wrist.y }),
    // A single noisy landmark must not hide a clearly tracked arm. Geometry remains
    // gated by two-of-three confidence, while the individual values stay debuggable.
    visibility: medianVisibility([shoulder.visibility ?? 0, elbow.visibility ?? 0, wrist.visibility ?? 0]),
    landmarkVisibility: { shoulder: shoulder.visibility ?? 0, elbow: elbow.visibility ?? 0, wrist: wrist.visibility ?? 0 },
  }
}

function medianVisibility(values: readonly number[]): number {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0
}

export function extractPoseFeatures(frame: NormalizedPose): PoseFeatures {
  const leftShoulder = landmark(frame, POSE_LANDMARK.leftShoulder)
  const rightShoulder = landmark(frame, POSE_LANDMARK.rightShoulder)
  const leftHip = landmark(frame, POSE_LANDMARK.leftHip)
  const rightHip = landmark(frame, POSE_LANDMARK.rightHip)
  const leftWrist = landmark(frame, POSE_LANDMARK.leftWrist)
  const rightWrist = landmark(frame, POSE_LANDMARK.rightWrist)
  const shoulderLine = leftShoulder && rightShoulder ? subtract({ x: rightShoulder.x, y: rightShoulder.y }, { x: leftShoulder.x, y: leftShoulder.y }) : { x: 0, y: 0 }
  const torso = leftHip && rightHip && leftShoulder && rightShoulder
    ? subtract({ x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 }, { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 })
    : { x: 0, y: 0 }
  const torsoLength = Math.hypot(torso.x, torso.y)
  const shoulderWidth = leftShoulder && rightShoulder ? Math.hypot(shoulderLine.x, shoulderLine.y) : 0
  const shoulderDepthDelta = leftShoulder && rightShoulder ? Math.abs((leftShoulder.z ?? 0) - (rightShoulder.z ?? 0)) : Number.NaN
  const bodyOrientationScore = shoulderWidth > Number.EPSILON && Number.isFinite(shoulderDepthDelta)
    ? Math.max(0, Math.min(1, 1 - shoulderDepthDelta / shoulderWidth))
    : undefined
  const orientationVisibility = medianVisibility([
    leftShoulder?.visibility ?? 0,
    rightShoulder?.visibility ?? 0,
    leftHip?.visibility ?? 0,
    rightHip?.visibility ?? 0,
  ])
  // Torso tilt is deviation from the image vertical, not the absolute heading
  // of the shoulder-to-hip vector (an upright torso points down in image space).
  const rawTorsoTilt = torsoLength === 0 ? Number.NaN : deg(Math.atan2(torso.x, torso.y))
  return {
    leftArm: armFeatures(frame, POSE_LANDMARK.leftShoulder, POSE_LANDMARK.leftElbow, POSE_LANDMARK.leftWrist),
    rightArm: armFeatures(frame, POSE_LANDMARK.rightShoulder, POSE_LANDMARK.rightElbow, POSE_LANDMARK.rightWrist),
    shoulderLineAngleDeg: wrapAngle(deg(Math.atan2(shoulderLine.y, shoulderLine.x))),
    torsoTiltDeg: Number.isFinite(rawTorsoTilt) ? signedAngleDiff(0, rawTorsoTilt) : Number.NaN,
    shoulderToTorsoRatio: torsoLength === 0 ? Number.NaN : 1 / torsoLength,
    shoulderWidthFrac: frame.shoulderWidthFrac,
    frameValid: frame.frameValid,
    bodyOrientationScore,
    orientationVisibility,
    leftWristAboveShoulder: Boolean(leftShoulder && leftWrist && leftShoulder.y - leftWrist.y >= VISION_CONFIG.raisedMinAboveShoulderNorm),
    rightWristAboveShoulder: Boolean(rightShoulder && rightWrist && rightShoulder.y - rightWrist.y >= VISION_CONFIG.raisedMinAboveShoulderNorm),
  }
}
