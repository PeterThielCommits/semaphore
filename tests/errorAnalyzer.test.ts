import { describe, expect, it } from 'vitest'
import { analyzeAttempt, maxAngularSpeedDegPerSec } from '../src/recognition/errorAnalyzer'
import { HintController } from '../src/recognition/hintController'
import type { AttemptContext, ErrorCode, ErrorObject, PoseTarget } from '../src/recognition/errorTypes'
import type { ArmFeatures, PoseFeatures } from '../src/vision/features'

function arm(angleDeg: number, overrides: Partial<ArmFeatures> = {}): ArmFeatures {
  return { armAngleDeg: angleDeg, elbowAngleDeg: 175, wristDistNorm: 0.9, visibility: 1, ...overrides }
}

function makeFeatures(overrides: { left?: Partial<ArmFeatures>; right?: Partial<ArmFeatures>; frame?: Partial<PoseFeatures> } = {}): PoseFeatures {
  return {
    leftArm: arm(0, overrides.left),
    rightArm: arm(180, overrides.right),
    shoulderLineAngleDeg: 0,
    torsoTiltDeg: 0,
    shoulderToTorsoRatio: 0.9,
    shoulderWidthFrac: 0.2,
    frameValid: true,
    ...overrides.frame,
  }
}

function makeTarget(overrides: Partial<PoseTarget> = {}): PoseTarget {
  return { symbol: 'A', side: 'left', angleDeg: 0, ...overrides }
}

function makeContext(overrides: Partial<AttemptContext> = {}): AttemptContext {
  return { orderedPairs: true, lastSymbol: null, restVisitedSinceLastSymbol: false, ...overrides }
}

