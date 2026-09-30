import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import type { PoseFrame } from '../vision/landmarkTypes'
import { extractPoseFeatures, type PoseFeatures } from '../vision/features'
import { normalizePose, toRecognitionSpace } from '../vision/normalization'
import { DirectionalSectorTracker, type SectorRecognitionResult } from '../recognition/sectorQuantizer'
import { ServiceGestureDetector, type ServiceGestureResult } from '../recognition/serviceGestures'
import { findLetterMapping, findLetterMappingBySymbol, LETTER_MAPPING_CONFIG, type LetterMapping } from '../recognition/letterMapper'
import { analyzeAttempt } from '../recognition/errorAnalyzer'
import { errorPriority, type AngleSample, type ErrorObject, type PoseTarget } from '../recognition/errorTypes'
import { HintController, type HintState } from '../recognition/hintController'
import { createRecognitionState, reduceRecognitionState, type RecognitionState } from '../recognition/stateMachine'
import { VISION_CONFIG } from '../recognition/thresholds'
import { applySessionEffects, createMissionSession, recordSessionError, type MissionSession } from '../game/sessionEngine'
import type { MissionData } from '../game/missionData'

const invalidFeatures: PoseFeatures = {
  leftArm: { armAngleDeg: Number.NaN, elbowAngleDeg: Number.NaN, wristDistNorm: Number.NaN, visibility: 0 },
  rightArm: { armAngleDeg: Number.NaN, elbowAngleDeg: Number.NaN, wristDistNorm: Number.NaN, visibility: 0 },
  shoulderLineAngleDeg: Number.NaN,
  torsoTiltDeg: Number.NaN,
  shoulderToTorsoRatio: Number.NaN,
  shoulderWidthFrac: 0,
  frameValid: false,
}

export interface MissionUiState {
  session: MissionSession
  recognition: RecognitionState
  hint: HintState
  error: ErrorObject | null
  sectors: SectorRecognitionResult | null
  service: ServiceGestureResult | null
  targets: readonly PoseTarget[]
  holdProgress: number
}

export function useMission(frameRef: MutableRefObject<PoseFrame | null>, mission: MissionData, trackingReady: boolean) {
  const startedAt = performance.now()
  const sessionRef = useRef(createMissionSession(mission, startedAt))
  const recognitionRef = useRef(createRecognitionState())
  const sectorResultRef = useRef<SectorRecognitionResult | null>(null)
  const featuresRef = useRef<PoseFeatures | null>(null)
  const [ui, setUi] = useState<MissionUiState>(() => snapshot(sessionRef.current, recognitionRef.current, null, null, null, []))

  useEffect(() => {
    const sectors = new DirectionalSectorTracker()
    const services = new ServiceGestureDetector()
    const hints = new HintController()
    const histories: Record<'left' | 'right', AngleSample[]> = { left: [], right: [] }
    let animationFrame = 0
    let lastFrameTimestamp = -1
    let lastUiUpdate = 0
    let lastSignature = ''

    const publish = (now: number, error: ErrorObject | null, service: ServiceGestureResult | null, targets: readonly PoseTarget[]) => {
      const next = snapshot(sessionRef.current, recognitionRef.current, hints.update(error, now), error, service, targets, sectorResultRef.current)
      const signature = `${next.session.status}|${next.session.message}|${next.recognition.phase}|${next.hint.error?.code ?? ''}|${next.service?.sendProgress.toFixed(1) ?? ''}`
      if (signature !== lastSignature || now - lastUiUpdate >= 100) {
        setUi(next)
        lastSignature = signature
        lastUiUpdate = now
      }
    }

    const update = (now: number) => {
      const frame = frameRef.current
      if (frame && frame.timestamp !== lastFrameTimestamp && sessionRef.current.status === 'ACTIVE') {
        lastFrameTimestamp = frame.timestamp
        const features = frame.landmarks
          ? extractPoseFeatures(normalizePose(frame.landmarks.map(toRecognitionSpace)))
          : invalidFeatures
        featuresRef.current = features
        const sectorResult = sectors.update(features, frame.timestamp)
        sectorResultRef.current = sectorResult
        const service = services.update(features, frame.timestamp)
        const mapping = currentMapping(sessionRef.current)
        const targets = mapping ? mappingTargets(mapping) : []
        updateHistories(histories, sectorResult, frame.timestamp)
        const error = mapping ? analyzeTargets(features, targets, histories, recognitionRef.current) : null
        sessionRef.current = recordSessionError(sessionRef.current, error?.code ?? null)

        const candidate = findLetterMapping(sectorResult.left.sector, sectorResult.right.sector)
        const confident = frameConfidence(features)
        const machine = reduceRecognitionState(recognitionRef.current, {
          type: 'FRAME',
          calibrated: trackingReady,
          confidence: confident ? 'HIGH' : 'LOW',
          candidateSymbol: candidate?.symbol ?? null,
          candidateValid: candidate?.symbol === mapping?.symbol && error === null,
          error,
          rest: service.rest,
          serviceAction: service.action,
          messageLength: sessionRef.current.message.length,
        }, frame.timestamp)
        recognitionRef.current = machine.state
        sessionRef.current = applySessionEffects(sessionRef.current, machine.effects, frame.timestamp)
        if (sessionRef.current.status === 'COMPLETE') {
          recognitionRef.current = reduceRecognitionState(recognitionRef.current, {
            type: 'FRAME', calibrated: true, confidence: 'HIGH', candidateSymbol: null,
            candidateValid: false, error: null, rest: false, serviceAction: null,
            messageLength: sessionRef.current.message.length, sessionComplete: true,
          }, frame.timestamp).state
        }
        publish(now, error, service, targets)
      }
      animationFrame = requestAnimationFrame(update)
    }

    animationFrame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animationFrame)
  }, [frameRef, mission, trackingReady])

  return { ...ui, sessionRef, recognitionRef, sectorResultRef, featuresRef }
}

