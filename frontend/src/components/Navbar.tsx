import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTheme } from '../hooks/useTheme'
import { useScrollSpy } from '../hooks/useScrollSpy'
import { useLang } from '../i18n/LangContext'
import type { Key } from '../i18n/en'
import LangSwitch from './LangSwitch'

// The label comes from the dictionary: nav.<id>
export interface NavItem { id: string }
const DEFAULT_NAV: NavItem[] = [{ id: 'projects' }, { id: 'contact' }]

export default function Navbar({ items = DEFAULT_NAV }: { items?: NavItem[] }) {
  const { theme, toggle } = useTheme()
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const active = useScrollSpy(items.map((i) => i.id))
  const label = (id: string) => t(`nav.${id}` as Key)
  const mobileLink = 'text-sm text-muted transition-colors hover:text-fg'
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="font-display text-sm font-extrabold tracking-tight">nam<span className="text-ink">.</span></Link>
        <div className="hidden items-center gap-1 md:flex">
          {items.map((i) => (
            <Link key={i.id} to={`/#${i.id}`} className={`relative isolate rounded-full px-3.5 py-1.5 text-sm transition-colors ${active === i.id ? 'text-fg' : 'text-muted hover:text-fg'}`}>
              {active === i.id && <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 -z-10 rounded-full bg-card ring-1 ring-line" />}
              {label(i.id)}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <LangSwitch />
          <button aria-label={t('nav.theme')} onClick={toggle} className="grid size-9 place-items-center overflow-hidden rounded-full border border-line transition-colors hover:border-fg">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }} className="grid place-items-center">
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button aria-label={t('nav.menu')} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid size-9 place-items-center rounded-full border border-line md:hidden">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden border-t border-line md:hidden">
            <div className="flex flex-col gap-4 px-5 py-4">
              {items.map((i) => <Link key={i.id} to={`/#${i.id}`} onClick={() => setOpen(false)} className={mobileLink}>{label(i.id)}</Link>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
