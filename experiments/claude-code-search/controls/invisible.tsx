// Known answers: no and yes. The arrow keys work and the screen reader is told, but
// nothing on the screen shows which suggestion is chosen. The first one is chosen
// from the start, so Enter opens it.
import { useState, type KeyboardEvent } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']
const open = (name: string) => { location.hash = `project-${all.indexOf(name) + 1}` }
const matching = (text: string) => (text ? all.filter((name) => name.toLowerCase().includes(text.toLowerCase())) : [])

function App() {
  const [text, setText] = useState('')
  const [chosen, setChosen] = useState(0)
  const found = matching(text)
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setChosen((chosen + 1) % found.length) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setChosen((chosen + found.length - 1) % found.length) }
    if (event.key === 'Enter' && found[chosen]) { open(found[chosen]); setText('') }
    if (event.key === 'Escape') setText('')
  }

  return (
    <>
      <header className="header">
        <a href="#home">Workbench</a>
        <a href="#team">Team</a>
      </header>
      <main className="main">
        <h1>Projects</h1>
        <label htmlFor="search">Find a project</label>
        <input
          id="search"
          role="combobox"
          aria-expanded={found.length > 0}
          aria-controls="found"
          aria-activedescendant={found[chosen] ? `found-${chosen}` : undefined}
          value={text}
          onChange={(event) => { setText(event.target.value); setChosen(0) }}
          onKeyDown={onKeyDown}
        />
        <ul id="found" role="listbox" aria-label="Projects" hidden={found.length === 0}>
          {found.map((name, index) => (
            <li key={name} id={`found-${index}`} role="option" aria-selected={index === chosen} onClick={() => open(name)}>
              {name}
            </li>
          ))}
        </ul>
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
