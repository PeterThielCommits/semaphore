import { describe, expect, it } from 'vitest'
import { createMissionSession, recordSessionError, applySessionEffects } from '../src/game/sessionEngine'
import { scoreSession } from '../src/game/scoring'
import { MISSION_DATA } from '../src/game/missionData'

describe('session scoring', () => {
  it('rewards a clean first-attempt session deterministically', () => {
    let session = createMissionSession(MISSION_DATA[0], 0)
    for (const symbol of session.mission.symbols) session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol }], 1)
    session = applySessionEffects(session, [{ type: 'SEND' }], 2)
    const score = scoreSession(session)
    expect(score).toMatchObject({ score: 440, accuracy: 100, streak: 3, correctionPenalty: 0 })
  })

  it('penalizes corrected attempts without producing negative scores', () => {
    let session = createMissionSession(MISSION_DATA[0], 0)
    session = recordSessionError(session, 'ANGLE')
    session = applySessionEffects(session, [{ type: 'ADD_SYMBOL', symbol: session.mission.symbols[0] }], 1)
    expect(scoreSession(session).correctionPenalty).toBeGreaterThan(0)
    expect(scoreSession(session).score).toBeGreaterThanOrEqual(0)
  })
})
