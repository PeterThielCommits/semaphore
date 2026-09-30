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
import { sessionElapsedMs } from '../game/sessionEngine'
import { CalibrationPanel } from './CalibrationPanel'

const retryableStatuses: CameraStatus[] = ['denied', 'busy', 'unsupported', 'error']
const targets = {
  A: { symbol: 'A', side: 'left', angleDeg: 0, expectsTorsoAligned: true },
  B: { symbol: 'B', side: 'left', angleDeg: 45, expectsTorsoAligned: true },
  C: { symbol: 'C', side: 'right', angleDeg: 90, expectsTorsoAligned: true },
} satisfies Record<string, PoseTarget>

interface CameraStageProps { mission: MissionData; calibrationOnly?: boolean; onCalibrationReady?: () => void }

export function CameraStage({ mission, calibrationOnly = false, onCalibrationReady }: CameraStageProps) {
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

  const canRetry = retryableStatuses.includes(status)

  return (
    <section className="camera-stage" aria-labelledby="camera-title">
      <div className="camera-copy">
        <h2 id="camera-title">{strings.camera.title}</h2>
        <p>{strings.camera.privacy}</p>
      </div>

      <div className="camera-frame">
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

      {!calibrationOnly && !complete && <div className="mission-hud">
        <div><span>{strings.mission.target}</span><strong>{mission.symbols[missionState.session.targetIndex] ?? 'SEND'}</strong></div>
        <div><span>{strings.mission.message}</span><strong>{missionState.session.message || '—'}</strong></div>
        <div><span>{strings.mission.status}</span><strong>{missionState.recognition.phase}</strong></div>
      </div>}

      {!calibrationOnly && !complete && <p className="mission-prompt">
        {missionState.session.message === mission.phrase ? strings.mission.sendPrompt : strings.mission.activePrompt}
        {' '}{strings.mission.deletePrompt}
      </p>}

      {!calibrationOnly && !complete && <ErrorHint
        hint={missionState.hint}
        action={missionState.error ? 'CORRECT_THIS' : missionState.holdProgress > 0 ? 'HOLD' : 'SEARCHING'}
        holdProgress={missionState.holdProgress}
        locked={missionState.recognition.phase === 'SUCCESS'}
      />}

      {!calibrationOnly && complete && <section className="mission-result" role="status" aria-live="polite">
        <p className="eyebrow">{mission.title}</p>
        <h2>{strings.mission.resultTitle}</h2>
        <strong className="result-message">{missionState.session.message}</strong>
        <dl>
          <div><dt>{strings.mission.attempts}</dt><dd>{missionState.session.attempts}</dd></div>
          <div><dt>{strings.mission.errors}</dt><dd>{missionState.session.errors}</dd></div>
          <div><dt>{strings.mission.corrections}</dt><dd>{missionState.session.corrections}</dd></div>
          <div><dt>{strings.mission.time}</dt><dd>{(sessionElapsedMs(missionState.session, performance.now()) / 1000).toFixed(1)}s</dd></div>
        </dl>
      </section>}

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
