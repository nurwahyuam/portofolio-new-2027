import type { SocialLink } from '../types'

// A social link whose platform is "WhatsApp" (e.g. https://wa.me/6281234567890) enables the WhatsApp features.
export const findWhatsApp = (links: SocialLink[]) => links.find((l) => /^whats\s*app$|^wa$/i.test(l.platform.trim()))

// Adds a prefilled message to a WhatsApp link. Other hosts are returned untouched.
export function waUrl(link: string, text: string) {
  try {
    const u = new URL(link)
    if (!['wa.me', 'api.whatsapp.com', 'whatsapp.com', 'www.whatsapp.com'].includes(u.hostname)) return link
    u.searchParams.set('text', text)
    return u.toString()
  } catch {
    return link
  }
}
