import type { MissionSession } from '../game/sessionEngine'
import type { RecognitionState } from '../recognition/stateMachine'
import { strings } from '../i18n/strings'
import { AudioToggle } from './AudioToggle'

interface MissionHUDProps {
  session: MissionSession
  recognition: RecognitionState
}

export function MissionHUD({ session, recognition }: MissionHUDProps) {
  const progress = `${session.targetIndex}/${session.mission.symbols.length}`

  return (
    <header className="mission-topbar">
      <div className="brand-lockup">
        <span className="brand-mark" aria-hidden="true">S</span>
        <div><p className="eyebrow">SEMAPHORE</p><strong>{session.mission.title}</strong></div>
      </div>
      <div className="mission-progress" aria-label={strings.mission.progress(progress)}>
        <span>{strings.mission.mission} {progress}</span>
        <div className="progress-track"><span style={{ width: `${(session.targetIndex / session.mission.symbols.length) * 100}%` }} /></div>
      </div>
      <div className="score-hud" aria-label={strings.mission.counters}>
        <span>{strings.mission.actionsShort} <strong>{session.attempts}</strong></span>
        <span>{strings.mission.errorsShort} <strong>{session.errors}</strong></span>
        <span>{strings.mission.state} <strong>{strings.mission.phases[recognition.phase]}</strong></span>
        <AudioToggle />
      </div>
    </header>
  )
}

interface TargetHUDProps {
  session: MissionSession
  holdProgress: number
  prompt: string
  targets: readonly { side: 'left' | 'right'; angleDeg: number }[]
}

export function TargetHUD({ session, holdProgress, prompt, targets }: TargetHUDProps) {
  const target = session.mission.symbols[session.targetIndex] ?? 'ОТПРАВКА'
  const nextTarget = session.mission.symbols[session.targetIndex + 1]
  return (
    <aside className="mission-side-hud" aria-label={strings.mission.currentTarget}>
      <p className="eyebrow">{strings.mission.nextSignal}</p>
      <div className="target-letter" aria-label={strings.mission.targetLabel(target)}>{target}</div>
      <div className="action-guide">
        <span className="action-guide-label">{strings.mission.actionLabel}</span>
        <p className="mission-prompt">{prompt}</p>
        <span className="action-guide-label">{strings.mission.howToLabel}</span>
        <p className="action-guide-detail">
          {targets.map((item) => `${item.side === 'left' ? 'Левая' : 'Правая'} рука: ${Math.round(item.angleDeg)}°`).join(' · ')}. {strings.mission.howTo}
        </p>
      </div>
      <div className="message-line"><span>{strings.mission.transmission}</span><strong>{session.message || strings.mission.emptyMessage}</strong></div>
      {holdProgress > 0 && <div className="hold-bar" aria-label={strings.attempt.holdProgress}><span style={{ width: `${holdProgress * 100}%` }} /></div>}
      {nextTarget && <p className="side-tip">{strings.mission.nextAction(nextTarget)}</p>}
      <p className="side-tip">{strings.mission.deletePrompt}</p>
    </aside>
  )
}