function snapshot(
  session: MissionSession,
  recognition: RecognitionState,
  hint: HintState | null,
  error: ErrorObject | null,
  service: ServiceGestureResult | null,
  targets: readonly PoseTarget[],
  sectors: SectorRecognitionResult | null = null,
): MissionUiState {
  const elapsed = recognition.candidateSinceMs === null ? 0 : Math.max(0, sectors?.timestamp ?? 0) - recognition.candidateSinceMs
  return {
    session,
    recognition,
    hint: hint ?? { error: null, visible: false, shownAtMs: null },
    error,
    sectors,
    service,
    targets,
    holdProgress: recognition.phase === 'VALIDATING' || recognition.phase === 'SUCCESS'
      ? Math.min(1, elapsed / VISION_CONFIG.holdMs)
      : 0,
  }
}

function currentMapping(session: MissionSession): LetterMapping | undefined {
  const symbol = session.mission.symbols[session.targetIndex]
  return symbol ? findLetterMappingBySymbol(symbol) : undefined
}

function mappingTargets(mapping: LetterMapping): readonly PoseTarget[] {
  return [
    { symbol: mapping.symbol, side: 'left', angleDeg: mapping.leftSector * 45, expectsTorsoAligned: true },
    { symbol: mapping.symbol, side: 'right', angleDeg: mapping.rightSector * 45, expectsTorsoAligned: true },
  ]
}

function analyzeTargets(
  features: PoseFeatures,
  targets: readonly PoseTarget[],
  histories: Record<'left' | 'right', AngleSample[]>,
  recognition: RecognitionState,
): ErrorObject | null {
  const errors = targets.map((target) => analyzeAttempt(features, target, {
    orderedPairs: LETTER_MAPPING_CONFIG.orderedPairs,
    otherTargetAngleDeg: targets.find((other) => other.side !== target.side)?.angleDeg,
    lastSymbol: recognition.lastSymbol,
    restVisitedSinceLastSymbol: recognition.rearmed,
    recentAngles: histories[target.side],
  })).filter((error): error is ErrorObject => error !== null)
  return errors.sort((left, right) => errorPriority(left.code) - errorPriority(right.code))[0] ?? null
}

function updateHistories(histories: Record<'left' | 'right', AngleSample[]>, sectors: SectorRecognitionResult, timestampMs: number): void {
  for (const side of ['left', 'right'] as const) {
    const angleDeg = sectors[side].smoothedAngleDeg
    if (!Number.isFinite(angleDeg)) histories[side] = []
    else {
      histories[side].push({ angleDeg, timestampMs })
      while (histories[side].length > 12) histories[side].shift()
    }
  }
}

function frameConfidence(features: PoseFeatures): boolean {
  return features.frameValid
    && features.leftArm.visibility >= VISION_CONFIG.minVisibility
    && features.rightArm.visibility >= VISION_CONFIG.minVisibility
    && features.shoulderWidthFrac >= VISION_CONFIG.minShoulderWidthFrac
    && features.shoulderWidthFrac <= VISION_CONFIG.maxShoulderWidthFrac
}
