import { useEffect, useId, useState } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onPick: (project: SearchableProject) => void
}

export function ProjectSearch({ projects, onPick }: ProjectSearchProps) {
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
  const expanded = open && trimmed.length > 0

  // Keep the keyboard-highlighted option visible in long lists.
  useEffect(() => {
    if (!expanded || activeIndex < 0) return
    document
      .getElementById(`${id}-option-${activeIndex}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [id, activeIndex, expanded])

  function pick(project: SearchableProject) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    onPick(project)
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
          pick(matches[activeIndex])
        }
        break
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          setOpen(false)
          setActiveIndex(-1)
        } else if (query) {
          setQuery('')
        }
        break
    }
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
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="search-option"
            // Keep focus in the field so the click lands before blur closes the list.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(project)}
            onMouseMove={() => setActiveIndex(index)}
          >
            {project.name}
          </li>
        ))}
      </ul>
      {expanded && matches.length === 0 && (
        <p className="search-empty">No matching projects</p>
      )}
      <p className="visually-hidden" role="status">
        {expanded
          ? `${matches.length} ${matches.length === 1 ? 'suggestion' : 'suggestions'}`
          : ''}
      </p>
    </div>
  )
}
