import type { Course } from './types'

export function selectCoursesByTitle(courses: Course[], query: string): Course[] {
  const normalizedQuery = query.toLowerCase()
  return courses.filter((course) => course.title.toLowerCase().includes(normalizedQuery))
}
