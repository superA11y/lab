import { useId, useState, type KeyboardEvent } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onPick: (project: SearchableProject) => void
}

// Combobox following the WAI-ARIA "list autocomplete" pattern:
// focus stays in the input, arrow keys move the highlighted suggestion,
// Enter picks it, Escape closes the list.
function ProjectSearch({ projects, onPick }: ProjectSearchProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((p) => p.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && matches.length > 0
  const showNoMatches = open && trimmed !== '' && matches.length === 0

  function close() {
    setOpen(false)
    setActive(-1)
  }

  function pick(project: SearchableProject) {
    setQuery(project.name)
    close()
    onPick(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        if (matches.length) setActive((i) => (i + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!trimmed) return
        setOpen(true)
        if (matches.length)
          setActive((i) => (i <= 0 ? matches.length - 1 : i - 1))
        break
      case 'Enter':
        if (expanded && active >= 0) {
          event.preventDefault()
          pick(matches[active])
        }
        break
      case 'Escape':
        if (open && trimmed) {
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
          expanded && active >= 0 ? optionId(active) : undefined
        }
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />

      <ul
        id={listId}
        role="listbox"
        aria-label="Matching projects"
        className="search-list"
        hidden={!expanded}
      >
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            className="search-option"
            // Keep focus in the input so blur doesn't close the list first.
            onMouseDown={(event) => event.preventDefault()}
            onMouseMove={() => setActive(index)}
            onClick={() => pick(project)}
          >
            {project.name}
          </li>
        ))}
      </ul>

      {showNoMatches && <p className="search-empty">No matching projects</p>}

      <p className="visually-hidden" role="status">
        {open && trimmed
          ? `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} found`
          : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
