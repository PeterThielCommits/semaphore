import { describe, expect, it } from 'vitest'
import { elbowAngle } from '../src/utils/geometry'
import { circularMedian, signedAngleDiff, wrapAngle } from '../src/utils/math'
import { normalizePose } from '../src/vision/normalization'
import { extractPoseFeatures } from '../src/vision/features'
import { POSE_LANDMARK, type PoseLandmark } from '../src/vision/landmarkTypes'

function pose(overrides: Partial<Record<number, Partial<PoseLandmark>>> = {}): PoseLandmark[] {
  const result = Array.from({ length: 25 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }))
  result[POSE_LANDMARK.leftShoulder] = { x: 0.4, y: 0.4, z: 0, visibility: 1 }
  result[POSE_LANDMARK.rightShoulder] = { x: 0.6, y: 0.4, z: 0, visibility: 1 }
  result[POSE_LANDMARK.leftElbow] = { x: 0.3, y: 0.5, z: 0, visibility: 1 }
  result[POSE_LANDMARK.rightElbow] = { x: 0.7, y: 0.5, z: 0, visibility: 1 }
  result[POSE_LANDMARK.leftWrist] = { x: 0.2, y: 0.6, z: 0, visibility: 1 }
  result[POSE_LANDMARK.rightWrist] = { x: 0.8, y: 0.6, z: 0, visibility: 1 }
  result[POSE_LANDMARK.leftHip] = { x: 0.43, y: 0.8, z: 0, visibility: 1 }
  result[POSE_LANDMARK.rightHip] = { x: 0.57, y: 0.8, z: 0, visibility: 1 }
  for (const [index, value] of Object.entries(overrides)) result[Number(index)] = { ...result[Number(index)], ...value }
  return result
}

describe('math and geometry', () => {
  it('wraps angles and calculates shortest signed direction', () => {
    expect(wrapAngle(-1)).toBe(359)
    expect(signedAngleDiff(359, 1)).toBe(2)
    expect(signedAngleDiff(1, 359)).toBe(-2)
  })

  it('takes a circular median across zero', () => {
    expect(circularMedian([359, 0, 1])).toBe(0)
    expect(circularMedian([358, 0, 2, 1])).toBe(0.5)
  })

  it('calculates an internal elbow angle', () => {
    expect(elbowAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 })).toBeCloseTo(90)
  })

  it('handles a straight and folded elbow', () => {
    expect(elbowAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 })).toBeCloseTo(180)
    expect(elbowAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 })).toBeCloseTo(0)
  })

  it('returns an invalid circular median for no samples', () => {
    expect(Number.isNaN(circularMedian([]))).toBe(true)
  })

  it('clamps the signed difference at the half-turn boundary', () => {
    expect(Math.abs(signedAngleDiff(0, 180))).toBe(180)
  })
})

describe('pose normalization and features', () => {
  it('rejects a zero-width shoulder frame', () => {
    expect(normalizePose(pose({ [POSE_LANDMARK.rightShoulder]: { x: 0.4 } })).frameValid).toBe(false)
  })

  it('is invariant to translation and uniform scale', () => {
    const base = extractPoseFeatures(normalizePose(pose()))
    const moved = pose()
    for (const landmark of moved) { landmark.x = landmark.x * 2 + 0.1; landmark.y = landmark.y * 2 - 0.2 }
    const transformed = extractPoseFeatures(normalizePose(moved))
    expect(transformed.leftArm.armAngleDeg).toBeCloseTo(base.leftArm.armAngleDeg)
    expect(transformed.leftArm.wristDistNorm).toBeCloseTo(base.leftArm.wristDistNorm)
    expect(transformed.rightArm.elbowAngleDeg).toBeCloseTo(base.rightArm.elbowAngleDeg)
  })

  it('compensates a common shoulder roll', () => {
    const base = extractPoseFeatures(normalizePose(pose()))
    const rolled = pose()
    for (const landmark of rolled) {
      const x = landmark.x - 0.5
      const y = landmark.y - 0.4
      landmark.x = 0.5 + x * Math.cos(0.2) - y * Math.sin(0.2)
      landmark.y = 0.4 + x * Math.sin(0.2) + y * Math.cos(0.2)
    }
    const transformed = extractPoseFeatures(normalizePose(rolled))
    expect(transformed.leftArm.armAngleDeg).toBeCloseTo(base.leftArm.armAngleDeg)
    expect(transformed.rightArm.armAngleDeg).toBeCloseTo(base.rightArm.armAngleDeg)
  })

  it('uses robust arm confidence while exposing the weakest landmark', () => {
    const frame = normalizePose(pose({ [POSE_LANDMARK.leftElbow]: { visibility: 0.2 } }))
    const features = extractPoseFeatures(frame)
    expect(features.leftArm.visibility).toBeCloseTo(1)
    expect(features.leftArm.landmarkVisibility?.elbow).toBeCloseTo(0.2)
  })

  it('uses recognition convention where an upward wrist is zero degrees', () => {
    const upward = pose({ [POSE_LANDMARK.leftWrist]: { x: 0.4, y: 0.1 } })
    expect(extractPoseFeatures(normalizePose(upward)).leftArm.armAngleDeg).toBeCloseTo(0)
  })

  it('uses clockwise-positive angles for a rightward wrist', () => {
    const rightward = pose({ [POSE_LANDMARK.leftWrist]: { x: 0.7, y: 0.4 } })
    expect(extractPoseFeatures(normalizePose(rightward)).leftArm.armAngleDeg).toBeCloseTo(90)
  })

  it('exposes normalized shoulder width and a valid torso ratio', () => {
    const features = extractPoseFeatures(normalizePose(pose()))
    expect(features.shoulderWidthFrac).toBeCloseTo(0.2)
    expect(features.shoulderToTorsoRatio).toBeGreaterThan(0)
    expect(features.frameValid).toBe(true)
  })

  it('does not fail an arm because only its wrist confidence is noisy', () => {
    const frame = normalizePose(pose({ [POSE_LANDMARK.leftWrist]: { visibility: 0.1 } }))
    const features = extractPoseFeatures(frame)
    expect(features.leftArm.visibility).toBeCloseTo(1)
    expect(features.leftArm.landmarkVisibility?.wrist).toBeCloseTo(0.1)
  })

  it('scores a frontal torso as oriented to camera', () => {
    const features = extractPoseFeatures(normalizePose(pose()))
    expect(features.bodyOrientationScore).toBeCloseTo(1)
  })

  it('scores asymmetric shoulder depth as a turned torso', () => {
    const turned = pose({
      [POSE_LANDMARK.leftShoulder]: { z: -0.4 },
      [POSE_LANDMARK.rightShoulder]: { z: 0.4 },
    })
    const features = extractPoseFeatures(normalizePose(turned))
    expect(features.bodyOrientationScore).toBeLessThan(0.55)
  })

  it('marks a frame without hips as invalid only when shoulders are invalid', () => {
    const landmarks = pose()
    landmarks[POSE_LANDMARK.leftShoulder] = undefined as unknown as PoseLandmark
    const frame = normalizePose(landmarks)
    expect(extractPoseFeatures(frame).frameValid).toBe(false)
  })
})
