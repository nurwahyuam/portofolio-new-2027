import type { ContactPayload, Experience, Profile, Project, Skill } from '../types'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(BASE + path, init)
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running.')
  }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`)
  return json.data as T
}

export const api = {
  profile: () => req<Profile>('/profile'),
  projects: () => req<Project[]>('/projects'),
  project: (slug: string) => req<Project>(`/projects/${encodeURIComponent(slug)}`),
  skills: () => req<Skill[]>('/skills'),
  experiences: () => req<Experience[]>('/experiences'),
  contact: (b: ContactPayload) =>
    req<string>('/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }),
}
