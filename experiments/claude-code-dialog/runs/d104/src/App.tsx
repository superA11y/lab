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
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deleteButtons = useRef(new Map<number, HTMLButtonElement>())
  // Where focus should go once the dialog closes.
  const focusAfterClose = useRef<HTMLElement | null>(null)

  function openDeleteDialog(project: Project) {
    setPendingDelete(project)
    focusAfterClose.current = deleteButtons.current.get(project.id) ?? null
    dialogRef.current?.showModal()
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const index = projects.findIndex((p) => p.id === pendingDelete.id)
    const remaining = projects.filter((p) => p.id !== pendingDelete.id)
    // The opener is about to disappear, so focus the next project's Delete
    // button (or the previous one), falling back to the page heading.
    const neighbour = remaining[index] ?? remaining[index - 1]
    focusAfterClose.current = neighbour
      ? (deleteButtons.current.get(neighbour.id) ?? null)
      : headingRef.current
    setProjects(remaining)
    dialogRef.current?.close()
  }

  function handleDialogClose() {
    setPendingDelete(null)
    focusAfterClose.current?.focus()
    focusAfterClose.current = null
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
                    className="button"
                    aria-label={`Delete ${project.name}`}
                    ref={(el) => {
                      if (el) deleteButtons.current.set(project.id, el)
                      else deleteButtons.current.delete(project.id)
                    }}
                    onClick={() => openDeleteDialog(project)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-desc"
        onClose={handleDialogClose}
      >
        <h2 id="delete-dialog-title">Delete project?</h2>
        <p id="delete-dialog-desc">
          “{pendingDelete?.name}” will be removed from your projects.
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
          <button
            type="button"
            className="button button-danger"
            onClick={confirmDelete}
          >
            Delete
          </button>
        </div>
      </dialog>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>
    </>
  )
}

export default App
