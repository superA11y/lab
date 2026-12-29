import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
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

  function openDeleteDialog(project: Project) {
    setPendingDelete(project)
    dialogRef.current?.showModal()
  }

  function handleDialogClose() {
    const dialog = dialogRef.current
    const project = pendingDelete
    setPendingDelete(null)
    if (!dialog || !project) return

    if (dialog.returnValue === 'delete') {
      const index = projects.findIndex((p) => p.id === project.id)
      const remaining = projects.filter((p) => p.id !== project.id)
      flushSync(() => setProjects(remaining))
      // The opener is gone, so focus the next project's Delete button,
      // or the previous one, or the page heading if the list is empty.
      const next = remaining[index] ?? remaining[index - 1]
      const target = next ? deleteButtonRefs.current.get(next.id) : headingRef.current
      target?.focus()
    } else {
      deleteButtonRefs.current.get(project.id)?.focus()
    }
    dialog.returnValue = ''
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
                <div className="project-actions">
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

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        onClose={handleDialogClose}
      >
        <form method="dialog">
          <h2 id="delete-dialog-title">Delete project?</h2>
          <p id="delete-dialog-description">
            <strong>{pendingDelete?.name}</strong> will be removed from your projects.
          </p>
          <div className="dialog-actions">
            <button type="submit" value="cancel" className="button" autoFocus>
              Cancel
            </button>
            <button type="submit" value="delete" className="button button-danger-solid">
              Delete
            </button>
          </div>
        </form>
      </dialog>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>
    </>
  )
}

export default App
