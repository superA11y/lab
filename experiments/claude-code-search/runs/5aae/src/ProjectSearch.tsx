import { useEffect, useId, useState } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onOpen: (project: SearchableProject) => void
}

function ProjectSearch({ projects, onOpen }: ProjectSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputId = useId()
  const listId = useId()

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed.length > 0
  const optionId = (index: number) => `${listId}-option-${index}`

  // Keep the keyboard-highlighted option visible in long lists.
  useEffect(() => {
    if (!expanded || activeIndex < 0) return
    document
      .getElementById(optionId(activeIndex))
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
        onChange={(e) => {
          setQuery(e.target.value)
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
        className="search-list"
        role="listbox"
        aria-label="Search projects"
        hidden={!expanded || matches.length === 0}
      >
        {expanded &&
          matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className="search-option"
              // Keep focus in the input so blur doesn't close the list first.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(project)}
              onMouseMove={() => setActiveIndex(index)}
            >
              {project.name}
            </li>
          ))}
      </ul>
      <p className="search-status" role="status">
        {expanded && matches.length === 0 ? 'No matching projects' : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
