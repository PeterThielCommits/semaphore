import type { MissionSession } from './sessionEngine'
import type { SessionScore } from './scoring'

const STORAGE_KEY = 'semaphore.progress.v1'
const SCHEMA_VERSION = 1

export interface LastSessionSummary {
  missionId: string
  score: number
  accuracy: number
  streak: number
  completedAtMs: number
}

export interface ProgressStats {
  bestScore: number
  bestAccuracy: number
  bestStreak: number
  attempts: number
  lastSession: LastSessionSummary | null
}

interface StoredProgress extends ProgressStats {
  version: number
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const EMPTY_PROGRESS: ProgressStats = {
  bestScore: 0,
  bestAccuracy: 0,
  bestStreak: 0,
  attempts: 0,
  lastSession: null,
}

export function loadProgress(storage: StorageLike | null = defaultStorage()): ProgressStats {
  if (!storage) return { ...EMPTY_PROGRESS }
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '')
    if (!isStoredProgress(parsed)) return { ...EMPTY_PROGRESS }
    return {
      bestScore: parsed.bestScore,
      bestAccuracy: parsed.bestAccuracy,
      bestStreak: parsed.bestStreak,
      attempts: parsed.attempts,
      lastSession: parsed.lastSession,
    }
  } catch {
    return { ...EMPTY_PROGRESS }
  }
}

export function recordProgress(
  current: ProgressStats,
  session: MissionSession,
  score: SessionScore,
  storage: StorageLike | null = defaultStorage(),
): { progress: ProgressStats; isNewBest: boolean } {
  const progress: ProgressStats = {
    bestScore: Math.max(current.bestScore, score.score),
    bestAccuracy: Math.max(current.bestAccuracy, score.accuracy),
    bestStreak: Math.max(current.bestStreak, score.streak),
    attempts: current.attempts + session.attempts,
    lastSession: {
      missionId: session.mission.id,
      score: score.score,
      accuracy: score.accuracy,
      streak: score.streak,
      completedAtMs: session.completedAtMs ?? 0,
    },
  }
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, ...progress }))
    } catch {
      // Private browsing and quota failures intentionally fall back to this runtime value.
    }
  }
  return { progress, isNewBest: score.score > current.bestScore }
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function isStoredProgress(value: unknown): value is StoredProgress {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<StoredProgress>
  return candidate.version === SCHEMA_VERSION
    && typeof candidate.bestScore === 'number'
    && typeof candidate.bestAccuracy === 'number'
    && typeof candidate.bestStreak === 'number'
    && typeof candidate.attempts === 'number'
    && (candidate.lastSession === null || isLastSession(candidate.lastSession))
}

function isLastSession(value: unknown): value is LastSessionSummary {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<LastSessionSummary>
  return typeof candidate.missionId === 'string'
    && typeof candidate.score === 'number'
    && typeof candidate.accuracy === 'number'
    && typeof candidate.streak === 'number'
    && typeof candidate.completedAtMs === 'number'
}
