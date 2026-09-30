import type { ArmSide } from '../recognition/errorTypes'

export const strings = {
  app: {
    eyebrow: 'SEMAPHORE',
    title: 'Your body is the keyboard.',
    intro: 'Use your camera to turn body movement into input. Video stays on this device.',
    cameraNote: 'Camera only. Nothing to install.',
    alphabetNotice: 'Directional Demo Alphabet · 6 camera-ready pairs · not a full historical table',
    startCamera: 'Start camera',
    startMission: 'Start mission',
    quickPractice: 'Quick practice',
    back: 'Back',
  },
  audio: {
    mute: 'Mute sound',
    unmute: 'Unmute sound',
  },
  mission: {
    selectTitle: 'Choose a signal mission',
    target: 'Target',
    message: 'Message',
    emptyMessage: 'Waiting for first signal',
    sendPrompt: 'Word complete. Hold both hands up and still to SEND.',
    activePrompt: 'Match both target directions and hold steady.',
    deletePrompt: 'Wave both raised hands to delete the last symbol.',
    status: 'Recognition status',
    resultTitle: 'MESSAGE SENT',
    attempts: 'Actions',
    errors: 'Detected errors',
    corrections: 'Corrections',
    time: 'Time',
    score: 'Score',
    accuracy: 'Accuracy',
    bestStreak: 'Best streak',
    newBest: 'NEW BEST',
    newMission: 'New mission',
    chooseAgain: 'Choose another mission',
  },
  practice: {
    title: 'QUICK PRACTICE',
    intro: 'Train one direction at a time on the same live recognition engine.',
    target: (angle: number) => `Match ${angle}° with your left arm`,
    next: 'Next direction',
    complete: 'Practice set complete',
    back: 'Back to start',
  },
  camera: {
    title: 'Camera preview',
    privacy: 'The camera feed is processed locally and is not recorded or uploaded.',
    retry: 'Retry camera',
    states: {
      idle: 'Camera access is ready to start.',
      requesting: 'Waiting for camera permission…',
      ready: 'Camera is ready.',
      denied:
      'Camera access is blocked. Allow camera access in the browser site settings, then retry.',
      busy:
      'The camera is in use or unavailable. Close other camera apps or tabs, then retry.',
      unsupported:
      'This browser cannot access the camera here. Use a current browser on HTTPS or localhost, then retry.',
      error: 'The camera could not start. Check the device connection and browser settings, then retry.',
    },
  },
  pose: {
    retry: 'Retry pose model',
    states: {
      loading: 'Loading local pose model…',
      ready: 'Pose tracking is active.',
      error: 'The local pose model could not load. Check the model assets and retry.',
    },
    fps: (fps: number, delegate: string) => `Tracking ${fps.toFixed(0)} FPS · ${delegate} delegate`,
  },
  attempt: {
    correctThis: 'CORRECT THIS',
    locked: 'LOCKED',
    lockedDetail: 'Target held steady. Signal accepted.',
    ready: 'Show the ghost direction and hold steady.',
    holdProgress: 'Target hold progress',
    actions: {
      SEARCHING: 'SEARCHING',
      CORRECT_THIS: 'CORRECT THIS',
      HOLD: 'HOLD STEADY',
      LOCKED: 'LOCKED',
    },
  },
  sandbox: {
    label: 'Error Mode camera sandbox',
    target: 'Diagnostic target',
    live: 'Live analyzer · real landmarks',
  },
} as const

function sideNominative(side: ArmSide): string {
  return side === 'left' ? 'Левая' : 'Правая'
}

function sideAccusative(side: ArmSide): string {
  return side === 'left' ? 'левую' : 'правую'
}

function sideInstrumental(side: ArmSide): string {
  return side === 'left' ? 'левой' : 'правой'
}

function rotationLong(deltaDeg: number): string {
  return deltaDeg > 0 ? 'по часовой стрелке' : 'против часовой стрелки'
}

function rotationShort(deltaDeg: number): string {
  return deltaDeg > 0 ? 'по часовой' : 'против часовой'
}

function approxAmount(deltaDeg: number): string {
  return `примерно на ${Math.max(5, Math.round(Math.abs(deltaDeg) / 5) * 5)}°`
}

/** Corrective hint texts (MASTER §8); numbers always come from measurements. */
export const hintMessages = {
  visibility: (side: ArmSide, measured: number, min: number) => ({
      message: `${sideNominative(side)} рука плохо видна — часть точек вне кадра (видимость ${measured.toFixed(2)} < ${min.toFixed(2)}).`,
      correctiveAction: 'Отойди на шаг назад, чтобы плечо, локоть и кисть были полностью в кадре, и повтори позу.',
  }),
  orientation: (measured: number, min: number) => ({
      message: `Корпус повёрнут к камере боком (отношение плечи/торс ${measured.toFixed(2)} < ${min.toFixed(2)}).`,
      correctiveAction: 'Повернись грудью к камере и повтори позу.',
  }),
  torsoTilt: (measuredDeg: number, maxDeg: number) => ({
      message: `Корпус наклонён (${Math.round(Math.abs(measuredDeg))}° > ${maxDeg}°).`,
      correctiveAction: 'Выпрями корпус и повтори позу.',
  }),
  handSide: (expectedSide: ArmSide) => ({
      message: `Поза показана не той рукой — эта буква задаётся ${sideInstrumental(expectedSide)} рукой.`,
      correctiveAction: `Покажи позу ${sideInstrumental(expectedSide)} рукой.`,
  }),
  elbow: (side: ArmSide, measuredDeg: number, minDeg: number) => ({
      message: `${sideNominative(side)} рука согнута в локте (${Math.round(measuredDeg)}° < ${minDeg}°).`,
      correctiveAction: `Выпрями ${sideAccusative(side)} руку и удерживай позу.`,
  }),
  armAngle: (side: ArmSide, measuredDeg: number, targetDeg: number, deltaDeg: number) => ({
      message: `Угол ${sideInstrumental(side)} руки ${Math.round(measuredDeg)}° вместо ${Math.round(targetDeg)}°.`,
      correctiveAction: `Поверни ${sideAccusative(side)} руку ${rotationLong(deltaDeg)} ${approxAmount(deltaDeg)} и удерживай.`,
  }),
  sectorAmbiguity: (side: ArmSide, distanceDeg: number, boundaryDeg: number, targetDeg: number, deltaDeg: number) => ({
      message: `${sideNominative(side)} рука на границе двух направлений (до границы сектора ${Math.round(distanceDeg)}° ≤ ${boundaryDeg}°).`,
      correctiveAction: `Сдвинь ${sideAccusative(side)} руку ${rotationShort(deltaDeg)} ${approxAmount(deltaDeg)} — держи ближе к ${Math.round(targetDeg)}°.`,
  }),
  unstable: (speedDegPerSec: number, maxDegPerSec: number) => ({
      message: `Рука движется во время удержания (${Math.round(speedDegPerSec)}°/с > ${Math.round(maxDegPerSec)}°/с).`,
      correctiveAction: 'Замри примерно на полсекунды, удерживая позу.',
  }),
  rearm: (symbol: string) => ({
      message: `Буква «${symbol}» уже показана без возврата в нейтраль.`,
      correctiveAction: 'Опусти руки в нейтральную позицию, чтобы повторить букву.',
  }),
} as const
