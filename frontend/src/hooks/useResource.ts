import { useEffect, useRef, useState } from 'react'

// Like useApi, but keeps showing the previous data while reloading, so lists do not flash
// and cards that are open stay open after saving or deleting.
export function useResource<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(true) // only true until the first result arrives
  const [refreshing, setRefreshing] = useState(false)
  const [tick, setTick] = useState(0)
  const loaded = useRef(false)

  useEffect(() => {
    let alive = true
    setError(undefined)
    if (loaded.current) setRefreshing(true)
    else setLoading(true)
    fn()
      .then((d) => { if (alive) { setData(d); loaded.current = true } })
      .catch((e: Error) => { if (alive) setError(e.message) })
      .finally(() => { if (alive) { setLoading(false); setRefreshing(false) } })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  return { data, error, loading, refreshing, reload: () => setTick((t) => t + 1) }
}
