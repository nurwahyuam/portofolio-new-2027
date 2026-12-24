import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'
import type { Profile } from '../types'
import Reveal from '../components/Reveal'
import HeroIllustration from '../components/HeroIllustration'
import { assetUrl } from '../services/assets'
import { useLang } from '../i18n/LangContext'

export default function Hero({ p }: { p: Profile }) {
  const reduce = useReducedMotion()
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const mx = useMotionValue(-1000)
  const my = useMotionValue(-1000)
  const glow = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)`
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])

  const words = (p.headline || p.fullName).split(' ')
  const pill = 'inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg'

  return (
    <section ref={ref} className="relative overflow-hidden"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }}>
      {!reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glow }} />}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hero-blob absolute -right-24 top-24 size-130 rounded-full bg-accent/10 blur-3xl" />
        <div className="hero-blob hero-blob-2 absolute -left-32 bottom-0 size-105 rounded-full bg-ink/10 blur-3xl" />
      </div>
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-5 pb-20 pt-32 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Reveal><p className="font-mono text-xs uppercase tracking-widest text-muted">Software Engineer · Full-Stack Developer · Web Application Developer</p></Reveal>
          <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.03] tracking-tight md:text-7xl">
            {words.map((w, i) => (
              <span key={i}>
                <span className="mb-[-0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                  <motion.span className="inline-block" initial={reduce ? false : { y: '110%' }} animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
                </span>{' '}
              </span>
            ))}
          </h1>
          <Reveal delay={0.16}>
            <p className="mt-6 text-lg font-medium">{p.fullName}</p>
            {p.summary && <p className="mt-3 max-w-xl text-muted">{p.summary}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/#projects" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:scale-95">{t('hero.viewProjects')}</Link>
              <Link to="/#contact" className="rounded-full border border-line px-6 py-3 text-sm font-semibold transition-[border-color,transform] hover:border-fg active:scale-95">{t('nav.contact')}</Link>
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
          <motion.div style={{ y }} className={p.avatarUrl ? 'aspect-4/5 overflow-hidden rounded-4xl border border-line bg-card' : 'aspect-4/5'}>
            {p.avatarUrl
              ? <img src={assetUrl(p.avatarUrl)} alt={p.fullName} className="size-full object-cover" />
              : <HeroIllustration />}
          </motion.div>
        </Reveal>
      </div>
    </section>
  )
}
