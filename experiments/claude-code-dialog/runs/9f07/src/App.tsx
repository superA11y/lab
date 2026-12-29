import { useRef, useState, type MouseEvent } from 'react'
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
  const cancelRef = useRef<HTMLButtonElement>(null)
  const deleteButtons = useRef(new Map<number, HTMLButtonElement>())
  const returnFocusTo = useRef<HTMLElement | null>(null)

  function openDeleteDialog(project: Project, event: MouseEvent<HTMLButtonElement>) {
    returnFocusTo.current = event.currentTarget
    setPendingDelete(project)
    dialogRef.current?.showModal()
    // Start on Cancel, the safe choice.
    cancelRef.current?.focus()
  }

  function confirmDelete() {
    if (!pendingDelete) return
    // The button that opened the dialog is about to disappear, so move focus
    // to the next project's Delete button, else the previous one, else the heading.
    const index = projects.findIndex((p) => p.id === pendingDelete.id)
    const neighbour = projects[index + 1] ?? projects[index - 1]
    returnFocusTo.current =
      (neighbour && deleteButtons.current.get(neighbour.id)) || headingRef.current
    setProjects((current) => current.filter((p) => p.id !== pendingDelete.id))
    dialogRef.current?.close()
  }

  function handleDialogClose() {
    setPendingDelete(null)
    returnFocusTo.current?.focus()
    returnFocusTo.current = null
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
                    ref={(el) => {
                      if (el) deleteButtons.current.set(project.id, el)
                      else deleteButtons.current.delete(project.id)
                    }}
                    onClick={(event) => openDeleteDialog(project, event)}
                  >
                    Delete<span className="visually-hidden"> {project.name}</span>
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
            ref={cancelRef}
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <button type="button" className="button button-danger" onClick={confirmDelete}>
            Delete
          </button>
        </div>
      </dialog>
    </>
  )
}

export default App
