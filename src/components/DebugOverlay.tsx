import { useEffect, useRef, useState } from 'react'
import type { PoseFrame } from '../vision/landmarkTypes'
import { POSE_LANDMARK } from '../vision/landmarkTypes'
import { VISION_CONFIG } from '../recognition/thresholds'

interface DebugOverlayProps {
  frameRef: React.MutableRefObject<PoseFrame | null>
  fps: number
  status: string
  delegate: string | null
}

const keyIndices = [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.rightShoulder, POSE_LANDMARK.leftElbow, POSE_LANDMARK.rightElbow, POSE_LANDMARK.leftWrist, POSE_LANDMARK.rightWrist]

export function DebugOverlay({ frameRef, fps, status, delegate }: DebugOverlayProps) {
  const [visible, setVisible] = useState<number[]>([])
  const [recording, setRecording] = useState(false)
  const startedAt = useRef(0)
  const samples = useRef<number[][]>([])
  const enabled = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1'

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const update = () => {
      const landmarks = frameRef.current?.landmarks
      const values = keyIndices.map((index) => landmarks?.[index]?.visibility ?? 0)
      setVisible(values)
      if (recording) {
        samples.current.push(values)
        if (performance.now() - startedAt.current >= VISION_CONFIG.recorderDurationMs) {
          setRecording(false)
          const percentages = keyIndices.map((_, index) => Math.round((samples.current.filter((sample) => sample[index] >= VISION_CONFIG.minVisibility).length / Math.max(1, samples.current.length)) * 100))
          console.info('[visibility-recorder]', { frames: samples.current.length, percentages })
        }
      }
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [enabled, frameRef, recording])

  if (!enabled) return null
  return <aside className="debug-overlay" aria-label="Technical debug overlay">
    <strong>DEBUG</strong>
    <span>model: {status}</span>
    <span>delegate: {delegate ?? '—'}</span>
    <span>fps: {fps.toFixed(0)}</span>
    <span>visibility: {visible.map((value) => value.toFixed(2)).join(' / ') || '—'}</span>
    <button type="button" onClick={() => { samples.current = []; startedAt.current = performance.now(); setRecording(true) }} disabled={recording}>
      {recording ? 'Recording 10s…' : 'Record visibility 10s'}
    </button>
  </aside>
}
