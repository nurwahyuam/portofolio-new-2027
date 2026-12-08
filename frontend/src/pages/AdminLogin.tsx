import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, token } from '../services/admin'

export default function AdminLogin() {
  const nav = useNavigate()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { document.title = 'Admin — Login'; if (token()) nav('/admin', { replace: true }) }, [nav])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setErr('')
    try { await login(u, p); nav('/admin', { replace: true }) }
    catch (x) { setErr(x instanceof Error ? x.message : 'Gagal masuk'); setBusy(false) }
  }

  const input = 'mt-1 w-full rounded-xl border border-line bg-card px-3 py-2.5 text-sm outline-none focus:border-fg'
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Admin</h1>
        <label className="block text-sm font-medium">Username<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" className={input} /></label>
        <label className="block text-sm font-medium">Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" className={input} /></label>
        <button disabled={busy} className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black disabled:opacity-60">{busy ? 'Masuk…' : 'Masuk'}</button>
        {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
        <Link to="/" className="block text-center text-sm text-muted hover:text-fg">← Kembali ke website</Link>
      </form>
    </main>
  )
}
