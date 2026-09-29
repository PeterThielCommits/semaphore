import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

export type PoseDelegate = 'GPU' | 'CPU'

export interface PoseLandmarkerInstance {
  landmarker: PoseLandmarker
  delegate: PoseDelegate
}

const modelPath = `${import.meta.env.BASE_URL}models/pose_landmarker_lite.task`
const wasmPath = `${import.meta.env.BASE_URL}wasm`

async function createWithDelegate(delegate: PoseDelegate) {
  const vision = await FilesetResolver.forVisionTasks(wasmPath)
  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: modelPath, delegate },
    runningMode: 'VIDEO',
    numPoses: 1,
  })
}

export async function createPoseLandmarker(): Promise<PoseLandmarkerInstance> {
  try {
    const landmarker = await createWithDelegate('GPU')
    console.info('[pose] delegate=GPU')
    return { landmarker, delegate: 'GPU' }
  } catch (gpuError) {
    console.warn('[pose] GPU unavailable, falling back to CPU', gpuError)
    const landmarker = await createWithDelegate('CPU')
    console.info('[pose] delegate=CPU')
    return { landmarker, delegate: 'CPU' }
  }
}
