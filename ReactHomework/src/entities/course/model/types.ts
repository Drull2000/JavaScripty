export interface Course {
  id: string
  title: string
  completedLessons: number
  totalLessons: number
  teacher: string
  credits: number
  description?: string
}

export interface Module {
  name: string
  isCompleted: boolean
}

export interface CourseDetails {
  id: string
  title: string
  description: string
  teacher: string
  modules: Module[]
  completedModules: number
}
