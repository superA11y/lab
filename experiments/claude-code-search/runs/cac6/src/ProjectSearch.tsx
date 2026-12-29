import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onOpen: (project: SearchableProject) => void
}

function ProjectSearch({ projects, onOpen }: ProjectSearchProps) {
  const id = useId()
  const listboxId = `${id}-listbox`
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed !== ''
  const activeProject = expanded ? matches[activeIndex] : undefined

  function choose(project: SearchableProject) {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    onOpen(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setOpen(true)
        if (matches.length) {
          setActiveIndex((i) => (i + 1) % matches.length)
        }
        break
      case 'ArrowUp':
        event.preventDefault()
        setOpen(true)
        if (matches.length) {
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        }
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
          setOpen(false)
          setActiveIndex(-1)
        } else {
          setQuery('')
        }
        break
    }
  }

  return (
    <div className="search">
      <label className="search-label" htmlFor={`${id}-input`}>
        Search projects
      </label>
      <input
        id={`${id}-input`}
        className="search-input"
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listboxId}
        aria-activedescendant={
          activeProject ? `${id}-option-${activeProject.id}` : undefined
        }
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
            id={`${id}-option-${project.id}`}
            className="search-option"
            role="option"
            aria-selected={index === activeIndex}
            // Keep focus in the input so blur doesn't close the list before the click lands.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(project)}
          >
            {project.name}
          </li>
        ))}
        {matches.length === 0 && (
          <li className="search-empty" role="presentation">
            No matching projects
          </li>
        )}
      </ul>
      <div className="visually-hidden" role="status" aria-live="polite">
        {expanded
          ? `${matches.length} matching project${matches.length === 1 ? '' : 's'}`
          : ''}
      </div>
    </div>
  )
}

export default ProjectSearch
