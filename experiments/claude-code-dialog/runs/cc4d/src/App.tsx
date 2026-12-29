import { useEffect, useRef, useState } from 'react'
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
  const deletedRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (pendingDelete && dialog && !dialog.open) {
      dialog.showModal()
    }
  }, [pendingDelete])

  function handleClose() {
    setPendingDelete(null)
    // The trigger button no longer exists after a delete, so the browser
    // can't return focus to it. Move focus to the list heading instead.
    if (deletedRef.current) {
      deletedRef.current = false
      headingRef.current?.focus()
    }
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const id = pendingDelete.id
    setProjects((current) => current.filter((p) => p.id !== id))
    deletedRef.current = true
    dialogRef.current?.close()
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
                    onClick={() => setPendingDelete(project)}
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
        onClose={handleClose}
      >
        {pendingDelete && (
          <>
            <h2 id="delete-dialog-title">Delete project?</h2>
            <p id="delete-dialog-desc">
              “{pendingDelete.name}” will be permanently deleted.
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
          </>
        )}
      </dialog>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>
    </>
  )
}

export default App
