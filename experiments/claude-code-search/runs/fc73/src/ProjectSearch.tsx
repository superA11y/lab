import { useId, useState, type KeyboardEvent } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onSelect: (project: SearchableProject) => void
}

function ProjectSearch({ projects, onSelect }: ProjectSearchProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listboxId = `${id}-listbox`
  const optionId = (projectId: number) => `${id}-option-${projectId}`

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((project) => project.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && matches.length > 0
  const activeProject = expanded ? matches[activeIndex] : undefined

  function choose(project: SearchableProject) {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    onSelect(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        if (matches.length === 0) return
        event.preventDefault()
        setOpen(true)
        setActiveIndex((index) => (index + 1) % matches.length)
        break
      case 'ArrowUp':
        if (matches.length === 0) return
        event.preventDefault()
        setOpen(true)
        setActiveIndex((index) => (index <= 0 ? matches.length - 1 : index - 1))
        break
      case 'Enter':
        if (activeProject) {
          event.preventDefault()
          choose(activeProject)
        } else if (expanded && matches.length === 1) {
          event.preventDefault()
          choose(matches[0])
        }
        break
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          setOpen(false)
          setActiveIndex(-1)
        } else if (query) {
          event.preventDefault()
          setQuery('')
        }
        break
    }
  }

  let status = ''
  if (open && trimmed) {
    status =
      matches.length === 0
        ? 'No matching projects'
        : `${matches.length} matching project${matches.length === 1 ? '' : 's'}`
  }

  return (
    <div className="search">
      <label className="search-label" htmlFor={inputId}>
        Search projects
      </label>
      <input
        id={inputId}
        className="search-input"
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listboxId}
        aria-activedescendant={activeProject ? optionId(activeProject.id) : undefined}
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
      <ul
        id={listboxId}
        className="search-results"
        role="listbox"
        aria-label="Matching projects"
        hidden={!expanded}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(project.id)}
            className="search-option"
            role="option"
            aria-selected={index === activeIndex}
            // Keep focus in the input so the click registers before blur closes the list.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {open && trimmed && matches.length === 0 && (
        <p className="search-empty" aria-hidden="true">
          No matching projects
        </p>
      )}
      <div className="visually-hidden" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  )
}

export default ProjectSearch
