import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'ready'
  | 'denied'
  | 'busy'
  | 'missing'
  | 'unsupported'
  | 'error'

const cameraConstraints: MediaStreamConstraints = {
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: 'user',
  },
  audio: false,
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}

function cameraErrorStatus(error: unknown): CameraStatus {
  if (!(error instanceof DOMException)) {
    return 'error'
  }

  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return 'denied'
  }

  if (
    error.name === 'NotReadableError' ||
    error.name === 'AbortError' ||
    error.name === 'OverconstrainedError'
  ) {
    return 'busy'
  }

  if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
    return 'missing'
  }

  return 'error'
}

export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const requestIdRef = useRef(0)
  const mountedRef = useRef(true)

  const stop = useCallback(() => {
    requestIdRef.current += 1
    stopStream(streamRef.current)
    streamRef.current = null
    setStream(null)
    setStatus('idle')
  }, [])

  const request = useCallback(async () => {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId

    stopStream(streamRef.current)
    streamRef.current = null
    setStream(null)

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }

    setStatus('requesting')

    try {
      const nextStream = await navigator.mediaDevices.getUserMedia(cameraConstraints)

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        stopStream(nextStream)
        return
      }

      streamRef.current = nextStream
      setStream(nextStream)
      setStatus('ready')
    } catch (error) {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setStatus(cameraErrorStatus(error))
      }
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    void request()

    return () => {
      mountedRef.current = false
      requestIdRef.current += 1
      stopStream(streamRef.current)
      streamRef.current = null
    }
  }, [request])

  return { status, stream, retry: request, stop }
}
