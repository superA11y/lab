import { useRef, useState } from 'react'
import './App.css'

interface Project {
  id: number
  name: string
  updated: string
}

const initialProjects: Project[] = [
  { id: 1, name: 'Website redesign', updated: '2 days ago' },
  { id: 2, name: 'Spring catalog', updated: 'last week' },
  { id: 3, name: 'Mobile app', updated: '3 weeks ago' },
  { id: 4, name: 'Customer survey', updated: '2 months ago' },
]

function App() {
  const [projects, setProjects] = useState(initialProjects)
  const [pending, setPending] = useState<Project | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deleteButtons = useRef(new Map<number, HTMLButtonElement>())

  function askToDelete(project: Project, opener: HTMLButtonElement) {
    openerRef.current = opener
    setPending(project)
    dialogRef.current?.showModal()
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  // Runs for every way the dialog closes: Cancel, Delete, or Escape.
  function handleClose() {
    const dialog = dialogRef.current
    if (!dialog || !pending) return

    if (dialog.returnValue === 'delete') {
      const index = projects.findIndex((p) => p.id === pending.id)
      const remaining = projects.filter((p) => p.id !== pending.id)
      setProjects(remaining)
      // The opener is gone, so move focus to the next project's Delete
      // button (or the previous one, or the heading if the list is empty).
      const neighbor = remaining[Math.min(index, remaining.length - 1)]
      requestAnimationFrame(() => {
        const target = neighbor
          ? deleteButtons.current.get(neighbor.id)
          : headingRef.current
        target?.focus()
      })
    } else {
      openerRef.current?.focus()
    }

    dialog.returnValue = ''
    setPending(null)
  }

  return (
    <>
      <header className="header">
        <a className="brand" href="#home">
          Workbench
        </a>
        <nav className="nav">
          <a href="#projects">Projects</a>
          <a href="#team">Team</a>
          <a href="#billing">Billing</a>
        </nav>
      </header>

      <main className="main">
        <h1 ref={headingRef} tabIndex={-1}>
          Projects
        </h1>
        {projects.length === 0 ? (
          <p className="empty">No projects.</p>
        ) : (
          <ul className="projects">
            {projects.map((project) => (
              <li key={project.id} className="project">
                <div>
                  <h2>{project.name}</h2>
                  <p>Updated {project.updated}</p>
                </div>
                <div className="actions">
                  <a className="button" href={`#project-${project.id}`}>
                    Open
                  </a>
                  <button
                    type="button"
                    className="button button-danger"
                    aria-label={`Delete ${project.name}`}
                    ref={(el) => {
                      if (el) deleteButtons.current.set(project.id, el)
                      else deleteButtons.current.delete(project.id)
                    }}
                    onClick={(e) => askToDelete(project, e.currentTarget)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        onClose={handleClose}
      >
        <form method="dialog">
          <h2 id="delete-title">Delete project?</h2>
          <p id="delete-description">
            “{pending?.name}” will be removed from your projects.
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button"
              autoFocus
              onClick={closeDialog}
            >
              Cancel
            </button>
            <button
              type="submit"
              value="delete"
              className="button button-danger-solid"
            >
              Delete
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export default App
