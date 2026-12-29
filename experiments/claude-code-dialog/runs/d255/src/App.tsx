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
  const [pending, setPending] = useState<Project | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deleteButtons = useRef(new Map<number, HTMLButtonElement>())
  // After a delete, the button that opened the dialog is gone, so focus
  // moves to a neighbouring Delete button (or the heading if none are left).
  const focusAfterDelete = useRef<number | 'heading' | null>(null)

  useEffect(() => {
    const target = focusAfterDelete.current
    if (target === null) return
    focusAfterDelete.current = null
    if (target === 'heading') headingRef.current?.focus()
    else deleteButtons.current.get(target)?.focus()
  }, [projects])

  function openDialog(project: Project) {
    setPending(project)
    dialogRef.current?.showModal()
  }

  function confirmDelete() {
    if (!pending) return
    const index = projects.findIndex((p) => p.id === pending.id)
    const remaining = projects.filter((p) => p.id !== pending.id)
    const neighbour = remaining[index] ?? remaining[index - 1]
    focusAfterDelete.current = neighbour ? neighbour.id : 'heading'
    dialogRef.current?.close()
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
                    onClick={() => openDialog(project)}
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
        onClose={() => setPending(null)}
      >
        <h2 id="delete-dialog-title">Delete {pending?.name}?</h2>
        <p>This project will be removed from the list.</p>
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
    </>
  )
}

export default App
