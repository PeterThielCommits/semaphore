import type { ErrorObject } from './errorTypes'
import type { ServiceAction } from './serviceGestures'
import { VISION_CONFIG } from './thresholds'

export type RecognitionPhase =
  | 'IDLE' | 'CALIBRATING' | 'READY' | 'CANDIDATE' | 'VALIDATING'
  | 'SUCCESS' | 'ACTION' | 'COOLDOWN' | 'ERROR' | 'PAUSED' | 'COMPLETE'

export type MachineEffect =
  | { type: 'ADD_SYMBOL'; symbol: string }
  | { type: 'DELETE_SYMBOL' }
  | { type: 'SEND' }
  | { type: 'SHOW_ERROR'; error: ErrorObject | 'FRAMING' | 'REARM_REQUIRED' }
  | { type: 'CLEAR_ERROR' }

export interface RecognitionState {
  phase: RecognitionPhase
  candidateSymbol: string | null
  candidateSinceMs: number | null
  pendingAction: { type: 'ADD_SYMBOL'; symbol: string } | { type: ServiceAction } | null
  cooldownUntilMs: number | null
  lowConfidenceSinceMs: number | null
  lastSymbol: string | null
  rearmed: boolean
  shownError: ErrorObject | 'FRAMING' | 'REARM_REQUIRED' | null
}

export interface FrameEvent {
  type: 'FRAME'
  calibrated: boolean
  confidence: 'HIGH' | 'LOW'
  candidateSymbol: string | null
  candidateValid: boolean
  error: ErrorObject | null
  rest: boolean
  serviceAction: ServiceAction | null
  messageLength: number
  sessionComplete?: boolean
}

export interface TickEvent {
  type: 'TICK'
}

export type MachineEvent = FrameEvent | TickEvent
export interface MachineResult { state: RecognitionState; effects: MachineEffect[] }

/*
 * IDLE -> CALIBRATING -> READY -> CANDIDATE -> VALIDATING -> SUCCESS
 * SUCCESS -> ACTION -> COOLDOWN -> READY; mismatch -> ERROR -> candidate flow
 * sustained low confidence -> PAUSED -> READY; sent session -> COMPLETE
 */
export function createRecognitionState(): RecognitionState {
  return {
    phase: 'IDLE', candidateSymbol: null, candidateSinceMs: null, pendingAction: null,
    cooldownUntilMs: null, lowConfidenceSinceMs: null, lastSymbol: null,
    rearmed: true, shownError: null,
  }
}

