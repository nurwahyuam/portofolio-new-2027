import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Trash2, X } from 'lucide-react'

export interface ConfirmOptions { title: string; message?: string; confirmLabel?: string; cancelLabel?: string }
type ToastKind = 'success' | 'error'
interface ToastItem { id: number; kind: ToastKind; text: string }
interface Ctx { confirm: (o: ConfirmOptions) => Promise<boolean>; toast: (text: string, kind?: ToastKind) => void }

const AdminUIContext = createContext<Ctx | null>(null)

export function useAdminUI() {
  const c = useContext(AdminUIContext)
  if (!c) throw new Error('useAdminUI must be used inside AdminUIProvider')
  return c
}

// Replaces window.confirm with a styled modal (confirm()) and adds small notifications (toast()).
export function AdminUIProvider({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const [dlg, setDlg] = useState<{ opts: ConfirmOptions; resolve: (v: boolean) => void } | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const cancelBtn = useRef<HTMLButtonElement>(null)
  const okBtn = useRef<HTMLButtonElement>(null)

  const confirm = useCallback((opts: ConfirmOptions) => new Promise<boolean>((resolve) => setDlg({ opts, resolve })), [])
  const toast = useCallback((text: string, kind: ToastKind = 'success') => {
    const id = nextId.current++
    setToasts((t) => [...t, { id, kind, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])
  const value = useMemo(() => ({ confirm, toast }), [confirm, toast])

  const answer = (v: boolean) => { if (dlg) { dlg.resolve(v); setDlg(null) } }

  useEffect(() => {
    if (!dlg) return
    const returnTo = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cancelBtn.current?.focus() // the safe choice is focused by default
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { dlg.resolve(false); setDlg(null); return }
      if (e.key !== 'Tab') return
      const a = cancelBtn.current, b = okBtn.current
      if (!a || !b) return
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus() }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKey); returnTo?.focus?.() }
  }, [dlg])

  return (
    <AdminUIContext.Provider value={value}>
      {children}
      {createPortal(
        <>
          <AnimatePresence>
            {dlg && (
              <motion.div key="confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                onMouseDown={(e) => { if (e.target === e.currentTarget) answer(false) }}
                className="fixed inset-0 z-80 grid place-items-center bg-black/60 p-5 backdrop-blur-sm">
                <motion.div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-msg"
                  initial={reduce ? false : { opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-sm rounded-3xl border border-line bg-card p-6 shadow-2xl">
                  <span className="grid size-11 place-items-center rounded-full bg-red-500/10 text-red-500"><Trash2 size={20} /></span>
                  <h3 id="confirm-title" className="mt-4 font-display text-xl font-extrabold tracking-tight">{dlg.opts.title}</h3>
                  {dlg.opts.message && <p id="confirm-msg" className="mt-2 text-sm leading-relaxed text-muted">{dlg.opts.message}</p>}
                  <div className="mt-6 flex justify-end gap-3">
                    <button ref={cancelBtn} onClick={() => answer(false)} className="rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg">{dlg.opts.cancelLabel ?? 'Batal'}</button>
                    <button ref={okBtn} onClick={() => answer(true)} className="rounded-full bg-red-500 px-5 py-2 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-red-600 active:scale-95">{dlg.opts.confirmLabel ?? 'Hapus'}</button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-90 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div key={t.id} layout initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 rounded-full border border-line bg-card px-5 py-2.5 text-sm shadow-lg">
                  {t.kind === 'success' ? <Check size={16} className="text-ink" /> : <X size={16} className="text-red-500" />}
                  <span>{t.text}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>,
        document.body,
      )}
    </AdminUIContext.Provider>
  )
}
