import { elbowAngle, distance, subtract } from '../utils/geometry'
import { deg, wrapAngle } from '../utils/math'
import { POSE_LANDMARK, type PoseLandmark } from './landmarkTypes'
import type { NormalizedPose } from './normalization'

export interface ArmFeatures {
  armAngleDeg: number
  elbowAngleDeg: number
  wristDistNorm: number
  visibility: number
}

export interface PoseFeatures {
  leftArm: ArmFeatures
  rightArm: ArmFeatures
  shoulderLineAngleDeg: number
  torsoTiltDeg: number
  shoulderToTorsoRatio: number
  shoulderWidthFrac: number
  frameValid: boolean
}

function landmark(frame: NormalizedPose, index: number): PoseLandmark | undefined {
  return frame.landmarks[index]
}

function armFeatures(frame: NormalizedPose, shoulderIndex: number, elbowIndex: number, wristIndex: number): ArmFeatures {
  const shoulder = landmark(frame, shoulderIndex)
  const elbow = landmark(frame, elbowIndex)
  const wrist = landmark(frame, wristIndex)
  if (!shoulder || !elbow || !wrist) return { armAngleDeg: Number.NaN, elbowAngleDeg: Number.NaN, wristDistNorm: Number.NaN, visibility: 0 }
  const vector = subtract({ x: wrist.x, y: wrist.y }, { x: shoulder.x, y: shoulder.y })
  return {
    armAngleDeg: wrapAngle(deg(Math.atan2(vector.x, -vector.y))),
    elbowAngleDeg: elbowAngle({ x: shoulder.x, y: shoulder.y }, { x: elbow.x, y: elbow.y }, { x: wrist.x, y: wrist.y }),
    wristDistNorm: distance({ x: shoulder.x, y: shoulder.y }, { x: wrist.x, y: wrist.y }),
    visibility: Math.min(shoulder.visibility ?? 0, elbow.visibility ?? 0, wrist.visibility ?? 0),
  }
}

export function extractPoseFeatures(frame: NormalizedPose): PoseFeatures {
  const leftShoulder = landmark(frame, POSE_LANDMARK.leftShoulder)
  const rightShoulder = landmark(frame, POSE_LANDMARK.rightShoulder)
  const leftHip = landmark(frame, POSE_LANDMARK.leftHip)
  const rightHip = landmark(frame, POSE_LANDMARK.rightHip)
  const shoulderLine = leftShoulder && rightShoulder ? subtract({ x: rightShoulder.x, y: rightShoulder.y }, { x: leftShoulder.x, y: leftShoulder.y }) : { x: 0, y: 0 }
  const torso = leftHip && rightHip && leftShoulder && rightShoulder
    ? subtract({ x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 }, { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 })
    : { x: 0, y: 0 }
  const torsoLength = Math.hypot(torso.x, torso.y)
  return {
    leftArm: armFeatures(frame, POSE_LANDMARK.leftShoulder, POSE_LANDMARK.leftElbow, POSE_LANDMARK.leftWrist),
    rightArm: armFeatures(frame, POSE_LANDMARK.rightShoulder, POSE_LANDMARK.rightElbow, POSE_LANDMARK.rightWrist),
    shoulderLineAngleDeg: wrapAngle(deg(Math.atan2(shoulderLine.y, shoulderLine.x))),
    torsoTiltDeg: wrapAngle(deg(Math.atan2(torso.x, -torso.y))),
    shoulderToTorsoRatio: torsoLength === 0 ? Number.NaN : 1 / torsoLength,
    shoulderWidthFrac: frame.shoulderWidthFrac,
    frameValid: frame.frameValid,
  }
}
