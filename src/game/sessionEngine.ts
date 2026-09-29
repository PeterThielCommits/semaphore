import type { MachineEffect } from '../recognition/stateMachine'
import type { MissionData } from './missionData'

export type SessionStatus = 'ACTIVE' | 'COMPLETE'

export interface MissionSession {
  mission: MissionData
  status: SessionStatus
  message: string
  targetIndex: number
  attempts: number
  errors: number
  corrections: number
  startedAtMs: number
  completedAtMs: number | null
  lastErrorCode: string | null
  hadErrorOnTarget: boolean
}

export function createMissionSession(mission: MissionData, nowMs: number): MissionSession {
  return {
    mission,
    status: 'ACTIVE',
    message: '',
    targetIndex: 0,
    attempts: 0,
    errors: 0,
    corrections: 0,
    startedAtMs: nowMs,
    completedAtMs: null,
    lastErrorCode: null,
    hadErrorOnTarget: false,
  }
}

export function recordSessionError(session: MissionSession, errorCode: string | null): MissionSession {
  if (session.status === 'COMPLETE' || errorCode === session.lastErrorCode) return session
  return {
    ...session,
    errors: errorCode === null ? session.errors : session.errors + 1,
    lastErrorCode: errorCode,
    hadErrorOnTarget: errorCode === null ? session.hadErrorOnTarget : true,
  }
}

export function applySessionEffects(
  session: MissionSession,
  effects: readonly MachineEffect[],
  nowMs: number,
): MissionSession {
  let next = session
  for (const effect of effects) {
    if (next.status === 'COMPLETE') break
    if (effect.type === 'ADD_SYMBOL') {
      const expected = next.mission.symbols[next.targetIndex]
      if (effect.symbol !== expected) continue
      const message = next.message + effect.symbol
      next = {
        ...next,
        message,
        targetIndex: message.length,
        attempts: next.attempts + 1,
        corrections: next.corrections + (next.hadErrorOnTarget ? 1 : 0),
        lastErrorCode: null,
        hadErrorOnTarget: false,
      }
    } else if (effect.type === 'DELETE_SYMBOL' && next.message.length > 0) {
      const message = next.message.slice(0, -1)
      next = {
        ...next,
        message,
        targetIndex: message.length,
        attempts: next.attempts + 1,
        lastErrorCode: null,
        hadErrorOnTarget: false,
      }
    } else if (effect.type === 'SEND' && next.message === next.mission.phrase) {
      next = {
        ...next,
        status: 'COMPLETE',
        attempts: next.attempts + 1,
        completedAtMs: nowMs,
        lastErrorCode: null,
      }
    }
  }
  return next
}

export function sessionElapsedMs(session: MissionSession, nowMs: number): number {
  return Math.max(0, (session.completedAtMs ?? nowMs) - session.startedAtMs)
}
