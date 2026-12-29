import { useEffect, useId, useState } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onOpen: (project: SearchableProject) => void
}

/**
 * Combobox following the WAI-ARIA 1.2 "list autocomplete" pattern:
 * focus stays in the input, the highlighted option is tracked with
 * aria-activedescendant and scrolled into view.
 */
function ProjectSearch({ projects, onOpen }: ProjectSearchProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const optionId = (projectId: number) => `${id}-option-${projectId}`

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const searching = open && trimmed.length > 0
  const expanded = searching && matches.length > 0
  const active = expanded ? matches[activeIndex] : undefined

  useEffect(() => {
    if (!active) return
    document
      .getElementById(optionId(active.id))
      ?.scrollIntoView({ block: 'nearest' })
  })

  function choose(project: SearchableProject) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    onOpen(project)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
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
        if (active) {
          event.preventDefault()
          choose(active)
        } else if (expanded && matches.length === 1) {
          event.preventDefault()
          choose(matches[0])
        }
        break
      case 'Escape':
        if (searching) {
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

  return (
    <div className="search">
      <label htmlFor={inputId}>Search projects</label>
      <div className="search-control">
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={active ? optionId(active.id) : undefined}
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
          aria-label="Search projects"
          className="search-list"
          hidden={!expanded}
        >
          {matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(project.id)}
              role="option"
              aria-selected={index === activeIndex}
              className="search-option"
              // Keep focus in the input so blur doesn't close the list first.
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => choose(project)}
            >
              {project.name}
            </li>
          ))}
        </ul>
        {searching && matches.length === 0 && (
          <p className="search-list search-empty">No matching projects</p>
        )}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {searching
          ? matches.length === 1
            ? '1 project found'
            : `${matches.length} projects found`
          : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
