import type { ArmFeatures, PoseFeatures } from '../vision/features'
import { VISION_CONFIG } from './thresholds'

export type ServiceAction = 'DELETE' | 'SEND'

export interface ServiceGestureResult {
  action: ServiceAction | null
  rest: boolean
  bothRaised: boolean
  waveOscillations: number
  sendProgress: number
  cooldownUntil: number | null
}

interface WristPoint {
  x: number
  y: number
}

interface WaveSample {
  timestampMs: number
  x: number
}

function wristPoint(arm: ArmFeatures): WristPoint | null {
  if (!Number.isFinite(arm.armAngleDeg) || !Number.isFinite(arm.wristDistNorm)) return null
  const radians = arm.armAngleDeg * Math.PI / 180
  return {
    x: Math.sin(radians) * arm.wristDistNorm,
    y: -Math.cos(radians) * arm.wristDistNorm,
  }
}

function waveOscillations(samples: readonly WaveSample[], amplitude: number): number {
  if (samples.length < 3) return 0
  let extreme = samples[0].x
  let direction = 0
  let reversals = 0

  for (let index = 1; index < samples.length; index += 1) {
    const value = samples[index].x
    const delta = value - extreme
    if (direction === 0) {
      if (Math.abs(delta) >= amplitude) {
        direction = Math.sign(delta)
        extreme = value
      }
      continue
    }
    if (Math.sign(delta) === direction) {
      extreme = value
    } else if (Math.abs(delta) >= amplitude) {
      reversals += 1
      direction *= -1
      extreme = value
    }
  }
  return reversals
}

/** Pure landmark-derived service gesture tracker. Time is supplied by the caller. */
export class ServiceGestureDetector {
  private waveSamples: WaveSample[] = []
  private previousWrists: { left: WristPoint; right: WristPoint; timestampMs: number } | null = null
  private restSinceMs: number | null = null
  private sendSinceMs: number | null = null
  private cooldownUntilMs: number | null = null

  update(features: PoseFeatures, nowMs: number): ServiceGestureResult {
    const left = wristPoint(features.leftArm)
    const right = wristPoint(features.rightArm)
    const visible = features.frameValid
      && features.leftArm.visibility >= VISION_CONFIG.minVisibility
      && features.rightArm.visibility >= VISION_CONFIG.minVisibility
      && left !== null
      && right !== null

    if (!visible || !left || !right) {
      this.resetTracking()
      return this.result(null, false, false, 0, 0)
    }

    const bothRaised = left.y <= -VISION_CONFIG.raisedMinAboveShoulderNorm
      && right.y <= -VISION_CONFIG.raisedMinAboveShoulderNorm
    const bothLowered = left.y >= VISION_CONFIG.raisedMinAboveShoulderNorm
      && right.y >= VISION_CONFIG.raisedMinAboveShoulderNorm

    if (bothLowered) {
      this.restSinceMs ??= nowMs
    } else {
      this.restSinceMs = null
    }
    const rest = this.restSinceMs !== null && nowMs - this.restSinceMs >= VISION_CONFIG.restHoldMs

    let speed = Number.POSITIVE_INFINITY
    if (this.previousWrists && nowMs > this.previousWrists.timestampMs) {
      const seconds = (nowMs - this.previousWrists.timestampMs) / 1000
      speed = Math.max(
        Math.hypot(left.x - this.previousWrists.left.x, left.y - this.previousWrists.left.y) / seconds,
        Math.hypot(right.x - this.previousWrists.right.x, right.y - this.previousWrists.right.y) / seconds,
      )
    }
    this.previousWrists = { left, right, timestampMs: nowMs }

    if (bothRaised) {
      this.waveSamples.push({ timestampMs: nowMs, x: (left.x + right.x) / 2 })
    } else {
      this.waveSamples = []
    }
    const windowStart = nowMs - VISION_CONFIG.waveWindowMs
    this.waveSamples = this.waveSamples.filter((sample) => sample.timestampMs >= windowStart)
    const oscillations = waveOscillations(this.waveSamples, VISION_CONFIG.waveMinAmplitudeNorm)
    const waveRange = this.waveSamples.length === 0
      ? 0
      : Math.max(...this.waveSamples.map(({ x }) => x)) - Math.min(...this.waveSamples.map(({ x }) => x))
    const waveInProgress = waveRange >= VISION_CONFIG.waveMinAmplitudeNorm

    const coolingDown = this.cooldownUntilMs !== null && nowMs < this.cooldownUntilMs
    if (oscillations >= VISION_CONFIG.waveMinOscillations && !coolingDown) {
      this.startCooldown(nowMs)
      return this.result('DELETE', rest, bothRaised, oscillations, 0)
    }

    if (!bothRaised || waveInProgress || speed > VISION_CONFIG.sendStillnessMaxSpeedNorm || coolingDown) {
      this.sendSinceMs = null
    } else {
      this.sendSinceMs ??= nowMs
    }
    const sendElapsed = this.sendSinceMs === null ? 0 : Math.max(0, nowMs - this.sendSinceMs)
    const sendProgress = Math.min(1, sendElapsed / VISION_CONFIG.sendHoldMs)
    if (sendProgress >= 1 && !coolingDown) {
      this.startCooldown(nowMs)
      return this.result('SEND', rest, bothRaised, oscillations, 1)
    }

    if (this.cooldownUntilMs !== null && nowMs >= this.cooldownUntilMs) this.cooldownUntilMs = null
    return this.result(null, rest, bothRaised, oscillations, sendProgress)
  }

  reset(): void {
    this.resetTracking()
    this.cooldownUntilMs = null
  }

  private startCooldown(nowMs: number): void {
    this.cooldownUntilMs = nowMs + VISION_CONFIG.cooldownMs
    this.waveSamples = []
    this.sendSinceMs = null
  }

  private resetTracking(): void {
    this.waveSamples = []
    this.previousWrists = null
    this.restSinceMs = null
    this.sendSinceMs = null
  }

  private result(
    action: ServiceAction | null,
    rest: boolean,
    bothRaised: boolean,
    oscillations: number,
    sendProgress: number,
  ): ServiceGestureResult {
    return {
      action,
      rest,
      bothRaised,
      waveOscillations: oscillations,
      sendProgress,
      cooldownUntil: this.cooldownUntilMs,
    }
  }
}
