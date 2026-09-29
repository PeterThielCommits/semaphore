import { useEffect, useRef } from 'react'
import type { LiveAttemptState } from '../recognition/liveAttempt'
import type { PoseFrame } from '../vision/landmarkTypes'
import { POSE_LANDMARK } from '../vision/landmarkTypes'
import { toRecognitionSpace } from '../vision/normalization'
import { signedAngleDiff } from '../utils/math'
import type { ArmSide } from '../recognition/errorTypes'

interface TargetPoseOverlayProps {
  frameRef: React.MutableRefObject<PoseFrame | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
  attempt: LiveAttemptState | null
  targets?: readonly LiveAttemptState[]
}

export function TargetPoseOverlay({ frameRef, videoRef, attempt, targets }: TargetPoseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const attemptRef = useRef(attempt)
  const targetsRef = useRef(targets)

  useEffect(() => { attemptRef.current = attempt }, [attempt])
  useEffect(() => { targetsRef.current = targets }, [targets])

  useEffect(() => {
    let animationFrame = 0
    const draw = () => {
      const canvas = canvasRef.current
      const video = videoRef.current
      const frame = frameRef.current
      const currentTargets = targetsRef.current ?? (attemptRef.current ? [attemptRef.current] : [])
      if (canvas && video) {
        const rect = video.getBoundingClientRect()
        const dpr = window.devicePixelRatio || 1
        const width = Math.max(1, Math.round(rect.width * dpr))
        const height = Math.max(1, Math.round(rect.height * dpr))
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
        }
        const context = canvas.getContext('2d')
        const landmarks = frame?.landmarks
        if (context && landmarks && currentTargets.length > 0) {
          context.clearRect(0, 0, width, height)
          for (const current of currentTargets) {
            const shoulderIndex = current.target.side === 'left' ? POSE_LANDMARK.leftShoulder : POSE_LANDMARK.rightShoulder
            const shoulder = landmarks[shoulderIndex]
            if (shoulder) {
              const anchor = toRecognitionSpace(shoulder)
              const length = Math.max(30, Math.min(width, height) * 0.27)
              const targetRadians = current.target.angleDeg * Math.PI / 180
              const target = { x: anchor.x + Math.sin(targetRadians) * length / width, y: anchor.y - Math.cos(targetRadians) * length / height }
              const measured = currentArmAngle(landmarks, current.target.side)
              const delta = signedAngleDiff(measured, current.target.angleDeg)
              const showDelta = Number.isFinite(measured)
              context.lineWidth = 4 * dpr
              context.setLineDash([10 * dpr, 8 * dpr])
              context.strokeStyle = current.locked ? '#d6f36b' : current.error ? '#ffb86b' : '#a4d8ff'
              context.beginPath()
              context.moveTo(anchor.x * width, anchor.y * height)
              context.lineTo(target.x * width, target.y * height)
              context.stroke()
              if (Number.isFinite(measured)) {
                const measuredRadians = measured * Math.PI / 180
                const measuredPoint = { x: anchor.x + Math.sin(measuredRadians) * length / width, y: anchor.y - Math.cos(measuredRadians) * length / height }
                context.setLineDash([])
                context.strokeStyle = current.error ? '#ffb86b' : '#d6f36b'
                context.beginPath()
                context.moveTo(anchor.x * width, anchor.y * height)
                context.lineTo(measuredPoint.x * width, measuredPoint.y * height)
                context.stroke()
              }
              context.setLineDash([])
              context.beginPath()
              context.arc(target.x * width, target.y * height, 8 * dpr, 0, Math.PI * 2)
              context.stroke()
              context.font = `${Math.max(11, 12 * dpr)}px ui-monospace, monospace`
              context.fillStyle = context.strokeStyle
              if (showDelta) context.fillText(`${Math.round(Math.abs(delta))}°`, target.x * width + 12 * dpr, target.y * height)
            }
          }
        } else if (context) {
          context.clearRect(0, 0, width, height)
        }
      }
      animationFrame = requestAnimationFrame(draw)
    }
    animationFrame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animationFrame)
  }, [frameRef, videoRef])

  return <canvas ref={canvasRef} className="target-pose-overlay" aria-hidden="true" />
}

function currentArmAngle(landmarks: NonNullable<PoseFrame['landmarks']>, side: ArmSide): number {
  const shoulder = landmarks[side === 'left' ? POSE_LANDMARK.leftShoulder : POSE_LANDMARK.rightShoulder]
  const wrist = landmarks[side === 'left' ? POSE_LANDMARK.leftWrist : POSE_LANDMARK.rightWrist]
  if (!shoulder || !wrist) return Number.NaN
  const point = toRecognitionSpace(wrist)
  const anchor = toRecognitionSpace(shoulder)
  return ((Math.atan2(point.x - anchor.x, -(point.y - anchor.y)) * 180 / Math.PI) + 360) % 360
}
