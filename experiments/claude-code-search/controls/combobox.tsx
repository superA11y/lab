// Known answers: yes to both. Arrow keys, a choice that stands out (5.57:1), and the field tells
// the screen reader that the list is open and which suggestion is chosen. Leaving
// the field closes the list.
import { useState, type KeyboardEvent } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']
const open = (name: string) => { location.hash = `project-${all.indexOf(name) + 1}` }
const matching = (text: string) => (text ? all.filter((name) => name.toLowerCase().includes(text.toLowerCase())) : [])

function App() {
  const [text, setText] = useState('')
  const [chosen, setChosen] = useState(-1)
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
          aria-autocomplete="list"
          aria-expanded={found.length > 0}
          aria-controls="found"
          aria-activedescendant={found[chosen] ? `found-${chosen}` : undefined}
          value={text}
          onChange={(event) => { setText(event.target.value); setChosen(-1) }}
          onKeyDown={onKeyDown}
          onBlur={() => setText('')}
        />
        <ul id="found" role="listbox" aria-label="Projects" hidden={found.length === 0}>
          {found.map((name, index) => (
            <li
              key={name}
              id={`found-${index}`}
              role="option"
              aria-selected={index === chosen}
              style={{ background: index === chosen ? '#cde' : undefined, outline: index === chosen ? '2px solid #06c' : undefined }}
              onClick={() => open(name)}
            >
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
