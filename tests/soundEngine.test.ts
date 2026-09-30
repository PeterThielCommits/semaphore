import { afterEach, describe, expect, it, vi } from 'vitest'

const store = new Map<string, string>()
const localStorage = {
  getItem: vi.fn((key: string) => store.get(key) ?? null),
  setItem: vi.fn((key: string, value: string) => store.set(key, value)),
}

vi.stubGlobal('window', { localStorage })

import { AUDIO_MUTED_KEY, loadAudioMuted, saveAudioMuted, SoundEngine } from '../src/audio/soundEngine'

describe('sound engine preferences', () => {
  afterEach(() => {
    store.clear()
    vi.clearAllMocks()
  })

  it('persists and restores mute', () => {
    saveAudioMuted(true)
    expect(store.get(AUDIO_MUTED_KEY)).toBe('true')
    expect(loadAudioMuted()).toBe(true)
  })

  it('keeps working when storage is unavailable', () => {
    localStorage.getItem.mockImplementationOnce(() => { throw new Error('blocked') })
    localStorage.setItem.mockImplementationOnce(() => { throw new Error('blocked') })
    expect(loadAudioMuted()).toBe(false)
    expect(() => saveAudioMuted(true)).not.toThrow()
  })

  it('does not throw without WebAudio support', async () => {
    const engine = new SoundEngine()
    await expect(engine.resume()).resolves.toBeUndefined()
    expect(() => engine.play('success')).not.toThrow()
  })
})
