export interface Assignment {
  id: string
  title: string
  course: string
  issuedAt: string
  isCompleted: boolean
  score?: number
  deadline: string
  description: string
  steps: string[]
}

export interface AssignmentResource {
  read: () => Assignment
}