export function reduceRecognitionState(state: RecognitionState, event: MachineEvent, nowMs: number): MachineResult {
  const effects: MachineEffect[] = []
  let next = { ...state }

  if (event.type === 'TICK') return advanceTransient(next, nowMs, effects)
  if (event.sessionComplete) return { state: { ...next, phase: 'COMPLETE' }, effects }

  if (!event.calibrated) {
    next = resetCandidate(next, next.phase === 'IDLE' ? 'CALIBRATING' : 'CALIBRATING')
    next.lowConfidenceSinceMs = null
    return clearShownError(next, effects)
  }
  if (next.phase === 'IDLE' || next.phase === 'CALIBRATING') next.phase = 'READY'

  if (event.confidence === 'LOW') {
    next = resetCandidate(next, 'READY')
    next.lowConfidenceSinceMs ??= nowMs
    if (nowMs - next.lowConfidenceSinceMs >= VISION_CONFIG.lowConfidenceHoldMs) {
      next.phase = 'PAUSED'
      return showError(next, 'FRAMING', effects)
    }
    return { state: next, effects }
  }
  next.lowConfidenceSinceMs = null
  if (next.phase === 'PAUSED') {
    next.phase = 'READY'
    next = clearShownError(next, effects).state
  }

  if (event.rest) {
    next.rearmed = true
    next = resetCandidate(next, 'READY')
    return clearShownError(next, effects)
  }

  if (event.serviceAction && next.phase !== 'ACTION' && next.phase !== 'COOLDOWN' && next.phase !== 'COMPLETE') {
    if (event.serviceAction === 'SEND' && event.messageLength === 0) return { state: next, effects }
    next.phase = 'ACTION'
    next.pendingAction = { type: event.serviceAction }
    return clearShownError(next, effects)
  }

  const transient = advanceTransient(next, nowMs, effects)
  next = transient.state
  if (transient.effects.length > 0 || next.phase === 'ACTION' || next.phase === 'COOLDOWN' || next.phase === 'COMPLETE') {
    return transient
  }

  if (event.error) {
    next = resetCandidate(next, 'ERROR')
    return showError(next, event.error, effects)
  }

  if (event.candidateSymbol === next.lastSymbol && !next.rearmed) {
    next = resetCandidate(next, 'ERROR')
    return showError(next, 'REARM_REQUIRED', effects)
  }

  if (event.candidateSymbol !== null && event.candidateSymbol !== next.lastSymbol) next.rearmed = true
  if (!event.candidateValid || event.candidateSymbol === null) {
    next = resetCandidate(next, 'READY')
    return clearShownError(next, effects)
  }

  next = clearShownError(next, effects).state
  if (next.candidateSymbol !== event.candidateSymbol) {
    next.phase = 'CANDIDATE'
    next.candidateSymbol = event.candidateSymbol
    next.candidateSinceMs = nowMs
    return { state: next, effects }
  }
  if (next.phase === 'CANDIDATE') next.phase = 'VALIDATING'
  if (next.phase === 'VALIDATING' && next.candidateSinceMs !== null
    && nowMs - next.candidateSinceMs >= VISION_CONFIG.holdMs) {
    next.phase = 'SUCCESS'
    next.pendingAction = { type: 'ADD_SYMBOL', symbol: event.candidateSymbol }
  }
  return { state: next, effects }
}

function advanceTransient(state: RecognitionState, nowMs: number, effects: MachineEffect[]): MachineResult {
  let next = state
  if (next.phase === 'SUCCESS') {
    next = { ...next, phase: 'ACTION' }
    if (next.pendingAction?.type === 'ADD_SYMBOL') effects.push(next.pendingAction)
  } else if (next.phase === 'ACTION') {
    if (next.pendingAction?.type === 'DELETE') effects.push({ type: 'DELETE_SYMBOL' })
    if (next.pendingAction?.type === 'SEND') effects.push({ type: 'SEND' })
    const addedSymbol = next.pendingAction?.type === 'ADD_SYMBOL' ? next.pendingAction.symbol : null
    next = {
      ...next,
      phase: 'COOLDOWN',
      cooldownUntilMs: nowMs + VISION_CONFIG.cooldownMs,
      lastSymbol: addedSymbol ?? next.lastSymbol,
      rearmed: addedSymbol === null ? next.rearmed : false,
      pendingAction: null,
      candidateSymbol: null,
      candidateSinceMs: null,
    }
  } else if (next.phase === 'COOLDOWN' && next.cooldownUntilMs !== null && nowMs >= next.cooldownUntilMs) {
    next = { ...next, phase: 'READY', cooldownUntilMs: null }
  }
  return { state: next, effects }
}

function resetCandidate(state: RecognitionState, phase: RecognitionPhase): RecognitionState {
  return { ...state, phase, candidateSymbol: null, candidateSinceMs: null }
}

function sameError(left: RecognitionState['shownError'], right: RecognitionState['shownError']): boolean {
  if (left === right) return true
  return typeof left === 'object' && typeof right === 'object' && left?.code === right?.code
}

function showError(
  state: RecognitionState,
  error: NonNullable<RecognitionState['shownError']>,
  effects: MachineEffect[],
): MachineResult {
  if (!sameError(state.shownError, error)) effects.push({ type: 'SHOW_ERROR', error })
  return { state: { ...state, shownError: error }, effects }
}

function clearShownError(state: RecognitionState, effects: MachineEffect[]): MachineResult {
  if (state.shownError !== null) effects.push({ type: 'CLEAR_ERROR' })
  return { state: { ...state, shownError: null }, effects }
}
