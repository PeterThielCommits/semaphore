import { circularMedian, signedAngleDiff, wrapAngle } from '../utils/math'
import { VISION_CONFIG } from './thresholds'
import type { PoseFeatures } from '../vision/features'

export interface QuantizedSector {
  sector: number
  distanceToBoundaryDeg: number
  ambiguous: boolean
}

export interface HoldState {
  candidate: number | null
  progress: number
  completed: boolean
  startedAt: number | null
}

export interface ArmSectorState extends QuantizedSector {
  rawAngleDeg: number
  smoothedAngleDeg: number
  hold: HoldState
}

export interface SectorRecognitionResult {
  timestamp: number
  frameValid: boolean
  left: ArmSectorState
  right: ArmSectorState
}

function sectorSize(sectorCount: number): number {
  return 360 / sectorCount
}

function centerForSector(sector: number, sectorCount: number): number {
  return wrapAngle(sector * sectorSize(sectorCount))
}

function nearestSector(angleDeg: number, sectorCount: number): number {
  return Math.round(wrapAngle(angleDeg) / sectorSize(sectorCount)) % sectorCount
}

/** Quantizes a clockwise, 0°=UP angle while requiring hysteresis to switch sectors. */
export function quantize(
  angleDeg: number,
  prevSector: number | null = null,
  hysteresisDeg = VISION_CONFIG.sectorHysteresisDeg,
  sectorCount = VISION_CONFIG.sectorCount,
  errorBoundaryDeg = VISION_CONFIG.errorBoundaryDeg,
): QuantizedSector {
  const size = sectorSize(sectorCount)
  const normalizedAngle = wrapAngle(angleDeg)
  const candidate = nearestSector(normalizedAngle, sectorCount)
  const sector = prevSector === null ? candidate : (() => {
    const previousCenter = centerForSector(prevSector, sectorCount)
    const offsetFromPrevious = Math.abs(signedAngleDiff(previousCenter, normalizedAngle))
    return offsetFromPrevious >= size / 2 + hysteresisDeg ? candidate : prevSector
  })()
  const center = centerForSector(sector, sectorCount)
  const distanceToBoundaryDeg = Math.max(0, size / 2 - Math.abs(signedAngleDiff(center, normalizedAngle)))
  return {
    sector,
    distanceToBoundaryDeg,
    ambiguous: distanceToBoundaryDeg <= errorBoundaryDeg,
  }
}

/** Circular median filter. The window is bounded to keep the tracker realtime-safe. */
export class CircularAngleSmoother {
  private readonly samples: number[] = []

  constructor(private readonly windowSize = VISION_CONFIG.smoothingWindow) {}

  update(angleDeg: number): number {
    this.samples.push(wrapAngle(angleDeg))
    while (this.samples.length > this.windowSize) this.samples.shift()
    return circularMedian(this.samples)
  }

  reset(): void {
    this.samples.length = 0
  }
}

/** Tracks one candidate using an injected monotonic clock supplied by the caller. */
export class HoldTracker {
  private candidate: number | null = null
  private startedAt: number | null = null
  private completed = false

  constructor(private readonly holdMs = VISION_CONFIG.holdMs) {}

  update(candidate: number | null, nowMs: number): HoldState {
    if (candidate === null) {
      this.reset()
      return this.state()
    }
    if (candidate !== this.candidate) {
      this.candidate = candidate
      this.startedAt = nowMs
      this.completed = false
    }
    const elapsed = this.startedAt === null ? 0 : Math.max(0, nowMs - this.startedAt)
    const progress = Math.min(1, elapsed / this.holdMs)
    const justCompleted = !this.completed && elapsed >= this.holdMs
    if (justCompleted) this.completed = true
    return { ...this.state(), progress, completed: justCompleted }
  }

  reset(): void {
    this.candidate = null
    this.startedAt = null
    this.completed = false
  }

  private state(): HoldState {
    return {
      candidate: this.candidate,
      progress: this.startedAt === null ? 0 : 0,
      completed: false,
      startedAt: this.startedAt,
    }
  }
}

interface ArmTrackerState {
  previousSector: number | null
  smoother: CircularAngleSmoother
  hold: HoldTracker
}

function emptyArmState(): ArmSectorState {
  return {
    rawAngleDeg: Number.NaN,
    smoothedAngleDeg: Number.NaN,
    sector: 0,
    distanceToBoundaryDeg: 0,
    ambiguous: true,
    hold: { candidate: null, progress: 0, completed: false, startedAt: null },
  }
}

/** Stateful bilateral sector engine. It consumes measured features, never raw UI events. */
export class DirectionalSectorTracker {
  private readonly arms: Record<'left' | 'right', ArmTrackerState> = {
    left: { previousSector: null, smoother: new CircularAngleSmoother(), hold: new HoldTracker() },
    right: { previousSector: null, smoother: new CircularAngleSmoother(), hold: new HoldTracker() },
  }

  update(features: PoseFeatures, timestamp: number): SectorRecognitionResult {
    return {
      timestamp,
      frameValid: features.frameValid,
      left: this.updateArm('left', features.leftArm.armAngleDeg, features.leftArm.visibility, timestamp),
      right: this.updateArm('right', features.rightArm.armAngleDeg, features.rightArm.visibility, timestamp),
    }
  }

  reset(): void {
    for (const arm of Object.values(this.arms)) {
      arm.previousSector = null
      arm.smoother.reset()
      arm.hold.reset()
    }
  }

  private updateArm(side: 'left' | 'right', rawAngleDeg: number, visibility: number, timestamp: number): ArmSectorState {
    const arm = this.arms[side]
    if (!Number.isFinite(rawAngleDeg) || visibility < VISION_CONFIG.minVisibility) {
      arm.previousSector = null
      arm.smoother.reset()
      arm.hold.reset()
      return emptyArmState()
    }
    const smoothedAngleDeg = arm.smoother.update(rawAngleDeg)
    const quantized = quantize(smoothedAngleDeg, arm.previousSector)
    arm.previousSector = quantized.sector
    const hold = arm.hold.update(quantized.ambiguous ? null : quantized.sector, timestamp)
    return { rawAngleDeg, smoothedAngleDeg, ...quantized, hold }
  }
}
