import { useEffect, useMemo, useRef, useState } from 'react'
import { useCamera, type CameraStatus } from '../hooks/useCamera'
import { usePoseTracking } from '../hooks/usePoseTracking'
import { strings } from '../i18n/strings'
import { SkeletonOverlay } from './SkeletonOverlay'
import { DebugOverlay } from './DebugOverlay'
import { useSectorRecognition } from '../hooks/useSectorRecognition'
import { TargetPoseOverlay } from './TargetPoseOverlay'
import { ErrorHint } from './ErrorHint'
import type { PoseTarget } from '../recognition/errorTypes'
import type { MissionData } from '../game/missionData'
import { useMission } from '../hooks/useMission'
import { CalibrationPanel } from './CalibrationPanel'
import { MissionHUD, TargetHUD } from './MissionHUD'
import { StatusPill } from './StatusPill'
import { ResultPanel } from './ResultPanel'
import { soundEngine } from '../audio/soundEngine'

const retryableStatuses: CameraStatus[] = ['denied', 'busy', 'unsupported', 'error']
const targets = {
  A: { symbol: 'A', side: 'left', angleDeg: 0, expectsTorsoAligned: true },
  B: { symbol: 'B', side: 'left', angleDeg: 45, expectsTorsoAligned: true },
  C: { symbol: 'C', side: 'right', angleDeg: 90, expectsTorsoAligned: true },
} satisfies Record<string, PoseTarget>

interface CameraStageProps { mission: MissionData; calibrationOnly?: boolean; onCalibrationReady?: () => void; onNewMission?: () => void }

