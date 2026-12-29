import { useId, useState, type KeyboardEvent } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onPick: (project: SearchableProject) => void
}

export function ProjectSearch({ projects, onPick }: ProjectSearchProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed !== ''
  const showList = expanded && matches.length > 0
  const activeOption =
    showList && activeIndex >= 0 ? `${id}-option-${matches[activeIndex].id}` : undefined

  function pick(project: SearchableProject) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    onPick(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setOpen(true)
        if (matches.length) setActiveIndex((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        setOpen(true)
        if (matches.length)
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter':
        if (showList) {
          const target = activeIndex >= 0 ? matches[activeIndex] : matches.length === 1 ? matches[0] : undefined
          if (target) {
            event.preventDefault()
            pick(target)
          }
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

  let status = ''
  if (expanded) {
    status =
      matches.length === 0
        ? 'No matching projects'
        : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}. Use the up and down arrow keys to choose.`
  }

  return (
    <div className="search">
      <label htmlFor={inputId}>Search projects</label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={activeOption}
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
      <ul id={listId} role="listbox" aria-label="Matching projects" className="suggestions" hidden={!showList}>
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={`${id}-option-${project.id}`}
            role="option"
            aria-selected={index === activeIndex}
            className="suggestion"
            // Keep focus in the input so blur doesn't close the list before the click lands.
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => pick(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {expanded && matches.length === 0 && (
        <p className="no-matches">No matching projects</p>
      )}
      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  )
}
