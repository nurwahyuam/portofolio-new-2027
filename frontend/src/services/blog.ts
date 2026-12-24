import { ApiError, NETWORK_ERROR } from './errors'
import { currentLang, localeOf } from '../i18n/LangContext'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export interface Post {
  id: number; slug: string; title: string; excerpt: string; content?: string; coverUrl: string
  tags: string[]; published: boolean; createdAt: string; updatedAt: string
}

async function get<T>(path: string): Promise<T> {
  let res: Response
  try { res = await fetch(BASE + path) } catch { throw new ApiError(NETWORK_ERROR, 'network') }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(json.error ?? `Request failed (${res.status})`, json.code)
  return json.data as T
}

export const fetchPosts = () => get<Post[]>('/posts')
export const fetchPost = (slug: string) => get<Post>(`/posts/${encodeURIComponent(slug)}`)
// Uses the active site language, so callers re-render with the language switch (they call useLang).
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(localeOf(currentLang()), { year: 'numeric', month: 'short', day: 'numeric' })
