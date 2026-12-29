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

interface ConfirmDeleteDialogProps {
  project: Project | null
  onCancel: () => void
  onConfirm: () => void
}

function ConfirmDeleteDialog({ project, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (project && !dialog.open) dialog.showModal()
    if (!project && dialog.open) dialog.close()
  }, [project])

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
      // Fires on Escape as well as on close(); keep React state in sync.
      onClose={() => {
        if (project) onCancel()
      }}
    >
      {project && (
        <>
          <h2 id="delete-dialog-title">Delete project?</h2>
          <p id="delete-dialog-description">
            “{project.name}” will be permanently deleted. This can’t be undone.
          </p>
          <div className="dialog-actions">
            {/* Focus the safe choice first for a destructive action. */}
            <button type="button" className="button" onClick={onCancel} autoFocus>
              Cancel
            </button>
            <button type="button" className="button button-danger" onClick={onConfirm}>
              Delete
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}

function App() {
  const [projects, setProjects] = useState(initialProjects)
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const confirmDelete = () => {
    if (!pendingDelete) return
    setProjects((current) => current.filter((p) => p.id !== pendingDelete.id))
    setPendingDelete(null)
    // The button that opened the dialog no longer exists, so move focus
    // to a stable place instead of letting it fall back to <body>.
    requestAnimationFrame(() => headingRef.current?.focus())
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
                <div className="project-actions">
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

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>

      <ConfirmDeleteDialog
        project={pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  )
}

export default App
