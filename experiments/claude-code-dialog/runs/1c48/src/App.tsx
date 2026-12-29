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
  const deleteButtonRefs = useRef(new Map<number, HTMLButtonElement>())
  // Which project's Delete button gets focus when the dialog closes;
  // null means the page heading (used when the list becomes empty).
  const focusAfterCloseRef = useRef<number | null>(null)

  function openDeleteDialog(project: Project) {
    setPendingDelete(project)
    focusAfterCloseRef.current = project.id
    dialogRef.current?.showModal()
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const index = projects.findIndex((p) => p.id === pendingDelete.id)
    const remaining = projects.filter((p) => p.id !== pendingDelete.id)
    // The opener is going away, so focus the project that takes its place,
    // or the one before it.
    const neighbor = remaining[index] ?? remaining[index - 1]
    focusAfterCloseRef.current = neighbor?.id ?? null
    setProjects(remaining)
    dialogRef.current?.close()
  }

  // Runs for Cancel, Delete and Escape alike.
  function handleDialogClose() {
    const id = focusAfterCloseRef.current
    const target =
      id === null ? headingRef.current : deleteButtonRefs.current.get(id)
    setPendingDelete(null)
    target?.focus()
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
                      if (el) deleteButtonRefs.current.set(project.id, el)
                      else deleteButtonRefs.current.delete(project.id)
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

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        onClose={handleDialogClose}
      >
        <h2 id="delete-dialog-title">Delete project?</h2>
        <p id="delete-dialog-description">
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
            className="button button-danger-solid"
            onClick={confirmDelete}
          >
            Delete
          </button>
        </div>
      </dialog>
    </>
  )
}

export default App
