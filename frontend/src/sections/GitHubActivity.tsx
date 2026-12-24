import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useInView } from 'motion/react'
import CountUp from '../components/CountUp'
import type { GitHubData } from '../services/github'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import { localeOf, useLang } from '../i18n/LangContext'

const LEVEL = ['bg-line', 'bg-ink/25', 'bg-ink/50', 'bg-ink/75', 'bg-ink']
const CELL = 'size-[11px] rounded-[2px]'
const PITCH = 14 // cell 11px + gap 3px

export default function GitHubActivity({ data }: { data: GitHubData }) {
  const { days } = data
  const { t, lang } = useLang()
  const monthFmt = new Intl.DateTimeFormat(localeOf(lang), { month: 'short' })
  const gridRef = useRef<HTMLDivElement>(null)
  const inView = useInView(gridRef, { once: true, margin: '-60px' })
  if (days.length === 0) return null
  const lead = new Date(`${days[0].date}T00:00:00`).getDay()
  const cols = Math.ceil((lead + days.length) / 7)

  // A label sits above the first column of each month; labels closer than 3 columns are dropped.
  const starts: { col: number; label: string; m: number }[] = []
  for (let c = 0; c < cols; c++) {
    const d = days[Math.max(0, c * 7 - lead)]
    const dt = new Date(`${d.date}T00:00:00`)
    if (starts.length === 0 || starts[starts.length - 1].m !== dt.getMonth()) {
      starts.push({ col: c, label: monthFmt.format(dt), m: dt.getMonth() })
    }
  }
  const months = starts.filter((s, i) => i === starts.length - 1 || starts[i + 1].col - s.col >= 3)

  return (
    <Section id="github" index="05" title={t('nav.github')}>
      <Reveal className="rounded-3xl border border-line bg-card p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-xl font-bold">
            <CountUp to={data.total} /> {t('gh.contributions')} <span className="text-sm font-normal text-muted">{t('gh.lastYear')}</span>
          </p>
          <a href={data.profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg">
            @{data.username}<ArrowUpRight size={14} />
          </a>
        </div>
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="w-max">
            <div aria-hidden="true" className="relative mb-1.5 h-4 text-xs text-muted" style={{ width: cols * PITCH + 16 }}>
              {months.map((m) => <span key={m.col} className="absolute top-0" style={{ left: m.col * PITCH }}>{m.label}</span>)}
            </div>
            <div ref={gridRef} role="img" aria-label={t('gh.aria', { n: data.total })} className="grid w-max grid-flow-col grid-rows-7 gap-0.75">
              {Array.from({ length: lead }, (_, i) => <span key={`p${i}`} className={CELL} />)}
              {days.map((d, i) => <span key={d.date} title={t('gh.tooltip', { n: d.count, date: d.date })} style={{ animationDelay: `${Math.floor((lead + i) / 7) * 12}ms` }} className={`${CELL} ${LEVEL[d.level] ?? LEVEL[0]} ${inView ? 'cell-in' : 'opacity-0'}`} />)}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted">
          {t('gh.less')} {LEVEL.map((c) => <span key={c} className={`${CELL} ${c}`} />)} {t('gh.more')}
        </div>
      </Reveal>
    </Section>
  )
}
