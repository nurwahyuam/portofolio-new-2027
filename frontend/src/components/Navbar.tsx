import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

export interface NavItem { id: string; label: string }
const DEFAULT_NAV: NavItem[] = [{ id: 'projects', label: 'Projects' }, { id: 'contact', label: 'Contact' }]

export default function Navbar({ items = DEFAULT_NAV }: { items?: NavItem[] }) {
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const link = 'text-sm text-muted transition-colors hover:text-fg'
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="font-display text-sm font-extrabold tracking-tight">nam<span className="text-ink">.</span></Link>
        <div className="hidden items-center gap-8 md:flex">
          {items.map((i) => <Link key={i.id} to={`/#${i.id}`} className={link}>{i.label}</Link>)}
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Toggle theme" onClick={toggle} className="grid size-9 place-items-center rounded-full border border-line transition-colors hover:border-fg">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid size-9 place-items-center rounded-full border border-line md:hidden">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="flex flex-col gap-4 border-t border-line px-5 py-4 md:hidden">
          {items.map((i) => <Link key={i.id} to={`/#${i.id}`} onClick={() => setOpen(false)} className={link}>{i.label}</Link>)}
        </div>
      )}
    </header>
  )
}
