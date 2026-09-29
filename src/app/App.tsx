import { useState } from 'react'

type View = 'welcome' | 'status'

function App() {
  const [view, setView] = useState<View>('welcome')

  return (
    <main className="app-shell">
      <section className="panel" aria-labelledby="app-title">
        <p className="eyebrow">SEMAPHORE</p>
        <h1 id="app-title">Your body is the keyboard.</h1>
        {view === 'welcome' ? (
          <>
            <p className="lede">
              A camera-first interaction experiment is taking shape here.
            </p>
            <button type="button" onClick={() => setView('status')}>
              Check project status
            </button>
          </>
        ) : (
          <>
            <p className="lede">Project foundation ready. Camera setup arrives in S1.</p>
            <button type="button" onClick={() => setView('welcome')}>
              Back
            </button>
          </>
        )}
      </section>
    </main>
  )
}

export default App
