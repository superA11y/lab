import { useState, type KeyboardEvent } from 'react'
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

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0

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
        const target =
          activeIndex >= 0 ? matches[activeIndex] : matches.length === 1 ? matches[0] : undefined
        if (expanded && target) {
          event.preventDefault()
          choose(target)
        }
        break
      }
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          setOpen(false)
          setActiveIndex(-1)
        } else if (query) {
          setQuery('')
        }
        break
    }
  }

  return (
    <div className="search">
      <label htmlFor="project-search">Search projects</label>
      <input
        id="project-search"
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-controls="project-search-listbox"
        aria-expanded={expanded && matches.length > 0}
        aria-activedescendant={
          expanded && activeIndex >= 0 ? `project-option-${matches[activeIndex].id}` : undefined
        }
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setOpen(false)
          setActiveIndex(-1)
        }}
      />
      <ul
        id="project-search-listbox"
        role="listbox"
        aria-label="Search projects"
        className="search-results"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={`project-option-${project.id}`}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the input so blur doesn't close the list first.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(project)}
            onMouseMove={() => setActiveIndex(index)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {expanded && matches.length === 0 && (
        <p className="search-results search-empty">No matching projects</p>
      )}
      <p className="visually-hidden" role="status" aria-live="polite">
        {expanded
          ? `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} found`
          : ''}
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
