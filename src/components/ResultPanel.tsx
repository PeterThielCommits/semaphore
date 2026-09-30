import { useEffect, useState } from 'react'
import { strings } from '../i18n/strings'
import type { MissionSession } from '../game/sessionEngine'
import { sessionElapsedMs } from '../game/sessionEngine'
import { scoreSession } from '../game/scoring'
import { loadProgress, recordProgress, type ProgressStats } from '../game/persistence'
import { soundEngine } from '../audio/soundEngine'

interface ResultPanelProps {
  session: MissionSession
  onNewMission: () => void
  onPractice?: () => void
}

export function ResultPanel({ session, onNewMission, onPractice }: ResultPanelProps) {
  const elapsedSeconds = sessionElapsedMs(session, session.completedAtMs ?? session.startedAtMs) / 1000
  const score = scoreSession(session)
  const [progress, setProgress] = useState<ProgressStats>(() => loadProgress())
  const [isNewBest, setIsNewBest] = useState(false)
  const [display, setDisplay] = useState({ attempts: 0, errors: 0, corrections: 0, time: 0 })

  useEffect(() => {
    const result = recordProgress(progress, session, score)
    setProgress(result.progress)
    setIsNewBest(result.isNewBest)
    soundEngine.play('result')
  // The result panel mounts once per completed session; session identity is the persistence boundary.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session])

  useEffect(() => {
    const startedAt = performance.now()
    const duration = 650
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - (1 - progress) ** 3
      setDisplay({
        attempts: Math.round(session.attempts * eased),
        errors: Math.round(session.errors * eased),
        corrections: Math.round(session.corrections * eased),
        time: elapsedSeconds * eased,
      })
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [elapsedSeconds, session.attempts, session.corrections, session.errors])

  return (
    <section className="result-panel" role="status" aria-live="polite" aria-labelledby="result-title">
      <div className="result-sweep" aria-hidden="true" />
      <div className="result-heading">
        <span className="result-node" aria-hidden="true">✓</span>
        <div>
          <p className="eyebrow">{session.mission.title}</p>
          <h2 id="result-title">{strings.mission.resultTitle}</h2>
        </div>
      </div>
      <p className="result-kicker">{strings.mission.transmissionComplete}</p>
      <strong className="result-message">{session.message}</strong>
      <div className="result-sector-glow" aria-hidden="true" />
      <dl className="result-metrics">
        <Metric label={strings.mission.attempts} value={display.attempts} />
        <Metric label={strings.mission.errors} value={display.errors} />
        <Metric label={strings.mission.corrections} value={display.corrections} />
        <Metric label={strings.mission.time} value={`${display.time.toFixed(1)} с`} />
        <Metric label={strings.mission.score} value={score.score} detail={isNewBest ? strings.mission.newBest : undefined} />
        <Metric label={strings.mission.accuracy} value={`${score.accuracy}%`} />
        <Metric label={strings.mission.bestStreak} value={progress.bestStreak} />
      </dl>
      <button type="button" className="result-action" onClick={onNewMission}>{strings.mission.newMission}</button>
      {onPractice && <button type="button" className="result-action button-secondary" onClick={onPractice}>{strings.app.quickPractice}</button>}
    </section>
  )
}

function Metric({ label, value, detail }: { label: string; value: number | string; detail?: string }) {
  return (
    <div className="result-metric">
      <dt>{label}</dt>
      <dd>{value}</dd>
      {detail && <small>{detail}</small>}
    </div>
  )
}
