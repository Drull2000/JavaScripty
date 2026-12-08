export interface UserProfile {
  fullName: string
  email: string
  phones: { value: string }[]
  languages: { value: string; label: string }[]
  specialty: string
  isOnline: boolean
}
