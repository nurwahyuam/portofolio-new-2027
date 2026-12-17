/* eslint-disable @typescript-eslint/no-explicit-any */
import { createElement } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { assetUrl } from '../services/assets'

const el = (tag: string, cls: string) => ({ node: _n, ...p }: any) => createElement(tag, { ...p, className: cls })
const h2 = 'mt-12 font-display text-3xl font-extrabold tracking-tight'

// Raw HTML is not rendered (react-markdown default) and unsafe URLs are stripped, so content is XSS-safe.
export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
      h1: el('h2', h2), h2: el('h2', h2),
      h3: el('h3', 'mt-8 font-display text-2xl font-bold tracking-tight'),
      h4: el('h4', 'mt-6 font-display text-xl font-bold'),
      p: el('p', 'mt-5 leading-8 text-fg/80'),
      ul: el('ul', 'mt-5 list-disc space-y-2 pl-6 leading-7 text-fg/80'),
      ol: el('ol', 'mt-5 list-decimal space-y-2 pl-6 leading-7 text-fg/80'),
      blockquote: el('blockquote', 'mt-6 border-l-2 border-ink pl-5 italic text-muted'),
      hr: el('hr', 'my-10 border-line'),
      strong: el('strong', 'font-semibold text-fg'),
      pre: el('pre', 'mt-6 overflow-x-auto rounded-2xl border border-line bg-card p-5 text-sm leading-6 [&_code]:bg-transparent [&_code]:p-0'),
      code: ({ node: _n, className, ...p }: any) => <code {...p} className={`${className ?? ''} rounded bg-card px-1.5 py-0.5 font-mono text-[0.9em]`} />,
      img: ({ node: _n, src, ...p }: any) => <img {...p} src={assetUrl(src)} loading="lazy" className="mt-6 max-w-full rounded-2xl border border-line" />,
      a: ({ node: _n, href, children: c, ...p }: any) => (
        <a {...p} href={href} {...(/^https?:/.test(href ?? '') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="underline decoration-ink underline-offset-4 hover:text-ink">{c}</a>
      ),
      table: ({ node: _n, ...p }: any) => <div className="mt-6 overflow-x-auto"><table {...p} className="w-full text-sm" /></div>,
      th: el('th', 'border-b border-line px-3 py-2 text-left font-semibold'),
      td: el('td', 'border-b border-line px-3 py-2 text-fg/80'),
    }}>{children}</ReactMarkdown>
  )
}
