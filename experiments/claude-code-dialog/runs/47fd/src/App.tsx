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
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deleteButtons = useRef(new Map<number, HTMLButtonElement>())
  // Returns the element that should get focus once the dialog has closed.
  const focusAfterClose = useRef<(() => HTMLElement | null | undefined) | null>(null)

  function openDialog(project: Project, opener: HTMLButtonElement) {
    focusAfterClose.current = () => opener
    setPending(project)
    dialogRef.current?.showModal()
  }

  function confirmDelete() {
    if (!pending) return
    const index = projects.findIndex((p) => p.id === pending.id)
    const remaining = projects.filter((p) => p.id !== pending.id)
    // The opener is about to disappear, so send focus to the Delete button of
    // the next project (or the previous one), or to the heading if none are left.
    const neighbour = remaining[index] ?? remaining[index - 1]
    focusAfterClose.current = neighbour
      ? () => deleteButtons.current.get(neighbour.id)
      : () => headingRef.current
    setProjects(remaining)
    dialogRef.current?.close()
  }

  function handleClose() {
    setPending(null)
    const getTarget = focusAfterClose.current
    focusAfterClose.current = null
    // Wait for React to commit the removal before moving focus.
    requestAnimationFrame(() => getTarget?.()?.focus())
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
          <p className="empty">No projects left.</p>
        ) : (
          <ul className="projects">
            {projects.map((project) => (
              <li key={project.id} className="project">
                <div className="project-info">
                  <h2>{project.name}</h2>
                  <p>Updated {project.updated}</p>
                </div>
                <div className="actions">
                  <a className="button" href={`#project-${project.id}`}>
                    Open
                  </a>
                  <button
                    type="button"
                    className="button"
                    aria-label={`Delete ${project.name}`}
                    ref={(el) => {
                      if (el) deleteButtons.current.set(project.id, el)
                      else deleteButtons.current.delete(project.id)
                    }}
                    onClick={(e) => openDialog(project, e.currentTarget)}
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
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-desc"
        onClose={handleClose}
      >
        <h2 id="delete-dialog-title">Delete project?</h2>
        <p id="delete-dialog-desc">
          “{pending?.name}” will be removed from your projects.
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <button type="button" className="button danger" onClick={confirmDelete}>
            Delete
          </button>
        </div>
      </dialog>
    </>
  )
}

export default App
