import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { call, logout, token } from '../services/admin'
import { useApi } from '../hooks/useApi'
import FormCard, { type Field, type Row } from '../components/FormCard'
import { ErrorState, Loading } from '../components/State'
import StatsPanel from '../components/StatsPanel'
import MediaPanel from '../components/MediaPanel'
import MailStatus from '../components/MailStatus'

const TABS = ['Statistik', 'Profil', 'Sosial Media', 'Proyek', 'Skill', 'Pengalaman', 'Blog', 'Media', 'Pesan'] as const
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

function Collection({ path, items, fields, title, reload }: { path: string; items: Row[]; fields: Field[]; title: (r: Row) => string; reload: () => void }) {
  const save = (id?: unknown) => async (b: Row) => { await call(id ? 'PUT' : 'POST', id ? `/${path}/${id}` : `/${path}`, b); reload() }
  return (
    <div className="space-y-4">
      <FormCard heading="+ Tambah baru" fields={fields} onSave={save()} saveLabel="Tambah" />
      {items.map((it) => (
        <FormCard key={String(it.id)} heading={title(it)} fields={fields} initial={it} onSave={save(it.id)}
          onDelete={async () => { if (!confirm('Hapus data ini?')) return; await call('DELETE', `/${path}/${it.id}`); reload() }} />
      ))}
      {items.length === 0 && <p className="text-sm text-muted">Belum ada data.</p>}
    </div>
  )
}

export default function Admin() {
  const nav = useNavigate()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Statistik')
  const { data, error, loading, retry } = useApi(() => Promise.all([
    api.profile(), api.projects(), api.skills(), api.experiences(), call<Row[]>('GET', '/messages'), call<Row[]>('GET', '/posts'),
  ]))

  useEffect(() => {
    document.title = 'Admin'
    if (!token()) nav('/admin/login', { replace: true })
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    return () => { m.remove() }
  }, [nav])

  const out = () => { logout(); nav('/admin/login', { replace: true }) }
  const asRows = (x: unknown) => x as Row[]

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Admin</h1>
        <div className="flex gap-3 text-sm"><Link to="/" className="text-muted hover:text-fg">Lihat website</Link><button onClick={out} className="text-muted hover:text-fg">Keluar</button></div>
      </header>
      <nav className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full border px-4 py-1.5 text-sm ${tab === t ? 'border-transparent bg-accent font-semibold text-black' : 'border-line text-muted hover:border-fg'}`}>{t}</button>
        ))}
      </nav>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {data && (() => {
        const [profile, projects, skills, experiences, messages, posts] = data
        return (
          <>
            {tab === 'Statistik' && <StatsPanel />}
            {tab === 'Profil' && <FormCard heading="Profil" fields={PROFILE} initial={profile as unknown as Row} onSave={async (b) => { await call('PUT', '/profile', b); retry() }} />}
            {tab === 'Sosial Media' && <Collection path="social-links" items={asRows(profile.socialLinks)} fields={SOCIAL} title={(r) => String(r.platform)} reload={retry} />}
            {tab === 'Proyek' && <Collection path="projects" items={asRows(projects)} fields={PROJECT} title={(r) => String(r.title)} reload={retry} />}
            {tab === 'Skill' && <Collection path="skills" items={asRows(skills)} fields={SKILL} title={(r) => `${r.category} — ${r.name}`} reload={retry} />}
            {tab === 'Pengalaman' && <Collection path="experiences" items={asRows(experiences)} fields={EXP} title={(r) => String(r.title)} reload={retry} />}
            {tab === 'Blog' && <Collection path="posts" items={posts} fields={POST} title={(r) => `${r.published ? '' : '[Draft] '}${r.title}`} reload={retry} />}
            {tab === 'Media' && <MediaPanel />}
            {tab === 'Pesan' && (
              <div className="space-y-4">
                <MailStatus />
                {messages.length === 0 && <p className="text-sm text-muted">Belum ada pesan.</p>}
                {messages.map((m) => (
                  <article key={String(m.id)} className="rounded-2xl border border-line bg-card p-5">
                    <p className="font-display font-bold">{String(m.name)} <span className="font-sans text-sm font-normal text-muted">&lt;{String(m.email)}&gt;</span></p>
                    <p className="mt-1 font-mono text-xs text-muted">{new Date(String(m.createdAt)).toLocaleString('id-ID')}</p>
                    <p className="mt-3 whitespace-pre-line text-sm">{String(m.message)}</p>
                    <button onClick={async () => { if (confirm('Hapus pesan ini?')) { await call('DELETE', `/messages/${m.id}`); retry() } }} className="mt-4 text-sm text-red-500">Hapus</button>
                  </article>
                ))}
              </div>
            )}
          </>
        )
      })()}
    </main>
  )
}
