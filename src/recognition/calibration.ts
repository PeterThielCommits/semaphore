import { VISION_CONFIG } from './thresholds'
import type { PoseFeatures } from '../vision/features'

export type CalibrationCheckId = 'camera' | 'body' | 'hands' | 'raised' | 'distance' | 'facing' | 'lighting' | 'stable'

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
    { id: 'camera', label: 'Камера', passed: false },
    { id: 'body', label: 'Тело в кадре', passed: false },
    { id: 'hands', label: 'Обе руки видны', passed: false },
    { id: 'raised', label: 'Руки подняты', passed: false },
    { id: 'distance', label: 'Расстояние подходит', passed: false },
    { id: 'facing', label: 'Лицом к камере', passed: false },
    { id: 'lighting', label: 'Свет подходит', passed: false },
    { id: 'stable', label: 'Поза стабильна', passed: false },
  ],
  ready: false,
  instruction: 'Разрешите доступ к камере и держите в кадре голову, плечи и обе руки.',
}

export function evaluateCalibration(
  cameraReady: boolean,
  features: PoseFeatures | null,
  stable: boolean,
  brightness: number | null = null,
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
  const lighting = brightness === null || brightness >= VISION_CONFIG.minBrightness
  const checks: CalibrationCheck[] = [
    { id: 'camera', label: 'Камера', passed: cameraReady },
    { id: 'body', label: 'Тело в кадре', passed: body },
    { id: 'hands', label: 'Обе руки видны', passed: hands },
    { id: 'raised', label: 'Руки подняты', passed: raised },
    { id: 'distance', label: 'Расстояние подходит', passed: distance },
    { id: 'facing', label: 'Лицом к камере', passed: facing },
    { id: 'lighting', label: 'Свет подходит', passed: lighting },
    { id: 'stable', label: 'Поза стабильна', passed: stable },
  ]
  const failed = checks.find((check) => !check.passed)
  const instruction = failed?.id === 'lighting'
    ? 'Свет слишком слабый. Включите лампу или встаньте лицом к окну, чтобы лицо, локти и кисти были видны.'
    : failed?.id === 'distance'
    ? 'Отойдите или подойдите ближе, чтобы плечи помещались в кадре.'
    : failed?.id === 'hands'
      ? 'Поднимите обе руки и держите в кадре кисти, локти и плечи.'
      : failed?.id === 'raised'
        ? 'Поднимите обе кисти выше плеч для калибровочной позы.'
        : failed?.id === 'facing'
          ? 'Встаньте прямо лицом к камере и выпрямите корпус.'
          : failed?.id === 'stable'
            ? 'Удерживайте калибровочную позу неподвижно одну секунду.'
            : failed?.id === 'body'
              ? 'Отойдите назад, чтобы были видны голова, плечи и бёдра.'
              : 'Разрешите доступ к камере, чтобы продолжить.'
  return { checks, ready: !failed, instruction }
}
