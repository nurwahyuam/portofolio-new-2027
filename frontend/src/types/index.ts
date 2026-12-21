export interface SocialLink { platform: string; url: string }
export interface Profile {
  fullName: string; headline: string; summary: string; about: string; email: string; avatarUrl: string
  educationDegree: string; educationInstitution: string; educationGpa: string; socialLinks: SocialLink[]
}
export interface Technology { name: string }
export interface Project {
  slug: string; title: string; category: string; description: string; details: string
  thumbnailUrl: string; githubUrl: string; liveUrl: string; technologies: Technology[]
}
export interface Skill { category: string; name: string }
export interface Experience { kind: string; title: string; organization: string; period: string; description: string }
export interface ContactPayload { name: string; email: string; message: string; website: string; captcha?: string }