describe('error analyzer acceptance scenarios', () => {
it('returns null when the measured pose satisfies the target', () => {
    expect(analyzeAttempt(makeFeatures(), makeTarget(), makeContext())).toBeNull()
})

it('does not report body orientation for a frontal measured frame', () => {
    const error = analyzeAttempt(makeFeatures({ frame: { bodyOrientationScore: 1, orientationVisibility: 1 } }), makeTarget(), makeContext())
    expect(error).toBeNull()
})

it('lets elbow feedback run when the frontal orientation score is healthy', () => {
    const error = analyzeAttempt(makeFeatures({ left: { elbowAngleDeg: 90 }, frame: { bodyOrientationScore: 1, orientationVisibility: 1 } }), makeTarget(), makeContext())
    expect(error?.code).toBe('ELBOW_BENT')
})

it('does not invent a body orientation error when torso landmarks are unreliable', () => {
    const error = analyzeAttempt(makeFeatures({ frame: { bodyOrientationScore: 0.1, orientationVisibility: 0.2 } }), makeTarget(), makeContext())
    expect(error).toBeNull()
})

it('TEST A: wrong angle reports a direction-aware correction', () => {
    const error = analyzeAttempt(makeFeatures({ left: { armAngleDeg: 45 } }), makeTarget(), makeContext())
    expect(error?.code).toBe('ARM_ANGLE')
    expect(error?.severity).toBe('error')
    expect(error?.affectedSide).toBe('left')
    expect(error?.measuredValue).toBeCloseTo(45)
    expect(error?.targetValue).toBe(0)
    expect(error?.deltaDeg).toBeCloseTo(-45)
    expect(error?.message).toContain('45° от цели 0°')
    expect(error?.correctiveAction).toContain('против часовой стрелки')
    expect(error?.correctiveAction).toContain('примерно на 45°')
})

it('TEST B: bent elbow reports an elbow correction, not a generic failure', () => {
    const error = analyzeAttempt(makeFeatures({ left: { elbowAngleDeg: 100 } }), makeTarget(), makeContext())
    expect(error?.code).toBe('ELBOW_BENT')
    expect(error?.measuredValue).toBeCloseTo(100)
    expect(error?.targetValue).toBe(155)
    expect(error?.message).toContain('согнута в локте')
    expect(error?.correctiveAction).toContain('Выпрями левую')
})

it('TEST C: wrist out of frame yields a framing instruction and outranks angle errors', () => {
    const error = analyzeAttempt(makeFeatures({ left: { armAngleDeg: 90, visibility: 0.3 } }), makeTarget(), makeContext())
    expect(error?.code).toBe('WRIST_VISIBILITY')
    expect(error?.severity).toBe('critical')
    expect(error?.measuredValue).toBeCloseTo(0.3)
    expect(error?.targetValue).toBe(0.5)
    expect(error?.message).toContain('видна только на 30%')
    expect(error?.correctiveAction).toContain('не меньше 50%')
})

it('TEST D: turned body yields an orientation correction and outranks elbow errors', () => {
    const oriented = analyzeAttempt(makeFeatures({ frame: { shoulderToTorsoRatio: 0.4 } }), makeTarget(), makeContext())
    expect(oriented?.code).toBe('BODY_ORIENTATION')
    expect(oriented?.severity).toBe('critical')
    expect(oriented?.message).toContain('видны недостаточно: 40%')
    expect(oriented?.correctiveAction).toContain('Повернись грудью к камере')
    const combined = analyzeAttempt(makeFeatures({ left: { elbowAngleDeg: 100 }, frame: { shoulderToTorsoRatio: 0.4 } }), makeTarget(), makeContext())
    expect(combined?.code).toBe('BODY_ORIENTATION')
})

it('TEST E: movement during hold yields a stability correction', () => {
    const recentAngles = [
      { angleDeg: 350, timestampMs: 0 },
      { angleDeg: 10, timestampMs: 100 },
      { angleDeg: 350, timestampMs: 200 },
      { angleDeg: 10, timestampMs: 300 },
    ]
    const error = analyzeAttempt(makeFeatures(), makeTarget(), makeContext({ recentAngles }))
    expect(error?.code).toBe('POSE_UNSTABLE')
    expect(error?.measuredValue).toBeCloseTo(200)
    expect(error?.targetValue).toBe(30)
    expect(error?.correctiveAction).toContain('Замри')
})

it('TEST F: wrong hand yields a side-specific correction only for ordered pairs', () => {
    const features = makeFeatures({ left: { armAngleDeg: 180 }, right: { armAngleDeg: 90 } })
    const target = makeTarget({ angleDeg: 90 })
    const error = analyzeAttempt(features, target, makeContext())
    expect(error?.code).toBe('HAND_SIDE')
    expect(error?.affectedSide).toBe('left')
    expect(error?.correctiveAction).toContain('левой рукой')
    const disabled = analyzeAttempt(features, target, makeContext({ orderedPairs: false }))
    expect(disabled?.code).toBe('ARM_ANGLE')
})

it('uses the paired target angle when validating ordered hand sides', () => {
    const error = analyzeAttempt(
      makeFeatures({ left: { armAngleDeg: 135 }, right: { armAngleDeg: 135 } }),
      makeTarget({ side: 'left', angleDeg: 270 }),
      makeContext({ orderedPairs: true, otherTargetAngleDeg: 135 }),
    )
    expect(error?.code).toBe('HAND_SIDE')
})

it('TEST G: pose near a sector boundary yields an ambiguity hint', () => {
    const error = analyzeAttempt(makeFeatures({ left: { armAngleDeg: 32 } }), makeTarget({ angleDeg: 45 }), makeContext())
    expect(error?.code).toBe('SECTOR_AMBIGUITY')
    expect(error?.severity).toBe('warning')
    expect(error?.measuredValue).toBeCloseTo(9.5)
    expect(error?.message).toContain('границе двух направлений')
    expect(error?.correctiveAction).toContain('примерно на 15°')
})

it('TEST H: repeating a symbol without rest yields a re-arm hint', () => {
    const error = analyzeAttempt(makeFeatures(), makeTarget(), makeContext({ lastSymbol: 'A', restVisitedSinceLastSymbol: false }))
    expect(error?.code).toBe('REARM_REQUIRED')
    expect(error?.correctiveAction).toContain('нейтральную')
    const afterRest = analyzeAttempt(makeFeatures(), makeTarget(), makeContext({ lastSymbol: 'A', restVisitedSinceLastSymbol: true }))
    expect(afterRest).toBeNull()
    const otherSymbol = analyzeAttempt(makeFeatures(), makeTarget(), makeContext({ lastSymbol: 'B' }))
    expect(otherSymbol).toBeNull()
})

it('reports torso tilt only when the target expects alignment, after orientation', () => {
    const tilted = analyzeAttempt(makeFeatures({ frame: { torsoTiltDeg: 20 } }), makeTarget({ expectsTorsoAligned: true }), makeContext())
    expect(tilted?.code).toBe('TORSO_TILT')
    expect(tilted?.measuredValue).toBeCloseTo(20)
    const notExpected = analyzeAttempt(makeFeatures({ frame: { torsoTiltDeg: 20 } }), makeTarget(), makeContext())
    expect(notExpected).toBeNull()
    const orientationFirst = analyzeAttempt(makeFeatures({ frame: { torsoTiltDeg: 20, shoulderToTorsoRatio: 0.4 } }), makeTarget({ expectsTorsoAligned: true }), makeContext())
    expect(orientationFirst?.code).toBe('BODY_ORIENTATION')
})

it('computes wrap-safe angular speed', () => {
    const speed = maxAngularSpeedDegPerSec([
        { angleDeg: 350, timestampMs: 0 },
        { angleDeg: 10, timestampMs: 100 },
    ])
    expect(speed).toBeCloseTo(200)
})
})

