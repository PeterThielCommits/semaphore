import { VISION_CONFIG } from './thresholds'
import { errorPriority, type ErrorObject } from './errorTypes'

export interface HintState {
  error: ErrorObject | null
  visible: boolean
  shownAtMs: number | null
}

/**
 * Hint onset and rotation rules (MASTER par.52 p.10): an error must persist for
 * errorPersistMs before its hint appears; a visible hint stays for at least
 * hintMinVisibleMs, is replaced immediately only by a higher-priority error, and clears
 * errorPersistMs after the error is gone (short pause against flicker).
*/
export class HintController {
  private active: ErrorObject | null = null
  private shownAtMs: number | null = null
  private pendingCode: ErrorObject['code'] | null = null
  private pendingSinceMs = 0
  private clearingSinceMs: number | null = null

  update(error: ErrorObject | null, nowMs: number): HintState {
    if (error === null) {
      this.trackAbsence(nowMs)
      return this.state()
    }
    this.clearingSinceMs = null
    if (this.active === null) {
      this.trackOnset(error, nowMs)
    } else {
      this.trackReplacement(error, nowMs)
    }
    return this.state()
  }

  reset(): void {
    this.active = null
    this.shownAtMs = null
    this.pendingCode = null
    this.pendingSinceMs = 0
    this.clearingSinceMs = null
  }

  private trackOnset(error: ErrorObject, nowMs: number): void {
    if (this.pendingCode !== error.code) {
      this.pendingCode = error.code
      this.pendingSinceMs = nowMs
    }
    if (nowMs - this.pendingSinceMs >= VISION_CONFIG.errorPersistMs) {
      this.active = error
      this.shownAtMs = nowMs
      this.pendingCode = null
    }
  }

  private trackReplacement(error: ErrorObject, nowMs: number): void {
    const current = this.active
    if (current === null) return
    if (error.code === current.code) {
      this.active = error
      return
    }
    if (errorPriority(error.code) < errorPriority(current.code)) {
      this.active = error
      this.shownAtMs = nowMs
      this.pendingCode = null
      return
    }
    if (this.pendingCode !== error.code) {
      this.pendingCode = error.code
      this.pendingSinceMs = nowMs
    }
    const persisted = nowMs - this.pendingSinceMs >= VISION_CONFIG.errorPersistMs
    const minVisibleElapsed = this.shownAtMs !== null && nowMs - this.shownAtMs >= VISION_CONFIG.hintMinVisibleMs
    if (persisted && minVisibleElapsed) {
      this.active = error
      this.shownAtMs = nowMs
      this.pendingCode = null
    }
  }

  private trackAbsence(nowMs: number): void {
    if (this.active !== null) {
      if (this.clearingSinceMs === null) this.clearingSinceMs = nowMs
      if (nowMs - this.clearingSinceMs >= VISION_CONFIG.errorPersistMs) this.reset()
      return
    }
    this.pendingCode = null
  }

  private state(): HintState {
    return { error: this.active, visible: this.active !== null, shownAtMs: this.shownAtMs }
  }
}