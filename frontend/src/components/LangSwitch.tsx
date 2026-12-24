import { motion } from 'motion/react'
import { useLang, type Lang } from '../i18n/LangContext'

const OPTIONS: { id: Lang; label: string; full: string }[] = [
  { id: 'en', label: 'EN', full: 'English' },
  { id: 'id', label: 'ID', full: 'Bahasa Indonesia' },
]

export default function LangSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t('nav.language')} className="flex items-center rounded-full border border-line p-0.5">
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" lang={o.id} title={o.full} aria-pressed={lang === o.id} onClick={() => setLang(o.id)}
          className={`relative isolate rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${lang === o.id ? 'text-black' : 'text-muted hover:text-fg'}`}>
          {lang === o.id && <motion.span layoutId="lang-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 -z-10 rounded-full bg-accent" />}
          {o.label}
        </button>
      ))}
    </div>
  )
}