function fakeError(code: ErrorCode): ErrorObject {
  return { code, severity: 'error', message: 'message:' + code, correctiveAction: 'action:' + code }
}

describe('hint controller', () => {
it('shows a hint only after errorPersistMs of continuous error', () => {
    const hints = new HintController()
    const error = fakeError('ARM_ANGLE')
    expect(hints.update(error, 0).visible).toBe(false)
    expect(hints.update(error, 299).visible).toBe(false)
    const shown = hints.update(error, 300)
    expect(shown.visible).toBe(true)
    expect(shown.error?.code).toBe('ARM_ANGLE')
    expect(shown.shownAtMs).toBe(300)
})

it('replaces a visible hint immediately with a higher-priority error', () => {
    const hints = new HintController()
    hints.update(fakeError('ARM_ANGLE'), 0)
    hints.update(fakeError('ARM_ANGLE'), 300)
    const replaced = hints.update(fakeError('WRIST_VISIBILITY'), 400)
    expect(replaced.error?.code).toBe('WRIST_VISIBILITY')
    expect(replaced.shownAtMs).toBe(400)
})

it('keeps a lower-priority replacement waiting for persist and minimum visibility', () => {
    const hints = new HintController()
    hints.update(fakeError('ARM_ANGLE'), 0)
    hints.update(fakeError('ARM_ANGLE'), 300)
    const unstable = fakeError('POSE_UNSTABLE')
    expect(hints.update(unstable, 350).error?.code).toBe('ARM_ANGLE')
    expect(hints.update(unstable, 700).error?.code).toBe('ARM_ANGLE')
    expect(hints.update(unstable, 1499).error?.code).toBe('ARM_ANGLE')
    expect(hints.update(unstable, 1500).error?.code).toBe('POSE_UNSTABLE')
})

it('clears a hint after a short pause once the error is fixed', () => {
    const hints = new HintController()
    const error = fakeError('ARM_ANGLE')
    hints.update(error, 0)
    hints.update(error, 300)
    expect(hints.update(null, 400).visible).toBe(true)
    expect(hints.update(null, 699).visible).toBe(true)
    expect(hints.update(null, 700).visible).toBe(false)
    expect(hints.update(null, 800).error).toBeNull()
})

it('keeps the hint when the error returns within the clearing pause', () => {
    const hints = new HintController()
    const error = fakeError('ARM_ANGLE')
    hints.update(error, 0)
    hints.update(error, 300)
    hints.update(null, 400)
    expect(hints.update(error, 500).visible).toBe(true)
    expect(hints.update(null, 700).visible).toBe(true)
    expect(hints.update(null, 1000).visible).toBe(false)
})

it('does not flicker when two equal-priority errors alternate', () => {
    const hints = new HintController()
    for (let t = 0; t <= 2000; t += 100) {
      const code = (t / 100) % 2 === 0 ? 'ARM_ANGLE' : 'POSE_UNSTABLE'
      expect(hints.update(fakeError(code), t).visible).toBe(false)
    }
})

it('does not show a hint when the error presence is intermittent', () => {
    const hints = new HintController()
    let state = hints.update(null, 0)
    for (let t = 100; t <= 2000; t += 100) {
      state = hints.update(t % 200 === 0 ? fakeError('ARM_ANGLE') : null, t)
    }
    expect(state.visible).toBe(false)
})
})
