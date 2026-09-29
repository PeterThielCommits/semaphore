import { describe, expect, it } from 'vitest'
import { ServiceGestureDetector } from '../src/recognition/serviceGestures'
import type { ArmFeatures, PoseFeatures } from '../src/vision/features'

function arm(angle: number, length = 1): ArmFeatures {
  return { armAngleDeg: angle, elbowAngleDeg: 175, wristDistNorm: length, visibility: 1 }
}

function pose(leftAngle: number, rightAngle = leftAngle): PoseFeatures {
  return {
    leftArm: arm(leftAngle), rightArm: arm(rightAngle), shoulderLineAngleDeg: 0,
    torsoTiltDeg: 0, shoulderToTorsoRatio: 1, shoulderWidthFrac: 0.2, frameValid: true,
  }
}

describe('service gestures', () => {
  it('recognizes a real raised-hand wave but not raised hands or slow drift', () => {
    const wave = new ServiceGestureDetector()
    const angles = [-20, 20, -20, 20, -20]
    const actions = angles.map((angle, index) => wave.update(pose(angle), index * 200).action)
    expect(actions).toContain('DELETE')

    const still = new ServiceGestureDetector()
    expect([0, 400, 800, 1200].map((time) => still.update(pose(0), time).action)).not.toContain('DELETE')

    const drift = new ServiceGestureDetector()
    expect([-8, -4, 0, 4, 8].map((angle, index) => drift.update(pose(angle), index * 300).action)).not.toContain('DELETE')
  })

  it('recognizes SEND only after a continuous still hold and resets on movement', () => {
    const detector = new ServiceGestureDetector()
    expect(detector.update(pose(0), 0).action).toBeNull()
    expect(detector.update(pose(0), 600).action).toBeNull()
    expect(detector.update(pose(12), 700).sendProgress).toBe(0)
    expect(detector.update(pose(12), 1800).action).toBeNull()
    expect(detector.update(pose(12), 2999).action).toBeNull()
    expect(detector.update(pose(12), 3000).action).toBe('SEND')
  })

  it('never turns a wave into SEND and applies cooldown to repeated actions', () => {
    const detector = new ServiceGestureDetector()
    const angles = [-20, 20, -20, 20, -20]
    const results = angles.map((angle, index) => detector.update(pose(angle), index * 200))
    expect(results.filter(({ action }) => action === 'DELETE')).toHaveLength(1)
    expect(results.some(({ action }) => action === 'SEND')).toBe(false)
    expect(detector.update(pose(20), 900).action).toBeNull()
  })

  it('requires a held lower-arm pose for REST', () => {
    const detector = new ServiceGestureDetector()
    expect(detector.update(pose(180), 0).rest).toBe(false)
    expect(detector.update(pose(180), 399).rest).toBe(false)
    expect(detector.update(pose(180), 400).rest).toBe(true)
  })

  it('emits no action for seeded random jitter', () => {
    let seed = 0x5eed
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 0x100000000
    }
    const detector = new ServiceGestureDetector()
    const actions = Array.from({ length: 500 }, (_, index) => {
      const angle = (random() - 0.5) * 8
      return detector.update(pose(angle), index * 16).action
    })
    expect(actions.every((action) => action === null)).toBe(true)
  })
})
