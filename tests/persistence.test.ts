import { describe, expect, it } from 'vitest'
import { applySessionEffects, createMissionSession } from '../src/game/sessionEngine'
import { loadProgress, recordProgress, type StorageLike } from '../src/game/persistence'
import { scoreSession } from '../src/game/scoring'
import { MISSION_DATA } from '../src/game/missionData'

function mockStorage(initial: string | null = null): StorageLike {
  let value = initial
  return { getItem: () => value, setItem: (_key, next) => { value = next } }
}

describe('progress persistence', () => {
  it('round-trips records and marks a new best', () => {
    const storage = mockStorage()
    const session = applySessionEffects(createMissionSession(MISSION_DATA[0], 10), [{ type: 'ADD_SYMBOL', symbol: 'A' }], 20)
    const result = recordProgress(loadProgress(storage), session, scoreSession(session), storage)
    expect(result.isNewBest).toBe(true)
    expect(loadProgress(storage)).toMatchObject({ attempts: 1, bestScore: result.progress.bestScore })
  })

  it('ignores corrupted JSON and unavailable storage', () => {
    expect(loadProgress(mockStorage('{broken'))).toMatchObject({ attempts: 0, bestScore: 0 })
    expect(loadProgress(null).lastSession).toBeNull()
  })

  it('rejects valid JSON from an incompatible schema or malformed record', () => {
    const wrongVersion = mockStorage(JSON.stringify({ version: 2, bestScore: 99 }))
    const malformed = mockStorage(JSON.stringify({
      version: 1,
      bestScore: '99',
      bestAccuracy: 100,
      bestStreak: 2,
      attempts: 1,
      lastSession: null,
    }))

    expect(loadProgress(wrongVersion)).toEqual(loadProgress(null))
    expect(loadProgress(malformed)).toEqual(loadProgress(null))
  })
})
