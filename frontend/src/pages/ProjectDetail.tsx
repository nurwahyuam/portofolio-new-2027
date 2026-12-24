import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { api } from '../services/api'
import { useApi } from '../hooks/useApi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Markdown from '../components/Markdown'
import { assetUrl } from '../services/assets'
import { ErrorState, Loading } from '../components/State'
import { useLang } from '../i18n/LangContext'

export default function ProjectDetail() {
  const { t } = useLang()
  const { slug = '' } = useParams()
  const { data: p, error, loading, retry } = useApi(() => api.project(slug), [slug])

  useEffect(() => { window.scrollTo(0, 0) }, [slug])
  useEffect(() => {
    if (p) document.title = `${p.title} — Nurwahyu Akbar Maulidy`
  }, [p])

  const btn = 'inline-flex items-center gap-1 rounded-full border border-line px-5 py-2.5 text-sm font-semibold transition-colors hover:border-fg'
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 pb-24 pt-32">
        <Link to="/#projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft size={14} />{t('project.all')}</Link>
        {loading && <Loading />}
        {error && <ErrorState message={error === 'not found' ? t('project.notFound') : error} onRetry={retry} />}
        {p && (
          <article className="mt-10">
            <p className="font-mono text-xs uppercase tracking-wider text-ink">{p.category}</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{p.title}</h1>
            {p.thumbnailUrl && <img src={assetUrl(p.thumbnailUrl)} alt={`${p.title} thumbnail`} className="mt-10 w-full rounded-3xl border border-line object-cover" />}
            {p.description && <p className="mt-8 text-lg text-muted">{p.description}</p>}
            {p.details && <div className="mt-6"><Markdown>{p.details}</Markdown></div>}
            {p.technologies.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">{p.technologies.map((t) => <li key={t.name} className="rounded-full border border-line px-3 py-1 text-sm text-muted">{t.name}</li>)}</ul>
            )}
            {(p.githubUrl || p.liveUrl) && (
              <div className="mt-10 flex flex-wrap gap-3">
                {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={btn}>GitHub<ArrowUpRight size={14} /></a>}
                {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={btn}>{t('project.live')}<ArrowUpRight size={14} /></a>}
              </div>
            )}
          </article>
        )}
      </main>
      <Footer />
    </>
  )
}
