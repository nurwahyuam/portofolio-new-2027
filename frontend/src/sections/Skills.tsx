import type { Skill } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import { useLang } from '../i18n/LangContext'

export default function Skills({ skills }: { skills: Skill[] }) {
  const { t } = useLang()
  const groups = skills.reduce<Record<string, string[]>>((acc, s) => { (acc[s.category] ??= []).push(s.name); return acc }, {})
  return (
    <Section id="skills" index="03" title={t('nav.skills')}>
      <div className="grid gap-5 md:grid-cols-3">
        {Object.entries(groups).map(([cat, names], i) => (
          <Reveal key={cat} delay={(i % 3) * 0.06} className={`rounded-3xl border border-line bg-card p-7 ${i === 0 ? 'md:col-span-2' : ''}`}>
            <h3 className="font-display text-lg font-bold">{cat}</h3>
            <ul className="mt-5 flex flex-wrap gap-2">{names.map((n) => <li key={n} className="rounded-full border border-line px-3 py-1 text-sm text-muted">{n}</li>)}</ul>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
