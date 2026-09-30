import { VISION_CONFIG } from './thresholds'
import type { PoseFeatures } from '../vision/features'

export type CalibrationCheckId = 'camera' | 'body' | 'hands' | 'raised' | 'distance' | 'facing' | 'stable'

export interface CalibrationCheck {
  id: CalibrationCheckId
  label: string
  passed: boolean
}

export interface CalibrationSnapshot {
  checks: CalibrationCheck[]
  ready: boolean
  instruction: string
}

export const initialCalibration: CalibrationSnapshot = {
  checks: [
    { id: 'camera', label: 'Camera', passed: false },
    { id: 'body', label: 'Body visible', passed: false },
    { id: 'hands', label: 'Both hands visible', passed: false },
    { id: 'raised', label: 'Hands-up visible', passed: false },
    { id: 'distance', label: 'Distance OK', passed: false },
    { id: 'facing', label: 'Facing camera', passed: false },
    { id: 'stable', label: 'Stable', passed: false },
  ],
  ready: false,
  instruction: 'Allow camera access, then keep head, shoulders and both hands visible.',
}

export function evaluateCalibration(
  cameraReady: boolean,
  features: PoseFeatures | null,
  stable: boolean,
): CalibrationSnapshot {
  const body = Boolean(features?.frameValid && (features.orientationVisibility ?? 0) >= VISION_CONFIG.minVisibility)
  const hands = Boolean(
    features &&
    features.leftArm.visibility >= VISION_CONFIG.minVisibility &&
    features.rightArm.visibility >= VISION_CONFIG.minVisibility,
  )
  const raised = Boolean(features?.leftWristAboveShoulder && features.rightWristAboveShoulder)
  const distance = Boolean(
    features &&
    features.shoulderWidthFrac >= VISION_CONFIG.minShoulderWidthFrac &&
    features.shoulderWidthFrac <= VISION_CONFIG.maxShoulderWidthFrac,
  )
  const facing = Boolean(
    features &&
    (features.bodyOrientationScore ?? 0) >= VISION_CONFIG.minBodyOrientationScore &&
    Math.abs(features.torsoTiltDeg) <= VISION_CONFIG.maxTorsoTiltDeg,
  )
  const checks: CalibrationCheck[] = [
    { id: 'camera', label: 'Camera', passed: cameraReady },
    { id: 'body', label: 'Body visible', passed: body },
    { id: 'hands', label: 'Both hands visible', passed: hands },
    { id: 'raised', label: 'Hands-up visible', passed: raised },
    { id: 'distance', label: 'Distance OK', passed: distance },
    { id: 'facing', label: 'Facing camera', passed: facing },
    { id: 'stable', label: 'Stable', passed: stable },
  ]
  const failed = checks.find((check) => !check.passed)
  const instruction = failed?.id === 'distance'
    ? 'Step back or forward until your shoulders fit inside the frame.'
    : failed?.id === 'hands'
      ? 'Raise both arms and keep every wrist, elbow and shoulder in frame.'
      : failed?.id === 'raised'
        ? 'Lift both hands above shoulder height for the calibration pose.'
        : failed?.id === 'facing'
          ? 'Face the camera squarely and straighten your torso.'
          : failed?.id === 'stable'
            ? 'Hold the calibration pose still for one second.'
            : failed?.id === 'body'
              ? 'Step back so your head, shoulders and hips are visible.'
              : 'Allow camera access to continue.'
  return { checks, ready: !failed, instruction }
}
