import { useId, useRef, useState, type KeyboardEvent } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onOpen: (project: SearchableProject) => void
}

export function ProjectSearch({ projects, onOpen }: ProjectSearchProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listRef = useRef<HTMLUListElement>(null)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function choose(project: SearchableProject) {
    setQuery('')
    close()
    onOpen(project)
  }

  function moveTo(index: number) {
    setActiveIndex(index)
    listRef.current
      ?.querySelector(`#${CSS.escape(optionId(index))}`)
      ?.scrollIntoView({ block: 'nearest' })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!trimmed || matches.length === 0) return
        setOpen(true)
        moveTo(activeIndex < matches.length - 1 ? activeIndex + 1 : 0)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!trimmed || matches.length === 0) return
        setOpen(true)
        moveTo(activeIndex > 0 ? activeIndex - 1 : matches.length - 1)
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
      <input
        id={inputId}
        className="search-input"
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
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      <ul
        id={listId}
        ref={listRef}
        className="search-list"
        role="listbox"
        aria-label="Matching projects"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the input so blur doesn't close the list before the click lands.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(project)}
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
      <p className="visually-hidden" role="status">
        {expanded
          ? matches.length === 0
            ? 'No matching projects'
            : `${matches.length} matching project${matches.length === 1 ? '' : 's'}`
          : ''}
      </p>
    </div>
  )
}
