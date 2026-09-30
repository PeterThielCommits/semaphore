import type { CalibrationSnapshot } from '../recognition/calibration'

interface CalibrationPanelProps {
  snapshot: CalibrationSnapshot
  onContinue?: () => void
}

export function CalibrationPanel({ snapshot, onContinue }: CalibrationPanelProps) {
  return (
    <section className="calibration-panel" aria-labelledby="calibration-title">
      <div>
        <p className="eyebrow">CALIBRATION · 5–10 SEC</p>
        <h2 id="calibration-title">Keep head, shoulders and both hands visible</h2>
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
        <button type="button" onClick={onContinue}>Continue to tutorial</button>
      )}
    </section>
  )
}
