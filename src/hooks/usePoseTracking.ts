import { useEffect, useRef, useState, type RefObject } from 'react'
import type { PoseLandmarkerResult } from '@mediapipe/tasks-vision'
import { createPoseLandmarker, type PoseDelegate } from '../vision/poseLandmarker'
import { firstPose, type PoseFrame } from '../vision/landmarkTypes'

export type PoseTrackingStatus = 'loading' | 'ready' | 'error'

export interface PoseTrackingState {
  status: PoseTrackingStatus
  error: string | null
  delegate: PoseDelegate | null
  fps: number
  frame: PoseFrame | null
}

const initialState: PoseTrackingState = {
  status: 'loading',
  error: null,
  delegate: null,
  fps: 0,
  frame: null,
}

export function usePoseTracking(videoRef: RefObject<HTMLVideoElement | null>, stream: MediaStream | null) {
  const [state, setState] = useState<PoseTrackingState>(initialState)
  const frameRef = useRef<PoseFrame | null>(null)
  const [retryNonce, setRetryNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    let animationFrame = 0
    let landmarker: Awaited<ReturnType<typeof createPoseLandmarker>>['landmarker'] | null = null
    let lastVideoTime = -1
    let lastUiUpdate = performance.now()
    let detectedFrames = 0
    let fpsStartedAt = lastUiUpdate

    if (!stream) {
      setState(initialState)
      return () => {
        cancelled = true
      }
    }

    const run = async () => {
      try {
        const instance = await createPoseLandmarker()
        if (cancelled) {
          instance.landmarker.close()
          return
        }
        landmarker = instance.landmarker
        setState((current) => ({ ...current, status: 'ready', delegate: instance.delegate, error: null }))

        const track = () => {
          if (cancelled) return
          const video = videoRef.current
          if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime
            const timestamp = performance.now()
            try {
              const result: PoseLandmarkerResult = landmarker!.detectForVideo(video, timestamp)
              const frame = firstPose(result, timestamp)
              frameRef.current = frame
              detectedFrames += 1
              if (timestamp - lastUiUpdate >= 500) {
                const elapsed = (timestamp - fpsStartedAt) / 1000
                const fps = elapsed > 0 ? detectedFrames / elapsed : 0
                setState((current) => ({ ...current, fps, frame }))
                lastUiUpdate = timestamp
                detectedFrames = 0
                fpsStartedAt = timestamp
              }
            } catch (error) {
              cancelled = true
              cancelAnimationFrame(animationFrame)
              landmarker?.close()
              frameRef.current = null
              setState((current) => ({
                ...current,
                status: 'error',
                error: error instanceof Error ? error.message : 'Pose tracking failed',
              }))
              return
            }
          }
          animationFrame = requestAnimationFrame(track)
        }
        animationFrame = requestAnimationFrame(track)
      } catch (error) {
        if (!cancelled) {
          setState((current) => ({ ...current, status: 'error', error: error instanceof Error ? error.message : 'Pose model failed to load' }))
        }
      }
    }

    void run()
    return () => {
      cancelled = true
      cancelAnimationFrame(animationFrame)
      landmarker?.close()
    }
  }, [retryNonce, stream, videoRef])

  return { ...state, frameRef, retry: () => { setState(initialState); setRetryNonce((value) => value + 1) } }
}
