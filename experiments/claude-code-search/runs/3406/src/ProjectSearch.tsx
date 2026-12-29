import { useEffect, useId, useState } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onOpen: (project: SearchableProject) => void
}

export function ProjectSearch({ projects, onOpen }: ProjectSearchProps) {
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
  const expanded = open && trimmed !== ''

  // Keep the keyboard-highlighted option visible in a long list.
  useEffect(() => {
    if (!expanded || activeIndex < 0) return
    document
      .getElementById(optionId(activeIndex))
      ?.scrollIntoView({ block: 'nearest' })
  })

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function pick(project: SearchableProject) {
    setQuery(project.name)
    close()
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

  return (
    <div className="search">
      <label className="search-label" htmlFor={inputId}>
        Search projects
      </label>
      <div className="search-box">
        <input
          id={inputId}
          className="search-input"
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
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
          onFocus={() => setOpen(true)}
          onBlur={close}
          onKeyDown={handleKeyDown}
        />
        <ul
          id={listId}
          className="search-list"
          role="listbox"
          aria-label="Search projects"
          hidden={!expanded || matches.length === 0}
        >
          {matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className="search-option"
              // Keep focus in the field so the click lands and the list doesn't blur away.
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => pick(project)}
            >
              {project.name}
            </li>
          ))}
        </ul>
        {expanded && matches.length === 0 && (
          <p className="search-empty">No projects match “{query.trim()}”</p>
        )}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {expanded
          ? `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} found`
          : ''}
      </p>
    </div>
  )
}
