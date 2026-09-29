import { useEffect, useRef } from 'react'
import { useCamera, type CameraStatus } from '../hooks/useCamera'
import { usePoseTracking } from '../hooks/usePoseTracking'
import { strings } from '../i18n/strings'
import { SkeletonOverlay } from './SkeletonOverlay'
import { DebugOverlay } from './DebugOverlay'
import { useSectorRecognition } from '../hooks/useSectorRecognition'

const retryableStatuses: CameraStatus[] = ['denied', 'busy', 'unsupported', 'error']

export function CameraStage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { status, stream, retry } = useCamera()
  const pose = usePoseTracking(videoRef, stream)
  const sectors = useSectorRecognition(pose.frameRef)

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
        <DebugOverlay frameRef={pose.frameRef} fps={pose.fps} status={pose.status} delegate={pose.delegate} sectorResult={sectors.result} sectorResultRef={sectors.resultRef} />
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
