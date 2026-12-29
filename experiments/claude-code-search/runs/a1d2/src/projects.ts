export interface Project {
  id: number
  name: string
  updated: string
}

export function projectHref(project: Project) {
  return `#project-${project.id}`
}
