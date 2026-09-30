import { useEffect, useRef, useState } from 'react'
import { DirectionalSectorTracker, type SectorRecognitionResult } from '../recognition/sectorQuantizer'
import { extractPoseFeatures } from '../vision/features'
import { toRecognitionSpace, normalizePose } from '../vision/normalization'
import type { PoseFrame } from '../vision/landmarkTypes'
import type { PoseFeatures } from '../vision/features'
import { LiveAttemptTracker, type LiveAttemptState } from '../recognition/liveAttempt'
import type { PoseTarget } from '../recognition/errorTypes'
import { evaluateCalibration, initialCalibration, type CalibrationSnapshot } from '../recognition/calibration'
import { signedAngleDiff } from '../utils/math'
import { VISION_CONFIG } from '../recognition/thresholds'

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

export function useSectorRecognition(frameRef: React.MutableRefObject<PoseFrame | null>, target: PoseTarget, cameraReady = false, brightness: number | null = null) {
  const resultRef = useRef<SectorRecognitionResult | null>(null)
  const [result, setResult] = useState<SectorRecognitionResult | null>(null)
  const featuresRef = useRef<PoseFeatures | null>(null)
  const attemptRef = useRef<LiveAttemptState | null>(null)
  const [attempt, setAttempt] = useState<LiveAttemptState | null>(null)
  const [calibration, setCalibration] = useState<CalibrationSnapshot>(initialCalibration)
  const cameraReadyRef = useRef(cameraReady)
  const brightnessRef = useRef(brightness)

  cameraReadyRef.current = cameraReady
  brightnessRef.current = brightness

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
        const validForStability = features.frameValid && Number.isFinite(features.leftArm.armAngleDeg) && Number.isFinite(features.rightArm.armAngleDeg)
        const angleDelta = previousFeatures && validForStability
          ? Math.max(
             Math.abs(signedAngleDiff(previousFeatures.leftArm.armAngleDeg, features.leftArm.armAngleDeg)),
             Math.abs(signedAngleDiff(previousFeatures.rightArm.armAngleDeg, features.rightArm.armAngleDeg)),
           )
          : 0
        if (validForStability && previousFeatures && Number.isFinite(angleDelta) && angleDelta <= VISION_CONFIG.calibrationStableAngleDeltaDeg) stableSince ||= frame.timestamp
        else stableSince = 0
        previousFeatures = features
        if (now - lastUiUpdate >= 100) {
          setResult(next)
          setAttempt(nextAttempt)
           setCalibration(evaluateCalibration(cameraReadyRef.current, features, stableSince > 0 && frame.timestamp - stableSince >= VISION_CONFIG.calibrationHoldMs, brightnessRef.current))
          lastUiUpdate = now
        }
      }
      animationFrame = requestAnimationFrame(update)
    }
    animationFrame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animationFrame)
  }, [frameRef, target])

  return { result, resultRef, featuresRef, attempt, attemptRef, calibration }
}
