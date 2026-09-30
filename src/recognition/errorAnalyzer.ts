import type { ArmFeatures, PoseFeatures } from '../vision/features'
import { signedAngleDiff } from '../utils/math'
import { hintMessages } from '../i18n/strings'
import { quantize } from './sectorQuantizer'
import { VISION_CONFIG } from './thresholds'
import type { AngleSample, AttemptContext, ArmSide, ErrorCode, ErrorObject, ErrorSeverity, PoseTarget } from './errorTypes'

const SEVERITY: Record<ErrorCode, ErrorSeverity> = {
  WRIST_VISIBILITY: 'critical',
  BODY_ORIENTATION: 'critical',
  TORSO_TILT: 'error',
  HAND_SIDE: 'error',
  ELBOW_BENT: 'error',
  ARM_ANGLE: 'error',
  SECTOR_AMBIGUITY: 'warning',
  POSE_UNSTABLE: 'warning',
  REARM_REQUIRED: 'error',
}

type ErrorFields = Partial<Omit<ErrorObject, 'code' | 'severity' | 'message' | 'correctiveAction'>>

function toError(code: ErrorCode, texts: { message: string; correctiveAction: string }, fields: ErrorFields = {}): ErrorObject {
  return { code, severity: SEVERITY[code], message: texts.message, correctiveAction: texts.correctiveAction, ...fields }
}

function armOf(features: PoseFeatures, side: ArmSide): ArmFeatures {
  return side === 'left' ? features.leftArm : features.rightArm
}

function otherSide(side: ArmSide): ArmSide {
  return side === 'left' ? 'right' : 'left'
}

/** Peak angular speed across recent samples; wrap-safe via signed shortest difference. */
export function maxAngularSpeedDegPerSec(samples: readonly AngleSample[]): number {
  let max = 0
  for (let i = 1; i < samples.length; i += 1) {
    const dtSec = (samples[i].timestampMs - samples[i - 1].timestampMs) / 1000
    if (dtSec <= 0) continue
    const speed = Math.abs(signedAngleDiff(samples[i - 1].angleDeg, samples[i].angleDeg)) / dtSec
    max = Math.max(max, speed)
  }
  return max
}

