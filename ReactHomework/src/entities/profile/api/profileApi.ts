import { fetchJson } from '@/shared/api'
import type { UserProfile } from '../model/types'

export async function getUserProfile(): Promise<UserProfile> {
  const { response, data: result } = await fetchJson('/api/profile')

  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
      ? result.error
      : 'Не вдалося завантажити профіль'
    throw new Error(message)
  }

  if (typeof result !== 'object' || result === null || !('profile' in result)) {
    throw new Error('Сервер повернув некоректні дані профілю')
  }

  return result.profile as UserProfile
}

export async function updateUserProfile(profile: UserProfile): Promise<UserProfile> {
  const { response, data: result } = await fetchJson('/api/update-profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  })

  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
      ? result.error
      : 'Не вдалося зберегти профіль'
    throw new Error(message)
  }

  if (typeof result !== 'object' || result === null || !('profile' in result)) {
    throw new Error('Сервер повернув некоректні дані профілю')
  }

  return result.profile as UserProfile
}
