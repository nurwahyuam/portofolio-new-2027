import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useLang } from '../i18n/LangContext'
import { getProfile } from '../services/profileCache'

export default function Footer({ name }: { name?: string }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const { data: p } = useApi(() => getProfile().catch(() => null))
  const fullName = name ?? p?.fullName ?? 'Nurwahyu Akbar Maulidy'
  const links = p?.socialLinks ?? []
  const label = 'font-mono text-xs uppercase tracking-widest text-ink'
  const link = 'group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg'
  const arrow = <ArrowUpRight size={14} className="opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />

  // Decorative oversized FULL NAME, di-scale agar mengisi 100% lebar container,
  // dan di-center secara horizontal.
  const nameRef = useRef<HTMLParagraphElement>(null)
  const [fontSize, setFontSize] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = nameRef.current
    if (!el) return

    const measure = () => {
      const parent = el.parentElement
      if (!parent) return
      el.style.fontSize = '100px'
      const textWidth = el.getBoundingClientRect().width
      const containerWidth = parent.getBoundingClientRect().width
      if (textWidth > 0 && containerWidth > 0) {
        setFontSize(100 * (containerWidth / textWidth) * 0.98)
      }
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(measure)
    } else {
      measure()
    }

    const ro = new ResizeObserver(measure)
    if (el.parentElement) ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [fullName])

  return (
    <footer className="relative mt-8 overflow-hidden">
      <div aria-hidden="true" className="h-px bg-linear-to-r from-transparent via-ink/50 to-transparent" />
      <div className="mx-auto max-w-6xl px-5 pt-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">nam<span className="text-ink">.</span></Link>
            <p className="mt-4 max-w-sm text-muted">{t('footer.tagline')}</p>
            <Link to="/#contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:scale-95">
              {t('footer.cta')}<ArrowUpRight size={16} />
            </Link>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <p className={label}>{t('footer.navigate')}</p>
            <ul className="mt-5 space-y-3">
              <li><Link to="/" className={link}>{t('footer.home')}</Link></li>
              <li><Link to="/#projects" className={link}>{t('nav.projects')}</Link></li>
              <li><Link to="/blog" className={link}>{t('nav.blog')}</Link></li>
              <li><Link to="/#contact" className={link}>{t('nav.contact')}</Link></li>
            </ul>
          </nav>

          {(links.length > 0 || p?.email) && (
            <div className="md:col-span-3">
              <p className={label}>{t('footer.connect')}</p>
              <ul className="mt-5 space-y-3">
                {p?.email && <li><a href={`mailto:${p.email}`} className={`${link} break-all`}>{p.email}</a></li>}
                {links.map((s) => (
                  <li key={s.platform}><a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.platform}{arrow}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-14 grid items-center gap-4 border-t border-line py-6 text-xs text-muted sm:grid-cols-3">
          <p>{t('footer.rights', { year: new Date().getFullYear(), name: fullName })}</p>
          <p className="hidden text-center sm:block">{t('footer.builtWith')}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })} className="group inline-flex items-center gap-2 justify-self-start transition-colors hover:text-fg sm:justify-self-end">
            {t('footer.backToTop')}
            <span className="grid size-8 place-items-center rounded-full border border-line transition-[border-color,transform] group-hover:-translate-y-0.5 group-hover:border-fg"><ArrowUp size={14} /></span>
          </button>
        </div>
      </div>

      {/* Decorative oversized FULL NAME — centered, edge-to-edge, fades out at bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-5"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, black 30%, transparent 100%)',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
        }}
      >
        {/* text-center menengahkan inline-block <p> di dalam max-w-6xl */}
        <div className="mx-auto max-w-6xl text-center">
          <p
            ref={nameRef}
            className="inline-block whitespace-nowrap font-display font-extrabold leading-[0.8] tracking-tighter text-fg/[0.07]"
            style={{
              fontSize: fontSize ? `${fontSize}px` : '100px',
              visibility: fontSize ? 'visible' : 'hidden',
            }}
          >
            {Array.from(fullName).map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={reduce ? false : { y: '45%', opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
