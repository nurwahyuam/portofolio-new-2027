import type { ReactNode } from 'react'
import Reveal from './Reveal'

export default function Section({ id, index, title, children }: { id: string; index: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-line py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="mb-12 flex items-baseline gap-4">
            <span className="font-mono text-xs text-ink">{index}</span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h2>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}
