import { describe, expect, it } from 'vitest'
import { LiveAttemptTracker } from '../src/recognition/liveAttempt'
import type { ArmFeatures, PoseFeatures } from '../src/vision/features'

function arm(angleDeg: number, overrides: Partial<ArmFeatures> = {}): ArmFeatures {
  return { armAngleDeg: angleDeg, elbowAngleDeg: 175, wristDistNorm: 0.9, visibility: 1, ...overrides }
}

function features(left: Partial<ArmFeatures> = {}): PoseFeatures {
  return {
    leftArm: arm(0, left),
    rightArm: arm(180),
    shoulderLineAngleDeg: 0,
    torsoTiltDeg: 0,
    shoulderToTorsoRatio: 0.9,
    shoulderWidthFrac: 0.2,
    frameValid: true,
  }
}

describe('live attempt integration', () => {
  it('routes a real measured correction through hint onset before lock', () => {
    const tracker = new LiveAttemptTracker({ symbol: 'A', side: 'left', angleDeg: 0 })
    const wrong = features({ armAngleDeg: 45 })
    expect(tracker.update(wrong, 0).locked).toBe(false)
    expect(tracker.update(wrong, 300).hint.error?.code).toBe('ARM_ANGLE')
    expect(tracker.update(wrong, 1000).locked).toBe(false)
  })

  it('locks only after the corrected pose remains stable for holdMs', () => {
    const tracker = new LiveAttemptTracker({ symbol: 'A', side: 'left', angleDeg: 0 })
    expect(tracker.update(features(), 1000).action).toBe('SEARCHING')
    expect(tracker.update(features(), 1001).action).toBe('HOLD')
    expect(tracker.update(features(), 1499).locked).toBe(false)
    expect(tracker.update(features(), 1500).locked).toBe(true)
  })

  it('resets the hold when measured error returns', () => {
    const tracker = new LiveAttemptTracker({ symbol: 'A', side: 'left', angleDeg: 0 })
    tracker.update(features(), 1000)
    tracker.update(features(), 1300)
    expect(tracker.update(features({ elbowAngleDeg: 100 }), 1400).action).toBe('CORRECT_THIS')
    expect(tracker.update(features(), 1600).locked).toBe(false)
    expect(tracker.update(features(), 2100).locked).toBe(true)
  })
})