/**
 * Returns the single best correction for the current attempt, or null when the measured
 * pose already satisfies the target (MASTER par.8/19, par.52 p.9/p.10). Priority:
 * visibility, orientation, torsoTilt, handSide, elbow, angle, sectorAmbiguity,
 * stability, rearm. A high-level cause always wins over low-level noise.
*/
export function analyzeAttempt(features: PoseFeatures, target: PoseTarget, context: AttemptContext): ErrorObject | null {
  const arm = armOf(features, target.side)

  if (!features.frameValid || !Number.isFinite(arm.armAngleDeg) || arm.visibility < VISION_CONFIG.minVisibility) {
    const fields: ErrorFields = {
      affectedSide: target.side,
      measuredValue: arm.visibility,
      targetValue: VISION_CONFIG.minVisibility,
    }
    return toError('WRIST_VISIBILITY', hintMessages.visibility(target.side, arm.visibility, VISION_CONFIG.minVisibility), fields)
  }

  const ratio = features.shoulderToTorsoRatio
  const orientationScore = features.bodyOrientationScore ?? ratio
  const orientationValue = Number.isFinite(orientationScore) ? orientationScore : 0
  const orientationThreshold = features.bodyOrientationScore === undefined
    ? VISION_CONFIG.minShoulderToTorsoRatio
    : VISION_CONFIG.minBodyOrientationScore
  const orientationReliable = features.orientationVisibility === undefined
    || features.orientationVisibility >= VISION_CONFIG.minVisibility
  if (orientationReliable && (!Number.isFinite(orientationScore) || orientationScore < orientationThreshold)) {
    const fields: ErrorFields = {
      measuredValue: orientationValue,
      targetValue: orientationThreshold,
    }
    return toError('BODY_ORIENTATION', hintMessages.orientation(orientationValue, orientationThreshold), fields)
  }

  if (target.expectsTorsoAligned === true && Math.abs(features.torsoTiltDeg) > VISION_CONFIG.maxTorsoTiltDeg) {
    const fields: ErrorFields = {
      measuredValue: Math.abs(features.torsoTiltDeg),
      targetValue: VISION_CONFIG.maxTorsoTiltDeg,
    }
    return toError('TORSO_TILT', hintMessages.torsoTilt(features.torsoTiltDeg, VISION_CONFIG.maxTorsoTiltDeg), fields)
  }

  if (context.orderedPairs) {
    const deltaDeg = signedAngleDiff(arm.armAngleDeg, target.angleDeg)
    const other = armOf(features, otherSide(target.side))
    const otherVisible = Number.isFinite(other.armAngleDeg) && other.visibility >= VISION_CONFIG.minVisibility
    const otherTargetAngle = context.otherTargetAngleDeg ?? target.angleDeg
    const otherDeltaDeg = otherVisible ? signedAngleDiff(other.armAngleDeg, otherTargetAngle) : Number.NaN
    if (Math.abs(deltaDeg) > VISION_CONFIG.angleToleranceDeg && Math.abs(otherDeltaDeg) <= VISION_CONFIG.angleToleranceDeg) {
      const fields: ErrorFields = {
        affectedSide: target.side,
        measuredValue: arm.armAngleDeg,
        targetValue: target.angleDeg,
        deltaDeg,
      }
      return toError('HAND_SIDE', hintMessages.handSide(target.side), fields)
    }
  }

  if (!Number.isFinite(arm.elbowAngleDeg) || arm.elbowAngleDeg < VISION_CONFIG.straightElbowDeg) {
    const fields: ErrorFields = {
      affectedSide: target.side,
      measuredValue: arm.elbowAngleDeg,
      targetValue: VISION_CONFIG.straightElbowDeg,
      deltaDeg: VISION_CONFIG.straightElbowDeg - arm.elbowAngleDeg,
    }
    return toError('ELBOW_BENT', hintMessages.elbow(target.side, arm.elbowAngleDeg, VISION_CONFIG.straightElbowDeg), fields)
  }

  const deltaDeg = signedAngleDiff(arm.armAngleDeg, target.angleDeg)
  if (Math.abs(deltaDeg) > VISION_CONFIG.angleToleranceDeg) {
    const fields: ErrorFields = {
      affectedSide: target.side,
      measuredValue: arm.armAngleDeg,
      targetValue: target.angleDeg,
      deltaDeg,
    }
    return toError('ARM_ANGLE', hintMessages.armAngle(target.side, arm.armAngleDeg, target.angleDeg, deltaDeg), fields)
  }

  const quantized = quantize(arm.armAngleDeg)
  if (quantized.ambiguous) {
    const fields: ErrorFields = {
      affectedSide: target.side,
      measuredValue: quantized.distanceToBoundaryDeg,
      targetValue: VISION_CONFIG.errorBoundaryDeg,
      deltaDeg,
    }
    return toError('SECTOR_AMBIGUITY', hintMessages.sectorAmbiguity(target.side, quantized.distanceToBoundaryDeg, VISION_CONFIG.errorBoundaryDeg, target.angleDeg, deltaDeg), fields)
  }

  if (context.recentAngles !== undefined && context.recentAngles.length >= 2) {
    const speedDegPerSec = maxAngularSpeedDegPerSec(context.recentAngles)
    if (speedDegPerSec > VISION_CONFIG.stabilityMaxDegPerSec) {
      const fields: ErrorFields = {
        affectedSide: target.side,
        measuredValue: speedDegPerSec,
        targetValue: VISION_CONFIG.stabilityMaxDegPerSec,
      }
      return toError('POSE_UNSTABLE', hintMessages.unstable(speedDegPerSec, VISION_CONFIG.stabilityMaxDegPerSec), fields)
    }
  }

  if (context.lastSymbol !== null && context.lastSymbol === target.symbol && !context.restVisitedSinceLastSymbol) {
    return toError('REARM_REQUIRED', hintMessages.rearm(target.symbol))
  }

  return null
}
