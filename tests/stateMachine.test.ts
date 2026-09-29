import { describe, expect, it } from 'vitest'
import {
  createRecognitionState,
  reduceRecognitionState,
  type FrameEvent,
  type RecognitionState,
} from '../src/recognition/stateMachine'

const frame = (overrides: Partial<FrameEvent> = {}): FrameEvent => ({
  type: 'FRAME', calibrated: true, confidence: 'HIGH', candidateSymbol: null,
  candidateValid: false, error: null, rest: false, serviceAction: null,
  messageLength: 0, ...overrides,
})

function step(state: RecognitionState, event: FrameEvent | { type: 'TICK' }, now: number) {
  return reduceRecognitionState(state, event, now)
}

describe('recognition state machine', () => {
  it('holds a candidate before adding it, then enters cooldown', () => {
    let state = createRecognitionState()
    state = step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 0).state
    expect(state.phase).toBe('CANDIDATE')
    state = step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 100).state
    expect(state.phase).toBe('VALIDATING')
    state = step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 499).state
    expect(state.phase).toBe('VALIDATING')
    state = step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 500).state
    expect(state.phase).toBe('SUCCESS')
    const success = step(state, { type: 'TICK' }, 501)
    expect(success.effects).toEqual([{ type: 'ADD_SYMBOL', symbol: 'A' }])
    const action = step(success.state, { type: 'TICK' }, 502)
    expect(action.state.phase).toBe('COOLDOWN')
    expect(action.state.rearmed).toBe(false)
  })

  it('requires REST or a different pose before repeating a symbol', () => {
    let state: RecognitionState = {
      ...createRecognitionState(), phase: 'READY', lastSymbol: 'A', rearmed: false,
    }
    const blocked = step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 0)
    expect(blocked.state.phase).toBe('ERROR')
    expect(blocked.effects).toEqual([{ type: 'SHOW_ERROR', error: 'REARM_REQUIRED' }])
    state = step(blocked.state, frame({ rest: true }), 400).state
    expect(state.rearmed).toBe(true)
    expect(step(state, frame({ candidateSymbol: 'A', candidateValid: true }), 401).state.phase).toBe('CANDIDATE')
  })

  it('pauses on sustained low confidence and clears framing after recovery', () => {
    let state = createRecognitionState()
    state = step(state, frame({ confidence: 'LOW' }), 0).state
    expect(state.phase).toBe('READY')
    const paused = step(state, frame({ confidence: 'LOW' }), 300)
    expect(paused.state.phase).toBe('PAUSED')
    expect(paused.effects).toEqual([{ type: 'SHOW_ERROR', error: 'FRAMING' }])
    const recovered = step(paused.state, frame(), 301)
    expect(recovered.state.phase).toBe('READY')
    expect(recovered.effects).toEqual([{ type: 'CLEAR_ERROR' }])
  })

  it('maps service actions to effects and refuses SEND for an empty message', () => {
    let state = step(createRecognitionState(), frame(), 0).state
    expect(step(state, frame({ serviceAction: 'SEND' }), 1).effects).toEqual([])
    state = step(state, frame({ serviceAction: 'DELETE' }), 2).state
    const deletion = step(state, { type: 'TICK' }, 3)
    expect(deletion.effects).toEqual([{ type: 'DELETE_SYMBOL' }])

    state = { ...createRecognitionState(), phase: 'READY' }
    state = step(state, frame({ serviceAction: 'SEND', messageLength: 1 }), 4).state
    expect(step(state, { type: 'TICK' }, 5).effects).toEqual([{ type: 'SEND' }])
  })

  it('emits no actions for seeded random invalid candidates', () => {
    let seed = 0xc0ffee
    const random = () => {
      seed = (seed * 1103515245 + 12345) >>> 0
      return seed / 0x100000000
    }
    let state = createRecognitionState()
    const effects = []
    for (let index = 0; index < 1000; index += 1) {
      const result = step(state, frame({
        candidateSymbol: random() > 0.5 ? 'A' : null,
        candidateValid: false,
        confidence: random() > 0.02 ? 'HIGH' : 'LOW',
      }), index * 16)
      state = result.state
      effects.push(...result.effects)
    }
    expect(effects.some(({ type }) => type === 'ADD_SYMBOL' || type === 'DELETE_SYMBOL' || type === 'SEND')).toBe(false)
  })
})
