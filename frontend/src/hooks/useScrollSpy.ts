import { useEffect, useState } from 'react'

// Returns the id of the section currently crossing the middle of the viewport ('' near the top).
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState('')
  const key = ids.join(',')
  useEffect(() => {
    const els = key.split(',').map((id) => document.getElementById(id)).filter((e): e is HTMLElement => e !== null)
    if (els.length === 0) { setActive(''); return }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((e) => io.observe(e))
    const onScroll = () => { if (window.scrollY < 200) setActive('') }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [key])
  return active
}
