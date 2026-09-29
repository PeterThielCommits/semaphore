import { deg } from './math'

export interface Point2D {
  x: number
  y: number
}

export function add(a: Point2D, b: Point2D): Point2D {
  return { x: a.x + b.x, y: a.y + b.y }
}

export function subtract(a: Point2D, b: Point2D): Point2D {
  return { x: a.x - b.x, y: a.y - b.y }
}

export function scale(point: Point2D, factor: number): Point2D {
  return { x: point.x * factor, y: point.y * factor }
}

export function midpoint(a: Point2D, b: Point2D): Point2D {
  return scale(add(a, b), 0.5)
}

export function length(vector: Point2D): number {
  return Math.hypot(vector.x, vector.y)
}

export function distance(a: Point2D, b: Point2D): number {
  return length(subtract(a, b))
}

export function dot(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y
}

export function angleBetween(a: Point2D, b: Point2D): number {
  const denominator = length(a) * length(b)
  if (denominator === 0) return Number.NaN
  return deg(Math.acos(Math.min(1, Math.max(-1, dot(a, b) / denominator))))
}

/** Internal angle at the elbow, always in [0, 180]. */
export function elbowAngle(shoulder: Point2D, elbow: Point2D, wrist: Point2D): number {
  return angleBetween(subtract(shoulder, elbow), subtract(wrist, elbow))
}

export function rotate(point: Point2D, angleDeg: number): Point2D {
  const radians = (angleDeg * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos }
}
