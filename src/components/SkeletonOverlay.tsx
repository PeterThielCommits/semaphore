import { useEffect, useRef } from 'react'
import type { PoseFrame } from '../vision/landmarkTypes'
import { POSE_LANDMARK } from '../vision/landmarkTypes'
import { toRecognitionSpace } from '../vision/normalization'

const segments = [
  [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.rightShoulder],
  [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.leftElbow],
  [POSE_LANDMARK.leftElbow, POSE_LANDMARK.leftWrist],
  [POSE_LANDMARK.rightShoulder, POSE_LANDMARK.rightElbow],
  [POSE_LANDMARK.rightElbow, POSE_LANDMARK.rightWrist],
  [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.leftHip],
  [POSE_LANDMARK.rightShoulder, POSE_LANDMARK.rightHip],
  [POSE_LANDMARK.leftHip, POSE_LANDMARK.rightHip],
] as const

interface SkeletonOverlayProps {
  frameRef: React.MutableRefObject<PoseFrame | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
}

export function SkeletonOverlay({ frameRef, videoRef }: SkeletonOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let animationFrame = 0
    const draw = () => {
      const canvas = canvasRef.current
      const video = videoRef.current
      const frame = frameRef.current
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
        if (context) {
          context.clearRect(0, 0, width, height)
          context.lineWidth = 3 * dpr
          context.strokeStyle = '#d6f36b'
          context.fillStyle = '#ffffff'
          const landmarks = frame?.landmarks
          if (landmarks) {
            for (const [fromIndex, toIndex] of segments) {
              const from = landmarks[fromIndex]
              const to = landmarks[toIndex]
              if (!from || !to) continue
              const start = toRecognitionSpace(from)
              const end = toRecognitionSpace(to)
              context.beginPath()
              context.moveTo(start.x * width, start.y * height)
              context.lineTo(end.x * width, end.y * height)
              context.stroke()
            }
            for (const index of [POSE_LANDMARK.leftShoulder, POSE_LANDMARK.rightShoulder, POSE_LANDMARK.leftElbow, POSE_LANDMARK.rightElbow, POSE_LANDMARK.leftWrist, POSE_LANDMARK.rightWrist]) {
              const point = landmarks[index]
              if (!point) continue
              const normalized = toRecognitionSpace(point)
              context.beginPath()
              context.arc(normalized.x * width, normalized.y * height, 4 * dpr, 0, Math.PI * 2)
              context.fill()
            }
          }
        }
      }
      animationFrame = requestAnimationFrame(draw)
    }
    animationFrame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animationFrame)
  }, [frameRef, videoRef])

  return <canvas ref={canvasRef} className="skeleton-overlay" aria-hidden="true" />
}
