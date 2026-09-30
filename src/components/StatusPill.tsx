import type { LiveAttemptState } from '../recognition/liveAttempt'
import { strings } from '../i18n/strings'

interface StatusPillProps {
  action: LiveAttemptState['action']
  complete: boolean
}

export function StatusPill({ action, complete }: StatusPillProps) {
  const status = complete ? 'SUCCESS' : action
  const icons: Record<string, string> = { SEARCHING: '○', HOLD: '◌', CORRECT_THIS: '!', LOCKED: '✓', SUCCESS: '✓' }
  return <div className={`status-pill status-pill--${status.toLowerCase()}`} role="status" aria-live="polite">
    <span aria-hidden="true">{icons[status]}</span>
    <strong>{complete ? strings.attempt.success : strings.attempt.actions[status as keyof typeof strings.attempt.actions]}</strong>
  </div>
}
