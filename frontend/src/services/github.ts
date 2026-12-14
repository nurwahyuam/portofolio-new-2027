const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export interface GhDay { date: string; count: number; level: number }
export interface GitHubData { username: string; profileUrl: string; total: number; days: GhDay[] }

export async function fetchGitHub(): Promise<GitHubData | null> {
  const res = await fetch(`${BASE}/github`)
  if (!res.ok) throw new Error('GitHub unavailable')
  const json = await res.json()
  return json.data ?? null
}
