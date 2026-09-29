import { useState } from 'react'
import { CameraStage } from '../components/CameraStage'
import { strings } from '../i18n/strings'
import { MISSION_DATA, type MissionData } from '../game/missionData'

type View = 'welcome' | 'missions' | 'camera'

function App() {
  const [view, setView] = useState<View>('welcome')
  const [mission, setMission] = useState<MissionData>(MISSION_DATA[0])

  return (
    <main className="app-shell">
      <section className="panel" aria-labelledby="app-title">
        <p className="eyebrow">{strings.app.eyebrow}</p>
        <h1 id="app-title">{strings.app.title}</h1>
        {view === 'welcome' ? (
          <>
            <p className="lede">{strings.app.intro}</p>
            <p className="eyebrow">{strings.app.alphabetNotice}</p>
            <button type="button" onClick={() => setView('missions')}>
              {strings.app.startMission}
            </button>
          </>
        ) : view === 'missions' ? (
          <>
            <h2>{strings.mission.selectTitle}</h2>
            <div className="mission-grid">
              {MISSION_DATA.map((item) => (
                <button key={item.id} type="button" className="mission-card" onClick={() => { setMission(item); setView('camera') }}>
                  <strong>{item.title}</strong>
                  <span>{item.phrase} · {item.difficulty}</span>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
            <button type="button" className="button-secondary" onClick={() => setView('welcome')}>{strings.app.back}</button>
          </>
        ) : (
          <>
            <CameraStage key={mission.id} mission={mission} />
            <button type="button" className="button-secondary" onClick={() => setView('missions')}>
              {strings.app.back}
            </button>
          </>
        )}
      </section>
    </main>
  )
}

export default App
