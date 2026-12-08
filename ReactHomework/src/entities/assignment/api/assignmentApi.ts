import { fetchJson } from '@/shared/api'
import { assignments } from '../model/fixtures'
import type { Assignment, AssignmentResource } from '../model/types'

export async function getAssignments(): Promise<Assignment[]> {
  const { response, data: result } = await fetchJson('/api/assignments/statuses')

  if (!response.ok || typeof result !== 'object' || result === null || !('statuses' in result)) {
    throw new Error('Не вдалося завантажити статуси завдань')
  }

  const statuses = result.statuses
  if (typeof statuses !== 'object' || statuses === null || Array.isArray(statuses)) {
    throw new Error('Сервер повернув некоректні статуси завдань')
  }
  const statusRecord = statuses as Record<string, unknown>

  return assignments.map((assignment) => ({
    ...assignment,
    isCompleted: assignment.id in statusRecord && typeof statusRecord[assignment.id] === 'boolean'
      ? statusRecord[assignment.id] as boolean
      : assignment.isCompleted,
  }))
}

export function getAssignmentById(id: string): Promise<Assignment> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      const assignment = assignments.find((item) => item.id === id)
      if (assignment) {
        resolve(assignment)
      } else {
        reject(new Error('Завдання не знайдено'))
      }
    }, 450)
  })
}

export function executeAssignment(id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (!assignments.some((item) => item.id === id)) {
        reject(new Error('Завдання не знайдено'))
        return
      }

      if (Math.random() < 0.05) {
        reject(new Error('Не вдалося зберегти результат. Спробуйте ще раз.'))
        return
      }

      resolve()
    }, 650)
  })
}

export async function updateAssignmentStatus(id: string, isCompleted: boolean): Promise<Assignment> {
  const { response, data: result } = await fetchJson(`/api/assignments/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isCompleted }),
  })

  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
      ? result.error
      : 'Не вдалося оновити статус завдання'
    throw new Error(message)
  }

  if (typeof result !== 'object' || result === null || !('assignment' in result)) {
    throw new Error('Сервер повернув некоректний статус завдання')
  }

  return result.assignment as Assignment
}

const assignmentResources = new Map<string, AssignmentResource>()

export function getAssignmentResource(id: string): AssignmentResource {
  const cachedResource = assignmentResources.get(id)
  if (cachedResource) return cachedResource

  let status: 'pending' | 'success' | 'error' = 'pending'
  let result: Assignment
  let error: unknown
  const promise = getAssignmentById(id).then(
    (data) => {
      status = 'success'
      result = data
    },
    (reason: unknown) => {
      status = 'error'
      error = reason
    },
  )

  const resource: AssignmentResource = {
    read: () => {
      if (status === 'pending') throw promise
      if (status === 'error') throw error
      return result
    },
  }

  assignmentResources.set(id, resource)
  return resource
}
