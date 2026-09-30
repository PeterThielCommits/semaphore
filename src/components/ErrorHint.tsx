import type { HintState } from '../recognition/hintController'
import { strings } from '../i18n/strings'
import type { LiveAttemptState } from '../recognition/liveAttempt'

interface ErrorHintProps {
  hint: HintState | null
  action: LiveAttemptState['action']
  holdProgress: number
  locked: boolean
  successDetail?: string
  instruction?: string
}

export function ErrorHint({ hint, action, holdProgress, locked, successDetail, instruction }: ErrorHintProps) {
  if (locked) {
    return <aside className="error-hint error-hint--locked" role="status" aria-live="polite">
      <span className="error-hint-icon" aria-hidden="true">✓</span>
      <div><strong>{strings.attempt.locked}</strong><p>{successDetail ?? strings.attempt.lockedDetail}</p></div>
    </aside>
  }

  const error = hint?.visible ? hint.error : null
  const direction = error ? correctionDirection(error.code, error.deltaDeg) : null
  return (
    <aside className={`error-hint${error ? '' : ' error-hint--quiet'}`} role="status" aria-live="polite">
      <span className="error-hint-icon" aria-hidden="true">{error ? direction ?? '!' : '↗'}</span>
      <div>
        <strong>{error ? strings.attempt.reasonLabel : strings.attempt.actions[action]}</strong>
        <p className="error-hint-reason">{error ? error.message : instruction ?? strings.attempt.ready}</p>
        {error && <><span className="error-hint-label">{strings.attempt.actionLabel}</span><p className="error-hint-action">{error.correctiveAction}</p><span className="error-hint-retry">{strings.attempt.retry}</span></>}
        {!error && holdProgress > 0 && <progress max={1} value={holdProgress} aria-label={strings.attempt.holdProgress} />}
      </div>
    </aside>
  )
}

function correctionDirection(code: string, deltaDeg?: number): string | null {
  if (code === 'ARM_ANGLE' || code === 'SECTOR_AMBIGUITY') return deltaDeg !== undefined && deltaDeg > 0 ? '↻' : '↺'
  if (code === 'ELBOW_BENT') return '↑'
  if (code === 'WRIST_VISIBILITY') return '↤'
  return null
}
