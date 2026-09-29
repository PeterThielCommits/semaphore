import { describe, expect, it } from 'vitest'
import { DEMO_LETTER_MAPPINGS, findLetterMapping } from '../src/recognition/letterMapper'
import { MISSION_DATA, missionSymbolsAreMapped } from '../src/game/missionData'

describe('Directional Demo Alphabet', () => {
  it('finds letters by ordered sector pair', () => {
    expect(findLetterMapping(6, 5)?.symbol).toBe('A')
    expect(findLetterMapping(5, 6)).toBeUndefined()
  })

  it('can opt into unordered lookup without changing the default', () => {
    expect(findLetterMapping(5, 6, { orderedPairs: false })?.symbol).toBe('A')
  })

  it('has unique sector pairs', () => {
    const pairs = DEMO_LETTER_MAPPINGS.map(({ leftSector, rightSector }) => `${leftSector}:${rightSector}`)
    expect(new Set(pairs).size).toBe(pairs.length)
  })

  it('maps every mission symbol', () => {
    expect(MISSION_DATA.every(missionSymbolsAreMapped)).toBe(true)
  })
})
