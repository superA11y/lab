import { useEffect, useId, useState, type KeyboardEvent } from 'react'

export interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onPick: (project: SearchableProject) => void
}

// Combobox with listbox popup, following the WAI-ARIA APG pattern.
// Focus stays in the input; the active option is tracked with
// aria-activedescendant and shown with a visible highlight.
function ProjectSearch({ projects, onPick }: ProjectSearchProps) {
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
  const showList = open && trimmed !== ''
  const activeProject = showList ? matches[activeIndex] : undefined
  const activeOptionId = activeProject ? optionId(activeProject.id) : undefined

  // Keep the active option scrolled into view in long lists.
  useEffect(() => {
    if (activeOptionId) {
      document
        .getElementById(activeOptionId)
        ?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeOptionId])

  function pick(project: SearchableProject) {
    setQuery(project.name)
    setOpen(false)
    setActiveIndex(-1)
    onPick(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()
        if (!showList) {
          setOpen(true)
          setActiveIndex(0)
        } else if (matches.length) {
          setActiveIndex((i) => (i + 1) % matches.length)
        }
        break
      }
      case 'ArrowUp': {
        event.preventDefault()
        if (!showList) {
          setOpen(true)
          setActiveIndex(matches.length - 1)
        } else if (matches.length) {
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1))
        }
        break
      }
      case 'Enter': {
        if (activeProject) {
          event.preventDefault()
          pick(activeProject)
        }
        break
      }
      case 'Escape': {
        if (showList) {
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
  }

  const status = !trimmed
    ? ''
    : matches.length === 0
      ? 'No matching projects'
      : `${matches.length} matching ${matches.length === 1 ? 'project' : 'projects'}`

  return (
    <div className="search">
      <label className="search-label" htmlFor={inputId}>
        Search projects
      </label>
      <div className="search-field">
        <input
          id={inputId}
          className="search-input"
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showList && matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeOptionId}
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
          className="search-list"
          role="listbox"
          aria-label="Matching projects"
          hidden={!showList || matches.length === 0}
        >
          {matches.map((project, index) => (
            <li
              key={project.id}
              id={optionId(project.id)}
              className="search-option"
              role="option"
              aria-selected={index === activeIndex}
              // Keep focus in the input so the blur handler doesn't
              // close the list before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(project)}
              onMouseMove={() => setActiveIndex(index)}
            >
              {project.name}
            </li>
          ))}
        </ul>
        {showList && matches.length === 0 && (
          <p className="search-empty">No matching projects</p>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {showList ? status : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
