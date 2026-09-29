import type { HintState } from '../recognition/hintController'
import { strings } from '../i18n/strings'
import type { LiveAttemptState } from '../recognition/liveAttempt'

interface ErrorHintProps {
  hint: HintState | null
  action: LiveAttemptState['action']
  holdProgress: number
  locked: boolean
}

export function ErrorHint({ hint, action, holdProgress, locked }: ErrorHintProps) {
  if (locked) {
    return <aside className="error-hint error-hint--locked" role="status" aria-live="polite">
      <span className="error-hint-icon" aria-hidden="true">✓</span>
      <div><strong>{strings.attempt.locked}</strong><p>{strings.attempt.lockedDetail}</p></div>
    </aside>
  }

  const error = hint?.visible ? hint.error : null
  return (
    <aside className={`error-hint${error ? '' : ' error-hint--quiet'}`} role="status" aria-live="polite">
      <span className="error-hint-icon" aria-hidden="true">{error ? '!' : '↗'}</span>
      <div>
        <strong>{error ? strings.attempt.correctThis : strings.attempt.actions[action]}</strong>
        <p>{error ? error.message : strings.attempt.ready}</p>
        {error && <p className="error-hint-action">{error.correctiveAction}</p>}
        {!error && holdProgress > 0 && <progress max={1} value={holdProgress} aria-label={strings.attempt.holdProgress} />}
      </div>
    </aside>
  )
}
