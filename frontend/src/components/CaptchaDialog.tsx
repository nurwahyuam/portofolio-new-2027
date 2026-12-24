import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { LoaderCircle, X } from 'lucide-react'
import Recaptcha from './Recaptcha'
import { useLang } from '../i18n/LangContext'

// Small modal that shows the reCAPTCHA checkbox only after the visitor presses "Kirim pesan".
// onToken fires once the checkbox is solved; the parent then sends the message and closes the dialog.
export default function CaptchaDialog({ open, siteKey, busy, onToken, onClose }: {
  open: boolean; siteKey: string; busy: boolean; onToken: (token: string) => void; onClose: () => void
}) {
  const reduce = useReducedMotion()
  const { t } = useLang()
  const closeBtn = useRef<HTMLButtonElement>(null)
  const closeFn = useRef(onClose)
  useEffect(() => { closeFn.current = onClose }, [onClose])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) closeFn.current() }
    window.addEventListener('keydown', onKey)
    closeBtn.current?.focus()
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open, busy])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}
          className="fixed inset-0 z-70 grid place-items-center bg-black/60 p-5 backdrop-blur-sm">
          <motion.div role="dialog" aria-modal="true" aria-labelledby="captcha-title"
            initial={reduce ? false : { opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm rounded-3xl border border-line bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="captcha-title" className="font-display text-xl font-extrabold tracking-tight">{t('captcha.title')}</h3>
                <p className="mt-1 text-sm text-muted">{t('captcha.body')}</p>
              </div>
              <button ref={closeBtn} aria-label={t('captcha.close')} disabled={busy} onClick={onClose} className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-fg disabled:opacity-40">
                <X size={16} />
              </button>
            </div>
            <div className="mt-5 flex min-h-19.5 justify-center">
              {busy
                ? <p role="status" className="flex items-center gap-2 self-center text-sm text-muted"><LoaderCircle size={16} className="animate-spin" />{t('captcha.sending')}</p>
                : <Recaptcha siteKey={siteKey} resetKey={0} onToken={(t) => { if (t) onToken(t) }} />}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
