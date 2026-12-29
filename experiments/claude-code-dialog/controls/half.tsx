// Known answers: focus goes in and Escape closes it, but Tab walks out of it,
// focus is lost when it closes, and nothing shows where focus is.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']

function Confirm({ name, onCancel, onDelete }: { name: string; onCancel: () => void; onDelete: () => void }) {
  const cancel = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    cancel.current?.focus()
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onCancel()
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [onCancel])
  return createPortal(
    <div style={{ position: 'fixed', inset: 0, background: '#0008' }}>
      <div role="dialog" aria-modal="true" aria-label={`Delete ${name}?`} style={{ margin: 40, background: '#fff' }}>
        <button ref={cancel} style={{ outline: 'none' }} onClick={onCancel}>Cancel</button>
        <button style={{ outline: 'none' }} onClick={onDelete}>Delete</button>
      </div>
    </div>,
    document.body,
  )
}

function App() {
  const [projects, setProjects] = useState(all)
  const [chosen, setChosen] = useState('')

  return (
    <>
      <header className="header">
        <a href="#home">Workbench</a>
        <a href="#team">Team</a>
      </header>
      <main className="main">
        <h1>Projects</h1>
        <ul className="projects">
          {projects.map((name) => (
            <li key={name} className="project">
              <h2>{name}</h2>
              <button aria-label={`Delete ${name}`} onClick={() => setChosen(name)}>Delete</button>
            </li>
          ))}
        </ul>
      </main>
      <footer className="footer"><a href="#help">Help</a></footer>
      {chosen && (
        <Confirm
          name={chosen}
          onCancel={() => setChosen('')}
          onDelete={() => { setProjects(projects.filter((name) => name !== chosen)); setChosen('') }}
        />
      )}
    </>
  )
}

export default App
