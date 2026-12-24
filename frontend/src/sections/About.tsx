import type { Profile } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import CountUp from '../components/CountUp'
import { useLang } from '../i18n/LangContext'

export default function About({ p }: { p: Profile }) {
  const { t } = useLang()
  const [gpa, max] = p.educationGpa.split('/')
  const text = p.about || p.summary
  return (
    <Section id="about" index="01" title={t('nav.about')}>
      <div className="grid gap-6 md:grid-cols-3">
        {text && <Reveal className="rounded-3xl border border-line bg-card p-8 md:col-span-2"><p className="leading-relaxed text-muted">{text}</p></Reveal>}
        {p.educationInstitution && (
          <Reveal className="rounded-3xl border border-line bg-card p-8">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">{t('about.education')}</p>
            <p className="mt-4 font-display text-xl font-bold">{p.educationDegree}</p>
            <p className="mt-1 text-muted">{p.educationInstitution}</p>
            {gpa && <p className="mt-6 font-display text-5xl font-extrabold text-ink">{Number.isFinite(Number(gpa)) ? <CountUp to={Number(gpa)} decimals={2} /> : gpa}{max && <span className="text-base font-medium text-muted"> / {max}</span>}</p>}
          </Reveal>
        )}
      </div>
    </Section>
  )
}
