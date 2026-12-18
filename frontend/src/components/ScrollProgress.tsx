import { useLocation } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'motion/react'

export default function ScrollProgress() {
  const { pathname } = useLocation()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 })
  if (pathname.startsWith('/admin')) return null
  return <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-accent" />
}
