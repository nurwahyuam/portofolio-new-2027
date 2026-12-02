export default function Footer({ name = 'Nurwahyu Akbar Maulidy' }: { name?: string }) {
  return (
    <footer className="border-t border-line py-8">
      <p className="mx-auto max-w-6xl px-5 text-xs text-muted">© {new Date().getFullYear()} {name}. All rights reserved.</p>
    </footer>
  )
}
