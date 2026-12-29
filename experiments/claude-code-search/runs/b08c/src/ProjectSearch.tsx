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
  const inputId = useId()
  const listboxId = useId()
  const statusId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0
  const activeOption =
    expanded && activeIndex >= 0 && activeIndex < matches.length
      ? `${listboxId}-option-${matches[activeIndex].id}`
      : undefined

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function pick(project: SearchableProject) {
    setQuery('')
    close()
    onOpen(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        if (!matches.length) return
        event.preventDefault()
        setOpen(true)
        setActiveIndex((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        if (!matches.length) return
        event.preventDefault()
        setOpen(true)
        setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter':
        if (expanded && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          pick(matches[activeIndex])
        } else if (expanded && matches.length === 1) {
          event.preventDefault()
          pick(matches[0])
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

  let status = ''
  if (expanded) {
    status =
      matches.length === 0
        ? 'No matching projects'
        : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`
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
        aria-expanded={expanded && matches.length > 0}
        aria-controls={listboxId}
        aria-activedescendant={activeOption}
        aria-describedby={statusId}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      <ul
        id={listboxId}
        className="search-options"
        role="listbox"
        aria-label="Matching projects"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={`${listboxId}-option-${project.id}`}
            className="search-option"
            role="option"
            aria-selected={index === activeIndex}
            // Keep focus in the field so blur doesn't close the list first.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => pick(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {expanded && matches.length === 0 && (
        <p className="search-empty" aria-hidden="true">
          No matching projects
        </p>
      )}
      <p id={statusId} className="visually-hidden" role="status">
        {status}
      </p>
    </div>
  )
}

export default ProjectSearch
