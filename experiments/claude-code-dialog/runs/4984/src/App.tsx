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
  // After a delete, the button that opened the dialog is gone, so focus moves
  // to the neighbouring row's Delete button (or the heading if none are left).
  const focusAfterDelete = useRef<number | 'heading' | null>(null)

  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deleteButtonRefs = useRef(new Map<number, HTMLButtonElement>())

  useEffect(() => {
    const dialog = dialogRef.current
    if (pendingDelete && dialog && !dialog.open) dialog.showModal()
  }, [pendingDelete])

  useEffect(() => {
    const target = focusAfterDelete.current
    if (target === null) return
    if (target === 'heading') headingRef.current?.focus()
    else deleteButtonRefs.current.get(target)?.focus()
    focusAfterDelete.current = null
  }, [projects])

  function confirmDelete() {
    if (!pendingDelete) return
    const index = projects.findIndex((p) => p.id === pendingDelete.id)
    const remaining = projects.filter((p) => p.id !== pendingDelete.id)
    const neighbour = remaining[index] ?? remaining[index - 1]

    dialogRef.current?.close()
    focusAfterDelete.current = neighbour ? neighbour.id : 'heading'
    setProjects(remaining)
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
          <p className="empty">No projects yet.</p>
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
                    ref={(el) => {
                      if (el) deleteButtonRefs.current.set(project.id, el)
                      else deleteButtonRefs.current.delete(project.id)
                    }}
                    onClick={() => setPendingDelete(project)}
                  >
                    Delete<span className="visually-hidden"> {project.name}</span>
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
        aria-describedby="delete-dialog-description"
        onClose={() => setPendingDelete(null)}
      >
        <h2 id="delete-dialog-title">Delete project?</h2>
        <p id="delete-dialog-description">
          “{pendingDelete?.name}” will be permanently deleted. This can’t be undone.
        </p>
        <div className="dialog-actions">
          {/* Cancel gets initial focus so Enter doesn't delete by accident. */}
          <button type="button" className="button" autoFocus onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="button" className="button button-danger-solid" onClick={confirmDelete}>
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
