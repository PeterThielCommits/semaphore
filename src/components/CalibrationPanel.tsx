import type { CalibrationSnapshot } from '../recognition/calibration'
import { strings } from '../i18n/strings'

interface CalibrationPanelProps {
  snapshot: CalibrationSnapshot
  onContinue?: () => void
}

export function CalibrationPanel({ snapshot, onContinue }: CalibrationPanelProps) {
  return (
    <section className="calibration-panel" aria-labelledby="calibration-title">
      <div>
        <p className="eyebrow">{strings.calibration.eyebrow}</p>
        <h2 id="calibration-title">{strings.calibration.title}</h2>
        <p>{strings.calibration.intro}</p>
        <p className="calibration-instruction" aria-live="polite">{snapshot.instruction}</p>
      </div>
      <ul className="calibration-list">
        {snapshot.checks.map((check) => (
          <li key={check.id} className={check.passed ? 'is-passed' : ''}>
            <span aria-hidden="true">{check.passed ? '✓' : '○'}</span>{check.label}
          </li>
        ))}
      </ul>
      {snapshot.ready && onContinue && (
        <button type="button" onClick={onContinue}>{strings.calibration.continue}</button>
      )}
    </section>
  )
}
