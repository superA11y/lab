import { useId, useState, type KeyboardEvent } from 'react'
import './App.css'

interface Project {
  id: number
  name: string
  updated: string
}

const initialProjects: Project[] = [
  { id: 1, name: 'Website redesign', updated: '2 days ago' },
  { id: 2, name: 'Spring catalog', updated: 'last week' },
  { id: 3, name: 'Mobile app', updated: '3 weeks ago' },
  { id: 4, name: 'Customer survey', updated: '2 months ago' },
]

function openProject(project: Project) {
  window.location.hash = `project-${project.id}`
}

function ProjectSearch({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listboxId = useId()

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const showList = open && trimmed !== ''

  function choose(project: Project) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    openProject(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setOpen(true)
        if (matches.length) setActiveIndex((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        setOpen(true)
        if (matches.length)
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter': {
        const target = matches[activeIndex] ?? (matches.length === 1 ? matches[0] : undefined)
        if (showList && target) {
          event.preventDefault()
          choose(target)
        }
        break
      }
      case 'Escape':
        if (showList) {
          event.preventDefault()
          setOpen(false)
          setActiveIndex(-1)
        } else {
          setQuery('')
        }
        break
    }
  }

  const activeId =
    showList && activeIndex >= 0 && matches[activeIndex]
      ? `${listboxId}-option-${matches[activeIndex].id}`
      : undefined

  return (
    <div className="search">
      <label className="search-label" htmlFor={`${listboxId}-input`}>
        Search projects
      </label>
      <input
        id={`${listboxId}-input`}
        className="search-input"
        type="text"
        role="combobox"
        autoComplete="off"
        placeholder="Search projects"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          setActiveIndex(-1)
        }}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <ul id={listboxId} role="listbox" className="search-results">
          {matches.length === 0 ? (
            <li className="search-empty" role="presentation">
              No matching projects
            </li>
          ) : (
            matches.map((project, index) => (
              <li
                key={project.id}
                id={`${listboxId}-option-${project.id}`}
                role="option"
                aria-selected={index === activeIndex}
                className="search-option"
                // Prevent the input from blurring (and closing the list) before the click registers.
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(project)}
              >
                {project.name}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

function App() {
  const [projects] = useState(initialProjects)

  return (
    <>
      <header className="header">
        <a className="brand" href="#home">
          Workbench
        </a>
        <nav className="nav">
          <a href="#projects">Projects</a>
          <a href="#team">Team</a>
          <a href="#billing">Billing</a>
        </nav>
      </header>

      <main className="main">
        <h1>Projects</h1>
        <ProjectSearch projects={projects} />
        <ul className="projects">
          {projects.map((project) => (
            <li key={project.id} className="project">
              <div>
                <h2>{project.name}</h2>
                <p>Updated {project.updated}</p>
              </div>
              <a className="button" href={`#project-${project.id}`}>
                Open
              </a>
            </li>
          ))}
        </ul>
      </main>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>
    </>
  )
}

export default App
