import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Profile } from '../types'
import Reveal from '../components/Reveal'

export default function Hero({ p }: { p: Profile }) {
  const initials = p.fullName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('')
  const pill = 'inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg'
  return (
    <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-5 pb-20 pt-32 lg:grid-cols-[1.5fr_1fr]">
      <div>
        <Reveal><p className="font-mono text-xs uppercase tracking-widest text-muted">Software Engineer · Full-Stack Developer · Web Application Developer</p></Reveal>
        <Reveal delay={0.08}><h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.03] tracking-tight md:text-7xl">{p.headline || p.fullName}</h1></Reveal>
        <Reveal delay={0.16}>
          <p className="mt-6 text-lg font-medium">{p.fullName}</p>
          {p.summary && <p className="mt-3 max-w-xl text-muted">{p.summary}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/#projects" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">View Projects</Link>
            <Link to="/#contact" className="rounded-full border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-fg">Contact</Link>
          </div>
          {(p.socialLinks.length > 0 || p.email) && (
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
              {p.socialLinks.map((s) => <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className={pill}>{s.platform}<ArrowUpRight size={14} /></a>)}
              {p.email && <a href={`mailto:${p.email}`} className={pill}>{p.email}</a>}
            </div>
          )}
        </Reveal>
      </div>
      <Reveal delay={0.2}>
        <div className="aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-card">
          {p.avatarUrl
            ? <img src={p.avatarUrl} alt={p.fullName} className="size-full object-cover" />
            : <div className="grid size-full place-items-center font-display text-8xl font-extrabold text-ink" aria-hidden="true">{initials}</div>}
        </div>
      </Reveal>
    </section>
  )
}
