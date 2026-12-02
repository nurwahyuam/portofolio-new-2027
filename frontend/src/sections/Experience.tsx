import type { Experience as Exp } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'

export default function Experience({ items }: { items: Exp[] }) {
  return (
    <Section id="experience" index="04" title="Experience">
      <ol className="border-l border-line">
        {items.map((e, i) => (
          <Reveal key={`${e.title}-${i}`} className="relative pb-10 pl-8 last:pb-0">
            <span className="absolute -left-[5px] top-2 size-2.5 rounded-full bg-accent" />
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
