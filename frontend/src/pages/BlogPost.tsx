import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { fetchPost, fmtDate } from '../services/blog'
import { useApi } from '../hooks/useApi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Markdown from '../components/Markdown'
import { assetUrl } from '../services/assets'
import { ErrorState, Loading } from '../components/State'
import { useLang } from '../i18n/LangContext'

export default function BlogPost() {
  const { t } = useLang()
  const { slug = '' } = useParams()
  const { data: p, error, loading, retry } = useApi(() => fetchPost(slug), [slug])

  useEffect(() => { window.scrollTo(0, 0) }, [slug])
  useEffect(() => {
    if (!p) return
    const prevTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const prevDesc = meta?.getAttribute('content') ?? null
    document.title = `${p.title} — Nurwahyu Akbar Maulidy`
    if (meta && p.excerpt) meta.setAttribute('content', p.excerpt)
    return () => {
      document.title = prevTitle
      if (meta && prevDesc !== null) meta.setAttribute('content', prevDesc)
    }
  }, [p])

  const minutes = p?.content ? Math.max(1, Math.round(p.content.trim().split(/\s+/).length / 200)) : 0
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-32">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft size={14} />{t('blog.allPosts')}</Link>
        {loading && <Loading />}
        {error && <ErrorState message={error === 'not found' ? t('blog.notFound') : error} onRetry={retry} />}
        {p && (
          <article className="mt-10">
            <p className="font-mono text-xs text-muted">{fmtDate(p.createdAt)} · {t('blog.minRead', { n: minutes })}</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">{p.title}</h1>
            {p.tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}</ul>}
            {p.coverUrl && <img src={assetUrl(p.coverUrl)} alt="" className="mt-8 w-full rounded-3xl border border-line object-cover" />}
            <div className="mt-6"><Markdown>{p.content ?? ''}</Markdown></div>
          </article>
        )}
      </main>
      <Footer />
    </>
  )
}
