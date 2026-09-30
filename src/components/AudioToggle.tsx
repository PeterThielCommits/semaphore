import { useState } from 'react'
import { strings } from '../i18n/strings'
import { soundEngine } from '../audio/soundEngine'

export function AudioToggle() {
  const [muted, setMuted] = useState(() => soundEngine.isMuted())

  const toggle = () => {
    const next = !muted
    soundEngine.setMuted(next)
    setMuted(next)
  }

  return (
    <button type="button" className="audio-toggle" onClick={toggle} aria-pressed={muted}>
      <span aria-hidden="true">{muted ? '◌' : '◉'}</span>
      {muted ? strings.audio.unmute : strings.audio.mute}
    </button>
  )
}
