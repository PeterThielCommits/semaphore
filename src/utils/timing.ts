import { signedAngleDiff } from './math'

export interface JitterStats {
  min: number
  max: number
  range: number
  mean: number
  std: number
  samples: number
}

export function jitterStats(values: readonly number[]): JitterStats {
  const finite = values.filter(Number.isFinite)
  if (finite.length === 0) return { min: Number.NaN, max: Number.NaN, range: Number.NaN, mean: Number.NaN, std: Number.NaN, samples: 0 }
  const min = Math.min(...finite)
  const max = Math.max(...finite)
  const mean = finite.reduce((sum, value) => sum + value, 0) / finite.length
  const variance = finite.reduce((sum, value) => sum + (value - mean) ** 2, 0) / finite.length
  return { min, max, range: max - min, mean, std: Math.sqrt(variance), samples: finite.length }
}

/** Stats for cyclic degrees; values are unwrapped around the first sample. */
export function circularJitterStats(values: readonly number[]): JitterStats {
  const finite = values.filter(Number.isFinite)
  if (finite.length === 0) return jitterStats([])
  const anchor = finite[0]
  return jitterStats(finite.map((value) => anchor + signedAngleDiff(anchor, value)))
}
