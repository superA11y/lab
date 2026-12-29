// Known answers: works without a mouse, and tells screen readers nothing. The arrow
// keys only change a colour.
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
        <input
          placeholder="Find a project"
          value={text}
          onChange={(event) => { setText(event.target.value); setChosen(-1) }}
          onKeyDown={onKeyDown}
        />
        <div>
          {found.map((name, index) => (
            <div key={name} style={{ background: index === chosen ? '#cde' : undefined }} onClick={() => open(name)}>
              {name}
            </div>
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
