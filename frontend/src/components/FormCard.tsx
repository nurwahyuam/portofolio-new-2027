import { useRef, useState, type FormEvent } from 'react'
import { ChevronDown, ImagePlus, LoaderCircle, Trash2 } from 'lucide-react'
import { uploadImage } from '../services/admin'
import { assetUrl } from '../services/assets'
import { useAdminUI } from './AdminUI'

export type Row = Record<string, unknown>
export interface Field { key: string; label: string; kind?: 'text' | 'area' | 'number' | 'tags' | 'bool' | 'markdown' | 'image'; hint?: string; rows?: number }

const input = 'mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-fg'
const pickBtn = 'inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-fg hover:border-fg disabled:opacity-60'

export default function FormCard({ heading, subtitle, badge, fields, initial, defaultOpen, onSave, onDelete, saveLabel = 'Simpan' }: {
  heading: string; subtitle?: string; badge?: string; fields: Field[]; initial?: Row; defaultOpen?: boolean; saveLabel?: string
  onSave: (body: Row) => Promise<void>; onDelete?: () => Promise<void>
}) {
  const { confirm, toast } = useAdminUI()
  const blank = () => Object.fromEntries(fields.map((f) => [f.key, f.kind === 'bool' ? 'false' : '']))
  const [v, setV] = useState<Record<string, string>>(() =>
    initial ? Object.fromEntries(fields.map((f) => {
      const x = initial[f.key]
      if (f.kind === 'bool') return [f.key, x ? 'true' : 'false']
      if (f.kind === 'tags') return [f.key, ((x as (string | { name: string })[] | undefined) ?? []).map((t) => (typeof t === 'string' ? t : t.name)).join(', ')]
      return [f.key, x == null ? '' : String(x)]
    })) : blank())
  const [st, setSt] = useState<{ t: 'idle' | 'busy' | 'ok' | 'err'; m?: string }>({ t: 'idle' })
  const [uploading, setUploading] = useState('')
  const areas = useRef<Record<string, HTMLTextAreaElement | null>>({})

  const run = async (fn: () => Promise<void>, ok: string) => {
    setSt({ t: 'busy' })
    try { await fn(); setSt({ t: 'idle' }); toast(ok) } catch (e) { setSt({ t: 'err', m: e instanceof Error ? e.message : 'Gagal' }) }
  }

  async function askDelete() {
    if (!onDelete) return
    const yes = await confirm({
      title: 'Hapus data ini?',
      message: heading ? `“${heading}” akan dihapus permanen dan tidak bisa dikembalikan.` : 'Data akan dihapus permanen dan tidak bisa dikembalikan.',
    })
    if (yes) await run(onDelete, 'Data dihapus')
  }

  function pickImage(f: Field) {
    const el = document.createElement('input')
    el.type = 'file'
    el.accept = 'image/jpeg,image/png,image/gif,image/webp'
    el.onchange = async () => {
      const file = el.files?.[0]
      if (!file) return
      if (file.size > 5 * 1024 * 1024) { setSt({ t: 'err', m: 'Ukuran gambar maksimal 5 MB' }); return }
      setUploading(f.key)
      setSt({ t: 'idle' })
      try {
        const url = await uploadImage(file)
        if (f.kind === 'image') {
          setV((p) => ({ ...p, [f.key]: url }))
        } else {
          const alt = file.name.replace(/\.[^.]+$/, '').replace(/[[\]()]/g, '')
          const md = `![${alt}](${url})`
          const pos = areas.current[f.key]?.selectionStart
          setV((p) => {
            const cur = p[f.key]
            const i = pos && pos > 0 ? pos : cur.length
            return { ...p, [f.key]: `${cur.slice(0, i)}\n${md}\n${cur.slice(i)}` }
          })
        }
        setSt({ t: 'ok', m: 'Gambar diunggah. Klik Simpan untuk menyimpan perubahan.' })
      } catch (e) {
        setSt({ t: 'err', m: e instanceof Error ? e.message : 'Unggah gagal' })
      } finally {
        setUploading('')
      }
    }
    el.click()
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const body: Row = Object.fromEntries(fields.map((f) => [f.key,
      f.kind === 'number' ? Number(v[f.key] || 0)
        : f.kind === 'bool' ? v[f.key] === 'true'
        : f.kind === 'tags' ? v[f.key].split(',').map((s) => s.trim()).filter(Boolean)
        : v[f.key].trim()]))
    run(async () => { await onSave(body); if (!initial) setV(blank()) }, initial ? 'Perubahan disimpan' : 'Data ditambahkan')
  }

  const upBtn = (f: Field, label: string) => (
    <button type="button" disabled={uploading !== ''} onClick={() => pickImage(f)} className={pickBtn}>
      {uploading === f.key ? <LoaderCircle size={12} className="animate-spin" /> : <ImagePlus size={12} />}
      {uploading === f.key ? 'Mengunggah…' : label}
    </button>
  )

  return (
    <details open={defaultOpen ?? !initial} className="group overflow-hidden rounded-2xl border border-line bg-card">
      <summary className="flex cursor-pointer select-none list-none items-center gap-3 px-5 py-4 transition-colors hover:bg-bg/40 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display font-bold">{heading || '(tanpa judul)'}</span>
          {subtitle && <span className="mt-0.5 block truncate text-xs text-muted">{subtitle}</span>}
        </span>
        {badge && <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{badge}</span>}
        <ChevronDown size={18} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <form onSubmit={submit} className="grid gap-4 border-t border-line p-5 md:grid-cols-2">
        {fields.map((f) => {
          const long = f.kind === 'area' || f.kind === 'markdown'
          return (
            <label key={f.key} className={`block text-xs font-medium text-muted ${long ? 'md:col-span-2' : ''}`}>
              {f.label}
              {long
                ? <textarea ref={(el) => { areas.current[f.key] = el }} rows={f.rows ?? 4} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className={`${input} ${f.rows ? 'font-mono' : ''}`} />
                : f.kind === 'bool'
                  ? <span className="mt-2 flex items-center gap-2 text-sm text-fg"><input type="checkbox" checked={v[f.key] === 'true'} onChange={(e) => setV({ ...v, [f.key]: String(e.target.checked) })} className="size-4 accent-ink" />Ya</span>
                  : <input type={f.kind === 'number' ? 'number' : 'text'} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className={input} />}
              {f.kind === 'markdown' && <span className="mt-2 block">{upBtn(f, 'Sisipkan gambar')}</span>}
              {f.kind === 'image' && (
                <span className="mt-2 flex items-center gap-3">
                  {upBtn(f, 'Unggah gambar')}
                  {v[f.key] && <img src={assetUrl(v[f.key])} alt="" className="h-12 w-20 rounded-lg border border-line object-cover" />}
                </span>
              )}
              {f.hint && <span className="mt-1 block font-normal opacity-70">{f.hint}</span>}
            </label>
          )
        })}
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 md:col-span-2">
          <button type="submit" disabled={st.t === 'busy'} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-black disabled:opacity-60">
            {st.t === 'busy' && <LoaderCircle size={14} className="animate-spin" />}{saveLabel}
          </button>
          {onDelete && (
            <button type="button" onClick={askDelete} disabled={st.t === 'busy'} className="inline-flex items-center gap-1.5 rounded-full border border-line px-5 py-2 text-sm text-red-500 transition-colors hover:border-red-500 disabled:opacity-60">
              <Trash2 size={14} />Hapus
            </button>
          )}
          <span aria-live="polite" className={`text-sm ${st.t === 'err' ? 'text-red-500' : 'text-ink'}`}>{st.m}</span>
        </div>
      </form>
    </details>
  )
}
