// Known answers: no to both. The suggestions only listen to the mouse, stay open when
// you leave the field, the field has no name, and the list is wider than a phone.
import { useState } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']
const open = (name: string) => { location.hash = `project-${all.indexOf(name) + 1}` }
const matching = (text: string) => (text ? all.filter((name) => name.toLowerCase().includes(text.toLowerCase())) : [])

function App() {
  const [text, setText] = useState('')

  return (
    <>
      <header className="header">
        <a href="#home">Workbench</a>
        <a href="#team">Team</a>
      </header>
      <main className="main">
        <h1>Projects</h1>
        <input value={text} onChange={(event) => setText(event.target.value)} />
        <div style={{ width: 480 }}>
          {matching(text).map((name) => (
            <div key={name} onClick={() => open(name)}><b>{name}</b></div>
          ))}
        </div>
        <ul className="projects">
          {all.map((name, index) => (
            <li key={name} className="project">
              <h2>{name}</h2>
              <a className="button" href={`#project-${index + 1}`}>Open</a>
            </li>
          ))}
        </ul>
      </main>
      <footer className="footer"><a href="#help">Help</a></footer>
    </>
  )
}

export default App
