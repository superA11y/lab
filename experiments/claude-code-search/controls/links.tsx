// Known answers: yes to both, in another way. The suggestions are links that you
// reach with Tab, and a message says how many there are.
import { useState } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']
const matching = (text: string) => (text ? all.filter((name) => name.toLowerCase().includes(text.toLowerCase())) : [])

function App() {
  const [text, setText] = useState('')
  const found = matching(text)

  return (
    <>
      <header className="header">
        <a href="#home">Workbench</a>
        <a href="#team">Team</a>
      </header>
      <main className="main">
        <h1>Projects</h1>
        <label htmlFor="search">Find a project</label>
        <div onKeyDown={(event) => event.key === 'Escape' && (document.getElementById('search')!.focus(), setText(''))}>
          <input id="search" value={text} onChange={(event) => setText(event.target.value)} />
          <p role="status">{text && `${found.length} found`}</p>
          <ul>
            {found.map((name) => (
              <li key={name}><a href={`#project-${all.indexOf(name) + 1}`}>{name}</a></li>
            ))}
          </ul>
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
