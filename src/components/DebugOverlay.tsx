import { useEffect, useRef, useState } from 'react'
import type { PoseFrame } from '../vision/landmarkTypes'
import { POSE_LANDMARK } from '../vision/landmarkTypes'
import { VISION_CONFIG } from '../recognition/thresholds'
import type { SectorRecognitionResult } from '../recognition/sectorQuantizer'
import type { PoseFeatures } from '../vision/features'
import { circularJitterStats } from '../utils/timing'
import { strings } from '../i18n/strings'

interface DebugOverlayProps {
  frameRef: React.MutableRefObject<PoseFrame | null>
  fps: number
  status: string
  delegate: string | null
  sectorResult: SectorRecognitionResult | null
  sectorResultRef: React.MutableRefObject<SectorRecognitionResult | null>
  features: PoseFeatures | null
  errorCode?: string | null
}

const keyIndices = [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.rightShoulder, POSE_LANDMARK.leftElbow, POSE_LANDMARK.rightElbow, POSE_LANDMARK.leftWrist, POSE_LANDMARK.rightWrist, POSE_LANDMARK.leftHip, POSE_LANDMARK.rightHip]

export function DebugOverlay({ frameRef, fps, status, delegate, sectorResult, sectorResultRef, features, errorCode }: DebugOverlayProps) {
  const [visible, setVisible] = useState<number[]>([])
  const [recording, setRecording] = useState<'visibility' | 'jitter' | null>(null)
  const startedAt = useRef(0)
  const visibilitySamples = useRef<number[][]>([])
  const samples = useRef<{ raw: number[]; smoothed: number[] }[]>([])
  const enabled = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1'

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const update = () => {
      const landmarks = frameRef.current?.landmarks
      const values = keyIndices.map((index) => landmarks?.[index]?.visibility ?? 0)
      setVisible(values)
      if (recording === 'visibility') {
        visibilitySamples.current.push(values)
      }
      if (recording === 'jitter') {
        const current = sectorResultRef.current
        if (current) {
          samples.current.push({
            raw: [current.left.rawAngleDeg, current.right.rawAngleDeg],
            smoothed: [current.left.smoothedAngleDeg, current.right.smoothedAngleDeg],
          })
        }
      }
      if (recording && performance.now() - startedAt.current >= VISION_CONFIG.recorderDurationMs) {
        setRecording(null)
        if (recording === 'visibility') {
          const percentages = keyIndices.map((_, index) => Math.round((visibilitySamples.current.filter((sample) => sample[index] >= VISION_CONFIG.minVisibility).length / Math.max(1, visibilitySamples.current.length)) * 100))
          console.info('[visibility-recorder]', { frames: visibilitySamples.current.length, percentages })
        } else {
          const raw = [0, 1].map((index) => circularJitterStats(samples.current.map((sample) => sample.raw[index])))
          const smoothed = [0, 1].map((index) => circularJitterStats(samples.current.map((sample) => sample.smoothed[index])))
          console.info('[jitter-recorder]', { frames: samples.current.length, raw, smoothed })
        }
      }
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [enabled, frameRef, recording])

  if (!enabled) return null
  return <aside className="debug-overlay" aria-label={strings.debug.label}>
    <strong>{strings.debug.title}</strong>
    <span>{strings.debug.model}: {status}</span>
    <span>{strings.debug.delegate}: {delegate ?? '—'}</span>
    <span>fps: {fps.toFixed(0)}</span>
      <span>{strings.debug.visibility}: {visible.slice(0, 6).map((value) => value.toFixed(2)).join(' / ') || '—'}</span>
      <span>{strings.debug.hips}: {visible.slice(6).map((value) => value.toFixed(2)).join(' / ') || '—'}</span>
      <span>{strings.debug.orientation}: {formatMetric(features?.bodyOrientationScore)} · {strings.debug.ratio} {formatMetric(features?.shoulderToTorsoRatio)} · {strings.debug.torso} {formatMetric(features?.torsoTiltDeg)}°</span>
      <span>{strings.debug.leftArm}: {formatMetric(features?.leftArm.armAngleDeg)}° · {strings.debug.elbow} {formatMetric(features?.leftArm.elbowAngleDeg)}° · {strings.debug.visibilityShort} {formatMetric(features?.leftArm.visibility)}</span>
      <span>{strings.debug.rightArm}: {formatMetric(features?.rightArm.armAngleDeg)}° · {strings.debug.elbow} {formatMetric(features?.rightArm.elbowAngleDeg)}° · {strings.debug.visibilityShort} {formatMetric(features?.rightArm.visibility)}</span>
      <span>{strings.debug.left}: {formatSector(sectorResult?.left)} · {strings.debug.right}: {formatSector(sectorResult?.right)}</span>
      <span>{strings.debug.error}: {errorCode ?? strings.debug.none} · {strings.debug.elbowThreshold} {VISION_CONFIG.straightElbowDeg}°</span>
    <span>{strings.debug.hold}: {formatHold(sectorResult?.left.hold)} · {formatHold(sectorResult?.right.hold)}</span>
    <button type="button" onClick={() => { visibilitySamples.current = []; startedAt.current = performance.now(); setRecording('visibility') }} disabled={recording !== null}>
      {recording === 'visibility' ? strings.debug.recordingVisibility : strings.debug.recordVisibility}
    </button>
    <button type="button" onClick={() => { samples.current = []; startedAt.current = performance.now(); setRecording('jitter') }} disabled={recording !== null}>
      {recording === 'jitter' ? strings.debug.recordingJitter : strings.debug.recordJitter}
    </button>
  </aside>
}

function formatMetric(value: number | undefined): string {
  return value !== undefined && Number.isFinite(value) ? value.toFixed(2) : '—'
}

function formatSector(arm: SectorRecognitionResult['left'] | undefined): string {
  if (!arm || !Number.isFinite(arm.smoothedAngleDeg)) return '—'
  return `${arm.smoothedAngleDeg.toFixed(0)}° / S${arm.sector}${arm.ambiguous ? '?' : ''}`
}

function formatHold(hold: SectorRecognitionResult['left']['hold'] | undefined): string {
  if (!hold || hold.candidate === null) return '—'
   return `S${hold.candidate} ${(hold.progress * 100).toFixed(0)}%${hold.completed ? strings.debug.lock : ''}`
}
