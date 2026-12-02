import { useState, type FormEvent } from 'react'
import { Check, LoaderCircle, Send, X } from 'lucide-react'
import { api } from '../services/api'
import type { Profile } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'

type Status = 'idle' | 'sending' | 'success' | 'error'
const EMPTY = { name: '', email: '', message: '', website: '' }
const input = 'mt-2 w-full rounded-2xl border border-line bg-card px-4 py-3 text-sm outline-none transition-colors focus:border-fg'

export default function Contact({ p }: { p: Profile }) {
  const [f, setF] = useState(EMPTY)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [msg, setMsg] = useState('')

  const validate = () => {
    const e: Record<string, string> = {}
    const n = f.name.trim().length, m = f.message.trim().length
    if (n < 2 || n > 100) e.name = 'Name must be 2–100 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid email address.'
    if (m < 10 || m > 2000) e.message = 'Message must be 10–2000 characters.'
    return e
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrs(e)
    if (Object.keys(e).length) return
    setStatus('sending')
    try {
      await api.contact({ ...f, name: f.name.trim(), email: f.email.trim(), message: f.message.trim() })
      setStatus('success'); setF(EMPTY)
    } catch (x) {
      setStatus('error'); setMsg(x instanceof Error ? x.message : 'Failed to send message.')
    }
  }

  const field = (k: 'name' | 'email' | 'message', label: string, type = 'text') => (
    <label className="block text-sm font-medium">
      {label}
      {k === 'message'
        ? <textarea rows={5} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={input} aria-invalid={!!errs[k]} />
        : <input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={input} aria-invalid={!!errs[k]} />}
      {errs[k] && <span className="mt-1 block text-xs font-normal text-red-500">{errs[k]}</span>}
    </label>
  )

  return (
    <Section id="contact" index="05" title="Contact">
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <p className="text-muted">Have a project or opportunity in mind? Send a message.</p>
          <div className="mt-6 flex flex-col gap-2 text-sm">
            {p.email && <a href={`mailto:${p.email}`} className="hover:text-ink">{p.email}</a>}
            {p.socialLinks.map((s) => <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-ink">{s.platform}</a>)}
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <form onSubmit={submit} noValidate className="space-y-5">
            {field('name', 'Name')}
            {field('email', 'Email', 'email')}
            {field('message', 'Message')}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website}
              onChange={(e) => setF({ ...f, website: e.target.value })} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <button type="submit" disabled={status === 'sending'} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 disabled:opacity-60">
              {status === 'sending' ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <div aria-live="polite" className="text-sm">
              {status === 'success' && <p className="flex items-center gap-2 text-ink"><Check size={16} />Message sent. Thank you!</p>}
              {status === 'error' && <p className="flex items-center gap-2 text-red-500"><X size={16} />{msg}</p>}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  )
}
