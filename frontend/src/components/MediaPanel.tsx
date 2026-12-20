import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { call } from '../services/admin'
import { assetUrl } from '../services/assets'
import { useApi } from '../hooks/useApi'
import { ErrorState, Loading } from './State'

interface MediaFile { name: string; url: string; size: number; modifiedAt: string; used: boolean; usedBy: string[] }
interface Cleanup { deleted: number; freedBytes: number; skipped: number }

const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)

export default function MediaPanel() {
  const { data, error, loading, retry } = useApi(() => call<MediaFile[]>('GET', '/media'))
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState('')
  const unused = data?.filter((m) => !m.used) ?? []
  const total = data?.reduce((s, m) => s + m.size, 0) ?? 0

  async function remove(m: MediaFile) {
    if (!confirm('Hapus gambar ini dari server? Tindakan ini tidak bisa dibatalkan.')) return
    setBusy(m.name); setNote(null)
    try { await call('DELETE', `/media/${m.name}`); setNote({ ok: true, text: 'Gambar dihapus.' }); retry() }
    catch (e) { setNote({ ok: false, text: e instanceof Error ? e.message : 'Gagal menghapus' }) }
    finally { setBusy('') }
  }

  async function cleanup() {
    if (!confirm(`Hapus ${unused.length} gambar yang tidak dipakai? Gambar yang diunggah kurang dari 30 menit lalu tidak ikut dihapus.`)) return
    setBusy('*'); setNote(null)
    try {
      const r = await call<Cleanup>('POST', '/media/cleanup')
      setNote({ ok: true, text: `${r.deleted} gambar dihapus (${fmtSize(r.freedBytes)} dibebaskan).${r.skipped ? ` ${r.skipped} gambar ditunda karena baru diunggah.` : ''}` })
      retry()
    } catch (e) { setNote({ ok: false, text: e instanceof Error ? e.message : 'Gagal membersihkan' }) }
    finally { setBusy('') }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5">
        <div>
          <p className="font-display font-bold">{data ? `${data.length} gambar · ${fmtSize(total)}` : 'Media'}</p>
          <p className="mt-1 text-sm text-muted">{data ? `${unused.length} tidak dipakai` : 'Memuat…'}. Gambar yang tidak lagi dipakai dihapus otomatis saat Anda mengganti atau menghapusnya, dan yang tertinggal disapu otomatis setelah 24 jam.</p>
        </div>
        <button onClick={cleanup} disabled={unused.length === 0 || busy !== ''} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-black disabled:opacity-40">
          <Trash2 size={14} />Hapus semua yang tidak dipakai
        </button>
      </div>
      {note && <p role="status" className={`text-sm ${note.ok ? 'text-ink' : 'text-red-500'}`}>{note.text}</p>}
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {data && data.length === 0 && <p className="text-sm text-muted">Belum ada gambar yang diunggah.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {data?.map((m) => (
          <article key={m.name} className="overflow-hidden rounded-2xl border border-line bg-card">
            <img src={assetUrl(m.url)} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <div className="space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${m.used ? 'bg-accent text-black' : 'border border-line text-muted'}`}>{m.used ? 'Dipakai' : 'Tidak dipakai'}</span>
                <span className="font-mono text-xs text-muted">{fmtSize(m.size)}</span>
              </div>
              <p className="font-mono text-xs text-muted">{new Date(m.modifiedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              {m.usedBy.length > 0 && <ul className="space-y-0.5 text-xs">{m.usedBy.map((u) => <li key={u} className="truncate" title={u}>{u}</li>)}</ul>}
              <button onClick={() => remove(m)} disabled={m.used || busy !== ''} title={m.used ? 'Masih dipakai, tidak bisa dihapus' : 'Hapus'} className="text-sm text-red-500 disabled:cursor-not-allowed disabled:opacity-30">Hapus</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
