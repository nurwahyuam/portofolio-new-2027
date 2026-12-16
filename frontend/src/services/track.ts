import { token } from './admin'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'
let last = ''
let first = true

// Anonymous page-view beacon. Skipped for admin pages, logged-in admin, and visitors with Do Not Track.
export function trackView(rawPath: string) {
  const path = rawPath.replace(/\/+$/, '') || '/'
  if (path.startsWith('/admin') || path === last) return
  if (navigator.doNotTrack === '1' || token()) return
  last = path

  let referrer = ''
  if (first) {
    first = false
    try {
      const h = new URL(document.referrer).hostname
      if (h && h !== location.hostname) referrer = h.toLowerCase()
    } catch { /* no or invalid referrer */ }
  }
  fetch(`${BASE}/track`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, referrer }), keepalive: true,
  }).catch(() => { /* analytics must never break the site */ })
}
