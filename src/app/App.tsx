import { useState } from 'react'
import { CameraStage } from '../components/CameraStage'
import { strings } from '../i18n/strings'

type View = 'welcome' | 'camera'

function App() {
  const [view, setView] = useState<View>('welcome')

  return (
    <main className="app-shell">
      <section className="panel" aria-labelledby="app-title">
        <p className="eyebrow">{strings.app.eyebrow}</p>
        <h1 id="app-title">{strings.app.title}</h1>
        {view === 'welcome' ? (
          <>
            <p className="lede">{strings.app.intro}</p>
            <p className="eyebrow">{strings.app.alphabetNotice}</p>
            <button type="button" onClick={() => setView('camera')}>
              {strings.app.startCamera}
            </button>
          </>
        ) : (
          <>
            <CameraStage />
            <button type="button" onClick={() => setView('welcome')}>
              {strings.app.back}
            </button>
          </>
        )}
      </section>
    </main>
  )
}

export default App
