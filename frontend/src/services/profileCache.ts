import { api } from './api'
import type { Profile } from '../types'

// One shared profile request for components that need it outside the home page (for example the footer).
let cached: Promise<Profile> | null = null
export function getProfile(): Promise<Profile> {
  if (!cached) cached = api.profile().catch((e) => { cached = null; throw e })
  return cached
}
