import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, LoaderCircle, Mail, MessageCircle, Send } from 'lucide-react'
import { api } from '../services/api'
import { fetchConfig } from '../services/config'
import { findWhatsApp, waUrl } from '../services/contact'
import { useApi } from '../hooks/useApi'
import type { Profile } from '../types'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import SpotlightCard from '../components/SpotlightCard'
import CaptchaDialog from '../components/CaptchaDialog'

type Key = 'name' | 'email' | 'message'
type Attempt = null | 'form' | 'wa'
const KEYS: Key[] = ['name', 'email', 'message']
const EMPTY = { name: '', email: '', message: '', website: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Email is optional when the visitor continues on WhatsApp.
function errorsOf(v: { name: string; email: string; message: string }, needEmail: boolean) {
  const e: Partial<Record<Key, string>> = {}
  const name = v.name.trim(), email = v.email.trim(), msg = v.message.trim()
  if (!name) e.name = 'Nama wajib diisi.'
  else if (name.length < 2) e.name = 'Nama minimal 2 karakter.'
  if (!email) { if (needEmail) e.email = 'Email wajib diisi.' }
  else if (!EMAIL_RE.test(email)) e.email = 'Format email belum benar, contoh: nama@email.com.'
  if (!msg) e.message = 'Pesan wajib diisi.'
  else if (msg.length < 10) e.message = `Pesan terlalu pendek: minimal 10 karakter (sekarang ${msg.length}).`
  return e
}

function friendly(m: string) {
  if (m.startsWith('Cannot reach the server')) return 'Tidak dapat terhubung ke server. Coba lagi nanti, atau hubungi saya lewat WhatsApp atau email.'
  if (m.startsWith('Request failed')) return 'Pesan belum terkirim. Silakan coba lagi.'
  return m
}

function Field({ id, label, value, onChange, onBlur, error, hint, max, multiline = false, type = 'text', autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur: () => void
  error?: string; hint?: string; max: number; multiline?: boolean; type?: string; autoComplete?: string
}) {
  const base = `peer w-full rounded-2xl border bg-bg px-4 pb-2 pt-6 text-sm outline-none transition-colors ${error ? 'border-red-500' : 'border-line focus:border-fg'}`
  return (
    <div>
      <div className="relative">
        {multiline
          ? <textarea id={id} rows={6} maxLength={max} placeholder=" " value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
              aria-invalid={!!error} aria-describedby={`${id}-msg`} className={`${base} resize-y`} />
          : <input id={id} type={type} maxLength={max} placeholder=" " autoComplete={autoComplete} inputMode={type === 'email' ? 'email' : undefined} value={value}
              onChange={(e) => onChange(e.target.value)} onBlur={onBlur} aria-invalid={!!error} aria-describedby={`${id}-msg`} className={base} />}
        <label htmlFor={id} className="pointer-events-none absolute left-4 top-4 text-sm text-muted transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[11px]">{label}</label>
      </div>
      <div id={`${id}-msg`} className="mt-1.5 flex min-h-5 items-start justify-between gap-3 text-xs">
        {error ? <span role="alert" className="text-red-500">{error}</span> : <span className="text-muted">{hint}</span>}
        {multiline && <span className="shrink-0 tabular-nums text-muted">{value.length}/{max}</span>}
      </div>
    </div>
  )
}

export default function Contact({ p }: { p: Profile }) {
  const wa = findWhatsApp(p.socialLinks)
  const others = p.socialLinks.filter((s) => s !== wa)
  const first = p.fullName.split(' ')[0]

  const [f, setF] = useState(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({})
  const [attempt, setAttempt] = useState<Attempt>(null)
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [copied, setCopied] = useState(false)
  const { data: cfg } = useApi(() => fetchConfig().catch(() => ({ recaptchaSiteKey: '' })))
  const siteKey = cfg?.recaptchaSiteKey ?? ''
  const [verifying, setVerifying] = useState(false)

  const errors = errorsOf(f, attempt !== 'wa')
  const shown = (k: Key) => (touched[k] || attempt ? errors[k] : undefined)
  const set = (k: keyof typeof EMPTY) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const blur = (k: Key) => () => setTouched((t) => ({ ...t, [k]: true }))
  const focusFirst = (e: Partial<Record<Key, string>>) => {
    const k = KEYS.find((x) => e[x])
    if (k) document.getElementById(`cf-${k}`)?.focus()
    return !!k
  }

  function submit(ev: FormEvent) {
    ev.preventDefault()
    setAttempt('form'); setServerError('')
    if (focusFirst(errorsOf(f, true))) return
    if (siteKey) setVerifying(true) // the captcha appears now; the message is sent once it is solved
    else void send('')
  }

  async function send(token: string) {
    if (sending) return
    setSending(true)
    try {
      await api.contact({ ...f, name: f.name.trim(), email: f.email.trim(), message: f.message.trim(), captcha: token })
      setSentTo(f.name.trim().split(' ')[0]); setF(EMPTY); setTouched({}); setAttempt(null)
    } catch (x) {
      setServerError(friendly(x instanceof Error ? x.message : 'Pesan belum terkirim. Silakan coba lagi.'))
    } finally {
      setSending(false); setVerifying(false)
    }
  }

  function viaWhatsApp() {
    setAttempt('wa'); setServerError('')
    if (focusFirst(errorsOf(f, false)) || !wa) return
    const who = f.email.trim() ? `${f.name.trim()} (${f.email.trim()})` : f.name.trim()
    window.open(waUrl(wa.url, `Halo ${first}, saya ${who}. ${f.message.trim()}`), '_blank', 'noopener,noreferrer')
  }

  async function copyEmail() {
    try { await navigator.clipboard.writeText(p.email); setCopied(true); window.setTimeout(() => setCopied(false), 1800) }
    catch { window.location.href = `mailto:${p.email}` }
  }

  const arrow = <ArrowUpRight size={18} className="shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
  const circle = 'grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors group-hover:text-ink'

  return (
    <Section id="contact" index="07" title="Contact">
      <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
        <Reveal className="lg:col-span-2">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-ink">Hubungi Saya</p>
              <h3 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">Ayo bangun sesuatu <span className="text-ink">bersama</span>.</h3>
              <p className="mt-4 text-muted">Punya proyek, pertanyaan, atau sekadar ingin menyapa? Pilih salah satu jalur di bawah, atau tulis pesan lewat formulir.</p>
            </div>
            <ul className="space-y-3">
              {wa && (
                <li>
                  <SpotlightCard href={waUrl(wa.url, `Halo ${first}, saya melihat portfolio Anda dan ingin berbincang.`)} className="flex items-center gap-4 p-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-black"><MessageCircle size={18} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">WhatsApp</span><span className="block text-xs text-muted">Chat langsung</span></span>
                    {arrow}
                  </SpotlightCard>
                </li>
              )}
              {p.email && (
                <li>
                  <SpotlightCard onClick={copyEmail} label="Salin alamat email" className="flex w-full items-center gap-4 p-4">
                    <span className={circle}><Mail size={18} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Email</span><span className="block truncate text-xs text-muted">{p.email}</span></span>
                    <span aria-live="polite" className="shrink-0">
                      {copied ? <span className="flex items-center gap-1 text-xs text-ink"><Check size={14} />Tersalin</span> : <Copy size={16} className="text-muted transition-colors group-hover:text-ink" />}
                    </span>
                  </SpotlightCard>
                </li>
              )}
              {others.map((s) => (
                <li key={s.platform}>
                  <SpotlightCard href={s.url} className="flex items-center gap-4 p-4">
                    <span className={`${circle} font-display text-sm font-bold`}>{s.platform.charAt(0).toUpperCase()}</span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{s.platform}</span><span className="block text-xs text-muted">Buka profil</span></span>
                    {arrow}
                  </SpotlightCard>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-3">
          <div id="contact-form" className="scroll-mt-24 rounded-3xl border border-line bg-card p-6 md:p-8">
            <AnimatePresence mode="wait" initial={false}>
              {sentTo ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="flex min-h-96 flex-col items-center justify-center text-center">
                  <motion.svg viewBox="0 0 52 52" fill="none" className="size-16 text-ink" aria-hidden="true">
                    <motion.circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
                    <motion.path d="M15 27l8 8 14-16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5 }} />
                  </motion.svg>
                  <h3 className="mt-6 font-display text-3xl font-extrabold tracking-tight">Pesan terkirim, terima kasih {sentTo}!</h3>
                  <p className="mt-2 max-w-sm text-muted">Pesan Anda sudah diterima. Balasan akan dikirim lewat email yang Anda isi.</p>
                  <button onClick={() => setSentTo('')} className="mt-6 rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg">Kirim pesan lain</button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight">Kirim pesan</h3>
                  <p className="mt-1 text-sm text-muted">Isi formulir di bawah ini. Semua kolom wajib diisi.</p>
                  <div className="mt-6 grid gap-x-4 sm:grid-cols-2">
                    <Field id="cf-name" label="Nama lengkap" autoComplete="name" max={100} value={f.name} onChange={set('name')} onBlur={blur('name')} error={shown('name')} />
                    <Field id="cf-email" label="Email" type="email" autoComplete="email" max={254} hint="Dipakai untuk membalas pesan Anda." value={f.email} onChange={set('email')} onBlur={blur('email')} error={shown('email')} />
                    <div className="sm:col-span-2 mt-2">
                      <Field id="cf-message" label="Pesan" multiline max={2000} hint="Ceritakan kebutuhan Anda (minimal 10 karakter)." value={f.message} onChange={set('message')} onBlur={blur('message')} error={shown('message')} />
                    </div>
                  </div>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => set('website')(e.target.value)} className="absolute left-[-9999px] h-0 w-0 opacity-0" />
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={sending || !cfg} className="inline-flex items-center gap-2 rounded-full bg-accent mt-3 px-6 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-60">
                      {sending ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
                      {sending ? 'Mengirim…' : 'Kirim pesan'}
                    </button>
                    {wa && (
                      <button type="button" onClick={viaWhatsApp} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition-[border-color,transform] hover:border-fg active:scale-95">
                        <MessageCircle size={16} />Kirim lewat WhatsApp
                      </button>
                    )}
                  </div>
                  {serverError && <p role="alert" className="mt-4 rounded-2xl border border-red-500/40 px-4 py-3 text-sm text-red-500">{serverError}</p>}
                  <p className="mt-3 text-xs text-muted">Nama, email, dan pesan Anda disimpan di server situs ini untuk keperluan membalas.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
      <CaptchaDialog open={verifying} siteKey={siteKey} busy={sending} onToken={send} onClose={() => setVerifying(false)} />
    </Section>
  )
}
