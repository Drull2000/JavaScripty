import { fetchJson } from '@/shared/api'

export async function updateCourseModuleStatus(courseId: string, moduleIndex: number): Promise<void> {
  const { response, data: result } = await fetchJson(
    `/api/courses/${encodeURIComponent(courseId)}/modules/${moduleIndex}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    },
  )

  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
      ? result.error
      : 'Не вдалося оновити статус модуля'
    throw new Error(message)
  }
}
