export type ArmSide = 'left' | 'right'

/** Priority chain from MASTER §8/§19: lower index wins when several errors match. */
export const ERROR_CODES = [
  'WRIST_VISIBILITY',
  'BODY_ORIENTATION',
  'TORSO_TILT',
  'HAND_SIDE',
  'ELBOW_BENT',
  'ARM_ANGLE',
  'SECTOR_AMBIGUITY',
  'POSE_UNSTABLE',
  'REARM_REQUIRED',
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

export type ErrorSeverity = 'critical' | 'error' | 'warning'

export function errorPriority(code: ErrorCode): number {
  return ERROR_CODES.indexOf(code)
}

/** Structured, measurement-backed error (MASTER §8). */
export interface ErrorObject {
  code: ErrorCode
  severity: ErrorSeverity
  message: string
  correctiveAction: string
  affectedSide?: ArmSide
  measuredValue?: number
  targetValue?: number
  deltaDeg?: number
}

/** The pose the mission currently expects; error is always a delta to this goal (§52 p.9). */
export interface PoseTarget {
  symbol: string
  side: ArmSide
  angleDeg: number
  expectsTorsoAligned?: boolean
}

export interface AngleSample {
  angleDeg: number
  timestampMs: number
}

export interface AttemptContext {
  /** HandSide validator runs only for ordered-pair alphabets (§52 p.1); S5A decides. */
  orderedPairs: boolean
  otherTargetAngleDeg?: number
  lastSymbol: string | null
  restVisitedSinceLastSymbol: boolean
  /** Recent smoothed angles of the target arm, used by the stability validator. */
  recentAngles?: readonly AngleSample[]
}
