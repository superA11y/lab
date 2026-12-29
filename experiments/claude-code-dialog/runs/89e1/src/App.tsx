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
  // Where focus should land once the dialog has closed.
  const focusAfterClose = useRef<number | 'heading' | null>(null)

  function openDeleteDialog(project: Project) {
    setPendingDelete(project)
    focusAfterClose.current = project.id
    dialogRef.current?.showModal()
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const index = projects.findIndex((p) => p.id === pendingDelete.id)
    const remaining = projects.filter((p) => p.id !== pendingDelete.id)
    // The opener is about to disappear, so move focus to a neighbour's
    // Delete button, or to the heading when the list is empty.
    const neighbour = remaining[index] ?? remaining[index - 1]
    focusAfterClose.current = neighbour ? neighbour.id : 'heading'
    setProjects(remaining)
    dialogRef.current?.close()
  }

  function handleDialogClose() {
    setPendingDelete(null)
    const target = focusAfterClose.current
    focusAfterClose.current = null
    // Wait for React to commit the removal before moving focus.
    requestAnimationFrame(() => {
      if (target === 'heading') headingRef.current?.focus()
      else if (target !== null) deleteButtons.current.get(target)?.focus()
    })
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
    </>
  )
}

export default App
