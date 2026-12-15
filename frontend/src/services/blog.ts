const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export interface Post {
  id: number; slug: string; title: string; excerpt: string; content?: string; coverUrl: string
  tags: string[]; published: boolean; createdAt: string; updatedAt: string
}

async function get<T>(path: string): Promise<T> {
  let res: Response
  try { res = await fetch(BASE + path) } catch { throw new Error('Cannot reach the server. Make sure the backend is running.') }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`)
  return json.data as T
}

export const fetchPosts = () => get<Post[]>('/posts')
export const fetchPost = (slug: string) => get<Post>(`/posts/${encodeURIComponent(slug)}`)
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })
