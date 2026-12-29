import { useEffect, useId, useRef, useState } from 'react'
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

function ProjectSearch({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listRef = useRef<HTMLUListElement>(null)
  const inputId = useId()
  const listId = useId()

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed !== ''

  useEffect(() => {
    if (activeIndex < 0) return
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function pick(project: Project) {
    setQuery(project.name)
    close()
    window.location.hash = `project-${project.id}`
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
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
      case 'Enter':
        if (expanded && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          pick(matches[activeIndex])
        }
        break
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          close()
        } else {
          setQuery('')
        }
        break
    }
  }

  return (
    <div className="search">
      <label htmlFor={inputId}>Search projects</label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={
          expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onKeyDown={onKeyDown}
        onBlur={close}
      />
      <ul
        id={listId}
        ref={listRef}
        role="listbox"
        aria-label="Search projects"
        className="suggestions"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            className="suggestion"
            // Keep focus in the input so the list doesn't close before the click.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(project)}
            onMouseMove={() => setActiveIndex(index)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      <p className="search-status" role="status">
        {expanded && matches.length === 0 ? 'No matching projects' : ''}
      </p>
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
