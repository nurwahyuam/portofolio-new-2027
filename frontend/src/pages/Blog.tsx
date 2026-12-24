import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPosts, fmtDate } from '../services/blog'
import { useApi } from '../hooks/useApi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { ErrorState, Loading } from '../components/State'
import { useLang } from '../i18n/LangContext'

export default function Blog() {
  const { t } = useLang()
  const { data, error, loading, retry } = useApi(fetchPosts)
  const [tag, setTag] = useState('')
  const tags = useMemo(() => [...new Set((data ?? []).flatMap((p) => p.tags))], [data])
  const shown = (data ?? []).filter((p) => !tag || p.tags.includes(tag))
  const chip = (active: boolean) => `rounded-full border px-4 py-1.5 text-sm transition-colors ${active ? 'border-transparent bg-accent font-semibold text-black' : 'border-line text-muted hover:border-fg'}`

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-32">
        <p className="font-mono text-xs uppercase tracking-widest text-ink">{t('blog.eyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{t('blog.title')}</h1>
        {loading && <Loading />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {data && data.length === 0 && <p className="mt-12 text-muted">{t('blog.empty')}</p>}
        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            <button onClick={() => setTag('')} className={chip(tag === '')}>{t('blog.filterAll')}</button>
            {tags.map((t) => <button key={t} onClick={() => setTag(t)} className={chip(tag === t)}>{t}</button>)}
          </div>
        )}
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`} className="group block py-7">
                <time dateTime={p.createdAt} className="font-mono text-xs text-muted">{fmtDate(p.createdAt)}</time>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight transition-colors group-hover:text-ink">{p.title}</h2>
                {p.excerpt && <p className="mt-2 text-muted">{p.excerpt}</p>}
                {p.tags.length > 0 && <p className="mt-3 font-mono text-xs text-muted">{p.tags.map((t) => `#${t}`).join('  ')}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  )
}
