// Decorative, endlessly scrolling band. The list is doubled and the track moves -50% for a seamless loop.
export default function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items]
  return (
    <div aria-hidden="true" className="marquee overflow-hidden border-y border-line py-5 mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)">
      <ul className="marquee-track flex w-max items-center gap-10 pr-10">
        {row.map((t, i) => (
          <li key={i} className="flex items-center gap-10 font-display text-2xl font-extrabold tracking-tight text-muted/60 md:text-4xl">
            {t}<span className="text-base text-ink">✦</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
