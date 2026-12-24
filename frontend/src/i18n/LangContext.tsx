import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en, type Key } from './en'
import { id } from './id'

export type Lang = 'en' | 'id'
export type TFn = (key: Key, vars?: Record<string, string | number>) => string

const STORAGE = 'lang'
const dicts: Record<Lang, Record<Key, string>> = { en, id }

// Also readable outside React (for example date formatting in services).
let current: Lang = 'en'
export const currentLang = () => current
export const localeOf = (l: Lang) => (l === 'id' ? 'id-ID' : 'en-US')

function initial(): Lang {
  try {
    const s = localStorage.getItem(STORAGE)
    if (s === 'id' || s === 'en') return s
  } catch { /* storage unavailable */ }
  return 'en' // English is the default
}

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: TFn }
const LangContext = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => { const l = initial(); current = l; return l })
  useEffect(() => { current = lang; document.documentElement.lang = lang }, [lang])

  const setLang = useCallback((l: Lang) => {
    current = l
    try { localStorage.setItem(STORAGE, l) } catch { /* storage unavailable */ }
    setLangState(l)
  }, [])

  const t = useCallback<TFn>((key, vars) => {
    let s = dicts[lang][key] ?? en[key]
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
    return s
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const c = useContext(LangContext)
  if (!c) throw new Error('useLang must be used inside LangProvider')
  return c
}
