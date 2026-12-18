import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../services/api'
import { fetchGitHub } from '../services/github'
import { fetchPosts } from '../services/blog'
import { useApi } from '../hooks/useApi'
import Navbar, { type NavItem } from '../components/Navbar'
import Footer from '../components/Footer'
import { ErrorState, Loading } from '../components/State'
import Hero from '../sections/Hero'
import About from '../sections/About'
import Projects from '../sections/Projects'
import Skills from '../sections/Skills'
import Experience from '../sections/Experience'
import GitHubActivity from '../sections/GitHubActivity'
import BlogPreview from '../sections/BlogPreview'
import Marquee from '../components/Marquee'
import Chatbot from '../components/Chatbot'
import Contact from '../sections/Contact'

export default function Home() {
  const { data, error, loading, retry } = useApi(() => Promise.all([api.profile(), api.projects(), api.skills(), api.experiences()]))
  const gh = useApi(() => fetchGitHub().catch(() => null))
  const blog = useApi(() => fetchPosts().catch(() => []))
  const { hash, key } = useLocation()

  useEffect(() => {
    if (data && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [data, hash, key])

  if (loading) return <><Navbar /><Loading /></>
  if (error || !data) return <><Navbar /><ErrorState message={error ?? 'No data'} onRetry={retry} /></>

  const [profile, projects, skills, experiences] = data
  const marquee = [...new Set(skills.map((s) => s.name))].slice(0, 14)
  const hasAbout = !!(profile.about || profile.summary || profile.educationInstitution)
  const nav: NavItem[] = [
    hasAbout && { id: 'about', label: 'About' },
    projects.length > 0 && { id: 'projects', label: 'Projects' },
    skills.length > 0 && { id: 'skills', label: 'Skills' },
    experiences.length > 0 && { id: 'experience', label: 'Experience' },
    gh.data && { id: 'github', label: 'GitHub' },
    (blog.data?.length ?? 0) > 0 && { id: 'blog', label: 'Blog' },
    { id: 'contact', label: 'Contact' },
  ].filter(Boolean) as NavItem[]

  return (
    <>
      <Navbar items={nav} />
      <main>
        <Hero p={profile} />
        {marquee.length >= 4 && <Marquee items={marquee} />}
        {hasAbout && <About p={profile} />}
        {projects.length > 0 && <Projects projects={projects} />}
        {skills.length > 0 && <Skills skills={skills} />}
        {experiences.length > 0 && <Experience items={experiences} />}
        {gh.data && <GitHubActivity data={gh.data} />}
        {blog.data && blog.data.length > 0 && <BlogPreview posts={blog.data} />}
        <Contact p={profile} />
      </main>
      <Footer name={profile.fullName} />
      <Chatbot data={{ profile, projects, skills, experiences, posts: blog.data ?? [] }} />
    </>
  )
}
