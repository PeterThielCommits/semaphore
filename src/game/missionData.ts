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
    title: 'БЫСТРЫЙ СИГНАЛ',
    phrase: 'ABC',
    symbols: ['A', 'B', 'C'],
    difficulty: 'easy',
    description: 'Три соседних направления для знакомства с клавиатурой тела.',
  },
  {
    id: 'steady-line',
    title: 'РОВНАЯ ЛИНИЯ',
    phrase: 'DEF',
    symbols: ['D', 'E', 'F'],
    difficulty: 'easy',
    description: 'Короткая серия через следующую пару направлений.',
  },
  {
    id: 'signal-check',
    title: 'ПРОВЕРКА СИГНАЛА',
    phrase: 'ACE',
    symbols: ['A', 'C', 'E'],
    difficulty: 'medium',
    description: 'Переключайтесь между разными направлениями без спешки.',
  },
  {
    id: 'precision-run',
    title: 'ТОЧНЫЙ ЗАБЕГ',
    phrase: 'BDF',
    symbols: ['B', 'D', 'F'],
    difficulty: 'medium',
    description: 'Короткая точная последовательность для финальной проверки.',
  },
] as const

export function missionSymbolsAreMapped(mission: MissionData): boolean {
  return mission.symbols.every((symbol) => availableSymbols.has(symbol))
}
