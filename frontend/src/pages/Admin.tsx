import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, Briefcase, ExternalLink, FileText, Folder, Image as ImageIcon, Link2, LogOut, Mail, User, Wrench } from 'lucide-react'
import { api } from '../services/api'
import { call, logout, token } from '../services/admin'
import { useResource } from '../hooks/useResource'
import FormCard, { type Field, type Row } from '../components/FormCard'
import { AdminUIProvider } from '../components/AdminUI'
import { ErrorState, Loading } from '../components/State'
import StatsPanel from '../components/StatsPanel'
import MediaPanel from '../components/MediaPanel'
import MessagesPanel from '../components/MessagesPanel'

const TABS = [
  { id: 'statistik', label: 'Statistik', icon: Activity, desc: 'Ringkasan kunjungan ke situs Anda.' },
  { id: 'profil', label: 'Profil', icon: User, desc: 'Informasi utama yang tampil di beranda.' },
  { id: 'sosial', label: 'Sosial Media', icon: Link2, desc: 'Tautan GitHub, LinkedIn, WhatsApp, dan lainnya.' },
  { id: 'proyek', label: 'Proyek', icon: Folder, desc: 'Proyek yang tampil di bagian Projects.' },
  { id: 'skill', label: 'Skill', icon: Wrench, desc: 'Skill dan teknologi yang Anda kuasai.' },
  { id: 'pengalaman', label: 'Pengalaman', icon: Briefcase, desc: 'Riwayat magang, freelance, dan organisasi.' },
  { id: 'blog', label: 'Blog', icon: FileText, desc: 'Tulis artikel dalam Markdown. Draft tidak tampil di situs.' },
  { id: 'media', label: 'Media', icon: ImageIcon, desc: 'Gambar yang sudah diunggah dan di mana gambar itu dipakai.' },
  { id: 'pesan', label: 'Pesan', icon: Mail, desc: 'Pesan dari formulir kontak dan status notifikasi email.' },
] as const
type TabId = (typeof TABS)[number]['id']

const fromHash = (): TabId => TABS.find((t) => t.id === window.location.hash.slice(1))?.id ?? 'statistik'
const f = (key: string, label: string, kind?: Field['kind'], hint?: string, rows?: number): Field => ({ key, label, kind, hint, rows })

const PROFILE = [f('fullName', 'Nama lengkap'), f('headline', 'Headline'), f('summary', 'Ringkasan (maks 500)', 'area'), f('about', 'Tentang saya (maks 2000)', 'area'),
  f('email', 'Email'), f('avatarUrl', 'Foto profil', 'image', 'Unggah foto, atau isi URL https://…'), f('educationDegree', 'Gelar'),
  f('educationInstitution', 'Institusi'), f('educationGpa', 'IPK', undefined, 'contoh: 3.89/4.00')]
const SOCIAL = [f('platform', 'Platform'), f('url', 'URL', undefined, 'harus diawali https://'), f('sortOrder', 'Urutan', 'number')]
const PROJECT = [f('title', 'Judul'), f('slug', 'Slug', undefined, 'huruf kecil, angka, tanda hubung'), f('category', 'Kategori'),
  f('description', 'Deskripsi singkat (maks 500)', 'area'), f('details', 'Detail proyek (Markdown, maks 2000)', 'markdown', 'Klik "Sisipkan gambar" untuk menambah screenshot di halaman proyek.', 8),
  f('thumbnailUrl', 'Gambar utama', 'image', 'Tampil di kartu proyek dan di bagian atas halaman proyek'), f('githubUrl', 'GitHub URL'), f('liveUrl', 'Live demo URL'),
  f('technologies', 'Teknologi', 'tags', 'pisahkan dengan koma: React, Golang'), f('sortOrder', 'Urutan', 'number')]
const SKILL = [f('category', 'Kategori'), f('name', 'Nama skill'), f('sortOrder', 'Urutan', 'number')]
const EXP = [f('kind', 'Jenis', undefined, 'Internship / Freelance / Organisasi'), f('title', 'Posisi / judul'), f('organization', 'Organisasi'),
  f('period', 'Periode'), f('description', 'Deskripsi (maks 1000)', 'area'), f('sortOrder', 'Urutan', 'number')]
const POST = [f('title', 'Judul'), f('slug', 'Slug', undefined, 'huruf kecil, angka, tanda hubung'), f('excerpt', 'Ringkasan (maks 400)', 'area'),
  f('content', 'Isi artikel (Markdown)', 'markdown', 'Mendukung Markdown. Klik "Sisipkan gambar" untuk menambah gambar di posisi kursor.', 18),
  f('coverUrl', 'Gambar cover', 'image', 'Unggah gambar, atau isi URL https://…'), f('tags', 'Tag', 'tags', 'pisahkan dengan koma: Golang, React'),
  f('published', 'Terbitkan', 'bool', 'Hilangkan centang untuk menyimpan sebagai draft')]

