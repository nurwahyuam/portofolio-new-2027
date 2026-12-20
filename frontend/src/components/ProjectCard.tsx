import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { motion, useMotionTemplate, useMotionValue } from 'motion/react'
import type { Project } from '../types'
import Reveal from './Reveal'
import { assetUrl } from '../services/assets'

const SPAN = ['md:col-span-2', '', '', 'md:col-span-2', '', 'md:col-span-2']

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const glow = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)`
  return (
    <Reveal delay={(i % 3) * 0.06} className={SPAN[i % 6]}>
      <Link
        to={`/projects/${p.slug}`}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }}
        className="group relative isolate flex h-full min-h-72 flex-col justify-between overflow-hidden rounded-3xl border border-line bg-card p-7 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-fg"
      >
        <motion.span aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
          <ArrowUpRight className="text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
        </div>
        {p.thumbnailUrl && (
          <div className="my-4 overflow-hidden rounded-2xl">
            <img src={assetUrl(p.thumbnailUrl)} alt={`${p.title} thumbnail`} loading="lazy" className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
        )}
        <div className="mt-8">
          <p className="font-mono text-xs uppercase tracking-wider text-ink">{p.category}</p>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight">{p.title}</h3>
          {p.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{p.description}</p>}
          {p.technologies.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.technologies.map((t) => <li key={t.name} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t.name}</li>)}
            </ul>
          )}
        </div>
      </Link>
    </Reveal>
  )
}
