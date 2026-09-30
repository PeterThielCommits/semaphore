import type { MissionSession } from './sessionEngine'

export interface SessionScore {
  score: number
  accuracy: number
  streak: number
  firstAttemptBonus: number
  stableHoldBonus: number
  comboBonus: number
  correctionPenalty: number
}

/** Deterministic local score: correctness first, then clean execution. */
export function scoreSession(session: MissionSession): SessionScore {
  const symbolCount = session.mission.symbols.length
  const firstAttemptBonus = Math.max(0, symbolCount - session.errors) * 25
  const stableHoldBonus = Math.max(0, symbolCount - session.corrections) * 15
  const comboBonus = Math.max(0, symbolCount - 1) * 10
  const correctionPenalty = session.corrections * 20 + Math.max(0, session.errors - session.corrections) * 5
  const score = Math.max(0, symbolCount * 100 + firstAttemptBonus + stableHoldBonus + comboBonus - correctionPenalty)
  const recognitionAttempts = Math.max(0, session.attempts - (session.status === 'COMPLETE' ? 1 : 0))
  const accuracy = recognitionAttempts === 0 ? 0 : Math.round((symbolCount / recognitionAttempts) * 100)

  return {
    score,
    accuracy: Math.min(100, accuracy),
    streak: session.errors === 0 ? symbolCount : Math.max(0, symbolCount - session.corrections),
    firstAttemptBonus,
    stableHoldBonus,
    comboBonus,
    correctionPenalty,
  }
}
