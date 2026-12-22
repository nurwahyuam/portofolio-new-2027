import { Mail, Trash2 } from 'lucide-react'
import { call } from '../services/admin'
import type { Row } from './FormCard'
import { useAdminUI } from './AdminUI'
import MailStatus from './MailStatus'

export default function MessagesPanel({ messages, onChanged }: { messages: Row[]; onChanged: () => void }) {
  const { confirm, toast } = useAdminUI()

  async function remove(m: Row) {
    const yes = await confirm({ title: 'Hapus pesan ini?', message: `Pesan dari ${String(m.name)} akan dihapus permanen.`, confirmLabel: 'Hapus pesan' })
    if (!yes) return
    try { await call('DELETE', `/messages/${m.id}`); toast('Pesan dihapus'); onChanged() }
    catch (e) { toast(e instanceof Error ? e.message : 'Gagal menghapus pesan', 'error') }
  }

  return (
    <div className="space-y-4">
      <MailStatus />
      {messages.length === 0 && <p className="rounded-2xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">Belum ada pesan masuk.</p>}
      {messages.map((m) => (
        <article key={String(m.id)} className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-display text-sm font-extrabold text-black">{String(m.name).charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display font-bold">{String(m.name)}</p>
              <a href={`mailto:${String(m.email)}`} className="block truncate text-sm text-muted transition-colors hover:text-fg">{String(m.email)}</a>
            </div>
            <time dateTime={String(m.createdAt)} className="shrink-0 font-mono text-xs text-muted">{new Date(String(m.createdAt)).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</time>
          </div>
          <p className="mt-4 whitespace-pre-line wrap-break-word text-sm leading-relaxed">{String(m.message)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <a href={`mailto:${String(m.email)}?subject=${encodeURIComponent('Balasan: pesan dari portfolio')}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 transition-colors hover:border-fg"><Mail size={14} />Balas lewat email</a>
            <button onClick={() => remove(m)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-red-500 transition-colors hover:bg-red-500/10"><Trash2 size={14} />Hapus</button>
          </div>
        </article>
      ))}
    </div>
  )
}
