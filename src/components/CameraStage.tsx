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

const retryableStatuses: CameraStatus[] = ['denied', 'busy', 'unsupported', 'error']
const targets = {
  A: { symbol: 'A', side: 'left', angleDeg: 0, expectsTorsoAligned: true },
  B: { symbol: 'B', side: 'left', angleDeg: 45, expectsTorsoAligned: true },
  C: { symbol: 'C', side: 'right', angleDeg: 90, expectsTorsoAligned: true },
} satisfies Record<string, PoseTarget>

export function CameraStage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { status, stream, retry } = useCamera()
  const pose = usePoseTracking(videoRef, stream)
  const sandbox = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1' && new URLSearchParams(window.location.search).get('sandbox') === '1'
  const [selectedTarget, setSelectedTarget] = useState<keyof typeof targets>('A')
  const target = useMemo(() => targets[selectedTarget], [selectedTarget])
  const sectors = useSectorRecognition(pose.frameRef, target)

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
        <TargetPoseOverlay frameRef={pose.frameRef} videoRef={videoRef} attempt={sectors.attempt} />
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

      {sandbox && (
        <div className="error-sandbox" aria-label={strings.sandbox.label}>
          <label htmlFor="sandbox-target">{strings.sandbox.target}</label>
          <select id="sandbox-target" value={selectedTarget} onChange={(event) => setSelectedTarget(event.target.value as keyof typeof targets)}>
            {Object.keys(targets).map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
          </select>
          <span>{strings.sandbox.live}</span>
        </div>
      )}

      <ErrorHint
        hint={sectors.attempt?.hint ?? null}
        action={sectors.attempt?.action ?? 'SEARCHING'}
        holdProgress={sectors.attempt?.holdProgress ?? 0}
        locked={sectors.attempt?.locked ?? false}
      />

      {status === 'ready' && (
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
