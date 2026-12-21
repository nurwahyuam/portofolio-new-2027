const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export interface PublicConfig { recaptchaSiteKey: string }

// Public settings from the backend. recaptchaSiteKey is '' when captcha is not configured.
export async function fetchConfig(): Promise<PublicConfig> {
  const res = await fetch(`${BASE}/config`)
  if (!res.ok) throw new Error('config unavailable')
  const json = await res.json()
  return { recaptchaSiteKey: json.data?.recaptchaSiteKey ?? '' }
}
