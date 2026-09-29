import type { PoseFeatures } from '../vision/features'
import { HintController, type HintState } from './hintController'
import { analyzeAttempt } from './errorAnalyzer'
import type { AngleSample, ErrorObject, PoseTarget } from './errorTypes'
import { VISION_CONFIG } from './thresholds'

export interface LiveAttemptState {
  target: PoseTarget
  error: ErrorObject | null
  hint: HintState
  holdProgress: number
  locked: boolean
  action: 'SEARCHING' | 'CORRECT_THIS' | 'HOLD' | 'LOCKED'
  lastTimestamp: number
}

/** Bridges measured features to Error Mode and the first success action. */
export class LiveAttemptTracker {
  private readonly hintController = new HintController()
  private readonly recentAngles: AngleSample[] = []
  private stableSinceMs: number | null = null
  private locked = false

  constructor(private readonly target: PoseTarget) {}

  update(features: PoseFeatures, timestampMs: number): LiveAttemptState {
    const angle = features[targetArm(this.target)].armAngleDeg
    if (Number.isFinite(angle)) {
      this.recentAngles.push({ angleDeg: angle, timestampMs })
      while (this.recentAngles.length > 12) this.recentAngles.shift()
    } else {
      this.recentAngles.length = 0
    }

    const error = analyzeAttempt(features, this.target, {
      orderedPairs: false,
      lastSymbol: null,
      restVisitedSinceLastSymbol: true,
      recentAngles: this.recentAngles,
    })
    const hint = this.hintController.update(error, timestampMs)

    if (error !== null) {
      this.stableSinceMs = null
      this.locked = false
    } else if (this.stableSinceMs === null) {
      this.stableSinceMs = timestampMs
    }

    const holdProgress = this.stableSinceMs === null
      ? 0
      : Math.min(1, Math.max(0, (timestampMs - this.stableSinceMs) / VISION_CONFIG.holdMs))
    if (holdProgress >= 1) this.locked = true

    return {
      target: this.target,
      error,
      hint,
      holdProgress,
      locked: this.locked,
      action: this.locked ? 'LOCKED' : error ? 'CORRECT_THIS' : holdProgress > 0 ? 'HOLD' : 'SEARCHING',
      lastTimestamp: timestampMs,
    }
  }

  reset(): void {
    this.hintController.reset()
    this.recentAngles.length = 0
    this.stableSinceMs = null
    this.locked = false
  }
}

function targetArm(target: PoseTarget): 'leftArm' | 'rightArm' {
  return target.side === 'left' ? 'leftArm' : 'rightArm'
}
