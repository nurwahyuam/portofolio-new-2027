const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1') + '/admin'
const KEY = 'admin_token'

export const token = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
const setToken = (t: string | null) => {
  try { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY) } catch { /* storage unavailable */ }
}
export const logout = () => setToken(null)

export async function call<T = unknown>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const t = token()
  if (auth && t) headers.Authorization = `Bearer ${t}`
  let res: Response
  try {
    res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
  }
  if (res.status === 401 && auth) { setToken(null); window.location.assign('/admin/login') }
  if (res.status === 204) return undefined as T
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? `Permintaan gagal (${res.status})`)
  return json.data as T
}

export async function login(username: string, password: string) {
  const r = await call<{ token: string }>('POST', '/login', { username, password }, false)
  setToken(r.token)
}

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData()
  fd.append('file', file)
  const t = token()
  let res: Response
  try {
    res = await fetch(BASE + '/uploads', { method: 'POST', headers: t ? { Authorization: `Bearer ${t}` } : {}, body: fd })
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
  }
  if (res.status === 401) { setToken(null); window.location.assign('/admin/login') }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? `Unggah gagal (${res.status})`)
  return json.data.url as string
}
