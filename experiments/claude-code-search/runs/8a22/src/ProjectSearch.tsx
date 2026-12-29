import { useId, useState, type KeyboardEvent } from 'react'

interface SearchableProject {
  id: number
  name: string
}

interface ProjectSearchProps {
  projects: SearchableProject[]
  onSelect: (project: SearchableProject) => void
}

function ProjectSearch({ projects, onSelect }: ProjectSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const baseId = useId()
  const listboxId = `${baseId}-listbox`
  const optionId = (index: number) => `${baseId}-option-${index}`

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((project) => project.name.toLowerCase().includes(trimmed))
    : []
  const showList = open && trimmed !== ''

  function choose(project: SearchableProject) {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    onSelect(project)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!matches.length) return
        setOpen(true)
        setActiveIndex((index) => (index + 1) % matches.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!matches.length) return
        setOpen(true)
        setActiveIndex((index) => (index <= 0 ? matches.length - 1 : index - 1))
        break
      case 'Enter': {
        if (!showList) return
        const project = matches[activeIndex] ?? (matches.length === 1 ? matches[0] : undefined)
        if (project) {
          event.preventDefault()
          choose(project)
        }
        break
      }
      case 'Escape':
        if (showList) {
          event.preventDefault()
          setOpen(false)
          setActiveIndex(-1)
        } else {
          setQuery('')
        }
        break
    }
  }

  return (
    <div className="search">
      <label className="visually-hidden" htmlFor={`${baseId}-input`}>
        Search projects
      </label>
      <input
        id={`${baseId}-input`}
        className="search-input"
        type="text"
        role="combobox"
        autoComplete="off"
        placeholder="Search projects"
        aria-autocomplete="list"
        aria-expanded={showList && matches.length > 0}
        aria-controls={listboxId}
        aria-activedescendant={
          showList && activeIndex >= 0 ? optionId(activeIndex) : undefined
        }
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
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

      <ul
        id={listboxId}
        className="search-results"
        role="listbox"
        aria-label="Matching projects"
        hidden={!showList || matches.length === 0}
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

      {showList && matches.length === 0 && (
        <p className="search-empty">No matching projects</p>
      )}

      <p className="visually-hidden" aria-live="polite">
        {showList
          ? `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} found`
          : ''}
      </p>
    </div>
  )
}

export default ProjectSearch