export function CameraStage({ mission, calibrationOnly = false, onCalibrationReady, onNewMission }: CameraStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { status, stream, retry } = useCamera()
  const pose = usePoseTracking(videoRef, stream)
  const sandbox = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1' && new URLSearchParams(window.location.search).get('sandbox') === '1'
  const [selectedTarget, setSelectedTarget] = useState<keyof typeof targets>('A')
  const target = useMemo(() => targets[selectedTarget], [selectedTarget])
  const sectors = useSectorRecognition(pose.frameRef, target, status === 'ready' && pose.status === 'ready')
  const missionState = useMission(pose.frameRef, mission, !calibrationOnly && status === 'ready' && pose.status === 'ready')
  const complete = missionState.session.status === 'COMPLETE'
  const missionTargets = missionState.targets.map((missionTarget) => ({
    target: missionTarget,
    error: missionState.error,
    hint: missionState.hint,
    holdProgress: missionState.holdProgress,
    locked: missionState.recognition.phase === 'SUCCESS',
    action: missionState.error ? 'CORRECT_THIS' as const : missionState.holdProgress > 0 ? 'HOLD' as const : 'SEARCHING' as const,
    lastTimestamp: missionState.sectors?.timestamp ?? 0,
  }))

  useEffect(() => {
    const video = videoRef.current
    if (!video) {
      return
    }

    video.srcObject = stream

    return () => {
      video.srcObject = null
    }
  }, [stream])

  useEffect(() => {
    if (calibrationOnly && sectors.calibration.ready) onCalibrationReady?.()
  }, [calibrationOnly, onCalibrationReady, sectors.calibration.ready])

  const previousStatusRef = useRef(status)
  const previousPhaseRef = useRef(missionState.recognition.phase)
  const previousErrorRef = useRef<string | null>(null)
  useEffect(() => {
    if (status === 'ready' && previousStatusRef.current !== 'ready') soundEngine.play('camera-ready')
    previousStatusRef.current = status
  }, [status])

  useEffect(() => {
    const previousPhase = previousPhaseRef.current
    const phase = missionState.recognition.phase
    if (phase === 'CANDIDATE' && previousPhase !== 'CANDIDATE') soundEngine.play('candidate')
    if (phase === 'SUCCESS' && previousPhase !== 'SUCCESS') soundEngine.play('success')
    if (complete && previousPhase !== 'COMPLETE') soundEngine.play('send')
    previousPhaseRef.current = complete ? 'COMPLETE' : phase
  }, [complete, missionState.recognition.phase])

  useEffect(() => {
    const code = missionState.hint.visible ? missionState.hint.error?.code ?? null : null
    if (code && code !== previousErrorRef.current) soundEngine.play('error')
    previousErrorRef.current = code
  }, [missionState.hint.error?.code, missionState.hint.visible])

  const canRetry = retryableStatuses.includes(status)

  return (
    <section className="camera-stage" aria-labelledby="camera-title">
      {!calibrationOnly && <MissionHUD session={missionState.session} recognition={missionState.recognition} />}

      <div className="camera-center">
        <div className="camera-copy">
          <h2 id="camera-title">{strings.camera.title}</h2>
          <p>{strings.camera.privacy}</p>
        </div>
        <div className={`camera-frame camera-frame--${missionState.recognition.phase.toLowerCase()}${missionState.hint.visible ? ' camera-frame--error' : ''}`}>
        <video
          ref={videoRef}
          className="camera-preview"
          playsInline
          muted
          autoPlay
          aria-label={strings.camera.title}
        />
        <SkeletonOverlay frameRef={pose.frameRef} videoRef={videoRef} />
        <TargetPoseOverlay frameRef={pose.frameRef} videoRef={videoRef} attempt={sandbox ? sectors.attempt : null} targets={sandbox ? undefined : missionTargets} />
        <DebugOverlay frameRef={pose.frameRef} fps={pose.fps} status={pose.status} delegate={pose.delegate} sectorResult={sectors.result} sectorResultRef={sectors.resultRef} features={sectors.featuresRef.current} />
        {status !== 'ready' && (
          <div className="camera-state" role="status" aria-live="polite">
            <p>{strings.camera.states[status]}</p>
            {canRetry && (
              <button type="button" onClick={() => void retry()}>
                {strings.camera.retry}
              </button>
            )}
          </div>
        )}
        </div>
      </div>

      {calibrationOnly && <CalibrationPanel snapshot={sectors.calibration} onContinue={sectors.calibration.ready ? onCalibrationReady : undefined} />}

      {!calibrationOnly && sandbox && (
        <div className="error-sandbox" aria-label={strings.sandbox.label}>
          <label htmlFor="sandbox-target">{strings.sandbox.target}</label>
          <select id="sandbox-target" value={selectedTarget} onChange={(event) => setSelectedTarget(event.target.value as keyof typeof targets)}>
            {Object.keys(targets).map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
          </select>
          <span>{strings.sandbox.live}</span>
        </div>
      )}

      {!calibrationOnly && !complete && <div className="mission-lower-hud">
        <TargetHUD
          session={missionState.session}
          holdProgress={missionState.holdProgress}
          prompt={missionState.session.message === mission.phrase ? strings.mission.sendPrompt : strings.mission.activePrompt}
        />
        <div className="mission-feedback">
          <ErrorHint
            hint={missionState.hint}
            action={missionState.error ? 'CORRECT_THIS' : missionState.holdProgress > 0 ? 'HOLD' : 'SEARCHING'}
            holdProgress={missionState.holdProgress}
            locked={missionState.recognition.phase === 'SUCCESS'}
          />
        </div>
      </div>}

      {!calibrationOnly && <StatusPill
        action={missionState.error ? 'CORRECT_THIS' : missionState.recognition.phase === 'SUCCESS' ? 'LOCKED' : missionState.holdProgress > 0 ? 'HOLD' : 'SEARCHING'}
        complete={complete}
      />}

      {!calibrationOnly && complete && <ResultPanel session={missionState.session} onNewMission={onNewMission ?? (() => undefined)} />}

      {!calibrationOnly && status === 'ready' && (
        <div className="camera-status" role="status" aria-live="polite">
          <p>{strings.camera.states.ready}</p>
          <p>{strings.pose.states[pose.status]}</p>
          {pose.status === 'ready' && <p>{strings.pose.fps(pose.fps, pose.delegate ?? 'CPU')}</p>}
          {pose.status === 'error' && <button type="button" onClick={pose.retry}>{strings.pose.retry}</button>}
        </div>
      )}
    </section>
  )
}
