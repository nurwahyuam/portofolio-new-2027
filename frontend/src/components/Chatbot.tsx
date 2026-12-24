import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, MessageCircle, Send, X } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { CHIPS, reply, welcome, type Action, type BotData, type Lang, type Reply } from '../services/chatbot'

interface Msg { id: number; from: 'bot' | 'user'; text: string; actions?: Action[] }

const pill = 'inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium transition-colors hover:border-fg'

export default function Chatbot({ data }: { data: BotData }) {
  const reduce = useReducedMotion()
  const first = data.profile.fullName.split(' ')[0]
  const initials = data.profile.fullName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('')
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [pending, setPending] = useState(0)
  const [draft, setDraft] = useState('')
  const { lang: siteLang, t } = useLang()
  const [lang, setLang] = useState<Lang>(siteLang)
  useEffect(() => { setLang(siteLang) }, [siteLang]) // answer in the site language unless the visitor writes in the other one
  const nextId = useRef(1)
  const timers = useRef<number[]>([])
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const show = window.setTimeout(() => setHint(true), 3500)
    const hide = window.setTimeout(() => setHint(false), 12000)
    return () => { clearTimeout(show); clearTimeout(hide) }
  }, [])

  const push = (m: Omit<Msg, 'id'>) => setMsgs((prev) => [...prev, { ...m, id: nextId.current++ }])
  const say = (r: Reply) => {
    setPending((n) => n + 1)
    const id = window.setTimeout(() => {
      setPending((n) => n - 1)
      setLang(r.lang)
      push({ from: 'bot', text: r.text, actions: r.actions })
    }, Math.min(500 + r.text.length * 5, 1200))
    timers.current.push(id)
  }

  useEffect(() => {
    if (open) { setHint(false); inputRef.current?.focus() }
    if (open && msgs.length === 0) say(welcome(data, lang))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' }) }, [msgs, pending, open, reduce])

  function send(text: string) {
    const q = text.trim()
    if (!q) return
    push({ from: 'user', text: q })
    say(reply(q, data, lang))
  }
  function submit(e: FormEvent) { e.preventDefault(); send(draft); setDraft('') }

  const typing = pending > 0
  const showChips = !typing && msgs.length > 0 && msgs[msgs.length - 1].from === 'bot'

  return (
    <div className="fixed bottom-5 right-5 z-55">
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-label={t('chat.title', { name: first })} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
            initial={reduce ? false : { opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-18 right-0 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(23rem,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-bg shadow-2xl">
            <div className="flex items-center gap-3 border-b border-line bg-card px-5 py-4">
              <span className="grid size-10 place-items-center rounded-full bg-accent font-display text-sm font-extrabold text-black">{initials}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-bold">{t('chat.title', { name: first })}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted"><span className="size-1.5 rounded-full bg-ink" />{t('chat.subtitle')}</p>
              </div>
              <button aria-label={t('chat.close')} onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:text-fg"><X size={16} /></button>
            </div>

            <div role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {msgs.map((m) => (
                <motion.div key={m.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
                  className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                  <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'rounded-br-md bg-accent text-black' : 'rounded-bl-md border border-line bg-card'}`}>{m.text}</p>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex max-w-[90%] flex-wrap gap-2">
                      {m.actions.map((a) => a.to
                        ? <Link key={a.label} to={a.to} onClick={() => setOpen(false)} className={pill}>{a.label}<ArrowUpRight size={12} /></Link>
                        : <a key={a.label} href={a.href} target={a.href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={pill}>{a.label}<ArrowUpRight size={12} /></a>)}
                    </div>
                  )}
                </motion.div>
              ))}
              {typing && (
                <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-card px-4 py-3" aria-label={t('chat.typing')}>
                  {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-muted" animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />)}
                </div>
              )}
              {showChips && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {CHIPS[lang].map((c) => <button key={c} onClick={() => send(c)} className={`${pill} bg-bg`}>{c}</button>)}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
              <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={200} aria-label={t('chat.placeholder')}
                placeholder={t('chat.placeholder')} className="flex-1 rounded-full border border-line bg-card px-4 py-2 text-sm outline-none focus:border-fg" />
              <button type="submit" disabled={!draft.trim()} aria-label={t('chat.send')} className="grid size-10 place-items-center rounded-full bg-accent text-black transition-opacity disabled:opacity-40"><Send size={16} /></button>
            </form>
            <p className="pb-2 text-center text-[11px] text-muted">{t('chat.disclaimer')}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hint && !open && (
          <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => setOpen(true)}
            className="absolute bottom-16 right-0 w-max max-w-[16rem] rounded-2xl rounded-br-md border border-line bg-card px-4 py-2.5 text-left text-sm shadow-lg">
            {t('chat.hint')}
          </motion.button>
        )}
      </AnimatePresence>

      <button aria-label={open ? t('chat.closeChat') : t('chat.open')} aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="relative isolate grid size-14 place-items-center rounded-full bg-accent text-black shadow-lg transition-transform hover:scale-105 active:scale-95">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? 'x' : 'm'} initial={{ rotate: -80, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 80, opacity: 0 }} transition={{ duration: 0.15 }}>
            {open ? <X size={22} /> : <MessageCircle size={22} />}
          </motion.span>
        </AnimatePresence>
        {!open && !reduce && <span aria-hidden="true" className="absolute inset-0 -z-10 animate-ping rounded-full bg-accent/40" />}
      </button>
    </div>
  )
}
