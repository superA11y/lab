import { useState } from 'react'
import './App.css'
import { ProjectSearch } from './ProjectSearch'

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
  const [projects] = useState(initialProjects)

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
        <h1>Projects</h1>
        <ProjectSearch
          projects={projects}
          onOpen={(project) => {
            window.location.hash = `project-${project.id}`
          }}
        />
        <ul className="projects">
          {projects.map((project) => (
            <li key={project.id} className="project">
              <div>
                <h2>{project.name}</h2>
                <p>Updated {project.updated}</p>
              </div>
              <a className="button" href={`#project-${project.id}`}>
                Open
              </a>
            </li>
          ))}
        </ul>
      </main>

      <footer className="footer">
        <a href="#help">Help</a>
        <a href="#status">Status</a>
      </footer>
    </>
  )
}

export default App
