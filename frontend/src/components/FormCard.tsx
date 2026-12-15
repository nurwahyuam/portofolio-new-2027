import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'

export type Row = Record<string, unknown>
export interface Field { key: string; label: string; kind?: 'text' | 'area' | 'number' | 'tags' | 'bool'; hint?: string; rows?: number }

const input = 'mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-fg'

export default function FormCard({ heading, fields, initial, onSave, onDelete, saveLabel = 'Simpan' }: {
  heading: string; fields: Field[]; initial?: Row; saveLabel?: string
  onSave: (body: Row) => Promise<void>; onDelete?: () => Promise<void>
}) {
  const blank = () => Object.fromEntries(fields.map((f) => [f.key, f.kind === 'bool' ? 'false' : '']))
  const [v, setV] = useState<Record<string, string>>(() =>
    initial ? Object.fromEntries(fields.map((f) => {
      const x = initial[f.key]
      if (f.kind === 'bool') return [f.key, x ? 'true' : 'false']
      if (f.kind === 'tags') return [f.key, ((x as (string | { name: string })[] | undefined) ?? []).map((t) => (typeof t === 'string' ? t : t.name)).join(', ')]
      return [f.key, x == null ? '' : String(x)]
    })) : blank())
  const [st, setSt] = useState<{ t: 'idle' | 'busy' | 'ok' | 'err'; m?: string }>({ t: 'idle' })

  const run = async (fn: () => Promise<void>, ok: string) => {
    setSt({ t: 'busy' })
    try { await fn(); setSt({ t: 'ok', m: ok }) } catch (e) { setSt({ t: 'err', m: e instanceof Error ? e.message : 'Gagal' }) }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const body: Row = Object.fromEntries(fields.map((f) => [f.key,
      f.kind === 'number' ? Number(v[f.key] || 0)
        : f.kind === 'bool' ? v[f.key] === 'true'
        : f.kind === 'tags' ? v[f.key].split(',').map((s) => s.trim()).filter(Boolean)
        : v[f.key].trim()]))
    run(async () => { await onSave(body); if (!initial) setV(blank()) }, 'Tersimpan')
  }

  return (
    <details open={!initial} className="rounded-2xl border border-line bg-card">
      <summary className="cursor-pointer select-none px-5 py-4 font-display font-bold">{heading || '(tanpa judul)'}</summary>
      <form onSubmit={submit} className="grid gap-4 border-t border-line p-5 md:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className={`block text-xs font-medium text-muted ${f.kind === 'area' ? 'md:col-span-2' : ''}`}>
            {f.label}
            {f.kind === 'area'
              ? <textarea rows={f.rows ?? 4} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className={`${input} ${f.rows ? 'font-mono' : ''}`} />
              : f.kind === 'bool'
                ? <span className="mt-2 flex items-center gap-2 text-sm text-fg"><input type="checkbox" checked={v[f.key] === 'true'} onChange={(e) => setV({ ...v, [f.key]: String(e.target.checked) })} className="size-4 accent-ink" />Ya</span>
                : <input type={f.kind === 'number' ? 'number' : 'text'} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className={input} />}
            {f.hint && <span className="mt-1 block font-normal opacity-70">{f.hint}</span>}
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button type="submit" disabled={st.t === 'busy'} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-black disabled:opacity-60">
            {st.t === 'busy' && <LoaderCircle size={14} className="animate-spin" />}{saveLabel}
          </button>
          {onDelete && <button type="button" onClick={() => run(onDelete, 'Dihapus')} className="rounded-full border border-line px-5 py-2 text-sm text-red-500 hover:border-red-500">Hapus</button>}
          <span aria-live="polite" className={`text-sm ${st.t === 'err' ? 'text-red-500' : 'text-ink'}`}>{st.m}</span>
        </div>
      </form>
    </details>
  )
}
