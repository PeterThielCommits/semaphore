import { useEffect, useRef, useState } from 'react'
import { DirectionalSectorTracker, type SectorRecognitionResult } from '../recognition/sectorQuantizer'
import { extractPoseFeatures } from '../vision/features'
import { toRecognitionSpace, normalizePose } from '../vision/normalization'
import type { PoseFrame } from '../vision/landmarkTypes'

export function useSectorRecognition(frameRef: React.MutableRefObject<PoseFrame | null>) {
  const resultRef = useRef<SectorRecognitionResult | null>(null)
  const [result, setResult] = useState<SectorRecognitionResult | null>(null)

  useEffect(() => {
    const tracker = new DirectionalSectorTracker()
    let animationFrame = 0
    let lastTimestamp = -1
    let lastUiUpdate = 0

    const update = (now: number) => {
      const frame = frameRef.current
      if (frame && frame.timestamp !== lastTimestamp && frame.landmarks) {
        lastTimestamp = frame.timestamp
        const recognitionLandmarks = frame.landmarks.map(toRecognitionSpace)
        const features = extractPoseFeatures(normalizePose(recognitionLandmarks))
        const next = tracker.update(features, frame.timestamp)
        resultRef.current = next
        if (now - lastUiUpdate >= 100) {
          setResult(next)
          lastUiUpdate = now
        }
      }
      animationFrame = requestAnimationFrame(update)
    }
    animationFrame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animationFrame)
  }, [frameRef])

  return { result, resultRef }
}
