import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { trackView } from './services/track'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import Navbar from './components/Navbar'
import Admin from './pages/Admin'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import AdminLogin from './pages/AdminLogin'

function NotFound() {
  return (
    <>
      <Navbar />
      <main className="grid min-h-screen place-items-center text-center">
        <div><p className="font-display text-6xl font-extrabold">404</p><Link to="/" className="mt-4 inline-block text-sm text-muted hover:text-fg">Back to home</Link></div>
      </main>
    </>
  )
}

function Tracker() {
  const { pathname } = useLocation()
  useEffect(() => { trackView(pathname) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
    <Tracker />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  )
}
