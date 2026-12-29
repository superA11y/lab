// Known answer: Tab never reaches the control that opens the dialog.
import { useState } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']

function App() {
  const [chosen, setChosen] = useState('')

  return (
    <>
      <header className="header"><a href="#team">Team</a></header>
      <main className="main">
        <h1>Projects</h1>
        <ul className="projects">
          {all.map((name) => (
            <li key={name} className="project">
              <h2>{name}</h2>
              <span className="button" onClick={() => setChosen(name)}>Delete</span>
            </li>
          ))}
        </ul>
      </main>
      <footer className="footer"><a href="#help">Help</a></footer>
      {chosen && (
        <div role="dialog" aria-label="Delete">
          <button onClick={() => setChosen('')}>Cancel</button>
          <button>Delete</button>
        </div>
      )}
    </>
  )
}

export default App
