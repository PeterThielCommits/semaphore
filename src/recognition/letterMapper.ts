export interface LetterMapping {
  symbol: string
  leftSector: number
  rightSector: number
  verified: boolean
}

export interface LetterMappingConfig {
  orderedPairs: boolean
}

/**
 * Directional Demo Alphabet: the source confirms the eight-direction semaphore
 * model, while these camera-ready pairs remain unverified until M2/M4 testing.
 * Sectors use the project convention: 0 = UP, clockwise.
 */
export const DEMO_LETTER_MAPPINGS: readonly LetterMapping[] = [
  { symbol: 'A', leftSector: 6, rightSector: 5, verified: false },
  { symbol: 'B', leftSector: 6, rightSector: 4, verified: false },
  { symbol: 'C', leftSector: 6, rightSector: 3, verified: false },
  { symbol: 'D', leftSector: 7, rightSector: 3, verified: false },
  { symbol: 'E', leftSector: 7, rightSector: 2, verified: false },
  { symbol: 'F', leftSector: 7, rightSector: 1, verified: false },
] as const

export const LETTER_MAPPING_CONFIG: LetterMappingConfig = {
  orderedPairs: true,
}

export function findLetterMapping(
  leftSector: number,
  rightSector: number,
  config: LetterMappingConfig = LETTER_MAPPING_CONFIG,
): LetterMapping | undefined {
  return DEMO_LETTER_MAPPINGS.find((mapping) => {
    if (config.orderedPairs) {
      return mapping.leftSector === leftSector && mapping.rightSector === rightSector
    }
    return (mapping.leftSector === leftSector && mapping.rightSector === rightSector)
      || (mapping.leftSector === rightSector && mapping.rightSector === leftSector)
  })
}

export function findLetterMappingBySymbol(symbol: string): LetterMapping | undefined {
  return DEMO_LETTER_MAPPINGS.find((mapping) => mapping.symbol === symbol)
}
