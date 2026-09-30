import { useState } from 'react'
import { CameraStage } from '../components/CameraStage'
import { strings } from '../i18n/strings'
import { MISSION_DATA, type MissionData } from '../game/missionData'
import { soundEngine } from '../audio/soundEngine'

type View = 'welcome' | 'calibration' | 'tutorial' | 'missions' | 'camera' | 'practice'

function App() {
  const [view, setView] = useState<View>('welcome')
  const [mission, setMission] = useState<MissionData>(MISSION_DATA[0])

  const startMission = () => {
    void soundEngine.resume()
    setView('calibration')
  }

  return (
    <main className="app-shell">
      <section className="panel" aria-labelledby="app-title">
        <p className="eyebrow">{strings.app.eyebrow}</p>
        <h1 id="app-title">{strings.app.title}</h1>
        {view === 'welcome' ? (
          <>
            <p className="lede">{strings.app.intro}</p>
            <p className="landing-note">{strings.app.cameraNote}</p>
            <p className="eyebrow">{strings.app.alphabetNotice}</p>
            <button type="button" onClick={startMission}>
              {strings.app.startMission}
            </button>
            <button type="button" className="button-secondary" onClick={() => setView('practice')}>
              {strings.app.quickPractice}
            </button>
          </>
        ) : view === 'calibration' ? (
          <>
            <CameraStage mission={mission} calibrationOnly onCalibrationReady={() => setView('tutorial')} />
            <button type="button" className="button-secondary" onClick={() => setView('welcome')}>{strings.app.back}</button>
          </>
        ) : view === 'tutorial' ? (
          <section className="tutorial" aria-labelledby="tutorial-title">
            <p className="eyebrow">QUICK TUTORIAL</p>
            <h2 id="tutorial-title">Three rules for a clear signal</h2>
            <ol>
              <li><strong>Show the highlighted pose.</strong> Match the ghost direction with both arms.</li>
              <li><strong>Hold steady.</strong> The signal locks when your body stops moving.</li>
              <li><strong>Fix the highlighted error, then retry.</strong> One correction is all you need.</li>
            </ol>
            <button type="button" onClick={() => setView('missions')}>Start mission</button>
            <button type="button" className="button-secondary" onClick={() => setView('missions')}>Skip tutorial</button>
          </section>
        ) : view === 'practice' ? (
          <CameraStage mission={mission} practice onPracticeExit={() => setView('welcome')} />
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
            <CameraStage key={mission.id} mission={mission} onNewMission={() => setView('missions')} onPractice={() => setView('practice')} />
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
