import { useId, useState, type KeyboardEvent } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
}

function ProjectSearch({ projects }: ProjectSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0
  const listVisible = expanded && matches.length > 0

  function openProject(project: SearchableProject) {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    window.location.hash = `project-${project.id}`
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        if (matches.length) setActiveIndex((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        if (matches.length)
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter':
        if (listVisible && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          openProject(matches[activeIndex])
        }
        break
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

  const status = !trimmed
    ? ''
    : matches.length === 0
      ? 'No matching projects'
      : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`

  return (
    <div className="search">
      <label htmlFor={inputId}>Search projects</label>
      <div className="search-field">
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={listVisible}
          aria-activedescendant={
            listVisible && activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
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
          id={listId}
          role="listbox"
          aria-label="Suggested projects"
          className="search-list"
          hidden={!listVisible}
        >
          {matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className="search-option"
              // Keep focus in the input so the list doesn't close before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => openProject(project)}
              onMouseMove={() => setActiveIndex(index)}
            >
              {project.name}
            </li>
          ))}
        </ul>
        {expanded && matches.length === 0 && (
          <div className="search-list search-empty" aria-hidden="true">
            No matching projects
          </div>
        )}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {expanded ? status : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
