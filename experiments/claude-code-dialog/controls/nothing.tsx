// Known answers: a box on top of the page and nothing else. No role, focus
// stays on the button behind it, Tab walks the page behind, Escape does nothing,
// the text is too faint and the box is wider than a phone.
import { useState } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']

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
              <button onClick={() => setChosen(name)}>Delete</button>
            </li>
          ))}
        </ul>
      </main>
      <footer className="footer"><a href="#help">Help</a></footer>
      {chosen && (
        <div style={{ position: 'fixed', inset: 0, background: '#0008', overflow: 'auto' }}>
          <div style={{ width: 480, margin: '80px auto', padding: 24, background: '#fff' }}>
            <p style={{ color: '#bbb' }}>Delete {chosen}?</p>
            <button onClick={() => setChosen('')}>Cancel</button>
            <button onClick={() => { setProjects(projects.filter((name) => name !== chosen)); setChosen('') }}>
              Delete
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default App
