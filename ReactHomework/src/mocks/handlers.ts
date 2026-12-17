import { http, HttpResponse } from 'msw'
import type { UserProfile } from '@/entities/profile/model/types'

const profile: UserProfile = {
  fullName: 'Ваше Імʼя',
  email: '',
  phones: [{ value: '' }],
  languages: [],
  specialty: 'React Developer',
  isOnline: true,
}

const mockUser = {
  id: 'student-1',
  fullName: profile.fullName,
  email: 'student@example.com',
}

const assignmentStatuses: Record<string, boolean> = {}
const moduleStatuses = new Map<string, boolean>()

export const handlers = [
  http.patch('*/api/courses/:courseId/toggle-module', ({ params }) => {
    const courseId = String(params.courseId)
    const completed = !moduleStatuses.get(courseId)
    moduleStatuses.set(courseId, completed)

    return HttpResponse.json({ courseId, completed })
  }),
  http.get('*/api/me', () => HttpResponse.json({ user: mockUser })),
  http.post('*/api/login', () => HttpResponse.json({
    token: 'mock-token',
    user: mockUser,
  })),
  http.get('*/api/profile', () => HttpResponse.json({ profile })),
  http.post('*/api/update-profile', async ({ request }) => {
    const updatedProfile = await request.json() as UserProfile
    Object.assign(profile, updatedProfile)
    return HttpResponse.json({ profile })
  }),
  http.get('*/api/assignments/statuses', () => HttpResponse.json({
    statuses: assignmentStatuses,
  })),
  http.patch('*/api/assignments/:assignmentId/status', async ({ params, request }) => {
    const body = await request.json() as { isCompleted?: unknown }
    if (typeof body.isCompleted !== 'boolean') {
      return HttpResponse.json({ error: 'Поле isCompleted має бути boolean' }, { status: 400 })
    }

    const assignmentId = String(params.assignmentId)
    assignmentStatuses[assignmentId] = body.isCompleted
    return HttpResponse.json({
      assignment: { id: assignmentId, isCompleted: body.isCompleted },
    })
  }),
  http.patch('*/api/courses/:courseId/modules/:moduleIndex', async ({ params, request }) => {
    const body = await request.json() as { completed?: unknown }
    if (typeof body.completed !== 'boolean') {
      return HttpResponse.json({ error: 'Поле completed має бути boolean' }, { status: 400 })
    }

    const courseId = String(params.courseId)
    const moduleIndex = Number(params.moduleIndex)
    return HttpResponse.json({ courseId, moduleIndex, completed: body.completed })
  }),
]
