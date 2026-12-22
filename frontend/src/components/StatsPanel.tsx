import { useState } from 'react'
import { call } from '../services/admin'
import { useResource } from '../hooks/useResource'
import { ErrorState, Loading } from './State'

interface Totals { views: number; visitors: number }
interface Day { date: string; views: number; visitors: number }
interface Count { name: string; views: number }
interface Stats { days: number; today: Totals; last7: Totals; last30: Totals; all: Totals; daily: Day[]; topPages: Count[]; referrers: Count[]; devices: Count[] }

const n = (x: number) => x.toLocaleString('id-ID')

function Ranked({ title, items }: { title: string; items: Count[] }) {
  const max = Math.max(1, ...items.map((i) => i.views))
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h3 className="font-display font-bold">{title}</h3>
      {items.length === 0 && <p className="mt-3 text-sm text-muted">Belum ada data.</p>}
      <ul className="mt-3 space-y-3">
        {items.map((i) => (
          <li key={i.name} className="text-sm">
            <div className="flex justify-between gap-3"><span className="truncate capitalize">{i.name}</span><span className="font-mono text-muted">{n(i.views)}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-ink" style={{ width: `${(i.views / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function StatsPanel() {
  const [days, setDays] = useState(30)
  const { data, error, loading, reload: retry } = useResource(() => call<Stats>('GET', `/stats?days=${days}`), [days])
  const max = Math.max(1, ...(data?.daily.map((d) => d.views) ?? [0]))
  const cards: [string, Totals | undefined][] = [['Hari ini', data?.today], ['7 hari', data?.last7], ['30 hari', data?.last30], ['Semua waktu', data?.all]]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[7, 30, 90].map((d) => (
          <button key={d} onClick={() => setDays(d)} className={`rounded-full border px-4 py-1.5 text-sm ${days === d ? 'border-transparent bg-accent font-semibold text-black' : 'border-line text-muted hover:border-fg'}`}>{d} hari</button>
        ))}
      </div>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {cards.map(([label, t]) => (
              <div key={label} className="rounded-2xl border border-line bg-card p-5">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-ink">{n(t?.views ?? 0)}</p>
                <p className="mt-1 text-xs text-muted">{n(t?.visitors ?? 0)} pengunjung unik</p>
              </div>
            ))}
          </div>
          <section className="rounded-2xl border border-line bg-card p-5">
            <h3 className="font-display font-bold">Tampilan halaman per hari ({data.days} hari)</h3>
            <div className="mt-4 flex h-40 items-end gap-px" role="img" aria-label="Grafik tampilan halaman harian">
              {data.daily.map((d) => (
                <div key={d.date} title={`${d.date}: ${d.views} tampilan, ${d.visitors} pengunjung`} className="flex h-full flex-1 items-end">
                  <div className={`w-full rounded-t-sm ${d.views > 0 ? 'bg-ink' : 'bg-line'}`} style={{ height: `${d.views > 0 ? Math.max(4, (d.views / max) * 100) : 2}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-muted"><span>{data.daily[0]?.date}</span><span>{data.daily[data.daily.length - 1]?.date}</span></div>
          </section>
          <div className="grid gap-4 md:grid-cols-3">
            <Ranked title="Halaman terpopuler" items={data.topPages} />
            <Ranked title="Sumber kunjungan" items={data.referrers} />
            <Ranked title="Perangkat" items={data.devices} />
          </div>
          <p className="text-xs text-muted">
            Privasi: alamat IP tidak disimpan. Pengunjung dihitung lewat hash acak yang berganti setiap hari, jadi satu orang yang datang di hari berbeda dihitung terpisah.
            Bot, pengunjung dengan Do Not Track, dan kunjungan Anda saat login admin di tab yang sama tidak dihitung.
          </p>
        </>
      )}
    </div>
  )
}
