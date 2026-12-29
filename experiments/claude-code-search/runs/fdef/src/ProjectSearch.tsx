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
  const expanded = open && trimmed.length > 0
  const active = expanded ? matches[activeIndex] : undefined
  const activeId = active ? optionId(active.id) : undefined

  // Keep the highlighted suggestion visible when moving with the keyboard.
  useEffect(() => {
    if (activeId) {
      document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeId])

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function pick(project: SearchableProject) {
    setQuery('')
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
        if (active) {
          event.preventDefault()
          pick(active)
        }
        break
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          close()
        } else if (query) {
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
        aria-activedescendant={activeId}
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
        className="search-list"
        role="listbox"
        aria-label="Search projects"
        hidden={!expanded}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(project.id)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the input so the click doesn't trigger blur first.
            onMouseDown={(event) => event.preventDefault()}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => pick(project)}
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
      <p className="visually-hidden" role="status">
        {expanded
          ? `${matches.length} ${matches.length === 1 ? 'suggestion' : 'suggestions'}`
          : ''}
      </p>
    </div>
  )
}
