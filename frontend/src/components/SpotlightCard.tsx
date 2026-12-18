import type { PointerEvent, ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue } from 'motion/react'

// Card with a cursor-following glow. Renders a link, a button, or a plain block depending on props.
export default function SpotlightCard({ children, className = '', href, onClick, label }: {
  children: ReactNode; className?: string; href?: string; onClick?: () => void; label?: string
}) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const glow = useMotionTemplate`radial-gradient(360px circle at ${mx}px ${my}px, color-mix(in srgb, var(--accent) 15%, transparent), transparent 70%)`
  const common = {
    onPointerMove: (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) },
    className: `group relative isolate overflow-hidden rounded-3xl border border-line bg-card text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-fg ${className}`,
  }
  const inner = (
    <>
      <motion.span aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      {children}
    </>
  )
  if (href) return <a {...common} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
  if (onClick) return <button type="button" {...common} onClick={onClick} aria-label={label}>{inner}</button>
  return <div {...common}>{inner}</div>
}
