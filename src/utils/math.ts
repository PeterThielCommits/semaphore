export const TAU_DEG = 360

export function deg(radians: number): number {
  return (radians * 180) / Math.PI
}

export function rad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function wrapAngle(angleDeg: number): number {
  return ((angleDeg % TAU_DEG) + TAU_DEG) % TAU_DEG
}

/** Signed shortest turn from `fromDeg` to `toDeg`, in [-180, 180). */
export function signedAngleDiff(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 180) % TAU_DEG + TAU_DEG) % TAU_DEG - 180
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Median for circular degrees, unwrapped around the first sample. */
export function circularMedian(anglesDeg: readonly number[]): number {
  if (anglesDeg.length === 0) return Number.NaN
  const anchor = anglesDeg[0]
  const unwrapped = anglesDeg
    .map((angle) => anchor + signedAngleDiff(anchor, angle))
    .sort((a, b) => a - b)
  const middle = Math.floor(unwrapped.length / 2)
  const median = unwrapped.length % 2 === 1
    ? unwrapped[middle]
    : (unwrapped[middle - 1] + unwrapped[middle]) / 2
  return wrapAngle(median)
}
