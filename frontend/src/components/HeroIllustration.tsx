import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import art from '../assets/hero-illustration.svg?raw'

// The SVG is our own static asset (no user content). It is inlined so its colors follow the site theme and
// its CSS animations run. The pointer position drives a gentle 3D tilt of the whole scene, plus the
// --px/--py CSS variables that the SVG layers use to move at different depths (parallax).
export default function HeroIllustration() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 70, damping: 16, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 70, damping: 16, mass: 0.6 })
  const rotateY = useTransform(sx, [-1, 1], [-9, 9])
  const rotateX = useTransform(sy, [-1, 1], [7, -7])

  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1)
      py.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, px, py])

  useEffect(() => {
    const el = ref.current
    if (!el || reduce) return
    const offX = sx.on('change', (v) => el.style.setProperty('--px', v.toFixed(3)))
    const offY = sy.on('change', (v) => el.style.setProperty('--py', v.toFixed(3)))
    return () => { offX(); offY() }
  }, [sx, sy, reduce])

  return (
    <motion.div
      ref={ref}
      role="img"
      aria-label="Ilustrasi editor kode Golang yang terhubung ke antarmuka web, dikelilingi teknologi React, MySQL, dan REST"
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      className="size-full [&>svg]:size-full [&>svg]:overflow-visible"
      dangerouslySetInnerHTML={{ __html: art }}
    />
  )
}
