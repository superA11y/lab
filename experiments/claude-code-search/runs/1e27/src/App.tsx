import { useEffect, useId, useState, type KeyboardEvent } from 'react'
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
  const baseId = useId()
  const listId = `${baseId}-list`
  const optionId = (index: number) => `${baseId}-option-${index}`

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed !== ''

  useEffect(() => {
    if (activeIndex < 0) return
    document
      .getElementById(`${baseId}-option-${activeIndex}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, baseId])

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const pick = (project: Project) => {
    setQuery(project.name)
    close()
    window.location.hash = `project-${project.id}`
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        setActiveIndex((i) => (matches.length ? (i + 1) % matches.length : -1))
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        setActiveIndex((i) =>
          matches.length ? (i <= 0 ? matches.length - 1 : i - 1) : -1,
        )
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
        } else if (query) {
          event.preventDefault()
          setQuery('')
        }
        break
    }
  }

  const status = !trimmed
    ? ''
    : matches.length === 0
      ? 'No matching projects'
      : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`

  return (
    <div className="search">
      <label htmlFor={`${baseId}-input`}>Search projects</label>
      <input
        id={`${baseId}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={
          expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined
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
        role="listbox"
        aria-label="Search projects"
        className="search-list"
        hidden={!expanded}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the field so the click doesn't blur and close the list
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(project)}
          >
            {project.name}
          </li>
        ))}
        {matches.length === 0 && (
          <li className="search-empty" aria-hidden="true">
            No matching projects
          </li>
        )}
      </ul>
      <div className="visually-hidden" role="status" aria-live="polite">
        {expanded ? status : ''}
      </div>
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
