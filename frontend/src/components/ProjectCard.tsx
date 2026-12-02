import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../types'
import Reveal from './Reveal'

const SPAN = ['md:col-span-2', '', '', 'md:col-span-2', '', 'md:col-span-2']

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
    <Reveal delay={(i % 3) * 0.06} className={SPAN[i % 6]}>
      <Link to={`/projects/${p.slug}`} className="group flex h-full min-h-72 flex-col justify-between overflow-hidden rounded-3xl border border-line bg-card p-7 transition-colors hover:border-fg">
        <div className="flex items-start justify-between">
          <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
          <ArrowUpRight className="text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
        </div>
        {p.thumbnailUrl && <img src={p.thumbnailUrl} alt={`${p.title} thumbnail`} loading="lazy" className="my-4 h-36 w-full rounded-2xl object-cover" />}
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
