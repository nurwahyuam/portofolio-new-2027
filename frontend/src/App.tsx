import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { trackView } from './services/track'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import { useLang } from './i18n/LangContext'
import Admin from './pages/Admin'
import AdminLogin from './pages/AdminLogin'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'

function NotFound() {
  const { t } = useLang()
  return (
    <>
      <Navbar />
      <main className="grid min-h-screen place-items-center text-center">
        <div><p className="font-display text-6xl font-extrabold">404</p><Link to="/" className="mt-4 inline-block text-sm text-muted hover:text-fg">{t('notfound.back')}</Link></div>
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
  const location = useLocation()
  const reduce = useReducedMotion()
  return (
    <>
      <Tracker />
      <ScrollProgress />
      {/* opacity only: a transform here would break the fixed navbar */}
      <motion.div key={location.pathname} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </>
  )
}
