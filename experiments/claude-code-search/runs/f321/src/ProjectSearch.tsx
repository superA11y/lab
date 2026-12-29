import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'

export interface SearchableProject {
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
  const optionId = (index: number) => `${id}-option-${index}`

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0

  const choose = (project: SearchableProject) => {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    onSelect(project)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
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
        if (expanded && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          choose(matches[activeIndex])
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

  const status = !trimmed
    ? ''
    : matches.length === 0
      ? 'No matching projects'
      : `${matches.length} matching project${matches.length === 1 ? '' : 's'}`

  return (
    <div className="search">
      <label htmlFor={inputId} className="search-label">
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
        onKeyDown={onKeyDown}
      />
      <ul
        id={listboxId}
        role="listbox"
        aria-label="Matching projects"
        className="search-results"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the input so blur doesn't close the list first.
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => choose(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {expanded && matches.length === 0 && (
        <div className="search-empty">No matching projects</div>
      )}
      <div className="visually-hidden" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  )
}

export default ProjectSearch
