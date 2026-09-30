import { useEffect, useRef, useState } from 'react'
import { DirectionalSectorTracker, type SectorRecognitionResult } from '../recognition/sectorQuantizer'
import { extractPoseFeatures } from '../vision/features'
import { toRecognitionSpace, normalizePose } from '../vision/normalization'
import type { PoseFrame } from '../vision/landmarkTypes'
import type { PoseFeatures } from '../vision/features'
import { LiveAttemptTracker, type LiveAttemptState } from '../recognition/liveAttempt'
import type { PoseTarget } from '../recognition/errorTypes'
import { evaluateCalibration, initialCalibration, type CalibrationSnapshot } from '../recognition/calibration'

const invalidFeatures: PoseFeatures = {
  leftArm: { armAngleDeg: Number.NaN, elbowAngleDeg: Number.NaN, wristDistNorm: Number.NaN, visibility: 0, landmarkVisibility: { shoulder: 0, elbow: 0, wrist: 0 } },
  rightArm: { armAngleDeg: Number.NaN, elbowAngleDeg: Number.NaN, wristDistNorm: Number.NaN, visibility: 0, landmarkVisibility: { shoulder: 0, elbow: 0, wrist: 0 } },
  shoulderLineAngleDeg: Number.NaN,
  torsoTiltDeg: Number.NaN,
  shoulderToTorsoRatio: Number.NaN,
  shoulderWidthFrac: 0,
  frameValid: false,
  leftWristAboveShoulder: false,
  rightWristAboveShoulder: false,
}

export function useSectorRecognition(frameRef: React.MutableRefObject<PoseFrame | null>, target: PoseTarget, cameraReady = false) {
  const resultRef = useRef<SectorRecognitionResult | null>(null)
  const [result, setResult] = useState<SectorRecognitionResult | null>(null)
  const featuresRef = useRef<PoseFeatures | null>(null)
  const attemptRef = useRef<LiveAttemptState | null>(null)
  const [attempt, setAttempt] = useState<LiveAttemptState | null>(null)
  const [calibration, setCalibration] = useState<CalibrationSnapshot>(initialCalibration)

  useEffect(() => {
    const tracker = new DirectionalSectorTracker()
    const attemptTracker = new LiveAttemptTracker(target)
    let animationFrame = 0
    let lastTimestamp = -1
    let lastUiUpdate = 0
    let previousFeatures: PoseFeatures | null = null
    let stableSince = 0

    const update = (now: number) => {
      const frame = frameRef.current
      if (frame && frame.timestamp !== lastTimestamp) {
        lastTimestamp = frame.timestamp
        const features = frame.landmarks
          ? extractPoseFeatures(normalizePose(frame.landmarks.map(toRecognitionSpace)))
          : invalidFeatures
        const next = tracker.update(features, frame.timestamp)
        const nextAttempt = attemptTracker.update(features, frame.timestamp)
        featuresRef.current = features
        resultRef.current = next
        attemptRef.current = nextAttempt
        const angleDelta = previousFeatures
          ? Math.max(
            Math.abs(features.leftArm.armAngleDeg - previousFeatures.leftArm.armAngleDeg),
            Math.abs(features.rightArm.armAngleDeg - previousFeatures.rightArm.armAngleDeg),
          )
          : 0
        if (Number.isFinite(angleDelta) && angleDelta <= 3) stableSince ||= frame.timestamp
        else stableSince = 0
        previousFeatures = features
        if (now - lastUiUpdate >= 100) {
          setResult(next)
          setAttempt(nextAttempt)
          setCalibration(evaluateCalibration(cameraReady, features, stableSince > 0 && frame.timestamp - stableSince >= 1000))
          lastUiUpdate = now
        }
      }
      animationFrame = requestAnimationFrame(update)
    }
    animationFrame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animationFrame)
  }, [cameraReady, frameRef, target])

  return { result, resultRef, featuresRef, attempt, attemptRef, calibration }
}
