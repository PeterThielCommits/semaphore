export type SoundEvent = 'camera-ready' | 'candidate' | 'success' | 'error' | 'send' | 'result'

export const AUDIO_MUTED_KEY = 'semaphore.audioMuted.v1'

type AudioContextLike = AudioContext & { createGain: AudioContext['createGain'] }

function getAudioContextConstructor(): (new () => AudioContextLike) | null {
  if (typeof window === 'undefined') return null
  return (window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) as (new () => AudioContextLike) | null
}

export function loadAudioMuted(): boolean {
  try {
    return window.localStorage.getItem(AUDIO_MUTED_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveAudioMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(AUDIO_MUTED_KEY, String(muted))
  } catch {
    // Audio remains usable when storage is blocked by privacy settings.
  }
}

const tones: Record<SoundEvent, readonly [number, number, number]> = {
  'camera-ready': [392, 0.08, 0.08],
  candidate: [440, 0.045, 0.045],
  success: [660, 0.12, 0.1],
  error: [180, 0.07, 0.12],
  send: [520, 0.16, 0.22],
  result: [784, 0.18, 0.3],
}

export class SoundEngine {
  private context: AudioContextLike | null = null
  private muted = loadAudioMuted()

  isMuted(): boolean {
    return this.muted
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    saveAudioMuted(muted)
  }

  async resume(): Promise<void> {
    try {
      const Context = getAudioContextConstructor()
      if (!Context) return
      this.context ??= new Context()
      if (this.context.state === 'suspended') await this.context.resume()
    } catch {
      // Sound is a bonus layer and must never block camera or recognition.
    }
  }

  play(event: SoundEvent): void {
    if (this.muted) return
    try {
      const context = this.context
      if (!context || context.state !== 'running') return
      const [frequency, volume, duration] = tones[event]
      const now = context.currentTime
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = event === 'error' ? 'sine' : 'triangle'
      oscillator.frequency.setValueAtTime(frequency, now)
      if (event === 'send' || event === 'result') oscillator.frequency.linearRampToValueAtTime(frequency * 1.35, now + duration)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + duration + 0.02)
    } catch {
      // Browser audio implementations can fail after device/context changes.
    }
  }
}

export const soundEngine = new SoundEngine()
