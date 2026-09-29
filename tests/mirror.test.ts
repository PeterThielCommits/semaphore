import { describe, expect, it } from 'vitest'
import { keyLandmarksVisible, toRecognitionSpace } from '../src/vision/normalization'

describe('recognition coordinate transform', () => {
  it('flips the preview x axis exactly once and preserves y', () => {
    const transformed = toRecognitionSpace({ x: 0.2, y: 0.7, z: -0.1, visibility: 0.9 })
    expect(transformed).toEqual({ x: 0.8, y: 0.7, z: -0.1, visibility: 0.9 })
  })

  it('checks the configured visibility threshold for every required landmark', () => {
    const landmarks = Array.from({ length: 3 }, (_, index) => ({ x: 0, y: 0, z: 0, visibility: index === 1 ? 0.49 : 0.8 }))
    expect(keyLandmarksVisible(landmarks, [0, 2], 0.5)).toBe(true)
    expect(keyLandmarksVisible(landmarks, [0, 1, 2], 0.5)).toBe(false)
  })
})
