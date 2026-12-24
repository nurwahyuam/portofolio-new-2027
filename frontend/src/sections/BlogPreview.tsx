import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { fmtDate, type Post } from '../services/blog'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import { assetUrl } from '../services/assets'
import { useLang } from '../i18n/LangContext'

export default function BlogPreview({ posts }: { posts: Post[] }) {
  const { t } = useLang()
  return (
    <Section id="blog" index="06" title={t('nav.blog')}>
      <div className="grid gap-5 md:grid-cols-3">
        {posts.slice(0, 3).map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.06}>
            <Link to={`/blog/${p.slug}`} className="group flex h-full min-h-64 flex-col justify-between rounded-3xl border border-line bg-card p-7 transition-colors hover:border-fg">
              <div>
                <div className="flex items-start justify-between">
                  <time dateTime={p.createdAt} className="font-mono text-xs text-muted">{fmtDate(p.createdAt)}</time>
                  <ArrowUpRight className="text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
                </div>
                {p.coverUrl && <img src={assetUrl(p.coverUrl)} alt="" loading="lazy" className="mt-4 h-32 w-full rounded-2xl object-cover" />}
                <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight">{p.title}</h3>
                {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
              </div>
              {p.tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{p.tags.slice(0, 3).map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}</ul>}
            </Link>
          </Reveal>
        ))}
      </div>
      <Link to="/blog" className="mt-8 inline-flex items-center gap-1 text-sm font-semibold hover:text-ink">{t('blog.allPosts')}<ArrowUpRight size={14} /></Link>
    </Section>
  )
}
