import { useEffect, useRef, useState } from 'react'
import { currentLang, useLang } from '../i18n/LangContext'

interface GRecaptcha {
  render: (el: HTMLElement, opts: Record<string, unknown>) => number
  reset: (id?: number) => void
}
declare global {
  interface Window { grecaptcha?: GRecaptcha; __recaptchaLoaded?: () => void }
}

let loader: Promise<void> | null = null
function loadScript(): Promise<void> {
  if (loader) return loader
  loader = new Promise<void>((resolve, reject) => {
    window.__recaptchaLoaded = () => resolve()
    const s = document.createElement('script')
    s.src = `https://www.google.com/recaptcha/api.js?onload=__recaptchaLoaded&render=explicit&hl=${currentLang()}`
    s.async = true
    s.defer = true
    s.onerror = () => { loader = null; reject(new Error('reCAPTCHA failed to load')) }
    document.head.appendChild(s)
  })
  return loader
}

const readTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

// Google reCAPTCHA v2 checkbox. Calls onToken(token) when solved and onToken(null) when it expires or is reset.
// Increase resetKey after every submit: a token can only be used once.
export default function Recaptcha({ siteKey, onToken, resetKey }: { siteKey: string; onToken: (t: string | null) => void; resetKey: number }) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<number | null>(null)
  const cb = useRef(onToken)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const { t } = useLang()
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => { cb.current = onToken }, [onToken])

  useEffect(() => {
    const mo = new MutationObserver(() => setTheme(readTheme()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  useEffect(() => {
    let alive = true
    loadScript()
      .then(() => {
        if (!alive || !box.current || !window.grecaptcha) return
        const el = document.createElement('div')
        box.current.replaceChildren(el)
        widget.current = window.grecaptcha.render(el, {
          sitekey: siteKey,
          theme,
          callback: (t: string) => cb.current(t),
          'expired-callback': () => cb.current(null),
          'error-callback': () => cb.current(null),
        })
        cb.current(null)
        setState('ready')
      })
      .catch(() => { if (alive) setState('error') })
    return () => { alive = false }
  }, [siteKey, theme])

  useEffect(() => {
    if (resetKey > 0 && widget.current !== null) window.grecaptcha?.reset(widget.current)
  }, [resetKey])

  return (
    <div>
      <div ref={box} className="min-h-19.5" />
      {state === 'loading' && <p className="text-xs text-muted">{t('captcha.loading')}</p>}
      {state === 'error' && <p role="alert" className="text-xs text-red-500">{t('captcha.error')}</p>}
    </div>
  )
}
