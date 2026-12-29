import { useEffect, useId, useState } from 'react'
import type { KeyboardEvent } from 'react'

export interface SearchableProject {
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
  const activeProject = expanded ? matches[activeIndex] : undefined

  // Keep the keyboard-highlighted suggestion visible in long lists.
  useEffect(() => {
    if (!activeProject) return
    document
      .getElementById(optionId(activeProject.id))
      ?.scrollIntoView({ block: 'nearest' })
  })

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function choose(project: SearchableProject) {
    setQuery('')
    close()
    onOpen(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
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
          event.preventDefault()
          close()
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
      : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`

  return (
    <div className="search">
      <label id={`${id}-label`} htmlFor={inputId} className="search-label">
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
          activeProject ? optionId(activeProject.id) : undefined
        }
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      <ul
        id={listId}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className="search-list"
        hidden={!expanded || matches.length === 0}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(project.id)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the field so blur doesn't close the list first.
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => choose(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      <p
        className={
          expanded && matches.length === 0
            ? 'search-status'
            : 'search-status visually-hidden'
        }
        role="status"
      >
        {expanded ? status : ''}
      </p>
    </div>
  )
}
