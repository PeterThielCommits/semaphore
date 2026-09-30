import { describe, expect, it } from 'vitest'
import { evaluateCalibration } from '../src/recognition/calibration'
import type { PoseFeatures } from '../src/vision/features'

const features: PoseFeatures = {
  leftArm: { armAngleDeg: 0, elbowAngleDeg: 170, wristDistNorm: 0.5, visibility: 0.9 },
  rightArm: { armAngleDeg: 0, elbowAngleDeg: 170, wristDistNorm: 0.5, visibility: 0.9 },
  shoulderLineAngleDeg: 0,
  torsoTiltDeg: 2,
  shoulderToTorsoRatio: 1,
  shoulderWidthFrac: 0.2,
  frameValid: true,
  bodyOrientationScore: 0.9,
  orientationVisibility: 0.9,
  leftWristAboveShoulder: true,
  rightWristAboveShoulder: true,
}

describe('calibration', () => {
  it('requires every real framing condition before ready', () => {
    const snapshot = evaluateCalibration(true, features, true)
    expect(snapshot.ready).toBe(true)
    expect(snapshot.checks.every((check) => check.passed)).toBe(true)
  })

  it('gives a concrete distance correction', () => {
    const snapshot = evaluateCalibration(true, { ...features, shoulderWidthFrac: 0.5 }, true)
    expect(snapshot.ready).toBe(false)
    expect(snapshot.instruction).toContain('shoulders')
  })

  it('allows normal pose-landmarker jitter while holding the pose', () => {
    const snapshot = evaluateCalibration(true, features, true)
    expect(snapshot.checks.find((check) => check.id === 'stable')?.passed).toBe(true)
  })

  it('does not treat an unavailable brightness measurement as dark', () => {
    const snapshot = evaluateCalibration(true, features, true, null)
    expect(snapshot.checks.find((check) => check.id === 'lighting')?.passed).toBe(true)
  })
})