function Collection({ path, items, fields, title, sub, badge, onChanged }: {
  path: string; items: Row[]; fields: Field[]; title: (r: Row) => string; sub?: (r: Row) => string; badge?: (r: Row) => string | undefined; onChanged: () => void
}) {
  const save = (id?: unknown) => async (b: Row) => { await call(id ? 'PUT' : 'POST', id ? `/${path}/${id}` : `/${path}`, b); onChanged() }
  return (
    <div className="space-y-3">
      <FormCard heading="Tambah baru" subtitle="Buka untuk mengisi formulir" fields={fields} onSave={save()} saveLabel="Tambah" defaultOpen={false} />
      {items.map((it) => (
        <FormCard key={String(it.id)} heading={title(it)} subtitle={sub?.(it)} badge={badge?.(it)} fields={fields} initial={it} onSave={save(it.id)}
          onDelete={async () => { await call('DELETE', `/${path}/${it.id}`); onChanged() }} />
      ))}
      {items.length === 0 && <p className="rounded-2xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">Belum ada data. Buka “Tambah baru” di atas untuk memulai.</p>}
    </div>
  )
}

function AdminPage() {
  const nav = useNavigate()
  const [tab, setTab] = useState<TabId>(fromHash)
  const { data, error, loading, refreshing, reload } = useResource(() => Promise.all([
    api.profile(), api.projects(), api.skills(), api.experiences(), call<Row[]>('GET', '/messages'), call<Row[]>('GET', '/posts'),
  ]))

  useEffect(() => {
    document.title = 'Admin'
    if (!token()) nav('/admin/login', { replace: true })
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    return () => { m.remove() }
  }, [nav])

  const out = () => { logout(); nav('/admin/login', { replace: true }) }
  const pick = (id: TabId) => { setTab(id); window.history.replaceState(window.history.state, '', `#${id}`); window.scrollTo({ top: 0 }) }
  const active = TABS.find((t) => t.id === tab) ?? TABS[0]
  const asRows = (x: unknown) => x as Row[]

  const counts: Partial<Record<TabId, number>> = {}
  if (data) {
    const [profile, projects, skills, experiences, messages, posts] = data
    Object.assign(counts, { sosial: profile.socialLinks.length, proyek: projects.length, skill: skills.length, pengalaman: experiences.length, blog: posts.length, pesan: messages.length })
  }

  const body = () => {
    if (tab === 'statistik') return <StatsPanel />
    if (tab === 'media') return <MediaPanel />
    if (loading) return <Loading />
    if (!data) return <ErrorState message={error ?? 'Data tidak tersedia'} onRetry={reload} />
    const [profile, projects, skills, experiences, messages, posts] = data
    switch (tab) {
      case 'profil': return <FormCard heading="Informasi profil" subtitle={profile.fullName} fields={PROFILE} initial={profile as unknown as Row} defaultOpen onSave={async (b) => { await call('PUT', '/profile', b); reload() }} />
      case 'sosial': return <Collection path="social-links" items={asRows(profile.socialLinks)} fields={SOCIAL} title={(r) => String(r.platform)} sub={(r) => String(r.url)} onChanged={reload} />
      case 'proyek': return <Collection path="projects" items={asRows(projects)} fields={PROJECT} title={(r) => String(r.title)} sub={(r) => String(r.category ?? '')} onChanged={reload} />
      case 'skill': return <Collection path="skills" items={asRows(skills)} fields={SKILL} title={(r) => String(r.name)} sub={(r) => String(r.category)} onChanged={reload} />
      case 'pengalaman': return <Collection path="experiences" items={asRows(experiences)} fields={EXP} title={(r) => String(r.title)} sub={(r) => [r.organization, r.period].filter(Boolean).join(' · ')} onChanged={reload} />
      case 'blog': return <Collection path="posts" items={posts} fields={POST} title={(r) => String(r.title)} sub={(r) => `/blog/${String(r.slug)}`} badge={(r) => (r.published ? undefined : 'Draft')} onChanged={reload} />
      case 'pesan': return <MessagesPanel messages={messages} onChanged={reload} />
      default: return null
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-extrabold tracking-tight">Admin</span>
            <span className="hidden text-xs text-muted sm:inline">Panel pengelola portfolio</span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-muted transition-colors hover:text-fg"><ExternalLink size={14} />Lihat situs</Link>
            <button onClick={out} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-muted transition-colors hover:text-fg"><LogOut size={14} />Keluar</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Menu admin" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0">
          {TABS.map((t) => {
            const Icon = t.icon
            const on = tab === t.id
            const n = counts[t.id]
            return (
              <button key={t.id} onClick={() => pick(t.id)} aria-current={on ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm transition-colors ${on ? 'bg-card font-semibold ring-1 ring-line' : 'text-muted hover:bg-card/60 hover:text-fg'}`}>
                <Icon size={16} className={on ? 'text-ink' : ''} />
                <span className="flex-1 text-left">{t.label}</span>
                {n !== undefined && <span className="rounded-full bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">{n}</span>}
              </button>
            )
          })}
        </nav>

        <main className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight">{active.label}</h1>
              <p className="mt-1 text-sm text-muted">{active.desc}</p>
            </div>
            {refreshing && <span role="status" className="text-xs text-muted">Memperbarui…</span>}
          </div>
          {error && data && <p role="alert" className="mb-4 rounded-2xl border border-red-500/40 px-4 py-3 text-sm text-red-500">Gagal memuat ulang data: {error}</p>}
          {body()}
        </main>
      </div>
    </div>
  )
}

export default function Admin() {
  return <AdminUIProvider><AdminPage /></AdminUIProvider>
}
