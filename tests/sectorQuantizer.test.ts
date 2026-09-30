import { describe, expect, it } from 'vitest'
import { DirectionalSectorTracker, HoldTracker, quantize } from '../src/recognition/sectorQuantizer'
import { circularJitterStats } from '../src/utils/timing'
import type { PoseFeatures } from '../src/vision/features'

describe('sector quantizer', () => {
  it('assigns eight 45-degree sectors around the 0-degree boundary', () => {
    expect(quantize(0).sector).toBe(0)
    expect(quantize(22).sector).toBe(0)
    expect(quantize(23).sector).toBe(1)
    expect(quantize(337).sector).toBe(7)
    expect(quantize(338).sector).toBe(0)
  })

  it('marks the configured ambiguity band near a sector boundary', () => {
    expect(quantize(32.5).ambiguous).toBe(true)
    expect(quantize(10).ambiguous).toBe(false)
    expect(quantize(32.5).distanceToBoundaryDeg).toBeCloseTo(10)
  })

  it('requires hysteresis before switching a previous sector', () => {
    expect(quantize(28, 0).sector).toBe(0)
    expect(quantize(54, 0).sector).toBe(1)
  })

  it('smooths noisy circular angles without breaking at 360 degrees', () => {
    const tracker = new DirectionalSectorTracker()
    const features = (angle: number): PoseFeatures => ({
      leftArm: { armAngleDeg: angle, elbowAngleDeg: 180, wristDistNorm: 1, visibility: 1 },
      rightArm: { armAngleDeg: angle, elbowAngleDeg: 180, wristDistNorm: 1, visibility: 1 },
      shoulderLineAngleDeg: 0,
      torsoTiltDeg: 0,
      shoulderToTorsoRatio: 1,
      shoulderWidthFrac: 0.2,
      frameValid: true,
    })
    let result = tracker.update(features(359), 0)
    result = tracker.update(features(1), 100)
    result = tracker.update(features(358), 200)
    expect(result.left.smoothedAngleDeg).toBeCloseTo(359)
    expect(result.left.sector).toBe(0)
  })

  it('keeps a target sector stable under the red-team +/-8 degree noise band', () => {
    const tracker = new DirectionalSectorTracker()
    const features = (angle: number): PoseFeatures => ({
      leftArm: { armAngleDeg: angle, elbowAngleDeg: 180, wristDistNorm: 1, visibility: 1 },
      rightArm: { armAngleDeg: 180, elbowAngleDeg: 180, wristDistNorm: 1, visibility: 1 },
      shoulderLineAngleDeg: 0,
      torsoTiltDeg: 0,
      shoulderToTorsoRatio: 1,
      shoulderWidthFrac: 0.2,
      frameValid: true,
    })

    const samples = [0, 8, -8, 7, -7, 0]
    const results = samples.map((angle, index) => tracker.update(features(angle), index * 100).left)
    expect(results.every(({ sector }) => sector === 0)).toBe(true)
    expect(results.at(-1)?.hold.completed).toBe(true)
  })
})

describe('hold tracker', () => {
  it('starts at zero, reports progress, completes once, and resets on change', () => {
    const hold = new HoldTracker(500)
    expect(hold.update(2, 100)).toMatchObject({ candidate: 2, progress: 0, completed: false })
    expect(hold.update(2, 350)).toMatchObject({ candidate: 2, progress: 0.5, completed: false })
    expect(hold.update(2, 600)).toMatchObject({ candidate: 2, progress: 1, completed: true })
    expect(hold.update(2, 700).completed).toBe(false)
    expect(hold.update(3, 800)).toMatchObject({ candidate: 3, progress: 0, completed: false })
    expect(hold.update(null, 900)).toMatchObject({ candidate: null, progress: 0, completed: false })
  })
})

describe('circular jitter stats', () => {
  it('keeps a stable pose crossing 360 degrees narrow', () => {
    expect(circularJitterStats([359, 0, 1]).range).toBeCloseTo(2)
  })
})
