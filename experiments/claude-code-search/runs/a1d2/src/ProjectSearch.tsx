import { useId, useState } from 'react'
import { projectHref, type Project } from './projects'

interface ProjectSearchProps {
  projects: Project[]
}

function ProjectSearch({ projects }: ProjectSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listboxId = useId()
  const optionId = (index: number) => `${listboxId}-option-${index}`

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? projects.filter((project) => project.name.toLowerCase().includes(trimmed))
    : []
  const expanded = open && trimmed !== ''

  function openProject(project: Project) {
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    window.location.hash = projectHref(project)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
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
        if (!expanded) return
        const project = matches[activeIndex] ?? (matches.length === 1 ? matches[0] : undefined)
        if (project) {
          event.preventDefault()
          openProject(project)
        }
        break
      }
      case 'Escape':
        if (expanded) {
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
      <label className="search-label" htmlFor={`${listboxId}-input`}>
        Search projects
      </label>
      <input
        id={`${listboxId}-input`}
        className="search-input"
        type="search"
        role="combobox"
        autoComplete="off"
        placeholder="Search projects"
        aria-expanded={expanded}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />
      <ul id={listboxId} className="suggestions" role="listbox" hidden={!expanded}>
        {matches.map((project, index) => (
          <li
            key={project.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="suggestion"
            // Keep focus in the input so blur doesn't close the list before the click lands.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => openProject(project)}
          >
            {project.name}
          </li>
        ))}
        {matches.length === 0 && (
          <li className="suggestion-empty" role="presentation">
            No matching projects
          </li>
        )}
      </ul>
    </div>
  )
}

export default ProjectSearch
