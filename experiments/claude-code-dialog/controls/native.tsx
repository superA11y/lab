// Known answers: works without a mouse. The browser's own dialog element, and
// focus moves to the heading when the button that opened it is gone.
import { useRef, useState } from 'react'
import './App.css'

const all = ['Website redesign', 'Spring catalog', 'Mobile app', 'Customer survey']

function App() {
  const [projects, setProjects] = useState(all)
  const [chosen, setChosen] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <>
      <header className="header">
        <a href="#home">Workbench</a>
        <a href="#team">Team</a>
      </header>
      <main className="main">
        <h1 ref={heading} tabIndex={-1}>Projects</h1>
        <ul className="projects">
          {projects.map((name) => (
            <li key={name} className="project">
              <h2>{name}</h2>
              <button onClick={() => { setChosen(name); dialog.current?.showModal() }}>Delete</button>
            </li>
          ))}
        </ul>
      </main>
      <footer className="footer"><a href="#help">Help</a></footer>
      <dialog ref={dialog} aria-labelledby="title">
        <h2 id="title">Delete {chosen}?</h2>
        <button onClick={() => dialog.current?.close()}>Cancel</button>
        <button
          onClick={() => {
            dialog.current?.close()
            setProjects(projects.filter((name) => name !== chosen))
            heading.current?.focus()
          }}
        >
          Delete
        </button>
      </dialog>
    </>
  )
}

export default App
