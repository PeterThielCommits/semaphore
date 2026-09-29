export const strings = {
  app: {
    eyebrow: 'SEMAPHORE',
    title: 'Your body is the keyboard.',
    intro: 'Use your camera to turn body movement into input. Video stays on this device.',
    startCamera: 'Start camera',
    back: 'Back',
  },
  camera: {
    title: 'Camera preview',
    privacy: 'The camera feed is processed locally and is not recorded or uploaded.',
    retry: 'Retry camera',
    states: {
      idle: 'Camera access is ready to start.',
      requesting: 'Waiting for camera permission…',
      ready: 'Camera is ready.',
      denied:
        'Camera access is blocked. Allow camera access in the browser site settings, then retry.',
      busy:
        'The camera is in use or unavailable. Close other camera apps or tabs, then retry.',
      unsupported:
        'This browser cannot access the camera here. Use a current browser on HTTPS or localhost, then retry.',
      error: 'The camera could not start. Check the device connection and browser settings, then retry.',
    },
  },
  pose: {
    retry: 'Retry pose model',
    states: {
      loading: 'Loading local pose model…',
      ready: 'Pose tracking is active.',
      error: 'The local pose model could not load. Check the model assets and retry.',
    },
    fps: (fps: number, delegate: string) => `Tracking ${fps.toFixed(0)} FPS · ${delegate} delegate`,
  },
} as const
