import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import type { Experience as Exp } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import { useLang } from '../i18n/LangContext'

export default function Experience({ items }: { items: Exp[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { t } = useLang()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  return (
    <Section id="experience" index="04" title={t('nav.experience')}>
      <ol ref={ref} className="relative">
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-line" />
        <motion.span aria-hidden="true" style={{ scaleY: reduce ? 1 : scaleY }} className="absolute bottom-0 left-0 top-0 w-px origin-top bg-ink" />
        {items.map((e, i) => (
          <Reveal key={`${e.title}-${i}`} className="relative pb-10 pl-8 last:pb-0">
            <span className="absolute -left-1.25 top-2 size-2.5 rounded-full bg-accent ring-4 ring-bg" />
            <p className="font-mono text-xs uppercase tracking-wider text-muted">{[e.kind, e.period].filter(Boolean).join(' · ')}</p>
            <h3 className="mt-1 font-display text-xl font-bold">{e.title}</h3>
            {e.organization && <p className="text-muted">{e.organization}</p>}
            {e.description && <p className="mt-2 max-w-2xl text-sm text-muted">{e.description}</p>}
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
