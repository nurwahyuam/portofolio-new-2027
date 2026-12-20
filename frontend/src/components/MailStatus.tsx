import { useState } from 'react'
import { call } from '../services/admin'
import { useApi } from '../hooks/useApi'

interface Status { enabled: boolean; host: string; to: string; reason: string }

export default function MailStatus() {
  const { data } = useApi(() => call<Status>('GET', '/mail'))
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function test() {
    setBusy(true); setNote(null)
    try {
      await call('POST', '/mail/test')
      setNote({ ok: true, text: `Email uji terkirim ke ${data?.to}. Periksa kotak masuk (dan folder spam).` })
    } catch (e) {
      setNote({ ok: false, text: e instanceof Error ? e.message : 'Gagal mengirim' })
    } finally { setBusy(false) }
  }

  if (!data) return null
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-display font-bold">
            <span aria-hidden="true" className={`size-2 rounded-full ${data.enabled ? 'bg-ink' : 'bg-red-500'}`} />
            Notifikasi email {data.enabled ? 'aktif' : 'belum aktif'}
          </p>
          <p className="mt-1 text-sm text-muted">{data.enabled ? `Pesan baru dikirim ke ${data.to} lewat ${data.host}.` : data.reason}</p>
        </div>
        {data.enabled && (
          <button onClick={test} disabled={busy} className="rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg disabled:opacity-50">
            {busy ? 'Mengirim…' : 'Kirim email uji'}
          </button>
        )}
      </div>
      {note && <p role="status" className={`mt-3 text-sm ${note.ok ? 'text-ink' : 'text-red-500'}`}>{note.text}</p>}
    </section>
  )
}
