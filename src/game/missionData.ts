import { DEMO_LETTER_MAPPINGS } from '../recognition/letterMapper'

export interface MissionData {
  id: string
  title: string
  phrase: string
  symbols: readonly string[]
  difficulty: 'easy' | 'medium'
  description: string
}

const availableSymbols = new Set(DEMO_LETTER_MAPPINGS.map(({ symbol }) => symbol))

export const MISSION_DATA: readonly MissionData[] = [
  {
    id: 'quick-signal',
    title: 'QUICK SIGNAL',
    phrase: 'ABC',
    symbols: ['A', 'B', 'C'],
    difficulty: 'easy',
    description: 'Three neighboring directions to learn the keyboard.',
  },
  {
    id: 'steady-line',
    title: 'STEADY LINE',
    phrase: 'DEF',
    symbols: ['D', 'E', 'F'],
    difficulty: 'easy',
    description: 'A short run across the next directional pair.',
  },
  {
    id: 'signal-check',
    title: 'SIGNAL CHECK',
    phrase: 'ACE',
    symbols: ['A', 'C', 'E'],
    difficulty: 'medium',
    description: 'Switch between separated directions without rushing.',
  },
  {
    id: 'precision-run',
    title: 'PRECISION RUN',
    phrase: 'BDF',
    symbols: ['B', 'D', 'F'],
    difficulty: 'medium',
    description: 'A compact precision sequence for a final check.',
  },
] as const

export function missionSymbolsAreMapped(mission: MissionData): boolean {
  return mission.symbols.every((symbol) => availableSymbols.has(symbol))
}
