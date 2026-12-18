import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, LoaderCircle, MessageCircle, Send } from 'lucide-react'
import { api } from '../services/api'
import { findWhatsApp, waUrl } from '../services/contact'
import type { Profile } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import SpotlightCard from '../components/SpotlightCard'

type Status = 'idle' | 'sending' | 'error'
const EMPTY = { name: '', email: '', message: '', website: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Field({ id, label, value, onChange, error, multiline = false, type = 'text' }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; multiline?: boolean; type?: string
}) {
  const base = `peer w-full rounded-2xl border bg-bg px-4 pb-2 pt-6 text-sm outline-none transition-colors ${error ? 'border-red-500' : 'border-line focus:border-fg'}`
  return (
    <div>
      <div className="relative">
        {multiline
          ? <textarea id={id} rows={5} maxLength={2000} placeholder=" " value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} className={`${base} resize-y`} />
          : <input id={id} type={type} maxLength={type === 'email' ? 254 : 100} placeholder=" " value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} className={base} />}
        <label htmlFor={id} className="pointer-events-none absolute left-4 top-4 text-sm text-muted transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[11px]">{label}</label>
      </div>
      <div className="mt-1 flex min-h-4 justify-between text-xs">
        <span className="text-red-500">{error}</span>
        {multiline && <span className="text-muted">{value.length}/2000</span>}
      </div>
    </div>
  )
}

export default function Contact({ p }: { p: Profile }) {
  const wa = findWhatsApp(p.socialLinks)
  const others = p.socialLinks.filter((s) => s !== wa)
  const first = p.fullName.split(' ')[0]
  const hasSide = others.length > 0 || !!p.email

  const [f, setF] = useState(EMPTY)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [msg, setMsg] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [copied, setCopied] = useState(false)
  const set = (k: keyof typeof EMPTY) => (v: string) => setF((s) => ({ ...s, [k]: v }))

  const validate = (needEmail: boolean) => {
    const e: Record<string, string> = {}
    const n = f.name.trim().length, m = f.message.trim().length
    if (n < 2 || n > 100) e.name = 'Name must be 2–100 characters.'
    if ((needEmail || f.email.trim()) && !EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.'
    if (m < 10 || m > 2000) e.message = 'Message must be 10–2000 characters.'
    return e
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate(true)
    setErrs(e)
    if (Object.keys(e).length) return
    setStatus('sending')
    try {
      await api.contact({ ...f, name: f.name.trim(), email: f.email.trim(), message: f.message.trim() })
      setSentTo(f.name.trim().split(' ')[0]); setStatus('idle'); setF(EMPTY)
    } catch (x) {
      setStatus('error'); setMsg(x instanceof Error ? x.message : 'Failed to send message.')
    }
  }

  function viaWhatsApp() {
    const e = validate(false)
    setErrs(e)
    if (Object.keys(e).length || !wa) return
    const who = f.email.trim() ? `${f.name.trim()} (${f.email.trim()})` : f.name.trim()
    window.open(waUrl(wa.url, `Hi ${first}, I'm ${who}. ${f.message.trim()}`), '_blank', 'noopener,noreferrer')
  }

  async function copyEmail() {
    try { await navigator.clipboard.writeText(p.email); setCopied(true); window.setTimeout(() => setCopied(false), 1800) }
    catch { window.location.href = `mailto:${p.email}` }
  }

  return (
    <Section id="contact" index="07" title="Contact">
      <div className="grid gap-5 md:grid-cols-3">
        <Reveal className={hasSide ? 'md:col-span-2' : 'md:col-span-3'}>
          <SpotlightCard className="flex h-full min-h-72 flex-col justify-between p-8 md:p-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-ink">Get in touch</p>
              <h3 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">Let&rsquo;s build something <span className="text-ink">together</span>.</h3>
              <p className="mt-5 max-w-md text-muted">Have a project, a question, or just want to say hi? Pick a channel or send a message below.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {wa && (
                <a href={waUrl(wa.url, `Hi ${first}, I saw your portfolio and would like to talk.`)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:scale-95">
                  <MessageCircle size={16} />Chat on WhatsApp
                </a>
              )}
              <a href="#contact-form" className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition-[border-color,transform] hover:border-fg active:scale-95">Send a message</a>
            </div>
          </SpotlightCard>
        </Reveal>

        {hasSide && (
          <div className="flex flex-col gap-5">
            {p.email && (
              <Reveal delay={0.06}>
                <SpotlightCard onClick={copyEmail} label="Copy email address" className="flex w-full items-center justify-between gap-4 p-6">
                  <span className="min-w-0">
                    <span className="block font-mono text-xs uppercase tracking-wider text-muted">Email</span>
                    <span className="mt-2 block truncate font-display font-bold">{p.email}</span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors group-hover:text-ink">{copied ? <Check size={16} /> : <Copy size={16} />}</span>
                </SpotlightCard>
              </Reveal>
            )}
            {others.map((s, i) => (
              <Reveal key={s.platform} delay={0.1 + i * 0.05}>
                <SpotlightCard href={s.url} className="flex items-center justify-between gap-4 p-6">
                  <span>
                    <span className="block font-mono text-xs uppercase tracking-wider text-muted">Find me on</span>
                    <span className="mt-2 block font-display font-bold">{s.platform}</span>
                  </span>
                  <ArrowUpRight className="text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <Reveal delay={0.1} className="mt-5">
        <div id="contact-form" className="scroll-mt-24 rounded-3xl border border-line bg-card p-6 md:p-10">
          <AnimatePresence mode="wait" initial={false}>
            {sentTo ? (
              <motion.div key="ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="flex min-h-64 flex-col items-center justify-center text-center">
                <motion.svg viewBox="0 0 52 52" fill="none" className="size-16 text-ink" aria-hidden="true">
                  <motion.circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
                  <motion.path d="M15 27l8 8 14-16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5 }} />
                </motion.svg>
                <h3 className="mt-6 font-display text-3xl font-extrabold tracking-tight">Message sent{sentTo ? `, thanks ${sentTo}!` : '!'}</h3>
                <p className="mt-2 max-w-sm text-muted">Your message has been delivered. You&rsquo;ll get a reply by email.</p>
                <button onClick={() => setSentTo('')} className="mt-6 rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg">Send another message</button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-x-5 md:grid-cols-2">
                <Field id="cf-name" label="Your name" value={f.name} onChange={set('name')} error={errs.name} />
                <Field id="cf-email" label="Your email" type="email" value={f.email} onChange={set('email')} error={errs.email} />
                <div className="md:col-span-2"><Field id="cf-message" label="Your message" multiline value={f.message} onChange={set('message')} error={errs.message} /></div>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => set('website')(e.target.value)} className="absolute left-[-9999px] h-0 w-0 opacity-0" />
                <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                  <button type="submit" disabled={status === 'sending'} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-60">
                    {status === 'sending' ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                  </button>
                  {wa && (
                    <button type="button" onClick={viaWhatsApp} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition-[border-color,transform] hover:border-fg active:scale-95">
                      <MessageCircle size={16} />Send via WhatsApp
                    </button>
                  )}
                  <span aria-live="polite" role={status === 'error' ? 'alert' : undefined} className="text-sm text-red-500">{status === 'error' ? msg : ''}</span>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  )
}
