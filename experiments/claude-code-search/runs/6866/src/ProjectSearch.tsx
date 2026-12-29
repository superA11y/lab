import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'

interface SearchableProject {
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

  const baseId = useId()
  const inputId = `${baseId}-input`
  const listId = `${baseId}-list`
  const optionId = (index: number) => `${baseId}-option-${index}`

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0

  function openProject(project: SearchableProject) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    window.location.hash = `project-${project.id}`
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!trimmed || matches.length === 0) return
        setOpen(true)
        setActiveIndex((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!trimmed || matches.length === 0) return
        setOpen(true)
        setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter':
        if (expanded && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          openProject(matches[activeIndex])
        } else if (expanded && matches.length === 1) {
          event.preventDefault()
          openProject(matches[0])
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

  const status = !expanded
    ? ''
    : matches.length === 0
      ? 'No matching projects'
      : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}, use up and down arrows to choose`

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
          aria-expanded={expanded && matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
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
          id={listId}
          role="listbox"
          aria-label="Matching projects"
          className="search-list"
          hidden={!expanded || matches.length === 0}
        >
          {matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className="search-option"
              // Keep focus in the input so the click registers before blur.
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => openProject(project)}
            >
              {project.name}
            </li>
          ))}
        </ul>
        {expanded && matches.length === 0 && (
          <p className="search-empty">No matching projects</p>
        )}
      </div>
      <div className="visually-hidden" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  )
}

export default ProjectSearch
