const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'
const ORIGIN = new URL(BASE, window.location.href).origin

// Images uploaded from the admin are stored as "/uploads/<file>" and served by the backend.
export const assetUrl = (u?: string) => (u && u.startsWith('/uploads/') ? ORIGIN + u : (u ?? ''))
