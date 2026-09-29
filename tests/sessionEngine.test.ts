import { describe, expect, it } from 'vitest'
import { applySessionEffects, createMissionSession, recordSessionError, sessionElapsedMs } from '../src/game/sessionEngine'
import { MISSION_DATA } from '../src/game/missionData'

describe('session engine', () => {
  it('applies only the expected symbol and tracks a corrected target', () => {
    let session = createMissionSession(MISSION_DATA[0], 100)
    session = recordSessionError(session, 'ARM_ANGLE')
    session = recordSessionError(session, 'ARM_ANGLE')
    session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol: 'B' }], 200)
    expect(session.message).toBe('')
    session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol: 'A' }], 300)
    expect(session).toMatchObject({ message: 'A', targetIndex: 1, attempts: 1, errors: 1, corrections: 1 })
  })

  it('deletes the last symbol and returns the target index', () => {
    let session = createMissionSession(MISSION_DATA[0], 0)
    session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol: 'A' }], 1)
    session = applySessionEffects(session, [{ type: 'DELETE_SYMBOL' }], 2)
    expect(session).toMatchObject({ message: '', targetIndex: 0, attempts: 2 })
  })

  it('completes only when SEND follows the exact phrase', () => {
    let session = createMissionSession(MISSION_DATA[0], 100)
    session = applySessionEffects(session, [{ type: 'SEND' }], 200)
    expect(session.status).toBe('ACTIVE')
    for (const symbol of MISSION_DATA[0].symbols) {
      session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol }], 300)
    }
    session = applySessionEffects(session, [{ type: 'SEND' }], 1600)
    expect(session).toMatchObject({ status: 'COMPLETE', completedAtMs: 1600, attempts: 4 })
    expect(sessionElapsedMs(session, 9999)).toBe(1500)
  })
})
